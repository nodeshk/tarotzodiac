import type { ElementType, TarotCard, TarotSuit } from '../types'

/**
 * Reel v3 photoreal gold-foil deck artwork URLs (aligned 2026-12-31). vite base is './' (GitHub Pages
 * subpath), so every asset URL is built from BASE_URL — never absolute.
 * Public files are not hashed; bump ART_VERSION when art is redrawn.
 */
const BASE = import.meta.env.BASE_URL
const ART_VERSION = '?v=v3'

export const CARD_BACK_SRC = `${BASE}images/tarot/card-back.webp${ART_VERSION}`
/** Responsive variants (280w generated 2026-12-31): phone fan/wiki
 *  slots render ~90-170px, so 280w covers 2x without the 560w bytes. */
export const CARD_BACK_SRCSET = `${BASE}images/tarot/card-back-280.webp${ART_VERSION} 280w, ${CARD_BACK_SRC} 560w`
export const MINOR_BG_SRCSET = `${BASE}images/tarot/minor-bg-280.webp${ART_VERSION} 280w, ${BASE}images/tarot/minor-bg.webp${ART_VERSION} 560w`
export const MINOR_BG_SRC = `${BASE}images/tarot/minor-bg.webp${ART_VERSION}`

export type CBackground = 'home' | 'ritual' | 'verdict'
export function backgroundSrc(kind: CBackground): string {
  return `${BASE}images/bg/bg-${kind}.svg${ART_VERSION}`
}

/** C background with a navy scrim baked into the layer stack so muted
 *  text keeps AA contrast over the lightest glow of the texture. */
export function backgroundStyle(kind: CBackground): { backgroundImage: string } {
  return {
    backgroundImage: `linear-gradient(rgba(10,17,40,0.58), rgba(10,17,40,0.72)), url(${backgroundSrc(kind)})`,
  }
}

/** Major art filename == tarot.json card id (major-00-fool … major-21-world). */
export function majorArtSrc(card: Pick<TarotCard, 'id' | 'suit'>): string | null {
  return card.suit === 'Major Arcana'
    ? `${BASE}images/tarot/major/${card.id}.webp${ART_VERSION}`
    : null
}

const SUIT_FILE: Record<Exclude<TarotSuit, 'Major Arcana'>, string> = {
  Wands: 'wands',
  Cups: 'cups',
  Swords: 'swords',
  Pentacles: 'pentacles',
}
export function majorArtSrcSet(card: Pick<TarotCard, 'id' | 'suit'>): string | undefined {
  const full = majorArtSrc(card)
  return full ? `${BASE}images/tarot/major/${card.id}-280.webp${ART_VERSION} 280w, ${full} 560w` : undefined
}
export function suitEmblemSrcSet(suit: TarotSuit): string | undefined {
  const full = suitEmblemSrc(suit)
  return suit === 'Major Arcana' || !full ? undefined : `${BASE}images/tarot/suits/suit-${SUIT_FILE[suit]}-160.webp${ART_VERSION} 160w, ${full} 320w`
}
export function suitEmblemSrc(suit: TarotSuit): string | null {
  return suit === 'Major Arcana'
    ? null
    : `${BASE}images/tarot/suits/suit-${SUIT_FILE[suit]}.webp${ART_VERSION}`
}

export function zodiacIconSrc(signId: string): string {
  return `${BASE}images/zodiac/${signId}.svg${ART_VERSION}`
}
export function elementIconSrc(element: ElementType): string {
  return `${BASE}images/zodiac/${element.toLowerCase()}.svg${ART_VERSION}`
}

/** Pip centres [x%, y%] inside the minor art field; count = card.number. */
export const PIP_LAYOUTS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  1: [[50, 50]],
  2: [[50, 27], [50, 73]],
  3: [[50, 21], [50, 50], [50, 79]],
  4: [[31, 27], [69, 27], [31, 73], [69, 73]],
  5: [[31, 23], [69, 23], [50, 50], [31, 77], [69, 77]],
  6: [[31, 21], [69, 21], [31, 50], [69, 50], [31, 79], [69, 79]],
  7: [[31, 19], [69, 19], [50, 35], [31, 51], [69, 51], [31, 81], [69, 81]],
  8: [[31, 17], [69, 17], [31, 39], [69, 39], [31, 61], [69, 61], [31, 83], [69, 83]],
  9: [[31, 16], [69, 16], [31, 38], [50, 50], [69, 38], [31, 62], [69, 62], [31, 84], [69, 84]],
  10: [[31, 14], [50, 25], [69, 14], [31, 38], [69, 38], [31, 62], [69, 62], [31, 86], [50, 75], [69, 86]],
}

/** Warm the browser cache for drawn/fan majors before the flip. */
export function preloadCardArt(cards: Array<Pick<TarotCard, 'id' | 'suit'>>): void {
  for (const card of cards) {
    const src = card.suit === 'Major Arcana' ? `${BASE}images/tarot/major/${card.id}-280.webp${ART_VERSION}` : suitEmblemSrc(card.suit)
    if (src) {
      const img = new Image()
      img.src = src
    }
  }
}
