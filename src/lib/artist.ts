import {
  CURATED_ARTWORKS,
  CuratedArtworkMeta,
  STUDIO_COLOR_MAP,
} from '@/data/catalog';
import { hashString } from '@/lib/prng';
import {
  ArtistGenerateRequest,
  ArtworkLayer,
  BackgroundMode,
  ConceptualTheme,
  StudioColorId,
  VisualGrade,
} from '@/types/absurd';

export interface MasterPromptParts {
  visualDescription: string;
  antiGravityClause: string | null;
  backgroundClause: string;
  lightingAndRealismClause: string;
  fullPrompt: string;
}

export function compileMasterPromptParts(params: {
  visualDescription: string;
  antiGravityEnabled: boolean;
  backgroundMode: BackgroundMode;
  backgroundColor: StudioColorId;
}): MasterPromptParts {
  const {
    visualDescription,
    antiGravityEnabled,
    backgroundMode,
    backgroundColor,
  } = params;

  const cleanDesc = visualDescription.trim().replace(/\.$/, '');
  const colorMeta =
    STUDIO_COLOR_MAP[backgroundColor] ?? STUDIO_COLOR_MAP.cobalt_blue;

  const antiGravityClause = antiGravityEnabled
    ? 'The object is suspended in mid-air in anti-gravity, hovering above the surface.'
    : null;

  const backgroundClause =
    backgroundMode === 'color_matrix'
      ? `Set against a solid, vibrant ${colorMeta.promptPhrase} minimalist studio cyclorama background.`
      : 'Displayed on a matte white museum plinth inside a white cube gallery.';

  const lightingAndRealismClause =
    'Soft, directional studio lighting casts a sharp, physically accurate shadow directly below. Extreme detail on authentic, slightly worn physical textures and real-world materials. Documentary gallery photography style, 8k resolution, sharp focus, strictly NO CGI, NO glowing effects, NO sci-fi artifacts.';

  const segments = [
    `A hyperrealistic studio photograph of a conceptual sculpture, ${cleanDesc}.`,
    antiGravityClause,
    backgroundClause,
    lightingAndRealismClause,
  ].filter((part): part is string => Boolean(part));

  return {
    visualDescription: cleanDesc,
    antiGravityClause,
    backgroundClause,
    lightingAndRealismClause,
    fullPrompt: segments.join(' '),
  };
}

/**
 * Compiles the exact hardcoded Master Image Prompt Template required by the Artist specification.
 */
export function compileMasterPrompt(params: {
  visualDescription: string;
  antiGravityEnabled: boolean;
  backgroundMode: BackgroundMode;
  backgroundColor: StudioColorId;
}): string {
  return compileMasterPromptParts(params).fullPrompt;
}

/**
 * Generates an explicit selective-regen inpainting instruction referencing locked
 * components, modified components, and the preserved seed.
 */
export function buildSelectiveRegenDirective(
  layers: ArtworkLayer[],
  seed: number
): string {
  const locked = layers
    .filter((l) => l.isLocked)
    .map((l) => `${l.role}: [${l.value}]`);
  const unlocked = layers
    .filter((l) => !l.isLocked)
    .map((l) => `${l.role}: [${l.value}]`);

  return `LOCKED_SEED=${seed}; PRESERVE_COMPOSITION=(${locked.join(', ') || 'none'}); MUTATE_ELEMENTS=(${unlocked.join(', ') || 'none'})`;
}

/**
 * Intelligently selects the best studio plate from /public/artworks/ based on
 * the active BASE layer, MODIFIER/DETAIL keywords, theme affinity, and seed.
 */
export function matchStudioArtwork(
  baseObject: string,
  theme: ConceptualTheme,
  layers: ArtworkLayer[],
  seed: number,
  avoidArtworkId?: string
): CuratedArtworkMeta {
  const baseLayer =
    layers.find((l) => l.role === 'BASE')?.value || baseObject;
  const baseLower = baseLayer.toLowerCase().trim();

  const exact = CURATED_ARTWORKS.find(
    (art) => art.baseObject.toLowerCase() === baseLower
  );
  if (exact) return exact;

  let bestKwScore = 0;
  let bestKwArtwork: CuratedArtworkMeta | null = null;
  for (const art of CURATED_ARTWORKS) {
    let kwScore = 0;
    for (const kw of art.keywords) {
      if (baseLower.includes(kw)) kwScore += 28;
    }
    if (kwScore > bestKwScore) {
      bestKwScore = kwScore;
      bestKwArtwork = art;
    }
  }
  if (bestKwArtwork && bestKwScore >= 28 && bestKwArtwork.id !== avoidArtworkId) {
    return bestKwArtwork;
  }

  const startIdx =
    hashString(`${baseLower}:${seed}:${theme}`) % CURATED_ARTWORKS.length;
  let pick = CURATED_ARTWORKS[startIdx];
  if (avoidArtworkId && pick.id === avoidArtworkId) {
    pick = CURATED_ARTWORKS[(startIdx + 1) % CURATED_ARTWORKS.length];
  }
  return pick;
}

/**
 * Computes subtle museum-grade optical tone variations derived from layers and seed
 * so even within curated studio mode, selective edits produce tactile photographic shifts.
 */
export function computeVisualGrade(
  request: Pick<
    ArtistGenerateRequest,
    'layers' | 'seed' | 'theme' | 'backgroundMode'
  >
): VisualGrade {
  const signature = `${request.seed}:${request.theme}:${request.layers
    .map((l) => `${l.role}=${l.value}`)
    .join('|')}`;
  const h = hashString(signature);

  const contrast = 1 + (((h % 11) - 5) * 0.008);
  const saturate = 0.98 + ((((h >>> 4) % 9) - 4) * 0.01);
  const sepia = (((h >>> 8) % 6) * 0.006);
  const brightness = 0.99 + ((((h >>> 12) % 7) - 3) * 0.007);
  const hueRotate = (((h >>> 16) % 7) - 3) * 1.1;
  const scaleBias = 0.975 + ((((h >>> 20) % 7) - 3) * 0.006);

  return {
    contrast: Number(contrast.toFixed(3)),
    saturate: Number(saturate.toFixed(3)),
    sepia: Number(sepia.toFixed(3)),
    brightness: Number(brightness.toFixed(3)),
    hueRotate: Number(hueRotate.toFixed(2)),
    scaleBias: Number(scaleBias.toFixed(3)),
  };
}
