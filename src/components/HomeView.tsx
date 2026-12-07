import { motion } from 'framer-motion'
import { ChevronRight, Eye, Flame, Moon, Sparkles } from 'lucide-react'
import { CHARACTERS, SCENARIOS, getCharacterById } from '../data'
import type { CategoryFilter, Scenario, ZodiacSign } from '../types'
import { CharacterPortrait } from './CharacterPortrait'

interface HomeViewProps {
  selectedCategory: CategoryFilter
  onSelectCategory: (category: CategoryFilter) => void
  onSelectScenario: (scenario: Scenario) => void
  userSign: ZodiacSign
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
}: {
  scenario: Scenario
  onSelect: (s: Scenario) => void
  index: number
}) {
  const character = getCharacterById(scenario.character_id)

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
      {/* 2:3 Movie-Poster Visual Frame */}
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <CharacterPortrait
          character={character}
          variant="poster"
          showAura={false}
          className="h-full w-full group-hover:scale-105 transition-transform duration-500"
        />

        {/* Deep webtoon gradient vignette */}
        <div className="poster-vignette pointer-events-none absolute inset-0" />

        {/* Top badges: Mood tag + Live readers */}
        <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1">
          <span
            className="rounded-md px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] uppercase backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(9, 9, 11, 0.72)',
              color: scenario.poster_accent,
              border: `1px solid ${scenario.poster_accent}55`,
            }}
          >
            {scenario.mood_tag}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-medium text-zinc-300 backdrop-blur-md">
            <Eye className="h-2.5 w-2.5 text-[#D4AF37]" />
            {scenario.readers_display}
          </span>
        </div>

        {/* Bottom dramatic title & guide */}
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
          <h3 className="font-[var(--font-serif)] text-[18px] leading-[1.15] font-semibold text-white drop-shadow-sm">
            {scenario.title}
          </h3>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-zinc-400">
            <span>{scenario.readers_display} readers today</span>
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
}: {
  title: string
  eyebrow: string
  scenarios: Scenario[]
  onSelectScenario: (s: Scenario) => void
}) {
  if (scenarios.length === 0) return null

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between px-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.22em] text-[#D4AF37]/85 uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-zinc-100">
            {title}
          </h2>
        </div>
        <span className="text-[11px] font-medium text-zinc-500">
          {scenarios.length} spreads
        </span>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2">
        {scenarios.map((scenario, idx) => (
          <PosterScenarioCard
            key={scenario.id}
            scenario={scenario}
            onSelect={onSelectScenario}
            index={idx}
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
}: HomeViewProps) {
  const featuredScenario = SCENARIOS.find((s) => s.is_featured) ?? SCENARIOS[0]
  const featuredGuide = getCharacterById(featuredScenario.character_id)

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
      {/* Top Brand Header */}
      <header className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#141418] shadow-[0_0_20px_-6px_rgba(212,175,55,0.45)]">
            <Moon className="h-4 w-4 text-[#D4AF37]" />
          </div>
          <div>
            <h1 className="font-[var(--font-display)] text-base font-bold tracking-[0.2em] text-white">
              TAROTZODIAC
            </h1>
            <p className="text-[10px] tracking-[0.18em] text-zinc-400 uppercase">
              Midnight Arcana • 78 Cards
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141418] px-3 py-1.5 text-xs">
          <span className="text-sm text-[#D4AF37]">{userSign.symbol}</span>
          <span className="font-medium text-zinc-200">{userSign.name}</span>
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
                <span className="relative z-10">{category}</span>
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
                  className="h-full w-full group-hover:scale-105 transition-transform duration-700"
                />
                <div className="poster-vignette pointer-events-none absolute inset-0" />

                {/* Top Featured Strip */}
                <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E11D48]/50 bg-[#09090B]/75 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#FDA4AF] uppercase backdrop-blur-md">
                    <Flame className="h-3 w-3 text-[#E11D48]" />
                    #1 Tonight
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#09090B]/75 px-3 py-1 text-[11px] font-semibold text-[#FDE68A] backdrop-blur-md">
                    <Eye className="h-3 w-3" />
                    {featuredScenario.readers_display} readers today
                  </span>
                </div>

                {/* Bottom Spotlight Copy */}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-md border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-2 py-0.5 text-[10px] font-bold tracking-[0.16em] text-[#DDD6FE] uppercase">
                      {featuredScenario.category}
                    </span>
                    <span className="text-xs font-medium text-zinc-300">
                      Read by {featuredGuide.name}
                    </span>
                  </div>

                  <h2 className="font-[var(--font-serif)] text-[28px] leading-[1.08] font-bold text-white">
                    {featuredScenario.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300/90">
                    {featuredScenario.subtitle}
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 backdrop-blur-md transition-colors group-hover:border-[#8B5CF6]/55 group-hover:bg-[#8B5CF6]/20">
                    <span className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-white uppercase">
                      <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                      Enter 3-Card Story Spread
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#C4B5FD] transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </motion.button>
          </section>

          {/* Netflix-Style Horizontal Carousels */}
          <CarouselShelf
            eyebrow="Most Pulled Right Now"
            title="Trending at Midnight"
            scenarios={trendingScenarios}
            onSelectScenario={onSelectScenario}
          />

          <CarouselShelf
            eyebrow="No Contact & Second Chances"
            title="Reunion / Ex"
            scenarios={reunionScenarios}
            onSelectScenario={onSelectScenario}
          />

          <CarouselShelf
            eyebrow="Read Between Their Lines"
            title="Secret Feelings"
            scenarios={secretScenarios}
            onSelectScenario={onSelectScenario}
          />

          <CarouselShelf
            eyebrow="Gray Zones & Cosmic Pull"
            title="Situationship & Compatibility"
            scenarios={[...situationshipScenarios, ...compatibilityScenarios]}
            onSelectScenario={onSelectScenario}
          />

          {/* Mystical Guide Personas Strip */}
          <section className="space-y-3 px-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#D4AF37]/85 uppercase">
                Choose Your Voice
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-[17px] font-semibold tracking-wide text-zinc-100">
                The Midnight Guides
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {CHARACTERS.map((char) => {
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
                      <div className="flex items-center gap-2">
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
        /* Filtered Category Showcase Grid */
        <section className="space-y-4 px-4 pt-5">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#D4AF37]/85 uppercase">
                Curated Collection
              </p>
              <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold text-white">
                {selectedCategory}
              </h2>
            </div>
            <span className="text-xs text-zinc-400">
              {filteredScenarios.length} readings
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {filteredScenarios.map((scenario, idx) => {
              const character = getCharacterById(scenario.character_id)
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
                      className="h-full w-full group-hover:scale-105 transition-transform duration-500"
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
                        {scenario.mood_tag}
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
                      <h3 className="mt-0.5 font-[var(--font-serif)] text-[17px] leading-[1.15] font-semibold text-white">
                        {scenario.title}
                      </h3>
                      <p className="mt-1 text-[10px] text-zinc-400">
                        {scenario.readers_display} readers today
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
