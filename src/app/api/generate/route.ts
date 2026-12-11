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

async function generateWithGeminiImage(
  apiKey: string,
  prompt: string,
  aspectRatio: AspectRatio
): Promise<string | null> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio,
        },
      }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) return null;
  return `data:image/png;base64,${b64}`;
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
      const livePrompt = selectiveDirective
        ? `${compiledPrompt} [Selective Layer Preservation: ${selectiveDirective}]`
        : compiledPrompt;

      try {
        if (headerProvider === 'gemini') {
          liveDataUrl = await generateWithGeminiImage(
            headerKey,
            livePrompt,
            aspectRatio
          );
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
      } catch {
        liveDataUrl = null;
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
