import { ConceptualPrinciple, ConceptualTheme, StudioColorId } from '@/types/absurd';

export type UiLang = 'ru' | 'en';
export type ThemeMode = 'dark' | 'light';

export const THEME_RU: Record<ConceptualTheme, { name: string; cue: string }> = {
  Bureaucracy: { name: 'Бюрократия', cue: 'Административный ритуал, окаменелые бланки, неподвижные формы' },
  Loneliness: { name: 'Одиночество', cue: 'Одинокие бытовые реликвии, заглушенные сигналы, безответное эхо' },
  Procrastination: { name: 'Прокрастинация', cue: 'Подвешенное усилие, застывшее время, монументы откладывания' },
  Acceleration: { name: 'Ускорение', cue: 'Скорость, скованная камнем; инструменты, лишённые импульса' },
  'Digital Noise': { name: 'Цифровой шум', cue: 'Спутанные аналоговые носители, перегруженные медной статикой' },
  Overconsumption: { name: 'Сверхпотребление', cue: 'Тяжёлый промышленный избыток, давящий на хрупкий быт' },
  'Digital Surveillance': { name: 'Цифровой надзор', cue: 'Оптические линзы, акустические приёмники, замурованная память' },
  'Eco-Anxiety': { name: 'Эко-тревожность', cue: 'Дикий лишайник и мох, отвоёвывающие механический труд' },
  Nostalgia: { name: 'Ностальгия', cue: 'Бакелит, выветренный дуб и хрупкий фарфор в напряжённом покое' },
  Perfectionism: { name: 'Перфекционизм', cue: 'Брутальная точность на грани волосяного равновесия' },
  'Fragility of Being': { name: 'Хрупкость бытия', cue: 'Неизбежный распад, остановленный в музейной тишине' },
  'Digital Isolation': { name: 'Цифровая изоляция', cue: 'Средства связи, залитые в сырой бетон молчания' },
  'Information Overload': { name: 'Информационная перегрузка', cue: 'Латунные механизмы, забитые статикой и неразобранными лентами' },
  'Simulation of Reality': { name: 'Симуляция реальности', cue: 'Каменная подмена, притворяющаяся лёгким повседневным трудом' },
  'The Banal & Everyday': { name: 'Банальное и повседневное', cue: 'Обыденная утварь, возведённая в парадоксальную скульптуру' },
};

export const PRINCIPLE_RU: Record<ConceptualPrinciple, { name: string; summary: string }> = {
  'Dysfunctional Utility': {
    name: 'Дисфункциональность',
    summary: 'Саботаж исходной функции предмета через физическое препятствие.',
  },
  'Context Clash': {
    name: 'Столкновение контекстов',
    summary: 'Помещение бытового или офисного предмета в торжественную монументальность.',
  },
  'Object Hybridization': {
    name: 'Гибридизация объекта',
    summary: 'Сращивание инструмента с несовместимой анатомической, природной или каменной формой.',
  },
  'Scale Inversion': {
    name: 'Инверсия масштаба',
    summary: 'Переворот иерархии веса, где хрупкий фарфор держит монументальную массу.',
  },
};

export const COLOR_RU: Record<StudioColorId, string> = {
  cobalt_blue: 'Кобальтовый синий',
  ultramarine: 'Ультрамарин',
  vibrant_yellow: 'Яркий жёлтый',
  terracotta: 'Терракота',
  signal_red: 'Сигнальный красный',
  matte_black: 'Матовый чёрный',
  off_white: 'Молочный белый',
};

export function getThemeLabel(id: ConceptualTheme, lang: UiLang): string {
  return lang === 'ru' ? THEME_RU[id].name : id;
}

export function getThemeCue(id: ConceptualTheme, fallbackCue: string, lang: UiLang): string {
  return lang === 'ru' ? THEME_RU[id].cue : fallbackCue;
}

export function getPrincipleLabel(id: ConceptualPrinciple, lang: UiLang): string {
  return lang === 'ru' ? PRINCIPLE_RU[id].name : id;
}

export function getColorLabel(id: StudioColorId, fallbackName: string, lang: UiLang): string {
  return lang === 'ru' ? COLOR_RU[id] : fallbackName;
}

