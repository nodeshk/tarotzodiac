#!/usr/bin/env node
import fs from 'node:fs'

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0
}

const tarot = readJson('src/data/tarot.json')
const tarotI18n = readJson('src/data/tarot-i18n.json')
const zodiac = readJson('src/data/zodiac.json')
const characters = readJson('src/data/characters.json')
const scenarios = readJson('src/data/scenarios.json')

const errors = []

// 1. Validate 78-card Tarot deck
if (!Array.isArray(tarot) || tarot.length !== 78) {
  errors.push(`tarot.json must have 78 cards, found ${tarot?.length}`)
}
const tarotIds = new Set(tarot.map((c) => c.id))
if (tarotIds.size !== 78) {
  errors.push(`tarot.json has duplicate card IDs (${tarotIds.size} unique)`)
}

const zodiacIds = new Set(zodiac.map((z) => z.id))

const TAROT_REQUIRED_EN = [
  'name',
  'suit',
  'element',
  'upright_love',
  'reversed_love',
  'story_dialogue',
  'archetype',
  'astrology',
  'symbolism',
  'advice',
  'timing',
]
const TAROT_REQUIRED_I18N = [
  'name',
  'upright_love',
  'reversed_love',
  'story_dialogue',
  'archetype',
  'astrology',
  'symbolism',
  'advice',
  'timing',
]

for (const card of tarot) {
  for (const field of TAROT_REQUIRED_EN) {
    if (!isNonEmptyString(card[field])) {
      errors.push(`tarot.json missing or empty ${field} on ${card.id}`)
    }
  }
  if (!Array.isArray(card.keywords) || card.keywords.length === 0) {
    errors.push(`tarot.json missing keywords array on ${card.id}`)
  }
  if (
    !Array.isArray(card.zodiac_affinity) ||
    card.zodiac_affinity.length === 0 ||
    card.zodiac_affinity.some((zId) => !zodiacIds.has(zId))
  ) {
    errors.push(`tarot.json invalid zodiac_affinity on ${card.id}`)
  }

  for (const loc of ['ja', 'zh-TW']) {
    const locObj = tarotI18n[card.id]?.[loc]
    if (!locObj) {
      errors.push(`tarot-i18n.json missing ${loc} block for ${card.id}`)
      continue
    }
    for (const field of TAROT_REQUIRED_I18N) {
      if (!isNonEmptyString(locObj[field])) {
        errors.push(`tarot-i18n.json[${card.id}][${loc}] missing ${field}`)
      }
    }
    if (!Array.isArray(locObj.keywords) || locObj.keywords.length === 0) {
      errors.push(`tarot-i18n.json[${card.id}][${loc}] missing keywords`)
    }
  }
}

// Enforce strict uniqueness across all 78 cards in EN, JA, and ZH-TW
for (const field of ['upright_love', 'reversed_love', 'symbolism', 'story_dialogue']) {
  const enSet = new Set(tarot.map((c) => c[field]))
  const jaSet = new Set(tarot.map((c) => tarotI18n[c.id]?.ja?.[field]))
  const zhSet = new Set(tarot.map((c) => tarotI18n[c.id]?.['zh-TW']?.[field]))
  if (enSet.size !== 78) {
    errors.push(`tarot.json has duplicate EN ${field} entries (${enSet.size}/78 unique)`)
  }
  if (jaSet.size !== 78) {
    errors.push(`tarot-i18n.json has duplicate JA ${field} entries (${jaSet.size}/78 unique)`)
  }
  if (zhSet.size !== 78) {
    errors.push(`tarot-i18n.json has duplicate ZH-TW ${field} entries (${zhSet.size}/78 unique)`)
  }
}

// 2. Validate 12 Zodiac signs
if (!Array.isArray(zodiac) || zodiac.length !== 12) {
  errors.push(`zodiac.json must have 12 signs, found ${zodiac?.length}`)
}
const ZODIAC_REQUIRED_EN = [
  'name',
  'dates',
  'ruling_planet',
  'polarity',
  'archetype',
  'house',
  'emotional_blindspot',
  'love_shadow',
  'magnetic_trait',
  'attachment_tendency',
  'love_language',
  'red_flag_trigger',
  'green_flag_key',
]
const ZODIAC_REQUIRED_I18N = [...ZODIAC_REQUIRED_EN]

