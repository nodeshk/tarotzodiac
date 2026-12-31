#!/usr/bin/env node
/**
 * P0 verification harness (no test framework dependency).
 * Transpiles the pure TS utils with the project's own TypeScript, stubs
 * window/localStorage/sessionStorage, and asserts:
 *  - deep-link parsing (scenario/lang/trigger/UTM, invalid values)
 *  - share-URL building (relative + absolute, redirect-safe shape)
 *  - UTM first-touch vs session attribution
 *  - analytics taxonomy: queueing, consent denied/granted, PII dropping,
 *    attribution merge, paywall/purchase stubs
 *  - trigger chips map to real scenarios in all 3 languages
 *  - share-card text helpers (one-line verdict, CJK/space wrapping)
 * Run: npm run test:p0
 */
import assert from 'node:assert'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tz-p0-test-'))
const buildDir = path.join(tmp, 'build')

// Transpile the pure utils with the project tsc (TypeScript 7 ships no JS
// transpile API). Type-only imports are erased; value imports between the
// utils are rewritten to flat .mjs names below.
execFileSync(
  process.execPath,
  [
    path.join(root, 'node_modules/typescript/bin/tsc'),
    'src/data/triggers.ts',
    'src/utils/deepLink.ts',
    'src/utils/analytics.ts',
    'src/utils/shareCard.ts',
    'src/utils/cardArt.ts',
    '--outDir', buildDir,
    '--module', 'esnext',
    '--target', 'es2022',
    '--moduleResolution', 'bundler',
    '--skipLibCheck',
    '--ignoreConfig',
    '--types', 'vite/client',
  ],
  { cwd: root, stdio: 'pipe' },
)

function emitFlat(relPath, outName, rewrites = {}) {
  let text = fs.readFileSync(path.join(buildDir, relPath), 'utf-8')
  for (const [from, to] of Object.entries(rewrites)) {
    text = text.replaceAll(from, to)
  }
  fs.writeFileSync(path.join(tmp, outName), text)
}

emitFlat('data/triggers.js', 'triggers.mjs')
emitFlat('utils/deepLink.js', 'deepLink.mjs', {
  '../data/triggers': './triggers.mjs',
})
emitFlat('utils/analytics.js', 'analytics.mjs', {
  './deepLink': './deepLink.mjs',
  // Node has no import.meta.env; app code optional-chains it, but the
  // bare reference still needs a plain object under Node.
  'import.meta.env': '({})',
  'import.meta': '({})',
})
emitFlat('utils/cardArt.js', 'cardArt.mjs', {
  'import.meta.env': "({ BASE_URL: './' })",
})
emitFlat('utils/shareCard.js', 'shareCard.mjs', {
  './cardArt': './cardArt.mjs',
})

// --- Browser stubs ----------------------------------------------------------
function makeStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  }
}
const localStorage = makeStorage()
const sessionStorage = makeStorage()
const dispatched = []
globalThis.window = {
  localStorage,
  sessionStorage,
  dispatchEvent: (event) => dispatched.push(event),
  location: { origin: 'https://example.github.io', pathname: '/tarotzodiac/', search: '', href: 'https://example.github.io/tarotzodiac/' },
  history: { replaceState: () => {} },
}
globalThis.CustomEvent = class CustomEvent {
  constructor(type, init) {
    this.type = type
    this.detail = init?.detail
  }
}

const deepLink = await import(pathToFileURL(path.join(tmp, 'deepLink.mjs')))
const analytics = await import(pathToFileURL(path.join(tmp, 'analytics.mjs')))
const shareCard = await import(pathToFileURL(path.join(tmp, 'shareCard.mjs')))
const triggers = await import(pathToFileURL(path.join(tmp, 'triggers.mjs')))

let passed = 0
function check(name, fn) {
  fn()
  passed += 1
  console.log(`ok - ${name}`)
}

// --- Deep links -------------------------------------------------------------
check('parseDeepLink: full video link', () => {
  const parsed = deepLink.parseDeepLink(
    '?scenario=should-i-text-first&lang=ja&trigger=should-i-text&utm_source=tiktok&utm_medium=video&utm_campaign=batch1&utm_content=ja-03',
  )
  assert.equal(parsed.scenarioId, 'should-i-text-first')
  assert.equal(parsed.locale, 'ja')
  assert.equal(parsed.trigger, 'should-i-text')
  assert.equal(parsed.utm.utm_source, 'tiktok')
  assert.equal(parsed.utm.utm_content, 'ja-03')
})

check('parseDeepLink: invalid lang/trigger ignored, zh variants', () => {
  const bad = deepLink.parseDeepLink('?scenario=x&lang=fr&trigger=nope')
  assert.equal(bad.locale, null)
  assert.equal(bad.trigger, null)
  assert.equal(deepLink.parseDeepLink('?lang=zh-TW').locale, 'zh-TW')
  assert.equal(deepLink.parseDeepLink('?lang=zh_hant').locale, 'zh-TW')
  assert.equal(deepLink.parseDeepLink('').scenarioId, null)
})

check('buildShareUrl: relative redirect-safe + absolute', () => {
  const rel = deepLink.buildShareUrl({
    scenarioId: 'new-year-love-forecast',
    locale: 'zh-TW',
    trigger: 'silence',
    utm: { utm_source: 'youtube', utm_medium: 'video', utm_campaign: 'batch1', utm_content: 'zh-01' },
  })
  assert.ok(rel.startsWith('./?scenario=new-year-love-forecast&lang=zh-TW'))
  assert.ok(rel.includes('utm_source=youtube'))
  const abs = deepLink.buildShareUrl({
    scenarioId: 'ex-midnight-thoughts',
    locale: 'en',
    baseUrl: 'https://example.github.io/tarotzodiac/',
  })
  assert.equal(
    abs,
    'https://example.github.io/tarotzodiac/?scenario=ex-midnight-thoughts&lang=en',
  )
  // Round-trip: built link parses back to the same params.
  const roundTrip = deepLink.parseDeepLink(rel.slice(2))
  assert.equal(roundTrip.scenarioId, 'new-year-love-forecast')
  assert.equal(roundTrip.locale, 'zh-TW')
  assert.equal(roundTrip.trigger, 'silence')
})

