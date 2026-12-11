import { STUDIO_COLOR_MAP } from '@/data/catalog';
import { AbsurdState } from '@/types/absurd';

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function buildSafeSlug(title: string | undefined, seed: number): string {
  const base = (title || 'absurd-sculpture')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return `${base || 'absurd-sculpture'}-${seed}`;
}

export async function exportCanvasPNG(
  canvas: HTMLCanvasElement,
  filename: string
): Promise<void> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('PNG export failed'))),
      'image/png'
    );
  });
  triggerBlobDownload(blob, filename);
}

export async function exportCanvasJPG(
  canvas: HTMLCanvasElement,
  filename: string,
  quality = 0.92
): Promise<void> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('JPG export failed'))),
      'image/jpeg',
      quality
    );
  });
  triggerBlobDownload(blob, filename);
}

/**
 * Pure TypeScript standards-compliant uncompressed 24-bit RGB Baseline TIFF encoder
 * with 300 DPI metadata tags so Print / Exhibition .tif files open in Photoshop,
 * Preview, and archival print workflows.
 */
export function encodeBaselineRGBTIFF(
  imageData: ImageData,
  dpi = 300
): Uint8Array {
  const width = imageData.width;
  const height = imageData.height;
  const rgba = imageData.data;
  const pixelBytesLen = width * height * 3;

  const entryCount = 12;
  const headerSize = 8;
  const ifdSize = 2 + entryCount * 12 + 4;
  const bitsPerSampleOffset = headerSize + ifdSize; // 6 bytes (3 * uint16)
  const xResOffset = bitsPerSampleOffset + 6; // 8 bytes (2 * uint32)
  const yResOffset = xResOffset + 8; // 8 bytes (2 * uint32)
  const stripOffset = yResOffset + 8;
  const totalBytes = stripOffset + pixelBytesLen;

  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  const out = new Uint8Array(buffer);

  // Little-endian TIFF header: "II", 42, IFD0 offset = 8
  view.setUint8(0, 0x49);
  view.setUint8(1, 0x49);
  view.setUint16(2, 42, true);
  view.setUint32(4, headerSize, true);

  let pos = headerSize;
  view.setUint16(pos, entryCount, true);
  pos += 2;

  const writeTag = (
    tag: number,
    type: number,
    count: number,
    valueOrOffset: number
  ) => {
    view.setUint16(pos, tag, true);
    view.setUint16(pos + 2, type, true);
    view.setUint32(pos + 4, count, true);
    view.setUint32(pos + 8, valueOrOffset, true);
    pos += 12;
  };

  // Tags MUST be sorted in strictly ascending order per Baseline TIFF 6.0 spec
  writeTag(256, 4, 1, width); // ImageWidth (LONG)
  writeTag(257, 4, 1, height); // ImageLength (LONG)
  writeTag(258, 3, 3, bitsPerSampleOffset); // BitsPerSample [8,8,8]
  writeTag(259, 3, 1, 1); // Compression = 1 (None)
  writeTag(262, 3, 1, 2); // PhotometricInterpretation = 2 (RGB)
  writeTag(273, 4, 1, stripOffset); // StripOffsets
  writeTag(277, 3, 1, 3); // SamplesPerPixel = 3
  writeTag(278, 4, 1, height); // RowsPerStrip
  writeTag(279, 4, 1, pixelBytesLen); // StripByteCounts
  writeTag(282, 5, 1, xResOffset); // XResolution (RATIONAL)
  writeTag(283, 5, 1, yResOffset); // YResolution (RATIONAL)
  writeTag(296, 3, 1, 2); // ResolutionUnit = 2 (Inches)

  // Next IFD offset = 0
  view.setUint32(pos, 0, true);

  // BitsPerSample values [8, 8, 8]
  view.setUint16(bitsPerSampleOffset, 8, true);
  view.setUint16(bitsPerSampleOffset + 2, 8, true);
  view.setUint16(bitsPerSampleOffset + 4, 8, true);

  // XResolution & YResolution rationals (dpi / 1)
  view.setUint32(xResOffset, dpi, true);
  view.setUint32(xResOffset + 4, 1, true);
  view.setUint32(yResOffset, dpi, true);
  view.setUint32(yResOffset + 4, 1, true);

  // Write RGB interleaved pixels
  let dst = stripOffset;
  for (let i = 0; i < rgba.length; i += 4) {
    out[dst++] = rgba[i];
    out[dst++] = rgba[i + 1];
    out[dst++] = rgba[i + 2];
  }

  return out;
}

export function exportCanvasTIFF(
  canvas: HTMLCanvasElement,
  filename: string
): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable for TIFF export');
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const tiffBytes = encodeBaselineRGBTIFF(imageData, 300);
  const copy = new Uint8Array(tiffBytes);
  const blob = new Blob([copy.buffer], { type: 'image/tiff' });
  triggerBlobDownload(blob, filename);
}

