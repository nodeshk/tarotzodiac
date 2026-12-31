import { useEffect, useRef, useState } from 'react'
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
  const [videoReady, setVideoReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const [videoAllowed, setVideoAllowed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [prevSrc, setPrevSrc] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const portraitSrc = expression
    ? `./images/characters/expressions/${character.id}-${expression}.jpg`
    : character.portrait_image
  const imgFailed = failedSrc === portraitSrc
  const base = portraitSrc.replace(/\.jpg$/, '')
  const webpSrcSet = `${base}-270.webp 270w, ${base}-540.webp 540w`
  const sizes =
    variant === 'avatar'
      ? '96px'
      : variant === 'story'
        ? '(max-width: 640px) 100vw, 560px'
        : priority
          ? '(max-width: 767px) 100vw, 640px'
          : '(max-width: 767px) 62vw, 220px'
  const living = variant !== 'avatar'
  /* Real-motion loop (2026-12-31): main/neutral/knowing-smile beats only;
     concerned/surprised keep expression stills. Static poster under
     reduced-motion / data-saver; src attached only near viewport. */
  const loopEligible =
    living && (!expression || expression === 'neutral' || expression === 'knowing-smile')
  const loopBase = `./videos/characters/${character.id}-loop`
  useEffect(() => {
    if (!loopEligible) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const update = () => setVideoAllowed(!mq.matches && !conn?.saveData)
    update()
    mq.addEventListener?.('change', update)
    return () => mq.removeEventListener?.('change', update)
  }, [loopEligible])
  useEffect(() => {
    const root = rootRef.current
    const video = videoRef.current
    if (!root || !video || !videoAllowed || videoFailed) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            if (!video.src) {
              // MP4 encodes smaller than VP9 for these loops; WebM fallback
              video.src = video.canPlayType('video/mp4; codecs="avc1.640028"')
                ? `${loopBase}.mp4`
                : `${loopBase}.webm`
            }
            video.play().catch(() => {})
          } else video.pause()
        }
      },
      { rootMargin: '120px', threshold: 0.05 },
    )
    io.observe(root)
    const onVis = () => { if (document.hidden) video.pause() }
    document.addEventListener('visibilitychange', onVis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [videoAllowed, videoFailed, loopBase])

  /* Expression crossfade: keep the previous face under the new one for
     650ms so story beats melt instead of hard-cutting. */
  const lastSrc = useRef(portraitSrc)
  useEffect(() => {
    if (lastSrc.current !== portraitSrc) {
      setPrevSrc(lastSrc.current)
      lastSrc.current = portraitSrc
      const id = window.setTimeout(() => setPrevSrc(null), 700)
      return () => window.clearTimeout(id)
    }
  }, [portraitSrc])

  /* Pointer parallax (hover-capable only): layers move at different
     depths via CSS vars — no React re-render per move. */
  const onPointerMove = (e: React.PointerEvent) => {
    const el = rootRef.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--tz-px', String(((e.clientX - r.left) / r.width - 0.5) * 2))
    el.style.setProperty('--tz-py', String(((e.clientY - r.top) / r.height - 0.5) * 2))
  }
  const onPointerLeave = () => {
    rootRef.current?.style.setProperty('--tz-px', '0')
    rootRef.current?.style.setProperty('--tz-py', '0')
  }

  const auraStyle = showAura
    ? {
        boxShadow:
          variant === 'avatar'
            ? `0 0 18px -2px ${character.accent_hex}66`
            : `0 0 42px -12px ${character.accent_hex}55`,
      }
    : undefined

  const imgProps = {
    alt: character.full_title,
    width: 540,
    height: expression ? 540 : 720,
    decoding: 'async' as const,
    draggable: false,
  }

  return (
    <div
      ref={rootRef}
      onPointerMove={living ? onPointerMove : undefined}
      onPointerLeave={living ? onPointerLeave : undefined}
      className={`tz-living relative overflow-hidden bg-[#141418] ${className}`}
      style={auraStyle}
    >
      {!imgFailed ? (
        <>
          {/* Depth layer: blurred, overscaled copy drifting opposite —
              hair/background parallax illusion from one static portrait */}
          {living && (
            <img
              src={`${base}-270.webp`}
              alt=""
              aria-hidden="true"
              width={270}
              height={expression ? 270 : 360}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="tz-living-bg absolute inset-0 h-full w-full object-cover object-top"
            />
          )}
          {prevSrc && (
            <img
              src={prevSrc.replace(/\.jpg$/, '-540.webp')}
              alt=""
              aria-hidden="true"
              width={540}
              height={720}
              decoding="async"
              draggable={false}
              className="tz-expression-out absolute inset-0 h-full w-full object-cover object-top"
            />
          )}
          {/* WebP srcset directly on img (picture+jpg src made some
              browsers fetch the JPG too); JPG is the onError fallback. */}
          <img
            key={portraitSrc}
            src={`${base}-540.webp`}
            srcSet={webpSrcSet}
            sizes={sizes}
            {...imgProps}
            onError={(e) => {
              const el = e.currentTarget
              if (!el.src.endsWith('.jpg')) { el.removeAttribute('srcset'); el.src = portraitSrc }
              else setFailedSrc(portraitSrc)
            }}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={`h-full w-full object-cover object-top ${living ? 'tz-living-main' : 'tz-avatar-breathe'}`}
          />
        </>
      ) : (
        <SvgMysticPortrait character={character} />
      )}

      {loopEligible && videoAllowed && !videoFailed && !imgFailed && (
        <video
          ref={videoRef}
          className={`tz-character-loop absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
          poster={`./videos/characters/${character.id}-loop-poster.webp`}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => { setVideoFailed(true); setVideoReady(false) }}
        />
      )}

      {/* Rim light + living glow + foil sweep + drifting sparkles */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${character.accent_hex}18, transparent 62%)`,
        }}
      />
      {living && (
        <>
          <div
            className="tz-glow-pulse pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${character.accent_hex}2e, transparent 58%)`,
            }}
          />
          <div className="tz-foil-sweep pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="tz-sparkles pointer-events-none absolute inset-0" aria-hidden="true" />
        </>
      )}
    </div>
  )
}
