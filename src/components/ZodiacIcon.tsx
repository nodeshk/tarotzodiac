import { useState } from 'react'
import { elementIconSrc, zodiacIconSrc } from '../utils/cardArt'
import type { ElementType } from '../types'

interface ZodiacIconProps {
  signId: string
  /** Glyph shown if the icon file fails to load. */
  fallbackSymbol?: string
  className?: string
}

/** Direction C zodiac tile (gold glyph on navy glass). Decorative: the
 *  sign name is always rendered as DOM text next to it. */
export function ZodiacIcon({ signId, fallbackSymbol, className = 'h-6 w-6' }: ZodiacIconProps) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <span aria-hidden="true" className={`inline-flex items-center justify-center leading-none text-[#E8C476] ${className}`}>
        {fallbackSymbol ?? '✦'}
      </span>
    )
  }
  return (
    <img
      src={zodiacIconSrc(signId)}
      alt=""
      aria-hidden="true"
      width={64}
      height={64}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain ${className}`}
    />
  )
}

export function ElementIcon({ element, className = 'h-5 w-5' }: { element: ElementType; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img
      src={elementIconSrc(element)}
      alt=""
      aria-hidden="true"
      width={64}
      height={64}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain ${className}`}
    />
  )
}
