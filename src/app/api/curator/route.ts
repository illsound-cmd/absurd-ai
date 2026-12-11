import { NextRequest, NextResponse } from 'next/server';
import { CONCEPTUAL_THEMES } from '@/data/catalog';
import { compileVisualDescription, generateCuratorConcept } from '@/lib/curator';
import {
  ArtworkLayer,
  ConceptualPrinciple,
  ConceptualTheme,
  CuratorApiRequest,
  CuratorApiResponse,
} from '@/types/absurd';

const VALID_THEMES = new Set<ConceptualTheme>(
  CONCEPTUAL_THEMES.map((t) => t.id)
);

const VALID_PRINCIPLES = new Set<ConceptualPrinciple>([
  'Dysfunctional Utility',
  'Context Clash',
  'Object Hybridization',
  'Scale Inversion',
]);

async function callOpenAICurator(
  apiKey: string,
  payload: CuratorApiRequest
): Promise<CuratorApiResponse | null> {
  const lockedInstruction =
    payload.mode === 'selective_regen' && payload.existingLayers
      ? `PRESERVE LOCKED LAYERS VERBATIM: ${JSON.stringify(
          payload.existingLayers.map((l) => ({
            id: l.id,
            role: l.role,
            value: l.value,
            isLocked: l.isLocked,
          }))
        )}. Never alter locked layers. Regenerate only unlocked layers that need freshness, and reflect all active layers accurately.`
      : '';

  const systemPrompt = `You are THE CURATOR for ABSURD.AI, a museum-grade conceptual art & surrealist ready-made studio.
Apply one of these four conceptual principles: Dysfunctional Utility, Context Clash, Object Hybridization, or Scale Inversion.
Return STRICT JSON only with keys:
{
  "title": "short ironic gallery title",
  "principle": "Dysfunctional Utility | Context Clash | Object Hybridization | Scale Inversion",
  "materials": "comma-separated realistic physical materials, worn textures, no sci-fi or glowing elements",
  "artistStatement": "concise 2-3 sentence museum wall-label statement",
  "visualDescription": "precise physical sculptural description for studio photography",
  "layers": [
    { "id": "layer-base", "role": "BASE", "value": "...", "isLocked": false },
    { "id": "layer-modifier", "role": "MODIFIER", "value": "...", "isLocked": false },
    { "id": "layer-detail", "role": "DETAIL", "value": "...", "isLocked": false }
  ]
}
${lockedInstruction}`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.75,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: JSON.stringify({
            baseObject: payload.baseObject,
            theme: payload.theme,
            modifiers: payload.modifiers,
            seed: payload.seed,
            mode: payload.mode,
          }),
        },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content;
  if (!raw) return null;

  const parsed = JSON.parse(raw);
  const principle: ConceptualPrinciple = VALID_PRINCIPLES.has(parsed.principle)
    ? parsed.principle
    : 'Context Clash';

  const layers: ArtworkLayer[] = Array.isArray(parsed.layers)
    ? parsed.layers.map((l: Partial<ArtworkLayer>, idx: number) => {
        const existing = payload.existingLayers?.[idx];
        const locked = Boolean(existing?.isLocked);
        const val = locked && existing ? existing.value : String(l.value || '');
        return {
          id: existing?.id || l.id || `layer-${idx}`,
          role:
            l.role === 'BASE' || l.role === 'MODIFIER' || l.role === 'DETAIL'
              ? l.role
              : idx === 0
                ? 'BASE'
                : idx === 1
                  ? 'MODIFIER'
                  : 'DETAIL',
          value: val,
          isLocked: locked,
          lastGeneratedValue: val,
        };
      })
    : [];

  if (layers.length === 0) return null;

  return {
    title: String(parsed.title || `Untitled (${payload.baseObject})`),
    year: 2026,
    principle,
    materials: String(parsed.materials || 'weathered timber, oxidized steel'),
    artistStatement: String(parsed.artistStatement || ''),
    visualDescription:
      String(parsed.visualDescription || '') ||
      compileVisualDescription(layers, principle),
    layers,
    providerUsed: 'openai',
  };
}

