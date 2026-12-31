# TarotZodiac — UI Animation System

Date: 2026-12-31. Owner supplied 8 open-source UI animation libraries and asked
Muse to study them, pick best-fitting components per page, implement directly,
and fine-tune easing timing. **Zero new dependencies were added** — everything
runs on the existing `framer-motion` + CSS, with patterns re-implemented
locally (attribution comments in each file). No `npm install` needed.

## The 8 libraries: core usage, pick / reject

| Library | Core usage & interaction features | Decision |
|---|---|---|
| motiondivision/motion | Motion components, springs, gestures, layout transitions, AnimatePresence, scroll-linked effects. | **Adopted as engine** (already present as framer-motion). All springs/layout pills/entrances standardized on tokens in `src/utils/motion.ts`. |
| gre/bezier-easing | Cubic-bezier easing solver, same curves as CSS `transition-timing-function`. | **Adopted as model**: named bezier token set (outExpo/inOutQuart/outQuint/inCubic/outBackSoft) shared by Motion + CSS vars. No dep needed for 5 tuples. |
| rdev/liquid-glass-react | Apple Liquid Glass: SVG displacement refraction, frost, saturation, elasticity, chromatic aberration. Partial Safari/Firefox support. | **Pattern adopted, dep rejected**: local CSS/SVG version (`LiquidGlass.tsx` + `.liquid-glass`) on BottomNav; Chromium gets refraction, others frosted blur. Avoids bundle + support risk. |
| barvian/number-flow | Odometer-style animated digits, accessible. | **Pattern adopted, dep rejected**: own `AnimatedNumber` (Motion) for saved-count badges + Wiki card count. |
| DavidHDev/react-bits | 220+ copy-paste components: SplitText/BlurText, spotlight/tilt cards, particles, buttons. MIT+Commons Clause. | **Patterns adopted**: `BlurText` hero title, spotlight glow on poster cards, starfield particles. Rewritten locally, attribution in file headers. |
| magicuidesign/magicui | MagicCard spotlight, ShimmerButton, particles, marquee, animated gradient text. MIT. | **Patterns adopted**: shimmer CTA sweep, spotlight, gradient-gold text utility, starfield. Marquee rejected (no fit; would fight editorial calm). |
| imskyleen/animate-ui | Animated Radix/Base UI/shadcn primitives built on Motion. | **Pattern adopted, library rejected**: project has no Radix/shadcn; its animated tab-indicator/accordion patterns implemented directly (Wiki sub-tabs pill, partner-picker accordion easing). |
| clauderic/dnd-kit | Accessible drag & drop / sortable with pointer/touch/keyboard sensors. | **Deferred**: only plausible fit is reordering Saved readings, which has no product need yet (chronological archive). Revisit if users ask to pin/reorder; adding it now is bundle without value. |

## What was implemented, per page

- **Global** (`App.tsx`, `index.css`): starfield canvas background (capped
  70 stars, DPR ≤1.5, pauses offscreen/hidden tab, static under
  reduced-motion), liquid-glass SVG defs, tab page entrance transition,
  `:focus-visible` gold ring, reduced-motion CSS kill-switch for ambient loops.
- **BottomNav**: liquid-glass surface, `SPRING.pill` indicator,
  animated saved-count badge (pop + odometer digits), `aria-current`.
- **AppHeader**: pill spring token, animated saved badge, sheet spring token.
- **HomeView**: BlurText hero title (re-runs per spotlight/locale, CJK-safe),
  spotlight glow on poster scenario cards (pointer-tracked CSS vars, no
  re-render), shimmer hero CTA, category pill spring, capped stagger entrances.
- **ZodiacBottomSheet**: sheet spring, accordion easing for partner picker,
  shimmer confirm CTA.
- **StoryReader**: slide transition 280ms→450ms inOutQuart (readable story
  pacing), progress bar matched to story duration.
- **TarotRitualStage / TarotCardVisual**: deal/fan/flip springs retuned
  (heavier mass = ritual weight, flip settles ~600ms).
- **WikiView**: animated sub-tab pill (layoutId), animated card count,
  sheet springs.
