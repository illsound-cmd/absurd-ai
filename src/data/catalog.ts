import objectsDb from './objectsDb.json';
import {
  ConceptualPrinciple,
  ConceptualTheme,
  NanoBananaModelMeta,
  StudioColorId,
} from '@/types/absurd';

export const NANO_BANANA_MODELS: NanoBananaModelMeta[] = [
  {
    alias: '3',
    shortTag: 'NB-3',
    id: 'gemini-nano-banana-3',
    label: 'Nano Banana 3 (Default — Flagship up to 8K)',
    sizes: ['1K', '2K', '4K', '8K'],
    defaultSize: '2K',
  },
  {
    alias: '2.1',
    shortTag: 'NB-2.1',
    id: 'gemini-nano-banana-2.1',
    label: 'Nano Banana 2.1 (Fast + High Fidelity up to 4K)',
    sizes: ['1K', '2K', '4K'],
    defaultSize: '2K',
  },
  {
    alias: 'pro',
    shortTag: 'NB-PRO',
    id: 'gemini-3-pro-image',
    label: 'Nano Banana Pro (Gemini 3 Pro Image, Studio Precision)',
    sizes: ['1K', '2K', '4K'],
    defaultSize: '2K',
  },
  {
    alias: '2',
    shortTag: 'NB-2',
    id: 'gemini-3.1-flash-image',
    label: 'Nano Banana 2 (Gemini 3.1 Flash Image)',
    sizes: ['512', '1K', '2K', '4K'],
    defaultSize: '2K',
  },
  {
    alias: 'lite',
    shortTag: 'NB-LITE',
    id: 'gemini-3.1-flash-lite-image',
    label: 'Nano Banana 2 Lite (Fastest / 1K)',
    sizes: ['1K'],
    defaultSize: '1K',
  },
  {
    alias: '1',
    shortTag: 'NB-1',
    id: 'gemini-2.5-flash-image',
    label: 'Nano Banana 1 (Gemini 2.5 Flash Image, Legacy 1K)',
    sizes: ['1K'],
    defaultSize: '1K',
  },
];

export interface ThemeMeta {
  id: ConceptualTheme;
  code: string;
  cue: string;
  defaultPrinciple: ConceptualPrinciple;
  preferredArtworkIds: string[];
}

export const CONCEPTUAL_THEMES: ThemeMeta[] = [
  {
    id: 'Bureaucracy',
    code: 'TH-01',
    cue: 'Administrative ritual, fossilized paperwork, immovable forms',
    defaultPrinciple: 'Dysfunctional Utility',
    preferredArtworkIds: ['stapler-marble', 'chair-chains', 'telephone-concrete'],
  },
  {
    id: 'Loneliness',
    code: 'TH-02',
    cue: 'Solitary domestic relics, muted signals, unreturned echoes',
    defaultPrinciple: 'Context Clash',
    preferredArtworkIds: ['telephone-concrete', 'chair-chains', 'umbrella-stones'],
  },
  {
    id: 'Procrastination',
    code: 'TH-03',
    cue: 'Suspended effort, arrested time, monuments to delay',
    defaultPrinciple: 'Dysfunctional Utility',
    preferredArtworkIds: ['hourglass-wires', 'broom-wings', 'chair-chains'],
  },
  {
    id: 'Acceleration',
    code: 'TH-04',
    cue: 'Velocity immobilized by stone, frantic tools stripped of torque',
    defaultPrinciple: 'Object Hybridization',
    preferredArtworkIds: ['broom-wings', 'hourglass-wires', 'anvil-teacup'],
  },
  {
    id: 'Digital Noise',
    code: 'TH-05',
    cue: 'Tangled analog carriers overwhelmed by copper static',
    defaultPrinciple: 'Object Hybridization',
    preferredArtworkIds: ['hourglass-wires', 'typewriter-moss', 'telephone-concrete'],
  },
  {
    id: 'Overconsumption',
    code: 'TH-06',
    cue: 'Heavy industrial excess crushing delicate daily vessels',
    defaultPrinciple: 'Scale Inversion',
    preferredArtworkIds: ['anvil-teacup', 'umbrella-stones', 'stapler-marble'],
  },
  {
    id: 'Digital Surveillance',
    code: 'TH-07',
    cue: 'Optical lenses, acoustic receivers, encased public memory',
    defaultPrinciple: 'Context Clash',
    preferredArtworkIds: ['hourglass-wires', 'telephone-concrete', 'typewriter-moss'],
  },
  {
    id: 'Eco-Anxiety',
    code: 'TH-08',
    cue: 'Wild lichen reclaiming mechanical labor and mineral weight',
    defaultPrinciple: 'Object Hybridization',
    preferredArtworkIds: ['typewriter-moss', 'umbrella-stones', 'broom-wings'],
  },
  {
    id: 'Nostalgia',
    code: 'TH-09',
    cue: 'Bakelite, weathered oak, and fragile porcelain preserved in tension',
    defaultPrinciple: 'Context Clash',
    preferredArtworkIds: ['telephone-concrete', 'typewriter-moss', 'chair-chains'],
  },
  {
    id: 'Perfectionism',
    code: 'TH-10',
    cue: 'Brutal precision resting on hairline equilibrium',
    defaultPrinciple: 'Scale Inversion',
    preferredArtworkIds: ['anvil-teacup', 'stapler-marble', 'hourglass-wires'],
  },
  {
    id: 'Fragility of Being',
    code: 'TH-11',
    cue: 'Imminent collapse held in museum-grade stillness',
    defaultPrinciple: 'Scale Inversion',
    preferredArtworkIds: ['anvil-teacup', 'umbrella-stones', 'chair-chains'],
  },
  {
    id: 'Digital Isolation',
    code: 'TH-12',
    cue: 'Communication hardware entombed in raw aggregate silence',
    defaultPrinciple: 'Dysfunctional Utility',
    preferredArtworkIds: ['telephone-concrete', 'typewriter-moss', 'hourglass-wires'],
  },
  {
    id: 'Information Overload',
    code: 'TH-13',
    cue: 'Dense brass mechanisms choked by static and unfiled record strips',
    defaultPrinciple: 'Object Hybridization',
    preferredArtworkIds: ['typewriter-moss', 'hourglass-wires', 'stapler-marble'],
  },
  {
    id: 'Simulation of Reality',
    code: 'TH-14',
    cue: 'Substituted stone weight pretending to perform light labor',
    defaultPrinciple: 'Context Clash',
    preferredArtworkIds: ['stapler-marble', 'broom-wings', 'umbrella-stones'],
  },
  {
    id: 'The Banal & Everyday',
    code: 'TH-15',
    cue: 'Commonplace hardware elevated into paradoxical sculpture',
    defaultPrinciple: 'Dysfunctional Utility',
    preferredArtworkIds: ['broom-wings', 'umbrella-stones', 'chair-chains'],
  },
];

