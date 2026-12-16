import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Eye, Sparkles } from 'lucide-react'
import { useState } from 'react'
import {
  CHARACTERS,
  SCENARIOS,
  getCharacterById,
  resolveCharacter,
  resolveScenario,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { CategoryFilter, Locale, Scenario, ZodiacSign } from '../types'
import { getTodayKey } from '../utils/storage'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'

interface HomeViewProps {
  selectedCategory: CategoryFilter
  onSelectCategory: (category: CategoryFilter) => void
  onSelectScenario: (scenario: Scenario) => void
  onGoDaily: () => void
  userSign: ZodiacSign
  locale: Locale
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
  rankNumber,
  domId,
}: {
  scenario: Scenario
  onSelect: (s: Scenario) => void
  index: number
  locale: Locale
  rankNumber?: number
  domId?: string
}) {
  const s = resolveScenario(scenario, locale)
  const character = resolveCharacter(getCharacterById(scenario.character_id), locale)
  const copy = UI_COPY[locale]

  const posterCard = (
    <motion.button
      id={domId}
      type="button"
      onClick={() => onSelect(scenario)}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.22) }}
      whileTap={{ scale: 0.97 }}
      className={`group relative flex shrink-0 flex-col overflow-hidden rounded-2xl border border-[#F7F2E8]/[0.09] bg-[#121016] text-left shadow-[0_16px_36px_rgba(0,0,0,0.72)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E2BE74]/35 ${
        rankNumber
          ? 'z-10 w-[164px] md:w-[196px]'
          : 'w-[172px] snap-start md:w-[210px]'
      }`}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <CharacterPortrait
          character={character}
          variant="poster"
          showAura={false}
          className="h-full w-full transition-transform duration-700 group-hover:scale-105"
        />

        <div className="poster-scrim pointer-events-none absolute inset-0" />

        <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
          <span
            className="truncate rounded-md bg-black/70 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] uppercase backdrop-blur-md"
            style={{ color: scenario.poster_accent }}
          >
            {s.mood_tag}
          </span>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-medium text-[#B8B0A4] backdrop-blur-md">
            <Eye className="h-2.5 w-2.5 text-[#E2BE74]" />
            {scenario.readers_display}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3.5">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: character.accent_hex }}
          >
            {character.name}
          </p>
          <h3 className="mt-1 font-[var(--font-serif)] text-[17px] leading-[1.18] font-semibold text-[#F7F2E8] md:text-[18px]">
            {s.title}
          </h3>
          <p className="mt-1.5 text-[10px] text-[#B8B0A4]">
            {scenario.readers_display} {copy.home.readersTodaySuffix}
          </p>
        </div>
      </div>
    </motion.button>
  )

  if (rankNumber !== undefined) {
    return (
      <div className="flex shrink-0 snap-start items-end">
        <span
          aria-hidden="true"
          className="editorial-rank-num relative z-0 -mr-3.5 pb-1 font-[var(--font-serif)] text-[74px] leading-[0.82] font-bold select-none md:-mr-4 md:text-[88px]"
        >
          {rankNumber}
        </span>
        {posterCard}
      </div>
    )
  }

  return posterCard
}

function CarouselShelf({
  title,
  eyebrow,
  scenarios,
  onSelectScenario,
  locale,
  ranked = false,
  shelfKey,
  claimedIds,
}: {
  title: string
  eyebrow: string
  scenarios: Scenario[]
  onSelectScenario: (s: Scenario) => void
  locale: Locale
  ranked?: boolean
  shelfKey: string
  claimedIds: Set<string>
}) {
  if (scenarios.length === 0) return null
  const copy = UI_COPY[locale]

  return (
    <section className="space-y-3.5">
      <div className="flex items-end justify-between px-4 md:px-6">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E2BE74] uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-[#F7F2E8] md:text-[20px]">
            {title}
          </h2>
        </div>
        <span className="text-[11px] font-medium text-[#7C756C]">
          {copy.home.spreadsCount(scenarios.length)}
        </span>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 md:gap-5 md:px-6">
        {scenarios.map((scenario, idx) => {
          const domId = claimedIds.has(scenario.id)
            ? `shelf-${shelfKey}-${scenario.id}`
            : `scenario-card-${scenario.id}`
          claimedIds.add(scenario.id)
          return (
            <PosterScenarioCard
              key={scenario.id}
              scenario={scenario}
              onSelect={onSelectScenario}
              index={idx}
              locale={locale}
              rankNumber={ranked ? idx + 1 : undefined}
              domId={domId}
            />
          )
        })}
      </div>
    </section>
  )
}

