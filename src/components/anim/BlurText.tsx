/**
 * BlurText — words resolve from blur/offset into place, staggered.
 * Pattern adapted from DavidHDev/react-bits BlurText/SplitText
 * (MIT + Commons Clause: used inside this product, not redistributed).
 * Splits by word (safe for EN/JA/zh-TW: CJK falls back to per-character
 * when there are no spaces). Full text exposed to screen readers once.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { EASE, staggerDelay } from '../../utils/motion'

interface BlurTextProps {
  text: string
  className?: string
  /** Seconds between units. Keep small for long CJK titles. */
  step?: number
}

export function BlurText({ text, className, step = 0.055 }: BlurTextProps) {
  const reduceMotion = useReducedMotion()
  if (reduceMotion) return <span className={className}>{text}</span>

  const hasSpaces = text.includes(' ')
  const units = hasSpaces ? text.split(/(\s+)/) : Array.from(text)

  return (
    <span className={className} role="img" aria-label={text}>
      <span aria-hidden="true">
        {units.map((unit, i) =>
          /^\s+$/.test(unit) ? (
            <span key={i}>{unit}</span>
          ) : (
            <motion.span
              key={`${i}-${unit}`}
              initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: 0.55,
                delay: staggerDelay(i, step, 0.5),
                ease: EASE.outExpo,
              }}
              className="inline-block will-change-[transform,filter,opacity]"
            >
              {unit}
            </motion.span>
          ),
        )}
      </span>
    </span>
  )
}
