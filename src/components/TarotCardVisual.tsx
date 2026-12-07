import { motion } from 'framer-motion'
import { resolveTarotCard } from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { ElementType, Locale, TarotCard, TarotSuit } from '../types'

interface TarotCardVisualProps {
  card?: TarotCard
  isFlipped: boolean
  reversed?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  onClick?: () => void
  highlightHex?: string
  locale?: Locale
  className?: string
}

const ELEMENT_PALETTE: Record<
  ElementType,
  { border: string; glow: string; badge: string; text: string }
> = {
  Fire: {
    border: 'rgba(225, 29, 72, 0.55)',
    glow: 'rgba(225, 29, 72, 0.25)',
    badge: 'bg-[#E11D48]/18 text-[#FDA4AF] border-[#E11D48]/40',
    text: '#FB7185',
  },
  Water: {
    border: 'rgba(139, 92, 246, 0.55)',
    glow: 'rgba(139, 92, 246, 0.28)',
    badge: 'bg-[#8B5CF6]/18 text-[#DDD6FE] border-[#8B5CF6]/40',
    text: '#C4B5FD',
  },
  Air: {
    border: 'rgba(148, 163, 184, 0.55)',
    glow: 'rgba(148, 163, 184, 0.22)',
    badge: 'bg-slate-400/15 text-slate-200 border-slate-400/35',
    text: '#CBD5E1',
  },
  Earth: {
    border: 'rgba(212, 175, 55, 0.58)',
    glow: 'rgba(212, 175, 55, 0.24)',
    badge: 'bg-[#D4AF37]/16 text-[#FDE68A] border-[#D4AF37]/40',
    text: '#FCD34D',
  },
}

function SuitEmblemSvg({ suit, color }: { suit: TarotSuit; color: string }) {
  switch (suit) {
    case 'Major Arcana':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1"
            strokeOpacity="0.65"
            strokeDasharray="3 3"
          />
          <polygon
            points="50,10 60,40 90,50 60,60 50,90 40,60 10,50 40,40"
            fill={color}
            fillOpacity="0.22"
            stroke="#D4AF37"
            strokeWidth="1.2"
          />
          <path
            d="M58 34 A17 17 0 1 0 58 66 A13 13 0 1 1 58 34 Z"
            fill="#FDE68A"
            fillOpacity="0.9"
          />
          <circle cx="50" cy="50" r="3" fill={color} />
        </svg>
      )
    case 'Wands':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <path
            d="M50 14 C60 28, 64 38, 50 52 C36 38, 40 28, 50 14 Z"
            fill={color}
            fillOpacity="0.38"
            stroke="#F59E0B"
            strokeWidth="1.4"
          />
          <line x1="50" y1="30" x2="50" y2="88" stroke="#D4AF37" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M50 56 L62 46 M50 68 L38 58" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="50" cy="24" r="2.5" fill="#FDE68A" />
        </svg>
      )
    case 'Cups':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <path
            d="M28 28 H72 C72 52, 60 62, 50 62 C40 62, 28 52, 28 28 Z"
            fill={color}
            fillOpacity="0.28"
            stroke="#D4AF37"
            strokeWidth="1.6"
          />
          <line x1="50" y1="62" x2="50" y2="82" stroke="#D4AF37" strokeWidth="2" />
          <path d="M35 84 H65" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M42 20 Q50 10 58 20"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'Swords':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <polygon
            points="50,12 56,28 54,68 46,68 44,28"
            fill={color}
            fillOpacity="0.3"
            stroke="#E2E8F0"
            strokeWidth="1.4"
          />
          <path d="M32 68 H68" stroke="#D4AF37" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="50" y1="68" x2="50" y2="85" stroke="#D4AF37" strokeWidth="2.2" />
          <circle cx="50" cy="87" r="3.5" fill="#D4AF37" />
        </svg>
      )
    case 'Pentacles':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="34"
            fill={color}
            fillOpacity="0.18"
            stroke="#D4AF37"
            strokeWidth="1.8"
          />
          <polygon
            points="50,20 59,46 86,46 64,61 72,86 50,71 28,86 36,61 14,46 41,46"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

