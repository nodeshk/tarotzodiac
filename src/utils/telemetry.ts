import type { FeedbackRating, Locale, TelemetryEvent } from '../types'
import { appendLocalTelemetry, loadLocalTelemetry } from './storage'

const GITHUB_REPO =
  (import.meta.env.VITE_GITHUB_REPO as string | undefined) || 'nodeshk/tarotzodiac'
const WEBHOOK_URL =
  (import.meta.env.VITE_TELEMETRY_WEBHOOK_URL as string | undefined) || ''

function sendWebhookBeacon(payload: Record<string, unknown>): boolean {
  if (!WEBHOOK_URL) return false
  try {
    const body = JSON.stringify(payload)
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      return navigator.sendBeacon(
        WEBHOOK_URL,
        new Blob([body], { type: 'application/json' }),
      )
    }
    void fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    })
    return true
  } catch {
    return false
  }
}

export function recordAnonymousEvent(
  type: TelemetryEvent['type'],
  scenarioId: string,
  locale: Locale,
  rating?: FeedbackRating,
): void {
  const event: TelemetryEvent = {
    type,
    scenarioId,
    locale,
    rating,
    timestamp: new Date().toISOString(),
  }
  appendLocalTelemetry(event)
  sendWebhookBeacon({
    source: 'tarotzodiac-web',
    ...event,
  })
}

export function submitAnonymousFeedback(params: {
  scenarioId: string
  scenarioTitle: string
  locale: Locale
  rating: FeedbackRating
  note: string
}): { sentToWebhook: boolean; githubIssueUrl: string } {
  recordAnonymousEvent('feedback_submit', params.scenarioId, params.locale, params.rating)

  const recentEvents = loadLocalTelemetry()
  const clickSummary = recentEvents.reduce<Record<string, number>>((acc, ev) => {
    const key = `${ev.scenarioId}:${ev.type}`
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {})

  const payload = {
    schema: 'tarotzodiac-oracle-signal/v1',
    scenarioId: params.scenarioId,
    locale: params.locale,
    rating: params.rating,
    note: params.note.trim().slice(0, 240) || null,
    sessionClicks: clickSummary,
    submittedAt: new Date().toISOString(),
  }

  const sentToWebhook = sendWebhookBeacon(payload)

  const title = `[oracle-feedback] ${params.scenarioId} (${params.rating} · ${params.locale})`
  const body = [
    'Anonymous TarotZodiac feedback signal for the daily self-reasoning workflow.',
    '',
    '```json',
    JSON.stringify(payload, null, 2),
    '```',
  ].join('\n')

  const githubIssueUrl = `https://github.com/${GITHUB_REPO}/issues/new?labels=oracle-feedback&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`

  return { sentToWebhook, githubIssueUrl }
}
