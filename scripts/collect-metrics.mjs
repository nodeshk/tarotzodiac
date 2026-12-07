#!/usr/bin/env node
/**
 * Collects optional anonymous feedback and click metrics from:
 * 1. GitHub Issues labeled `oracle-feedback` (zero-backend static site channel)
 * 2. Optional external telemetry webhook summary endpoint (`TELEMETRY_WEBHOOK_SUMMARY_URL`)
 *
 * Outputs an aggregated report to `docs/reasoning-logs/latest-metrics.json`
 * so the daily self-reasoning agent can ground its Critique -> Mutate loop in real user behavior.
 */

import fs from 'node:fs'
import path from 'node:path'

const REPO = process.env.GITHUB_REPOSITORY || 'nodeshk/tarotzodiac'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || ''
const WEBHOOK_SUMMARY_URL = process.env.TELEMETRY_WEBHOOK_SUMMARY_URL || ''
const WEBHOOK_AUTH_TOKEN = process.env.TELEMETRY_WEBHOOK_TOKEN || ''
const OUTPUT_PATH = path.resolve('docs/reasoning-logs/latest-metrics.json')

function extractJsonBlock(markdown) {
  if (!markdown) return null
  const match = markdown.match(/```json\s*([\s\S]*?)```/i)
  if (!match) return null
  try {
    return JSON.parse(match[1])
  } catch {
    return null
  }
}

async function fetchGithubFeedbackSignals() {
  if (!GITHUB_TOKEN) {
    return { signals: [], sourceStatus: 'skipped_no_token' }
  }

  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  const url = `https://api.github.com/repos/${REPO}/issues?labels=oracle-feedback&state=all&per_page=100&since=${encodeURIComponent(since)}`

  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'User-Agent': 'tarotzodiac-oracle-metrics-collector',
      },
    })

    if (!res.ok) {
      return { signals: [], sourceStatus: `github_http_${res.status}` }
    }

    const issues = await res.json()
    const signals = []
    for (const issue of issues) {
      if (issue.pull_request) continue
      const parsed = extractJsonBlock(issue.body)
      if (parsed && parsed.scenarioId) {
        signals.push({
          source: 'github_issue',
          issueNumber: issue.number,
          ...parsed,
        })
      }
    }
    return { signals, sourceStatus: 'ok' }
  } catch (err) {
    return { signals: [], sourceStatus: `github_error_${err.message}` }
  }
}

async function fetchWebhookMetrics() {
  if (!WEBHOOK_SUMMARY_URL) {
    return { signals: [], clicks: {}, sourceStatus: 'not_configured' }
  }

  try {
    const headers = { Accept: 'application/json' }
    if (WEBHOOK_AUTH_TOKEN) {
      headers.Authorization = `Bearer ${WEBHOOK_AUTH_TOKEN}`
    }
    const res = await fetch(WEBHOOK_SUMMARY_URL, { headers })
    if (!res.ok) {
      return { signals: [], clicks: {}, sourceStatus: `webhook_http_${res.status}` }
    }
    const data = await res.json()
    return {
      signals: Array.isArray(data.signals) ? data.signals : [],
      clicks: data.clicks && typeof data.clicks === 'object' ? data.clicks : {},
      sourceStatus: 'ok',
    }
  } catch (err) {
    return { signals: [], clicks: {}, sourceStatus: `webhook_error_${err.message}` }
  }
}

async function main() {
  const [gh, wh] = await Promise.all([
    fetchGithubFeedbackSignals(),
    fetchWebhookMetrics(),
  ])

  const allSignals = [...gh.signals, ...wh.signals]

  const localeBreakdown = { en: 0, ja: 0, 'zh-TW': 0 }
  const scenarioStats = {}
  const recentNotes = []

  for (const sig of allSignals) {
    if (sig.locale && Object.prototype.hasOwnProperty.call(localeBreakdown, sig.locale)) {
      localeBreakdown[sig.locale] += 1
    }

    const sid = sig.scenarioId
    if (sid) {
      if (!scenarioStats[sid]) {
        scenarioStats[sid] = {
          accurate: 0,
          clarity: 0,
          vague: 0,
          clicks: 0,
          completions: 0,
          shares: 0,
        }
      }
      if (sig.rating === 'accurate' || sig.rating === 'clarity' || sig.rating === 'vague') {
        scenarioStats[sid][sig.rating] += 1
      }
    }

    if (sig.sessionClicks && typeof sig.sessionClicks === 'object') {
      for (const [key, count] of Object.entries(sig.sessionClicks)) {
        const [eventScenarioId, eventType] = key.split(':')
        if (!eventScenarioId) continue
        if (!scenarioStats[eventScenarioId]) {
          scenarioStats[eventScenarioId] = {
            accurate: 0,
            clarity: 0,
            vague: 0,
            clicks: 0,
            completions: 0,
            shares: 0,
          }
        }
        const n = Number(count) || 0
        if (eventType === 'scenario_click') scenarioStats[eventScenarioId].clicks += n
        if (eventType === 'reading_complete') scenarioStats[eventScenarioId].completions += n
        if (eventType === 'share_click') scenarioStats[eventScenarioId].shares += n
      }
    }

    if (sig.note && typeof sig.note === 'string' && sig.note.trim()) {
      recentNotes.push({
        scenarioId: sid || 'unknown',
        locale: sig.locale || 'en',
        rating: sig.rating || null,
        note: sig.note.trim().slice(0, 240),
        submittedAt: sig.submittedAt || null,
      })
    }
  }

  for (const [sid, count] of Object.entries(wh.clicks)) {
    if (!scenarioStats[sid]) {
      scenarioStats[sid] = {
        accurate: 0,
        clarity: 0,
        vague: 0,
        clicks: 0,
        completions: 0,
        shares: 0,
      }
    }
    scenarioStats[sid].clicks += Number(count) || 0
  }

  const report = {
    collectedAt: new Date().toISOString(),
    windowDays: 14,
    repository: REPO,
    sources: {
      githubIssues: gh.sourceStatus,
      telemetryWebhook: wh.sourceStatus,
    },
    totalSignals: allSignals.length,
    localeBreakdown,
    scenarioStats,
    recentAnonymousNotes: recentNotes.slice(-25),
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true })
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf-8')
  console.log(
    `Collected ${report.totalSignals} anonymous signal(s) -> ${path.relative(process.cwd(), OUTPUT_PATH)}`,
  )
}

main().catch((err) => {
  console.error('Metrics collector failed:', err)
  process.exit(1)
})
