'use client';

import { create } from 'zustand';
import {
  BASE_OBJECTS,
  CONCEPTUAL_PRINCIPLES,
  CONCEPTUAL_THEMES,
  CURATED_ARTWORKS,
  STUDIO_COLORS,
} from '@/data/catalog';
import {
  buildSelectiveRegenDirective,
  compileMasterPrompt,
  computeVisualGrade,
  matchStudioArtwork,
} from '@/lib/artist';
import { generateCuratorConcept } from '@/lib/curator';
import { generateRandomSeed } from '@/lib/prng';
import {
  AbsurdState,
  ApiProviderId,
  ArtistGenerateResponse,
  AspectRatio,
  BackgroundMode,
  ConceptualTheme,
  CuratorApiResponse,
  GenerationRecord,
  KineticStyle,
  StudioColorId,
  StudioStage,
} from '@/types/absurd';

interface AbsurdActions {
  setTheme: (theme: ConceptualTheme) => void;
  setBaseObject: (baseObject: string) => void;
  toggleModifier: (modifier: string) => void;
  addCustomModifier: (modifier: string) => void;
  removeModifier: (modifier: string) => void;
  setBackgroundMode: (mode: BackgroundMode) => void;
  setBackgroundColor: (color: StudioColorId) => void;
  setAntiGravityEnabled: (enabled: boolean) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setSeed: (seed: number) => void;
  rerollSeed: () => void;
  toggleSeedLock: () => void;

  setActiveStage: (stage: StudioStage) => void;
  setShowPlaque: (show: boolean) => void;
  togglePlaque: () => void;
  setShowPromptInspector: (show: boolean) => void;
  togglePromptInspector: () => void;
  setKineticPreview: (enabled: boolean) => void;
  toggleKineticPreview: () => void;
  setKineticStyle: (style: KineticStyle) => void;

  setHistoryDrawerOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setApiConfig: (config: {
    provider: ApiProviderId;
    apiKey: string;
    nanoModelId?: string;
    customModelId?: string;
    imageSize?: import('@/types/absurd').NanoBananaImageSize;
    useLiveCurator?: boolean;
  }) => void;
  toggleUiLang: () => void;
  toggleThemeMode: () => void;
  selectBaseObject: (baseObject: string) => Promise<void>;

  updateLayerValue: (id: string, value: string) => void;
  toggleLayerLock: (id: string) => void;
  addDetailLayer: () => void;
  removeLayer: (id: string) => void;

  loadInitialExhibit: () => void;
  generateConcept: () => Promise<void>;
  regenerateUnlockedLayers: () => Promise<void>;
  restoreFromHistory: (recordId: string) => void;
  randomizeStudio: () => Promise<void>;
}

export type AbsurdStore = AbsurdState & AbsurdActions;

const INITIAL_SEED = 481920;
const INITIAL_THEME: ConceptualTheme = 'The Banal & Everyday';
const INITIAL_BASE = 'Old Broom';
const INITIAL_MODIFIERS = ['Object Hybridization'];

