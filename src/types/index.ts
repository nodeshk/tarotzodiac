export type Locale = 'en' | 'ja' | 'zh-TW'

export type ElementType = 'Fire' | 'Water' | 'Air' | 'Earth'

export type CategoryFilter =
  | 'All'
  | 'Seasonal'
  | 'Reunion / Ex'
  | 'Secret Feelings'
  | 'Situationship'
  | 'Compatibility'

export type ScenarioCategory = Exclude<CategoryFilter, 'All'>

export interface ZodiacLocaleCopy {
  name: string
  dates: string
  ruling_planet: string
  archetype: string
  house: string
  polarity: string
  emotional_blindspot: string
  love_shadow: string
  magnetic_trait: string
  attachment_tendency: string
  love_language: string
  red_flag_trigger: string
  green_flag_key: string
}

export interface ZodiacSign {
  id: string
  name: string
  symbol: string
  dates: string
  element: ElementType
  modality: 'Cardinal' | 'Fixed' | 'Mutable'
  ruling_planet: string
  house_number: number
  tarot_card_id: string
  polarity: string
  archetype: string
  house: string
  emotional_blindspot: string
  love_shadow: string
  magnetic_trait: string
  attachment_tendency: string
  love_language: string
  red_flag_trigger: string
  green_flag_key: string
  best_matches: string[]
  karmic_matches: string[]
  i18n?: Partial<Record<Exclude<Locale, 'en'>, ZodiacLocaleCopy>>
}

export interface CharacterPortraitTheme {
  primaryColor: string
  secondaryColor: string
  hairColor: string
  eyeColor: string
  motif: 'moon-veil' | 'astrolabe' | 'crimson-thread'
}

export interface CharacterLocaleCopy {
  name: string
  title: string
  full_title: string
  tagline: string
  signature_phrase: string
  voice_openers: string[]
  voice_closers: string[]
}

export interface Character {
  id: 'vespera' | 'kael' | 'sora'
  name: string
  title: string
  full_title: string
  tagline: string
  speaking_tone: string
  signature_phrase: string
  accent_color: 'violet' | 'gold' | 'crimson'
  accent_hex: string
  badge_bg: string
  portrait_image: string
  portrait_svg_theme: CharacterPortraitTheme
  voice_openers: string[]
  voice_closers: string[]
  i18n?: Partial<Record<Exclude<Locale, 'en'>, CharacterLocaleCopy>>
}

export interface ScenarioSlotPrompts {
  you: string
  their_hidden_emotion: string
  outcome: string
}

export interface ScenarioLocaleCopy {
  title: string
  subtitle: string
  mood_tag: string
  hook_question: string
  slot_prompts: ScenarioSlotPrompts
}

export interface Scenario {
  id: string
  title: string
  subtitle: string
  category: ScenarioCategory
  character_id: Character['id']
  mood_tag: string
  intensity: number
  is_featured?: boolean
  shelf_tag:
    | 'seasonal'
    | 'trending'
    | 'reunion'
    | 'secret'
    | 'situationship'
    | 'compatibility'
  hook_question: string
  poster_accent: string
  slot_prompts: ScenarioSlotPrompts
  i18n?: Partial<Record<Exclude<Locale, 'en'>, ScenarioLocaleCopy>>
}

export type TarotSuit = 'Major Arcana' | 'Wands' | 'Cups' | 'Swords' | 'Pentacles'

export interface TarotCardLocaleCopy {
  name: string
  keywords: string[]
  upright_love: string
  reversed_love: string
  story_dialogue: string
  archetype: string
  astrology: string
  symbolism: string
  advice: string
  timing: string
}

export interface TarotCard {
  id: string
  number: number
  roman: string
  name: string
  suit: TarotSuit
  element: ElementType
  keywords: string[]
  upright_love: string
  reversed_love: string
  story_dialogue: string
  archetype: string
  astrology: string
  zodiac_affinity: string[]
  symbolism: string
  advice: string
  timing: string
}

export type SpreadSlotKey = 'you' | 'their_hidden_emotion' | 'outcome'

export interface DrawnCard {
  slot: SpreadSlotKey
  slotLabel: string
  card: TarotCard
  reversed: boolean
}

export interface ElementSynergy {
  label: string
  tone: 'Resonance' | 'Amplification' | 'Friction' | 'Alchemy'
  accent: string
  explanation: string
  isDirectAstroLock?: boolean
}

export interface StorySlide {
  id: string
  kind: 'opening' | 'card' | 'synthesis' | 'finale'
  chapterLabel: string
  headline: string
  speakerDialogue: string
  subInsight?: string
  synergy?: ElementSynergy
  drawnCard?: DrawnCard
  blindspotNote?: string
}

export interface ReadingSession {
  id: string
  createdAt: string
  scenarioId: string
  scenarioTitle: string
  category: ScenarioCategory
  characterId: Character['id']
  userSignId: string
  partnerSignId: string | null
  drawnCards: DrawnCard[]
  verdictTitle: string
  verdictSummary: string
}

export interface DailyDrawRecord {
  date: string
  userSignId: string
  cardId: string
  reversed: boolean
  characterId: Character['id']
}

export type FeedbackRating = 'accurate' | 'clarity' | 'vague'

export interface TelemetryEvent {
  type:
    | 'scenario_click'
    | 'ritual_start'
    | 'reading_complete'
    | 'share_click'
    | 'feedback_submit'
  scenarioId: string
  locale: Locale
  rating?: FeedbackRating
  timestamp: string
}
