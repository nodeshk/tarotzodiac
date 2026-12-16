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
  Fire: '#E11D48',
  Water: '#8B5CF6',
  Air: '#94A3B8',
  Earth: '#D4AF37',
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
    <div className="space-y-4 px-4 pt-5 pb-28">
      {/* Header */}
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
          {copy.wiki.eyebrow}
        </p>
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-white">
          {copy.wiki.title}
        </h1>
        <p className="text-xs leading-relaxed text-zinc-400">{copy.wiki.subtitle}</p>
      </header>

      {/* Segmented Sub-Tabs: 78 Tarot Arcana vs 12 Zodiac Signs */}
      <div
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#141418] p-1"
        role="tablist"
        aria-label="Wiki section tabs"
      >
        <button
          id="wiki-subtab-tarot"
          type="button"
          role="tab"
          aria-selected={subTab === 'tarot'}
          onClick={() => setSubTab('tarot')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
            subTab === 'tarot'
              ? 'bg-gradient-to-r from-[#8B5CF6]/30 to-[#E11D48]/25 text-white ring-1 ring-[#8B5CF6]/55'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span>{copy.wiki.tarotTab}</span>
        </button>

        <button
          id="wiki-subtab-zodiac"
          type="button"
          role="tab"
          aria-selected={subTab === 'zodiac'}
          onClick={() => setSubTab('zodiac')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
            subTab === 'zodiac'
              ? 'bg-gradient-to-r from-[#8B5CF6]/30 to-[#E11D48]/25 text-white ring-1 ring-[#8B5CF6]/55'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Stars className="h-3.5 w-3.5 text-[#C4B5FD]" />
          <span>{copy.wiki.zodiacTab}</span>
        </button>
      </div>

      {subTab === 'tarot' ? (
        <div className="space-y-3.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="wiki-tarot-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.wiki.searchPlaceholder}
              className="w-full rounded-2xl border border-white/10 bg-[#141418] py-2.5 pr-9 pl-10 text-xs text-white placeholder:text-zinc-500 focus:border-[#8B5CF6]/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Suit Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {SUIT_FILTERS.map((suit) => {
              const active = suitFilter === suit
              const label = suit === 'All' ? copy.wiki.allSuits : copy.suits[suit]
              return (
                <button
                  key={suit}
                  id={`wiki-suit-${suit.toLowerCase().replace(/\s+/g, '-')}`}
                  type="button"
                  onClick={() => setSuitFilter(suit)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'border-[#D4AF37]/60 bg-[#D4AF37]/18 text-[#FDE68A]'
                      : 'border-white/10 bg-[#141418] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {label}
                </button>
              )
            })}
            <span className="ml-auto shrink-0 pl-2 text-[10px] font-medium text-zinc-500">
              {copy.wiki.cardsCount(filteredCards.length)}
            </span>
          </div>

          {/* Card List */}
          {filteredCards.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/12 bg-[#141418]/70 px-5 py-10 text-center text-xs text-zinc-400">
              {copy.wiki.emptySearch}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredCards.map((rawCard) => {
                const card = resolveTarotCard(rawCard, locale)
                const elColor = ELEMENT_COLOR[rawCard.element]
                return (
                  <button
                    key={rawCard.id}
                    id={`wiki-card-${rawCard.id}`}
                    type="button"
                    onClick={() => openTarotCard(rawCard.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-[#141418] p-3 text-left transition-all hover:border-white/20 active:scale-[0.99]"
                  >
                    <div
                      className="flex h-12 w-10 shrink-0 flex-col items-center justify-center rounded-xl border bg-[#09090B]"
                      style={{ borderColor: `${elColor}55` }}
                    >
                      <span className="font-[var(--font-display)] text-[11px] font-bold text-[#D4AF37]">
                        {rawCard.roman}
                      </span>
                      <span
                        className="mt-0.5 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: elColor }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="truncate font-[var(--font-serif)] text-[17px] font-semibold text-white">
                          {card.name}
                        </h2>
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase"
                          style={{
                            backgroundColor: `${elColor}1F`,
                            color: elColor,
                          }}
                        >
                          {copy.elements[rawCard.element]}
                        </span>
                      </div>

                      <p className="mt-0.5 truncate text-[11px] font-medium text-[#C4B5FD]">
                        {card.archetype}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400">
                        <span className="rounded bg-white/6 px-1.5 py-0.5 text-[#FDE68A]/90">
                          {card.astrology}
                        </span>
                        <span>• {copy.suits[rawCard.suit]}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        /* 12 Zodiac Signs Grid */
        <div className="grid grid-cols-2 gap-3">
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
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all hover:border-white/25 active:scale-[0.98] ${
                  isUserSign
                    ? 'border-[#8B5CF6]/55 bg-[#141418] shadow-[0_0_22px_-8px_rgba(139,92,246,0.55)]'
                    : 'border-white/10 bg-[#141418]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-2xl leading-none text-white">
                      {rawSign.symbol}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase"
                      style={{
                        backgroundColor: `${elColor}22`,
                        color: elColor,
                      }}
                    >
                      {copy.elements[rawSign.element]}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-[var(--font-display)] text-sm font-bold text-white">
                    {sign.name}
                  </h2>
                  <p className="text-[10px] text-zinc-400">{sign.dates}</p>
                  <p className="mt-1.5 line-clamp-1 text-[11px] font-semibold text-[#C4B5FD]">
                    {sign.archetype}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2 text-[10px] text-zinc-400">
                  <span>{sign.ruling_planet}</span>
                  <span>{copy.modalities[rawSign.modality]}</span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* TAROT CARD WIKI DETAIL SHEET */}
      <AnimatePresence>
        {activeRawCard && activeCard && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label={activeCard.name}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCardId(null)}
              className="absolute inset-0 bg-black/78 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 flex max-h-[90dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border-x border-t border-white/12 bg-[#141418] shadow-[0_-18px_60px_rgba(0,0,0,0.92)]"
            >
              <div className="flex items-center justify-between px-5 pt-3 pb-2">
                <div className="w-8" />
                <div className="h-1 w-10 rounded-full bg-white/20" />
                <button
                  id="close-wiki-card-sheet"
                  type="button"
                  onClick={() => setSelectedCardId(null)}
                  aria-label="Close card detail"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-8">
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
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#09090B] px-3.5 py-1.5 text-[11px] font-semibold text-zinc-200 hover:border-[#8B5CF6]/55"
                  >
                    <RefreshCw className="h-3 w-3 text-[#C4B5FD]" />
                    <span>
                      {previewReversed
                        ? copy.wiki.reversedBtn
                        : copy.wiki.uprightBtn}
                    </span>
                  </button>

                  <h2 className="mt-3 font-[var(--font-serif)] text-2xl font-bold text-white">
                    {activeCard.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#C4B5FD]">
                    {activeCard.archetype}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    {activeCard.keywords.join(' · ')}
                  </p>
                </div>

                {/* Astrology & Zodiac Affinity Pills */}
                <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#09090B]/75 p-3.5 space-y-2.5">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#D4AF37] uppercase">
                      {copy.wiki.astrologyLabel}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {activeCard.astrology} · {copy.suits[activeRawCard.suit]} ·{' '}
                      {copy.elements[activeRawCard.element]}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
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
                            className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/45 bg-[#8B5CF6]/15 px-3 py-1 text-[11px] font-semibold text-[#EDE9FE] hover:bg-[#8B5CF6]/28"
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
                <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#C4B5FD] uppercase">
                    <Eye className="h-3.5 w-3.5" />
                    {copy.wiki.symbolismLabel}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                    {activeCard.symbolism}
                  </p>
                </div>

                {/* Upright & Reversed Love Meanings */}
                <div className="space-y-2.5">
                  <div
                    className={`rounded-2xl border p-3.5 ${
                      !previewReversed
                        ? 'border-[#8B5CF6]/55 bg-[#8B5CF6]/12'
                        : 'border-white/10 bg-[#09090B]/65'
                    }`}
                  >
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#DDD6FE] uppercase">
                      {copy.wiki.uprightLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                      {activeCard.upright_love}
                    </p>
                  </div>

                  <div
                    className={`rounded-2xl border p-3.5 ${
                      previewReversed
                        ? 'border-[#E11D48]/55 bg-[#E11D48]/12'
                        : 'border-white/10 bg-[#09090B]/65'
                    }`}
                  >
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                      {copy.wiki.reversedLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                      {activeCard.reversed_love}
                    </p>
                  </div>
                </div>

                {/* Oracle Advice & Timing */}
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#FDE68A] uppercase">
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                      {copy.wiki.adviceLabel}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                      {activeCard.advice}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                      <Clock className="h-3.5 w-3.5" />
                      {copy.wiki.timingLabel}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                      {activeCard.timing}
                    </p>
                  </div>
                </div>

                {/* Guide Story Whisper */}
                <div className="rounded-2xl border border-white/8 bg-[#09090B]/55 p-3.5">
                  <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
                    {copy.wiki.dialogueLabel}
                  </p>
                  <p className="mt-1.5 font-[var(--font-serif)] text-[17px] leading-snug italic text-zinc-100">
                    “{activeCard.story_dialogue}”
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ZODIAC SIGN DOSSIER SHEET */}
      <AnimatePresence>
        {activeRawSign && activeSign && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label={activeSign.name}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSignId(null)}
              className="absolute inset-0 bg-black/78 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 flex max-h-[90dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border-x border-t border-white/12 bg-[#141418] shadow-[0_-18px_60px_rgba(0,0,0,0.92)]"
            >
              <div className="flex items-center justify-between px-5 pt-3 pb-2">
                <div className="w-8" />
                <div className="h-1 w-10 rounded-full bg-white/20" />
                <button
                  id="close-wiki-sign-sheet"
                  type="button"
                  onClick={() => setSelectedSignId(null)}
                  aria-label="Close sign dossier"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-5 pb-8">
                {/* Sign Header */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#09090B]/75 p-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#8B5CF6]/45 bg-[#8B5CF6]/15 text-3xl text-white">
                    {activeRawSign.symbol}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-[var(--font-display)] text-xl font-bold text-white">
                        {activeSign.name}
                      </h2>
                      <span className="text-[11px] font-medium text-[#D4AF37]">
                        {activeSign.dates}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#C4B5FD]">
                      {activeSign.archetype}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {copy.elements[activeRawSign.element]} ·{' '}
                      {copy.modalities[activeRawSign.modality]} ·{' '}
                      {copy.wiki.rulingPlanetLabel}: {activeSign.ruling_planet} ·{' '}
                      {activeSign.polarity}
                    </p>
                  </div>
                </div>

                {/* House & Canonical Tarot Ruler */}
                <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#09090B]/75 p-3.5 space-y-2.5">
                  <div>
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#D4AF37] uppercase">
                      <Compass className="h-3.5 w-3.5" />
                      {copy.wiki.houseLabel} #{activeRawSign.house_number}
                    </p>
                    <p className="mt-1 text-xs font-medium text-zinc-200">
                      {activeSign.house}
                    </p>
                  </div>

                  {activeSignRulerCard && (
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
                        {copy.wiki.tarotRulerLabel}
                      </p>
                      <button
                        id={`wiki-sign-ruler-${activeSignRulerCard.id}`}
                        type="button"
                        onClick={() => openTarotCard(activeSignRulerCard.id)}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3 py-1.5 text-xs font-bold text-[#FDE68A] hover:bg-[#D4AF37]/25"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {resolveTarotCard(activeSignRulerCard, locale).name}
                        </span>
                      </button>
                    </div>
                  )}

                  {activeSignDecanCards.length > 1 && (
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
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
                                className="rounded-lg border border-white/10 bg-[#141418] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#8B5CF6]/50 hover:text-white"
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
                <div className="space-y-2.5">
                  <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#C4B5FD] uppercase">
                      <Heart className="h-3.5 w-3.5 text-[#FB7185]" />
                      {copy.wiki.attachmentLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                      {activeSign.attachment_tendency}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#FDE68A] uppercase">
                      {copy.wiki.loveLanguageLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                      {activeSign.love_language}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
                      {copy.wiki.magneticTraitLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                      {activeSign.magnetic_trait}
                    </p>
                  </div>
                </div>

                {/* Blindspot & Shadow */}
                <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-3.5 space-y-2">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#DDD6FE] uppercase">
                      {copy.wiki.blindspotLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-100">
                      {activeSign.emotional_blindspot}
                    </p>
                  </div>
                  <div className="border-t border-white/10 pt-2">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
                      {copy.wiki.loveShadowLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                      {activeSign.love_shadow}
                    </p>
                  </div>
                </div>

                {/* Red Flag vs Green Flag */}
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="rounded-2xl border border-[#E11D48]/35 bg-[#E11D48]/10 p-3.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {copy.wiki.redFlagLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-100">
                      {activeSign.red_flag_trigger}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {copy.wiki.greenFlagLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-100">
                      {activeSign.green_flag_key}
                    </p>
                  </div>
                </div>

                {/* Best & Karmic Matches */}
                <div className="rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5 space-y-2.5">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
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
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/22"
                          >
                            <span>{m.symbol}</span>
                            <span>{locM.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase">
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
                            className="inline-flex items-center gap-1 rounded-full border border-[#E11D48]/35 bg-[#E11D48]/12 px-2.5 py-1 text-[11px] font-semibold text-[#FDA4AF] hover:bg-[#E11D48]/22"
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