export interface ObjectCategoryMeta {
  id: string;
  en: string;
  ru: string;
  index: number;
  count: number;
}

export interface BaseObjectEntry {
  name: string;
  ru: string;
  enLower: string;
  ruLower: string;
  catIdx: number;
  catId: string;
  category: string;
  categoryRu: string;
  keywords: string[];
  preferredArtworkId: string;
}

const CATEGORY_ARTWORK_FALLBACK: Record<string, string> = {
  domestic: 'broom-wings',
  kitchen: 'anvil-teacup',
  office: 'stapler-marble',
  furniture: 'chair-chains',
  workshop: 'anvil-teacup',
  electronics: 'telephone-concrete',
  chronometry: 'hourglass-wires',
  clothing: 'umbrella-stones',
  civic: 'telephone-concrete',
  medical: 'hourglass-wires',
  music: 'chair-chains',
  garden: 'typewriter-moss',
  transport: 'umbrella-stones',
  maritime: 'umbrella-stones',
  sports: 'chair-chains',
  stationery: 'typewriter-moss',
  vessels: 'anvil-teacup',
  ritual: 'stapler-marble',
  hardware: 'anvil-teacup',
  optics: 'hourglass-wires',
};

const CURATED_ARTWORK_OVERRIDES: Record<string, string> = {
  'old broom': 'broom-wings',
  'wooden step ladder': 'broom-wings',
  'ironing board': 'broom-wings',
  'rotary desk fan': 'broom-wings',
  'rotary telephone': 'telephone-concrete',
  'concrete cinderblock': 'telephone-concrete',
  'payphone handset': 'telephone-concrete',
  'crt field monitor': 'telephone-concrete',
  'fire extinguisher': 'telephone-concrete',
  'folding chair': 'chair-chains',
  'monobloc plastic chair': 'chair-chains',
  'brass megaphone': 'chair-chains',
  'shopping trolley basket': 'chair-chains',
  'cast iron anvil': 'anvil-teacup',
  'porcelain teacup': 'anvil-teacup',
  'cast iron kettlebell': 'anvil-teacup',
  'porcelain washbasin': 'anvil-teacup',
  'vintage typewriter': 'typewriter-moss',
  'manual adding machine': 'typewriter-moss',
  'glass hourglass': 'hourglass-wires',
  'brass alarm clock': 'hourglass-wires',
  'parking meter': 'hourglass-wires',
  'mechanical metronome': 'hourglass-wires',
  'office stapler': 'stapler-marble',
  'filing cabinet drawer': 'stapler-marble',
  'marble bust fragment': 'stapler-marble',
  'leather briefcase': 'stapler-marble',
  'folding umbrella': 'umbrella-stones',
  'tin watering can': 'umbrella-stones',
  'traffic cone': 'umbrella-stones',
};