function buildInitialState(): AbsurdState {
  const curated = generateCuratorConcept({
    baseObject: INITIAL_BASE,
    theme: INITIAL_THEME,
    modifiers: INITIAL_MODIFIERS,
    seed: INITIAL_SEED,
    mode: 'full',
  });

  const backgroundMode: BackgroundMode = 'color_matrix';
  const backgroundColor: StudioColorId = 'cobalt_blue';
  const antiGravityEnabled = true;

  const compiledPrompt = compileMasterPrompt({
    visualDescription: curated.visualDescription,
    antiGravityEnabled,
    backgroundMode,
    backgroundColor,
  });

  const initialArtwork = CURATED_ARTWORKS[0];
  const visualGrade = computeVisualGrade({
    layers: curated.layers,
    seed: INITIAL_SEED,
    theme: INITIAL_THEME,
    backgroundMode,
  });

  const initialRecord: GenerationRecord = {
    id: `rec-${INITIAL_SEED}-init`,
    createdAt: '2026-12-11T13:00:00.000Z',
    baseObject: INITIAL_BASE,
    theme: INITIAL_THEME,
    modifiers: INITIAL_MODIFIERS,
    backgroundMode,
    backgroundColor,
    antiGravityEnabled,
    aspectRatio: '3:4',
    layers: curated.layers,
    curatorStatement: {
      title: curated.title,
      year: curated.year,
      principle: curated.principle,
      materials: curated.materials,
      artistStatement: curated.artistStatement,
      visualDescription: curated.visualDescription,
    },
    seed: INITIAL_SEED,
    compiledPrompt,
    artworkId: initialArtwork.id,
    imageUrl: initialArtwork.imageUrl,
    imageSource: 'curated_studio',
    visualGrade,
  };

  return {
    baseObject: INITIAL_BASE,
    theme: INITIAL_THEME,
    modifiers: INITIAL_MODIFIERS,
    backgroundMode,
    backgroundColor,
    antiGravityEnabled,
    aspectRatio: '3:4',
    layers: curated.layers,
    curatorStatement: initialRecord.curatorStatement,
    seed: INITIAL_SEED,

    seedLocked: false,
    activeStage: 1,
    showPlaque: true,
    showPromptInspector: false,
    kineticPreview: false,
    kineticStyle: 'levitation',
    compiledPrompt,
    artworkId: initialArtwork.id,
    imageUrl: initialArtwork.imageUrl,
    imageSource: 'curated_studio',
    visualGrade,
    isGenerating: false,
    generatingPhase: 'idle',
    error: null,
    history: [initialRecord],
    historyDrawerOpen: false,
    exportModalOpen: false,
    settingsModalOpen: false,
    apiProvider: 'builtin',
    apiKey: '',
    nanoModelId: 'gemini-nano-banana-3',
    customModelId: '',
    imageSize: '2K',
    useLiveCurator: true,
    uiLang: 'ru',
    themeMode: 'dark',
  };
}

function recompilePromptForState(state: AbsurdState): string {
  const desc =
    state.curatorStatement?.visualDescription ??
    `an authentic ${state.baseObject.toLowerCase()} conceptual sculpture`;
  return compileMasterPrompt({
    visualDescription: desc,
    antiGravityEnabled: state.antiGravityEnabled,
    backgroundMode: state.backgroundMode,
    backgroundColor: state.backgroundColor,
  });
}