async function callGeminiCurator(
  apiKey: string,
  payload: CuratorApiRequest
): Promise<CuratorApiResponse | null> {
  const lockedInstruction =
    payload.mode === 'selective_regen' && payload.existingLayers
      ? `Preserve locked layers verbatim: ${JSON.stringify(payload.existingLayers)}.`
      : '';

  const prompt = `You are THE CURATOR for ABSURD.AI, a museum-grade conceptual art engine.
Given baseObject="${payload.baseObject}", theme="${payload.theme}", modifiers=${JSON.stringify(
    payload.modifiers
  )}, seed=${payload.seed}, mode="${payload.mode}".
${lockedInstruction}
Apply Dysfunctional Utility, Context Clash, Object Hybridization, or Scale Inversion.
Return valid JSON ONLY matching:
{"title":string,"principle":"Dysfunctional Utility"|"Context Clash"|"Object Hybridization"|"Scale Inversion","materials":string,"artistStatement":string,"visualDescription":string,"layers":[{"id":string,"role":"BASE"|"MODIFIER"|"DETAIL","value":string,"isLocked":boolean}]}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.75,
        },
      }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text);
  const principle: ConceptualPrinciple = VALID_PRINCIPLES.has(parsed.principle)
    ? parsed.principle
    : 'Object Hybridization';

  const layers: ArtworkLayer[] = Array.isArray(parsed.layers)
    ? parsed.layers.map((l: Partial<ArtworkLayer>, idx: number) => {
        const existing = payload.existingLayers?.[idx];
        const locked = Boolean(existing?.isLocked);
        const val = locked && existing ? existing.value : String(l.value || '');
        return {
          id: existing?.id || l.id || `layer-${idx}`,
          role:
            l.role === 'BASE' || l.role === 'MODIFIER' || l.role === 'DETAIL'
              ? l.role
              : idx === 0
                ? 'BASE'
                : idx === 1
                  ? 'MODIFIER'
                  : 'DETAIL',
          value: val,
          isLocked: locked,
          lastGeneratedValue: val,
        };
      })
    : [];

  if (layers.length === 0) return null;

  return {
    title: String(parsed.title || `Untitled (${payload.baseObject})`),
    year: 2026,
    principle,
    materials: String(parsed.materials || 'weathered iron, cast stone'),
    artistStatement: String(parsed.artistStatement || ''),
    visualDescription:
      String(parsed.visualDescription || '') ||
      compileVisualDescription(layers, principle),
    layers,
    providerUsed: 'gemini',
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CuratorApiRequest>;

    const baseObject = (body.baseObject || 'Old Broom').trim() || 'Old Broom';
    const theme: ConceptualTheme =
      body.theme && VALID_THEMES.has(body.theme)
        ? body.theme
        : 'The Banal & Everyday';
    const modifiers = Array.isArray(body.modifiers)
      ? body.modifiers.map(String)
      : ['Object Hybridization'];
    const seed =
      typeof body.seed === 'number' && Number.isFinite(body.seed)
        ? Math.floor(body.seed)
        : 481920;
    const mode = body.mode === 'selective_regen' ? 'selective_regen' : 'full';

    const payload: CuratorApiRequest = {
      baseObject,
      theme,
      modifiers,
      seed,
      mode,
      existingLayers: Array.isArray(body.existingLayers)
        ? body.existingLayers
        : undefined,
      existingStatement: body.existingStatement ?? null,
    };

    const headerProvider = request.headers.get('x-api-provider');
    const headerKey = request.headers.get('x-api-key')?.trim();

    if (headerProvider === 'openai' && headerKey) {
      try {
        const live = await callOpenAICurator(headerKey, payload);
        if (live) return NextResponse.json(live);
      } catch {
        // Fallback smoothly to deterministic Curator engine
      }
    } else if (headerProvider === 'gemini' && headerKey) {
      try {
        const live = await callGeminiCurator(headerKey, payload);
        if (live) return NextResponse.json(live);
      } catch {
        // Fallback smoothly to deterministic Curator engine
      }
    }

    const curated = generateCuratorConcept(payload);
    return NextResponse.json(curated);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Invalid curator payload',
      },
      { status: 400 }
    );
  }
}
