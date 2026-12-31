import type { TriggerId } from '../data/triggers'
import type { Locale } from '../types'
import { getSessionAttribution, type UtmParams } from './deepLink'

/**
 * Analytics event taxonomy (P0-4), matching
 * docs/MONETIZATION_AND_TRIGGER_PLAN.md §8: object-action, past-tense,
 * snake_case, parameterized — one event with properties, never one event
 * per scenario. Segment every funnel by language / trigger / scenario /
 * character / source.
 *
 * Privacy contract:
 * - No PII ever: no names, emails, free-text questions, or feedback notes
 *   are accepted here; string props are length-capped and known-PII keys
 *   are dropped defensively.
 * - Consent-aware: events always land in a capped on-device queue
 *   (localStorage) so instrumentation can be verified locally. They are
 *   sent to the existing telemetry webhook ONLY when
 *   `VITE_TELEMETRY_WEBHOOK_URL` is configured AND the user has granted
 *   analytics consent (`setAnalyticsConsent('granted')`). With consent
 *   'denied', nothing is queued or sent. Default (unset): local queue
 *   only — no network traffic.
 * - `anonymous_id` is persisted only after consent is granted; before
 *   that it is null. `session_id` is a per-tab random id (sessionStorage).
 * - A `tarotzodiac:analytics` CustomEvent is dispatched on window for
 *   local verification / future tag-manager wiring.
 */

export type AnalyticsEventName =
  | 'scenario_viewed'
  | 'trigger_chip_clicked'
  | 'reading_started'
  | 'ritual_card_picked'
  | 'reading_completed'
  | 'verdict_viewed'
  | 'share_card_exported'
  | 'share_card_shared'
  | 'saved_reading'
  | 'daily_draw'
  // P2 stubs — emitted by paywall/checkout when the paid layer ships.
  | 'paywall_viewed'
  | 'purchase_started'
  | 'purchase_completed'

export interface AnalyticsProps extends UtmParams {
  language?: Locale
  trigger?: TriggerId | string
  scenario_id?: string
  character_id?: string
  /** Where the action came from: home, trigger_chip, deep_link, saved… */
  source?: string
  user_sign?: string
  partner_sign?: string
  experiment_id?: string
  variant?: string
  [key: string]: string | number | boolean | null | undefined
}

export interface AnalyticsEvent {
  event: AnalyticsEventName
  timestamp: string
  anonymous_id: string | null
  session_id: string | null
  props: AnalyticsProps
}

export type AnalyticsConsent = 'granted' | 'denied' | 'unset'

const CONSENT_KEY = 'tarotzodiac_analytics_consent_v1'
const QUEUE_KEY = 'tarotzodiac_analytics_queue_v1'
const ANON_ID_KEY = 'tarotzodiac_anonymous_id_v1'
const SESSION_ID_KEY = 'tarotzodiac_session_id_v1'
const QUEUE_CAP = 200
const MAX_STRING_LENGTH = 120

/** Keys that must never leave the device, dropped even if passed by mistake. */
const BLOCKED_PROP_KEYS = new Set([
  'name',
  'email',
  'note',
  'question',
  'feedback',
  'nickname',
  'birthdate',
  'phone',
])

const WEBHOOK_URL =
  (typeof import.meta !== 'undefined' &&
    (import.meta.env?.VITE_TELEMETRY_WEBHOOK_URL as string | undefined)) ||
  ''

function randomId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  }
}

export function getAnalyticsConsent(): AnalyticsConsent {
  try {
    const saved = window.localStorage.getItem(CONSENT_KEY)
    if (saved === 'granted' || saved === 'denied') return saved
  } catch {
    // Storage unavailable — treat as unset (local queue only).
  }
  return 'unset'
}

export function setAnalyticsConsent(consent: 'granted' | 'denied'): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, consent)
    if (consent === 'denied') {
      window.localStorage.removeItem(QUEUE_KEY)
      window.localStorage.removeItem(ANON_ID_KEY)
    }
  } catch {
    // Best-effort; consent state also lives in the caller's UI.
  }
}

function getAnonymousId(consent: AnalyticsConsent): string | null {
  if (consent !== 'granted') return null
  try {
    let id = window.localStorage.getItem(ANON_ID_KEY)
    if (!id) {
      id = randomId()
      window.localStorage.setItem(ANON_ID_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

function getSessionId(): string | null {
  try {
    let id = window.sessionStorage.getItem(SESSION_ID_KEY)
    if (!id) {
      id = randomId()
      window.sessionStorage.setItem(SESSION_ID_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

export function sanitizeProps(props: AnalyticsProps): AnalyticsProps {
  const clean: AnalyticsProps = {}
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue
    if (BLOCKED_PROP_KEYS.has(key.toLowerCase())) continue
    clean[key] =
      typeof value === 'string' ? value.slice(0, MAX_STRING_LENGTH) : value
  }
  return clean
}

export function loadAnalyticsQueue(): AnalyticsEvent[] {
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as AnalyticsEvent[]) : []
  } catch {
    return []
  }
}

function appendToQueue(event: AnalyticsEvent): void {
  try {
    const updated = [...loadAnalyticsQueue(), event].slice(-QUEUE_CAP)
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(updated))
  } catch {
    // Quota/private-mode: analytics must never break the reading.
  }
}

function sendToWebhook(event: AnalyticsEvent): void {
  if (!WEBHOOK_URL) return
  try {
    const body = JSON.stringify({ source: 'tarotzodiac-web', ...event })
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(
        WEBHOOK_URL,
        new Blob([body], { type: 'application/json' }),
      )
      return
    }
    void fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    })
  } catch {
    // Fire-and-forget.
  }
}

/**
 * Record one funnel event. Attribution (UTM + trigger from the landing
 * link) is merged automatically; explicit props win over attribution.
 * Returns the recorded event, or null when consent is denied.
 */
export function track(
  event: AnalyticsEventName,
  props: AnalyticsProps = {},
): AnalyticsEvent | null {
  if (typeof window === 'undefined') return null
  const consent = getAnalyticsConsent()
  if (consent === 'denied') return null

  const attribution = getSessionAttribution()
  const merged: AnalyticsProps = {
    ...(attribution
      ? {
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.utm_campaign,
          utm_content: attribution.utm_content,
          utm_term: attribution.utm_term,
          trigger: attribution.trigger,
          source: attribution.utm_source,
        }
      : {}),
    ...props,
  }

  const recorded: AnalyticsEvent = {
    event,
    timestamp: new Date().toISOString(),
    anonymous_id: getAnonymousId(consent),
    session_id: getSessionId(),
    props: sanitizeProps(merged),
  }

  appendToQueue(recorded)
  try {
    window.dispatchEvent(
      new CustomEvent('tarotzodiac:analytics', { detail: recorded }),
    )
  } catch {
    // CustomEvent unavailable — queue above is the record.
  }
  if (consent === 'granted') sendToWebhook(recorded)
  return recorded
}

// --- P2 paywall / purchase stubs -------------------------------------------
// Typed now so the taxonomy is complete before the paid layer exists
// (P2-2/P2-3). Call sites land with the paywall UI; do not emit these
// from free surfaces.

export function trackPaywallViewed(props: AnalyticsProps = {}): void {
  track('paywall_viewed', props)
}

export function trackPurchaseStarted(props: AnalyticsProps = {}): void {
  track('purchase_started', props)
}

export function trackPurchaseCompleted(props: AnalyticsProps = {}): void {
  track('purchase_completed', props)
}
