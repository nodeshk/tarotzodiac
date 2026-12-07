export type ElementType = 'Fire' | 'Water' | 'Air' | 'Earth'

export type CategoryFilter =
  | 'All'
  | 'Reunion / Ex'
  | 'Secret Feelings'
  | 'Situationship'
  | 'Compatibility'

export type ScenarioCategory = Exclude<CategoryFilter, 'All'>

export interface ZodiacSign {
  id: string
  name: string
  symbol: string
  dates: string
  element: ElementType
  modality: 'Cardinal' | 'Fixed' | 'Mutable'
  ruling_planet: string
  emotional_blindspot: string
  love_shadow: string
  magnetic_trait: string
}

export interface CharacterPortraitTheme {
  primaryColor: string
  secondaryColor: string
  hairColor: string
  eyeColor: string
  motif: 'moon-veil' | 'astrolabe' | 'crimson-thread'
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
}

export interface ScenarioSlotPrompts {
  you: string
  their_hidden_emotion: string
  outcome: string
}

export interface Scenario {
  id: string
  title: string
  subtitle: string
  category: ScenarioCategory
  character_id: Character['id']
  readers_today: number
  readers_display: string
  mood_tag: string
  intensity: number
  is_featured?: boolean
  shelf_tag: 'trending' | 'reunion' | 'secret' | 'situationship' | 'compatibility'
  hook_question: string
  poster_accent: string
  slot_prompts: ScenarioSlotPrompts
}

export type TarotSuit = 'Major Arcana' | 'Wands' | 'Cups' | 'Swords' | 'Pentacles'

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
