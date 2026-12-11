import {
  BASE_OBJECTS,
  CONCEPTUAL_PRINCIPLES,
  CONCEPTUAL_THEMES,
  CURATED_ARTWORKS,
  LAYER_SUGGESTIONS,
} from '@/data/catalog';
import { PRINCIPLE_CLAUSES, THEME_LEXICON } from '@/data/curatorLexicon';
import { createSeedRng, hashString, pickFrom } from '@/lib/prng';
import {
  ArtworkLayer,
  ConceptualPrinciple,
  ConceptualTheme,
  CuratorApiRequest,
  CuratorApiResponse,
} from '@/types/absurd';

const PRINCIPLE_IDS = new Set<ConceptualPrinciple>(
  CONCEPTUAL_PRINCIPLES.map((p) => p.id)
);

export function resolvePrinciple(
  theme: ConceptualTheme,
  modifiers: string[],
  rng: () => number
): ConceptualPrinciple {
  for (const mod of modifiers) {
    if (PRINCIPLE_IDS.has(mod as ConceptualPrinciple)) {
      return mod as ConceptualPrinciple;
    }
  }
  const themeMeta = CONCEPTUAL_THEMES.find((t) => t.id === theme);
  if (themeMeta && rng() < 0.72) {
    return themeMeta.defaultPrinciple;
  }
  return pickFrom(CONCEPTUAL_PRINCIPLES, rng).id;
}

function findMatchingArtwork(baseObject: string, theme: ConceptualTheme) {
  const lower = baseObject.toLowerCase();
  const byObject = CURATED_ARTWORKS.find(
    (art) =>
      art.baseObject.toLowerCase() === lower ||
      art.keywords.some((kw) => lower.includes(kw))
  );
  if (byObject) return byObject;

  const catalogEntry =
    BASE_OBJECTS.find(
      (o) => o.enLower === lower || o.ruLower === lower
    ) ??
    BASE_OBJECTS.find((o) =>
      o.keywords.some((kw) => lower.includes(kw))
    );
  if (catalogEntry) {
    const mapped = CURATED_ARTWORKS.find(
      (a) => a.id === catalogEntry.preferredArtworkId
    );
    if (mapped) return mapped;
  }

  return (
    CURATED_ARTWORKS.find((a) => a.themes.includes(theme)) ?? CURATED_ARTWORKS[0]
  );
}

function buildTitle(
  theme: ConceptualTheme,
  baseLayerValue: string,
  principle: ConceptualPrinciple,
  rng: () => number
): string {
  const lex = THEME_LEXICON[theme];
  const adj = pickFrom(lex.adjectives, rng);
  const noun = pickFrom(lex.nouns, rng);
  const cleanBase = baseLayerValue.trim() || 'Ready-Made';
  const shortBase =
    cleanBase.split(' ').slice(-2).join(' ') || cleanBase;
  const edition = Math.floor(rng() * 14) + 1;

  const patterns = [
    `${adj} ${noun} (for ${shortBase})`,
    `Study in ${theme}: ${shortBase} No. ${edition}`,
    `${noun} of ${adj} Utility`,
    `Untitled (${shortBase} / ${principle})`,
    `${adj} Apparatus #${edition}`,
  ];
  return pickFrom(patterns, rng);
}

function cleanClause(text: string): string {
  return text.trim().replace(/\.$/, '');
}

export function compileVisualDescription(
  layers: ArtworkLayer[],
  principle: ConceptualPrinciple
): string {
  const base =
    layers.find((l) => l.role === 'BASE')?.value.trim() || 'everyday object';
  const modifierLayers = layers
    .filter((l) => l.role === 'MODIFIER' && l.value.trim().length > 0)
    .map((l) => cleanClause(l.value));
  const detailLayers = layers
    .filter((l) => l.role === 'DETAIL' && l.value.trim().length > 0)
    .map((l) => cleanClause(l.value));

  const modifierPhrase =
    modifierLayers.length > 0
      ? `, altered through ${principle.toLowerCase()} via ${modifierLayers.join(' and ')}`
      : `, transformed through ${principle.toLowerCase()}`;

  const detailPhrase =
    detailLayers.length > 0
      ? `, finished with ${detailLayers.join(', ')}`
      : '';

  return `an authentic ${base.toLowerCase()}${modifierPhrase}${detailPhrase}`;
}

function extractMaterialsFromLayers(
  layers: ArtworkLayer[],
  theme: ConceptualTheme,
  rng: () => number
): string {
  const lex = THEME_LEXICON[theme];
  const combined = layers.map((l) => l.value.toLowerCase()).join(' ');
  const detected: string[] = [];

  const materialDictionary: [string, string][] = [
    ['marble', 'honed veined marble'],
    ['concrete', 'poured raw aggregate concrete'],
    ['cinderblock', 'cast Portland cement'],
    ['bronze', 'patinated cast bronze'],
    ['limestone', 'carved matte limestone'],
    ['brass', 'tarnished stamped brass'],
    ['iron', 'oxidized cast iron'],
    ['anvil', 'forged blacksmith iron'],
    ['steel', 'weathered tubular steel'],
    ['wood', 'aged weathered timber'],
    ['oak', 'scarred solid oak'],
    ['walnut', 'turned dark walnut'],
    ['ash', 'steam-bent ash wood'],
    ['porcelain', 'hairline-crazed glazed porcelain'],
    ['teacup', 'cream glazed earthenware'],
    ['glass', 'hand-blown borosilicate glass'],
    ['copper', 'oxidized copper micro-wire'],
    ['wire', 'drawn metallic wire'],
    ['moss', 'preserved woodland moss'],
    ['lichen', 'dried botanical lichen'],
    ['granite', 'rough-hewn quarry granite'],
    ['stone', 'weathered natural stone'],
    ['canvas', 'waxed heavy cotton canvas'],
    ['bakelite', 'matte molded vintage bakelite'],
    ['chain', 'rusted industrial iron chain'],
    ['paper', 'yellowed archival rag paper'],
    ['broom', 'dried sorghum straw bristles'],
    ['twine', 'raw knotted hemp twine'],
    ['rubber', 'aged industrial vulcanized rubber'],
  ];

  for (const [token, materialLabel] of materialDictionary) {
    if (combined.includes(token) && !detected.includes(materialLabel)) {
      detected.push(materialLabel);
    }
    if (detected.length >= 4) break;
  }

  if (detected.length >= 2) {
    return detected.join(', ');
  }

  return pickFrom(lex.materials, rng);
}

