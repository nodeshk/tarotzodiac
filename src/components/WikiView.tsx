import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  BookOpen,
  Clock,
  Compass,
  Eye,
  Heart,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Stars,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  TAROT_DECK,
  ZODIAC_SIGNS,
  getTarotCardById,
  getTarotCardsForZodiac,
  getZodiacById,
  resolveTarotCard,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { ElementType, Locale, TarotSuit, ZodiacSign } from '../types'
import { TarotCardVisual } from './TarotCardVisual'
import { ElementIcon, ZodiacIcon } from './ZodiacIcon'
import { AnimatedNumber } from './anim/AnimatedNumber'
import { SPRING } from '../utils/motion'

interface WikiViewProps {
  locale: Locale
  userSign: ZodiacSign
}

type WikiSubTab = 'tarot' | 'zodiac'
type SuitFilter = 'All' | TarotSuit

const SUIT_FILTERS: SuitFilter[] = [
  'All',
  'Major Arcana',
  'Wands',
  'Cups',
  'Swords',
  'Pentacles',
]

const ELEMENT_COLOR: Record<ElementType, string> = {
  Fire: '#F0445E',
  Water: '#5EB7C9',
  Air: '#CBD5E1',
  Earth: '#E2BE74',
}

export function WikiView({ locale, userSign }: WikiViewProps) {
  const copy = UI_COPY[locale]

  const [subTab, setSubTab] = useState<WikiSubTab>('tarot')
  const [suitFilter, setSuitFilter] = useState<SuitFilter>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [selectedSignId, setSelectedSignId] = useState<string | null>(null)
  const [previewReversed, setPreviewReversed] = useState(false)

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return TAROT_DECK.filter((rawCard) => {
      if (suitFilter !== 'All' && rawCard.suit !== suitFilter) return false
      if (!q) return true
      const loc = resolveTarotCard(rawCard, locale)
      const haystack = [
        rawCard.name,
        loc.name,
        rawCard.astrology,
        loc.astrology,
        rawCard.archetype,
        loc.archetype,
        ...rawCard.keywords,
        ...loc.keywords,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [suitFilter, searchQuery, locale])

  const openTarotCard = (cardId: string) => {
    setSelectedSignId(null)
    setSubTab('tarot')
    setPreviewReversed(false)
    setSelectedCardId(cardId)
  }

  const openZodiacSign = (signId: string) => {
    setSelectedCardId(null)
    setSubTab('zodiac')
    setSelectedSignId(signId)
  }

  const activeRawCard = selectedCardId ? getTarotCardById(selectedCardId) : undefined
  const activeCard = activeRawCard ? resolveTarotCard(activeRawCard, locale) : undefined

  const activeRawSign = selectedSignId ? getZodiacById(selectedSignId) : undefined
  const activeSign = activeRawSign ? resolveZodiac(activeRawSign, locale) : undefined

  const activeSignRulerCard = activeRawSign
    ? getTarotCardById(activeRawSign.tarot_card_id)
    : undefined
  const activeSignDecanCards = activeRawSign
    ? getTarotCardsForZodiac(activeRawSign.id)
    : []

  return (
    <div className="space-y-6 px-4 pt-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-8 md:pb-16">
      {/* Header */}
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
          {copy.wiki.eyebrow}
        </p>
        <h1 className="font-[var(--font-display)] text-[clamp(1.5rem,6vw,1.875rem)] leading-tight font-bold break-words text-[#F7F2E8]">
          {copy.wiki.title}
        </h1>
        <p className="max-w-[680px] text-[13px] leading-relaxed break-words text-[#B8B0A4] md:text-sm">
          {copy.wiki.subtitle}
        </p>
      </header>

      {/* Segmented Sub-Tabs: 78 Tarot Arcana vs 12 Zodiac Signs */}
      <div
        className="grid max-w-[440px] grid-cols-2 gap-1.5 rounded-2xl border border-[#F7F2E8]/10 bg-[#121016] p-1"
        role="tablist"
        aria-label="Wiki section tabs"
      >
        <button
          id="wiki-subtab-tarot"
          type="button"
          role="tab"
          aria-selected={subTab === 'tarot'}
          onClick={() => setSubTab('tarot')}
          className={`relative flex items-center justify-center gap-1.5 min-h-[48px] touch-manipulation rounded-xl px-2 py-2.5 text-xs leading-snug font-bold break-words transition-colors ${
            subTab === 'tarot'
              ? 'text-[#08070B]'
              : 'text-[#B8B0A4] hover:text-[#F7F2E8]'
          }`}
        >
          {subTab === 'tarot' && (
            <motion.span layoutId="wiki-subtab-pill" transition={SPRING.pill} className="absolute inset-0 rounded-xl bg-[#F7F2E8]" />
          )}
          <BookOpen
            className={`relative z-10 h-3.5 w-3.5 ${
              subTab === 'tarot' ? 'text-[#B4822C]' : 'text-[#E2BE74]'
            }`}
          />
          <span className="relative z-10">{copy.wiki.tarotTab}</span>
        </button>

        <button
          id="wiki-subtab-zodiac"
          type="button"
          role="tab"
          aria-selected={subTab === 'zodiac'}
          onClick={() => setSubTab('zodiac')}
          className={`relative flex items-center justify-center gap-1.5 min-h-[48px] touch-manipulation rounded-xl px-2 py-2.5 text-xs leading-snug font-bold break-words transition-colors ${
            subTab === 'zodiac'
              ? 'text-[#08070B]'
              : 'text-[#B8B0A4] hover:text-[#F7F2E8]'
          }`}
        >
          {subTab === 'zodiac' && (
            <motion.span layoutId="wiki-subtab-pill" transition={SPRING.pill} className="absolute inset-0 rounded-xl bg-[#F7F2E8]" />
          )}
          <Stars
            className={`relative z-10 h-3.5 w-3.5 ${
              subTab === 'zodiac' ? 'text-[#B4822C]' : 'text-[#E2BE74]'
            }`}
          />
          <span className="relative z-10">{copy.wiki.zodiacTab}</span>
        </button>
      </div>

      {subTab === 'tarot' ? (
        <div className="space-y-5">
          {/* Sticky search + suit rail (layout v2) */}
          <div className="sticky top-2 z-20 -mx-1 space-y-2.5 rounded-3xl border border-[#F7F2E8]/[0.07] bg-[#0A1128]/88 px-3 py-3 shadow-[0_14px_36px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl md:top-3">
          {/* Search Input */}
          <div className="relative max-w-[520px]">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C756C]" />
            <input
              id="wiki-tarot-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.wiki.searchPlaceholder}
              className="min-h-[48px] w-full rounded-2xl border border-[#F7F2E8]/10 bg-[#121016] py-2.5 pr-12 pl-10 text-base text-[#F7F2E8] placeholder:text-[#7C756C] focus:border-[#E2BE74]/60 focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full text-[#B8B0A4] hover:text-[#F7F2E8]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Suit Filter Pills */}
          <div className="flex items-center gap-2">
          <div className="no-scrollbar flex min-w-0 flex-1 snap-x snap-mandatory items-center gap-2 overflow-x-auto overscroll-x-contain pr-6 pb-1 [mask-image:linear-gradient(to_right,black_88%,transparent)]">
            {SUIT_FILTERS.map((suit) => {
              const active = suitFilter === suit
              const label = suit === 'All' ? copy.wiki.allSuits : copy.suits[suit]
              return (
                <button
                  key={suit}
                  id={`wiki-suit-${suit.toLowerCase().replace(/\s+/g, '-')}`}
                  type="button"
                  onClick={() => setSuitFilter(suit)}
                  aria-pressed={active}
                  className={`min-h-[44px] shrink-0 snap-start touch-manipulation rounded-full border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'border-[#E2BE74]/65 bg-[#E2BE74]/16 text-[#F3DCA6]'
                      : 'border-[#F7F2E8]/10 bg-[#121016] text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <span className="shrink-0 text-[10px] font-medium whitespace-nowrap text-[#7C756C]">
            <AnimatedNumber value={filteredCards.length} format={copy.wiki.cardsCount} />
          </span>
          </div>
          </div>

          {/* Collector's Card Gallery Grid */}
          {filteredCards.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#F7F2E8]/12 bg-[#121016]/70 px-5 py-10 text-center text-sm leading-relaxed break-words text-[#B8B0A4]">
              <p>{copy.wiki.emptySearch}</p>
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setSuitFilter('All') }}
                className="min-h-[44px] touch-manipulation rounded-full border border-[#E2BE74]/45 bg-[#E2BE74]/12 px-5 py-2.5 text-xs font-bold text-[#F3DCA6]"
              >
                {copy.wiki.allSuits}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
              {filteredCards.map((rawCard) => {
                const card = resolveTarotCard(rawCard, locale)
                const elColor = ELEMENT_COLOR[rawCard.element]
                return (
                  <button
                    key={rawCard.id}
                    id={`wiki-card-${rawCard.id}`}
                    type="button"
                    onClick={() => openTarotCard(rawCard.id)}
                    className="group relative flex min-w-0 touch-manipulation flex-col overflow-hidden rounded-3xl border border-[#F7F2E8]/[0.09] bg-[#121016] p-3 text-left transition-all hover:-translate-y-0.5 hover:border-[#E2BE74]/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-3.5"
                  >
                    {/* v3 deck art thumb (lazy, aspect-reserved: no CLS) */}
                    <TarotCardVisual card={rawCard} isFlipped staticThumb locale={locale} />
                    <div className="flex min-w-0 flex-1 flex-col px-0.5 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1 text-[9px] font-semibold tracking-wider break-words text-[#B8B0A4] uppercase">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: elColor }} />
                          {copy.suits[rawCard.suit]}
                        </span>
                        <span className="text-[9px] font-semibold tracking-wider break-words uppercase" style={{ color: elColor }}>
                          {copy.elements[rawCard.element]}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-[var(--font-serif)] text-[17px] leading-snug font-bold break-words text-[#F7F2E8]">
                        {card.name}
                      </h2>
                      <p className="mt-0.5 mb-3 line-clamp-2 text-[11px] leading-relaxed font-medium break-words text-[#F3DCA6]">
                        {card.archetype}
                      </p>
                      <p className="mt-auto line-clamp-2 border-t border-[#F7F2E8]/[0.06] pt-2 text-[10px] leading-relaxed break-words text-[#7C756C]">
                        <span className="mt-1 block">{card.astrology}</span>
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        /* 12 Zodiac Signs Celestial Medallion Grid */
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {ZODIAC_SIGNS.map((rawSign) => {
            const sign = resolveZodiac(rawSign, locale)
            const elColor = ELEMENT_COLOR[rawSign.element]
            const isUserSign = rawSign.id === userSign.id

            return (
              <button
                key={rawSign.id}
                id={`wiki-sign-${rawSign.id}`}
                type="button"
                onClick={() => openZodiacSign(rawSign.id)}
                className={`relative flex min-h-[176px] min-w-0 touch-manipulation flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left transition-all hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:border-[#E2BE74]/40 ${
                  isUserSign
                    ? 'border-[#E2BE74]/60 bg-[#17131D] shadow-[0_0_24px_-8px_rgba(226,190,116,0.45)]'
                    : 'border-[#F7F2E8]/[0.09] bg-[#121016]'
                }`}
              >
                {/* Background Zodiac Glyph Watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -bottom-3 text-[72px] leading-none text-[#F7F2E8] opacity-[0.05] select-none"
                >
                  {rawSign.symbol}
                </span>

                <div className="relative z-10">
                  <div className="flex items-start justify-between">
                    <ZodiacIcon signId={rawSign.id} fallbackSymbol={rawSign.symbol} className="h-11 w-11" />
                    <span
                      className="rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase"
                      style={{
                        backgroundColor: `${elColor}1D`,
                        color: elColor,
                      }}
                    >
                      <ElementIcon element={rawSign.element} className="mr-1 inline-block h-3.5 w-3.5 align-[-3px]" />
                      {copy.elements[rawSign.element]}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-[var(--font-display)] text-sm font-bold text-[#F7F2E8]">
                    {sign.name}
                  </h2>
                  <p className="text-[10px] text-[#B8B0A4]">{sign.dates}</p>
                  <p className="mt-1.5 line-clamp-1 text-[11px] font-semibold text-[#E2BE74]">
                    {sign.archetype}
                  </p>
                </div>

                <div className="relative z-10 mt-3 flex items-center justify-between border-t border-[#F7F2E8]/[0.08] pt-2 text-[10px] text-[#7C756C]">
                  <span>{sign.ruling_planet}</span>
                  <span>{copy.modalities[rawSign.modality]}</span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* TAROT CARD WIKI DETAIL SHEET (Editorial hairline dossier) */}
      <AnimatePresence>
        {activeRawCard && activeCard && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activeCard.name}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCardId(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING.sheet}
              className="relative z-10 flex max-h-[92dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border-x border-t border-[#F7F2E8]/12 bg-[#121016] shadow-[0_-18px_60px_rgba(0,0,0,0.92)] md:max-w-[560px] md:rounded-[28px] md:border"
            >
              <div className="flex items-center justify-between px-5 pt-3 pb-2">
                <div className="w-11 shrink-0" />
                <div className="h-1 w-10 rounded-full bg-[#F7F2E8]/20 md:hidden" />
                <button
                  id="close-wiki-card-sheet"
                  type="button"
                  onClick={() => setSelectedCardId(null)}
                  aria-label="Close card detail"
                  className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-[#F7F2E8]/[0.07] text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
                {/* Visual Card + Orientation Toggle */}
                <div className="flex flex-col items-center pt-1 text-center">
                  <TarotCardVisual
                    card={activeRawCard}
                    isFlipped={true}
                    reversed={previewReversed}
                    size="md"
                    locale={locale}
                    onClick={() => setPreviewReversed((r) => !r)}
                    className="cursor-pointer"
                  />

                  <button
                    id="wiki-toggle-reversed"
                    type="button"
                    onClick={() => setPreviewReversed((r) => !r)}
                    className="mt-3 inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border border-[#E2BE74]/35 bg-[#08070B] px-4 py-2 text-xs font-semibold break-words text-[#F7F2E8] transition-colors hover:border-[#E2BE74]/65"
                  >
                    <RefreshCw className="h-3 w-3 text-[#E2BE74]" />
                    <span>
                      {previewReversed
                        ? copy.wiki.reversedBtn
                        : copy.wiki.uprightBtn}
                    </span>
                  </button>

                  <h2 className="mt-3 font-[var(--font-serif)] text-2xl font-bold text-[#F7F2E8]">
                    {activeCard.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#F3DCA6]">
                    {activeCard.archetype}
                  </p>
                  <p className="mt-1 text-[11px] text-[#7C756C]">
                    {activeCard.keywords.join(' · ')}
                  </p>
                </div>

                {/* Hairline-Divided Editorial Card Lore Sections */}
                <div className="divide-y divide-[#F7F2E8]/[0.08] border-t border-[#F7F2E8]/[0.08]">
                  {/* Astrology & Zodiac Affinity Pills */}
                  <div className="space-y-2.5 py-4">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#E2BE74] uppercase">
                        {copy.wiki.astrologyLabel}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#F7F2E8]">
                        {activeCard.astrology} · {copy.suits[activeRawCard.suit]} ·{' '}
                        {copy.elements[activeRawCard.element]}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C756C] uppercase">
                        {copy.wiki.zodiacAffinityLabel}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {activeRawCard.zodiac_affinity.map((signId) => {
                          const rawZ = getZodiacById(signId)
                          if (!rawZ) return null
                          const z = resolveZodiac(rawZ, locale)
                          return (
                            <button
                              key={signId}
                              id={`wiki-affinity-sign-${signId}`}
                              type="button"
                              onClick={() => openZodiacSign(signId)}
                              className="inline-flex min-h-[44px] touch-manipulation items-center gap-1 rounded-full border border-[#E2BE74]/40 bg-[#E2BE74]/12 px-3.5 py-2 text-[11px] font-semibold text-[#F3DCA6] transition-colors hover:bg-[#E2BE74]/24"
                            >
                              <span>{rawZ.symbol}</span>
                              <span>{z.name}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Iconography & Symbolism */}
                  <div className="py-4">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#B8B0A4] uppercase">
                      <Eye className="h-3.5 w-3.5 text-[#E2BE74]" />
                      {copy.wiki.symbolismLabel}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                      {activeCard.symbolism}
                    </p>
                  </div>

                  {/* Upright & Reversed Love Meanings */}
                  <div className="space-y-3 py-4">
                    <div
                      className={`border-l-2 pl-3 ${
                        !previewReversed
                          ? 'border-[#E2BE74]'
                          : 'border-[#F7F2E8]/15 opacity-75'
                      }`}
                    >
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#F3DCA6] uppercase">
                        {copy.wiki.uprightLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeCard.upright_love}
                      </p>
                    </div>

                    <div
                      className={`border-l-2 pl-3 ${
                        previewReversed
                          ? 'border-[#F43F5E]'
                          : 'border-[#F7F2E8]/15 opacity-75'
                      }`}
                    >
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                        {copy.wiki.reversedLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeCard.reversed_love}
                      </p>
                    </div>
                  </div>

                  {/* Oracle Advice & Timing */}
                  <div className="space-y-3 py-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#F3DCA6] uppercase">
                        <Sparkles className="h-3.5 w-3.5 text-[#E2BE74]" />
                        {copy.wiki.adviceLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeCard.advice}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#5EB7C9] uppercase">
                        <Clock className="h-3.5 w-3.5" />
                        {copy.wiki.timingLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeCard.timing}
                      </p>
                    </div>
                  </div>

                  {/* Guide Story Whisper */}
                  <div className="pt-4">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C756C] uppercase">
                      {copy.wiki.dialogueLabel}
                    </p>
                    <p className="mt-1.5 font-[var(--font-serif)] text-[17px] leading-snug italic text-[#F7F2E8]">
                      “{activeCard.story_dialogue}”
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ZODIAC SIGN DOSSIER SHEET (Editorial hairline dossier) */}
      <AnimatePresence>
        {activeRawSign && activeSign && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activeSign.name}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSignId(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING.sheet}
              className="relative z-10 flex max-h-[92dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border-x border-t border-[#F7F2E8]/12 bg-[#121016] shadow-[0_-18px_60px_rgba(0,0,0,0.92)] md:max-w-[560px] md:rounded-[28px] md:border"
            >
              <div className="flex items-center justify-between px-5 pt-3 pb-2">
                <div className="w-11 shrink-0" />
                <div className="h-1 w-10 rounded-full bg-[#F7F2E8]/20 md:hidden" />
                <button
                  id="close-wiki-sign-sheet"
                  type="button"
                  onClick={() => setSelectedSignId(null)}
                  aria-label="Close sign dossier"
                  className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-[#F7F2E8]/[0.07] text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
                {/* Sign Header */}
                <div className="flex items-center gap-3.5 pb-1">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E2BE74]/40 bg-[#E2BE74]/12 text-3xl text-[#F7F2E8]">
                    {activeRawSign.symbol}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-[var(--font-display)] text-xl font-bold text-[#F7F2E8]">
                        {activeSign.name}
                      </h2>
                      <span className="text-[11px] font-medium text-[#E2BE74]">
                        {activeSign.dates}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#F3DCA6]">
                      {activeSign.archetype}
                    </p>
                    <p className="mt-1 text-[11px] text-[#B8B0A4]">
                      {copy.elements[activeRawSign.element]} ·{' '}
                      {copy.modalities[activeRawSign.modality]} ·{' '}
                      {copy.wiki.rulingPlanetLabel}: {activeSign.ruling_planet} ·{' '}
                      {activeSign.polarity}
                    </p>
                  </div>
                </div>

                {/* Hairline-Divided Zodiac Dossier Sections */}
                <div className="divide-y divide-[#F7F2E8]/[0.08] border-t border-[#F7F2E8]/[0.08]">
                  {/* House & Canonical Tarot Ruler */}
                  <div className="space-y-3 py-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#E2BE74] uppercase">
                        <Compass className="h-3.5 w-3.5" />
                        {copy.wiki.houseLabel} #{activeRawSign.house_number}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#F7F2E8]/90">
                        {activeSign.house}
                      </p>
                    </div>

                    {activeSignRulerCard && (
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C756C] uppercase">
                          {copy.wiki.tarotRulerLabel}
                        </p>
                        <button
                          id={`wiki-sign-ruler-${activeSignRulerCard.id}`}
                          type="button"
                          onClick={() => openTarotCard(activeSignRulerCard.id)}
                          className="mt-1.5 inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border border-[#E2BE74]/45 bg-[#E2BE74]/14 px-4 py-2 text-xs font-bold text-[#F3DCA6] transition-colors hover:bg-[#E2BE74]/24"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#E2BE74]" />
                          <span>
                            {resolveTarotCard(activeSignRulerCard, locale).name}
                          </span>
                        </button>
                      </div>
                    )}

                    {activeSignDecanCards.length > 1 && (
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C756C] uppercase">
                          {copy.wiki.decanCardsLabel}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {activeSignDecanCards
                            .filter((c) => c.id !== activeRawSign.tarot_card_id)
                            .map((c) => {
                              const locC = resolveTarotCard(c, locale)
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => openTarotCard(c.id)}
                                  className="min-h-[44px] touch-manipulation rounded-xl border border-[#F7F2E8]/10 bg-[#08070B]/70 px-3.5 py-2 text-[11px] font-medium text-[#F7F2E8] transition-colors hover:border-[#E2BE74]/45"
                                >
                                  {locC.name}
                                </button>
                              )
                            })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Attachment, Love Language & Magnetism */}
                  <div className="space-y-3 py-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                        <Heart className="h-3.5 w-3.5 text-[#F43F5E]" />
                        {copy.wiki.attachmentLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeSign.attachment_tendency}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#F3DCA6] uppercase">
                        {copy.wiki.loveLanguageLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeSign.love_language}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#B8B0A4] uppercase">
                        {copy.wiki.magneticTraitLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                        {activeSign.magnetic_trait}
                      </p>
                    </div>
                  </div>

                  {/* Blindspot & Shadow */}
                  <div className="space-y-3 py-4">
                    <div className="border-l-2 border-[#E2BE74]/60 pl-3">
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#F3DCA6] uppercase">
                        {copy.wiki.blindspotLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]">
                        {activeSign.emotional_blindspot}
                      </p>
                    </div>
                    <div className="border-l-2 border-[#F7F2E8]/20 pl-3">
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#B8B0A4] uppercase">
                        {copy.wiki.loveShadowLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#B8B0A4]">
                        {activeSign.love_shadow}
                      </p>
                    </div>
                  </div>

                  {/* Red Flag vs Green Flag */}
                  <div className="space-y-3 py-4">
                    <div className="border-l-2 border-[#F43F5E] pl-3">
                      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {copy.wiki.redFlagLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]">
                        {activeSign.red_flag_trigger}
                      </p>
                    </div>

                    <div className="border-l-2 border-emerald-400 pl-3">
                      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {copy.wiki.greenFlagLabel}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]">
                        {activeSign.green_flag_key}
                      </p>
                    </div>
                  </div>

                  {/* Best & Karmic Matches */}
                  <div className="space-y-3 pt-4">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C756C] uppercase">
                        {copy.wiki.bestMatchesLabel}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {activeRawSign.best_matches.map((matchId) => {
                          const m = getZodiacById(matchId)
                          if (!m) return null
                          const locM = resolveZodiac(m, locale)
                          return (
                            <button
                              key={matchId}
                              type="button"
                              onClick={() => openZodiacSign(matchId)}
                              className="inline-flex min-h-[44px] touch-manipulation items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/22"
                            >
                              <span>{m.symbol}</span>
                              <span>{locM.name}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#7C756C] uppercase">
                        {copy.wiki.karmicMatchesLabel}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {activeRawSign.karmic_matches.map((matchId) => {
                          const m = getZodiacById(matchId)
                          if (!m) return null
                          const locM = resolveZodiac(m, locale)
                          return (
                            <button
                              key={matchId}
                              type="button"
                              onClick={() => openZodiacSign(matchId)}
                              className="inline-flex min-h-[44px] touch-manipulation items-center gap-1 rounded-full border border-[#F43F5E]/35 bg-[#F43F5E]/12 px-3.5 py-2 text-[11px] font-semibold text-[#FDA4AF] transition-colors hover:bg-[#F43F5E]/22"
                            >
                              <span>{m.symbol}</span>
                              <span>{locM.name}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
