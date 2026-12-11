'use client';

import React from 'react';
import {
  History,
  Moon,
  Shuffle,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { UI_COPY } from '@/lib/i18n';
import { useAbsurdStore } from '@/store/useAbsurdStore';
import { StudioStage } from '@/types/absurd';

export function StudioHeader() {
  const activeStage = useAbsurdStore((s) => s.activeStage);
  const setActiveStage = useAbsurdStore((s) => s.setActiveStage);
  const setExportModalOpen = useAbsurdStore((s) => s.setExportModalOpen);
  const setHistoryDrawerOpen = useAbsurdStore((s) => s.setHistoryDrawerOpen);
  const historyDrawerOpen = useAbsurdStore((s) => s.historyDrawerOpen);
  const historyCount = useAbsurdStore((s) => s.history.length);
  const setSettingsModalOpen = useAbsurdStore((s) => s.setSettingsModalOpen);
  const randomizeStudio = useAbsurdStore((s) => s.randomizeStudio);
  const isGenerating = useAbsurdStore((s) => s.isGenerating);
  const apiProvider = useAbsurdStore((s) => s.apiProvider);
  const apiKey = useAbsurdStore((s) => s.apiKey);
  const nanoModelId = useAbsurdStore((s) => s.nanoModelId);
  const imageSize = useAbsurdStore((s) => s.imageSize);
  const seed = useAbsurdStore((s) => s.seed);
  const uiLang = useAbsurdStore((s) => s.uiLang);
  const toggleUiLang = useAbsurdStore((s) => s.toggleUiLang);
  const themeMode = useAbsurdStore((s) => s.themeMode);
  const toggleThemeMode = useAbsurdStore((s) => s.toggleThemeMode);

  const t = UI_COPY[uiLang];
  const isLive = apiProvider !== 'builtin' && apiKey.trim().length > 0;

  const activeNanoTag =
    nanoModelId === 'gemini-nano-banana-3'
      ? 'NB-3'
      : nanoModelId === 'gemini-nano-banana-2.1'
        ? 'NB-2.1'
        : nanoModelId === 'gemini-3-pro-image'
          ? 'NB-PRO'
          : nanoModelId === 'gemini-3.1-flash-image'
            ? 'NB-2'
            : nanoModelId === 'gemini-3.1-flash-lite-image'
              ? 'NB-LITE'
              : nanoModelId === 'gemini-2.5-flash-image'
                ? 'NB-1'
                : 'CUSTOM';

  const stages: { id: StudioStage; code: string; label: string }[] = [
    { id: 1, code: '01', label: t.stages[0] },
    { id: 2, code: '02', label: t.stages[1] },
    { id: 3, code: '03', label: t.stages[2] },
  ];

  const handleStageClick = (stage: StudioStage) => {
    setActiveStage(stage);
    if (stage === 3) {
      setExportModalOpen(true);
    }
  };

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#27272E] bg-[#121215] px-4 select-none">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center border border-[#3A3A44] bg-[#18181D] font-mono text-[10px] font-semibold tracking-tighter text-[#F4F4F0]">
            A.I
          </div>
          <h1 className="text-xs font-semibold tracking-[0.18em] text-[#F4F4F0] uppercase">
            ABSURD.AI
          </h1>
        </div>
        <span className="hidden h-3.5 w-px bg-[#27272E] sm:inline-block" />
        <span className="hidden font-mono text-[10px] tracking-wider text-[#6E6E78] uppercase md:inline-block">
          {t.brandSubtitle}
        </span>
      </div>

      {/* Center: 3-Stage Pipeline Breadcrumb */}
      <nav
        aria-label="Studio Workflow Stages"
        className="hidden items-center gap-1 rounded-sm border border-[#27272E] bg-[#0B0B0D] p-0.5 lg:flex"
      >
        {stages.map((stage) => {
          const isActive = activeStage === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              id={`stage-tab-${stage.id}`}
              onClick={() => handleStageClick(stage.id)}
              className={`flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono text-[10px] tracking-wider transition-colors ${
                isActive
                  ? 'bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                  : 'text-[#A1A1AA] hover:bg-[#18181D] hover:text-[#F4F4F0]'
              }`}
            >
              <span className={isActive ? 'opacity-65' : 'text-[#6E6E78]'}>
                {stage.code}
              </span>
              <span>{stage.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Quick Studio Utilities */}
      <div className="flex items-center gap-1.5">
        <div className="hidden items-center gap-1.5 border border-[#27272E] bg-[#18181D] px-2 py-1 font-mono text-[10px] text-[#A1A1AA] 2xl:flex">
          <SlidersHorizontal className="h-3 w-3 text-[#6E6E78]" />
          <span>{t.seedPrefix} #{seed}</span>
        </div>

        <button
          type="button"
          id="btn-randomize-studio"
          disabled={isGenerating}
          onClick={() => void randomizeStudio()}
          className="flex items-center gap-1.5 rounded-sm border border-[#27272E] bg-[#18181D] px-2 py-1 text-[11px] font-medium text-[#D4D4D8] transition-colors hover:border-[#3A3A44] hover:bg-[#202026] hover:text-[#F4F4F0] disabled:opacity-45"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.surprise}</span>
        </button>

        <button
          type="button"
          id="btn-toggle-history"
          onClick={() => setHistoryDrawerOpen(!historyDrawerOpen)}
          className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors ${
            historyDrawerOpen
              ? 'border-[#F4F4F0] bg-[#F4F4F0] text-[#0B0B0D]'
              : 'border-[#27272E] bg-[#18181D] text-[#D4D4D8] hover:border-[#3A3A44] hover:bg-[#202026] hover:text-[#F4F4F0]'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.archive}</span>
          <span
            className={`rounded-xs px-1 font-mono text-[10px] ${
              historyDrawerOpen
                ? 'bg-[#0B0B0D] text-[#F4F4F0]'
                : 'bg-[#27272E] text-[#A1A1AA]'
            }`}
          >
            {historyCount}
          </span>
        </button>

        <button
          type="button"
          id="btn-toggle-lang"
          onClick={toggleUiLang}
          title="Switch UI Language (RU / EN)"
          className="flex items-center justify-center rounded-sm border border-[#27272E] bg-[#18181D] px-2 py-1 font-mono text-[10px] font-semibold text-[#D4D4D8] transition-colors hover:border-[#3A3A44] hover:bg-[#202026] hover:text-[#F4F4F0]"
        >
          {uiLang.toUpperCase()}
        </button>

        <button
          type="button"
          id="btn-toggle-theme"
          onClick={toggleThemeMode}
          title="Toggle Light / Dark Mode"
          aria-label="Toggle Light / Dark Mode"
          className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#27272E] bg-[#18181D] text-[#D4D4D8] transition-colors hover:border-[#3A3A44] hover:bg-[#202026] hover:text-[#F4F4F0]"
        >
          {themeMode === 'light' ? (
            <Moon className="h-3.5 w-3.5" />
          ) : (
            <Sun className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          id="btn-open-settings"
          onClick={() => setSettingsModalOpen(true)}
          title="Engine & Nano Banana API Settings"
          className="flex items-center gap-1.5 rounded-sm border border-[#27272E] bg-[#18181D] px-2.5 py-1 text-[11px] font-medium text-[#D4D4D8] transition-colors hover:border-[#3A3A44] hover:bg-[#202026] hover:text-[#F4F4F0]"
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isLive ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <span className="font-mono text-[10px] uppercase">
            {!isLive
              ? t.engineDemo
              : apiProvider === 'gemini'
                ? `${activeNanoTag} • ${imageSize}`
                : apiProvider}
          </span>
        </button>
      </div>
    </header>
  );
}