type RawObjectsDb = {
  categories: Array<{ id: string; en: string; ru: string }>;
  items: Array<[string, string, number]>;
};

const RAW_DB = objectsDb as RawObjectsDb;

const categoryCounts = new Array<number>(RAW_DB.categories.length).fill(0);
for (const item of RAW_DB.items) {
  const cIdx = item[2];
  if (cIdx >= 0 && cIdx < categoryCounts.length) {
    categoryCounts[cIdx]++;
  }
}

export const OBJECT_CATEGORIES: ObjectCategoryMeta[] = RAW_DB.categories.map(
  (c, index) => ({
    id: c.id,
    en: c.en,
    ru: c.ru,
    index,
    count: categoryCounts[index] ?? 0,
  })
);

export const BASE_OBJECTS: BaseObjectEntry[] = RAW_DB.items.map(
  ([en, ru, catIdx]) => {
    const cat = OBJECT_CATEGORIES[catIdx] ?? OBJECT_CATEGORIES[0];
    const enLower = en.toLowerCase();
    const ruLower = ru.toLowerCase();
    const keywords = enLower
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    const preferredArtworkId =
      CURATED_ARTWORK_OVERRIDES[enLower] ??
      CATEGORY_ARTWORK_FALLBACK[cat.id] ??
      'broom-wings';

    return {
      name: en,
      ru,
      enLower,
      ruLower,
      catIdx,
      catId: cat.id,
      category: cat.en,
      categoryRu: cat.ru,
      keywords,
      preferredArtworkId,
    };
  }
);

export interface StudioColorMeta {
  id: StudioColorId;
  name: string;
  hex: string;
  promptPhrase: string;
  shadowHex: string;
  rimTint: string;
  isDark: boolean;
}

export const STUDIO_COLORS: StudioColorMeta[] = [
  {
    id: 'cobalt_blue',
    name: 'Cobalt Blue',
    hex: '#1E50C4',
    promptPhrase: 'Cobalt Blue',
    shadowHex: '#0A1E52',
    rimTint: 'rgba(130, 175, 255, 0.14)',
    isDark: true,
  },
  {
    id: 'ultramarine',
    name: 'Ultramarine',
    hex: '#161D8F',
    promptPhrase: 'Ultramarine',
    shadowHex: '#070A3D',
    rimTint: 'rgba(118, 130, 255, 0.14)',
    isDark: true,
  },
  {
    id: 'vibrant_yellow',
    name: 'Vibrant Yellow',
    hex: '#F4C300',
    promptPhrase: 'Vibrant Yellow',
    shadowHex: '#6E5500',
    rimTint: 'rgba(255, 232, 130, 0.15)',
    isDark: false,
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    hex: '#C75938',
    promptPhrase: 'Terracotta',
    shadowHex: '#571E0F',
    rimTint: 'rgba(245, 165, 135, 0.14)',
    isDark: true,
  },
  {
    id: 'signal_red',
    name: 'Signal Red',
    hex: '#D92920',
    promptPhrase: 'Signal Red',
    shadowHex: '#590B08',
    rimTint: 'rgba(255, 135, 125, 0.14)',
    isDark: true,
  },
  {
    id: 'matte_black',
    name: 'Matte Black',
    hex: '#141417',
    promptPhrase: 'Matte Black',
    shadowHex: '#050506',
    rimTint: 'rgba(220, 224, 235, 0.08)',
    isDark: true,
  },
  {
    id: 'off_white',
    name: 'Off-White',
    hex: '#EFECE4',
    promptPhrase: 'Off-White',
    shadowHex: '#7A766D',
    rimTint: 'rgba(255, 255, 250, 0.1)',
    isDark: false,
  },
];

export const STUDIO_COLOR_MAP: Record<StudioColorId, StudioColorMeta> =
  Object.fromEntries(STUDIO_COLORS.map((c) => [c.id, c])) as Record<
    StudioColorId,
    StudioColorMeta
  >;

