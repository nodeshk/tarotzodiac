import { TAROT_DECK } from '../data'
import type {
  Character,
  DrawnCard,
  ElementSynergy,
  ElementType,
  ReadingSession,
  Scenario,
  SpreadSlotKey,
  StorySlide,
  TarotCard,
  ZodiacSign,
} from '../types'

export const SPREAD_SLOTS: { key: SpreadSlotKey; numeral: string; label: string }[] = [
  { key: 'you', numeral: 'I', label: 'You' },
  { key: 'their_hidden_emotion', numeral: 'II', label: 'Their Hidden Emotion' },
  { key: 'outcome', numeral: 'III', label: 'The Outcome' },
]

export function shuffleDeck(deck: TarotCard[] = TAROT_DECK): TarotCard[] {
  const copy = [...deck]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

export function pickCardOrientation(): boolean {
  // ~32% chance reversed for dramatic emotional nuance
  return Math.random() < 0.32
}

export function computeElementSynergy(
  zodiacElement: ElementType,
  cardElement: ElementType,
  reversed: boolean,
): ElementSynergy {
  if (zodiacElement === cardElement) {
    return {
      label: `${zodiacElement} × ${cardElement} • Pure Resonance`,
      tone: 'Resonance',
      accent: '#8B5CF6',
      explanation: reversed
        ? `Because your ${zodiacElement} sign mirrors this card's ${cardElement} current, its reversed shadow hits close to home — magnifying the exact pattern you have been trying to outrun.`
        : `Your ${zodiacElement} nature locks directly into this card's ${cardElement} frequency. Your instincts right now are razor-accurate — trust the first feeling, not the anxious second guess.`,
    }
  }

  const pair = [zodiacElement, cardElement].sort().join('-')

  if (pair === 'Air-Fire') {
    return {
      label: `${zodiacElement} × ${cardElement} • Wildfire Surge`,
      tone: 'Amplification',
      accent: '#F59E0B',
      explanation: reversed
        ? `Air and Fire feed each other fast — reversed, this warns against sending an impulsive midnight message before your pulse slows down.`
        : `Air fans Fire into instant ignition. Expect sudden chemistry, fast words, and a shift in momentum that refuses to stay polite.`,
    }
  }

  if (pair === 'Earth-Water') {
    return {
      label: `${zodiacElement} × ${cardElement} • Deep Roots`,
      tone: 'Amplification',
      accent: '#10B981',
      explanation: reversed
        ? `Earth and Water crave devotion, yet reversed this creates quiet stubbornness — holding hurt beneath a calm surface instead of speaking it.`
        : `Water softens Earth into fertile ground. Feelings here are not fleeting sparks; they carry real staying power when given patience.`,
    }
  }

  if (pair === 'Fire-Water') {
    return {
      label: `${zodiacElement} × ${cardElement} • Steam & Tension`,
      tone: 'Friction',
      accent: '#E11D48',
      explanation: reversed
        ? `Fire meets Water in reverse: passion collides with guarded vulnerability, turning longing into hot-and-cold silence.`
        : `Intoxicating steam rises where Fire and Water meet. The attraction is magnetic precisely because it feels slightly dangerous to control.`,
    }
  }

  if (pair === 'Air-Earth') {
    return {
      label: `${zodiacElement} × ${cardElement} • Mind vs. Reality`,
      tone: 'Friction',
      accent: '#D4AF37',
      explanation: reversed
        ? `Air overthinks what Earth demands proof of. Reversed, mixed words and slow actions are clashing — judge by consistency, not theories.`
        : `Air brings clarity to Earth's patience. Grounding a vague emotional haze into one direct conversation changes everything.`,
    }
  }

  if (pair === 'Air-Water') {
    return {
      label: `${zodiacElement} × ${cardElement} • Whispering Tide`,
      tone: 'Alchemy',
      accent: '#A78BFA',
      explanation: reversed
        ? `Water feels oceans while Air retreats into cool detachment. Don't mistake silence for emptiness — someone is editing their feelings heavily.`
        : `Head and heart translate each other's hidden language. What was felt silently is finally finding the exact words to cross the gap.`,
    }
  }

  // Earth-Fire
  return {
    label: `${zodiacElement} × ${cardElement} • Molten Forge`,
    tone: 'Alchemy',
    accent: '#F43F5E',
    explanation: reversed
      ? `Fire wants movement tonight while Earth refuses to rush. Reversed, impatience risks cracking something that simply needed steady heat.`
      : `Fire melts Earth's armor into gold. Slow devotion paired with fierce desire turns tension into something surprisingly lasting.`,
  }
}

export function computePartnerChemistry(
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
): { title: string; summary: string } | null {
  if (!partnerSign) return null

  const pair = [userSign.element, partnerSign.element].sort().join('-')

  if (userSign.id === partnerSign.id) {
    return {
      title: `Mirror Axis • Double ${userSign.element}`,
      summary: `Two ${userSign.name} hearts recognize each other's unspoken armor instantly — thrilling intimacy, yet neither wants to blink first.`,
    }
  }

  if (userSign.element === partnerSign.element) {
    return {
      title: `Twin ${userSign.element} Current`,
      summary: `${userSign.name} and ${partnerSign.name} speak the same native emotional language — effortless pull, though you amplify each other's blindspots.`,
    }
  }

  switch (pair) {
    case 'Air-Fire':
      return {
        title: 'Electric Ignition',
        summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) spark fast and burn loud — addictive banter, restless timing.`,
      }
    case 'Earth-Water':
      return {
        title: 'Velvet Gravity',
        summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) build silent, intoxicating loyalty — slow to open, hard to forget.`,
      }
    case 'Fire-Water':
      return {
        title: 'Crimson Steam',
        summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) create cinematic intensity — deep longing tangled with push-pull pride.`,
      }
    case 'Air-Earth':
      return {
        title: 'Mind & Anchor',
        summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) fascinate each other — one lives in subtext while the other watches proof.`,
      }
    case 'Air-Water':
      return {
        title: 'Mist Over Deep Water',
        summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) feel psychic yet elusive — strong emotional undercurrents masked by cool poise.`,
      }
    default:
      return {
        title: 'Slow Burn Alchemy',
        summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) blend raw desire with quiet endurance — dramatic when patience holds.`,
      }
  }
}