export const UI_COPY = {
  ru: {
    brandSubtitle: 'СТУДИЯ КОНЦЕПТУАЛЬНОГО АРТА',
    stages: ['НАСТРОЙКИ', 'СЛОИ', 'ЭКСПОРТ'] as const,
    surprise: 'Сюрприз',
    archive: 'Архив',
    engineDemo: 'ДЕМО • API',
    leftHeader: '01 // Настройки',
    leftSpec: 'РЕДИ-МЕЙД',
    themeLabel: 'Концептуальная тема (15)',
    viewMatrix: 'Сетка тем',
    hideGrid: 'Скрыть сетку',
    baseObjectLabel: 'Базовый объект (EN / RU)',
    presetsWord: 'ОБЪЕКТОВ',
    allCategories: 'Все категории',
    searchPlaceholder: 'Поиск на русском или EN (напр. утюг)...',
    randomObjectTitle: 'Случайный объект (шафл) + обновить сцену',
    principlesLabel: 'Принципы куратора',
    stageLabel: 'Сцена и фон',
    whiteCube: 'Белый куб',
    cyclorama: 'Циклорама',
    colorMatrix: 'Цветовая матрица',
    antiGravity: 'Режим антигравитации',
    zeroG: 'НЕВЕСОМОСТЬ // ПАРЕНИЕ В ВОЗДУХЕ',
    oneG: '1G // НА ПОВЕРХНОСТИ',
    seedLabel: 'Сид генерации',
    ratio: 'Формат',
    kinetic: 'Кинетика',
    plaque: 'Табличка',
    prompt: 'Промпт',
    copyMj9: 'MJ v9',
    copiedMj9: 'Готово!',
    generate: 'СГЕНЕРИРОВАТЬ',
    generating: 'ГЕНЕРАЦИЯ...',
    nextLayers: 'СЛОИ',
    exportBtn: 'ЭКСПОРТ',
    rightHeader: '02 // Редактор слоёв',
    stage2: 'ЭТАП 2',
    seedPrefix: 'СИД',
    layerHelp: 'Меняйте компоненты скульптуры ниже. Закрепите нужные слои и перегенерируйте остальные с тем же сидом.',
    addDetail: 'Добавить слой детали',
    connectApiBtn: 'Подключить API',
    copyMj9Full: 'Копировать MJ v9',
    demoBanner: (objName: string) =>
      `ДЕМО-РЕЖИМ (8 заготовок): объект «${objName}» уже в слоях и промпте, но на холсте демо-пример. Подключите Gemini API (Nano Banana) для реального рендера всех 2 569 объектов.`,
  },
  en: {
    brandSubtitle: 'CONCEPTUAL READY-MADE STUDIO',
    stages: ['CONFIG', 'LAYERS', 'EXPORT'] as const,
    surprise: 'Surprise',
    archive: 'Archive',
    engineDemo: 'DEMO • API',
    leftHeader: '01 // Object Config',
    leftSpec: 'READY-MADE SPEC',
    themeLabel: 'Conceptual Theme (15)',
    viewMatrix: 'View Matrix',
    hideGrid: 'Hide Grid',
    baseObjectLabel: 'Base Ready-Made Object',
    presetsWord: 'PRESETS',
    allCategories: 'All Categories',
    searchPlaceholder: 'Search EN / RU (e.g. утюг) or custom...',
    randomObjectTitle: 'Shuffle random object & refresh scene',
    principlesLabel: 'Curator Principles',
    stageLabel: 'Studio Stage',
    whiteCube: 'White Cube',
    cyclorama: 'Cyclorama',
    colorMatrix: 'Color Matrix',
    antiGravity: 'Anti-Gravity Mode',
    zeroG: 'ZERO-G // SUSPENDED IN MID-AIR',
    oneG: '1G // GROUNDED ON SURFACE',
    seedLabel: 'Deterministic Seed',
    ratio: 'Ratio',
    kinetic: 'Kinetic',
    plaque: 'Plaque',
    prompt: 'Prompt',
    copyMj9: 'MJ v9',
    copiedMj9: 'Copied!',
    generate: 'GENERATE',
    generating: 'GENERATING...',
    nextLayers: 'LAYERS',
    exportBtn: 'EXPORT',
    rightHeader: '02 // Layer Manager',
    stage2: 'STAGE 2',
    seedPrefix: 'SEED',
    layerHelp: 'Swap individual sculpture components below. Lock layers you want preserved, then regenerate unlocked elements under the same seed.',
    addDetail: 'Add Detail Layer',
    connectApiBtn: 'Connect API',
    copyMj9Full: 'Copy MJ v9',
    demoBanner: (objName: string) =>
      `DEMO MODE (8 built-in plates): "${objName}" is loaded into layers & prompt, showing a demo stand-in plate. Connect Gemini API (Nano Banana) to render live photography of all 2,569 objects.`,
  },
};
