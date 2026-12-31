/**
 * Starfield — lightweight canvas star particles.
 * Pattern adapted from Magic UI / React Bits particle backgrounds
 * (MIT / MIT+Commons Clause), rewritten for mobile budgets:
 * capped particle count, devicePixelRatio capped at 1.5, pauses when
 * the tab is hidden or the canvas is offscreen, static frame when
 * prefers-reduced-motion. Decorative only (aria-hidden).
 */
import { useEffect, useRef } from 'react'

interface StarfieldProps {
  className?: string
  /** Hard cap; actual count scales with area and stays below this. */
  maxStars?: number
}

export function Starfield({ className, maxStars = 70 }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let raf = 0
    let running = true
    let visible = true
    let width = 0
    let height = 0
    type Star = { x: number; y: number; r: number; phase: number; speed: number }
    let stars: Star[] = []

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(
        maxStars,
        Math.round((width * height) / 14000),
      )
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.5 + Math.random() * 1.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.9,
      }))
    }

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height)
      for (const star of stars) {
        const twinkle = reduceMotion
          ? 0.75
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(star.phase + time * 0.001 * star.speed))
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(226, 190, 116, ${(0.5 * twinkle).toFixed(3)})`
        ctx.fill()
      }
    }

    const loop = (time: number) => {
      if (!running) return
      if (visible && !document.hidden) draw(time)
      raf = requestAnimationFrame(loop)
    }

    resize()
    if (reduceMotion) {
      draw(0)
    } else {
      raf = requestAnimationFrame(loop)
    }

    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (reduceMotion) draw(0)
    })
    resizeObserver.observe(canvas)

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0 },
    )
    intersection.observe(canvas)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersection.disconnect()
    }
  }, [maxStars])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ pointerEvents: 'none' }}
    />
  )
}
