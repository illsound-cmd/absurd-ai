import type { PaletteColor } from 'gifenc';
import {
  computeKineticFrame,
  KINETIC_PRESETS,
  type KineticPresetInfo,
} from '@/lib/kineticPresets';
import {
  getGifDimensions,
  renderStudioFrame,
  RenderStudioOptions,
  SculptureSprite,
} from '@/lib/studioCompositor';
import { KineticStyle } from '@/types/absurd';

export { computeKineticFrame, KINETIC_PRESETS };
export type { KineticPresetInfo };

export interface GenerateKineticGifResult {
  blob: Blob;
  url: string;
  sizeBytes: number;
  frameCount: number;
  width: number;
  height: number;
}

export async function generateKineticGif(
  sprite: SculptureSprite,
  renderOptions: Omit<RenderStudioOptions, 'kinetic'>,
  gifOptions: {
    style: KineticStyle;
    amplitude?: number;
    frameCount?: number;
    delayMs?: number;
  },
  onProgress?: (progress01: number) => void
): Promise<GenerateKineticGifResult> {
  const { applyPalette, GIFEncoder, quantize } = await import('gifenc');

  const { width, height } = getGifDimensions(renderOptions.aspectRatio);
  const frameCount = gifOptions.frameCount ?? 32;
  const delayMs = gifOptions.delayMs ?? 65;
  const amplitude = gifOptions.amplitude ?? 1;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context for GIF encoding');
  }

  const encoder = GIFEncoder();
  let sharedPalette: PaletteColor[] | null = null;

  for (let i = 0; i < frameCount; i++) {
    const t = i / frameCount;
    const kinetic = computeKineticFrame(
      t,
      gifOptions.style,
      amplitude,
      renderOptions.antiGravityEnabled
    );

    renderStudioFrame(ctx, width, height, sprite, {
      ...renderOptions,
      kinetic,
    });

    const imageData = ctx.getImageData(0, 0, width, height);
    const rgba = imageData.data;

    if (!sharedPalette) {
      sharedPalette = quantize(rgba, 256, { format: 'rgb565' });
    }
    const index = applyPalette(rgba, sharedPalette, 'rgb565');

    encoder.writeFrame(index, width, height, {
      palette: i === 0 ? sharedPalette : undefined,
      delay: delayMs,
      repeat: 0,
    });

    onProgress?.((i + 1) / frameCount);

    // Yield smoothly to main thread so progress UI updates without freezing
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }

  encoder.finish();
  const bytes = encoder.bytes();
  const copy = new Uint8Array(bytes);
  const blob = new Blob([copy.buffer], { type: 'image/gif' });
  const url = URL.createObjectURL(blob);

  return {
    blob,
    url,
    sizeBytes: blob.size,
    frameCount,
    width,
    height,
  };
}
