'use client';

import React, { useMemo, useState } from 'react';
import { Check, Cpu, KeyRound, ShieldCheck, X } from 'lucide-react';
import { NANO_BANANA_MODELS } from '@/data/catalog';
import { useAbsurdStore } from '@/store/useAbsurdStore';
import { ApiProviderId, NanoBananaImageSize } from '@/types/absurd';

const STORAGE_KEY = 'absurd_ai_gemini_config_v1';

const PROVIDERS: {
  id: ApiProviderId;
  title: string;
  desc: string;
}[] = [
  {
    id: 'builtin',
    title: 'Built-in Studio Engine (Demo Plates)',
    desc: 'Instant 8 museum sculpture plates + Canvas 2D cyclorama & plinth compositor. Zero API key needed.',
  },
  {
    id: 'gemini',
    title: 'Nano Banana Live (Gemini API)',
    desc: 'Generate any of the 2,569+ objects & Stage 2 image-to-image layer edits via Nano Banana.',
  },
  {
    id: 'openai',
    title: 'OpenAI (GPT-4o Mini + GPT Image 1)',
    desc: 'Uses your OpenAI key for Curator JSON & photorealistic studio photography.',
  },
  {
    id: 'fal',
    title: 'Fal.ai (Flux Dev + Built-in Curator)',
    desc: 'High-texture surrealist sculpture synthesis via Flux Dev with deterministic Curator.',
  },
];