export const CONCEPTUAL_PRINCIPLES: {
  id: ConceptualPrinciple;
  summary: string;
}[] = [
  {
    id: 'Dysfunctional Utility',
    summary: 'Sabotages the object’s original task through deliberate physical obstruction.',
  },
  {
    id: 'Context Clash',
    summary: 'Forces domestic or office hardware into solemn monumental gravity.',
  },
  {
    id: 'Object Hybridization',
    summary: 'Grafts an incompatible anatomical, botanical, or mineral organ onto the tool.',
  },
  {
    id: 'Scale Inversion',
    summary: 'Inverts load-bearing hierarchy so fragile porcelain bears monumental mass.',
  },
];

export interface CuratedArtworkMeta {
  id: string;
  imageUrl: string;
  titleHint: string;
  baseObject: string;
  modifierHint: string;
  detailHint: string;
  materials: string;
  keywords: string[];
  themes: ConceptualTheme[];
  frameHeightRatio: number;
  floorLiftBias: number;
  shadowWidthRatio: number;
}

export const CURATED_ARTWORKS: CuratedArtworkMeta[] = [
  {
    id: 'broom-wings',
    imageUrl: '/artworks/broom-wings.png',
    titleHint: 'Ascension of Domestic Maintenance',
    baseObject: 'Old Broom',
    modifierHint: 'Carved patinated bronze and limestone feathered wings',
    detailHint: 'Riveted stamped brass archival serial plate',
    materials: 'weathered ash wood, dried sorghum straw, patinated bronze, carved limestone',
    keywords: ['broom', 'sweep', 'wings', 'feather', 'ascension', 'flight', 'angel', 'ladder', 'fan', 'board', 'domestic'],
    themes: ['The Banal & Everyday', 'Procrastination', 'Acceleration', 'Simulation of Reality'],
    frameHeightRatio: 0.78,
    floorLiftBias: 0,
    shadowWidthRatio: 0.42,
  },
  {
    id: 'telephone-concrete',
    imageUrl: '/artworks/telephone-concrete.png',
    titleHint: 'Unanswered Monument No. 4',
    baseObject: 'Rotary Telephone',
    modifierHint: 'Poured raw aggregate concrete cinderblock entombment',
    detailHint: 'Frayed braided black cloth handset cord',
    materials: 'molded matte bakelite, poured aggregate concrete, oxidized steel dial, braided cotton cord',
    keywords: ['phone', 'telephone', 'rotary', 'concrete', 'cinderblock', 'call', 'cord', 'silence', 'payphone', 'crt', 'monitor', 'extinguisher'],
    themes: ['Digital Isolation', 'Loneliness', 'Bureaucracy', 'Nostalgia', 'Digital Surveillance'],
    frameHeightRatio: 0.62,
    floorLiftBias: 0.02,
    shadowWidthRatio: 0.62,
  },
  {
    id: 'chair-chains',
    imageUrl: '/artworks/chair-chains.png',
    titleHint: 'Protocol for Suspended Seating',
    baseObject: 'Folding Chair',
    modifierHint: 'Heavy rusted cast-iron industrial chain binding',
    detailHint: 'Small tarnished brass bell knotted with hemp twine',
    materials: 'weathered oak slats, riveted tubular steel, oxidized cast-iron chain, tarnished brass, raw twine',
    keywords: ['chair', 'folding', 'seat', 'chain', 'lock', 'bell', 'monobloc', 'trolley', 'megaphone', 'restraint'],
    themes: ['Bureaucracy', 'Loneliness', 'Fragility of Being', 'The Banal & Everyday'],
    frameHeightRatio: 0.75,
    floorLiftBias: 0,
    shadowWidthRatio: 0.44,
  },
  {
    id: 'anvil-teacup',
    imageUrl: '/artworks/anvil-teacup.png',
    titleHint: 'Equilibrium Under Daily Stress',
    baseObject: 'Cast Iron Anvil',
    modifierHint: 'Balanced precariously atop a hairline-crazed porcelain teacup',
    detailHint: 'Matched cream glazed earthenware saucer',
    materials: 'oxidized forged cast iron, crazed cream glazed porcelain, mineral ash patina',
    keywords: ['anvil', 'teacup', 'cup', 'porcelain', 'ceramic', 'heavy', 'fragile', 'weight', 'kettlebell', 'sink', 'balance'],
    themes: ['Fragility of Being', 'Overconsumption', 'Perfectionism', 'Acceleration'],
    frameHeightRatio: 0.64,
    floorLiftBias: 0.01,
    shadowWidthRatio: 0.52,
  },
  {
    id: 'typewriter-moss',
    imageUrl: '/artworks/typewriter-moss.png',
    titleHint: 'Organic Backlog (Unfiled)',
    baseObject: 'Vintage Typewriter',
    modifierHint: 'Dense preserved forest moss and pale lichen colonizing keybars',
    detailHint: 'Single curling strip of unprinted yellowed archival ledger paper',
    materials: 'enameled cast iron, tarnished brass key rings, preserved forest moss, dry lichen, archival rag paper',
    keywords: ['typewriter', 'keys', 'moss', 'lichen', 'forest', 'paper', 'archive', 'bureaucracy', 'adding', 'ledger', 'memo'],
    themes: ['Eco-Anxiety', 'Information Overload', 'Procrastination', 'Nostalgia', 'Bureaucracy'],
    frameHeightRatio: 0.62,
    floorLiftBias: 0.02,
    shadowWidthRatio: 0.64,
  },
  {
    id: 'hourglass-wires',
    imageUrl: '/artworks/hourglass-wires.png',
    titleHint: 'Chronometry of Static',
    baseObject: 'Glass Hourglass',
    modifierHint: 'Tangled oxidized copper micro-wires jammed inside blown glass',
    detailHint: 'Assorted watchmaker brass gears and miniature optical lenses',
    materials: 'turned dark walnut wood, hand-blown borosilicate glass, oxidized copper wire, tarnished brass watch gears',
    keywords: ['hourglass', 'glass', 'time', 'clock', 'wire', 'copper', 'gears', 'lens', 'sand', 'meter', 'metronome'],
    themes: ['Digital Noise', 'Information Overload', 'Procrastination', 'Digital Surveillance', 'Acceleration'],
    frameHeightRatio: 0.74,
    floorLiftBias: 0,
    shadowWidthRatio: 0.4,
  },
  {
    id: 'stapler-marble',
    imageUrl: '/artworks/stapler-marble.png',
    titleHint: 'Permanent Binding (Clause 1938-A)',
    baseObject: 'Office Stapler',
    modifierHint: 'Monolithic carved black veined marble body replacing stamped plastic',
    detailHint: 'Riveted brass registration tag reading REG. 1938-A / 408',
    materials: 'honed Belgian black marble, oxidized spring steel, stamped brass registration plate',
    keywords: ['stapler', 'marble', 'stone', 'office', 'cabinet', 'briefcase', 'stamp', 'bureaucracy', 'clause', 'bust'],
    themes: ['Bureaucracy', 'Simulation of Reality', 'Perfectionism', 'Overconsumption'],
    frameHeightRatio: 0.56,
    floorLiftBias: 0.03,
    shadowWidthRatio: 0.64,
  },
  {
    id: 'umbrella-stones',
    imageUrl: '/artworks/umbrella-stones.png',
    titleHint: 'Shelter Weighted Against Departure',
    baseObject: 'Folding Umbrella',
    modifierHint: 'Five rough-hewn weathered granite ballast stones suspended from ribs',
    detailHint: 'Taut thin brass wire bindings around each granite block',
    materials: 'waxed dark charcoal canvas, steam-bent ash wood handle, rough-hewn granite, drawn brass wire',
    keywords: ['umbrella', 'rain', 'stone', 'granite', 'rock', 'wire', 'canopy', 'cone', 'watering'],
    themes: ['Eco-Anxiety', 'Fragility of Being', 'Loneliness', 'The Banal & Everyday'],
    frameHeightRatio: 0.76,
    floorLiftBias: 0,
    shadowWidthRatio: 0.58,
  },
];

export const LAYER_SUGGESTIONS: Record<'BASE' | 'MODIFIER' | 'DETAIL', string[]> = {
  BASE: [
    'Old Broom',
    'Rotary Telephone',
    'Folding Chair',
    'Cast Iron Anvil',
    'Vintage Typewriter',
    'Glass Hourglass',
    'Office Stapler',
    'Folding Umbrella',
  ],
  MODIFIER: [
    'Carved patinated bronze wings bolted to shaft',
    'Poured raw concrete cinderblock encasement',
    'Heavy rusted cast-iron industrial chain binding',
    'Balanced atop a hairline-crazed porcelain teacup',
    'Dense preserved botanical moss growing between mechanisms',
    'Tangled oxidized copper micro-wires replacing fluid medium',
    'Carved black veined marble structural shell',
    'Rough-hewn granite ballast stones suspended by brass wire',
  ],
  DETAIL: [
    'Riveted stamped brass archival registration plate',
    'Frayed braided cloth cord coiled beside base',
    'Small tarnished brass bell tied with raw hemp twine',
    'Curling strip of blank yellowed archival paper',
    'Hairline surface crazing and dried chalk inventory stamp',
    'Tiny watchmaker optical lenses embedded in joints',
  ],
};