export async function exportExhibitionPDF(
  canvas: HTMLCanvasElement,
  state: Pick<
    AbsurdState,
    | 'curatorStatement'
    | 'theme'
    | 'baseObject'
    | 'backgroundMode'
    | 'backgroundColor'
    | 'antiGravityEnabled'
    | 'aspectRatio'
    | 'seed'
  >,
  filename: string
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = 210;
  const pageH = 297;
  const margin = 18;

  // Archival museum ivory page stock
  doc.setFillColor(246, 244, 239);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Header metadata rule
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(95, 95, 102);
  doc.text('ABSURD.AI // CONCEPTUAL ARCHIVE EXHIBITION SHEET', margin, 16);
  doc.text(`SEED #${state.seed}`, pageW - margin, 16, { align: 'right' });

  doc.setDrawColor(210, 207, 198);
  doc.setLineWidth(0.3);
  doc.line(margin, 19, pageW - margin, 19);

  // Fit rendered studio artwork cleanly within upper 178mm showcase area
  const maxBoxW = pageW - margin * 2;
  const maxBoxH = 168;
  const imgRatio = canvas.width / Math.max(1, canvas.height);
  let drawW = maxBoxW;
  let drawH = drawW / imgRatio;
  if (drawH > maxBoxH) {
    drawH = maxBoxH;
    drawW = drawH * imgRatio;
  }
  const imgX = (pageW - drawW) / 2;
  const imgY = 26 + (maxBoxH - drawH) / 2;

  const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
  doc.addImage(dataUrl, 'JPEG', imgX, imgY, drawW, drawH);

  // Crisp gallery frame border
  doc.setDrawColor(40, 40, 46);
  doc.setLineWidth(0.25);
  doc.rect(imgX, imgY, drawW, drawH);

  // Curator Plaque section
  const plaqueY = 205;
  doc.setDrawColor(200, 197, 188);
  doc.line(margin, plaqueY, pageW - margin, plaqueY);

  const st = state.curatorStatement;
  const title = st?.title || `Untitled (${state.baseObject})`;
  const year = st?.year || 2026;

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(20, 20, 24);
  doc.text(`${title}, ${year}`, margin, plaqueY + 11);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(92, 92, 99);
  const materialsLine = doc.splitTextToSize(
    `Materials: ${st?.materials || state.baseObject}`,
    maxBoxW
  );
  doc.text(materialsLine, margin, plaqueY + 19);

  const stmtOffset = plaqueY + 21 + materialsLine.length * 4.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(36, 36, 42);
  const stmtLines = doc.splitTextToSize(
    st?.artistStatement || '',
    maxBoxW
  );
  doc.text(stmtLines, margin, stmtOffset);

  // Footer provenance specifications
  const colorMeta = STUDIO_COLOR_MAP[state.backgroundColor];
  const bgSpec =
    state.backgroundMode === 'white_cube'
      ? 'White Cube Gallery Plinth'
      : `Cyclorama ${colorMeta.name} (${colorMeta.hex})`;

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 118);
  doc.line(margin, pageH - 20, pageW - margin, pageH - 20);
  doc.text(
    `THEME: ${state.theme}  |  PRINCIPLE: ${st?.principle || 'Context Clash'}  |  GRAVITY: ${
      state.antiGravityEnabled ? 'ZERO-G' : '1G'
    }`,
    margin,
    pageH - 14
  );
  doc.text(
    `STAGE: ${bgSpec}  |  RATIO: ${state.aspectRatio}`,
    margin,
    pageH - 9.5
  );

  doc.save(filename);
}

export function buildRecipeJSON(
  state: Pick<
    AbsurdState,
    | 'baseObject'
    | 'theme'
    | 'modifiers'
    | 'backgroundMode'
    | 'backgroundColor'
    | 'antiGravityEnabled'
    | 'aspectRatio'
    | 'layers'
    | 'curatorStatement'
    | 'seed'
    | 'compiledPrompt'
    | 'artworkId'
  >,
  exportedAt = new Date().toISOString()
) {
  const colorMeta = STUDIO_COLOR_MAP[state.backgroundColor];
  return {
    schema: 'absurd.ai/recipe/v1',
    exportedAt,
    seed: state.seed,
    concept: {
      theme: state.theme,
      baseObject: state.baseObject,
      modifiers: state.modifiers,
      principle: state.curatorStatement?.principle ?? 'Context Clash',
    },
    studio: {
      backgroundMode: state.backgroundMode,
      backgroundColorId: state.backgroundColor,
      backgroundColorName:
        state.backgroundMode === 'white_cube'
          ? 'White Cube Gallery'
          : colorMeta.name,
      backgroundHex:
        state.backgroundMode === 'white_cube' ? '#F2F1EC' : colorMeta.hex,
      antiGravityEnabled: state.antiGravityEnabled,
      aspectRatio: state.aspectRatio,
      plateId: state.artworkId,
    },
    layers: state.layers.map((l) => ({
      id: l.id,
      role: l.role,
      value: l.value,
      isLocked: l.isLocked,
    })),
    curatorPlaque: state.curatorStatement,
    compiledMasterPrompt: state.compiledPrompt,
  };
}

export function exportRecipeJSON(
  state: Parameters<typeof buildRecipeJSON>[0],
  filename: string
): void {
  const payload = buildRecipeJSON(state);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  triggerBlobDownload(blob, filename);
}
