'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Dices,
  Lock,
  Plus,
  Search,
  Sparkles,
  Unlock,
  Wind,
  X,
} from 'lucide-react';
import {
  BASE_OBJECTS,
  CONCEPTUAL_PRINCIPLES,
  CONCEPTUAL_THEMES,
  OBJECT_CATEGORIES,
  STUDIO_COLOR_MAP,
  STUDIO_COLORS,
} from '@/data/catalog';
import {
  getColorLabel,
  getPrincipleLabel,
  getThemeCue,
  getThemeLabel,
  UI_COPY,
} from '@/lib/i18n';
import { useAbsurdStore } from '@/store/useAbsurdStore';
import { ConceptualTheme } from '@/types/absurd';

export function LeftConfigPanel() {
  const uiLang = useAbsurdStore((s) => s.uiLang);
  const t = UI_COPY[uiLang];
  const theme = useAbsurdStore((s) => s.theme);
  const setTheme = useAbsurdStore((s) => s.setTheme);
  const baseObject = useAbsurdStore((s) => s.baseObject);
  const setBaseObject = useAbsurdStore((s) => s.setBaseObject);
  const selectBaseObject = useAbsurdStore((s) => s.selectBaseObject);
  const modifiers = useAbsurdStore((s) => s.modifiers);
  const toggleModifier = useAbsurdStore((s) => s.toggleModifier);
  const addCustomModifier = useAbsurdStore((s) => s.addCustomModifier);
  const removeModifier = useAbsurdStore((s) => s.removeModifier);
  const backgroundMode = useAbsurdStore((s) => s.backgroundMode);
  const setBackgroundMode = useAbsurdStore((s) => s.setBackgroundMode);
  const backgroundColor = useAbsurdStore((s) => s.backgroundColor);
  const setBackgroundColor = useAbsurdStore((s) => s.setBackgroundColor);
  const antiGravityEnabled = useAbsurdStore((s) => s.antiGravityEnabled);
  const setAntiGravityEnabled = useAbsurdStore((s) => s.setAntiGravityEnabled);
  const seed = useAbsurdStore((s) => s.seed);
  const setSeed = useAbsurdStore((s) => s.setSeed);
  const rerollSeed = useAbsurdStore((s) => s.rerollSeed);
  const seedLocked = useAbsurdStore((s) => s.seedLocked);
  const toggleSeedLock = useAbsurdStore((s) => s.toggleSeedLock);
  const setActiveStage = useAbsurdStore((s) => s.setActiveStage);

  const [themeGridExpanded, setThemeGridExpanded] = useState(false);
  const [objectDropdownOpen, setObjectDropdownOpen] = useState(false);
  const [objectQuery, setObjectQuery] = useState('');
  const [customModInput, setCustomModInput] = useState('');
  const objectDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!objectDropdownOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (
        objectDropdownRef.current &&
        target &&
        !objectDropdownRef.current.contains(target)
      ) {
        setObjectDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setObjectDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [objectDropdownOpen]);

  const [objectCategory, setObjectCategory] = useState<string>('all');

  const selectedThemeMeta = useMemo(
    () => CONCEPTUAL_THEMES.find((t) => t.id === theme) ?? CONCEPTUAL_THEMES[0],
    [theme]
  );

  const objectSearchResult = useMemo(() => {
    const pool =
      objectCategory === 'all'
        ? BASE_OBJECTS
        : BASE_OBJECTS.filter((o) => o.catId === objectCategory);
    const q = objectQuery.trim().toLowerCase();
    if (!q || !objectDropdownOpen) {
      return {
        items: pool.slice(0, 60),
        totalMatches: pool.length,
        pool,
      };
    }

    const prefixMatches = [];
    const subMatches = [];
    for (const o of pool) {
      if (o.enLower.startsWith(q) || o.ruLower.startsWith(q)) {
        prefixMatches.push(o);
      } else if (
        o.enLower.includes(q) ||
        o.ruLower.includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.categoryRu.toLowerCase().includes(q)
      ) {
        subMatches.push(o);
      }
    }
    const merged = [...prefixMatches, ...subMatches];
    return {
      items: merged.slice(0, 60),
      totalMatches: merged.length,
      pool,
    };
  }, [objectCategory, objectQuery, objectDropdownOpen]);

  const activeRuEntry = useMemo(() => {
    const clean = baseObject.trim().toLowerCase();
    if (!clean) return null;
    return (
      BASE_OBJECTS.find(
        (o) => o.enLower === clean || o.ruLower === clean
      ) ?? null
    );
  }, [baseObject]);

  const activeColorMeta =
    STUDIO_COLOR_MAP[backgroundColor] ?? STUDIO_COLOR_MAP.cobalt_blue;

  const principleSet = useMemo(
    () => new Set<string>(CONCEPTUAL_PRINCIPLES.map((p) => p.id)),
    []
  );
  const customModifiers = modifiers.filter((m) => !principleSet.has(m));

  const handleAddCustomModifier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customModInput.trim()) return;
    addCustomModifier(customModInput);
    setCustomModInput('');
  };

  return (
    <aside
      aria-label="Object Configuration Panel"
      onFocus={() => setActiveStage(1)}
      className="flex w-full shrink-0 flex-col border-b border-[#27272E] bg-[#121215] lg:h-full lg:w-[320px] lg:border-r lg:border-b-0 xl:w-[336px]"
    >
      {/* Panel Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#27272E] px-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#A1A1AA] uppercase">
            {t.leftHeader}
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#6E6E78]">
          {t.leftSpec}
        </span>
      </div>

      {/* Scrollable Inspector Controls */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* SECTION 1: Conceptual Theme Selector (15 themes) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="theme-select"
              className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#A1A1AA] uppercase"
            >
              {t.themeLabel}
            </label>
            <button
              type="button"
              id="btn-toggle-theme-grid"
              onClick={() => setThemeGridExpanded((v) => !v)}
              className="font-mono text-[10px] text-[#A1A1AA] underline-offset-2 hover:text-[#F4F4F0] hover:underline"
            >
              {themeGridExpanded ? t.hideGrid : t.viewMatrix}
            </button>
          </div>

          <div className="relative">
            <select
              id="theme-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value as ConceptualTheme)}
              className="w-full appearance-none rounded-sm border border-[#27272E] bg-[#18181D] py-2 pr-8 pl-3 text-xs font-medium text-[#F4F4F0] transition-colors focus:border-[#F4F4F0] focus:outline-none"
            >
              {CONCEPTUAL_THEMES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} — {getThemeLabel(item.id, uiLang)}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E78]" />
          </div>

          <p className="text-[11px] leading-relaxed text-[#7E7E8A]">
            {getThemeCue(selectedThemeMeta.id, selectedThemeMeta.cue, uiLang)}
          </p>

          {themeGridExpanded && (
            <div className="grid grid-cols-2 gap-1 border border-[#27272E] bg-[#0B0B0D] p-1.5">
              {CONCEPTUAL_THEMES.map((item) => {
                const selected = item.id === theme;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTheme(item.id);
                      setThemeGridExpanded(false);
                    }}
                    className={`truncate rounded-[2px] px-2 py-1 text-left text-[10px] transition-colors ${
                      selected
                        ? 'bg-[#F4F4F0] font-semibold text-[#0B0B0D]'
                        : 'text-[#A1A1AA] hover:bg-[#18181D] hover:text-[#F4F4F0]'
                    }`}
                    title={getThemeLabel(item.id, uiLang)}
                  >
                    {getThemeLabel(item.id, uiLang)}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <div className="h-px bg-[#27272E]" />

        {/* SECTION 2: Base Object Searchable Dropdown + Category Filter + Custom Input */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="base-object-input"
              className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#A1A1AA] uppercase"
            >
              {t.baseObjectLabel}
            </label>
            <span className="font-mono text-[10px] text-[#6E6E78]">
              {BASE_OBJECTS.length.toLocaleString()} {t.presetsWord}
            </span>
          </div>

          <div className="relative">
            <select
              id="object-category-select"
              aria-label="Filter objects by category"
              value={objectCategory}
              onChange={(e) => setObjectCategory(e.target.value)}
              className="w-full appearance-none rounded-sm border border-[#27272E] bg-[#0B0B0D] py-1.5 pr-8 pl-2.5 text-[11px] text-[#D4D4D8] focus:border-[#F4F4F0] focus:outline-none"
            >
              <option value="all">
                {t.allCategories} ({BASE_OBJECTS.length.toLocaleString()})
              </option>
              {OBJECT_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {uiLang === 'ru'
                    ? `${cat.ru} / ${cat.en} (${cat.count})`
                    : `${cat.en} / ${cat.ru} (${cat.count})`}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E78]" />
          </div>

          <div ref={objectDropdownRef} className="relative">
            <div className="flex gap-1.5">
              <div className="relative flex min-w-0 flex-1 items-center">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#6E6E78]" />
                <input
                  id="base-object-input"
                  type="text"
                  value={baseObject}
                  onFocus={() => {
                    setObjectQuery('');
                    setObjectDropdownOpen(true);
                  }}
                  onChange={(e) => {
                    setBaseObject(e.target.value);
                    setObjectQuery(e.target.value);
                    setObjectDropdownOpen(true);
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full rounded-sm border border-[#27272E] bg-[#18181D] py-2 pr-8 pl-8 text-xs text-[#F4F4F0] placeholder-[#6E6E78] transition-colors focus:border-[#F4F4F0] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Toggle object list"
                  onClick={() => setObjectDropdownOpen((v) => !v)}
                  className="absolute right-2 rounded p-0.5 text-[#6E6E78] hover:text-[#F4F4F0]"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      objectDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              <button
                type="button"
                id="btn-random-object"
                title={t.randomObjectTitle}
                onClick={() => {
                  const pool = objectSearchResult.pool;
                  if (pool.length === 0) return;
                  let pick = pool[Math.floor(Math.random() * pool.length)];
                  if (
                    pool.length > 1 &&
                    pick.enLower === baseObject.trim().toLowerCase()
                  ) {
                    pick =
                      pool[
                        (pool.indexOf(pick) +
                          1 +
                          Math.floor(Math.random() * (pool.length - 1))) %
                          pool.length
                      ];
                  }
                  setObjectQuery('');
                  setObjectDropdownOpen(false);
                  void selectBaseObject(pick.name);
                }}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-sm border border-[#27272E] bg-[#18181D] text-[#A1A1AA] transition-colors hover:border-[#F4F4F0] hover:text-[#F4F4F0]"
              >
                <Dices className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeRuEntry && (
              <p className="mt-1 truncate font-mono text-[10px] text-[#7E7E8A]">
                RU: {activeRuEntry.ru} •{' '}
                {uiLang === 'ru'
                  ? activeRuEntry.categoryRu
                  : activeRuEntry.category}
              </p>
            )}

            {objectDropdownOpen && (
              <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-sm border border-[#3A3A44] bg-[#141418] py-1 shadow-xl">
                <div className="flex items-center justify-between border-b border-[#27272E] px-2.5 py-1">
                  <span className="font-mono text-[9px] tracking-wider text-[#6E6E78] uppercase">
                    {objectSearchResult.totalMatches === 0
                      ? '0 matches'
                      : objectSearchResult.totalMatches > 60
                        ? `${objectSearchResult.totalMatches.toLocaleString()} · Top 60`
                        : `${objectSearchResult.totalMatches}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setObjectDropdownOpen(false)}
                    className="font-mono text-[9px] text-[#A1A1AA] hover:text-[#F4F4F0]"
                  >
                    {uiLang === 'ru' ? 'ЗАКРЫТЬ' : 'CLOSE'}
                  </button>
                </div>
                {objectSearchResult.items.map((obj) => {
                  const isMatch = obj.enLower === baseObject.trim().toLowerCase();
                  return (
                    <button
                      key={`${obj.catId}:${obj.name}`}
                      type="button"
                      onClick={() => {
                        setObjectQuery('');
                        setObjectDropdownOpen(false);
                        void selectBaseObject(obj.name);
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors ${
                        isMatch
                          ? 'bg-[#202026] font-medium text-[#F4F4F0]'
                          : 'text-[#D4D4D8] hover:bg-[#1C1C22]'
                      }`}
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-medium text-[#F4F4F0]">
                          {uiLang === 'ru' ? obj.ru : obj.name}
                        </span>
                        <span className="ml-1.5 text-[10px] text-[#8E8E99]">
                          {uiLang === 'ru' ? obj.name : obj.ru}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[9px] text-[#6E6E78] uppercase">
                        {obj.catId}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <div className="h-px bg-[#27272E]" />

        {/* SECTION 3: Conceptual Principles & Custom Modifiers */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#A1A1AA] uppercase">
              {t.principlesLabel}
            </span>
            <Sparkles className="h-3 w-3 text-[#6E6E78]" />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {CONCEPTUAL_PRINCIPLES.map((p) => {
              const active = modifiers.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleModifier(p.id)}
                  title={p.summary}
                  className={`flex items-center justify-between rounded-sm border px-2 py-1.5 text-left text-[11px] transition-colors ${
                    active
                      ? 'border-[#F4F4F0] bg-[#202026] font-medium text-[#F4F4F0]'
                      : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA] hover:border-[#3A3A44] hover:text-[#F4F4F0]'
                  }`}
                >
                  <span className="truncate">
                    {getPrincipleLabel(p.id, uiLang)}
                  </span>
                  {active && <Check className="ml-1 h-3 w-3 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Custom Modifier Input */}
          <form onSubmit={handleAddCustomModifier} className="flex gap-1.5">
            <input
              type="text"
              value={customModInput}
              onChange={(e) => setCustomModInput(e.target.value)}
              placeholder="Add custom twist (e.g. cast iron)..."
              className="min-w-0 flex-1 rounded-sm border border-[#27272E] bg-[#18181D] px-2.5 py-1.5 text-[11px] text-[#F4F4F0] placeholder-[#6E6E78] focus:border-[#F4F4F0] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Add modifier"
              className="flex items-center justify-center rounded-sm border border-[#27272E] bg-[#18181D] px-2 text-[#A1A1AA] hover:border-[#3A3A44] hover:text-[#F4F4F0]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>

          {customModifiers.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {customModifiers.map((mod) => (
                <span
                  key={mod}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#3A3A44] bg-[#202026] px-2 py-0.5 text-[10px] text-[#E4E4E7]"
                >
                  <span>{mod}</span>
                  <button
                    type="button"
                    onClick={() => removeModifier(mod)}
                    aria-label={`Remove ${mod}`}
                    className="text-[#7E7E8A] hover:text-[#F4F4F0]"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>

        <div className="h-px bg-[#27272E]" />

        {/* SECTION 4: Background Selector (White Cube vs Cyclorama Color Matrix) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#A1A1AA] uppercase">
              {t.stageLabel}
            </span>
            <span className="font-mono text-[10px] text-[#6E6E78]">
              {backgroundMode === 'white_cube'
                ? uiLang === 'ru'
                  ? 'ПОСТАМЕНТ'
                  : 'GALLERY PLINTH'
                : activeColorMeta.hex}
            </span>
          </div>

          <div className="grid grid-cols-2 rounded-sm border border-[#27272E] bg-[#0B0B0D] p-0.5">
            <button
              type="button"
              id="btn-bg-white-cube"
              onClick={() => setBackgroundMode('white_cube')}
              className={`rounded-[2px] px-2 py-1.5 text-[11px] font-medium transition-colors ${
                backgroundMode === 'white_cube'
                  ? 'bg-[#F4F4F0] text-[#0B0B0D]'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F0]'
              }`}
            >
              {t.whiteCube}
            </button>
            <button
              type="button"
              id="btn-bg-cyclorama"
              onClick={() => setBackgroundMode('color_matrix')}
              className={`rounded-[2px] px-2 py-1.5 text-[11px] font-medium transition-colors ${
                backgroundMode === 'color_matrix'
                  ? 'bg-[#F4F4F0] text-[#0B0B0D]'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F0]'
              }`}
            >
              {t.cyclorama}
            </button>
          </div>

          {/* 7-Swatch Color Matrix */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#A1A1AA]">{t.colorMatrix}</span>
              <span className="font-medium text-[#F4F4F0]">
                {backgroundMode === 'white_cube'
                  ? uiLang === 'ru'
                    ? 'Музейный белый (#F2F1EC)'
                    : 'Gallery White (#F2F1EC)'
                  : getColorLabel(activeColorMeta.id, activeColorMeta.name, uiLang)}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {STUDIO_COLORS.map((swatch) => {
                const isSelected =
                  backgroundMode === 'color_matrix' &&
                  backgroundColor === swatch.id;
                const label = getColorLabel(swatch.id, swatch.name, uiLang);
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    id={`swatch-${swatch.id}`}
                    title={`${label} (${swatch.hex})`}
                    aria-label={`Select ${label} cyclorama`}
                    onClick={() => setBackgroundColor(swatch.id)}
                    className={`group relative flex h-8 items-center justify-center rounded-sm border transition-transform ${
                      isSelected
                        ? 'scale-[1.04] border-[#F4F4F0] ring-1 ring-[#F4F4F0]'
                        : 'border-[#3A3A44] hover:border-[#A1A1AA]'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5"
                        style={{ color: swatch.isDark ? '#FFFFFF' : '#0B0B0D' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="h-px bg-[#27272E]" />

        {/* SECTION 5: Prominent Anti-Gravity Mode Toggle */}
        <section className="rounded-sm border border-[#27272E] bg-[#18181D] p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <Wind className="h-3.5 w-3.5 text-[#F4F4F0]" />
                <span className="text-xs font-semibold text-[#F4F4F0]">
                  {t.antiGravity}
                </span>
              </div>
              <p className="font-mono text-[10px] tracking-wider text-[#7E7E8A] uppercase">
                {antiGravityEnabled ? t.zeroG : t.oneG}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              id="toggle-anti-gravity"
              aria-checked={antiGravityEnabled}
              aria-label="Toggle Anti-Gravity Mode"
              onClick={() => setAntiGravityEnabled(!antiGravityEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                antiGravityEnabled
                  ? 'border-[#F4F4F0] bg-[#F4F4F0]'
                  : 'border-[#3A3A44] bg-[#0B0B0D]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                  antiGravityEnabled
                    ? 'translate-x-5.5 bg-[#0B0B0D]'
                    : 'translate-x-1 bg-[#7E7E8A]'
                }`}
              />
            </button>
          </div>
        </section>

        {/* SECTION 6: Deterministic Seed Control */}
        <section className="space-y-2 pb-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="seed-input"
              className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#A1A1AA] uppercase"
            >
              Deterministic Seed
            </label>
            <span className="font-mono text-[10px] text-[#6E6E78]">
              {seedLocked ? 'LOCKED' : 'AUTO-ROLL'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              id="seed-input"
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="min-w-0 flex-1 rounded-sm border border-[#27272E] bg-[#18181D] px-2.5 py-1.5 font-mono text-xs text-[#F4F4F0] focus:border-[#F4F4F0] focus:outline-none"
            />
            <button
              type="button"
              id="btn-lock-seed"
              onClick={toggleSeedLock}
              title={seedLocked ? 'Unlock seed' : 'Lock seed'}
              className={`flex h-8 w-8 items-center justify-center rounded-sm border transition-colors ${
                seedLocked
                  ? 'border-[#F4F4F0] bg-[#F4F4F0] text-[#0B0B0D]'
                  : 'border-[#27272E] bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F0]'
              }`}
            >
              {seedLocked ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Unlock className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              id="btn-reroll-seed"
              onClick={rerollSeed}
              title="Generate new seed"
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#27272E] bg-[#18181D] text-[#A1A1AA] transition-colors hover:border-[#3A3A44] hover:text-[#F4F4F0]"
            >
              <Dices className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    </aside>
  );
}
