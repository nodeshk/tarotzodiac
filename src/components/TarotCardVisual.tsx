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
    border: 'rgba(240, 68, 94, 0.56)',
    glow: 'rgba(240, 68, 94, 0.22)',
    badge: 'bg-[#F0445E]/16 text-[#FDA4AF] border-[#F0445E]/40',
    text: '#F0445E',
  },
  Water: {
    border: 'rgba(94, 183, 201, 0.56)',
    glow: 'rgba(94, 183, 201, 0.22)',
    badge: 'bg-[#5EB7C9]/16 text-[#A5E3EE] border-[#5EB7C9]/40',
    text: '#5EB7C9',
  },
  Air: {
    border: 'rgba(203, 213, 225, 0.52)',
    glow: 'rgba(203, 213, 225, 0.18)',
    badge: 'bg-[#CBD5E1]/14 text-[#E2E8F0] border-[#CBD5E1]/35',
    text: '#CBD5E1',
  },
  Earth: {
    border: 'rgba(226, 190, 116, 0.58)',
    glow: 'rgba(226, 190, 116, 0.22)',
    badge: 'bg-[#E2BE74]/16 text-[#F3DCA6] border-[#E2BE74]/40',
    text: '#E2BE74',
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
            r="39"
            fill="none"
            stroke="#E2BE74"
            strokeWidth="1"
            strokeOpacity="0.6"
            strokeDasharray="2.5 3.5"
          />
          <polygon
            points="50,10 60,40 90,50 60,60 50,90 40,60 10,50 40,40"
            fill={color}
            fillOpacity="0.18"
            stroke="#E2BE74"
            strokeWidth="1.25"
          />
          <path
            d="M58 34 A17 17 0 1 0 58 66 A13 13 0 1 1 58 34 Z"
            fill="#F3DCA6"
            fillOpacity="0.92"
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
            fillOpacity="0.34"
            stroke="#E2BE74"
            strokeWidth="1.35"
          />
          <line x1="50" y1="30" x2="50" y2="88" stroke="#E2BE74" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M50 56 L62 46 M50 68 L38 58" stroke="#E2BE74" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="50" cy="24" r="2.5" fill="#F3DCA6" />
        </svg>
      )
    case 'Cups':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <path
            d="M28 28 H72 C72 52, 60 62, 50 62 C40 62, 28 52, 28 28 Z"
            fill={color}
            fillOpacity="0.26"
            stroke="#E2BE74"
            strokeWidth="1.6"
          />
          <line x1="50" y1="62" x2="50" y2="82" stroke="#E2BE74" strokeWidth="2" />
          <path d="M35 84 H65" stroke="#E2BE74" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M42 20 Q50 10 58 20"
            fill="none"
            stroke="#7DD3E8"
            strokeWidth="1.5"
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
            fillOpacity="0.28"
            stroke="#E2E8F0"
            strokeWidth="1.4"
          />
          <path d="M32 68 H68" stroke="#E2BE74" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="50" y1="68" x2="50" y2="85" stroke="#E2BE74" strokeWidth="2.2" />
          <circle cx="50" cy="87" r="3.5" fill="#E2BE74" />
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
            fillOpacity="0.16"
            stroke="#E2BE74"
            strokeWidth="1.8"
          />
          <polygon
            points="50,20 59,46 86,46 64,61 72,86 50,71 28,86 36,61 14,46 41,46"
            fill="none"
            stroke="#F3DCA6"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

