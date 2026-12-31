import { isTriggerId, type TriggerId } from '../data/triggers'
import type { Locale } from '../types'

/**
 * Deep links + UTM attribution (P0-3).
 *
 * Canonical link format (also documented in docs/AUDIT_P0.md):
 *   ./?scenario=<scenario-id>&lang=<en|ja|zh-TW>&trigger=<trigger-id>
 *     &utm_source=<platform>&utm_medium=video&utm_campaign=<batch>
 *     &utm_content=<video-id>
 *
 * Relative (`./?…`) on purpose: the same link shape survives the move off
 * GitHub Pages to the production domain (DEC-2026-007) — only the origin
 * changes, paths/params stay identical, so posted video links keep working
 * behind a redirect.
 */

export interface UtmParams {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
}

export interface DeepLinkParams {
  scenarioId: string | null
  locale: Locale | null
  trigger: TriggerId | null
  utm: UtmParams
}

export interface Attribution extends UtmParams {
  trigger?: TriggerId
  scenarioId?: string
  /** ISO timestamp of the first-touch capture. */
  capturedAt: string
}

const FIRST_TOUCH_KEY = 'tarotzodiac_attribution_first_v1'
const SESSION_KEY = 'tarotzodiac_attribution_session_v1'
const MAX_PARAM_LENGTH = 120

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const

function cleanParam(value: string | null): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim().slice(0, MAX_PARAM_LENGTH)
  return trimmed.length > 0 ? trimmed : undefined
}

export function parseLocaleParam(value: string | null): Locale | null {
  if (!value) return null
  const normalized = value.trim().toLowerCase()
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en'
  if (normalized === 'ja' || normalized.startsWith('ja-')) return 'ja'
  if (
    normalized === 'zh-tw' ||
    normalized === 'zh_tw' ||
    normalized === 'zhtw' ||
    normalized === 'zh-hant' ||
    normalized === 'zh_hant' ||
    normalized === 'tw'
  ) {
    return 'zh-TW'
  }
  return null
}

/** Pure parser — accepts a query string with or without the leading `?`. */
export function parseDeepLink(search: string): DeepLinkParams {
  const params = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search,
  )
  const utm: UtmParams = {}
  for (const key of UTM_KEYS) {
    const value = cleanParam(params.get(key))
    if (value) utm[key] = value
  }
  const triggerRaw = cleanParam(params.get('trigger'))
  return {
    scenarioId: cleanParam(params.get('scenario')) ?? null,
    locale: parseLocaleParam(params.get('lang')),
    trigger: isTriggerId(triggerRaw) ? triggerRaw : null,
    utm,
  }
}

function readStoredAttribution(
  storage: Storage | undefined,
  key: string,
): Attribution | null {
  try {
    const raw = storage?.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Attribution
    return parsed && typeof parsed.capturedAt === 'string' ? parsed : null
  } catch {
    return null
  }
}

/**
 * Capture attribution from the landing URL.
 * - Session copy: overwritten whenever a landing carries UTM/trigger, so
 *   analytics in this visit reflect the link that brought the user here.
 * - First-touch copy (localStorage): written once, never overwritten, so
 *   revenue can be credited to the original source (DEC-2026-007).
 * Returns the effective attribution for this session.
 */
export function captureAttribution(
  deepLink: DeepLinkParams,
  now: Date = new Date(),
): Attribution | null {
  const hasSignal =
    Object.keys(deepLink.utm).length > 0 || deepLink.trigger != null
  const sessionStorageRef =
    typeof window !== 'undefined' ? window.sessionStorage : undefined
  const localStorageRef =
    typeof window !== 'undefined' ? window.localStorage : undefined

  if (!hasSignal) {
    return (
      readStoredAttribution(sessionStorageRef, SESSION_KEY) ??
      readStoredAttribution(localStorageRef, FIRST_TOUCH_KEY)
    )
  }

  const attribution: Attribution = {
    ...deepLink.utm,
    ...(deepLink.trigger ? { trigger: deepLink.trigger } : {}),
    ...(deepLink.scenarioId ? { scenarioId: deepLink.scenarioId } : {}),
    capturedAt: now.toISOString(),
  }

  try {
    sessionStorageRef?.setItem(SESSION_KEY, JSON.stringify(attribution))
  } catch {
    // Storage may be unavailable (private mode); attribution is best-effort.
  }
  try {
    if (!readStoredAttribution(localStorageRef, FIRST_TOUCH_KEY)) {
      localStorageRef?.setItem(FIRST_TOUCH_KEY, JSON.stringify(attribution))
    }
  } catch {
    // Best-effort, see above.
  }
  return attribution
}

export function getSessionAttribution(): Attribution | null {
  if (typeof window === 'undefined') return null
  return (
    readStoredAttribution(window.sessionStorage, SESSION_KEY) ??
    readStoredAttribution(window.localStorage, FIRST_TOUCH_KEY)
  )
}

export function getFirstTouchAttribution(): Attribution | null {
  if (typeof window === 'undefined') return null
  return readStoredAttribution(window.localStorage, FIRST_TOUCH_KEY)
}

export interface ShareUrlOptions {
  scenarioId?: string
  locale?: Locale
  trigger?: TriggerId
  utm?: UtmParams
  /** Absolute origin+path to build on; omit for a relative `./?…` link. */
  baseUrl?: string
}

/**
 * Build a share/video URL. Relative by default (redirect-safe across the
 * GitHub Pages → production-domain move). Pass `baseUrl` (e.g.
 * `window.location.origin + window.location.pathname`) for an absolute link
 * to paste into a video description or share sheet.
 */
export function buildShareUrl(options: ShareUrlOptions = {}): string {
  const params = new URLSearchParams()
  if (options.scenarioId) params.set('scenario', options.scenarioId)
  if (options.locale) params.set('lang', options.locale)
  if (options.trigger) params.set('trigger', options.trigger)
  for (const key of UTM_KEYS) {
    const value = options.utm?.[key]
    if (value) params.set(key, value)
  }
  const query = params.toString()
  const base = options.baseUrl ?? './'
  if (!query) return base
  return `${base}${base.includes('?') ? '&' : '?'}${query}`
}

/** Absolute URL for the current page, for share sheets / share-card footer. */
export function buildCurrentShareUrl(options: ShareUrlOptions = {}): string {
  if (typeof window === 'undefined') return buildShareUrl(options)
  return buildShareUrl({
    ...options,
    baseUrl: `${window.location.origin}${window.location.pathname}`,
  })
}

/**
 * Reflect scenario/language in the address bar without a navigation, so a
 * copied URL is always a working deep link. Preserves existing UTM params.
 */
export function syncUrlToScenario(
  scenarioId: string | null,
  locale: Locale,
  trigger?: TriggerId | null,
): void {
  if (typeof window === 'undefined') return
  try {
    const url = new URL(window.location.href)
    if (scenarioId) url.searchParams.set('scenario', scenarioId)
    else url.searchParams.delete('scenario')
    url.searchParams.set('lang', locale)
    if (trigger) url.searchParams.set('trigger', trigger)
    window.history.replaceState(null, '', url.toString())
  } catch {
    // Non-fatal: deep-link sync is a convenience, never block the reading.
  }
}
