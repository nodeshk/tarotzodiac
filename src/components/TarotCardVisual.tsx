import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { resolveTarotCard } from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { ElementType, Locale, TarotCard, TarotSuit } from '../types'
import {
  CARD_BACK_SRC,
  CARD_BACK_SRCSET,
  MINOR_BG_SRC,
  MINOR_BG_SRCSET,
  PIP_LAYOUTS,
  majorArtSrc,
  majorArtSrcSet,
  suitEmblemSrc,
  suitEmblemSrcSet,
} from '../utils/cardArt'
const CARD_SIZES = '(max-width: 640px) 150px, 200px'

interface TarotCardVisualProps {
  card?: TarotCard
  isFlipped: boolean
  reversed?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  onClick?: () => void
  highlightHex?: string
  locale?: Locale
  className?: string
  /** Eager-load art (above-the-fold hero card, e.g. Daily Draw). */
  priority?: boolean
  /** Fill parent width at the deck's 5:8 ratio instead of a fixed pixel
   *  box (hero fan / daily centre / story). Parent sets the width, so
   *  layout is reserved before art loads — still no CLS. */
  fluid?: boolean
  /** Static art-only thumbnail (Wiki grid): no flip motion, no DOM
   *  title/badges, one emblem for minors. Lazy by default. */
  staticThumb?: boolean
}

type CardSize = NonNullable<TarotCardVisualProps['size']>

/* Direction C navy/gold. Element accents stay as small badges/glows only;
   card art itself carries the C palette (navy #0D1021, gold #E8C476). */
const ELEMENT_PALETTE: Record<
  ElementType,
  { border: string; glow: string; text: string }
> = {
  Fire: { border: 'rgba(232,138,90,0.55)', glow: 'rgba(232,138,90,0.22)', text: '#E88A5A' },
  Water: { border: 'rgba(159,212,232,0.55)', glow: 'rgba(159,212,232,0.22)', text: '#9FD4E8' },
  Air: { border: 'rgba(185,194,216,0.52)', glow: 'rgba(185,194,216,0.18)', text: '#B9C2D8' },
  Earth: { border: 'rgba(232,196,118,0.58)', glow: 'rgba(232,196,118,0.22)', text: '#E8C476' },
}

/** Inline emblem kept only as the onError fallback if an art file 404s. */
function SuitEmblemSvg({ suit, color }: { suit: TarotSuit; color: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="50" r="39" fill="none" stroke="#E8C476" strokeWidth="1" strokeOpacity="0.6" strokeDasharray="2.5 3.5" />
      <polygon
        points="50,10 60,40 90,50 60,60 50,90 40,60 10,50 40,40"
        fill={color}
        fillOpacity="0.18"
        stroke="#E8C476"
        strokeWidth="1.25"
      />
      <path d="M58 34 A17 17 0 1 0 58 66 A13 13 0 1 1 58 34 Z" fill="#F6E2A8" fillOpacity="0.92" />
      <circle cx="50" cy="50" r="3" fill={color} />
      <title>{suit}</title>
    </svg>
  )
}

function CardBackArt({ priority = false }: { priority?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit] border border-[#E8C476]/42 bg-[#0D1021] shadow-2xl">
        <div className="h-1/2 w-1/2">
          <SuitEmblemSvg suit="Major Arcana" color="#E8C476" />
        </div>
      </div>
    )
  }
  return (
    <img
      src={CARD_BACK_SRC}
      srcSet={CARD_BACK_SRCSET}
      sizes={CARD_SIZES}
      alt=""
      aria-hidden="true"
      width={560}
      height={896}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className="h-full w-full rounded-[inherit] object-cover shadow-2xl"
    />
  )
}

/** Minor arcana: photoreal suit emblems composed in pip layouts (1-10)
 *  over the v3 navy-velvet minor background (screen blend drops the
 *  emblems' black ground); courts (11-14) get one large emblem in a medallion with
 *  rank ticks (Page 1 ... King 4). No baked text - titles stay DOM. */
