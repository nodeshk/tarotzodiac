import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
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
import { TRIGGER_CHIPS, type TriggerId } from '../data/triggers'
import type { CategoryFilter, Locale, Scenario, ZodiacSign } from '../types'
import { getTodayKey } from '../utils/storage'
import { CharacterPortrait } from './CharacterPortrait'
import { BlurText } from './anim/BlurText'
import { useSpotlight } from './anim/Spotlight'
import { SPRING, TRANSITION, staggerDelay } from '../utils/motion'
import { TarotCardVisual } from './TarotCardVisual'
import { ZodiacIcon } from './ZodiacIcon'
import { backgroundStyle } from '../utils/cardArt'

interface HomeViewProps {
  selectedCategory: CategoryFilter
  onSelectCategory: (category: CategoryFilter) => void
  onSelectScenario: (scenario: Scenario) => void
  onSelectTrigger: (trigger: TriggerId, scenario: Scenario) => void
  onGoDaily: () => void
  userSign: ZodiacSign
  locale: Locale
}

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Seasonal',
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
  const spotlight = useSpotlight<HTMLButtonElement>()

  const posterCard = (
    <motion.button
      id={domId}
      type="button"
      onClick={() => onSelect(scenario)}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...TRANSITION.entrance, delay: staggerDelay(index) }}
      onPointerMove={spotlight}
      whileTap={{ scale: 0.97 }}
      className={`spotlight-card tz-tilt group relative flex shrink-0 flex-col overflow-hidden rounded-2xl border border-[#F7F2E8]/[0.09] bg-[#121016] text-left shadow-[0_16px_36px_rgba(0,0,0,0.72)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E2BE74]/35 ${
        rankNumber
          ? 'z-10 w-[min(164px,56vw)] md:w-[196px]'
          : 'w-[min(172px,60vw)] md:w-[210px]'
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
            className="line-clamp-2 max-w-full rounded-md bg-black/70 px-2 py-0.5 text-[9px] leading-snug font-bold tracking-[0.12em] break-words uppercase backdrop-blur-md"
            style={{ color: scenario.poster_accent }}
          >
            {s.mood_tag}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3.5">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: character.accent_hex }}
          >
            {character.name}
          </p>
          <h3 className="mt-1 font-[var(--font-serif)] text-[17px] leading-[1.18] font-semibold break-words text-[#F7F2E8] md:text-[18px]">
            {s.title}
          </h3>
          <p className="mt-1.5 text-[10px] text-[#B8B0A4]">
            {copy.categories[scenario.category]}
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
      <div className="flex min-w-0 items-end justify-between gap-3 px-[16px] md:px-[24px]">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E2BE74] uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-[#F7F2E8] md:text-[20px]">
            {title}
          </h2>
        </div>
        <span className="shrink-0 text-[11px] font-medium whitespace-nowrap text-[#7C756C]">
          {copy.home.spreadsCount(scenarios.length)}
        </span>
      </div>

      <div className="no-scrollbar tz-rail tz-rail-fade flex gap-3.5 overflow-x-auto pr-10 pb-2 pl-[16px] md:gap-5 md:pr-12 md:pl-[24px]">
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
  onSelectTrigger,
  onGoDaily,
  userSign,
  locale,
}: HomeViewProps) {
  const copy = UI_COPY[locale]
  const resolvedUserSign = resolveZodiac(userSign, locale)
  const [heroIndex, setHeroIndex] = useState(0)

  const featuredScenario = SCENARIOS.find((s) => s.is_featured) ?? SCENARIOS[0]
  // Editorial order only — no popularity counts are shown or implied
  // anywhere (P0-5). Featured first, then the midnight-question set.
  const curatedOrder = [
    featuredScenario,
    ...SCENARIOS.filter((s) => s.shelf_tag === 'trending'),
    ...SCENARIOS,
  ].filter(
    (scenario, idx, arr) => arr.findIndex((s) => s.id === scenario.id) === idx,
  )

  // Pick top 3 spotlight entries representing distinct guides where available
  const spotlightScenarios: Scenario[] = [featuredScenario]
  const usedGuides = new Set([featuredScenario.character_id])
  for (const sc of curatedOrder) {
    if (spotlightScenarios.length >= 3) break
    if (sc.id === featuredScenario.id) continue
    if (!usedGuides.has(sc.character_id)) {
      spotlightScenarios.push(sc)
      usedGuides.add(sc.character_id)
    }
  }
  for (const sc of curatedOrder) {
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

  const seasonalScenarios = SCENARIOS.filter(
    (s) => s.category === 'Seasonal',
  )
  const trendingScenarios = [
    'ex-midnight-thoughts',
    'situationship-future',
    'pull-away-when-close',
    'should-i-text-first',
    'secret-crush-confession',
    'will-they-come-back',
  ]
    .map((id) => SCENARIOS.find((s) => s.id === id))
    .filter((s): s is Scenario => Boolean(s))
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
      : copy.home.topRankedBadge

  return (
    <div
      className="c-bg min-w-0 pb-4"
      style={backgroundStyle('home')}
    >
      {/* Sticky Category Filter Bar directly beneath the unified top bar */}
      <div className="sticky top-[64px] z-30 border-b border-[#F7F2E8]/[0.06] bg-[#0A1128]/88 backdrop-blur-xl">
        <div
          className="no-scrollbar tz-rail tz-rail-fade mx-auto flex max-w-[1160px] gap-2 overflow-x-auto py-2 pr-10 pl-[16px] md:pr-12 md:pl-[24px]"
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
                className={`relative flex min-h-[44px] shrink-0 items-center rounded-full px-[16px] py-2 text-xs leading-tight font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#08070B]'
                    : 'border border-[#F7F2E8]/[0.09] bg-[#121016] text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={SPRING.pill}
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
          {/* Trigger-chip shelf (P0-2 / EXP-001): enter by moment */}
          <section className="px-[16px] md:px-[24px]" aria-label={copy.home.triggerTitle}>
            <h2 className="font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-[#F7F2E8] md:text-[20px]">
              {copy.home.triggerTitle}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#B9C2D8]">
              {copy.home.triggerSub}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 pb-1">
              {TRIGGER_CHIPS.map((chip) => {
                const scenario = SCENARIOS.find(
                  (s) => s.id === chip.scenarioId,
                )
                if (!scenario) return null
                return (
                  <motion.button
                    key={chip.id}
                    id={`trigger-chip-${chip.id}`}
                    type="button"
                    onClick={() => onSelectTrigger(chip.id, scenario)}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex min-h-[44px] max-w-full items-center rounded-full border border-[#E2BE74]/35 bg-[#17131C] px-[16px] py-2.5 text-left text-[13px] leading-snug font-semibold break-words text-[#F7F2E8] transition-colors hover:border-[#E2BE74]/70 hover:bg-[#1E1926]"
                  >
                    {chip.labels[locale]}
                  </motion.button>
                )
              })}
            </div>
          </section>

          {/* Interactive Cinematic Hero Spotlight (Mobile Full-Bleed Poster / Desktop Split Stage) */}
          <section className="px-[16px] md:px-[24px]">
            <div className="relative overflow-hidden rounded-[28px] border border-[#F7F2E8]/10 bg-[#121016] shadow-[0_26px_64px_rgba(0,0,0,0.85)] md:rounded-[32px]">
              <div className="relative grid grid-cols-1 md:min-h-[448px] md:grid-cols-12 lg:aspect-[21/9] lg:min-h-[440px]">
                {/* Art / Portrait Showcase */}
                <div className="hero-portrait relative aspect-[4/5] w-full overflow-hidden sm:max-h-[576px] md:order-2 md:col-span-7 md:aspect-auto md:h-full md:max-h-none md:min-h-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHero.id}
                      initial={{ opacity: 0.35, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35 }}
                      transition={TRANSITION.hero}
                      className="h-full w-full"
                    >
                      <CharacterPortrait
                        character={heroGuide}
                        variant="poster"
                        showAura={false}
                        priority
                        className="h-full w-full"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Mobile dark scrim + desktop edge blend */}
                  <div className="poster-scrim pointer-events-none absolute inset-0 md:hidden" />
                  <div className="hero-split-scrim pointer-events-none absolute inset-0 hidden md:block" />

                  {/* Mobile Minimal Top Caption (no pill overload) */}
                  <div className="pointer-events-none absolute inset-x-4 top-4 flex min-w-0 items-start justify-between gap-3 md:hidden">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase drop-shadow">
                      {heroBadge}
                    </span>
                    <span className="min-w-0 text-right text-[11px] leading-snug font-medium tracking-[0.14em] break-words text-[#F7F2E8]/85 uppercase drop-shadow">
                      {heroResolved.mood_tag}
                    </span>
                  </div>
                </div>

                {/* Editorial Typography Stage */}
                <div className="relative z-10 -mt-[112px] min-w-0 bg-gradient-to-t from-[#121016] via-[#121016]/92 to-transparent p-5 pt-16 sm:-mt-[128px] md:static md:order-1 md:col-span-5 md:mt-0 md:flex md:flex-col md:justify-center md:bg-none md:p-8 lg:p-10">
                  {/* Desktop Eyebrow */}
                  <div className="mb-3 hidden flex-wrap items-center gap-x-2 gap-y-1 md:flex">
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
                      {heroBadge}
                    </span>
                    <span className="text-[#7C756C]">•</span>
                    <span className="text-xs font-medium tracking-[0.14em] text-[#B8B0A4] uppercase">
                      {heroResolved.mood_tag}
                    </span>
                  </div>

                  <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold">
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

                  <h1 className="font-[var(--font-serif)] text-[clamp(1.625rem,7vw,2.625rem)] leading-[1.12] font-bold tracking-[-0.02em] break-words text-[#F7F2E8]">
                    <BlurText key={activeHero.id + locale} text={heroResolved.title} />
                  </h1>

                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed break-words text-[#B8B0A4] md:text-sm">
                    {heroResolved.subtitle}
                  </p>

                  <motion.button
                    id="hero-featured-scenario"
                    type="button"
                    onClick={() => onSelectScenario(activeHero)}
                    whileTap={{ scale: 0.985 }}
                    className="shimmer-cta mt-4 flex min-h-[48px] w-full min-w-0 items-center justify-between gap-3 rounded-2xl bg-[#F7F2E8] px-[16px] py-3.5 text-left text-xs leading-snug font-bold tracking-[0.06em] sm:px-5 sm:tracking-[0.12em] text-[#09080C] uppercase shadow-[0_12px_30px_-8px_rgba(226,190,116,0.35)] transition-colors hover:bg-white md:mt-6 md:w-auto md:self-start"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0 text-[#B4822C]" />
                      <span className="min-w-0 break-words">{copy.home.enterSpreadCta}</span>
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
                    aria-pressed={isSelected}
                    onClick={() => setHeroIndex(idx)}
                    className={`flex min-h-[44px] min-w-0 flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition-all min-[430px]:flex-row min-[430px]:items-center md:gap-3 md:px-3.5 md:py-2.5 ${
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
                      <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-1.5">
                        <span
                          className={`font-[var(--font-display)] text-[10px] leading-tight font-bold ${
                            isSelected ? 'text-[#E2BE74]' : 'text-[#7C756C]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span className="line-clamp-2 min-w-0 text-[10px] leading-tight font-semibold tracking-[0.04em] break-words uppercase sm:tracking-wider">
                          {resolved.mood_tag}
                        </span>
                      </div>
                      <p className="mt-0.5 hidden text-[11px] leading-snug font-medium break-words text-[#B8B0A4] sm:block">
                        {guide.name}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Seasonal shelf (P0-7): New Year scenario, January peak */}
          <CarouselShelf
            eyebrow={copy.home.shelves.seasonalEyebrow}
            title={copy.home.shelves.seasonalTitle}
            scenarios={seasonalScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
            shelfKey="seasonal"
            claimedIds={claimedIds}
          />

          {/* Midnight Questions Carousel (editorial order, no counts) */}
          <CarouselShelf
            eyebrow={copy.home.shelves.trendingEyebrow}
            title={copy.home.shelves.trendingTitle}
            scenarios={trendingScenarios}
            onSelectScenario={onSelectScenario}
            locale={locale}
            shelfKey="trending"
            claimedIds={claimedIds}
          />

          {/* Daily One-Card Omen Teaser Banner */}
          <section className="px-[16px] md:px-[24px]">
            <button
              id="home-daily-teaser-btn"
              type="button"
              onClick={onGoDaily}
              className="group flex min-h-[44px] w-full min-w-0 flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2BE74]/24 bg-gradient-to-r from-[#14111A] via-[#17131C] to-[#121016] px-[16px] py-4 text-left transition-all hover:border-[#E2BE74]/50 md:px-[24px] md:py-5"
            >
              <div className="flex min-w-0 items-center gap-3.5 md:gap-5">
                <div className="-rotate-6 transition-transform duration-300 group-hover:rotate-0">
                  <TarotCardVisual isFlipped={false} size="xs" locale={locale} />
                </div>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
                    <span>
                      {copy.home.dailyTeaserEyebrow} · {getTodayKey()} ·
                    </span>
                    <ZodiacIcon signId={resolvedUserSign.id} fallbackSymbol={resolvedUserSign.symbol} className="h-4 w-4" />
                    <span>{resolvedUserSign.name}</span>
                  </p>
                  <h2 className="mt-1 font-[var(--font-serif)] text-lg leading-snug font-bold break-words text-[#F7F2E8] md:text-2xl">
                    {copy.home.dailyTeaserTitle}
                  </h2>
                </div>
              </div>

              <span className="inline-flex min-h-[44px] max-w-full shrink-0 items-center gap-1.5 rounded-full bg-[#E2BE74] px-[16px] py-2 text-[11px] leading-snug font-bold tracking-wider break-words text-[#08070B] uppercase transition-colors group-hover:bg-[#F3DCA6]">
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
            <div className="px-[16px] md:px-[24px]">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#E2BE74] uppercase">
                {copy.home.shelves.guidesEyebrow}
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-[#F7F2E8] md:text-[20px]">
                {copy.home.shelves.guidesTitle}
              </h2>
            </div>

            <div className="no-scrollbar tz-rail tz-rail-fade flex gap-3.5 overflow-x-auto pr-10 pb-2 pl-[16px] md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-[24px] md:[mask-image:none] md:[-webkit-mask-image:none]">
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
                    className="group relative flex w-[min(250px,78vw)] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#F7F2E8]/10 bg-[#121016] text-left shadow-[0_18px_42px_rgba(0,0,0,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E2BE74]/35 md:w-auto"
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
                        <p className="mt-1.5 line-clamp-2 font-[var(--font-serif)] text-sm leading-snug break-words italic text-[#B8B0A4]">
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
        <section className="space-y-5 px-[16px] pt-5 md:px-[24px] md:pt-8">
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

          <div className="grid min-w-0 grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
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
                  transition={{ ...TRANSITION.entrance, delay: staggerDelay(idx) }}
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
                        className="line-clamp-2 max-w-full rounded bg-black/70 px-1.5 py-0.5 text-[9px] leading-snug font-bold tracking-widest break-words uppercase backdrop-blur-md"
                        style={{ color: scenario.poster_accent }}
                      >
                        {s.mood_tag}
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
                        {copy.categories[scenario.category]}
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