- **SavedReadingsView**: entrance easing/stagger aligned to tokens.

## Easing & timing tokens (`src/utils/motion.ts`, mirrored in CSS vars)

| Token | Value | Used for | Rationale |
|---|---|---|---|
| micro | 160ms outExpo | taps, pills, icon state | Must feel instant; >200ms reads as lag on mobile |
| standard | 240ms outExpo | hover lift, small reveals | Noticeable but never waits on the user |
| entrance | 380ms outExpo, stagger 45ms cap 270ms | cards/lists | Cinematic settle; cap stops long lists dragging |
| sheet spring | stiffness 330, damping 34 | bottom sheets/modals | ~350ms rise, firm, no bounce (trust surface) |
| pill spring | stiffness 420, damping 34, mass 0.9 | nav/category/tab indicators | Fast glide, tiny settle, tracks finger intent |
| story | 450ms inOutQuart | story slides + progress | Reading pace; 280ms felt like a flicker |
| hero | 650ms outQuint | hero crossfade | Once-per-view cinema moment |
| deal spring | 270/23/0.95 | card into spread slot | Weighty landing without wobble |
| flip spring | 170/21/0.95 | tarot flip | ~600ms ritual reveal, the product moment |
| fan spring | 280/24/0.9 | fan spread/hover | Responsive but card-like, not rubbery |
| pop spring | 520/22/0.7 | count badge | Quick acknowledgement |
| exit | 180ms inCubic | exits | Leaving is always faster than arriving |
| accordion | 320ms inOutQuart | partner picker | Height changes need symmetric easing |

Curves: outExpo `[0.16,1,0.3,1]`, inOutQuart `[0.76,0,0.24,1]`,
outQuint `[0.22,1,0.36,1]`, inCubic `[0.32,0,0.67,0]`,
outBackSoft `[0.34,1.4,0.64,1]` (reserved for playful micro-pops).

## How to tune

1. Change values only in `src/utils/motion.ts` (+ matching CSS vars in
   `src/index.css` `:root`). Components consume tokens, not literals —
   except StoryReader/SavedReadings which inline the same tuples.
2. Springs: raise stiffness = faster; raise damping = less overshoot;
   raise mass = heavier/slower settle.
3. Respect the hierarchy: micro < standard < sheet < story < flip.
   If everything is slow, nothing feels special; the flip earns its 600ms
   because the rest of the UI is fast.
4. Always test with `prefers-reduced-motion` on: ambient loops stop,
   BlurText/AnimatedNumber render static, Motion transforms should be
   checked per component.

## Accessibility & performance rules applied

- `prefers-reduced-motion`: CSS ambient animations off; BlurText,
  AnimatedNumber, Starfield render static.
- AnimatedNumber/BlurText expose full text once via `aria-label`,
  animated fragments are `aria-hidden`.
- Spotlight is hover-only (`@media (hover:hover)`); keyboard users get
  the gold `:focus-visible` ring.
- Starfield: ≤70 particles, DPR cap, IntersectionObserver +
  visibility pause, single canvas, no layout thrash.
- Liquid glass degrades gracefully; no shader, no extra dependency.
- No hardcoded UI English added; all animated text comes from existing
  i18n copy. No fictional metrics introduced (existing `readers_display`
  untouched — removal is a separate P0 task in docs/TASKS.md).

## Files changed / created

Created: `src/utils/motion.ts`, `src/components/anim/AnimatedNumber.tsx`,
`BlurText.tsx`, `Starfield.tsx`, `LiquidGlass.tsx`, `Spotlight.tsx`,
`docs/UI_ANIMATION.md`.
Changed: `src/App.tsx`, `src/index.css`, `src/components/BottomNav.tsx`,
`AppHeader.tsx`, `HomeView.tsx`, `ZodiacBottomSheet.tsx`, `StoryReader.tsx`,
`TarotRitualStage.tsx`, `TarotCardVisual.tsx`, `WikiView.tsx`,
`SavedReadingsView.tsx`.
Dependencies added: **none**. `package.json` unchanged.