function deriveVerdict(
  scenario: Scenario,
  drawnCards: DrawnCard[],
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
): { title: string; summary: string } {
  const outcome = drawnCards.find((d) => d.slot === 'outcome') ?? drawnCards[2]
  const theirCard = drawnCards.find((d) => d.slot === 'their_hidden_emotion') ?? drawnCards[1]

  const majorCount = drawnCards.filter((d) => d.card.suit === 'Major Arcana').length
  const reversedCount = drawnCards.filter((d) => d.reversed).length

  if (majorCount >= 2 && !outcome.reversed) {
    return {
      title: 'A Fated Turning Point Approaches',
      summary: `With ${majorCount} Major Arcana shaping "${scenario.title}", this isn't background noise. ${outcome.card.name} seals the spread for ${userSign.name}${partnerSign ? ` × ${partnerSign.name}` : ''}: clarity breaks the stillness once you stop shrinking your truth.`,
    }
  }

  if (reversedCount >= 2) {
    return {
      title: 'Unspoken Resistance — Reclaim Your Gravity',
      summary: `Multiple reversed currents point to hidden hesitation around ${theirCard.card.name}. For a ${userSign.name} (${userSign.element}), power snaps back the second you stop decoding breadcrumbs and let their actions prove their intent.`,
    }
  }

  if (outcome.card.element === userSign.element && !outcome.reversed) {
    return {
      title: 'Elemental Alignment Tips in Your Favor',
      summary: `${outcome.card.name} mirrors your own ${userSign.element} element cleanly. What felt uncertain around ${theirCard.card.name} shifts toward unmistakable movement when you move on your terms.`,
    }
  }

  return {
    title: `${outcome.card.name} Holds the Final Key`,
    summary: `Behind their ${theirCard.card.name}${theirCard.reversed ? ' (Reversed)' : ''} lies more feeling than they show — yet ${outcome.card.name}${outcome.reversed ? ' (Reversed)' : ''} reminds your ${userSign.name} heart to demand consistency, not just midnight intensity.`,
  }
}

