import { motion } from 'framer-motion'
import { ChevronRight, Eye, Flame, Globe, Moon, Sparkles } from 'lucide-react'
import {
  CHARACTERS,
  SCENARIOS,
  getCharacterById,
  resolveCharacter,
  resolveScenario,
  resolveZodiac,
} from '../data'
import { LOCALE_OPTIONS, UI_COPY } from '../data/i18n/ui'
import type { CategoryFilter, Locale, Scenario, ZodiacSign } from '../types'
import { CharacterPortrait } from './CharacterPortrait'

interface HomeViewProps {
  selectedCategory: CategoryFilter
  onSelectCategory: (category: CategoryFilter) => void
  onSelectScenario: (scenario: Scenario) => void
  userSign: ZodiacSign
  locale: Locale
  onChangeLocale: (locale: Locale) => void
}

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Reunion / Ex',
  'Secret Feelings',
  'Situationship',
  'Compatibility',
]

function PosterScenarioCard({
  scenario,
  onSelect,
  index,
  locale,
}: {
  scenario: Scenario
  onSelect: (s: Scenario) => void
  index: number
  locale: Locale
}) {
  const s = resolveScenario(scenario, locale)
  const character = resolveCharacter(getCharacterById(scenario.character_id), locale)
  const copy = UI_COPY[locale]

  return (
    <motion.button
      id={`scenario-card-${scenario.id}`}
      type="button"
      onClick={() => onSelect(scenario)}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      whileTap={{ scale: 0.97 }}
      className="group relative flex w-[178px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141418] text-left shadow-[0_14px_30px_rgba(0,0,0,0.65)] transition-all hover:border-white/20"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <CharacterPortrait
          character={character}
          variant="poster"
          showAura={false}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />

        <div className="poster-vignette pointer-events-none absolute inset-0" />

        <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1">
          <span
            className="rounded-md px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] uppercase backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(9, 9, 11, 0.72)',
              color: scenario.poster_accent,
              border: `1px solid ${scenario.poster_accent}55`,
            }}
          >
            {s.mood_tag}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-medium text-zinc-300 backdrop-blur-md">
            <Eye className="h-2.5 w-2.5 text-[#D4AF37]" />
            {scenario.readers_display}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="mb-1.5 flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: character.accent_hex }}
            />
            <span className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase">
              {character.name}
            </span>
          </div>
          <h3 className="font-[var(--font-serif)] text-[17px] leading-[1.2] font-semibold text-white drop-shadow-sm">
            {s.title}
          </h3>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-zinc-400">
            <span>
              {scenario.readers_display} {copy.home.readersTodaySuffix}
            </span>
          </p>
        </div>
      </div>
    </motion.button>
  )
}

function CarouselShelf({
  title,
  eyebrow,
  scenarios,
  onSelectScenario,
  locale,
}: {
  title: string
  eyebrow: string
  scenarios: Scenario[]
  onSelectScenario: (s: Scenario) => void
  locale: Locale
}) {
  if (scenarios.length === 0) return null
  const copy = UI_COPY[locale]

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between px-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D4AF37]/85 uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-zinc-100">
            {title}
          </h2>
        </div>
        <span className="text-[11px] font-medium text-zinc-500">
          {copy.home.spreadsCount(scenarios.length)}
        </span>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2">
        {scenarios.map((scenario, idx) => (
          <PosterScenarioCard
            key={scenario.id}
            scenario={scenario}
            onSelect={onSelectScenario}
            index={idx}
            locale={locale}
          />
        ))}
      </div>
    </section>
  )
}

