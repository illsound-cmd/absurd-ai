'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileImage,
  Film,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { STUDIO_COLOR_MAP } from '@/data/catalog';
import {
  buildRecipeJSON,
  buildSafeSlug,
  exportCanvasJPG,
  exportCanvasPNG,
  exportCanvasTIFF,
  exportExhibitionPDF,
  exportRecipeJSON,
  triggerBlobDownload,
} from '@/lib/exportEngine';
import {
  generateKineticGif,
  GenerateKineticGifResult,
} from '@/lib/kineticGif';
import { computeKineticFrame, KINETIC_PRESETS } from '@/lib/kineticPresets';
import {
  extractSculptureSprite,
  getExportDimensions,
  loadStudioImage,
  renderStudioFrame,
  SculptureSprite,
} from '@/lib/studioCompositor';
import { useAbsurdStore } from '@/store/useAbsurdStore';
import { KineticStyle } from '@/types/absurd';

type ExportTab = 'digital' | 'print' | 'recipe' | 'kinetic';

export function ExportModal() {
  const exportModalOpen = useAbsurdStore((s) => s.exportModalOpen);
  const setExportModalOpen = useAbsurdStore((s) => s.setExportModalOpen);
  const baseObject = useAbsurdStore((s) => s.baseObject);
  const theme = useAbsurdStore((s) => s.theme);
  const modifiers = useAbsurdStore((s) => s.modifiers);
  const backgroundMode = useAbsurdStore((s) => s.backgroundMode);
  const backgroundColor = useAbsurdStore((s) => s.backgroundColor);
  const antiGravityEnabled = useAbsurdStore((s) => s.antiGravityEnabled);
  const aspectRatio = useAbsurdStore((s) => s.aspectRatio);
  const layers = useAbsurdStore((s) => s.layers);
  const curatorStatement = useAbsurdStore((s) => s.curatorStatement);
  const seed = useAbsurdStore((s) => s.seed);
  const compiledPrompt = useAbsurdStore((s) => s.compiledPrompt);
  const artworkId = useAbsurdStore((s) => s.artworkId);
  const imageUrl = useAbsurdStore((s) => s.imageUrl);
  const imageSource = useAbsurdStore((s) => s.imageSource);
  const visualGrade = useAbsurdStore((s) => s.visualGrade);
  const kineticStyle = useAbsurdStore((s) => s.kineticStyle);
  const setKineticStyle = useAbsurdStore((s) => s.setKineticStyle);

  const [activeTab, setActiveTab] = useState<ExportTab>('digital');
  const [recipeTimestamp, setRecipeTimestamp] = useState(
    '2026-12-11T13:00:00.000Z'
  );
  const [jpgQuality, setJpgQuality] = useState(0.92);
  const [burnPlaque, setBurnPlaque] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [copiedRecipe, setCopiedRecipe] = useState(false);

  const [gifAmplitude, setGifAmplitude] = useState(1);
  const [gifGenerating, setGifGenerating] = useState(false);
  const [gifProgress, setGifProgress] = useState(0);
  const [gifResultRecord, setGifResultRecord] = useState<{
    signature: string;
    result: GenerateKineticGifResult;
  } | null>(null);

  const gifConfigSignature = `${imageUrl}|${backgroundMode}|${backgroundColor}|${antiGravityEnabled}|${aspectRatio}|${seed}|${kineticStyle}|${gifAmplitude}`;
  const gifResult =
    gifResultRecord?.signature === gifConfigSignature
      ? gifResultRecord.result
      : null;

  const [sprite, setSprite] = useState<SculptureSprite | null>(null);
  const kineticPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load current studio plate sprite for hi-res export & kinetic GIF generation
  useEffect(() => {
    if (!exportModalOpen || !imageUrl) return;
    let cancelled = false;
    loadStudioImage(imageUrl)
      .then((img) => {
        if (cancelled) return;
        setSprite(
          extractSculptureSprite(
            img,
            `${imageUrl}::${imageSource}`,
            imageSource
          )
        );
      })
      .catch(() => {
        // Ignore load error
      });
    return () => {
      cancelled = true;
    };
  }, [exportModalOpen, imageUrl, imageSource]);

  // Revoke encoded GIF blob URL on unmount or replacement
  useEffect(() => {
    const url = gifResultRecord?.result.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [gifResultRecord]);

  // Live animated preview inside Kinetic GIF tab
  useEffect(() => {
    if (!exportModalOpen || activeTab !== 'kinetic' || !sprite) return;
    const canvas = kineticPreviewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dims = getExportDimensions(aspectRatio);
    const scale = Math.min(260 / dims.width, 280 / dims.height);
    const pw = Math.max(120, Math.round(dims.width * scale));
    const ph = Math.max(120, Math.round(dims.height * scale));
    canvas.width = pw;
    canvas.height = ph;

    let rafId = 0;
    const start = performance.now();
    const loopMs = 2400;

    const tick = (now: number) => {
      const t = ((now - start) % loopMs) / loopMs;
      const kinetic = computeKineticFrame(
        t,
        kineticStyle,
        gifAmplitude,
        antiGravityEnabled
      );
      renderStudioFrame(ctx, pw, ph, sprite, {
        backgroundMode,
        backgroundColor,
        antiGravityEnabled,
        aspectRatio,
        artworkId,
        imageSource,
        visualGrade,
        kinetic,
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    exportModalOpen,
    activeTab,
    sprite,
    aspectRatio,
    kineticStyle,
    gifAmplitude,
    antiGravityEnabled,
    backgroundMode,
    backgroundColor,
    artworkId,
    imageSource,
    visualGrade,
  ]);

  const recipeJsonText = useMemo(() => {
    if (activeTab !== 'recipe') return '';
    const payload = buildRecipeJSON(
      {
        baseObject,
        theme,
        modifiers,
        backgroundMode,
        backgroundColor,
        antiGravityEnabled,
        aspectRatio,
        layers,
        curatorStatement,
        seed,
        compiledPrompt,
        artworkId,
      },
      recipeTimestamp
    );
    return JSON.stringify(payload, null, 2);
  }, [
    activeTab,
    recipeTimestamp,
    baseObject,
    theme,
    modifiers,
    backgroundMode,
    backgroundColor,
    antiGravityEnabled,
    aspectRatio,
    layers,
    curatorStatement,
    seed,
    compiledPrompt,
    artworkId,
  ]);

  if (!exportModalOpen) return null;

  const slug = buildSafeSlug(curatorStatement?.title, seed);
  const dims = getExportDimensions(aspectRatio);
  const colorMeta =
    STUDIO_COLOR_MAP[backgroundColor] ?? STUDIO_COLOR_MAP.cobalt_blue;

  const renderHiResOffscreen = async (): Promise<HTMLCanvasElement> => {
    const activeSprite =
      sprite ??
      extractSculptureSprite(
        await loadStudioImage(imageUrl),
        `${imageUrl}::${imageSource}`,
        imageSource
      );

    const canvas = document.createElement('canvas');
    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    renderStudioFrame(ctx, dims.width, dims.height, activeSprite, {
      backgroundMode,
      backgroundColor,
      antiGravityEnabled,
      aspectRatio,
      artworkId,
      imageSource,
      visualGrade,
      plaqueBurnIn:
        burnPlaque && curatorStatement
          ? {
              title: curatorStatement.title,
              year: curatorStatement.year,
              materials: curatorStatement.materials,
              theme,
            }
          : null,
    });
    return canvas;
  };

  const handleRasterExport = async (
    format: 'png' | 'jpg' | 'tiff' | 'pdf'
  ) => {
    setExportingFormat(format);
    setExportStatus(null);
    try {
      const offscreen = await renderHiResOffscreen();
      if (format === 'png') {
        await exportCanvasPNG(offscreen, `${slug}.png`);
        setExportStatus(`Downloaded lossless ${slug}.png (${dims.width}×${dims.height}px)`);
      } else if (format === 'jpg') {
        await exportCanvasJPG(offscreen, `${slug}.jpg`, jpgQuality);
        setExportStatus(
          `Downloaded ${slug}.jpg (${Math.round(jpgQuality * 100)}% quality)`
        );
      } else if (format === 'tiff') {
        exportCanvasTIFF(offscreen, `${slug}.tif`);
        setExportStatus(`Downloaded 300-DPI RGB TIFF (${slug}.tif)`);
      } else if (format === 'pdf') {
        await exportExhibitionPDF(
          offscreen,
          {
            curatorStatement,
            theme,
            baseObject,
            backgroundMode,
            backgroundColor,
            antiGravityEnabled,
            aspectRatio,
            seed,
          },
          `${slug}-exhibition.pdf`
        );
        setExportStatus(`Downloaded Museum Exhibition Sheet (${slug}-exhibition.pdf)`);
      }
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : 'Export failed cleanly'
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const handleGenerateKineticGif = async () => {
    setGifGenerating(true);
    setGifProgress(0);
    setExportStatus(null);
    try {
      const activeSprite =
        sprite ??
        extractSculptureSprite(
          await loadStudioImage(imageUrl),
          `${imageUrl}::${imageSource}`,
          imageSource
        );

      const res = await generateKineticGif(
        activeSprite,
        {
          backgroundMode,
          backgroundColor,
          antiGravityEnabled,
          aspectRatio,
          artworkId,
          imageSource,
          visualGrade,
        },
        {
          style: kineticStyle,
          amplitude: gifAmplitude,
          frameCount: 32,
          delayMs: 65,
        },
        (progress) => setGifProgress(progress)
      );
      setGifResultRecord({ signature: gifConfigSignature, result: res });
      setExportStatus(
        `Encoded ${res.frameCount}-frame Kinetic GIF (${Math.round(
          res.sizeBytes / 1024
        )} KB)`
      );
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : 'Kinetic GIF encoding failed'
      );
    } finally {
      setGifGenerating(false);
    }
  };

  const handleCopyRecipe = async () => {
    try {
      await navigator.clipboard.writeText(recipeJsonText);
      setCopiedRecipe(true);
      setTimeout(() => setCopiedRecipe(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export and Kinetic Engine Modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border border-[#3A3A44] bg-[#121215] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#27272E] px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold tracking-wider text-[#F4F4F0] uppercase">
              03 // Export & Kinetic Engine
            </h2>
            <p className="font-mono text-[10px] text-[#7E7E8A]">
              {curatorStatement?.title || baseObject} • {dims.width}×{dims.height}px •{' '}
              {backgroundMode === 'white_cube'
                ? 'White Cube'
                : `${colorMeta.name} (${colorMeta.hex})`}
            </p>
          </div>
          <button
            type="button"
            id="btn-close-export-modal"
            onClick={() => setExportModalOpen(false)}
            aria-label="Close Export Modal"
            className="rounded-sm p-1.5 text-[#A1A1AA] hover:bg-[#202026] hover:text-[#F4F4F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tier Navigation Tabs */}
        <div className="grid grid-cols-4 border-b border-[#27272E] bg-[#0B0B0D]">
          {[
            { id: 'digital' as const, label: 'Digital (PNG/JPG)', icon: FileImage },
            { id: 'print' as const, label: 'Print (TIFF/PDF)', icon: Printer },
            { id: 'recipe' as const, label: 'Recipe (JSON)', icon: Code2 },
            { id: 'kinetic' as const, label: 'Kinetic GIF', icon: Film },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                id={`export-tab-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'recipe') {
                    setRecipeTimestamp(new Date().toISOString());
                  }
                }}
                className={`flex items-center justify-center gap-1.5 border-b-2 px-3 py-2.5 font-mono text-[11px] transition-colors ${
                  active
                    ? 'border-[#F4F4F0] bg-[#18181D] font-semibold text-[#F4F4F0]'
                    : 'border-transparent text-[#A1A1AA] hover:bg-[#141418] hover:text-[#F4F4F0]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'digital' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-sm border border-[#27272E] bg-[#18181D] p-3">
                <div>
                  <div className="text-xs font-medium text-[#F4F4F0]">
                    Embed Curator Plaque Stamp
                  </div>
                  <div className="text-[11px] text-[#7E7E8A]">
                    Adds an archival museum title & material tag in the bottom corner.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={burnPlaque}
                  onChange={(e) => setBurnPlaque(e.target.checked)}
                  className="h-4 w-4 accent-[#F4F4F0]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {/* Lossless PNG */}
                <div className="flex flex-col justify-between rounded-sm border border-[#27272E] bg-[#18181D] p-4">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] text-[#A1A1AA] uppercase">
                      Master Digital
                    </span>
                    <h3 className="text-sm font-semibold text-[#F4F4F0]">
                      Lossless PNG
                    </h3>
                    <p className="text-xs text-[#7E7E8A]">
                      Uncompressed RGBA pixel master at {dims.width}×{dims.height}px.
                    </p>
                  </div>
                  <button
                    type="button"
                    id="btn-download-png"
                    disabled={exportingFormat !== null}
                    onClick={() => void handleRasterExport('png')}
                    className="mt-4 flex items-center justify-center gap-2 rounded-sm bg-[#F4F4F0] px-3 py-2 text-xs font-semibold text-[#0B0B0D] uppercase hover:bg-white disabled:opacity-50"
                  >
                    {exportingFormat === 'png' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>Download PNG</span>
                  </button>
                </div>

                {/* Compressed JPG */}
                <div className="flex flex-col justify-between rounded-sm border border-[#27272E] bg-[#18181D] p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#A1A1AA] uppercase">
                        Web / Press
                      </span>
                      <span className="font-mono text-[10px] text-[#F4F4F0]">
                        {Math.round(jpgQuality * 100)}%
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#F4F4F0]">
                      Compressed JPG
                    </h3>
                    <input
                      type="range"
                      min={0.6}
                      max={1}
                      step={0.02}
                      value={jpgQuality}
                      onChange={(e) => setJpgQuality(Number(e.target.value))}
                      className="w-full accent-[#F4F4F0]"
                    />
                  </div>
                  <button
                    type="button"
                    id="btn-download-jpg"
                    disabled={exportingFormat !== null}
                    onClick={() => void handleRasterExport('jpg')}
                    className="mt-4 flex items-center justify-center gap-2 rounded-sm border border-[#3A3A44] bg-[#202026] px-3 py-2 text-xs font-semibold text-[#F4F4F0] uppercase hover:border-[#F4F4F0] disabled:opacity-50"
                  >
                    {exportingFormat === 'jpg' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>Download JPG</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'print' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-sm border border-[#27272E] bg-[#18181D] p-4">
                <div className="space-y-1.5">
                  <span className="font-mono text-[10px] text-[#A1A1AA] uppercase">
                    Pre-Press Raster
                  </span>
                  <h3 className="text-sm font-semibold text-[#F4F4F0]">
                    300-DPI Baseline TIFF (.tif)
                  </h3>
                  <p className="text-xs leading-relaxed text-[#7E7E8A]">
                    Standards-compliant uncompressed 24-bit RGB TIFF file with
                    embedded 300 DPI print resolution headers.
                  </p>
                </div>
                <button
                  type="button"
                  id="btn-download-tiff"
                  disabled={exportingFormat !== null}
                  onClick={() => void handleRasterExport('tiff')}
                  className="mt-4 flex items-center justify-center gap-2 rounded-sm bg-[#F4F4F0] px-3 py-2 text-xs font-semibold text-[#0B0B0D] uppercase hover:bg-white disabled:opacity-50"
                >
                  {exportingFormat === 'tiff' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Export 300-DPI TIFF</span>
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-sm border border-[#27272E] bg-[#18181D] p-4">
                <div className="space-y-1.5">
                  <span className="font-mono text-[10px] text-[#A1A1AA] uppercase">
                    Catalog Sheet
                  </span>
                  <h3 className="text-sm font-semibold text-[#F4F4F0]">
                    Gallery Exhibition PDF (.pdf)
                  </h3>
                  <p className="text-xs leading-relaxed text-[#7E7E8A]">
                    Archival A4 museum sheet pairing the framed studio print with
                    the complete Curator Plaque, materials, and seed provenance.
                  </p>
                </div>
                <button
                  type="button"
                  id="btn-download-pdf"
                  disabled={exportingFormat !== null}
                  onClick={() => void handleRasterExport('pdf')}
                  className="mt-4 flex items-center justify-center gap-2 rounded-sm border border-[#3A3A44] bg-[#202026] px-3 py-2 text-xs font-semibold text-[#F4F4F0] uppercase hover:border-[#F4F4F0] disabled:opacity-50"
                >
                  {exportingFormat === 'pdf' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Export Exhibition PDF</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'recipe' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#A1A1AA]">
                  Complete reproducible JSON specification including compiled Master
                  Prompt, Seed #{seed}, Theme, Stage Hex, and Layer breakdown.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyRecipe()}
                    className="flex items-center gap-1 rounded-sm border border-[#3A3A44] bg-[#18181D] px-2.5 py-1.5 font-mono text-[10px] text-[#F4F4F0] hover:border-[#F4F4F0]"
                  >
                    {copiedRecipe ? (
                      <>
                        <Check className="h-3 w-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    id="btn-download-json"
                    onClick={() => {
                      exportRecipeJSON(
                        {
                          baseObject,
                          theme,
                          modifiers,
                          backgroundMode,
                          backgroundColor,
                          antiGravityEnabled,
                          aspectRatio,
                          layers,
                          curatorStatement,
                          seed,
                          compiledPrompt,
                          artworkId,
                        },
                        `${slug}-recipe.json`
                      );
                      setExportStatus(`Downloaded ${slug}-recipe.json`);
                    }}
                    className="flex items-center gap-1.5 rounded-sm bg-[#F4F4F0] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#0B0B0D] uppercase hover:bg-white"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download .json</span>
                  </button>
                </div>
              </div>

              <pre className="max-h-72 overflow-auto rounded-sm border border-[#27272E] bg-[#0B0B0D] p-3 font-mono text-[11px] leading-relaxed text-[#D4D4D8]">
                {recipeJsonText}
              </pre>
            </div>
          )}

          {activeTab === 'kinetic' && (
            <div className="grid gap-5 md:grid-cols-[240px_1fr]">
              {/* Left: Live Loop Preview / Encoded GIF Result */}
              <div className="flex flex-col items-center justify-center rounded-sm border border-[#27272E] bg-[#0B0B0D] p-3">
                {gifResult ? (
                  <div className="space-y-2 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={gifResult.url}
                      alt="Encoded Kinetic GIF"
                      className="mx-auto max-h-[240px] rounded-xs border border-[#3A3A44] object-contain"
                    />
                    <div className="font-mono text-[10px] text-[#A1A1AA]">
                      READY: {gifResult.width}×{gifResult.height} •{' '}
                      {gifResult.frameCount}f •{' '}
                      {Math.round(gifResult.sizeBytes / 1024)} KB
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-center">
                    <canvas
                      ref={kineticPreviewCanvasRef}
                      className="mx-auto rounded-xs border border-[#27272E]"
                    />
                    <div className="font-mono text-[9px] tracking-wider text-[#6E6E78] uppercase">
                      Live Physics Preview
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Physics Controls & Encoding */}
              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[#A1A1AA] uppercase">
                      Micro-Motion Physics Preset
                    </span>
                    <div className="mt-2 space-y-1.5">
                      {KINETIC_PRESETS.map((preset) => {
                        const selected = kineticStyle === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setKineticStyle(preset.id as KineticStyle);
                            }}
                            className={`w-full rounded-sm border p-2.5 text-left transition-colors ${
                              selected
                                ? 'border-[#F4F4F0] bg-[#202026]'
                                : 'border-[#27272E] bg-[#18181D] hover:border-[#3A3A44]'
                            }`}
                          >
                            <span className="block text-xs font-semibold text-[#F4F4F0]">
                              {preset.label}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-[#7E7E8A]">
                              {preset.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-wider text-[#A1A1AA] uppercase">
                      Motion Amplitude
                    </span>
                    <div className="flex gap-1">
                      {[
                        { label: '0.7x Subtle', val: 0.7 },
                        { label: '1.0x Gallery', val: 1 },
                        { label: '1.35x Float', val: 1.35 },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            setGifAmplitude(opt.val);
                          }}
                          className={`rounded-sm border px-2 py-1 font-mono text-[10px] ${
                            gifAmplitude === opt.val
                              ? 'border-[#F4F4F0] bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                              : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Encode Progress + Action Buttons */}
                <div className="space-y-2.5">
                  {gifGenerating && (
                    <div className="space-y-1">
                      <div className="flex justify-between font-mono text-[10px] text-[#A1A1AA]">
                        <span>QUANTIZING & ENCODING FRAMES...</span>
                        <span>{Math.round(gifProgress * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#27272E]">
                        <div
                          className="h-full bg-[#F4F4F0] transition-all duration-75"
                          style={{ width: `${Math.round(gifProgress * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      id="btn-generate-gif"
                      disabled={gifGenerating}
                      onClick={() => void handleGenerateKineticGif()}
                      className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#F4F4F0] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#0B0B0D] uppercase hover:bg-white disabled:opacity-50"
                    >
                      {gifGenerating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Film className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {gifGenerating
                          ? 'Encoding GIF...'
                          : 'Generate Kinetic GIF'}
                      </span>
                    </button>

                    {gifResult && (
                      <button
                        type="button"
                        id="btn-download-gif"
                        onClick={() =>
                          triggerBlobDownload(
                            gifResult.blob,
                            `${slug}-kinetic.gif`
                          )
                        }
                        className="flex items-center justify-center gap-1.5 rounded-sm border border-[#F4F4F0] bg-[#18181D] px-3.5 py-2.5 text-xs font-semibold text-[#F4F4F0] uppercase hover:bg-[#202026]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Save .GIF</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Status Strip */}
        <div className="flex items-center justify-between border-t border-[#27272E] bg-[#0B0B0D] px-5 py-2.5 font-mono text-[10px] text-[#A1A1AA]">
          <span>{exportStatus || 'Ready for archival export'}</span>
          <span>SEED #{seed}</span>
        </div>
      </div>
    </div>
  );
}
