import charactersRaw from './characters.json'
import scenariosRaw from './scenarios.json'
import tarotI18nRaw from './tarot-i18n.json'
import tarotRaw from './tarot.json'
import zodiacRaw from './zodiac.json'
import type {
  Character,
  Locale,
  Scenario,
  TarotCard,
  TarotCardLocaleCopy,
  ZodiacSign,
} from '../types'

export const CHARACTERS = charactersRaw as Character[]
export const SCENARIOS = scenariosRaw as Scenario[]
export const TAROT_DECK = tarotRaw as TarotCard[]
export const ZODIAC_SIGNS = zodiacRaw as ZodiacSign[]

const TAROT_I18N = tarotI18nRaw as Record<
  string,
  Partial<Record<Exclude<Locale, 'en'>, TarotCardLocaleCopy>>
>

export function getCharacterById(id: Character['id']): Character {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0]
}

export function getScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id)
}

export function getZodiacById(id: string | null): ZodiacSign | undefined {
  if (!id) return undefined
  return ZODIAC_SIGNS.find((z) => z.id === id)
}

export function getTarotCardById(id: string): TarotCard | undefined {
  return TAROT_DECK.find((c) => c.id === id)
}

export function resolveCharacter(character: Character, locale: Locale): Character {
  if (locale === 'en' || !character.i18n?.[locale]) return character
  const loc = character.i18n[locale]
  return {
    ...character,
    name: loc.name,
    title: loc.title,
    full_title: loc.full_title,
    tagline: loc.tagline,
    signature_phrase: loc.signature_phrase,
    voice_openers: loc.voice_openers,
    voice_closers: loc.voice_closers,
  }
}

export function resolveScenario(scenario: Scenario, locale: Locale): Scenario {
  if (locale === 'en' || !scenario.i18n?.[locale]) return scenario
  const loc = scenario.i18n[locale]
  return {
    ...scenario,
    title: loc.title,
    subtitle: loc.subtitle,
    mood_tag: loc.mood_tag,
    hook_question: loc.hook_question,
    slot_prompts: loc.slot_prompts,
  }
}

export function resolveZodiac(sign: ZodiacSign, locale: Locale): ZodiacSign {
  if (locale === 'en' || !sign.i18n?.[locale]) return sign
  const loc = sign.i18n[locale]
  return {
    ...sign,
    name: loc.name,
    dates: loc.dates,
    ruling_planet: loc.ruling_planet,
    archetype: loc.archetype,
    house: loc.house,
    polarity: loc.polarity,
    emotional_blindspot: loc.emotional_blindspot,
    love_shadow: loc.love_shadow,
    magnetic_trait: loc.magnetic_trait,
    attachment_tendency: loc.attachment_tendency,
    love_language: loc.love_language,
    red_flag_trigger: loc.red_flag_trigger,
    green_flag_key: loc.green_flag_key,
  }
}

export function resolveTarotCard(card: TarotCard, locale: Locale): TarotCard {
  const baseCard = getTarotCardById(card.id) ?? card
  if (locale === 'en') return baseCard
  const loc = TAROT_I18N[baseCard.id]?.[locale]
  if (!loc) return baseCard
  return {
    ...baseCard,
    name: loc.name,
    keywords: loc.keywords,
    upright_love: loc.upright_love,
    reversed_love: loc.reversed_love,
    story_dialogue: loc.story_dialogue,
    archetype: loc.archetype,
    astrology: loc.astrology,
    symbolism: loc.symbolism,
    advice: loc.advice,
    timing: loc.timing,
  }
}

export function getTarotCardsForZodiac(signId: string): TarotCard[] {
  const sign = getZodiacById(signId)
  const matching = TAROT_DECK.filter((c) => c.zodiac_affinity.includes(signId))
  if (!sign) return matching
  return [...matching].sort((a, b) => {
    if (a.id === sign.tarot_card_id) return -1
    if (b.id === sign.tarot_card_id) return 1
    if (a.suit === 'Major Arcana' && b.suit !== 'Major Arcana') return -1
    if (b.suit === 'Major Arcana' && a.suit !== 'Major Arcana') return 1
    return 0
  })
}
