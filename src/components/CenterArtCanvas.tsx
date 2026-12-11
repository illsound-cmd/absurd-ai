'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  Film,
  Loader2,
  Play,
  Sparkles,
  Square,
  Terminal,
} from 'lucide-react';
import { BASE_OBJECTS, STUDIO_COLOR_MAP } from '@/data/catalog';
import { compileMasterPromptParts } from '@/lib/artist';
import { UI_COPY } from '@/lib/i18n';
import { computeKineticFrame, KINETIC_PRESETS } from '@/lib/kineticPresets';
import {
  extractSculptureSprite,
  loadStudioImage,
  renderStudioFrame,
  SculptureSprite,
} from '@/lib/studioCompositor';
import { useAbsurdStore } from '@/store/useAbsurdStore';
import { AspectRatio, KineticStyle } from '@/types/absurd';

const ASPECT_OPTIONS: {
  id: AspectRatio;
  label: string;
  tag: string;
  ratio: number;
  iconClass: string;
}[] = [
  { id: '1:1', label: '1:1', tag: 'Square', ratio: 1, iconClass: 'w-3.5 h-3.5' },
  {
    id: '9:16',
    label: '9:16',
    tag: 'Story',
    ratio: 9 / 16,
    iconClass: 'w-2.5 h-4',
  },
  {
    id: '3:4',
    label: '3:4',
    tag: 'Classic',
    ratio: 3 / 4,
    iconClass: 'w-3 h-4',
  },
];