function MinorArt({ card, size }: { card: TarotCard; size: CardSize }) {
  const [failed, setFailed] = useState(false)
  const src = suitEmblemSrc(card.suit)
  const palette = ELEMENT_PALETTE[card.element]
  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#0D1021]">
        <div className="h-1/2 w-1/2">
          <SuitEmblemSvg suit={card.suit} color={palette.text} />
        </div>
      </div>
    )
  }
  const isCourt = card.number >= 11
  const pips = PIP_LAYOUTS[card.number] ?? []
  const pipPct =
    card.number === 1 ? 52 : card.number >= 9 ? 24 : card.number >= 7 ? 27 : 31
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0D1021]">
      <img
        src={MINOR_BG_SRC} srcSet={MINOR_BG_SRCSET} sizes={CARD_SIZES}
        alt=""
        aria-hidden="true"
        width={560}
        height={896}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at 50% 46%, ${palette.glow}, transparent 72%)` }}
      />
      {isCourt ? (
        <div className="absolute inset-x-0 top-[16%] bottom-[24%] flex items-center justify-center">
          <div
            className="relative flex aspect-square items-center justify-center rounded-full border border-[#E8C476]/55"
            style={{ width: size === 'xs' ? '72%' : '64%' }}
          >
            <div className="absolute inset-[7%] rounded-full border border-[#F6E2A8]/35" />
            <img
              src={src} srcSet={suitEmblemSrcSet(card.suit)} sizes="160px"
              alt=""
              aria-hidden="true"
              width={320}
              height={320}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className="w-[86%] object-contain mix-blend-screen"
            />
            <span className="absolute -top-1 left-1/2 flex -translate-x-1/2 gap-[3px]" aria-hidden="true">
              {Array.from({ length: card.number - 10 }).map((_, i) => (
                <span key={i} className="h-[5px] w-[5px] rotate-45 bg-[#E8C476]" />
              ))}
            </span>
          </div>
        </div>
      ) : (
        <div className="absolute inset-x-[9%] top-[15%] bottom-[23%]">
          {pips.map(([x, y], i) => (
            <img
              key={i}
              src={src} srcSet={suitEmblemSrcSet(card.suit)} sizes="160px"
              alt=""
              aria-hidden="true"
              width={320}
              height={320}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className="absolute -translate-x-1/2 -translate-y-1/2 object-contain mix-blend-screen"
              style={{ left: `${x}%`, top: `${y}%`, width: `${pipPct}%` }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function MajorArt({
  card,
  reversed,
  priority,
}: {
  card: TarotCard
  reversed: boolean
  priority?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const src = majorArtSrc(card)
  const palette = ELEMENT_PALETTE[card.element]
  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#0D1021]">
        <div className="h-1/2 w-1/2">
          <SuitEmblemSvg suit={card.suit} color={palette.text} />
        </div>
      </div>
    )
  }
  return (
    <img
      src={src}
      srcSet={majorArtSrcSet(card)}
      sizes={CARD_SIZES}
      alt=""
      aria-hidden="true"
      width={560}
      height={896}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
        reversed ? 'rotate-180' : ''
      }`}
    />
  )
}

/** Art-only thumb: v3 major art, or minor bg + single suit emblem.
 *  Aspect box is reserved by the wrapper, so lazy art causes no CLS. */
function CardThumb({ card }: { card: TarotCard }) {
  const [failed, setFailed] = useState(false)
  const palette = ELEMENT_PALETTE[card.element]
  const majorSrc = majorArtSrc(card)
  const emblemSrc = suitEmblemSrc(card.suit)
  if (failed || (!majorSrc && !emblemSrc)) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#0D1021]">
        <div className="h-1/2 w-1/2">
          <SuitEmblemSvg suit={card.suit} color={palette.text} />
        </div>
      </div>
    )
  }
  if (majorSrc) {
    return (
      <img src={majorSrc} srcSet={majorArtSrcSet(card)} sizes="200px" alt="" aria-hidden="true" width={560} height={896}
        loading="lazy" decoding="async" draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover" />
    )
  }
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0D1021]">
      <img src={MINOR_BG_SRC} srcSet={MINOR_BG_SRCSET} sizes={CARD_SIZES} alt="" aria-hidden="true" width={560} height={896}
        loading="lazy" decoding="async" draggable={false}
        className="absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at 50% 46%, ${palette.glow}, transparent 72%)` }} />
      <img src={emblemSrc ?? undefined} srcSet={suitEmblemSrcSet(card.suit)} sizes="160px" alt="" aria-hidden="true" width={320} height={320}
        loading="lazy" decoding="async" draggable={false}
        onError={() => setFailed(true)}
        className="absolute top-1/2 left-1/2 w-[68%] -translate-x-1/2 -translate-y-1/2 object-contain mix-blend-screen" />
    </div>
  )
}

/* Fixed pixel boxes per size: art loading can never shift layout (no CLS). */
const SIZE_CLASSES: Record<CardSize, string> = {
  xs: 'w-[74px] h-[116px] rounded-xl',
  sm: 'w-[96px] h-[152px] rounded-xl',
  md: 'w-[144px] h-[228px] rounded-2xl',
  lg: 'w-[186px] h-[292px] rounded-2xl',
}

