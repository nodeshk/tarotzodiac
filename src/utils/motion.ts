/**
 * Shared motion tokens — the single place to fine-tune easing/timing.
 *
 * Informed by gre/bezier-easing (cubic-bezier curves, same model as CSS
 * transition-timing-function) and Motion (framer-motion) springs.
 * No dependency added: curves are plain tuples Motion/CSS both accept.
 *
 * Tuning guide (see docs/UI_ANIMATION.md for rationale):
 * - micro   160ms  taps, pills, icon state — must feel instant
 * - standard 240ms hover/press color+lift, small reveals
 * - sheet   ~350ms bottom sheets/modals (spring, slight settle, no bounce)
 * - story   450ms  story slide change — readable, not sluggish
 * - cardFlip ~600ms tarot flip (spring) — ritual weight, the product moment
 * - hero    650ms  hero crossfade/blur-text — cinematic, once per view
 */

export type BezierCurve = readonly [number, number, number, number]

export const EASE = {
  /** Fast start, gentle landing. Default for entrances. */
  outExpo: [0.16, 1, 0.3, 1] as BezierCurve,
  /** Balanced in/out for slides and layout moves. */
  inOutQuart: [0.76, 0, 0.24, 1] as BezierCurve,
  /** Soft overshoot-free settle for sheets entering from below. */
  outQuint: [0.22, 1, 0.36, 1] as BezierCurve,
  /** Exit: accelerate away, shorter than entrance. */
  inCubic: [0.32, 0, 0.67, 0] as BezierCurve,
  /** Playful micro-interactions (badges, chips). Small overshoot. */
  outBackSoft: [0.34, 1.4, 0.64, 1] as BezierCurve,
} as const

export const DURATION = {
  micro: 0.16,
  standard: 0.24,
  sheet: 0.35,
  story: 0.45,
  cardFlip: 0.6,
  hero: 0.65,
  exit: 0.18,
} as const

/** Spring presets (Motion). stiffness/damping tuned per surface weight. */
export const SPRING = {
  /** Nav pill / category pill / tab indicator gliding between items. */
  pill: { type: 'spring', stiffness: 420, damping: 34, mass: 0.9 },
  /** Bottom sheet / modal rise: firm, no visible bounce. */
  sheet: { type: 'spring', stiffness: 330, damping: 34, mass: 1 },
  /** Card dealt into a spread slot. */
  deal: { type: 'spring', stiffness: 270, damping: 23, mass: 0.95 },
  /** Tarot flip: heavier mass = ritual weight, ~600ms settle. */
  flip: { type: 'spring', stiffness: 170, damping: 21, mass: 0.95 },
  /** Fan cards spreading / hover lift. */
  fan: { type: 'spring', stiffness: 280, damping: 24, mass: 0.9 },
  /** Badge pop when a count changes. */
  pop: { type: 'spring', stiffness: 520, damping: 22, mass: 0.7 },
} as const

export const TRANSITION = {
  micro: { duration: DURATION.micro, ease: EASE.outExpo },
  standard: { duration: DURATION.standard, ease: EASE.outExpo },
  entrance: { duration: 0.38, ease: EASE.outExpo },
  story: { duration: DURATION.story, ease: EASE.inOutQuart },
  hero: { duration: DURATION.hero, ease: EASE.outQuint },
  exit: { duration: DURATION.exit, ease: EASE.inCubic },
  accordion: { duration: 0.32, ease: EASE.inOutQuart },
} as const

/** Stagger helper: capped so long lists never feel slow. */
export function staggerDelay(index: number, step = 0.045, cap = 0.27): number {
  return Math.min(index * step, cap)
}
