import type { Locale, TarotSuit } from '../types'
import {
  backgroundSrc,
  majorArtSrc,
  MINOR_BG_SRC,
  suitEmblemSrc,
  zodiacIconSrc,
} from './cardArt'

/**
 * Verdict share-card image export (P0-6 / EXP-007).
 * Canvas-generated PNG, 1080x1350 (4:5, per Direction C share spec):
 * navy/gold bg-verdict texture, double gold frame, sign icons, the 3
 * drawn cards with v3 photoreal artwork, one-line verdict, character name, brand +
 * deep link. Art loads same-origin; any failed image falls back to the
 * text panel so export still works offline. All text is drawn in code
 * (EN/JA/zh-TW), never baked into art.
 */

export const SHARE_CARD_WIDTH = 1080
export const SHARE_CARD_HEIGHT = 1350

export interface ShareCardCard {
  /** Slot label, already localized (You / Their Hidden Emotion / Outcome). */
  slotLabel: string
  /** Card name, already localized. */
  name: string
  roman: string
  reversed: boolean
  reversedLabel: string
  /** For C artwork lookup; optional so text-only callers still work. */
  cardId?: string
  suit?: TarotSuit
  number?: number
}

export interface ShareCardSign {
  id: string
  name: string
}

export interface ShareCardInput {
  locale: Locale
  /** e.g. "Scorpio × Pisces" or single sign label (text fallback). */
  signPairLabel: string
  /** Sign icons drawn beside the label when provided. */
  signs?: ShareCardSign[]
  scenarioTitle: string
  characterName: string
  characterTitle: string
  accentHex: string
  cards: ShareCardCard[]
  verdictTitle: string
  verdictSummary: string
  /** Display link printed on the card, e.g. host + path (no scheme needed). */
  linkLabel: string
}

const BRAND_LINE: Record<Locale, string> = {
  en: 'TAROTZODIAC — MIDNIGHT ARCANA',
  ja: 'TAROTZODIAC — 真夜中のアルカナ',
  'zh-TW': 'TAROTZODIAC — 午夜塔羅星盤',
}

const VERDICT_LABEL: Record<Locale, string> = {
  en: 'VERDICT',
  ja: '最終神託',
  'zh-TW': '最終結論',
}

const SERIF =
  '"Cormorant Garamond","Noto Serif JP","Noto Serif TC",Georgia,serif'
const SANS = '"Plus Jakarta Sans","Noto Sans JP","Noto Sans TC",sans-serif'

/** First sentence of the verdict summary, capped — the quotable one-liner. */
export function oneLineVerdict(summary: string, maxLength = 140): string {
  const trimmed = summary.trim().replace(/\s+/g, ' ')
  const sentenceEnd = trimmed.search(/[.!?。！？]/)
  const first =
    sentenceEnd > 12 ? trimmed.slice(0, sentenceEnd + 1) : trimmed
  if (first.length <= maxLength) return first
  return `${first.slice(0, maxLength - 1).trimEnd()}…`
}

