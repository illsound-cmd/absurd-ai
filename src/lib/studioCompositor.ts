import { CURATED_ARTWORKS, STUDIO_COLOR_MAP } from '@/data/catalog';
import { loadStudioPlateUrl } from '@/data/studioPlates';
import {
  AspectRatio,
  BackgroundMode,
  ImageSourceKind,
  StudioColorId,
  VisualGrade,
} from '@/types/absurd';

export interface SculptureSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  bbox: { x: number; y: number; w: number; h: number };
  fgRatio: number;
  isCutout: boolean;
}

export interface KineticFrameTransform {
  dx: number; // fraction of canvas width (-0.05..0.05)
  dy: number; // fraction of canvas height (-0.05..0.05)
  rotationDeg: number;
  scale: number;
  shadowScale: number;
  shadowOpacity: number;
  lightShiftX: number; // -1..1 subtle key light parallax
}

export interface RenderStudioOptions {
  backgroundMode: BackgroundMode;
  backgroundColor: StudioColorId;
  antiGravityEnabled: boolean;
  aspectRatio: AspectRatio;
  artworkId: string;
  imageSource: ImageSourceKind;
  visualGrade: VisualGrade;
  kinetic?: KineticFrameTransform;
  plaqueBurnIn?: {
    title: string;
    year: number;
    materials: string;
    theme: string;
  } | null;
}

const spriteCache = new Map<string, SculptureSprite>();
const imagePromiseCache = new Map<string, Promise<HTMLImageElement>>();

export function loadStudioImage(
  src: string,
  forceRefresh = false
): Promise<HTMLImageElement> {
  if (forceRefresh) {
    imagePromiseCache.delete(src);
  }
  const cached = imagePromiseCache.get(src);
  if (cached) return cached;

  const promise = loadStudioPlateUrl(src)
    .then(
      (resolved) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          if (!resolved.startsWith('data:')) {
            img.crossOrigin = 'anonymous';
          }
          img.onload = () => resolve(img);
          img.onerror = (err) => {
            imagePromiseCache.delete(src);
            reject(err);
          };
          img.src = resolved;
        })
    )
    .catch((err) => {
      imagePromiseCache.delete(src);
      throw err;
    });

  imagePromiseCache.set(src, promise);
  return promise;
}

/**
 * Edge-connected BFS studio background extractor with soft anti-aliased edge
 * decontamination so sculptures sit cleanly against any Color Matrix cyclorama
 * or White Cube plinth without grey halos.
 */