check('attribution: first-touch sticks, session updates', () => {
  const first = deepLink.captureAttribution(
    deepLink.parseDeepLink('?utm_source=tiktok&utm_medium=video&trigger=ex'),
  )
  assert.equal(first.utm_source, 'tiktok')
  const second = deepLink.captureAttribution(
    deepLink.parseDeepLink('?utm_source=youtube&utm_medium=video'),
  )
  assert.equal(second.utm_source, 'youtube', 'session reflects latest link')
  assert.equal(
    deepLink.getFirstTouchAttribution().utm_source,
    'tiktok',
    'first-touch never overwritten',
  )
  assert.equal(deepLink.getSessionAttribution().utm_source, 'youtube')
})

// --- Analytics --------------------------------------------------------------
check('analytics: default consent queues locally, merges attribution', () => {
  const event = analytics.track('trigger_chip_clicked', {
    language: 'ja',
    trigger: 'should-i-text',
    scenario_id: 'should-i-text-first',
    experiment_id: 'EXP-001',
  })
  assert.equal(event.event, 'trigger_chip_clicked')
  assert.equal(event.props.utm_source, 'youtube', 'attribution merged')
  assert.equal(event.anonymous_id, null, 'no persisted id before consent')
  assert.ok(event.session_id)
  assert.equal(analytics.loadAnalyticsQueue().length, 1)
  assert.equal(dispatched.length, 1)
  assert.equal(dispatched[0].type, 'tarotzodiac:analytics')
})

check('analytics: PII keys dropped, strings capped', () => {
  const event = analytics.track('reading_completed', {
    language: 'en',
    scenario_id: 'ex-midnight-thoughts',
    email: 'someone@example.com',
    note: 'private free text',
    source: 'x'.repeat(300),
  })
  assert.equal(event.props.email, undefined)
  assert.equal(event.props.note, undefined)
  assert.equal(event.props.source.length, 120)
})

check('analytics: denied consent records nothing and clears queue', () => {
  analytics.setAnalyticsConsent('denied')
  assert.equal(analytics.loadAnalyticsQueue().length, 0)
  assert.equal(analytics.track('verdict_viewed', { language: 'en' }), null)
  assert.equal(analytics.loadAnalyticsQueue().length, 0)
})

check('analytics: granted consent gets anonymous_id; P2 stubs emit', () => {
  analytics.setAnalyticsConsent('granted')
  analytics.trackPaywallViewed({ language: 'zh-TW', scenario_id: 'ex-midnight-thoughts' })
  analytics.trackPurchaseStarted({ language: 'zh-TW' })
  analytics.trackPurchaseCompleted({ language: 'zh-TW', value: 149, currency: 'TWD' })
  const queue = analytics.loadAnalyticsQueue()
  assert.deepEqual(
    queue.map((e) => e.event),
    ['paywall_viewed', 'purchase_started', 'purchase_completed'],
  )
  assert.ok(queue[0].anonymous_id)
  assert.equal(queue[0].anonymous_id, queue[2].anonymous_id)
})

// --- Trigger chips ----------------------------------------------------------
check('trigger chips: 6 chips, real scenarios, 3 languages each', () => {
  const scenarios = JSON.parse(
    fs.readFileSync(path.join(root, 'src/data/scenarios.json'), 'utf-8'),
  )
  const ids = new Set(scenarios.map((s) => s.id))
  assert.equal(triggers.TRIGGER_CHIPS.length, 6)
  for (const chip of triggers.TRIGGER_CHIPS) {
    assert.ok(ids.has(chip.scenarioId), `${chip.id} -> ${chip.scenarioId}`)
    for (const locale of ['en', 'ja', 'zh-TW']) {
      assert.ok(chip.labels[locale]?.trim(), `${chip.id} label ${locale}`)
    }
  }
  assert.ok(ids.has('new-year-love-forecast'))
  assert.ok(ids.has('should-i-text-first'))
  for (const s of scenarios) {
    assert.ok(!('readers_today' in s), `${s.id} has no fictional count`)
    assert.ok(!('readers_display' in s), `${s.id} has no fictional display`)
  }
})

// --- Share-card helpers -----------------------------------------------------
check('share card: one-line verdict + wrapping (EN + CJK)', () => {
  assert.equal(
    shareCard.oneLineVerdict('Silence is not closure. It is a pause that protects pride.'),
    'Silence is not closure.',
  )
  const measure = (s) => [...s].length * 10
  const en = shareCard.wrapTextLines('the silence breaks when pride rests', 120, measure, 3)
  assert.ok(en.length >= 2 && en.every((l) => measure(l) <= 130))
  const ja = shareCard.wrapTextLines('沈黙は終わりではなく、プライドを守る間である', 120, measure, 3)
  assert.ok(ja.length >= 2)
  assert.equal(shareCard.SHARE_CARD_WIDTH, 1080)
  assert.equal(shareCard.SHARE_CARD_HEIGHT, 1350)
})

console.log(`\nAll ${passed} P0 checks passed.`)
fs.rmSync(tmp, { recursive: true, force: true })