export function HomeView({
  selectedCategory,
  onSelectCategory,
  onSelectScenario,
  userSign,
  locale,
  onChangeLocale,
}: HomeViewProps) {
  const copy = UI_COPY[locale]
  const resolvedUserSign = resolveZodiac(userSign, locale)

  const featuredScenario = SCENARIOS.find((s) => s.is_featured) ?? SCENARIOS[0]
  const featuredResolved = resolveScenario(featuredScenario, locale)
  const featuredGuide = resolveCharacter(
    getCharacterById(featuredScenario.character_id),
    locale,
  )

  const trendingScenarios = [...SCENARIOS]
    .sort((a, b) => b.readers_today - a.readers_today)
    .slice(0, 6)

  const reunionScenarios = SCENARIOS.filter((s) => s.category === 'Reunion / Ex')
  const secretScenarios = SCENARIOS.filter((s) => s.category === 'Secret Feelings')
  const situationshipScenarios = SCENARIOS.filter((s) => s.category === 'Situationship')
  const compatibilityScenarios = SCENARIOS.filter((s) => s.category === 'Compatibility')

  const filteredScenarios =
    selectedCategory === 'All'
      ? SCENARIOS
      : SCENARIOS.filter((s) => s.category === selectedCategory)

  return (
    <div className="pb-28">
      {/* Top Brand Header + Locale Switcher */}
      <header className="space-y-2.5 px-4 pt-4 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#141418] shadow-[0_0_20px_-6px_rgba(212,175,55,0.45)]">
              <Moon className="h-4 w-4 text-[#D4AF37]" />
            </div>
            <div>
              <h1 className="font-[var(--font-display)] text-base font-bold tracking-[0.2em] text-white">
                TAROTZODIAC
              </h1>
              <p className="text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
                {copy.brandSub}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141418] px-2.5 py-1.5 text-xs">
            <span className="text-sm text-[#D4AF37]">{resolvedUserSign.symbol}</span>
            <span className="font-medium text-zinc-200">{resolvedUserSign.name}</span>
          </div>
        </div>

        {/* Multilingual Switcher Strip: EN | 日本語 | 繁中 */}
        <div
          className="flex items-center justify-between rounded-xl border border-white/8 bg-[#141418]/80 px-2.5 py-1.5"
          role="group"
          aria-label="Language selector"
        >
          <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-zinc-400 uppercase">
            <Globe className="h-3 w-3 text-[#D4AF37]" />
            EN / 日本語 / 繁中
          </span>
          <div className="flex items-center gap-1">
            {LOCALE_OPTIONS.map((opt) => {
              const active = locale === opt.id
              return (
                <button
                  key={opt.id}
                  id={`locale-btn-${opt.id.toLowerCase()}`}
                  type="button"
                  onClick={() => onChangeLocale(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-[#8B5CF6]/30 text-white ring-1 ring-[#8B5CF6]/60'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                  }`}
                >
                  {opt.short}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* Sticky Top Category Filter Pills */}
      <div className="sticky top-0 z-30 border-b border-white/5 bg-[#09090B]/88 backdrop-blur-xl">
        <div
          className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3"
          role="tablist"
          aria-label="Reading categories"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category
            return (
              <button
                key={category}
                id={`category-pill-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'text-white'
                    : 'border border-white/10 bg-[#141418] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-[#8B5CF6]/60 bg-gradient-to-r from-[#8B5CF6]/35 to-[#E11D48]/30 shadow-[0_0_18px_-4px_rgba(139,92,246,0.65)]"
                  />
                )}
                <span className="relative z-10">{copy.categories[category]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {selectedCategory === 'All' ? (
        <div className="space-y-7 pt-4">
          {/* Featured Midnight Spotlight Poster */}
          <section className="px-4">
            <motion.button
              id="hero-featured-scenario"
              type="button"
              onClick={() => onSelectScenario(featuredScenario)}
              whileTap={{ scale: 0.985 }}
              className="group relative block w-full overflow-hidden rounded-3xl border border-white/12 bg-[#141418] text-left shadow-[0_22px_55px_rgba(0,0,0,0.8)]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <CharacterPortrait
                  character={featuredGuide}
                  variant="poster"
                  className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                />
                <div className="poster-vignette pointer-events-none absolute inset-0" />

                <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E11D48]/50 bg-[#09090B]/75 px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase backdrop-blur-md">
                    <Flame className="h-3 w-3 text-[#E11D48]" />
                    {copy.home.featuredBadge}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#09090B]/75 px-3 py-1 text-[11px] font-semibold text-[#FDE68A] backdrop-blur-md">
                    <Eye className="h-3 w-3" />
                    {featuredScenario.readers_display} {copy.home.readersTodaySuffix}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-md border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#DDD6FE] uppercase">
                      {copy.categories[featuredScenario.category]}
                    </span>
                    <span className="text-xs font-medium text-zinc-300">
                      {copy.home.readBy} {featuredGuide.name}
                    </span>
                  </div>

                  <h2 className="font-[var(--font-serif)] text-[26px] leading-[1.15] font-bold text-white">
                    {featuredResolved.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300/90">
                    {featuredResolved.subtitle}
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 backdrop-blur-md transition-colors group-hover:border-[#8B5CF6]/55 group-hover:bg-[#8B5CF6]/20">
                    <span className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-white uppercase">
                      <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                      {copy.home.enterSpreadCta}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#C4B5FD] transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </motion.button>
          </section>

          <CarouselShelf
            eyebrow={copy.home.shelves.trendingEyebrow}
            title={copy.home.shelves.trendingTitle}
            scenarios={trendingScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
          />

          <CarouselShelf
            eyebrow={copy.home.shelves.reunionEyebrow}
            title={copy.home.shelves.reunionTitle}
            scenarios={reunionScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
          />

          <CarouselShelf
            eyebrow={copy.home.shelves.secretEyebrow}
            title={copy.home.shelves.secretTitle}
            scenarios={secretScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
          />

          <CarouselShelf
            eyebrow={copy.home.shelves.situationshipEyebrow}
            title={copy.home.shelves.situationshipTitle}
            scenarios={[...situationshipScenarios, ...compatibilityScenarios]}
            onSelectScenario={onSelectScenario}
            locale={locale}
          />

          {/* Mystical Guide Personas Strip */}
          <section className="space-y-3 px-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D4AF37]/85 uppercase">
                {copy.home.shelves.guidesEyebrow}
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-zinc-100">
                {copy.home.shelves.guidesTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {CHARACTERS.map((rawChar) => {
                const char = resolveCharacter(rawChar, locale)
                const leadScenario =
                  SCENARIOS.find((s) => s.character_id === char.id) ?? SCENARIOS[0]
                return (
                  <button
                    key={char.id}
                    id={`guide-card-${char.id}`}
                    type="button"
                    onClick={() => onSelectScenario(leadScenario)}
                    className="flex items-center gap-3.5 rounded-2xl border border-white/8 bg-[#141418] p-3 text-left transition-all hover:border-white/20 active:scale-[0.99]"
                  >
                    <CharacterPortrait
                      character={char}
                      variant="avatar"
                      className="h-16 w-14 shrink-0 rounded-xl border border-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-[var(--font-display)] text-sm font-bold text-white">
                          {char.name}
                        </span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase"
                          style={{
                            backgroundColor: char.badge_bg,
                            color: char.accent_hex,
                          }}
                        >
                          {char.title}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {char.tagline}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />
                  </button>
                )
              })}
            </div>
          </section>
        </div>
      ) : (
        <section className="space-y-4 px-4 pt-5">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D4AF37]/85 uppercase">
                {copy.home.shelves.curatedEyebrow}
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold text-white">
                {copy.categories[selectedCategory]}
              </h2>
            </div>
            <span className="text-xs text-zinc-400">
              {copy.home.readingsCount(filteredScenarios.length)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {filteredScenarios.map((scenario, idx) => {
              const s = resolveScenario(scenario, locale)
              const character = resolveCharacter(
                getCharacterById(scenario.character_id),
                locale,
              )
              return (
                <motion.button
                  key={scenario.id}
                  id={`filtered-scenario-${scenario.id}`}
                  type="button"
                  onClick={() => onSelectScenario(scenario)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141418] text-left shadow-xl"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden">
                    <CharacterPortrait
                      character={character}
                      variant="poster"
                      showAura={false}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="poster-vignette pointer-events-none absolute inset-0" />
                    <div className="absolute inset-x-2 top-2 flex items-center justify-between">
                      <span
                        className="rounded px-1.5 py-0.5 text-[8px] font-bold tracking-widest uppercase backdrop-blur-md"
                        style={{
                          backgroundColor: 'rgba(9,9,11,0.75)',
                          color: scenario.poster_accent,
                        }}
                      >
                        {s.mood_tag}
                      </span>
                      <span className="flex items-center gap-0.5 rounded-full bg-black/65 px-1.5 py-0.5 text-[9px] text-zinc-300">
                        <Eye className="h-2.5 w-2.5 text-[#D4AF37]" />
                        {scenario.readers_display}
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <span className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase">
                        {character.name}
                      </span>
                      <h3 className="mt-0.5 font-[var(--font-serif)] text-[16px] leading-[1.2] font-semibold text-white">
                        {s.title}
                      </h3>
                      <p className="mt-1 text-[10px] text-zinc-400">
                        {scenario.readers_display} {copy.home.readersTodaySuffix}
                      </p>
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
