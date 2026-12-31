import { useState } from 'react'
import type { Character } from '../types'

interface CharacterPortraitProps {
  character: Character
  variant?: 'poster' | 'avatar' | 'story'
  className?: string
  showAura?: boolean
  /** Above-the-fold hero only: eager + fetchpriority high. Default lazy. */
  priority?: boolean
  expression?: 'neutral' | 'knowing-smile' | 'concerned' | 'surprised'
}

function SvgMysticPortrait({ character }: { character: Character }) {
  const { primaryColor, secondaryColor, hairColor, eyeColor, motif } =
    character.portrait_svg_theme

  return (
    <svg
      viewBox="0 0 240 320"
      className="h-full w-full"
      role="img"
      aria-label={`${character.name} mystic portrait`}
    >
      <defs>
        <radialGradient id={`bg-${character.id}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={primaryColor} stopOpacity="0.34" />
          <stop offset="55%" stopColor={secondaryColor} stopOpacity="0.12" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="1" />
        </radialGradient>
        <linearGradient id={`cloak-${character.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E1E28" />
          <stop offset="100%" stopColor="#0B0B0F" />
        </linearGradient>
      </defs>

      <rect width="240" height="320" fill={`url(#bg-${character.id})`} />

      {/* Celestial halo */}
      <circle
        cx="120"
        cy="118"
        r="76"
        fill="none"
        stroke={primaryColor}
        strokeOpacity="0.38"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
      <circle
        cx="120"
        cy="118"
        r="64"
        fill="none"
        stroke="#D4AF37"
        strokeOpacity="0.24"
        strokeWidth="0.75"
      />

      {/* Motif emblem behind silhouette */}
      {motif === 'moon-veil' && (
        <path
          d="M128 50 A34 34 0 1 0 128 112 A26 26 0 1 1 128 50 Z"
          fill="#D4AF37"
          fillOpacity="0.32"
        />
      )}
      {motif === 'astrolabe' && (
        <g stroke="#D4AF37" strokeOpacity="0.35" fill="none" strokeWidth="1">
          <ellipse cx="120" cy="118" rx="84" ry="26" transform="rotate(-18 120 118)" />
          <ellipse cx="120" cy="118" rx="84" ry="26" transform="rotate(18 120 118)" />
        </g>
      )}
      {motif === 'crimson-thread' && (
        <path
          d="M20 230 C75 180, 165 250, 220 190"
          fill="none"
          stroke="#E11D48"
          strokeWidth="1.6"
          strokeOpacity="0.65"
        />
      )}

      {/* Flowing hair silhouette */}
      <path
        d="M66 130 C62 66, 178 66, 174 130 C186 185, 192 232, 176 280 L64 280 C48 232, 54 185, 66 130 Z"
        fill={hairColor}
      />

      {/* Cloak / shoulders */}
      <path
        d="M34 320 C42 246, 78 214, 120 214 C162 214, 198 246, 206 320 Z"
        fill={`url(#cloak-${character.id})`}
        stroke={primaryColor}
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />

      {/* Neck & face */}
      <rect x="108" y="176" width="24" height="36" rx="10" fill="#D9C8C4" />
      <path
        d="M84 128 C84 88, 156 88, 156 128 C156 164, 138 188, 120 190 C102 188, 84 164, 84 128 Z"
        fill="#E6D8D5"
      />

      {/* Luminous eyes */}
      <ellipse cx="104" cy="134" rx="7" ry="4" fill="#12101A" />
      <ellipse cx="136" cy="134" rx="7" ry="4" fill="#12101A" />
      <circle cx="104" cy="134" r="3" fill={eyeColor} />
      <circle cx="136" cy="134" r="3" fill={eyeColor} />
      <circle cx="105.2" cy="132.8" r="1" fill="#FFFFFF" />
      <circle cx="137.2" cy="132.8" r="1" fill="#FFFFFF" />

      {/* Subtle gold brooch */}
      <polygon
        points="120,226 128,238 120,250 112,238"
        fill={primaryColor}
        stroke="#D4AF37"
        strokeWidth="1.2"
      />
    </svg>
  )
}

export function CharacterPortrait({
  character,
  variant = 'poster',
  className = '',
  showAura = true,
  priority = false,
  expression,
}: CharacterPortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const portraitSrc = expression
    ? `./images/characters/expressions/${character.id}-${expression}.jpg`
    : character.portrait_image
  const imgFailed = failedSrc === portraitSrc

  const auraStyle = showAura
    ? {
        boxShadow:
          variant === 'avatar'
            ? `0 0 18px -2px ${character.accent_hex}66`
            : `0 0 42px -12px ${character.accent_hex}55`,
      }
    : undefined

  return (
    <div
      className={`relative overflow-hidden bg-[#141418] ${className}`}
      style={auraStyle}
    >
      {!imgFailed ? (
        <img
          key={portraitSrc}
          src={portraitSrc}
          alt={character.full_title}
          onError={() => setFailedSrc(portraitSrc)}
          width={540}
          height={720}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-700"
        />
      ) : (
        <SvgMysticPortrait character={character} />
      )}

      {/* Subtle rim light overlay for webtoon cohesion */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${character.accent_hex}18, transparent 62%)`,
        }}
      />
    </div>
  )
}
