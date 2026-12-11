import { NextRequest, NextResponse } from 'next/server';
import {
  buildSelectiveRegenDirective,
  compileMasterPrompt,
  computeVisualGrade,
  matchStudioArtwork,
} from '@/lib/artist';
import {
  ArtistGenerateRequest,
  ArtistGenerateResponse,
  AspectRatio,
} from '@/types/absurd';

function toOpenAISize(aspectRatio: AspectRatio): '1024x1024' | '1024x1536' {
  return aspectRatio === '1:1' ? '1024x1024' : '1024x1536';
}

async function generateWithNanoBanana(params: {
  apiKey: string;
  prompt: string;
  aspectRatio: AspectRatio;
  modelId: string;
  imageSize?: string;
  referenceImageDataUrl?: string;
  selectiveDirective?: string;
}): Promise<{ dataUrl?: string; error?: string }> {
  const modelId = params.modelId.trim() || 'gemini-nano-banana-3';
  const parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (
    params.referenceImageDataUrl &&
    params.selectiveDirective &&
    params.referenceImageDataUrl.startsWith('data:image/')
  ) {
    const match = params.referenceImageDataUrl.match(/^data:(image\/[^;]+);base64,(.+)$/);
    if (match) {
      parts.push({
        text: `${params.prompt}\n\nEdit the reference photograph conservatively according to these layer locks: ${params.selectiveDirective}. Keep locked physical components, camera framing, lighting, and studio background unchanged while updating only the unlocked components.`,
      });
      parts.push({
        inlineData: { mimeType: match[1], data: match[2] },
      });
    }
  }

  if (parts.length === 0) {
    parts.push({ text: params.prompt });
  }

  const imageConfig: Record<string, string> = {
    aspectRatio: params.aspectRatio,
  };
  if (params.imageSize) {
    imageConfig.imageSize = params.imageSize;
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelId
    )}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': params.apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          imageConfig,
        },
      }),
    }
  );

  if (!res.ok) {
    const rawErr = await res.text().catch(() => '');
    let msg = `Nano Banana API HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(rawErr) as { error?: { message?: string } };
      if (parsed?.error?.message) msg += `: ${parsed.error.message}`;
    } catch {
      // ignore non-json error body
    }
    return { error: msg };
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          thought?: boolean;
          inlineData?: { mimeType?: string; mime_type?: string; data?: string };
          inline_data?: { mimeType?: string; mime_type?: string; data?: string };
        }>;
      };
    }>;
  };

  for (const cand of data?.candidates ?? []) {
    for (const part of cand?.content?.parts ?? []) {
      if (part.thought === true) continue;
      const inline = part.inlineData || part.inline_data;
      if (inline?.data) {
        const mime = inline.mimeType || inline.mime_type || 'image/png';
        return { dataUrl: `data:${mime};base64,${inline.data}` };
      }
    }
  }
  return { error: 'Nano Banana returned no image in response' };
}

async function generateWithOpenAIImage(
  apiKey: string,
  prompt: string,
  aspectRatio: AspectRatio
): Promise<string | null> {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      prompt,
      size: toOpenAISize(aspectRatio),
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (b64) return `data:image/png;base64,${b64}`;

  const remoteUrl = data?.data?.[0]?.url;
  if (remoteUrl) {
    const imgRes = await fetch(remoteUrl);
    if (!imgRes.ok) return null;
    const arrayBuf = await imgRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuf).toString('base64');
    return `data:image/png;base64,${base64}`;
  }
  return null;
}

async function generateWithFalFlux(
  apiKey: string,
  prompt: string,
  aspectRatio: AspectRatio,
  seed: number
): Promise<string | null> {
  const image_size =
    aspectRatio === '1:1'
      ? 'square_hd'
      : aspectRatio === '9:16'
        ? 'portrait_16_9'
        : 'portrait_4_3';

  const res = await fetch('https://fal.run/fal-ai/flux/dev', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Key ${apiKey}`,
    },
    body: JSON.stringify({
      prompt,
      image_size,
      seed,
      num_images: 1,
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const remoteUrl = data?.images?.[0]?.url;
  if (!remoteUrl) return null;

  const imgRes = await fetch(remoteUrl);
  if (!imgRes.ok) return null;
  const arrayBuf = await imgRes.arrayBuffer();
  const contentType = imgRes.headers.get('content-type') || 'image/png';
  const base64 = Buffer.from(arrayBuf).toString('base64');
  return `data:${contentType};base64,${base64}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ArtistGenerateRequest>;

    const baseObject = (body.baseObject || 'Old Broom').trim();
    const theme = body.theme || 'The Banal & Everyday';
    const backgroundMode =
      body.backgroundMode === 'white_cube' ? 'white_cube' : 'color_matrix';
    const backgroundColor = body.backgroundColor || 'cobalt_blue';
    const antiGravityEnabled = Boolean(body.antiGravityEnabled);
    const aspectRatio: AspectRatio =
      body.aspectRatio === '9:16' || body.aspectRatio === '3:4'
        ? body.aspectRatio
        : '1:1';
    const layers = Array.isArray(body.layers) ? body.layers : [];
    const seed =
      typeof body.seed === 'number' && Number.isFinite(body.seed)
        ? Math.floor(body.seed)
        : 481920;
    const mode = body.mode === 'selective_regen' ? 'selective_regen' : 'full';
    const nanoModelId = (body.nanoModelId || 'gemini-nano-banana-3').trim();
    const imageSize = body.imageSize;
    const referenceImageDataUrl = body.referenceImageDataUrl;

    const visualDescription =
      body.curatorStatement?.visualDescription?.trim() ||
      `an authentic ${baseObject.toLowerCase()} conceptual ready-made sculpture`;

    const compiledPrompt = compileMasterPrompt({
      visualDescription,
      antiGravityEnabled,
      backgroundMode,
      backgroundColor,
    });

    const selectiveDirective =
      mode === 'selective_regen'
        ? buildSelectiveRegenDirective(layers, seed)
        : undefined;

    const visualGrade = computeVisualGrade({
      layers,
      seed,
      theme,
      backgroundMode,
    });

    const matchedArtwork = matchStudioArtwork(baseObject, theme, layers, seed);

    const headerProvider = request.headers.get('x-api-provider');
    const headerKey = request.headers.get('x-api-key')?.trim();

    if (headerProvider && headerProvider !== 'builtin' && headerKey) {
      let liveDataUrl: string | null = null;
      let liveError: string | undefined;
      const livePrompt = selectiveDirective
        ? `${compiledPrompt} [Selective Layer Preservation: ${selectiveDirective}]`
        : compiledPrompt;

      try {
        if (headerProvider === 'gemini') {
          const gemRes = await generateWithNanoBanana({
            apiKey: headerKey,
            prompt: livePrompt,
            aspectRatio,
            modelId: nanoModelId,
            imageSize,
            referenceImageDataUrl,
            selectiveDirective,
          });
          liveDataUrl = gemRes.dataUrl ?? null;
          liveError = gemRes.error;
        } else if (headerProvider === 'openai') {
          liveDataUrl = await generateWithOpenAIImage(
            headerKey,
            livePrompt,
            aspectRatio
          );
        } else if (headerProvider === 'fal') {
          liveDataUrl = await generateWithFalFlux(
            headerKey,
            livePrompt,
            aspectRatio,
            seed
          );
        }
      } catch (err) {
        liveDataUrl = null;
        liveError = err instanceof Error ? err.message : 'Live provider call failed';
      }

      if (liveDataUrl) {
        const liveResponse: ArtistGenerateResponse = {
          compiledPrompt,
          artworkId: `live-${seed}`,
          imageUrl: liveDataUrl,
          imageSource: 'live_api',
          seed,
          visualGrade,
          providerUsed:
            headerProvider === 'gemini' ||
            headerProvider === 'openai' ||
            headerProvider === 'fal'
              ? headerProvider
              : 'builtin',
          selectiveDirective,
        };
        return NextResponse.json(liveResponse);
      }

      if (headerProvider === 'gemini' && liveError) {
        return NextResponse.json({ error: liveError }, { status: 502 });
      }
    }

    const studioResponse: ArtistGenerateResponse = {
      compiledPrompt,
      artworkId: matchedArtwork.id,
      imageUrl: matchedArtwork.imageUrl,
      imageSource: 'curated_studio',
      seed,
      visualGrade,
      providerUsed: 'builtin',
      selectiveDirective,
    };

    return NextResponse.json(studioResponse);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Invalid generate payload',
      },
      { status: 400 }
    );
  }
}