export function ApiSettingsModal() {
  const settingsModalOpen = useAbsurdStore((s) => s.settingsModalOpen);
  const setSettingsModalOpen = useAbsurdStore((s) => s.setSettingsModalOpen);
  const apiProvider = useAbsurdStore((s) => s.apiProvider);
  const apiKey = useAbsurdStore((s) => s.apiKey);
  const nanoModelId = useAbsurdStore((s) => s.nanoModelId);
  const customModelId = useAbsurdStore((s) => s.customModelId);
  const imageSize = useAbsurdStore((s) => s.imageSize);
  const useLiveCurator = useAbsurdStore((s) => s.useLiveCurator);
  const setApiConfig = useAbsurdStore((s) => s.setApiConfig);

  const [selectedProvider, setSelectedProvider] = useState<ApiProviderId>(apiProvider);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [draftNanoModelId, setDraftNanoModelId] = useState(nanoModelId);
  const [draftCustomModelId, setDraftCustomModelId] = useState(customModelId);
  const [draftImageSize, setDraftImageSize] = useState<NanoBananaImageSize>(imageSize);
  const [draftUseLiveCurator, setDraftUseLiveCurator] = useState(useLiveCurator);

  const activeNanoMeta = useMemo(
    () =>
      NANO_BANANA_MODELS.find((m) => m.id === draftNanoModelId) ??
      NANO_BANANA_MODELS[0],
    [draftNanoModelId]
  );

  const availableSizes = useMemo<NanoBananaImageSize[]>(
    () =>
      draftCustomModelId.trim().length > 0
        ? ['512', '1K', '2K', '4K', '8K']
        : activeNanoMeta.sizes,
    [draftCustomModelId, activeNanoMeta]
  );

  if (!settingsModalOpen) return null;

  const persistGeminiStorage = (
    provider: ApiProviderId,
    key: string,
    modelId: string,
    custom: string,
    size: NanoBananaImageSize,
    liveCurator: boolean
  ) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          provider: provider === 'gemini' && key ? 'gemini' : 'builtin',
          apiKey: key,
          modelId,
          customModelId: custom,
          imageSize: size,
          useLiveCurator: liveCurator,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = draftKey.trim();
    const nextProvider: ApiProviderId =
      selectedProvider !== 'builtin' && !cleanKey ? 'builtin' : selectedProvider;
    const resolvedSize = availableSizes.includes(draftImageSize)
      ? draftImageSize
      : activeNanoMeta.defaultSize;

    setApiConfig({
      provider: nextProvider,
      apiKey: cleanKey,
      nanoModelId: draftNanoModelId,
      customModelId: draftCustomModelId.trim(),
      imageSize: resolvedSize,
      useLiveCurator: draftUseLiveCurator,
    });
    persistGeminiStorage(
      nextProvider,
      cleanKey,
      draftNanoModelId,
      draftCustomModelId.trim(),
      resolvedSize,
      draftUseLiveCurator
    );
    setSettingsModalOpen(false);
  };

  const handleClearKey = () => {
    setDraftKey('');
    setSelectedProvider('builtin');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div
      id="api-settings-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Engine and Nano Banana API Settings"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <form
        onSubmit={handleSave}
        className="w-full max-w-xl overflow-hidden rounded-sm border border-[#3A3A44] bg-[#121215] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#27272E] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-[#A1A1AA]" />
            <div>
              <h2 className="text-xs font-semibold tracking-[0.14em] text-[#F4F4F0] uppercase">
                Studio Engine // Nano Banana &amp; API Routing
              </h2>
              <p className="font-mono text-[10px] text-[#7E7E8A]">
                Zero-config curated demo plates or live Nano Banana / Gemini / OpenAI / Fal synthesis
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-close-settings"
            onClick={() => setSettingsModalOpen(false)}
            aria-label="Close Settings Modal"
            className="rounded-sm p-1 text-[#A1A1AA] hover:bg-[#202026] hover:text-[#F4F4F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[74vh] space-y-4 overflow-y-auto p-5">
          <div className="grid gap-2 sm:grid-cols-2">
            {PROVIDERS.map((p) => {
              const active = selectedProvider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  id={`engine-mode-${p.id}`}
                  onClick={() => setSelectedProvider(p.id)}
                  className={`flex flex-col items-start rounded-sm border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#F4F4F0] bg-[#1D1D23]'
                      : 'border-[#27272E] bg-[#18181D] hover:border-[#3A3A44]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#F4F4F0]">
                      {p.title}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#F4F4F0]" />}
                  </div>
                  <span className="mt-1 text-[11px] leading-relaxed text-[#7E7E8A]">
                    {p.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedProvider === 'gemini' && (
            <div className="space-y-4 rounded-sm border border-[#27272E] bg-[#0B0B0D] p-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="nano-model-select"
                  className="font-mono text-[10px] font-medium tracking-wider text-[#A1A1AA] uppercase"
                >
                  Nano Banana Model
                </label>
                <select
                  id="nano-model-select"
                  value={draftNanoModelId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setDraftNanoModelId(nextId);
                    const meta = NANO_BANANA_MODELS.find((m) => m.id === nextId);
                    if (meta && !meta.sizes.includes(draftImageSize)) {
                      setDraftImageSize(meta.defaultSize);
                    }
                  }}
                  className="w-full rounded-sm border border-[#27272E] bg-[#18181D] px-3 py-2 text-xs text-[#F4F4F0] focus:border-[#F4F4F0] focus:outline-none"
                >
                  {NANO_BANANA_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} [{m.id}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="nano-custom-model"
                  className="font-mono text-[10px] text-[#7E7E8A] uppercase"
                >
                  Optional Custom Model ID Override
                </label>
                <input
                  id="nano-custom-model"
                  type="text"
                  value={draftCustomModelId}
                  onChange={(e) => setDraftCustomModelId(e.target.value)}
                  placeholder="Leave blank to use selected Nano Banana model..."
                  className="w-full rounded-sm border border-[#27272E] bg-[#18181D] px-3 py-1.5 font-mono text-xs text-[#F4F4F0] placeholder-[#6E6E78] focus:border-[#F4F4F0] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-medium tracking-wider text-[#A1A1AA] uppercase">
                    Output Resolution (imageSize)
                  </span>
                  <span className="font-mono text-[10px] text-[#6E6E78]">
                    {activeNanoMeta.shortTag}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(['512', '1K', '2K', '4K', '8K'] as NanoBananaImageSize[]).map((sz) => {
                    const supported = availableSizes.includes(sz);
                    const active = draftImageSize === sz && supported;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={!supported}
                        onClick={() => setDraftImageSize(sz)}
                        className={`rounded-sm border py-1.5 font-mono text-xs transition-colors ${
                          !supported
                            ? 'cursor-not-allowed border-[#222228] bg-[#141418] text-[#4B4B55] opacity-40'
                            : active
                              ? 'border-[#F4F4F0] bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                              : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA] hover:border-[#3A3A44] hover:text-[#F4F4F0]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                <input
                  id="chk-live-curator"
                  type="checkbox"
                  checked={draftUseLiveCurator}
                  onChange={(e) => setDraftUseLiveCurator(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-[#F4F4F0]"
                />
                <span className="text-[11px] leading-relaxed text-[#A1A1AA]">
                  Use <strong className="text-[#F4F4F0]">Gemini 2.5 Flash Live AI Curator</strong> to write custom titles, ironic museum statements &amp; sculpted variations for all 2,569+ objects
                </span>
              </label>
            </div>
          )}

          {selectedProvider !== 'builtin' && (
            <div className="space-y-1.5 rounded-sm border border-[#27272E] bg-[#0B0B0D] p-3.5">
              <label
                htmlFor="provider-api-key"
                className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[#A1A1AA] uppercase"
              >
                <KeyRound className="h-3 w-3" />
                {selectedProvider === 'gemini'
                  ? 'Google Gemini API Key (x-goog-api-key)'
                  : 'Provider API Key'}
              </label>
              <input
                id="provider-api-key"
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Paste key (stored locally in browser / memory)..."
                className="w-full rounded-sm border border-[#27272E] bg-[#18181D] px-3 py-2 font-mono text-xs text-[#F4F4F0] placeholder-[#6E6E78] focus:border-[#F4F4F0] focus:outline-none"
              />
              <p className="flex items-center gap-1.5 text-[10px] text-[#6E6E78]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>Sent directly only to your chosen AI endpoint; leave blank to run built-in demo studio.</span>
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#27272E] bg-[#16161B] px-5 py-3">
          <button
            type="button"
            onClick={handleClearKey}
            className="rounded-sm border border-[#27272E] bg-[#18181D] px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F0]"
          >
            Clear Key / Reset
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsModalOpen(false)}
              className="rounded-sm border border-[#27272E] bg-[#18181D] px-3.5 py-1.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-settings"
              className="rounded-sm bg-[#F4F4F0] px-4 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:bg-white"
            >
              Apply Engine
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
