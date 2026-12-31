/**
 * LiquidGlass — Apple-style liquid glass surface, lightweight local version.
 * Pattern informed by rdev/liquid-glass-react (MIT): refraction via SVG
 * displacement, frost, saturation, specular edge. Implemented with CSS
 * backdrop-filter + an SVG displacement filter instead of adding the
 * dependency (bundle + Safari/Firefox partial support). Degrades to a
 * frosted-glass blur where backdrop-filter:url() is unsupported.
 * Render <LiquidGlassDefs/> once near the app root.
 */
import type { ReactNode } from 'react'

export function LiquidGlassDefs() {
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0" focusable="false">
      <defs>
        <filter id="tz-liquid-glass" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale="14"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}

interface LiquidGlassProps {
  children: ReactNode
  className?: string
}

/** Wrap a surface (nav bar, sheet header) to give it the liquid-glass finish. */
export function LiquidGlass({ children, className = '' }: LiquidGlassProps) {
  return <div className={`liquid-glass ${className}`}>{children}</div>
}
