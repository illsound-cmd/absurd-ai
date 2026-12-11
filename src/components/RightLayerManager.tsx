'use client';

import React from 'react';
import {
  Layers,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  Unlock,
} from 'lucide-react';
import { LAYER_SUGGESTIONS } from '@/data/catalog';
import { UI_COPY } from '@/lib/i18n';
import { useAbsurdStore } from '@/store/useAbsurdStore';

export function RightLayerManager() {
  const uiLang = useAbsurdStore((s) => s.uiLang);
  const t = UI_COPY[uiLang];
  const layers = useAbsurdStore((s) => s.layers);
  const seed = useAbsurdStore((s) => s.seed);
  const activeStage = useAbsurdStore((s) => s.activeStage);
  const setActiveStage = useAbsurdStore((s) => s.setActiveStage);
  const updateLayerValue = useAbsurdStore((s) => s.updateLayerValue);
  const toggleLayerLock = useAbsurdStore((s) => s.toggleLayerLock);
  const addDetailLayer = useAbsurdStore((s) => s.addDetailLayer);
  const removeLayer = useAbsurdStore((s) => s.removeLayer);
  const regenerateUnlockedLayers = useAbsurdStore(
    (s) => s.regenerateUnlockedLayers
  );
  const isGenerating = useAbsurdStore((s) => s.isGenerating);

  const lockedCount = layers.filter((l) => l.isLocked).length;
  const unlockedCount = layers.length - lockedCount;
  const allLocked = unlockedCount === 0;

  return (
    <aside
      id="right-layer-manager"
      aria-label="Layer Manager — Stage 2 Editor"
      onFocus={() => setActiveStage(2)}
      className={`flex w-full shrink-0 flex-col border-t bg-[#121215] transition-colors lg:h-full lg:w-[330px] lg:border-t-0 lg:border-l xl:w-[348px] ${
        activeStage === 2 ? 'border-[#52525E]' : 'border-[#27272E]'
      }`}
    >
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#27272E] px-4">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-[#A1A1AA]" />
          <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#A1A1AA] uppercase">
            {t.rightHeader}
          </span>
        </div>
        <span
          className={`rounded-xs px-1.5 py-0.5 font-mono text-[9px] uppercase ${
            activeStage === 2
              ? 'bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
              : 'bg-[#18181D] text-[#6E6E78]'
          }`}
        >
          {t.stage2}
        </span>
      </div>

      {/* Seed Preservation Status Strip */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#27272E] bg-[#0B0B0D]/60 px-4 py-2 font-mono text-[10px]">
        <span className="text-[#A1A1AA]">
          {t.seedPrefix} <strong className="text-[#F4F4F0]">#{seed}</strong>
        </span>
        <span className="text-[#7E7E8A]">
          {lockedCount} {uiLang === 'ru' ? 'ЗАКРЕП.' : 'FROZEN'} /{' '}
          {unlockedCount} {uiLang === 'ru' ? 'АКТИВ.' : 'ACTIVE'}
        </span>
      </div>

      {/* Component Cards Stack */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <p className="text-[11px] leading-relaxed text-[#7E7E8A]">
          {t.layerHelp}
        </p>

        {layers.map((layer, index) => {
          const isModified =
            !layer.isLocked &&
            layer.lastGeneratedValue !== undefined &&
            layer.value.trim() !== layer.lastGeneratedValue.trim();

          const suggestions = LAYER_SUGGESTIONS[layer.role] ?? [];

          return (
            <div
              key={layer.id}
              data-layer-role={layer.role}
              className={`rounded-sm border p-3 transition-colors ${
                layer.isLocked
                  ? 'border-[#3A3A44] bg-[#16161B]'
                  : 'border-[#27272E] bg-[#18181D]'
              }`}
            >
              {/* Layer Card Header */}
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-xs border border-[#3A3A44] bg-[#0B0B0D] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[#F4F4F0]">
                    {layer.role}
                  </span>
                  {layer.isLocked && (
                    <span className="font-mono text-[9px] tracking-wider text-[#A1A1AA] uppercase">
                      FROZEN
                    </span>
                  )}
                  {isModified && (
                    <span className="rounded-xs bg-[#F4F4F0] px-1 py-0.5 font-mono text-[9px] font-semibold text-[#0B0B0D]">
                      EDITED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {layers.length > 2 && index >= 2 && (
                    <button
                      type="button"
                      onClick={() => removeLayer(layer.id)}
                      title="Remove detail layer"
                      aria-label="Remove layer"
                      className="rounded-sm p-1 text-[#6E6E78] hover:bg-[#202026] hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    id={`lock-layer-${layer.id}`}
                    aria-pressed={layer.isLocked}
                    onClick={() => toggleLayerLock(layer.id)}
                    title={
                      layer.isLocked
                        ? 'Unlock layer for regeneration'
                        : 'Lock / freeze layer'
                    }
                    className={`flex items-center gap-1 rounded-sm border px-2 py-1 font-mono text-[10px] transition-colors ${
                      layer.isLocked
                        ? 'border-[#F4F4F0] bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                        : 'border-[#3A3A44] bg-[#121215] text-[#A1A1AA] hover:border-[#A1A1AA] hover:text-[#F4F4F0]'
                    }`}
                  >
                    {layer.isLocked ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>LOCKED</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3 w-3" />
                        <span>LOCK</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Layer Editable Input */}
              <textarea
                id={`input-layer-${layer.id}`}
                rows={layer.role === 'BASE' ? 1 : 2}
                value={layer.value}
                disabled={layer.isLocked}
                onChange={(e) => updateLayerValue(layer.id, e.target.value)}
                placeholder={`Enter ${layer.role.toLowerCase()} element...`}
                className={`w-full resize-none rounded-sm border px-2.5 py-1.5 text-xs leading-snug transition-colors focus:outline-none ${
                  layer.isLocked
                    ? 'cursor-not-allowed border-[#27272E] bg-[#101013] text-[#7E7E8A]'
                    : 'border-[#27272E] bg-[#0B0B0D] text-[#F4F4F0] focus:border-[#F4F4F0]'
                }`}
              />

              {/* Quick Swap Chips */}
              {!layer.isLocked && suggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {suggestions.slice(0, 3).map((chip) => {
                    const active =
                      chip.toLowerCase() === layer.value.trim().toLowerCase();
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => updateLayerValue(layer.id, chip)}
                        className={`max-w-full truncate rounded-xs border px-1.5 py-0.5 text-[10px] transition-colors ${
                          active
                            ? 'border-[#F4F4F0] bg-[#202026] text-[#F4F4F0]'
                            : 'border-[#27272E] bg-[#121215] text-[#7E7E8A] hover:border-[#3A3A44] hover:text-[#D4D4D8]'
                        }`}
                        title={chip}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          id="btn-add-detail-layer"
          onClick={addDetailLayer}
          className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-dashed border-[#3A3A44] bg-[#141418] py-2 font-mono text-[10px] tracking-wider text-[#A1A1AA] uppercase transition-colors hover:border-[#A1A1AA] hover:text-[#F4F4F0]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Detail Layer</span>
        </button>
      </div>

      {/* Stage 2 Footer Action */}
      <div className="shrink-0 border-t border-[#27272E] bg-[#121215] p-4">
        <button
          type="button"
          id="btn-regen-unlocked"
          disabled={isGenerating || allLocked}
          onClick={() => void regenerateUnlockedLayers()}
          className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#F4F4F0] bg-[#F4F4F0] px-3 py-2.5 text-xs font-semibold tracking-wider text-[#0B0B0D] uppercase transition-colors hover:bg-white disabled:cursor-not-allowed disabled:border-[#27272E] disabled:bg-[#18181D] disabled:text-[#6E6E78]"
        >
          {isGenerating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          <span>
            {allLocked
              ? 'All Layers Locked'
              : `Regenerate Unlocked (${unlockedCount})`}
          </span>
        </button>
        <p className="mt-1.5 text-center font-mono text-[9px] text-[#6E6E78]">
          {allLocked
            ? 'Unlock at least one layer to mutate concept'
            : `Preserves ${lockedCount} locked layer${lockedCount === 1 ? '' : 's'} & Seed #${seed}`}
        </p>
      </div>
    </aside>
  );
}