export function CenterArtCanvas() {
  const uiLang = useAbsurdStore((s) => s.uiLang);
  const t = UI_COPY[uiLang];
  const baseObject = useAbsurdStore((s) => s.baseObject);
  const apiProvider = useAbsurdStore((s) => s.apiProvider);
  const apiKey = useAbsurdStore((s) => s.apiKey);
  const setSettingsModalOpen = useAbsurdStore((s) => s.setSettingsModalOpen);
  const aspectRatio = useAbsurdStore((s) => s.aspectRatio);
  const setAspectRatio = useAbsurdStore((s) => s.setAspectRatio);
  const backgroundMode = useAbsurdStore((s) => s.backgroundMode);
  const backgroundColor = useAbsurdStore((s) => s.backgroundColor);
  const antiGravityEnabled = useAbsurdStore((s) => s.antiGravityEnabled);
  const artworkId = useAbsurdStore((s) => s.artworkId);
  const imageUrl = useAbsurdStore((s) => s.imageUrl);
  const imageSource = useAbsurdStore((s) => s.imageSource);
  const visualGrade = useAbsurdStore((s) => s.visualGrade);
  const curatorStatement = useAbsurdStore((s) => s.curatorStatement);
  const compiledPrompt = useAbsurdStore((s) => s.compiledPrompt);
  const theme = useAbsurdStore((s) => s.theme);
  const seed = useAbsurdStore((s) => s.seed);

  const showPlaque = useAbsurdStore((s) => s.showPlaque);
  const togglePlaque = useAbsurdStore((s) => s.togglePlaque);
  const showPromptInspector = useAbsurdStore((s) => s.showPromptInspector);
  const togglePromptInspector = useAbsurdStore((s) => s.togglePromptInspector);
  const kineticPreview = useAbsurdStore((s) => s.kineticPreview);
  const toggleKineticPreview = useAbsurdStore((s) => s.toggleKineticPreview);
  const [copiedMj9, setCopiedMj9] = useState(false);
  const kineticStyle = useAbsurdStore((s) => s.kineticStyle);
  const setKineticStyle = useAbsurdStore((s) => s.setKineticStyle);

  const isGenerating = useAbsurdStore((s) => s.isGenerating);
  const generatingPhase = useAbsurdStore((s) => s.generatingPhase);
  const error = useAbsurdStore((s) => s.error);
  const isLiveApi = apiProvider !== 'builtin' && apiKey.trim().length > 0;
  const generateConcept = useAbsurdStore((s) => s.generateConcept);
  const setActiveStage = useAbsurdStore((s) => s.setActiveStage);
  const setExportModalOpen = useAbsurdStore((s) => s.setExportModalOpen);
  const activeStage = useAbsurdStore((s) => s.activeStage);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 420, height: 560 });
  const [loadedSprite, setLoadedSprite] = useState<{
    key: string;
    sprite: SculptureSprite;
  } | null>(null);
  const [failedSpriteKey, setFailedSpriteKey] = useState<string | null>(null);
  const [spriteRetryToken, setSpriteRetryToken] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setMounted(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeSpriteKey = `${imageUrl}::${imageSource}`;
  const sprite =
    loadedSprite?.key === activeSpriteKey ? loadedSprite.sprite : null;
  const spriteLoading =
    mounted &&
    Boolean(imageUrl) &&
    !sprite &&
    failedSpriteKey !== activeSpriteKey;
  const plateLoadFailed =
    mounted &&
    Boolean(imageUrl) &&
    !sprite &&
    !isGenerating &&
    failedSpriteKey === activeSpriteKey;

  const ratioNumeric = useMemo(() => {
    return ASPECT_OPTIONS.find((a) => a.id === aspectRatio)?.ratio ?? 3 / 4;
  }, [aspectRatio]);

  // Measure available stage space so any aspect ratio (including 9:16) fits cleanly without overflow
  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const pad = 28;
      const maxW = Math.max(220, rect.width - pad * 2);
      const maxH = Math.max(220, rect.height - pad * 2);

      let frameW = maxW;
      let frameH = frameW / ratioNumeric;
      if (frameH > maxH) {
        frameH = maxH;
        frameW = frameH * ratioNumeric;
      }

      setStageSize({
        width: Math.max(200, Math.round(frameW)),
        height: Math.max(200, Math.round(frameH)),
      });
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [ratioNumeric]);

  // Load and cache studio cutout sprite whenever imageUrl changes (with 5s stall guard)
  useEffect(() => {
    let cancelled = false;
    if (!imageUrl) return;

    const targetKey = `${imageUrl}::${imageSource}`;
    const forceRefresh = spriteRetryToken > 0;

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        cancelled = true;
        setFailedSpriteKey(targetKey);
      }
    }, 5000);

    loadStudioImage(imageUrl, forceRefresh)
      .then((img) => {
        if (cancelled) return;
        window.clearTimeout(safetyTimer);
        const extracted = extractSculptureSprite(img, targetKey, imageSource);
        setLoadedSprite({ key: targetKey, sprite: extracted });
        setFailedSpriteKey((prev) => (prev === targetKey ? null : prev));
      })
      .catch(() => {
        if (!cancelled) {
          window.clearTimeout(safetyTimer);
          setFailedSpriteKey(targetKey);
        }
      });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      setFailedSpriteKey((prev) => (prev === targetKey ? null : prev));
    };
  }, [imageUrl, imageSource, spriteRetryToken]);

  // Draw static frame or run live kinetic micro-motion RAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !sprite) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelW = Math.max(1, Math.round(stageSize.width * dpr));
    const pixelH = Math.max(1, Math.round(stageSize.height * dpr));

    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }

    const baseOpts = {
      backgroundMode,
      backgroundColor,
      antiGravityEnabled,
      aspectRatio,
      artworkId,
      imageSource,
      visualGrade,
    };

    if (!kineticPreview) {
      renderStudioFrame(ctx, pixelW, pixelH, sprite, baseOpts);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const loopDurationMs = 2600;

    const tick = (now: number) => {
      const t = ((now - startTime) % loopDurationMs) / loopDurationMs;
      const kinetic = computeKineticFrame(
        t,
        kineticStyle,
        1,
        antiGravityEnabled
      );
      renderStudioFrame(ctx, pixelW, pixelH, sprite, {
        ...baseOpts,
        kinetic,
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    sprite,
    stageSize.width,
    stageSize.height,
    backgroundMode,
    backgroundColor,
    antiGravityEnabled,
    aspectRatio,
    artworkId,
    imageSource,
    visualGrade,
    kineticPreview,
    kineticStyle,
  ]);

  const promptParts = useMemo(() => {
    const desc =
      curatorStatement?.visualDescription ?? 'conceptual ready-made sculpture';
    return compileMasterPromptParts({
      visualDescription: desc,
      antiGravityEnabled,
      backgroundMode,
      backgroundColor,
    });
  }, [
    curatorStatement?.visualDescription,
    antiGravityEnabled,
    backgroundMode,
    backgroundColor,
  ]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(compiledPrompt || promptParts.fullPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleCopyMj9 = async () => {
    const base = (compiledPrompt || promptParts.fullPrompt).trim();
    const mj9 = `${base} --ar ${aspectRatio} --v 9 --style raw --no cgi, 3d render, glowing, neon, sci-fi`;
    try {
      await navigator.clipboard.writeText(mj9);
      setCopiedMj9(true);
      setTimeout(() => setCopiedMj9(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleNextToLayers = () => {
    setActiveStage(2);
    const layerPanel = document.getElementById('right-layer-manager');
    layerPanel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const activeColorMeta =
    STUDIO_COLOR_MAP[backgroundColor] ?? STUDIO_COLOR_MAP.cobalt_blue;

  return (
    <main
      aria-label="Art Canvas Stage"
      className="flex min-h-[540px] min-w-0 flex-1 flex-col bg-[#0B0B0D] lg:h-full lg:min-h-0"
    >
      {/* Top Canvas Stage Toolbar */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[#27272E] bg-[#121215] px-4">
        {/* Aspect Ratio Selector */}
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[10px] tracking-[0.12em] text-[#6E6E78] uppercase sm:inline">
            Ratio
          </span>
          <div
            role="group"
            aria-label="Aspect Ratio Selector"
            className="flex items-center gap-1 rounded-sm border border-[#27272E] bg-[#0B0B0D] p-0.5"
          >
            {ASPECT_OPTIONS.map((opt) => {
              const selected = aspectRatio === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  id={`ratio-${opt.id.replace(':', '-')}`}
                  onClick={() => setAspectRatio(opt.id)}
                  className={`flex items-center gap-1.5 rounded-[2px] px-2 py-1 font-mono text-[10px] transition-colors ${
                    selected
                      ? 'bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F0]'
                  }`}
                >
                  <span
                    className={`inline-block rounded-[1px] border ${opt.iconClass} ${
                      selected ? 'border-[#0B0B0D]' : 'border-[#6E6E78]'
                    }`}
                  />
                  <span>{opt.label}</span>
                  <span className="hidden opacity-70 sm:inline">{opt.tag}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Canvas View Toggles */}
        <div className="flex items-center gap-1.5">
          {kineticPreview && (
            <select
              aria-label="Kinetic preview preset"
              value={kineticStyle}
              onChange={(e) => setKineticStyle(e.target.value as KineticStyle)}
              className="hidden rounded-sm border border-[#3A3A44] bg-[#18181D] px-2 py-1 font-mono text-[10px] text-[#F4F4F0] focus:outline-none md:block"
            >
              {KINETIC_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            id="btn-toggle-kinetic-preview"
            onClick={toggleKineticPreview}
            className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10px] transition-colors ${
              kineticPreview
                ? 'border-[#F4F4F0] bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F0]'
            }`}
            title="Preview live kinetic micro-motion physics"
          >
            {kineticPreview ? (
              <Square className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span className="hidden sm:inline">Kinetic</span>
          </button>

          <button
            type="button"
            id="btn-toggle-plaque"
            onClick={togglePlaque}
            className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10px] transition-colors ${
              showPlaque
                ? 'border-[#F4F4F0] bg-[#202026] text-[#F4F4F0]'
                : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F0]'
            }`}
          >
            <FileText className="h-3 w-3" />
            <span>Plaque</span>
          </button>

          <button
            type="button"
            id="btn-copy-mj9"
            onClick={() => void handleCopyMj9()}
            title="Copy Midjourney v9 formatted prompt"
            className="flex items-center gap-1.5 rounded-sm border border-[#27272E] bg-[#18181D] px-2 py-1 font-mono text-[10px] text-[#D4D4D8] transition-colors hover:border-[#F4F4F0] hover:text-[#F4F4F0]"
          >
            {copiedMj9 ? (
              <>
                <Check className="h-3 w-3" />
                <span>{t.copiedMj9}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>{t.copyMj9}</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="btn-toggle-prompt"
            onClick={togglePromptInspector}
            className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10px] transition-colors ${
              showPromptInspector
                ? 'border-[#F4F4F0] bg-[#202026] text-[#F4F4F0]'
                : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F0]'
            }`}
          >
            <Terminal className="h-3 w-3" />
            <span className="hidden sm:inline">{t.prompt}</span>
          </button>
        </div>
      </div>

      {/* Demo Mode / Nano Banana Explanation Banner */}
      {!isLiveApi && (
        <div
          id="demo-mode-banner"
          className="demo-banner-theme flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 text-[11px]"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
            <span className="leading-snug">
              {t.demoBanner(
                (() => {
                  const clean = baseObject.trim().toLowerCase();
                  const hit = BASE_OBJECTS.find(
                    (o) => o.enLower === clean || o.ruLower === clean
                  );
                  return uiLang === 'ru' && hit
                    ? `${hit.ru} (${hit.name})`
                    : baseObject;
                })()
              )}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              id="btn-banner-connect-api"
              onClick={() => setSettingsModalOpen(true)}
              className="demo-banner-btn-primary rounded-sm px-2.5 py-1 font-mono text-[10px] font-semibold"
            >
              {t.connectApiBtn}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyMj9()}
              className="rounded-sm border border-current/30 px-2 py-1 font-mono text-[10px]"
            >
              {t.copyMj9Full}
            </button>
          </div>
        </div>
      )}

      {/* Live Preview Canvas Stage */}
      <div
        ref={stageWrapRef}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#0B0B0D] p-4"
      >
        {/* Subtle studio stage status corner readout */}
        <div className="pointer-events-none absolute top-3 left-4 z-10 hidden items-center gap-2 font-mono text-[10px] text-[#6E6E78] sm:flex">
          <span>
            {backgroundMode === 'white_cube'
              ? 'WHITE CUBE'
              : activeColorMeta.name.toUpperCase()}
          </span>
          <span>/</span>
          <span>{antiGravityEnabled ? 'ZERO-G' : '1G'}</span>
          <span>/</span>
          <span>{aspectRatio}</span>
        </div>

        {/* Framed Artwork Canvas */}
        <div
          className="relative flex items-center justify-center border border-[#27272E] bg-[#121215] shadow-2xl transition-[width,height] duration-200"
          style={{
            width: `${stageSize.width}px`,
            height: `${stageSize.height}px`,
          }}
        >
          <canvas
            ref={canvasRef}
            id="studio-art-canvas"
            className="block h-full w-full"
          />

          {/* Generation / Plate Loading Veil — omitted during SSR (!mounted) */}
          {mounted && (isGenerating || spriteLoading) && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5 bg-[#0B0B0D]/70 backdrop-blur-[2px]">
              <Loader2 className="h-6 w-6 animate-spin text-[#F4F4F0]" />
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#F4F4F0] uppercase">
                {generatingPhase === 'curating'
                  ? 'CURATOR // FORMULATING PARADOX...'
                  : generatingPhase === 'rendering'
                    ? 'ARTIST // COMPOSING STUDIO PLATE...'
                    : 'LOADING PLATE...'}
              </span>
            </div>
          )}

          {/* Non-blocking retry fallback if plate load stalls past 5s or errors */}
          {plateLoadFailed && (
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex justify-center">
              <div className="pointer-events-auto flex items-center gap-2.5 rounded-sm border border-[#590B08] bg-[#181214]/95 px-3 py-1.5 font-mono text-[10px] text-[#FCA5A5] shadow-lg">
                <span>PLATE LOAD STALLED OR FAILED</span>
                <button
                  type="button"
                  onClick={() => {
                    setFailedSpriteKey(null);
                    setSpriteRetryToken((n) => n + 1);
                  }}
                  className="rounded-xs border border-[#F4F4F0]/40 bg-[#241618] px-2 py-0.5 text-[10px] font-semibold text-[#F4F4F0] hover:border-[#F4F4F0]"
                >
                  RETRY PLATE
                </button>
              </div>
            </div>
          )}

          {/* Toggleable Curator Plaque Overlay */}
          {showPlaque && curatorStatement && (
            <div
              id="curator-plaque-overlay"
              className="absolute right-3 bottom-3 left-3 z-10 max-w-[420px] border border-[#D8D4CA] bg-[#F5F3ED]/94 p-3.5 text-[#141417] shadow-lg backdrop-blur-sm sm:right-auto sm:bottom-4 sm:left-4 sm:p-4"
            >
              <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#DCD8CE] pb-1.5">
                <span className="font-mono text-[9px] font-semibold tracking-[0.14em] text-[#52525B] uppercase">
                  {`${theme} // ${curatorStatement.principle}`}
                </span>
                <span className="font-mono text-[9px] text-[#71717A]">
                  #{seed}
                </span>
              </div>

              <h2 className="font-serif text-lg leading-tight font-normal tracking-tight text-[#0B0B0D] sm:text-xl">
                {curatorStatement.title},{' '}
                <span className="italic">{curatorStatement.year}</span>
              </h2>

              <p className="mt-1 font-mono text-[10px] leading-snug text-[#52525B]">
                {curatorStatement.materials}
              </p>

              <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-[#27272A]">
                {curatorStatement.artistStatement}
              </p>
            </div>
          )}
        </div>

        {/* Collapsible Master Image Prompt Inspector */}
        {showPromptInspector && (
          <div
            id="prompt-inspector-panel"
            className="absolute right-4 bottom-4 left-4 z-30 border border-[#3A3A44] bg-[#121215]/96 p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F4F4F0] uppercase">
                  Artist Agent // Master Image Prompt
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyPrompt()}
                  className="flex items-center gap-1 rounded-sm border border-[#27272E] bg-[#18181D] px-2 py-0.5 font-mono text-[10px] text-[#D4D4D8] hover:text-[#F4F4F0]"
                >
                  {copiedPrompt ? (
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
                  id="btn-copy-mj9-inspector"
                  onClick={() => void handleCopyMj9()}
                  className="flex items-center gap-1 rounded-sm border border-[#27272E] bg-[#18181D] px-2 py-0.5 font-mono text-[10px] text-[#D4D4D8] hover:text-[#F4F4F0]"
                >
                  {copiedMj9 ? (
                    <>
                      <Check className="h-3 w-3" /> Copied MJ9
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy MJ v9
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={togglePromptInspector}
                  className="font-mono text-[10px] text-[#7E7E8A] hover:text-[#F4F4F0]"
                >
                  CLOSE
                </button>
              </div>
            </div>

            <p className="font-mono text-[11px] leading-relaxed text-[#D4D4D8]">
              <span>A hyperrealistic studio photograph of a conceptual sculpture, </span>
              <span className="bg-[#27272E] px-1 text-[#F4F4F0]">
                {promptParts.visualDescription}
              </span>
              <span>. </span>
              {promptParts.antiGravityClause && (
                <span className="bg-[#27272E] px-1 text-[#F4F4F0]">
                  {promptParts.antiGravityClause}{' '}
                </span>
              )}
              <span className="bg-[#27272E] px-1 text-[#F4F4F0]">
                {promptParts.backgroundClause}
              </span>{' '}
              <span className="text-[#A1A1AA]">
                {promptParts.lightingAndRealismClause}
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Error Bar (if any) */}
      {error && (
        <div className="border-t border-[#590B08] bg-[#240B0A] px-4 py-1.5 font-mono text-[11px] text-[#FCA5A5]">
          {error}
        </div>
      )}

      {/* Bottom Primary Action Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#27272E] bg-[#121215] px-4 py-2.5">
        <div className="hidden items-center gap-2 font-mono text-[10px] text-[#6E6E78] xl:flex">
          <span>CTRL/⌘ + ENTER</span>
          <span>•</span>
          <span>{kineticPreview ? 'LIVE KINETIC LOOP' : 'STATIC STUDIO FRAME'}</span>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2">
          <button
            type="button"
            id="btn-generate"
            disabled={isGenerating}
            onClick={() => void generateConcept()}
            className="flex items-center gap-2 rounded-sm bg-[#F4F4F0] px-4 py-2 text-xs font-semibold tracking-wider text-[#0B0B0D] uppercase transition-colors hover:bg-white disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{isGenerating ? t.generating : t.generate}</span>
          </button>

          <button
            type="button"
            id="btn-next-layers"
            onClick={handleNextToLayers}
            className={`flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium tracking-wide uppercase transition-colors ${
              activeStage === 2
                ? 'border-[#F4F4F0] bg-[#202026] text-[#F4F4F0]'
                : 'border-[#3A3A44] bg-[#18181D] text-[#E4E4E7] hover:border-[#F4F4F0] hover:text-white'
            }`}
          >
            <span>{t.nextLayers}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            id="btn-open-export"
            onClick={() => {
              setActiveStage(3);
              setExportModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-sm border border-[#3A3A44] bg-[#18181D] px-3.5 py-2 text-xs font-medium tracking-wide text-[#E4E4E7] uppercase transition-colors hover:border-[#F4F4F0] hover:bg-[#202026] hover:text-white"
          >
            <Film className="h-3.5 w-3.5 text-[#A1A1AA]" />
            <Download className="h-3.5 w-3.5" />
            <span>{t.exportBtn}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