/**
 * Greedy wrap that works for both spaced and CJK text: breaks on spaces
 * when present, otherwise per character. `measure` is injected so the
 * logic is unit-testable without a canvas.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  measure: (s: string) => number,
  maxLines = 4,
): string[] {
  const tokens = text.includes(' ') ? text.split(/(\s+)/) : [...text]
  const lines: string[] = []
  let current = ''
  for (const token of tokens) {
    if (current && measure(current + token) > maxWidth) {
      lines.push(current.trim())
      current = token.trimStart()
      if (lines.length === maxLines) break
    } else {
      current += token
    }
  }
  if (lines.length < maxLines && current.trim()) lines.push(current.trim())
  if (lines.length === maxLines) {
    const consumed = lines.join('').replace(/\s/g, '').length
    const total = text.replace(/\s/g, '').length
    if (consumed < total) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/…$/, '')}…`
    }
  }
  return lines
}

function drawCenteredLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  centerX: number,
  startY: number,
  lineHeight: number,
): number {
  lines.forEach((line, i) => {
    ctx.fillText(line, centerX, startY + i * lineHeight)
  })
  return startY + lines.length * lineHeight
}

/** Deterministic starfield so exports look consistent (no Math.random). */
function drawStars(ctx: CanvasRenderingContext2D, accentHex: string): void {
  let seed = 20261231
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
  for (let i = 0; i < 130; i++) {
    const x = next() * SHARE_CARD_WIDTH
    const y = next() * SHARE_CARD_HEIGHT
    const r = next() * 2.1 + 0.5
    ctx.globalAlpha = 0.16 + next() * 0.5
    ctx.fillStyle = i % 9 === 0 ? accentHex : '#FFF6E0'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const dw = img.naturalWidth * scale
  const dh = img.naturalHeight * scale
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  ctx.restore()
}

export async function renderVerdictShareCard(
  input: ShareCardInput,
): Promise<Blob> {
  // Load v3 artwork up front; nulls degrade to text panels below.
  const [bgImg, minorBgImg, signImgs, cardImgs] = await Promise.all([
    loadImage(backgroundSrc('verdict')),
    loadImage(MINOR_BG_SRC),
    Promise.all((input.signs ?? []).map((sign) => loadImage(zodiacIconSrc(sign.id)))),
    Promise.all(
      input.cards.slice(0, 3).map((card) => {
        const src =
          card.cardId && card.suit
            ? (majorArtSrc({ id: card.cardId, suit: card.suit }) ??
              suitEmblemSrc(card.suit))
            : null
        return src ? loadImage(src) : Promise.resolve(null)
      }),
    ),
  ])
  try {
    await document.fonts.ready
  } catch {
    // Font readiness is best-effort; canvas falls back to system serif.
  }
  const canvas = document.createElement('canvas')
  canvas.width = SHARE_CARD_WIDTH
  canvas.height = SHARE_CARD_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('Canvas 2D unavailable'))

  const W = SHARE_CARD_WIDTH
  const centerX = W / 2
  const margin = 84
  const contentWidth = W - margin * 2

  // Background: C navy gradient, then bg-verdict texture over it.
  const bg = ctx.createLinearGradient(0, 0, 0, SHARE_CARD_HEIGHT)
  bg.addColorStop(0, '#0E1738')
  bg.addColorStop(0.55, '#0A1128')
  bg.addColorStop(1, '#070816')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, SHARE_CARD_HEIGHT)
  if (bgImg) {
    // Crop the left portion so the verdict texture's centre seam (spec:
    // share card has no seam) falls outside the frame.
    ctx.drawImage(
      bgImg,
      0,
      0,
      bgImg.naturalWidth * 0.62,
      bgImg.naturalHeight,
      0,
      0,
      W,
      SHARE_CARD_HEIGHT,
    )
    // Navy scrim: spec wants the verdict recipe without its centre seam
    // and text never sits on the lightest glow.
    ctx.fillStyle = 'rgba(10,17,40,0.62)'
    ctx.fillRect(0, 0, W, SHARE_CARD_HEIGHT)
  }
  const glow = ctx.createRadialGradient(centerX, 330, 40, centerX, 330, 560)
  glow.addColorStop(0, `${input.accentHex}33`)
  glow.addColorStop(1, 'transparent')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, 900)
  drawStars(ctx, input.accentHex)

  // Double gold frame (share spec: outer inset 36 r36, inner inset 56 r28).
  ctx.strokeStyle = '#E8C476'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.roundRect(36, 36, W - 72, SHARE_CARD_HEIGHT - 72, 36)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(246,226,168,0.6)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(56, 56, W - 112, SHARE_CARD_HEIGHT - 112, 28)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // Brand.
  ctx.fillStyle = '#F6E2A8'
  ctx.font = `700 30px ${SANS}`
  ctx.fillText(BRAND_LINE[input.locale], centerX, 128)

  // Sign pair: C zodiac icons flanking the label when available.
  ctx.fillStyle = '#FFF6E0'
  ctx.font = `600 54px ${SERIF}`
  ctx.fillText(input.signPairLabel, centerX, 208)
  const labelW = ctx.measureText(input.signPairLabel).width
  signImgs.forEach((img, i) => {
    if (!img) return
    const size = 72
    const x =
      signImgs.length > 1 && i === 1
        ? centerX + labelW / 2 + 24
        : centerX - labelW / 2 - 24 - size
    ctx.drawImage(img, x, 208 - size + 14, size, size)
  })

  // Scenario title.
  ctx.fillStyle = '#B9C2D8'
  ctx.font = `italic 500 36px ${SERIF}`
  const titleLines = wrapTextLines(
    input.scenarioTitle,
    contentWidth,
    (s) => ctx.measureText(s).width,
    2,
  )
  drawCenteredLines(ctx, titleLines, centerX, 268, 46)

  // Three card panels.
  const panelGap = 28
  const panelW = (contentWidth - panelGap * 2) / 3
  const panelH = 400
  const panelY = 392
  input.cards.slice(0, 3).forEach((card, i) => {
    const x = margin + i * (panelW + panelGap)
    ctx.fillStyle = 'rgba(14,23,56,0.92)'
    ctx.strokeStyle = 'rgba(232,196,118,0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x, panelY, panelW, panelH, 26)
    ctx.fill()
    ctx.stroke()

    const cx = x + panelW / 2
    const art = cardImgs[i]
    if (art) {
      // v3 artwork fills the panel top; text sits below it.
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x + 10, panelY + 10, panelW - 20, 196, 18)
      ctx.clip()
      if (card.suit === 'Major Arcana') {
        if (card.reversed) {
          ctx.translate(cx, panelY + 108)
          ctx.rotate(Math.PI)
          ctx.translate(-cx, -(panelY + 108))
        }
        drawCover(ctx, art, x + 10, panelY + 10, panelW - 20, 196)
      } else {
        ctx.fillStyle = '#0D1021'
        ctx.fillRect(x + 10, panelY + 10, panelW - 20, 196)
        if (minorBgImg) drawCover(ctx, minorBgImg, x + 10, panelY + 10, panelW - 20, 196)
        const emblem = card.number && card.number >= 11 ? 176 : 156
        // Screen blend drops the emblem's black ground over the velvet bg.
        ctx.globalCompositeOperation = 'screen'
        ctx.drawImage(art, cx - emblem / 2, panelY + 108 - emblem / 2, emblem, emblem)
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.restore()
    }
    ctx.fillStyle = '#E8C476'
    ctx.font = `700 40px ${SERIF}`
    ctx.fillText(card.roman, cx, panelY + (art ? 248 : 84))

    ctx.fillStyle = '#FFF6E0'
    ctx.font = `600 34px ${SERIF}`
    const nameLines = wrapTextLines(
      card.name,
      panelW - 36,
      (s) => ctx.measureText(s).width,
      art ? 2 : 3,
    )
    drawCenteredLines(ctx, nameLines, cx, panelY + (art ? 292 : 168), 42)

    if (card.reversed) {
      ctx.fillStyle = '#F3DCA6'
      ctx.font = `600 26px ${SANS}`
      // Reversed badge rides on the art corner so it never collides
      // with a two-line name or the slot label.
      if (art) {
        ctx.font = `700 22px ${SANS}`
        const badgeW = ctx.measureText(card.reversedLabel).width + 28
        ctx.fillStyle = 'rgba(10,17,40,0.85)'
        ctx.beginPath()
        ctx.roundRect(x + panelW - badgeW - 18, panelY + 18, badgeW, 36, 18)
        ctx.fill()
        ctx.fillStyle = '#F3C6D2'
        ctx.fillText(card.reversedLabel, x + panelW - badgeW / 2 - 18, panelY + 43)
      } else {
        ctx.fillText(card.reversedLabel, cx, panelY + panelH - 92)
      }
    }

    ctx.fillStyle = '#B9C2D8'
    ctx.font = `600 23px ${SANS}`
    const slotLines = wrapTextLines(
      card.slotLabel.toUpperCase(),
      panelW - 28,
      (s) => ctx.measureText(s).width,
      2,
    )
    drawCenteredLines(ctx, slotLines, cx, panelY + panelH - 24 - (slotLines.length - 1) * 30, 30)
  })

  // Verdict.
  let y = panelY + panelH + 92
  ctx.fillStyle = '#E8C476'
  ctx.font = `700 27px ${SANS}`
  ctx.fillText(VERDICT_LABEL[input.locale], centerX, y)

  y += 66
  ctx.fillStyle = '#FFF6E0'
  ctx.font = `700 52px ${SERIF}`
  const verdictLines = wrapTextLines(
    input.verdictTitle,
    contentWidth,
    (s) => ctx.measureText(s).width,
    2,
  )
  y = drawCenteredLines(ctx, verdictLines, centerX, y, 62)

  y += 18
  ctx.fillStyle = '#B9C2D8'
  ctx.font = `italic 500 35px ${SERIF}`
  const summaryLines = wrapTextLines(
    oneLineVerdict(input.verdictSummary),
    contentWidth - 40,
    (s) => ctx.measureText(s).width,
    3,
  )
  drawCenteredLines(ctx, summaryLines, centerX, y, 47)

  // Footer: character + link.
  ctx.fillStyle = input.accentHex
  ctx.font = `600 31px ${SANS}`
  ctx.fillText(
    `${input.characterName} · ${input.characterTitle}`,
    centerX,
    SHARE_CARD_HEIGHT - 142,
  )
  ctx.fillStyle = '#A8D8EA'
  const displayLink = input.linkLabel.split('?')[0]
  let linkSize = 27
  ctx.font = `500 ${linkSize}px ${SANS}`
  while (ctx.measureText(displayLink).width > contentWidth && linkSize > 17) {
    linkSize -= 1
    ctx.font = `500 ${linkSize}px ${SANS}`
  }
  ctx.fillText(displayLink, centerX, SHARE_CARD_HEIGHT - 92)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Share-card export failed'))
    }, 'image/png')
  })
}

export type ShareCardOutcome = 'shared' | 'downloaded' | 'cancelled'

/**
 * Share via Web Share API (with file) when available; otherwise download
 * the PNG. Returns what actually happened so analytics stays honest.
 */
export async function shareOrDownloadCard(
  blob: Blob,
  filename: string,
  shareTitle: string,
  shareText: string,
): Promise<ShareCardOutcome> {
  const file = new File([blob], filename, { type: 'image/png' })
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean
  }
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ title: shareTitle, text: shareText, files: [file] })
      return 'shared'
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled'
      }
      // Fall through to download on any other share failure.
    }
  }
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'downloaded'
}
