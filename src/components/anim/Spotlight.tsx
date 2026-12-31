/**
 * Spotlight — pointer-tracking radial glow overlay for cards.
 * Pattern adapted from Magic UI MagicCard / React Bits SpotlightCard
 * (MIT / MIT+Commons Clause), rewritten: sets CSS vars on pointermove
 * (no React re-render), glow via .spotlight-card::after in index.css.
 * Touch devices simply never trigger it; keyboard focus gets a ring
 * from the global :focus-visible rule instead.
 */
import { useCallback, type PointerEvent } from 'react'

export function useSpotlight<T extends HTMLElement>() {
  return useCallback((event: PointerEvent<T>) => {
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }, [])
}
