import type { Locale } from '../types'

/**
 * Verdict share-card image export (P0-6 / EXP-007).
 * Canvas-generated PNG, 1080×1350 (4:5 — feeds + stories-safe crop):
 * sign pair, the 3 drawn cards, one-line verdict, character name,
 * brand + deep link. No image assets or fonts are fetched: system serif
 * fallbacks keep export working offline and in every language.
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
}

export interface ShareCardInput {
  locale: Locale
  /** e.g. "♏ Scorpio × ♓ Pisces" or single sign label. */
  signPairLabel: string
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
    ctx.fillStyle = i % 9 === 0 ? accentHex : '#F7F2E8'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

export function renderVerdictShareCard(
  input: ShareCardInput,
): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = SHARE_CARD_WIDTH
  canvas.height = SHARE_CARD_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('Canvas 2D unavailable'))

  const W = SHARE_CARD_WIDTH
  const centerX = W / 2
  const margin = 84
  const contentWidth = W - margin * 2

  // Background: deep velvet gradient + accent glow + stars.
  const bg = ctx.createLinearGradient(0, 0, 0, SHARE_CARD_HEIGHT)
  bg.addColorStop(0, '#14111C')
  bg.addColorStop(0.55, '#0B0910')
  bg.addColorStop(1, '#08070B')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, SHARE_CARD_HEIGHT)
  const glow = ctx.createRadialGradient(centerX, 330, 40, centerX, 330, 560)
  glow.addColorStop(0, `${input.accentHex}33`)
  glow.addColorStop(1, 'transparent')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, 900)
  drawStars(ctx, input.accentHex)

  // Hairline frame.
  ctx.strokeStyle = 'rgba(226,190,116,0.4)'
  ctx.lineWidth = 2
  ctx.strokeRect(36, 36, W - 72, SHARE_CARD_HEIGHT - 72)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // Brand.
  ctx.fillStyle = '#E2BE74'
  ctx.font = `700 30px ${SANS}`
  ctx.fillText(BRAND_LINE[input.locale], centerX, 128)

  // Sign pair.
  ctx.fillStyle = '#F7F2E8'
  ctx.font = `600 54px ${SERIF}`
  ctx.fillText(input.signPairLabel, centerX, 208)

  // Scenario title.
  ctx.fillStyle = '#B8B0A4'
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
    ctx.fillStyle = 'rgba(18,16,22,0.92)'
    ctx.strokeStyle = `${input.accentHex}66`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x, panelY, panelW, panelH, 26)
    ctx.fill()
    ctx.stroke()

    const cx = x + panelW / 2
    ctx.fillStyle = '#E2BE74'
    ctx.font = `700 44px ${SERIF}`
    ctx.fillText(card.roman, cx, panelY + 84)

    ctx.fillStyle = '#F7F2E8'
    ctx.font = `600 37px ${SERIF}`
    const nameLines = wrapTextLines(
      card.name,
      panelW - 36,
      (s) => ctx.measureText(s).width,
      3,
    )
    drawCenteredLines(ctx, nameLines, cx, panelY + 168, 46)

    if (card.reversed) {
      ctx.fillStyle = '#F3DCA6'
      ctx.font = `600 26px ${SANS}`
      ctx.fillText(card.reversedLabel, cx, panelY + panelH - 92)
    }

    ctx.fillStyle = '#8A8174'
    ctx.font = `600 23px ${SANS}`
    const slotLines = wrapTextLines(
      card.slotLabel.toUpperCase(),
      panelW - 28,
      (s) => ctx.measureText(s).width,
      2,
    )
    drawCenteredLines(ctx, slotLines, cx, panelY + panelH - 48, 30)
  })

  // Verdict.
  let y = panelY + panelH + 92
  ctx.fillStyle = '#E2BE74'
  ctx.font = `700 27px ${SANS}`
  ctx.fillText(VERDICT_LABEL[input.locale], centerX, y)

  y += 66
  ctx.fillStyle = '#F7F2E8'
  ctx.font = `700 52px ${SERIF}`
  const verdictLines = wrapTextLines(
    input.verdictTitle,
    contentWidth,
    (s) => ctx.measureText(s).width,
    2,
  )
  y = drawCenteredLines(ctx, verdictLines, centerX, y, 62)

  y += 18
  ctx.fillStyle = '#CFC6B8'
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
  ctx.fillStyle = '#8A8174'
  ctx.font = `500 27px ${SANS}`
  ctx.fillText(input.linkLabel, centerX, SHARE_CARD_HEIGHT - 92)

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