export function generateCuratorConcept(
  input: CuratorApiRequest
): CuratorApiResponse {
  const {
    baseObject,
    theme,
    modifiers,
    seed,
    mode,
    existingLayers,
    existingStatement,
  } = input;

  const salt = `${theme}:${baseObject}:${modifiers.join('|')}:${mode}`;
  const rng = createSeedRng(seed, salt);
  const lex = THEME_LEXICON[theme];
  const principle = resolvePrinciple(theme, modifiers, rng);
  const matchedArt = findMatchingArtwork(baseObject, theme);

  const customModifiers = modifiers.filter(
    (m) => !PRINCIPLE_IDS.has(m as ConceptualPrinciple)
  );

  let layers: ArtworkLayer[];

  if (mode === 'selective_regen' && existingLayers && existingLayers.length > 0) {
    layers = existingLayers.map((layer, index) => {
      // Locked layers remain 100% frozen
      if (layer.isLocked) {
        return {
          ...layer,
          lastGeneratedValue: layer.value,
        };
      }

      // If the user explicitly edited an unlocked layer's text, preserve their edit!
      const userModified =
        layer.lastGeneratedValue !== undefined &&
        layer.value.trim() !== layer.lastGeneratedValue.trim();

      if (userModified && layer.value.trim().length > 0) {
        return {
          ...layer,
          value: layer.value.trim(),
          lastGeneratedValue: layer.value.trim(),
        };
      }

      // Unmodified unlocked layers mutate deterministically using sub-seed salt
      const layerRng = createSeedRng(
        seed,
        `selective:${layer.id}:${index}:${hashString(layer.value)}:${theme}`
      );

      let nextValue = layer.value;
      if (layer.role === 'BASE') {
        const altObjects = BASE_OBJECTS.filter(
          (b) => b.name.toLowerCase() !== layer.value.toLowerCase()
        );
        nextValue = pickFrom(altObjects, layerRng).name;
      } else if (layer.role === 'MODIFIER') {
        const candidates = [...lex.twists, ...LAYER_SUGGESTIONS.MODIFIER].filter(
          (c) => c.toLowerCase() !== layer.value.toLowerCase()
        );
        nextValue = pickFrom(candidates, layerRng);
      } else {
        const candidates = [...lex.details, ...LAYER_SUGGESTIONS.DETAIL].filter(
          (c) => c.toLowerCase() !== layer.value.toLowerCase()
        );
        nextValue = pickFrom(candidates, layerRng);
      }

      return {
        ...layer,
        value: nextValue,
        lastGeneratedValue: nextValue,
      };
    });
  } else {
    const baseVal = baseObject.trim() || matchedArt.baseObject;
    const isExactPlateBase =
      matchedArt.baseObject.toLowerCase() === baseVal.toLowerCase();

    const modVal =
      customModifiers.length > 0
        ? customModifiers.join('; ')
        : isExactPlateBase && rng() < 0.65
          ? matchedArt.modifierHint
          : pickFrom(lex.twists, rng);

    const detailVal =
      isExactPlateBase && rng() < 0.65
        ? matchedArt.detailHint
        : pickFrom(lex.details, rng);

    layers = [
      {
        id: 'layer-base',
        role: 'BASE',
        value: baseVal,
        isLocked: false,
        lastGeneratedValue: baseVal,
      },
      {
        id: 'layer-modifier',
        role: 'MODIFIER',
        value: modVal,
        isLocked: false,
        lastGeneratedValue: modVal,
      },
      {
        id: 'layer-detail',
        role: 'DETAIL',
        value: detailVal,
        isLocked: false,
        lastGeneratedValue: detailVal,
      },
    ];
  }

  const activeBase =
    layers.find((l) => l.role === 'BASE')?.value || baseObject;
  const title =
    mode === 'selective_regen' &&
    existingStatement &&
    layers.every((l) => l.isLocked)
      ? existingStatement.title
      : buildTitle(theme, activeBase, principle, rng);

  const materials = extractMaterialsFromLayers(layers, theme, rng);
  const visualDescription = compileVisualDescription(layers, principle);

  const opener = pickFrom(lex.statementOpeners, rng);
  const closer = pickFrom(lex.statementClosers, rng);
  const modSummary =
    layers
      .filter((l) => l.role !== 'BASE')
      .map((l) => cleanClause(l.value))
      .join(' paired with ') || 'minimal intervention';

  const artistStatement = `${opener} Grounded in ${PRINCIPLE_CLAUSES[principle]}, this iteration pairs ${activeBase.toLowerCase()} with ${modSummary.toLowerCase()} to interrogate ${theme.toLowerCase()}. ${closer}`;

  return {
    title,
    year: 2026,
    principle,
    materials,
    artistStatement,
    visualDescription,
    layers,
    providerUsed: 'builtin',
  };
}