export function HomeView({
  selectedCategory,
  onSelectCategory,
  onSelectScenario,
  onGoDaily,
  userSign,
  locale,
}: HomeViewProps) {
  const copy = UI_COPY[locale]
  const resolvedUserSign = resolveZodiac(userSign, locale)
  const [heroIndex, setHeroIndex] = useState(0)

  const featuredScenario = SCENARIOS.find((s) => s.is_featured) ?? SCENARIOS[0]
  const byPopularity = [...SCENARIOS].sort((a, b) => b.readers_today - a.readers_today)

  // Pick top 3 spotlight entries representing distinct guides where available
  const spotlightScenarios: Scenario[] = [featuredScenario]
  const usedGuides = new Set([featuredScenario.character_id])
  for (const sc of byPopularity) {
    if (spotlightScenarios.length >= 3) break
    if (sc.id === featuredScenario.id) continue
    if (!usedGuides.has(sc.character_id)) {
      spotlightScenarios.push(sc)
      usedGuides.add(sc.character_id)
    }
  }
  for (const sc of byPopularity) {
    if (spotlightScenarios.length >= 3) break
    if (!spotlightScenarios.some((s) => s.id === sc.id)) {
      spotlightScenarios.push(sc)
    }
  }

  const activeHero = spotlightScenarios[heroIndex] ?? featuredScenario
  const heroResolved = resolveScenario(activeHero, locale)
  const heroGuide = resolveCharacter(
    getCharacterById(activeHero.character_id),
    locale,
  )

  const trendingScenarios = byPopularity.slice(0, 6)
  const reunionScenarios = SCENARIOS.filter((s) => s.category === 'Reunion / Ex')
  const secretScenarios = SCENARIOS.filter((s) => s.category === 'Secret Feelings')
  const situationshipScenarios = SCENARIOS.filter((s) => s.category === 'Situationship')
  const compatibilityScenarios = SCENARIOS.filter((s) => s.category === 'Compatibility')

  const filteredScenarios =
    selectedCategory === 'All'
      ? SCENARIOS
      : SCENARIOS.filter((s) => s.category === selectedCategory)

  const claimedIds = new Set<string>()
  const heroBadge =
    heroIndex === 0
      ? copy.home.featuredBadge
      : `${copy.home.topRankedBadge} #${heroIndex + 1}`

  return (
    <div className="pb-28 md:pb-16">
      {/* Sticky Category Filter Bar directly beneath the unified top bar */}
      <div className="sticky top-14 z-30 border-b border-[#F7F2E8]/[0.06] bg-[#08070B]/88 backdrop-blur-xl md:top-16">
        <div
          className="no-scrollbar mx-auto flex max-w-[1160px] gap-2 overflow-x-auto px-4 py-3 md:px-6"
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
                className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'text-[#08070B]'
                    : 'border border-[#F7F2E8]/[0.09] bg-[#121016] text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#F7F2E8]"
                  />
                )}
                <span className="relative z-10">{copy.categories[category]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {selectedCategory === 'All' ? (
        <div className="space-y-8 pt-4 md:space-y-11 md:pt-6">
          {/* Interactive Cinematic Hero Spotlight (Mobile Full-Bleed Poster / Desktop Split Stage) */}
          <section className="px-4 md:px-6">
            <div className="relative overflow-hidden rounded-[28px] border border-[#F7F2E8]/10 bg-[#121016] shadow-[0_26px_64px_rgba(0,0,0,0.85)] md:rounded-[32px]">
              <div className="relative grid grid-cols-1 md:h-[470px] md:grid-cols-12 lg:h-[500px]">
                {/* Art / Portrait Showcase */}
                <div className="relative aspect-[4/5] w-full overflow-hidden md:order-2 md:col-span-7 md:aspect-auto md:h-full md:min-h-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHero.id}
                      initial={{ opacity: 0.35, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35 }}
                      transition={{ duration: 0.4 }}
                      className="h-full w-full"
                    >
                      <CharacterPortrait
                        character={heroGuide}
                        variant="poster"
                        showAura={false}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Mobile dark scrim + desktop edge blend */}
                  <div className="poster-scrim pointer-events-none absolute inset-0 md:hidden" />
                  <div className="hero-split-scrim pointer-events-none absolute inset-0 hidden md:block" />

                  {/* Mobile Minimal Top Caption (no pill overload) */}
                  <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between md:hidden">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase drop-shadow">
                      {heroBadge}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-medium text-[#F7F2E8]/85 drop-shadow">
                      <Eye className="h-3 w-3 text-[#E2BE74]" />
                      {activeHero.readers_display} {copy.home.readersTodaySuffix}
                    </span>
                  </div>
                </div>

                {/* Editorial Typography Stage */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-5 md:static md:order-1 md:col-span-5 md:flex md:flex-col md:justify-center md:p-8 lg:p-10">
                  {/* Desktop Eyebrow */}
                  <div className="mb-3 hidden items-center gap-2 md:flex">
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
                      {heroBadge}
                    </span>
                    <span className="text-[#7C756C]">•</span>
                    <span className="flex items-center gap-1 text-xs font-medium text-[#B8B0A4]">
                      <Eye className="h-3.5 w-3.5 text-[#E2BE74]" />
                      {activeHero.readers_display} {copy.home.readersTodaySuffix}
                    </span>
                  </div>

                  <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold">
                    <span
                      className="tracking-[0.14em] uppercase"
                      style={{ color: heroGuide.accent_hex }}
                    >
                      {copy.categories[activeHero.category]}
                    </span>
                    <span className="text-[#7C756C]">·</span>
                    <span className="text-[#B8B0A4]">
                      {copy.home.readBy} {heroGuide.name}
                    </span>
                  </div>

                  <h1 className="font-[var(--font-serif)] text-[28px] leading-[1.12] font-bold tracking-[-0.02em] text-[#F7F2E8] md:text-[36px] lg:text-[42px]">
                    {heroResolved.title}
                  </h1>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#B8B0A4] md:line-clamp-3 md:text-sm">
                    {heroResolved.subtitle}
                  </p>

                  <motion.button
                    id="hero-featured-scenario"
                    type="button"
                    onClick={() => onSelectScenario(activeHero)}
                    whileTap={{ scale: 0.985 }}
                    className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl bg-[#F7F2E8] px-5 py-3.5 text-xs font-bold tracking-[0.12em] text-[#09080C] uppercase shadow-[0_12px_30px_-8px_rgba(226,190,116,0.35)] transition-colors hover:bg-white md:mt-6 md:w-auto md:self-start"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#B4822C]" />
                      <span>{copy.home.enterSpreadCta}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Interactive Top-3 Spotlight Switcher */}
            <div className="mt-3 grid grid-cols-3 gap-2 md:gap-3">
              {spotlightScenarios.map((sc, idx) => {
                const resolved = resolveScenario(sc, locale)
                const guide = resolveCharacter(getCharacterById(sc.character_id), locale)
                const isSelected = idx === heroIndex
                return (
                  <button
                    key={sc.id}
                    id={`hero-spotlight-tab-${idx}`}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    className={`flex items-center gap-2 rounded-2xl border p-2 text-left transition-all md:gap-3 md:px-3.5 md:py-2.5 ${
                      isSelected
                        ? 'border-[#E2BE74]/55 bg-[#1A1720] text-[#F7F2E8]'
                        : 'border-[#F7F2E8]/[0.08] bg-[#121016]/85 text-[#B8B0A4] hover:border-[#F7F2E8]/20 hover:text-[#F7F2E8]'
                    }`}
                  >
                    <CharacterPortrait
                      character={guide}
                      variant="avatar"
                      showAura={false}
                      className="h-9 w-7 shrink-0 rounded-lg border border-[#F7F2E8]/10 sm:h-11 sm:w-10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
                        <span
                          className={`font-[var(--font-display)] text-[10px] leading-tight font-bold ${
                            isSelected ? 'text-[#E2BE74]' : 'text-[#7C756C]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span className="truncate text-[9px] leading-tight font-semibold tracking-[0.04em] uppercase sm:text-[10px] sm:tracking-wider">
                          {resolved.mood_tag}
                        </span>
                      </div>
                      <p className="mt-0.5 hidden truncate text-[11px] font-medium text-[#B8B0A4] sm:block">
                        {guide.name}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Ranked Top Tonight Carousel */}
          <CarouselShelf
            eyebrow={copy.home.shelves.trendingEyebrow}
            title={copy.home.shelves.trendingTitle}
            scenarios={trendingScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
            ranked
            shelfKey="trending"
            claimedIds={claimedIds}
          />

          {/* Daily One-Card Omen Teaser Banner */}
          <section className="px-4 md:px-6">
            <button
              id="home-daily-teaser-btn"
              type="button"
              onClick={onGoDaily}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#E2BE74]/24 bg-gradient-to-r from-[#14111A] via-[#17131C] to-[#121016] px-4 py-4 text-left transition-all hover:border-[#E2BE74]/50 md:px-6 md:py-5"
            >
              <div className="flex min-w-0 items-center gap-3.5 md:gap-5">
                <div className="-rotate-6 transition-transform duration-300 group-hover:rotate-0">
                  <TarotCardVisual isFlipped={false} size="xs" locale={locale} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
                    {copy.home.dailyTeaserEyebrow} · {getTodayKey()} ·{' '}
                    {resolvedUserSign.symbol} {resolvedUserSign.name}
                  </p>
                  <h2 className="mt-1 font-[var(--font-serif)] text-lg font-bold text-[#F7F2E8] md:text-2xl">
                    {copy.home.dailyTeaserTitle}
                  </h2>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E2BE74] px-3.5 py-2 text-[11px] font-bold tracking-wider text-[#08070B] uppercase transition-colors group-hover:bg-[#F3DCA6] md:px-4 md:py-2.5">
                <span>{copy.home.dailyTeaserCta}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </section>

          <CarouselShelf
            eyebrow={copy.home.shelves.reunionEyebrow}
            title={copy.home.shelves.reunionTitle}
            scenarios={reunionScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
            shelfKey="reunion"
            claimedIds={claimedIds}
          />

          <CarouselShelf
            eyebrow={copy.home.shelves.secretEyebrow}
            title={copy.home.shelves.secretTitle}
            scenarios={secretScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
            shelfKey="secret"
            claimedIds={claimedIds}
          />

          <CarouselShelf
            eyebrow={copy.home.shelves.situationshipEyebrow}
            title={copy.home.shelves.situationshipTitle}
            scenarios={[...situationshipScenarios, ...compatibilityScenarios]}
            onSelectScenario={onSelectScenario}
            locale={locale}
            shelfKey="situationship"
            claimedIds={claimedIds}
          />

          {/* Editorial Cast Showcase: The Midnight Guides */}
          <section className="space-y-4">
            <div className="px-4 md:px-6">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E2BE74] uppercase">
                {copy.home.shelves.guidesEyebrow}
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-[#F7F2E8] md:text-[20px]">
                {copy.home.shelves.guidesTitle}
              </h2>
            </div>

            <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-6">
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
                    className="group relative flex w-[250px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] border border-[#F7F2E8]/10 bg-[#121016] text-left shadow-[0_18px_42px_rgba(0,0,0,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E2BE74]/35 md:w-auto"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden">
                      <CharacterPortrait
                        character={char}
                        variant="poster"
                        showAura={false}
                        className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="poster-scrim pointer-events-none absolute inset-0" />

                      <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                        <p
                          className="text-[10px] font-bold tracking-[0.18em] uppercase"
                          style={{ color: char.accent_hex }}
                        >
                          {char.title}
                        </p>
                        <h3 className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#F7F2E8]">
                          {char.name}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 font-[var(--font-serif)] text-sm leading-snug italic text-[#B8B0A4]">
                          “{char.signature_phrase}”
                        </p>
                        <div className="mt-3 flex items-center justify-between border-t border-[#F7F2E8]/10 pt-2.5 text-[11px] font-semibold tracking-wider text-[#F7F2E8] uppercase">
                          <span>{copy.home.consultGuideCta}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#E2BE74] transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        </div>
      ) : (
        <section className="space-y-5 px-4 pt-5 md:px-6 md:pt-8">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E2BE74] uppercase">
                {copy.home.shelves.curatedEyebrow}
              </p>
              <h1 className="mt-0.5 font-[var(--font-display)] text-2xl font-bold text-[#F7F2E8] md:text-3xl">
                {copy.categories[selectedCategory]}
              </h1>
            </div>
            <span className="text-xs text-[#B8B0A4]">
              {copy.home.readingsCount(filteredScenarios.length)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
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
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#F7F2E8]/[0.09] bg-[#121016] text-left shadow-xl transition-all hover:border-[#E2BE74]/35"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden">
                    <CharacterPortrait
                      character={character}
                      variant="poster"
                      showAura={false}
                      className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="poster-scrim pointer-events-none absolute inset-0" />
                    <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1">
                      <span
                        className="truncate rounded bg-black/70 px-1.5 py-0.5 text-[8.5px] font-bold tracking-widest uppercase backdrop-blur-md"
                        style={{ color: scenario.poster_accent }}
                      >
                        {s.mood_tag}
                      </span>
                      <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-black/65 px-2 py-0.5 text-[9px] text-[#B8B0A4] backdrop-blur-md">
                        <Eye className="h-2.5 w-2.5 text-[#E2BE74]" />
                        {scenario.readers_display}
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <span
                        className="text-[10px] font-semibold tracking-wider uppercase"
                        style={{ color: character.accent_hex }}
                      >
                        {character.name}
                      </span>
                      <h2 className="mt-1 font-[var(--font-serif)] text-[16px] leading-[1.2] font-semibold text-[#F7F2E8] md:text-[18px]">
                        {s.title}
                      </h2>
                      <p className="mt-1 text-[10px] text-[#B8B0A4]">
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