function CardBackArt({ compact }: { compact: boolean }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[inherit] border border-[#D4AF37]/40 bg-[#101016] p-1.5 shadow-2xl">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.22), rgba(212,175,55,0.06) 45%, rgba(9,9,11,0.95) 85%)',
        }}
      />
      <div className="relative flex h-full w-full items-center justify-center rounded-lg border border-[#D4AF37]/30">
        <svg viewBox="0 0 120 180" className="h-full w-full p-1" aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="108"
            height="168"
            rx="6"
            fill="none"
            stroke="#D4AF37"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          <polygon
            points="60,22 96,90 60,158 24,90"
            fill="none"
            stroke="#D4AF37"
            strokeOpacity="0.5"
            strokeWidth="0.9"
          />
          <circle
            cx="60"
            cy="90"
            r="26"
            fill="rgba(139,92,246,0.14)"
            stroke="#D4AF37"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <path
            d="M66 74 A16 16 0 1 0 66 106 A12 12 0 1 1 66 74 Z"
            fill="#D4AF37"
            fillOpacity="0.88"
          />
          {!compact && (
            <>
              <circle cx="60" cy="36" r="2.2" fill="#D4AF37" />
              <circle cx="60" cy="144" r="2.2" fill="#D4AF37" />
              <circle cx="38" cy="90" r="1.6" fill="#A78BFA" />
              <circle cx="82" cy="90" r="1.6" fill="#A78BFA" />
            </>
          )}
        </svg>
      </div>
    </div>
  )
}

const SIZE_CLASSES: Record<NonNullable<TarotCardVisualProps['size']>, string> = {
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
}: TarotCardVisualProps) {
  const displayCard = card ? resolveTarotCard(card, locale) : undefined
  const palette = displayCard ? ELEMENT_PALETTE[displayCard.element] : ELEMENT_PALETTE.Water
  const compact = size === 'xs' || size === 'sm'
  const copy = UI_COPY[locale]

  return (
    <div
      className={`perspective-1200 select-none ${SIZE_CLASSES[size]} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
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
        transition={{ type: 'spring', stiffness: 165, damping: 20, mass: 0.9 }}
      >
        <div
          className="backface-hidden absolute inset-0 overflow-hidden rounded-[inherit] bg-[#14141A]"
          style={{
            border: `1.2px solid ${highlightHex ?? palette.border}`,
            boxShadow: `0 12px 32px -8px rgba(0,0,0,0.85), 0 0 24px -6px ${palette.glow}`,
          }}
        >
          {displayCard && (
            <div className="relative flex h-full w-full flex-col justify-between p-2 text-center">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${palette.glow}, transparent 72%)`,
                }}
              />
              <div className="pointer-events-none absolute inset-1.5 rounded-[inherit] border border-[#D4AF37]/25" />

              <div className="relative z-10 flex items-center justify-between px-1 pt-0.5">
                <span className="font-[var(--font-display)] text-[9px] font-semibold tracking-[0.18em] text-[#D4AF37]/90">
                  {displayCard.roman}
                </span>
                {reversed ? (
                  <span className="rounded-full bg-[#E11D48]/25 px-1.5 py-0.5 text-[7px] font-bold tracking-wider text-[#FDA4AF] uppercase">
                    {locale === 'en' ? 'REV' : copy.story.reversedTag}
                  </span>
                ) : (
                  <span className="text-[8px] font-medium tracking-wider text-zinc-400 uppercase">
                    {locale === 'en'
                      ? displayCard.element.slice(0, 3)
                      : copy.elements[displayCard.element]}
                  </span>
                )}
              </div>

              <div
                className={`relative z-10 mx-auto flex items-center justify-center transition-transform duration-500 ${
                  compact ? 'h-12 w-12' : size === 'lg' ? 'h-28 w-28' : 'h-20 w-20'
                } ${reversed ? 'rotate-180' : ''}`}
              >
                <SuitEmblemSvg suit={displayCard.suit} color={palette.text} />
              </div>

              <div className="relative z-10 space-y-0.5 px-1 pb-0.5">
                <p
                  className={`font-[var(--font-display)] leading-tight font-semibold tracking-wide text-zinc-100 ${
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
                  <p className="text-[9px] tracking-[0.16em] text-[#D4AF37]/75 uppercase">
                    {copy.suits[displayCard.suit]}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-[inherit]">
          <CardBackArt compact={compact} />
        </div>
      </motion.div>
    </div>
  )
}
