export type ConceptualTheme =
  | 'Bureaucracy'
  | 'Loneliness'
  | 'Procrastination'
  | 'Acceleration'
  | 'Digital Noise'
  | 'Overconsumption'
  | 'Digital Surveillance'
  | 'Eco-Anxiety'
  | 'Nostalgia'
  | 'Perfectionism'
  | 'Fragility of Being'
  | 'Digital Isolation'
  | 'Information Overload'
  | 'Simulation of Reality'
  | 'The Banal & Everyday';

export type ConceptualPrinciple =
  | 'Dysfunctional Utility'
  | 'Context Clash'
  | 'Object Hybridization'
  | 'Scale Inversion';

export type BackgroundMode = 'white_cube' | 'color_matrix';

export type StudioColorId =
  | 'cobalt_blue'
  | 'ultramarine'
  | 'vibrant_yellow'
  | 'terracotta'
  | 'signal_red'
  | 'matte_black'
  | 'off_white';

export type AspectRatio = '1:1' | '9:16' | '3:4';

export type LayerRole = 'BASE' | 'MODIFIER' | 'DETAIL';

export interface ArtworkLayer {
  id: string;
  role: LayerRole;
  value: string;
  isLocked: boolean;
  lastGeneratedValue?: string;
}

export interface CuratorStatement {
  title: string;
  year: number;
  principle: ConceptualPrinciple;
  materials: string;
  artistStatement: string;
  visualDescription: string;
}

export type KineticStyle = 'levitation' | 'drift' | 'parallax';

export type StudioStage = 1 | 2 | 3;

export type ImageSourceKind = 'curated_studio' | 'live_api';

export type ApiProviderId = 'builtin' | 'gemini' | 'openai' | 'fal';

export type NanoBananaModelAlias = '3' | '2.1' | 'pro' | '2' | 'lite' | '1';

export type NanoBananaImageSize = '512' | '1K' | '2K' | '4K' | '8K';

export interface NanoBananaModelMeta {
  alias: NanoBananaModelAlias;
  shortTag: string;
  id: string;
  label: string;
  sizes: NanoBananaImageSize[];
  defaultSize: NanoBananaImageSize;
}

export interface VisualGrade {
  contrast: number;
  saturate: number;
  sepia: number;
  brightness: number;
  hueRotate: number;
  scaleBias: number;
}

export interface GenerationRecord {
  id: string;
  createdAt: string;
  baseObject: string;
  theme: ConceptualTheme;
  modifiers: string[];
  backgroundMode: BackgroundMode;
  backgroundColor: StudioColorId;
  antiGravityEnabled: boolean;
  aspectRatio: AspectRatio;
  layers: ArtworkLayer[];
  curatorStatement: CuratorStatement;
  seed: number;
  compiledPrompt: string;
  artworkId: string;
  imageUrl: string;
  imageSource: ImageSourceKind;
  visualGrade: VisualGrade;
}

export interface CuratorApiRequest {
  baseObject: string;
  theme: ConceptualTheme;
  modifiers: string[];
  seed: number;
  mode: 'full' | 'selective_regen';
  existingLayers?: ArtworkLayer[];
  existingStatement?: CuratorStatement | null;
}

export interface CuratorApiResponse {
  title: string;
  year: number;
  principle: ConceptualPrinciple;
  materials: string;
  artistStatement: string;
  visualDescription: string;
  layers: ArtworkLayer[];
  providerUsed: 'builtin' | 'gemini' | 'openai';
}

export interface ArtistGenerateRequest {
  baseObject: string;
  theme: ConceptualTheme;
  modifiers: string[];
  backgroundMode: BackgroundMode;
  backgroundColor: StudioColorId;
  antiGravityEnabled: boolean;
  aspectRatio: AspectRatio;
  layers: ArtworkLayer[];
  curatorStatement: CuratorStatement;
  seed: number;
  mode: 'full' | 'selective_regen';
  nanoModelId?: string;
  imageSize?: NanoBananaImageSize;
  referenceImageDataUrl?: string;
}

export interface ArtistGenerateResponse {
  compiledPrompt: string;
  artworkId: string;
  imageUrl: string;
  imageSource: ImageSourceKind;
  seed: number;
  visualGrade: VisualGrade;
  providerUsed: ApiProviderId;
  selectiveDirective?: string;
}

export interface AbsurdState {
  // Core Shared State Schema
  baseObject: string;
  theme: ConceptualTheme;
  modifiers: string[];
  backgroundMode: BackgroundMode;
  backgroundColor: StudioColorId;
  antiGravityEnabled: boolean;
  aspectRatio: AspectRatio;
  layers: ArtworkLayer[];
  curatorStatement: CuratorStatement | null;
  seed: number;

  // Studio Runtime & UI State
  seedLocked: boolean;
  activeStage: StudioStage;
  showPlaque: boolean;
  showPromptInspector: boolean;
  kineticPreview: boolean;
  kineticStyle: KineticStyle;
  compiledPrompt: string;
  artworkId: string;
  imageUrl: string;
  imageSource: ImageSourceKind;
  visualGrade: VisualGrade;
  isGenerating: boolean;
  generatingPhase: 'idle' | 'curating' | 'rendering';
  error: string | null;
  history: GenerationRecord[];
  historyDrawerOpen: boolean;
  exportModalOpen: boolean;
  settingsModalOpen: boolean;
  apiProvider: ApiProviderId;
  apiKey: string;
  nanoModelId: string;
  customModelId: string;
  imageSize: NanoBananaImageSize;
  useLiveCurator: boolean;
  uiLang: 'ru' | 'en';
  themeMode: 'dark' | 'light';
}
