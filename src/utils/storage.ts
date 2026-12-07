import type { DailyDrawRecord, Locale, ReadingSession, TelemetryEvent } from '../types'

const READINGS_KEY = 'tarotzodiac_saved_readings_v1'
const USER_SIGN_KEY = 'tarotzodiac_user_sign_v1'
const DAILY_DRAW_KEY = 'tarotzodiac_daily_draw_v1'
const LOCALE_KEY = 'tarotzodiac_locale_v1'
const TELEMETRY_KEY = 'tarotzodiac_anon_telemetry_v1'

export function getTodayKey(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function loadSavedReadings(): ReadingSession[] {
  try {
    const raw = window.localStorage.getItem(READINGS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ReadingSession[]) : []
  } catch {
    return []
  }
}

export function saveReadingSession(session: ReadingSession): ReadingSession[] {
  const existing = loadSavedReadings().filter((item) => item.id !== session.id)
  const updated = [session, ...existing].slice(0, 40)
  try {
    window.localStorage.setItem(READINGS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota issues gracefully
  }
  return updated
}

export function deleteReadingSession(id: string): ReadingSession[] {
  const updated = loadSavedReadings().filter((item) => item.id !== id)
  try {
    window.localStorage.setItem(READINGS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota issues gracefully
  }
  return updated
}

export function loadLastUserSign(): string {
  try {
    return window.localStorage.getItem(USER_SIGN_KEY) ?? 'scorpio'
  } catch {
    return 'scorpio'
  }
}

export function saveLastUserSign(signId: string): void {
  try {
    window.localStorage.setItem(USER_SIGN_KEY, signId)
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_KEY)
    if (saved === 'en' || saved === 'ja' || saved === 'zh-TW') {
      return saved
    }
    const navLang = navigator.language.toLowerCase()
    if (navLang.startsWith('ja')) return 'ja'
    if (navLang.startsWith('zh')) return 'zh-TW'
    return 'en'
  } catch {
    return 'en'
  }
}

export function saveLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_KEY, locale)
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadTodayDailyDraw(): DailyDrawRecord | null {
  try {
    const raw = window.localStorage.getItem(DAILY_DRAW_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DailyDrawRecord
    if (parsed.date !== getTodayKey()) return null
    return parsed
  } catch {
    return null
  }
}

export function saveTodayDailyDraw(record: DailyDrawRecord): void {
  try {
    window.localStorage.setItem(DAILY_DRAW_KEY, JSON.stringify(record))
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadLocalTelemetry(): TelemetryEvent[] {
  try {
    const raw = window.localStorage.getItem(TELEMETRY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as TelemetryEvent[]) : []
  } catch {
    return []
  }
}

export function appendLocalTelemetry(event: TelemetryEvent): TelemetryEvent[] {
  const existing = loadLocalTelemetry()
  const updated = [...existing, event].slice(-120)
  try {
    window.localStorage.setItem(TELEMETRY_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota issues gracefully
  }
  return updated
}