export function TarotCardVisual({
  card,
  isFlipped,
  reversed = false,
  size = 'md',
  onClick,
  highlightHex,
  locale = 'en',
  className = '',
  priority = false,
  fluid = false,
  staticThumb = false,
}: TarotCardVisualProps) {
  const reduceMotion = useReducedMotion()
  const displayCard = card ? resolveTarotCard(card, locale) : undefined
  const palette = displayCard ? ELEMENT_PALETTE[displayCard.element] : ELEMENT_PALETTE.Earth
  const compact = size === 'xs' || size === 'sm'
  const copy = UI_COPY[locale]
  const isMajor = displayCard?.suit === 'Major Arcana'

  if (staticThumb && displayCard) {
    return (
      <div
        aria-hidden="true"
        className={`relative aspect-[5/8] w-full overflow-hidden rounded-xl bg-[#0D1021] select-none ${className}`}
        style={{
          border: `1.2px solid ${highlightHex ?? palette.border}`,
          boxShadow: `0 10px 26px -10px rgba(0,0,0,0.9), 0 0 18px -10px ${palette.glow}`,
        }}
      >
        <CardThumb card={displayCard} />
        <span className="absolute top-1.5 left-1.5 rounded-full bg-[#0A1128]/75 px-1.5 py-0.5 font-[var(--font-display)] text-[9px] font-semibold tracking-[0.12em] whitespace-nowrap text-[#F6E2A8] backdrop-blur-[2px]">
          {displayCard.roman}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`perspective-1200 select-none ${fluid ? 'aspect-[5/8] w-full rounded-2xl' : SIZE_CLASSES[size]} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={displayCard ? displayCard.name : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <motion.div
        className="preserve-3d relative h-full w-full"
        initial={false}
        animate={{ rotateY: isFlipped ? 0 : 180 }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 21, mass: 0.95 }}
      >
        {/* Face: v3 photoreal artwork full-bleed; roman/title/element are DOM text
            (EN/JA/zh-TW via resolveTarotCard + UI_COPY, never baked in). */}
        <div
          className="backface-hidden absolute inset-0 overflow-hidden rounded-[inherit] bg-[#0D1021]"
          style={{
            border: `1.2px solid ${highlightHex ?? palette.border}`,
            boxShadow: `0 14px 34px -8px rgba(0,0,0,0.9), 0 0 24px -8px ${palette.glow}`,
          }}
        >
          {displayCard && (
            <>
              <div className={reversed && !isMajor ? 'absolute inset-0 rotate-180' : 'absolute inset-0'}>
                {isMajor ? (
                  <MajorArt card={displayCard} reversed={reversed} priority={priority} />
                ) : (
                  <MinorArt card={displayCard} size={size} />
                )}
              </div>
              <div className="gold-foil-sheen pointer-events-none absolute inset-0" />
              <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between px-2 pt-1.5">
                <span
                  className={`shrink-0 rounded-full bg-[#0A1128]/72 font-[var(--font-display)] font-semibold whitespace-nowrap text-[#F6E2A8] backdrop-blur-[2px] ${
                    compact
                      ? 'px-1 py-px text-[8px] tracking-[0.08em]'
                      : 'px-2 py-0.5 text-[10px] tracking-[0.18em]'
                  }`}
                >
                  {displayCard.roman}
                </span>
                {reversed ? (
                  <span className="rounded-full border border-[#E8A0B4]/50 bg-[#0A1128]/78 px-1.5 py-0.5 text-[7px] font-bold tracking-wider text-[#F3C6D2] uppercase backdrop-blur-[2px]">
                    {locale === 'en' ? 'REV' : copy.story.reversedTag}
                  </span>
                ) : (
                  <span
                    className={`shrink-0 rounded-full bg-[#0A1128]/72 font-medium whitespace-nowrap uppercase backdrop-blur-[2px] ${
                      compact
                        ? 'px-1 py-px text-[7px] tracking-[0.04em]'
                        : 'px-2 py-0.5 text-[8px] tracking-wider'
                    }`}
                    style={{ color: palette.text }}
                  >
                    {copy.elements[displayCard.element]}
                  </span>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#070816]/92 via-[#0A1128]/78 to-transparent px-1.5 pt-4 pb-1.5 text-center">
                <p
                  className={`line-clamp-2 font-[var(--font-display)] leading-tight font-semibold tracking-wide break-words text-[#FFF6E0] ${
                    size === 'xs'
                      ? 'text-[8px]'
                      : size === 'sm'
                        ? 'text-[9.5px]'
                        : size === 'lg'
                          ? 'text-[13px]'
                          : 'text-[11px]'
                  }`}
                >
                  {displayCard.name}
                </p>
                {!compact && (
                  <p className="mt-0.5 text-[9px] tracking-[0.16em] text-[#E8C476] uppercase">
                    {copy.suits[displayCard.suit]}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-[inherit]">
          <CardBackArt priority={priority} />
        </div>
      </motion.div>
    </div>
  )
}