for (const sign of zodiac) {
  if (typeof sign.house_number !== 'number' || sign.house_number < 1 || sign.house_number > 12) {
    errors.push(`zodiac.json invalid house_number on ${sign.id}`)
  }
  if (!tarotIds.has(sign.tarot_card_id)) {
    errors.push(`zodiac.json invalid tarot_card_id (${sign.tarot_card_id}) on ${sign.id}`)
  }
  for (const field of ZODIAC_REQUIRED_EN) {
    if (!isNonEmptyString(sign[field])) {
      errors.push(`zodiac.json missing or empty ${field} on ${sign.id}`)
    }
  }
  for (const listField of ['best_matches', 'karmic_matches']) {
    if (
      !Array.isArray(sign[listField]) ||
      sign[listField].length === 0 ||
      sign[listField].some((id) => !zodiacIds.has(id))
    ) {
      errors.push(`zodiac.json invalid ${listField} on ${sign.id}`)
    }
  }
  for (const loc of ['ja', 'zh-TW']) {
    const locObj = sign.i18n?.[loc]
    if (!locObj) {
      errors.push(`zodiac.json missing ${loc} i18n block for ${sign.id}`)
      continue
    }
    for (const field of ZODIAC_REQUIRED_I18N) {
      if (!isNonEmptyString(locObj[field])) {
        errors.push(`zodiac.json[${sign.id}][${loc}] missing ${field}`)
      }
    }
  }
}

// 3. Validate Characters & Scenarios
const charIds = new Set(characters.map((c) => c.id))
if (charIds.size < 3) {
  errors.push(`characters.json must have at least 3 guides, found ${charIds.size}`)
}

const validCategories = new Set([
  'Seasonal',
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
  // P0-5 regression guard: fictional social-proof counts must never return.
  if ('readers_today' in sc || 'readers_display' in sc) {
    errors.push(
      `Scenario ${sc.id} carries fictional readers_today/readers_display (removed in P0-5)`,
    )
  }
  for (const field of ['title', 'subtitle', 'mood_tag', 'hook_question']) {
    if (!isNonEmptyString(sc[field])) {
      errors.push(`Scenario ${sc.id} missing or empty ${field}`)
    }
    for (const loc of ['ja', 'zh-TW']) {
      if (!isNonEmptyString(sc.i18n?.[loc]?.[field])) {
        errors.push(`Scenario ${sc.id} missing ${loc} ${field}`)
      }
    }
  }
  for (const slot of ['you', 'their_hidden_emotion', 'outcome']) {
    if (!isNonEmptyString(sc.slot_prompts?.[slot])) {
      errors.push(`Scenario ${sc.id} missing slot_prompts.${slot}`)
    }
    for (const loc of ['ja', 'zh-TW']) {
      if (!isNonEmptyString(sc.i18n?.[loc]?.slot_prompts?.[slot])) {
        errors.push(`Scenario ${sc.id} missing ${loc} slot_prompts.${slot}`)
      }
    }
  }
}

// Direction C artwork: every major id, suit emblem, back/frame, zodiac +
// element icon, background and favicon must exist under public/.
const cAssets = [
  ...tarot
    .filter((c) => c.suit === 'Major Arcana')
    .map((c) => `public/images/tarot/major/${c.id}.webp`),
  'public/images/tarot/card-back.webp',
  'public/images/tarot/minor-bg.webp',
  ...['wands', 'cups', 'swords', 'pentacles'].map(
    (suit) => `public/images/tarot/suits/suit-${suit}.webp`,
  ),
  ...zodiac.map((z) => `public/images/zodiac/${z.id}.svg`),
  ...['fire', 'earth', 'air', 'water'].map(
    (el) => `public/images/zodiac/${el}.svg`,
  ),
  ...['home', 'ritual', 'verdict'].map(
    (kind) => `public/images/bg/bg-${kind}.svg`,
  ),
  'public/favicon.svg',
  'public/favicon-16.png',
  'public/favicon-32.png',
  'public/favicon-180.png',
  'public/favicon-512.png',
]
for (const asset of cAssets) {
  if (!fs.existsSync(asset) || fs.statSync(asset).size === 0) {
    errors.push(`Direction C asset missing or empty: ${asset}`)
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
