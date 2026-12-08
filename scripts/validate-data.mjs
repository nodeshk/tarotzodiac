#!/usr/bin/env node
import fs from 'node:fs'

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}

const tarot = readJson('src/data/tarot.json')
const tarotI18n = readJson('src/data/tarot-i18n.json')
const zodiac = readJson('src/data/zodiac.json')
const characters = readJson('src/data/characters.json')
const scenarios = readJson('src/data/scenarios.json')

const errors = []

if (!Array.isArray(tarot) || tarot.length !== 78) {
  errors.push(`tarot.json must have 78 cards, found ${tarot?.length}`)
}
const tarotIds = new Set(tarot.map((c) => c.id))
if (tarotIds.size !== 78) {
  errors.push(`tarot.json has duplicate card IDs (${tarotIds.size} unique)`)
}
for (const card of tarot) {
  if (!tarotI18n[card.id]?.ja || !tarotI18n[card.id]?.['zh-TW']) {
    errors.push(`tarot-i18n.json missing ja or zh-TW translation for ${card.id}`)
  }
}

if (!Array.isArray(zodiac) || zodiac.length !== 12) {
  errors.push(`zodiac.json must have 12 signs, found ${zodiac?.length}`)
}
for (const sign of zodiac) {
  if (!sign.i18n?.ja || !sign.i18n?.['zh-TW']) {
    errors.push(`zodiac.json missing ja or zh-TW i18n for ${sign.id}`)
  }
}

const charIds = new Set(characters.map((c) => c.id))
if (charIds.size < 3) {
  errors.push(`characters.json must have at least 3 guides, found ${charIds.size}`)
}

const validCategories = new Set([
  'Reunion / Ex',
  'Secret Feelings',
  'Situationship',
  'Compatibility',
])
const scenarioIds = new Set()
for (const sc of scenarios) {
  if (scenarioIds.has(sc.id)) {
    errors.push(`Duplicate scenario id: ${sc.id}`)
  }
  scenarioIds.add(sc.id)
  if (!charIds.has(sc.character_id)) {
    errors.push(`Scenario ${sc.id} references unknown character_id: ${sc.character_id}`)
  }
  if (!validCategories.has(sc.category)) {
    errors.push(`Scenario ${sc.id} has invalid category: ${sc.category}`)
  }
  if (!sc.i18n?.ja || !sc.i18n?.['zh-TW']) {
    errors.push(`Scenario ${sc.id} missing ja or zh-TW i18n block`)
  }
}

if (errors.length > 0) {
  console.error('Data validation failed:\n' + errors.map((e) => `- ${e}`).join('\n'))
  process.exit(1)
}

console.log('All TarotZodiac datasets validated cleanly:', {
  tarotCards: tarot.length,
  tarotI18nCards: Object.keys(tarotI18n).length,
  zodiacSigns: zodiac.length,
  characters: characters.length,
  scenarios: scenarios.length,
})