export function buildStorySlides(
  scenario: Scenario,
  character: Character,
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
  drawnCards: DrawnCard[],
): { slides: StorySlide[]; verdictTitle: string; verdictSummary: string } {
  const opener =
    character.voice_openers[
      (scenario.title.length + userSign.name.length) % character.voice_openers.length
    ]
  const closer =
    character.voice_closers[
      (drawnCards[0].card.number + userSign.name.length) % character.voice_closers.length
    ]

  const chemistry = computePartnerChemistry(userSign, partnerSign)
  const verdict = deriveVerdict(scenario, drawnCards, userSign, partnerSign)

  const slides: StorySlide[] = [
    {
      id: 'slide-opening',
      kind: 'opening',
      chapterLabel: `PROLOGUE • ${scenario.mood_tag}`,
      headline: scenario.title,
      speakerDialogue: opener,
      subInsight: chemistry
        ? `${chemistry.title}: ${chemistry.summary}`
        : `Reading tuned for ${userSign.symbol} ${userSign.name} (${userSign.element} • ${userSign.modality}). ${scenario.hook_question}`,
      blindspotNote: `${userSign.name} Emotional Blindspot: ${userSign.emotional_blindspot}`,
    },
  ]

  drawnCards.forEach((drawn, idx) => {
    const slotPrompt = scenario.slot_prompts[drawn.slot]
    const synergy = computeElementSynergy(userSign.element, drawn.card.element, drawn.reversed)
    const loveReading = drawn.reversed ? drawn.card.reversed_love : drawn.card.upright_love

    const characterFraming =
      character.id === 'vespera'
        ? `"${drawn.card.story_dialogue}" Look at ${drawn.card.name}${drawn.reversed ? ' inverted' : ''} here — ${loveReading}`
        : character.id === 'kael'
          ? `${drawn.card.name}${drawn.reversed ? ' (Reversed)' : ''} locks into slot ${idx + 1}. "${drawn.card.story_dialogue}" ${loveReading}`
          : `"${drawn.card.story_dialogue}" Feel what ${drawn.card.name}${drawn.reversed ? ' in shadow' : ''} is whispering to you: ${loveReading}`

    slides.push({
      id: `slide-card-${drawn.slot}`,
      kind: 'card',
      chapterLabel: `ACT ${SPREAD_SLOTS[idx].numeral} • ${drawn.slotLabel.toUpperCase()}`,
      headline: `${drawn.card.name}${drawn.reversed ? ' (Reversed)' : ''}`,
      speakerDialogue: characterFraming,
      subInsight: slotPrompt,
      synergy,
      drawnCard: drawn,
    })
  })

  // Synthesis slide weaving all 3 cards + zodiac blindspot + optional partner
  const [youCard, theirCard, outcomeCard] = drawnCards
  const synthesisText = partnerSign
    ? `Between your ${userSign.name} (${userSign.element}) pulse and ${partnerSign.name}'s (${partnerSign.element}) rhythm, ${youCard.card.name} collides with their ${theirCard.card.name}. Watch out for your classic ${userSign.name} shadow — ${userSign.love_shadow.toLowerCase()} — while ${outcomeCard.card.name} decides where the story breaks next.`
    : `Trace the line from ${youCard.card.name} through their hidden ${theirCard.card.name} into ${outcomeCard.card.name}. Your ${userSign.name} superpower is ${userSign.magnetic_trait.toLowerCase()} Don't let ${userSign.love_shadow.toLowerCase()} cloud the signal.`

  slides.push({
    id: 'slide-synthesis',
    kind: 'synthesis',
    chapterLabel: 'THE HIDDEN THREAD • ZODIAC SYNTHESIS',
    headline: chemistry ? chemistry.title : `${userSign.symbol} ${userSign.name} Shadow Resonance`,
    speakerDialogue: synthesisText,
    subInsight: closer,
    blindspotNote: `Watch Your Blindspot: ${userSign.emotional_blindspot}`,
  })

  slides.push({
    id: 'slide-finale',
    kind: 'finale',
    chapterLabel: 'FINAL VERDICT • SEALED IN ARCHIVE',
    headline: verdict.title,
    speakerDialogue: verdict.summary,
    subInsight: character.signature_phrase,
  })

  return {
    slides,
    verdictTitle: verdict.title,
    verdictSummary: verdict.summary,
  }
}

export function formatShareableReading(
  session: ReadingSession,
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
  character: Character,
): string {
  const pairLabel = partnerSign
    ? `${userSign.symbol} ${userSign.name} × ${partnerSign.symbol} ${partnerSign.name}`
    : `${userSign.symbol} ${userSign.name} (${userSign.element})`

  const cardsBlock = session.drawnCards
    .map(
      (d, idx) =>
        `${SPREAD_SLOTS[idx].numeral}. ${d.slotLabel}: ${d.card.name}${d.reversed ? ' (Reversed)' : ''} [${d.card.element}]`,
    )
    .join('\n')

  return [
    `✦ TAROTZODIAC — MIDNIGHT ARCANA ✦`,
    `“${session.scenarioTitle}”`,
    `Guide: ${character.full_title}`,
    `Zodiac: ${pairLabel}`,
    ``,
    cardsBlock,
    ``,
    `Verdict: ${session.verdictTitle}`,
    session.verdictSummary,
  ].join('\n')
}