export function extractSculptureSprite(
  img: HTMLImageElement,
  cacheKey: string,
  imageSource: ImageSourceKind
): SculptureSprite {
  const existing = spriteCache.get(cacheKey);
  if (existing) return existing;

  const naturalW = img.naturalWidth || img.width || 1024;
  const naturalH = img.naturalHeight || img.height || 1024;

  // Limit processing resolution for ultra-snappy first-frame rendering while preserving sharp edges
  const maxDim = 920;
  const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
  const w = Math.max(1, Math.round(naturalW * scale));
  const h = Math.max(1, Math.round(naturalH * scale));

  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });

  if (!ctx || imageSource === 'live_api') {
    if (ctx) ctx.drawImage(img, 0, 0, w, h);
    const fallback: SculptureSprite = {
      canvas: offscreen,
      width: w,
      height: h,
      bbox: { x: 0, y: 0, w, h },
      fgRatio: 1,
      isCutout: false,
    };
    spriteCache.set(cacheKey, fallback);
    return fallback;
  }

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const total = w * h;

  const isNeutralBg = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return lum >= 146 && maxC - minC <= 23;
  };

  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushSeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (bgMask[idx] === 0 && isNeutralBg(idx)) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    pushSeed(x, 0);
    pushSeed(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    pushSeed(0, y);
    pushSeed(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    const p0 = idx * 4;
    const r0 = data[p0];
    const g0 = data[p0 + 1];
    const b0 = data[p0 + 2];

    const neighbors = [
      x + 1 < w ? idx + 1 : -1,
      x - 1 >= 0 ? idx - 1 : -1,
      y + 1 < h ? idx + w : -1,
      y - 1 >= 0 ? idx - w : -1,
    ];

    for (let k = 0; k < 4; k++) {
      const nIdx = neighbors[k];
      if (nIdx >= 0 && bgMask[nIdx] === 0) {
        const pn = nIdx * 4;
        const dr = Math.abs(data[pn] - r0);
        const dg = Math.abs(data[pn + 1] - g0);
        const db = Math.abs(data[pn + 2] - b0);
        if (dr + dg + db <= 26 && isNeutralBg(nIdx)) {
          bgMask[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
  }

  // Secondary pass: detect enclosed interior studio-backdrop pockets (e.g., chair slats/legs, hourglass frame, umbrella wires)
  const isInteriorSeed = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    return lum >= 188 && chroma <= 14;
  };

  const isInteriorRegion = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    return lum >= 184 && chroma <= 15;
  };

  const interiorVisited = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  const compNodes: number[] = [];

  for (let i = 0; i < total; i++) {
    if (bgMask[i] !== 0 || interiorVisited[i] !== 0 || !isInteriorSeed(i)) {
      continue;
    }

    let cHead = 0;
    let cTail = 0;
    compNodes.length = 0;
    interiorVisited[i] = 1;
    compQueue[cTail++] = i;

    while (cHead < cTail) {
      const curr = compQueue[cHead++];
      compNodes.push(curr);
      const cx = curr % w;
      const cy = (curr - cx) / w;

      const cNeighbors = [
        cx + 1 < w ? curr + 1 : -1,
        cx - 1 >= 0 ? curr - 1 : -1,
        cy + 1 < h ? curr + w : -1,
        cy - 1 >= 0 ? curr - w : -1,
      ];

      for (let k = 0; k < 4; k++) {
        const nIdx = cNeighbors[k];
        if (
          nIdx >= 0 &&
          bgMask[nIdx] === 0 &&
          interiorVisited[nIdx] === 0 &&
          isInteriorRegion(nIdx)
        ) {
          interiorVisited[nIdx] = 1;
          compQueue[cTail++] = nIdx;
        }
      }
    }

    if (compNodes.length >= 120) {
      for (let m = 0; m < compNodes.length; m++) {
        bgMask[compNodes[m]] = 1;
      }
      // Expand 1 soft edge pass into immediate neutral perimeter pixels of the pocket
      for (let m = 0; m < compNodes.length; m++) {
        const curr = compNodes[m];
        const p0 = curr * 4;
        const r0 = data[p0];
        const g0 = data[p0 + 1];
        const b0 = data[p0 + 2];
        const cx = curr % w;
        const cy = (curr - cx) / w;
        const cNeighbors = [
          cx + 1 < w ? curr + 1 : -1,
          cx - 1 >= 0 ? curr - 1 : -1,
          cy + 1 < h ? curr + w : -1,
          cy - 1 >= 0 ? curr - w : -1,
        ];
        for (let k = 0; k < 4; k++) {
          const nIdx = cNeighbors[k];
          if (nIdx >= 0 && bgMask[nIdx] === 0) {
            const pn = nIdx * 4;
            const r = data[pn];
            const g = data[pn + 1];
            const b = data[pn + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const chroma = Math.max(r, g, b) - Math.min(r, g, b);
            const step = Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(b - b0);
            if (lum >= 158 && chroma <= 20 && step <= 20) {
              bgMask[nIdx] = 1;
            }
          }
        }
      }
    }
  }

  // Compute alpha + 1px soft edge feather & spill decontamination
  const alpha = new Uint8Array(total);
  let fgCount = 0;
  for (let i = 0; i < total; i++) {
    if (bgMask[i] === 0) {
      alpha[i] = 255;
      fgCount++;
    }
  }

  const fgRatio = fgCount / total;
  if (fgRatio < 0.06 || fgRatio > 0.94) {
    // Sanity fallback: image did not match studio seamless backdrop cleanly
    const rawSprite: SculptureSprite = {
      canvas: offscreen,
      width: w,
      height: h,
      bbox: { x: 0, y: 0, w, h },
      fgRatio,
      isCutout: false,
    };
    spriteCache.set(cacheKey, rawSprite);
    return rawSprite;
  }

  // Feather perimeter foreground pixels that border background & gently decontaminate neutral grey halo
  const feathered = new Uint8Array(alpha);
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (bgMask[idx] === 1) continue;

      let bgNeighbors = 0;
      if (bgMask[idx - 1]) bgNeighbors++;
      if (bgMask[idx + 1]) bgNeighbors++;
      if (bgMask[idx - w]) bgNeighbors++;
      if (bgMask[idx + w]) bgNeighbors++;

      const p = idx * 4;
      if (bgNeighbors > 0) {
        const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        const chroma =
          Math.max(data[p], data[p + 1], data[p + 2]) -
          Math.min(data[p], data[p + 1], data[p + 2]);
        if (lum > 155 && chroma < 24) {
          // Semi-transparent edge fringe pixel: attenuate alpha and slightly darken neutral spill
          feathered[idx] = bgNeighbors >= 2 ? 90 : 170;
          data[p] = Math.max(0, data[p] - 28);
          data[p + 1] = Math.max(0, data[p + 1] - 28);
          data[p + 2] = Math.max(0, data[p + 2] - 28);
        } else {
          feathered[idx] = bgNeighbors >= 3 ? 165 : 225;
        }
      }

      if (feathered[idx] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    data[i * 4 + 3] = feathered[i];
  }
  ctx.putImageData(imageData, 0, 0);

  const bbox =
    maxX >= minX && maxY >= minY
      ? {
          x: Math.max(0, minX - 2),
          y: Math.max(0, minY - 2),
          w: Math.min(w, maxX - minX + 4),
          h: Math.min(h, maxY - minY + 4),
        }
      : { x: 0, y: 0, w, h };

  const sprite: SculptureSprite = {
    canvas: offscreen,
    width: w,
    height: h,
    bbox,
    fgRatio,
    isCutout: true,
  };
  spriteCache.set(cacheKey, sprite);
  return sprite;
}

export function getExportDimensions(aspectRatio: AspectRatio): {
  width: number;
  height: number;
} {
  switch (aspectRatio) {
    case '9:16':
      return { width: 1080, height: 1920 };
    case '3:4':
      return { width: 1200, height: 1600 };
    case '1:1':
    default:
      return { width: 1440, height: 1440 };
  }
}

export function getGifDimensions(aspectRatio: AspectRatio): {
  width: number;
  height: number;
} {
  switch (aspectRatio) {
    case '9:16':
      return { width: 396, height: 704 };
    case '3:4':
      return { width: 450, height: 600 };
    case '1:1':
    default:
      return { width: 520, height: 520 };
  }
}

function drawColorMatrixBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  colorId: StudioColorId,
  lightShiftX: number
) {
  const colorMeta = STUDIO_COLOR_MAP[colorId] ?? STUDIO_COLOR_MAP.cobalt_blue;
  ctx.fillStyle = colorMeta.hex;
  ctx.fillRect(0, 0, width, height);

  // Soft overhead studio key-light cyclorama falloff
  const keyCenterX = width * (0.46 + lightShiftX * 0.08);
  const keyCenterY = height * 0.34;
  const keyGrad = ctx.createRadialGradient(
    keyCenterX,
    keyCenterY,
    width * 0.04,
    width * 0.5,
    height * 0.45,
    Math.max(width, height) * 0.78
  );
  keyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  keyGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
  keyGrad.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = keyGrad;
  ctx.fillRect(0, 0, width, height);

  // Gentle studio floor sweep reflection near bottom 22%
  const floorSweep = ctx.createLinearGradient(0, height * 0.72, 0, height);
  floorSweep.addColorStop(0, 'rgba(0, 0, 0, 0)');
  floorSweep.addColorStop(0.6, 'rgba(255, 255, 255, 0.05)');
  floorSweep.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
  ctx.fillStyle = floorSweep;
  ctx.fillRect(0, height * 0.72, width, height * 0.28);
}

function drawWhiteCubeGallery(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  antiGravityEnabled: boolean,
  lightShiftX: number
) {
  // Matte museum wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, height * 0.78);
  wallGrad.addColorStop(0, '#E9E8E2');
  wallGrad.addColorStop(0.65, '#F2F1EC');
  wallGrad.addColorStop(1, '#E5E3DC');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft directional overhead skylight
  const skylight = ctx.createRadialGradient(
    width * (0.48 + lightShiftX * 0.06),
    height * 0.18,
    width * 0.05,
    width * 0.5,
    height * 0.35,
    Math.max(width, height) * 0.72
  );
  skylight.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  skylight.addColorStop(1, 'rgba(215, 212, 204, 0.18)');
  ctx.fillStyle = skylight;
  ctx.fillRect(0, 0, width, height);

  // Gallery floor horizon plane
  const horizonY = height * 0.77;
  const floorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  floorGrad.addColorStop(0, '#DCDAD2');
  floorGrad.addColorStop(0.3, '#E4E2DA');
  floorGrad.addColorStop(1, '#CFCBC1');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Subtle architectural gallery wall/floor seam
  ctx.strokeStyle = 'rgba(130, 126, 118, 0.22)';
  ctx.lineWidth = Math.max(1, width * 0.0014);
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(width, horizonY);
  ctx.stroke();

  // Architectural matte white museum plinth centered beneath object
  const plinthTopY = height * (antiGravityEnabled ? 0.795 : 0.765);
  const plinthWidth = Math.min(width * 0.54, height * 0.48);
  const plinthX = (width - plinthWidth) / 2;
  const plinthTopH = height * 0.036;

  // Plinth floor shadow
  const plinthFloorShadow = ctx.createLinearGradient(
    plinthX - width * 0.04,
    0,
    plinthX + plinthWidth + width * 0.06,
    0
  );
  plinthFloorShadow.addColorStop(0, 'rgba(0,0,0,0)');
  plinthFloorShadow.addColorStop(0.2, 'rgba(25,24,22,0.16)');
  plinthFloorShadow.addColorStop(0.85, 'rgba(25,24,22,0.22)');
  plinthFloorShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = plinthFloorShadow;
  ctx.fillRect(
    plinthX - width * 0.03,
    height - height * 0.025,
    plinthWidth + width * 0.08,
    height * 0.025
  );

  // Plinth top plane (perspective trapezoid)
  const inset = plinthWidth * 0.055;
  ctx.fillStyle = '#F7F6F1';
  ctx.beginPath();
  ctx.moveTo(plinthX + inset, plinthTopY - plinthTopH);
  ctx.lineTo(plinthX + plinthWidth - inset, plinthTopY - plinthTopH);
  ctx.lineTo(plinthX + plinthWidth, plinthTopY);
  ctx.lineTo(plinthX, plinthTopY);
  ctx.closePath();
  ctx.fill();

  // Plinth front vertical face
  const faceGrad = ctx.createLinearGradient(
    plinthX,
    plinthTopY,
    plinthX + plinthWidth,
    plinthTopY
  );
  faceGrad.addColorStop(0, '#EBEAE4');
  faceGrad.addColorStop(0.75, '#E2E0D9');
  faceGrad.addColorStop(1, '#D6D4CC');
  ctx.fillStyle = faceGrad;
  ctx.fillRect(plinthX, plinthTopY, plinthWidth, height - plinthTopY);

  // Crisp top chamfer highlight on plinth edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(1, width * 0.0016);
  ctx.beginPath();
  ctx.moveTo(plinthX, plinthTopY);
  ctx.lineTo(plinthX + plinthWidth, plinthTopY);
  ctx.stroke();

  // Left & right hairline plinth edges
  ctx.strokeStyle = 'rgba(130, 127, 120, 0.25)';
  ctx.beginPath();
  ctx.moveTo(plinthX, plinthTopY);
  ctx.lineTo(plinthX, height);
  ctx.moveTo(plinthX + plinthWidth, plinthTopY);
  ctx.lineTo(plinthX + plinthWidth, height);
  ctx.stroke();

  return {
    surfaceY: plinthTopY - plinthTopH * 0.45,
    plinthWidth,
  };
}

function drawGroundedOrHoverShadow(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  surfaceY: number,
  shadowWidth: number,
  antiGravityEnabled: boolean,
  backgroundMode: BackgroundMode,
  backgroundColor: StudioColorId,
  kinetic?: KineticFrameTransform
) {
  const colorMeta = STUDIO_COLOR_MAP[backgroundColor] ?? STUDIO_COLOR_MAP.cobalt_blue;
  const shadowColor =
    backgroundMode === 'white_cube' ? '#1E1D1A' : colorMeta.shadowHex;

  const hoverScale = kinetic?.shadowScale ?? (antiGravityEnabled ? 0.84 : 1);
  const w = shadowWidth * hoverScale;
  const h = antiGravityEnabled ? w * 0.14 : w * 0.11;
  const baseOpacity = antiGravityEnabled
    ? backgroundMode === 'white_cube'
      ? 0.26
      : 0.42
    : backgroundMode === 'white_cube'
      ? 0.42
      : 0.56;
  const opacity = baseOpacity * (kinetic?.shadowOpacity ?? 1);

  ctx.save();
  // Slight directional offset to bottom-right matching upper-left studio key light
  const offsetX = centerX + w * 0.04;
  ctx.translate(offsetX, surfaceY);
  ctx.scale(1, h / Math.max(1, w));

  const grad = ctx.createRadialGradient(0, 0, w * 0.04, 0, 0, w * 0.54);
  const rgb = hexToRgb(shadowColor);
  grad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`);
  grad.addColorStop(
    0.45,
    `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity * (antiGravityEnabled ? 0.45 : 0.62)})`
  );
  grad.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Sharp core contact line when grounded (1G)
  if (!antiGravityEnabled) {
    const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, w * 0.34);
    coreGrad.addColorStop(0, `rgba(0, 0, 0, ${opacity * 0.72})`);
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function renderStudioFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sprite: SculptureSprite,
  options: RenderStudioOptions
) {
  const {
    backgroundMode,
    backgroundColor,
    antiGravityEnabled,
    aspectRatio,
    artworkId,
    visualGrade,
    kinetic,
    plaqueBurnIn,
  } = options;

  ctx.clearRect(0, 0, width, height);
  const lightShiftX = kinetic?.lightShiftX ?? 0;

  let surfaceY = height * (antiGravityEnabled ? 0.815 : 0.805);

  if (backgroundMode === 'white_cube') {
    const cubeInfo = drawWhiteCubeGallery(
      ctx,
      width,
      height,
      antiGravityEnabled,
      lightShiftX
    );
    surfaceY = cubeInfo.surfaceY;
  } else {
    drawColorMatrixBackdrop(ctx, width, height, backgroundColor, lightShiftX);
  }

  if (!sprite.isCutout) {
    // Full-bleed live API image fallback (centered cover with subtle museum framing)
    const imgAspect = sprite.width / Math.max(1, sprite.height);
    const canvasAspect = width / Math.max(1, height);
    let drawW = width;
    let drawH = height;
    if (imgAspect > canvasAspect) {
      drawH = height;
      drawW = height * imgAspect;
    } else {
      drawW = width;
      drawH = width / imgAspect;
    }
    const dx = (kinetic?.dx ?? 0) * width;
    const dy = (kinetic?.dy ?? 0) * height;
    ctx.save();
    ctx.translate(width / 2 + dx, height / 2 + dy);
    if (kinetic?.rotationDeg) {
      ctx.rotate((kinetic.rotationDeg * Math.PI) / 180);
    }
    const kScale = kinetic?.scale ?? 1;
    ctx.scale(kScale, kScale);
    ctx.drawImage(sprite.canvas, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return;
  }

  const artMeta =
    CURATED_ARTWORKS.find((a) => a.id === artworkId) ?? CURATED_ARTWORKS[0];

  const bbox = sprite.bbox;
  const maxWidthFrac =
    aspectRatio === '9:16' ? 0.78 : aspectRatio === '3:4' ? 0.76 : 0.72;
  const maxHeightFrac =
    aspectRatio === '9:16'
      ? Math.min(0.6, artMeta.frameHeightRatio * 0.76)
      : aspectRatio === '3:4'
        ? Math.min(0.66, artMeta.frameHeightRatio * 0.88)
        : Math.min(0.7, artMeta.frameHeightRatio * 0.92);

  const availW = width * maxWidthFrac * visualGrade.scaleBias;
  const availH = height * maxHeightFrac * visualGrade.scaleBias;
  const fitScale = Math.min(
    availW / Math.max(1, bbox.w),
    availH / Math.max(1, bbox.h)
  );

  const drawW = bbox.w * fitScale;
  const drawH = bbox.h * fitScale;

  const hoverLift = antiGravityEnabled ? height * 0.085 : 0;
  const kDx = (kinetic?.dx ?? 0) * width;
  const kDy = (kinetic?.dy ?? 0) * height;
  const kScale = kinetic?.scale ?? 1;
  const kRot = ((kinetic?.rotationDeg ?? 0) * Math.PI) / 180;

  const shadowWidth = Math.max(
    drawW * 0.74,
    width * artMeta.shadowWidthRatio * 0.78
  );

  // Draw physically accurate floor/plinth shadow directly below object center
  drawGroundedOrHoverShadow(
    ctx,
    width / 2 + kDx * 0.65,
    surfaceY,
    shadowWidth,
    antiGravityEnabled,
    backgroundMode,
    backgroundColor,
    kinetic
  );

  // Draw sculpture positioned cleanly above surface (grounded or suspended in Anti-Gravity)
  const bottomAnchorY = surfaceY - hoverLift + kDy;
  const objCenterX = width / 2 + kDx;
  const objCenterY = bottomAnchorY - drawH / 2;

  ctx.save();
  ctx.translate(objCenterX, objCenterY);
  if (kRot !== 0) ctx.rotate(kRot);
  if (kScale !== 1) ctx.scale(kScale, kScale);

  // Apply subtle deterministic photographic grade
  ctx.filter = `contrast(${visualGrade.contrast}) saturate(${visualGrade.saturate}) brightness(${visualGrade.brightness}) sepia(${visualGrade.sepia}) hue-rotate(${visualGrade.hueRotate}deg)`;

  ctx.drawImage(
    sprite.canvas,
    bbox.x,
    bbox.y,
    bbox.w,
    bbox.h,
    -drawW / 2,
    -drawH / 2,
    drawW,
    drawH
  );
  ctx.filter = 'none';
  ctx.restore();

  // Optional archival curator plaque burn-in for exported gallery sheets
  if (plaqueBurnIn) {
    const pad = Math.round(width * 0.036);
    const boxW = Math.min(width * 0.48, 480);
    const boxH = Math.round(Math.max(82, height * 0.088));
    const bx = pad;
    const by = height - boxH - pad;

    ctx.save();
    ctx.fillStyle = 'rgba(245, 243, 237, 0.94)';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = 'rgba(28, 28, 32, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.fillStyle = '#141417';
    ctx.font = `600 ${Math.round(boxH * 0.22)}px Georgia, serif`;
    ctx.fillText(
      `${plaqueBurnIn.title}, ${plaqueBurnIn.year}`.slice(0, 46),
      bx + 14,
      by + Math.round(boxH * 0.36)
    );

    ctx.fillStyle = '#52525B';
    ctx.font = `500 ${Math.round(boxH * 0.14)}px monospace`;
    ctx.fillText(
      plaqueBurnIn.materials.slice(0, 56),
      bx + 14,
      by + Math.round(boxH * 0.62)
    );
    ctx.fillText(
      `THEME // ${plaqueBurnIn.theme.toUpperCase()}`,
      bx + 14,
      by + Math.round(boxH * 0.83)
    );
    ctx.restore();
  }
}