function CardBackArt({ compact }: { compact: boolean }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[inherit] border border-[#E2BE74]/42 bg-[#0E0C13] p-1.5 shadow-2xl">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(226,190,116,0.18), rgba(225,29,72,0.06) 46%, rgba(8,7,11,0.96) 86%)',
        }}
      />
      <div className="gold-foil-sheen pointer-events-none absolute inset-0" />
      <div className="relative flex h-full w-full items-center justify-center rounded-lg border border-[#E2BE74]/26">
        <svg viewBox="0 0 120 180" className="h-full w-full p-1" aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="108"
            height="168"
            rx="6"
            fill="none"
            stroke="#E2BE74"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          {/* Subtle corner star-dot ornaments */}
          <circle cx="14" cy="14" r="1.4" fill="#E2BE74" fillOpacity="0.65" />
          <circle cx="106" cy="14" r="1.4" fill="#E2BE74" fillOpacity="0.65" />
          <circle cx="14" cy="166" r="1.4" fill="#E2BE74" fillOpacity="0.65" />
          <circle cx="106" cy="166" r="1.4" fill="#E2BE74" fillOpacity="0.65" />

          {/* Astrolabe diamond & orbital rings */}
          <polygon
            points="60,20 98,90 60,160 22,90"
            fill="none"
            stroke="#E2BE74"
            strokeOpacity="0.48"
            strokeWidth="0.9"
          />
          <ellipse
            cx="60"
            cy="90"
            rx="42"
            ry="18"
            transform="rotate(-24 60 90)"
            fill="none"
            stroke="#E2BE74"
            strokeOpacity="0.28"
            strokeWidth="0.75"
          />
          <ellipse
            cx="60"
            cy="90"
            rx="42"
            ry="18"
            transform="rotate(24 60 90)"
            fill="none"
            stroke="#E2BE74"
            strokeOpacity="0.28"
            strokeWidth="0.75"
          />
          <circle
            cx="60"
            cy="90"
            r="25"
            fill="rgba(226,190,116,0.10)"
            stroke="#E2BE74"
            strokeOpacity="0.68"
            strokeWidth="1"
          />
          <path
            d="M66 74 A16 16 0 1 0 66 106 A12 12 0 1 1 66 74 Z"
            fill="#E2BE74"
            fillOpacity="0.9"
          />
          {!compact && (
            <>
              <circle cx="60" cy="35" r="2" fill="#E2BE74" />
              <circle cx="60" cy="145" r="2" fill="#E2BE74" />
              <circle cx="38" cy="90" r="1.5" fill="#CBD5E1" />
              <circle cx="82" cy="90" r="1.5" fill="#CBD5E1" />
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
  const palette = displayCard ? ELEMENT_PALETTE[displayCard.element] : ELEMENT_PALETTE.Earth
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
        transition={{ type: 'spring', stiffness: 170, damping: 21, mass: 0.95 }}
      >
        <div
          className="backface-hidden absolute inset-0 overflow-hidden rounded-[inherit] bg-[#110F16]"
          style={{
            border: `1.2px solid ${highlightHex ?? palette.border}`,
            boxShadow: `0 14px 34px -8px rgba(0,0,0,0.9), 0 0 24px -8px ${palette.glow}`,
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
              <div className="gold-foil-sheen pointer-events-none absolute inset-0" />
              {/* Double gilded hairline frame */}
              <div className="pointer-events-none absolute inset-1.5 rounded-[inherit] border border-[#E2BE74]/26" />
              {!compact && (
                <>
                  <div className="pointer-events-none absolute inset-2.5 rounded-[inherit] border border-[#E2BE74]/12" />
                  <span className="pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 border-t border-l border-[#E2BE74]/55" />
                  <span className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 border-t border-r border-[#E2BE74]/55" />
                  <span className="pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 border-b border-l border-[#E2BE74]/55" />
                  <span className="pointer-events-none absolute bottom-2 right-2 h-1.5 w-1.5 border-b border-r border-[#E2BE74]/55" />
                </>
              )}

              <div className="relative z-10 flex items-center justify-between px-1 pt-0.5">
                <span className="font-[var(--font-display)] text-[9px] font-semibold tracking-[0.18em] text-[#E2BE74]">
                  {displayCard.roman}
                </span>
                {reversed ? (
                  <span className="rounded-full border border-[#F43F5E]/40 bg-[#F43F5E]/15 px-1.5 py-0.5 text-[7px] font-bold tracking-wider text-[#FDA4AF] uppercase">
                    {locale === 'en' ? 'REV' : copy.story.reversedTag}
                  </span>
                ) : (
                  <span className="text-[8px] font-medium tracking-wider text-[#B8B0A4] uppercase">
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
                  className={`font-[var(--font-display)] leading-tight font-semibold tracking-wide text-[#F7F2E8] ${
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
                  <p className="text-[9px] tracking-[0.16em] text-[#E2BE74]/80 uppercase">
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
