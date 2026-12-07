import charactersRaw from './characters.json'
import scenariosRaw from './scenarios.json'
import tarotRaw from './tarot.json'
import zodiacRaw from './zodiac.json'
import type { Character, Scenario, TarotCard, ZodiacSign } from '../types'

export const CHARACTERS = charactersRaw as Character[]
export const SCENARIOS = scenariosRaw as Scenario[]
export const TAROT_DECK = tarotRaw as TarotCard[]
export const ZODIAC_SIGNS = zodiacRaw as ZodiacSign[]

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
