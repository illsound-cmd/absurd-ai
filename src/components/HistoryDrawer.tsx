'use client';

import React, { useEffect, useState } from 'react';
import { Clock, RotateCcw, X } from 'lucide-react';
import { STUDIO_COLOR_MAP } from '@/data/catalog';
import { loadStudioPlateUrl } from '@/data/studioPlates';
import { useAbsurdStore } from '@/store/useAbsurdStore';

function HistoryThumbnail({
  imageUrl,
  alt,
  colorHex,
}: {
  imageUrl: string;
  alt: string;
  colorHex: string;
}) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadStudioPlateUrl(imageUrl)
      .then((src) => {
        if (!cancelled) setResolvedSrc(src);
      })
      .catch(() => {
        if (!cancelled) setResolvedSrc(null);
      });
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return (
    <span
      className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xs border border-[#3A3A44]"
      style={{ backgroundColor: colorHex }}
    >
      {resolvedSrc ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={resolvedSrc}
          alt={alt}
          className="h-full w-full object-contain p-1 mix-blend-multiply"
        />
      ) : (
        <span className="font-mono text-[9px] font-semibold tracking-wider text-white/70 uppercase mix-blend-difference">
          PLATE
        </span>
      )}
    </span>
  );
}

export function HistoryDrawer() {
  const history = useAbsurdStore((s) => s.history);
  const historyDrawerOpen = useAbsurdStore((s) => s.historyDrawerOpen);
  const setHistoryDrawerOpen = useAbsurdStore((s) => s.setHistoryDrawerOpen);
  const restoreFromHistory = useAbsurdStore((s) => s.restoreFromHistory);

  if (!historyDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Session Archive Drawer"
      className="fixed inset-x-0 top-12 z-40 border-b border-[#3A3A44] bg-[#121215]/98 shadow-2xl backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-3">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[#A1A1AA]" />
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F4F4F0] uppercase">
              Session Exhibition Archive ({history.length})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setHistoryDrawerOpen(false)}
            aria-label="Close Archive"
            className="rounded-sm p-1 text-[#A1A1AA] hover:bg-[#202026] hover:text-[#F4F4F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2">
          {history.map((item) => {
            const colorHex =
              item.backgroundMode === 'white_cube'
                ? '#F2F1EC'
                : STUDIO_COLOR_MAP[item.backgroundColor]?.hex ?? '#1E50C4';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => restoreFromHistory(item.id)}
                className="group flex w-60 shrink-0 items-center gap-3 rounded-sm border border-[#27272E] bg-[#18181D] p-2 text-left transition-colors hover:border-[#F4F4F0] hover:bg-[#202026]"
              >
                <HistoryThumbnail
                  imageUrl={item.imageUrl}
                  alt={item.curatorStatement.title}
                  colorHex={colorHex}
                />

                <span className="block min-w-0 flex-1 space-y-0.5">
                  <span className="block truncate text-xs font-medium text-[#F4F4F0]">
                    {item.curatorStatement.title}
                  </span>
                  <span className="block truncate font-mono text-[10px] text-[#A1A1AA]">
                    {item.theme}
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] text-[#6E6E78]">
                    <span>#{item.seed}</span>
                    <span>•</span>
                    <span>{item.aspectRatio}</span>
                    {item.antiGravityEnabled && <span>• 0G</span>}
                  </span>
                </span>

                <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#6E6E78] opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