export const useAbsurdStore = create<AbsurdStore>((set, get) => ({
  ...buildInitialState(),

  setTheme: (theme) => set({ theme }),
  setBaseObject: (baseObject) => set({ baseObject }),

  toggleModifier: (modifier) =>
    set((state) => {
      const exists = state.modifiers.includes(modifier);
      return {
        modifiers: exists
          ? state.modifiers.filter((m) => m !== modifier)
          : [...state.modifiers, modifier],
      };
    }),

  addCustomModifier: (modifier) =>
    set((state) => {
      const clean = modifier.trim();
      if (!clean || state.modifiers.includes(clean)) return state;
      return { modifiers: [...state.modifiers, clean] };
    }),

  removeModifier: (modifier) =>
    set((state) => ({
      modifiers: state.modifiers.filter((m) => m !== modifier),
    })),

  setBackgroundMode: (backgroundMode) =>
    set((state) => {
      const nextState = { ...state, backgroundMode };
      return {
        backgroundMode,
        compiledPrompt: recompilePromptForState(nextState),
      };
    }),

  setBackgroundColor: (backgroundColor) =>
    set((state) => {
      const nextState = {
        ...state,
        backgroundMode: 'color_matrix' as BackgroundMode,
        backgroundColor,
      };
      return {
        backgroundMode: 'color_matrix',
        backgroundColor,
        compiledPrompt: recompilePromptForState(nextState),
      };
    }),

  setAntiGravityEnabled: (antiGravityEnabled) =>
    set((state) => {
      const nextState = { ...state, antiGravityEnabled };
      return {
        antiGravityEnabled,
        compiledPrompt: recompilePromptForState(nextState),
      };
    }),

  setAspectRatio: (aspectRatio) => set({ aspectRatio }),

  setSeed: (seed) =>
    set({
      seed: Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : INITIAL_SEED,
    }),

  rerollSeed: () => set({ seed: generateRandomSeed() }),
  toggleSeedLock: () => set((state) => ({ seedLocked: !state.seedLocked })),

  setActiveStage: (activeStage) => set({ activeStage }),
  setShowPlaque: (showPlaque) => set({ showPlaque }),
  togglePlaque: () => set((state) => ({ showPlaque: !state.showPlaque })),
  setShowPromptInspector: (showPromptInspector) => set({ showPromptInspector }),
  togglePromptInspector: () =>
    set((state) => ({ showPromptInspector: !state.showPromptInspector })),
  setKineticPreview: (kineticPreview) => set({ kineticPreview }),
  toggleKineticPreview: () =>
    set((state) => ({ kineticPreview: !state.kineticPreview })),
  setKineticStyle: (kineticStyle) => set({ kineticStyle }),

  setHistoryDrawerOpen: (historyDrawerOpen) => set({ historyDrawerOpen }),
  setExportModalOpen: (exportModalOpen) => set({ exportModalOpen }),
  setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),
  setApiConfig: (config) =>
    set((state) => ({
      apiProvider: config.provider,
      apiKey: config.apiKey,
      nanoModelId: config.nanoModelId ?? state.nanoModelId,
      customModelId: config.customModelId ?? state.customModelId,
      imageSize: config.imageSize ?? state.imageSize,
      useLiveCurator: config.useLiveCurator ?? state.useLiveCurator,
    })),

  toggleUiLang: () =>
    set((state) => {
      const nextLang = state.uiLang === 'ru' ? 'en' : 'ru';
      if (typeof window !== 'undefined') {
        document.documentElement.lang = nextLang;
        try {
          window.localStorage.setItem(
            'absurd_ai_ui_prefs_v1',
            JSON.stringify({ lang: nextLang, themeMode: state.themeMode })
          );
        } catch {
          // ignore
        }
      }
      return { uiLang: nextLang };
    }),

  toggleThemeMode: () =>
    set((state) => {
      const nextTheme = state.themeMode === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        document.documentElement.classList.toggle('light', nextTheme === 'light');
        document.documentElement.classList.toggle('dark', nextTheme !== 'light');
        try {
          window.localStorage.setItem(
            'absurd_ai_ui_prefs_v1',
            JSON.stringify({ lang: state.uiLang, themeMode: nextTheme })
          );
        } catch {
          // ignore
        }
      }
      return { themeMode: nextTheme };
    }),

  selectBaseObject: async (baseObject) => {
    const state = get();
    const updatedLayers = state.layers.map((l) =>
      l.role === 'BASE' ? { ...l, value: baseObject, isLocked: false } : l
    );
    set({ baseObject, layers: updatedLayers });
    const useLive =
      state.apiProvider !== 'builtin' && state.apiKey.trim().length > 0;
    if (!useLive) {
      await get().generateConcept();
    } else {
      const localCur = generateCuratorConcept({
        baseObject,
        theme: state.theme,
        modifiers: state.modifiers,
        seed: state.seed,
        mode: 'full',
      });
      const compiledPrompt = compileMasterPrompt({
        visualDescription: localCur.visualDescription,
        antiGravityEnabled: state.antiGravityEnabled,
        backgroundMode: state.backgroundMode,
        backgroundColor: state.backgroundColor,
      });
      set({
        layers: localCur.layers,
        curatorStatement: {
          title: localCur.title,
          year: localCur.year,
          principle: localCur.principle,
          materials: localCur.materials,
          artistStatement: localCur.artistStatement,
          visualDescription: localCur.visualDescription,
        },
        compiledPrompt,
      });
    }
  },

  updateLayerValue: (id, value) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id && !layer.isLocked ? { ...layer, value } : layer
      ),
    })),

  toggleLayerLock: (id) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, isLocked: !layer.isLocked } : layer
      ),
    })),

  addDetailLayer: () =>
    set((state) => ({
      layers: [
        ...state.layers,
        {
          id: `layer-detail-${Date.now().toString(36)}`,
          role: 'DETAIL',
          value: 'Stamped museum provenance tag on underside',
          isLocked: false,
          lastGeneratedValue: '',
        },
      ],
    })),

  removeLayer: (id) =>
    set((state) => {
      if (state.layers.length <= 2) return state;
      return {
        layers: state.layers.filter((l) => l.id !== id),
      };
    }),

  loadInitialExhibit: () => {
    const state = get();
    const patch: Partial<AbsurdState> =
      !state.curatorStatement || !state.imageUrl ? buildInitialState() : {};

    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('absurd_ai_gemini_config_v1');
        if (raw) {
          const saved = JSON.parse(raw) as {
            provider?: ApiProviderId;
            apiKey?: string;
            modelId?: string;
            customModelId?: string;
            imageSize?: import('@/types/absurd').NanoBananaImageSize;
            useLiveCurator?: boolean;
          };
          if (saved && saved.apiKey) {
            patch.apiProvider =
              saved.provider === 'gemini' ? 'gemini' : 'builtin';
            patch.apiKey = saved.apiKey;
            patch.nanoModelId = saved.modelId || 'gemini-nano-banana-3';
            patch.customModelId = saved.customModelId || '';
            patch.imageSize = saved.imageSize || '2K';
            patch.useLiveCurator = saved.useLiveCurator !== false;
          }
        }
        const rawPrefs = window.localStorage.getItem('absurd_ai_ui_prefs_v1');
        if (rawPrefs) {
          const prefs = JSON.parse(rawPrefs) as {
            lang?: 'ru' | 'en';
            themeMode?: 'dark' | 'light';
          };
          const lang = prefs.lang === 'en' ? 'en' : 'ru';
          const themeMode = prefs.themeMode === 'light' ? 'light' : 'dark';
          patch.uiLang = lang;
          patch.themeMode = themeMode;
          document.documentElement.lang = lang;
          document.documentElement.classList.toggle('light', themeMode === 'light');
          document.documentElement.classList.toggle('dark', themeMode !== 'light');
        } else {
          document.documentElement.lang = 'ru';
        }
      } catch {
        // Ignore invalid localStorage config
      }
    }

    if (Object.keys(patch).length > 0) {
      set(patch);
    }
  },

  generateConcept: async () => {
    const state = get();
    if (state.isGenerating) return;

    const nextSeed = state.seedLocked ? state.seed : generateRandomSeed();

    set({
      isGenerating: true,
      generatingPhase: 'curating',
      error: null,
      seed: nextSeed,
    });

    try {
      const useLiveApi =
        state.apiProvider !== 'builtin' && state.apiKey.trim().length > 0;
      const useLiveCuratorCall =
        useLiveApi && (state.apiProvider !== 'gemini' || state.useLiveCurator);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (useLiveApi) {
        headers['x-api-provider'] = state.apiProvider;
        headers['x-api-key'] = state.apiKey.trim();
      }

      let curatorData: CuratorApiResponse | null = null;
      if (useLiveCuratorCall) {
        let curatorError: Error | null = null;
        try {
          const curatorRes = await fetch('/api/curator', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              baseObject: state.baseObject,
              theme: state.theme,
              modifiers: state.modifiers,
              seed: nextSeed,
              mode: 'full',
            }),
          });
          if (curatorRes.ok) {
            curatorData = (await curatorRes.json()) as CuratorApiResponse;
          } else if (curatorRes.status !== 403) {
            const errBody = (await curatorRes.json().catch(() => null)) as {
              error?: string;
            } | null;
            curatorError = new Error(
              errBody?.error || `Curator error (${curatorRes.status})`
            );
          }
        } catch {
          // Network failure handled by curator fallback unless explicit server error occurred
        }
        if (curatorError) throw curatorError;
      }

      if (!curatorData) {
        await new Promise((r) => setTimeout(r, 140));
        curatorData = generateCuratorConcept({
          baseObject: state.baseObject,
          theme: state.theme,
          modifiers: state.modifiers,
          seed: nextSeed,
          mode: 'full',
        });
      }

      set({ generatingPhase: 'rendering' });

      const statement = {
        title: curatorData.title,
        year: curatorData.year,
        principle: curatorData.principle,
        materials: curatorData.materials,
        artistStatement: curatorData.artistStatement,
        visualDescription: curatorData.visualDescription,
      };

      let artistData: ArtistGenerateResponse | null = null;
      if (useLiveApi) {
        let artistError: Error | null = null;
        try {
          const artistRes = await fetch('/api/generate', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              baseObject: state.baseObject,
              theme: state.theme,
              modifiers: state.modifiers,
              backgroundMode: state.backgroundMode,
              backgroundColor: state.backgroundColor,
              antiGravityEnabled: state.antiGravityEnabled,
              aspectRatio: state.aspectRatio,
              layers: curatorData.layers,
              curatorStatement: statement,
              seed: nextSeed,
              mode: 'full',
              nanoModelId: state.customModelId.trim() || state.nanoModelId,
              imageSize: state.imageSize,
            }),
          });
          if (artistRes.ok) {
            artistData = (await artistRes.json()) as ArtistGenerateResponse;
          } else if (artistRes.status !== 403) {
            const errBody = (await artistRes.json().catch(() => null)) as {
              error?: string;
            } | null;
            artistError = new Error(
              errBody?.error || `Artist render error (${artistRes.status})`
            );
          }
        } catch {
          // Network failure handled by curated fallback unless explicit server error occurred
        }
        if (artistError) throw artistError;
      }

      if (!artistData) {
        await new Promise((r) => setTimeout(r, 140));
        const matched = matchStudioArtwork(
          state.baseObject,
          state.theme,
          curatorData.layers,
          nextSeed,
          state.artworkId
        );
        artistData = {
          compiledPrompt: compileMasterPrompt({
            visualDescription: statement.visualDescription,
            antiGravityEnabled: state.antiGravityEnabled,
            backgroundMode: state.backgroundMode,
            backgroundColor: state.backgroundColor,
          }),
          artworkId: matched.id,
          imageUrl: matched.imageUrl,
          imageSource: 'curated_studio',
          seed: nextSeed,
          visualGrade: computeVisualGrade({
            layers: curatorData.layers,
            seed: nextSeed,
            theme: state.theme,
            backgroundMode: state.backgroundMode,
          }),
          providerUsed: 'builtin',
        };
      }

      const record: GenerationRecord = {
        id: `rec-${nextSeed}-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        baseObject: state.baseObject,
        theme: state.theme,
        modifiers: [...state.modifiers],
        backgroundMode: state.backgroundMode,
        backgroundColor: state.backgroundColor,
        antiGravityEnabled: state.antiGravityEnabled,
        aspectRatio: state.aspectRatio,
        layers: curatorData.layers,
        curatorStatement: statement,
        seed: nextSeed,
        compiledPrompt: artistData.compiledPrompt,
        artworkId: artistData.artworkId,
        imageUrl: artistData.imageUrl,
        imageSource: artistData.imageSource,
        visualGrade: artistData.visualGrade,
      };

      set((prev) => ({
        layers: curatorData.layers,
        curatorStatement: statement,
        compiledPrompt: artistData.compiledPrompt,
        artworkId: artistData.artworkId,
        imageUrl: artistData.imageUrl,
        imageSource: artistData.imageSource,
        visualGrade: artistData.visualGrade,
        isGenerating: false,
        generatingPhase: 'idle',
        history: [record, ...prev.history].slice(0, 24),
      }));
    } catch (err) {
      set({
        isGenerating: false,
        generatingPhase: 'idle',
        error: err instanceof Error ? err.message : 'Generation failed',
      });
    }
  },

  regenerateUnlockedLayers: async () => {
    const state = get();
    if (state.isGenerating) return;

    // Preserve active seed during Stage 2 selective layer regeneration
    const activeSeed = state.seed;

    set({
      isGenerating: true,
      generatingPhase: 'curating',
      activeStage: 2,
      error: null,
    });

    try {
      const useLiveApi =
        state.apiProvider !== 'builtin' && state.apiKey.trim().length > 0;
      const useLiveCuratorCall =
        useLiveApi && (state.apiProvider !== 'gemini' || state.useLiveCurator);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (useLiveApi) {
        headers['x-api-provider'] = state.apiProvider;
        headers['x-api-key'] = state.apiKey.trim();
      }

      const baseFromLayer =
        state.layers.find((l) => l.role === 'BASE')?.value || state.baseObject;

      let curatorData: CuratorApiResponse | null = null;
      if (useLiveCuratorCall) {
        let curatorError: Error | null = null;
        try {
          const curatorRes = await fetch('/api/curator', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              baseObject: baseFromLayer,
              theme: state.theme,
              modifiers: state.modifiers,
              seed: activeSeed,
              mode: 'selective_regen',
              existingLayers: state.layers,
              existingStatement: state.curatorStatement,
            }),
          });
          if (curatorRes.ok) {
            curatorData = (await curatorRes.json()) as CuratorApiResponse;
          } else if (curatorRes.status !== 403) {
            const errBody = (await curatorRes.json().catch(() => null)) as {
              error?: string;
            } | null;
            curatorError = new Error(
              errBody?.error || `Selective curation failed (${curatorRes.status})`
            );
          }
        } catch {
          // Network failure handled by curator fallback unless explicit server error occurred
        }
        if (curatorError) throw curatorError;
      }

      if (!curatorData) {
        await new Promise((r) => setTimeout(r, 140));
        curatorData = generateCuratorConcept({
          baseObject: baseFromLayer,
          theme: state.theme,
          modifiers: state.modifiers,
          seed: activeSeed,
          mode: 'selective_regen',
          existingLayers: state.layers,
          existingStatement: state.curatorStatement,
        });
      }

      set({ generatingPhase: 'rendering' });

      const statement = {
        title: curatorData.title,
        year: curatorData.year,
        principle: curatorData.principle,
        materials: curatorData.materials,
        artistStatement: curatorData.artistStatement,
        visualDescription: curatorData.visualDescription,
      };

      let artistData: ArtistGenerateResponse | null = null;
      if (useLiveApi) {
        let artistError: Error | null = null;
        try {
          const artistRes = await fetch('/api/generate', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              baseObject: baseFromLayer,
              theme: state.theme,
              modifiers: state.modifiers,
              backgroundMode: state.backgroundMode,
              backgroundColor: state.backgroundColor,
              antiGravityEnabled: state.antiGravityEnabled,
              aspectRatio: state.aspectRatio,
              layers: curatorData.layers,
              curatorStatement: statement,
              seed: activeSeed,
              mode: 'selective_regen',
              nanoModelId: state.customModelId.trim() || state.nanoModelId,
              imageSize: state.imageSize,
              referenceImageDataUrl:
                state.imageSource === 'live_api' ? state.imageUrl : undefined,
            }),
          });
          if (artistRes.ok) {
            artistData = (await artistRes.json()) as ArtistGenerateResponse;
          } else if (artistRes.status !== 403) {
            const errBody = (await artistRes.json().catch(() => null)) as {
              error?: string;
            } | null;
            artistError = new Error(
              errBody?.error || `Selective render failed (${artistRes.status})`
            );
          }
        } catch {
          // Network failure handled by curated fallback unless explicit server error occurred
        }
        if (artistError) throw artistError;
      }

      if (!artistData) {
        await new Promise((r) => setTimeout(r, 140));
        const matched = matchStudioArtwork(
          baseFromLayer,
          state.theme,
          curatorData.layers,
          activeSeed
        );
        artistData = {
          compiledPrompt: compileMasterPrompt({
            visualDescription: statement.visualDescription,
            antiGravityEnabled: state.antiGravityEnabled,
            backgroundMode: state.backgroundMode,
            backgroundColor: state.backgroundColor,
          }),
          artworkId: matched.id,
          imageUrl: matched.imageUrl,
          imageSource: 'curated_studio',
          seed: activeSeed,
          visualGrade: computeVisualGrade({
            layers: curatorData.layers,
            seed: activeSeed,
            theme: state.theme,
            backgroundMode: state.backgroundMode,
          }),
          providerUsed: 'builtin',
          selectiveDirective: buildSelectiveRegenDirective(
            curatorData.layers,
            activeSeed
          ),
        };
      }

      const record: GenerationRecord = {
        id: `rec-${activeSeed}-layer-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        baseObject: baseFromLayer,
        theme: state.theme,
        modifiers: [...state.modifiers],
        backgroundMode: state.backgroundMode,
        backgroundColor: state.backgroundColor,
        antiGravityEnabled: state.antiGravityEnabled,
        aspectRatio: state.aspectRatio,
        layers: curatorData.layers,
        curatorStatement: statement,
        seed: activeSeed,
        compiledPrompt: artistData.compiledPrompt,
        artworkId: artistData.artworkId,
        imageUrl: artistData.imageUrl,
        imageSource: artistData.imageSource,
        visualGrade: artistData.visualGrade,
      };

      set((prev) => ({
        baseObject: baseFromLayer,
        layers: curatorData.layers,
        curatorStatement: statement,
        compiledPrompt: artistData.compiledPrompt,
        artworkId: artistData.artworkId,
        imageUrl: artistData.imageUrl,
        imageSource: artistData.imageSource,
        visualGrade: artistData.visualGrade,
        isGenerating: false,
        generatingPhase: 'idle',
        history: [record, ...prev.history].slice(0, 24),
      }));
    } catch (err) {
      set({
        isGenerating: false,
        generatingPhase: 'idle',
        error: err instanceof Error ? err.message : 'Selective regeneration failed',
      });
    }
  },

  restoreFromHistory: (recordId) =>
    set((state) => {
      const record = state.history.find((h) => h.id === recordId);
      if (!record) return state;
      return {
        baseObject: record.baseObject,
        theme: record.theme,
        modifiers: [...record.modifiers],
        backgroundMode: record.backgroundMode,
        backgroundColor: record.backgroundColor,
        antiGravityEnabled: record.antiGravityEnabled,
        aspectRatio: record.aspectRatio,
        layers: record.layers.map((l) => ({ ...l })),
        curatorStatement: { ...record.curatorStatement },
        seed: record.seed,
        compiledPrompt: record.compiledPrompt,
        artworkId: record.artworkId,
        imageUrl: record.imageUrl,
        imageSource: record.imageSource,
        visualGrade: { ...record.visualGrade },
        historyDrawerOpen: false,
      };
    }),

  randomizeStudio: async () => {
    const theme =
      CONCEPTUAL_THEMES[Math.floor(Math.random() * CONCEPTUAL_THEMES.length)]
        .id;
    const baseObject =
      BASE_OBJECTS[Math.floor(Math.random() * BASE_OBJECTS.length)].name;
    const principle =
      CONCEPTUAL_PRINCIPLES[
        Math.floor(Math.random() * CONCEPTUAL_PRINCIPLES.length)
      ].id;
    const useColorMatrix = Math.random() > 0.25;
    const color =
      STUDIO_COLORS[Math.floor(Math.random() * STUDIO_COLORS.length)].id;
    const antiGravityEnabled = Math.random() > 0.4;

    set({
      theme,
      baseObject,
      modifiers: [principle],
      backgroundMode: useColorMatrix ? 'color_matrix' : 'white_cube',
      backgroundColor: color,
      antiGravityEnabled,
      seedLocked: false,
    });

    await get().generateConcept();
  },
}));
