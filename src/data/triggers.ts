import type { Locale } from '../types'

/**
 * Trigger chips (P0-2 / EXP-001): the emotional moment, not the category,
 * is the entry point. Each chip deep-links to exactly one scenario.
 * Mapping follows docs/MONETIZATION_AND_TRIGGER_PLAN.md §4.
 * Copy is Muse-drafted; JA / zh-TW flagged for owner review (2026-12-31).
 */
export type TriggerId =
  | 'silence'
  | 'ex'
  | 'no-label'
  | 'mixed-signals'
  | 'secret-crush'
  | 'should-i-text'

export interface TriggerChip {
  id: TriggerId
  scenarioId: string
  labels: Record<Locale, string>
}

export const TRIGGER_CHIPS: TriggerChip[] = [
  {
    id: 'silence',
    scenarioId: 'ex-midnight-thoughts',
    labels: {
      en: 'They went silent',
      ja: '既読スルー・音信不通',
      'zh-TW': '對方突然沉默了',
    },
  },
  {
    id: 'ex',
    scenarioId: 'will-they-come-back',
    labels: {
      en: 'My ex',
      ja: '元恋人のこと',
      'zh-TW': '前任的事',
    },
  },
  {
    id: 'no-label',
    scenarioId: 'define-the-relationship',
    labels: {
      en: 'No label',
      ja: '関係に名前がない',
      'zh-TW': '沒有名分',
    },
  },
  {
    id: 'mixed-signals',
    scenarioId: 'pull-away-when-close',
    labels: {
      en: 'Mixed signals',
      ja: '近づくと離れていく',
      'zh-TW': '忽冷忽熱',
    },
  },
  {
    id: 'secret-crush',
    scenarioId: 'secret-crush-confession',
    labels: {
      en: 'Secret crush',
      ja: '密かに想う人がいる',
      'zh-TW': '暗戀某個人',
    },
  },
  {
    id: 'should-i-text',
    scenarioId: 'should-i-text-first',
    labels: {
      en: 'Should I text?',
      ja: '連絡すべき？',
      'zh-TW': '該傳訊息嗎？',
    },
  },
]

export const TRIGGER_IDS: TriggerId[] = TRIGGER_CHIPS.map((chip) => chip.id)

export function isTriggerId(value: string | null | undefined): value is TriggerId {
  return value != null && (TRIGGER_IDS as string[]).includes(value)
}

export function getTriggerChip(id: TriggerId): TriggerChip {
  return TRIGGER_CHIPS.find((chip) => chip.id === id) ?? TRIGGER_CHIPS[0]
}
