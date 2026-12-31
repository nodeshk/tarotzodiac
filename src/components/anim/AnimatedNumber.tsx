/**
 * AnimatedNumber — odometer-style digit transitions.
 * Pattern adapted from barvian/number-flow (MIT); implemented locally with
 * Motion so no dependency is added. Screen readers get the plain value.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EASE } from '../../utils/motion'

interface AnimatedNumberProps {
  value: number
  className?: string
  /** Format for display + aria-label. Defaults to locale integer. */
  format?: (value: number) => string
}

export function AnimatedNumber({ value, className, format }: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion()
  const text = format ? format(value) : String(value)

  if (reduceMotion) {
    return <span className={className}>{text}</span>
  }

  return (
    <span className={className} role="img" aria-label={text}>
      <span aria-hidden="true" className="inline-flex overflow-hidden tabular-nums">
        {text.split('').map((char, i) => {
          if (!/[0-9]/.test(char)) {
            return (
              <span key={`${i}-${char}`} className="inline-block">
                {char}
              </span>
            )
          }
          return (
            <span
              key={i}
              className="relative inline-block h-[1em] w-[0.62em] overflow-hidden"
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={char}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.38, ease: EASE.outExpo }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          )
        })}
      </span>
    </span>
  )
}
