'use client';

import React, { useState } from 'react';
import { Check, Cpu, KeyRound, X } from 'lucide-react';
import { useAbsurdStore } from '@/store/useAbsurdStore';
import { ApiProviderId } from '@/types/absurd';

const PROVIDERS: {
  id: ApiProviderId;
  name: string;
  subtitle: string;
  needsKey: boolean;
}[] = [
  {
    id: 'builtin',
    name: 'Built-in Studio Engine',
    subtitle:
      'Instant deterministic Curator lexicon + 8 curated museum sculpture plates with real Canvas cyclorama & plinth compositing.',
    needsKey: false,
  },
  {
    id: 'gemini',
    name: 'Google Gemini + Imagen 3',
    subtitle:
      'Uses Gemini 2.5 Flash for conceptual curation and Imagen 3.0 for live image synthesis via your API key.',
    needsKey: true,
  },
  {
    id: 'openai',
    name: 'OpenAI GPT-4o + gpt-image-1',
    subtitle:
      'Uses GPT-4o Mini for conceptual art statements and gpt-image-1 for live studio photography.',
    needsKey: true,
  },
  {
    id: 'fal',
    name: 'Fal.ai Flux Dev',
    subtitle:
      'Uses built-in Curator logic paired with Fal.ai Flux Dev diffusion rendering.',
    needsKey: true,
  },
];

export function ApiSettingsModal() {
  const settingsModalOpen = useAbsurdStore((s) => s.settingsModalOpen);
  const setSettingsModalOpen = useAbsurdStore((s) => s.setSettingsModalOpen);
  const apiProvider = useAbsurdStore((s) => s.apiProvider);
  const apiKey = useAbsurdStore((s) => s.apiKey);
  const setApiConfig = useAbsurdStore((s) => s.setApiConfig);

  const [selectedProvider, setSelectedProvider] =
    useState<ApiProviderId>(apiProvider);
  const [draftKey, setDraftKey] = useState(apiKey);

  if (!settingsModalOpen) return null;

  const activeMeta =
    PROVIDERS.find((p) => p.id === selectedProvider) ?? PROVIDERS[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setApiConfig(selectedProvider, draftKey.trim());
    setSettingsModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Engine & API Settings"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg overflow-hidden rounded-sm border border-[#3A3A44] bg-[#121215] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#27272E] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#A1A1AA]" />
            <h2 className="text-sm font-semibold tracking-wider text-[#F4F4F0] uppercase">
              Studio Engine & API Routing
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            aria-label="Close Settings"
            className="rounded-sm p-1 text-[#A1A1AA] hover:bg-[#202026] hover:text-[#F4F4F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="space-y-2">
            {PROVIDERS.map((provider) => {
              const active = selectedProvider === provider.id;
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => setSelectedProvider(provider.id)}
                  className={`flex w-full items-start justify-between gap-3 rounded-sm border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#F4F4F0] bg-[#1E1E24]'
                      : 'border-[#27272E] bg-[#18181D] hover:border-[#3A3A44]'
                  }`}
                >
                  <span className="block">
                    <span className="block text-xs font-semibold text-[#F4F4F0]">
                      {provider.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-relaxed text-[#7E7E8A]">
                      {provider.subtitle}
                    </span>
                  </span>
                  {active && (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F4F4F0]" />
                  )}
                </button>
              );
            })}
          </div>

          {activeMeta.needsKey && (
            <div className="space-y-1.5">
              <label
                htmlFor="provider-api-key"
                className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[#A1A1AA] uppercase"
              >
                <KeyRound className="h-3 w-3" />
                <span>Session API Key (kept in memory only)</span>
              </label>
              <input
                id="provider-api-key"
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Paste provider API key..."
                className="w-full rounded-sm border border-[#27272E] bg-[#0B0B0D] px-3 py-2 font-mono text-xs text-[#F4F4F0] placeholder-[#6E6E78] focus:border-[#F4F4F0] focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#27272E] bg-[#0B0B0D] px-5 py-3">
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            className="rounded-sm border border-[#27272E] bg-[#18181D] px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F0]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-sm bg-[#F4F4F0] px-4 py-1.5 text-xs font-semibold text-[#0B0B0D] uppercase hover:bg-white"
          >
            Apply Engine
          </button>
        </div>
      </form>
    </div>
  );
}
