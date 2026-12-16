import {
  TAROT_DECK,
  getTarotCardById,
  resolveCharacter,
  resolveScenario,
  resolveTarotCard,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type {
  Character,
  DrawnCard,
  ElementSynergy,
  ElementType,
  Locale,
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
  return Math.random() < 0.32
}

export function computeElementSynergy(
  zodiacElement: ElementType,
  cardElement: ElementType,
  reversed: boolean,
  locale: Locale = 'en',
  card?: TarotCard,
  userSign?: ZodiacSign,
  partnerSign?: ZodiacSign | null,
): ElementSynergy {
  const el = UI_COPY[locale].elements
  const zEl = el[zodiacElement]
  const cEl = el[cardElement]

  const resolvedCard = card ? resolveTarotCard(card, locale) : undefined
  const baseCard = card ? (getTarotCardById(card.id) ?? card) : undefined
  const affinity = baseCard?.zodiac_affinity ?? []

  if (
    userSign &&
    baseCard &&
    resolvedCard &&
    (userSign.tarot_card_id === baseCard.id || affinity.includes(userSign.id))
  ) {
    const locUser = resolveZodiac(userSign, locale)
    return {
      label:
        locale === 'ja'
          ? `星座直結 • ${locUser.name} × ${resolvedCard.astrology}`
          : locale === 'zh-TW'
            ? `星盤直鎖 • ${locUser.name} × ${resolvedCard.astrology}`
            : `Direct Astro Lock • ${locUser.name} × ${resolvedCard.astrology}`,
      tone: 'Resonance',
      accent: '#E2BE74',
      isDirectAstroLock: true,
      explanation:
        locale === 'ja'
          ? reversed
            ? `あなたの星座（${locUser.name}）の支配星／デカン「${resolvedCard.astrology}」に直結するカードが逆位置で現れました。この配置は他人の問題以上に、あなた自身の無意識のパターンを映すカルマの鏡です。`
            : `あなたの星座（${locUser.name}）の支配星／デカン「${resolvedCard.astrology}」が直接ロックしました。この位置のメッセージは偶然ではなく、今のあなたの魂へ真っ直ぐ名指しで届いています。`
          : locale === 'zh-TW'
            ? reversed
              ? `抽中與你本命星座（${locUser.name}）守護／區間「${resolvedCard.astrology}」直接鎖定的牌面逆位。這個位置是一面直接照見你自身潛意識模式與功課的宿命明鏡。`
              : `這張牌直接鎖定你本命星座（${locUser.name}）的「${resolvedCard.astrology}」能量！這個牌位不是隨機背景，而是宇宙直接點名對你心魂發出的共鳴訊號。`
            : reversed
              ? `Drawing a card ruled directly by your ${locUser.name} placement (${resolvedCard.astrology}) in reverse turns this slot into a personal karmic mirror — exposing your own reflex before theirs.`
              : `Direct astrological lock: ${resolvedCard.astrology} governs ${locUser.name} directly. Pulling this card puts your own sign's cosmic signature squarely at the center of this moment.`,
    }
  }

  if (
    partnerSign &&
    baseCard &&
    resolvedCard &&
    (partnerSign.tarot_card_id === baseCard.id || affinity.includes(partnerSign.id))
  ) {
    const locPartner = resolveZodiac(partnerSign, locale)
    return {
      label:
        locale === 'ja'
          ? `相手星盤共鳴 • ${locPartner.name} × ${resolvedCard.astrology}`
          : locale === 'zh-TW'
            ? `對方星盤映射 • ${locPartner.name} × ${resolvedCard.astrology}`
            : `Partner Mirror • ${locPartner.name} × ${resolvedCard.astrology}`,
      tone: 'Alchemy',
      accent: '#E11D48',
      isDirectAstroLock: true,
      explanation:
        locale === 'ja'
          ? reversed
            ? `相手の星座（${locPartner.name}）に直結する「${resolvedCard.astrology}」が逆位置で出現。相手の最も隠したい迷いや防衛本能がそのまま表れています。`
            : `相手の星座（${locPartner.name}）を司る「${resolvedCard.astrology}」が直接共鳴しました。まさに相手本人の性質と本音がこのカードに重なっています。`
          : locale === 'zh-TW'
            ? reversed
              ? `直接對應對方星座（${locPartner.name}）的「${resolvedCard.astrology}」出現逆位，精準照出對方此刻最想藏起來的防備與猶豫本能。`
              : `直接命中對方星座（${locPartner.name}）的「${resolvedCard.astrology}」星盤能量！這張牌說的正是對方骨子裡的真實性格與反應。`
            : reversed
              ? `This card is astrologically tied to ${locPartner.name} (${resolvedCard.astrology}). Inverted, it mirrors the exact defense mechanism they are hiding behind.`
              : `Astrological mirror: ${resolvedCard.astrology} directly echoes ${locPartner.name}. Their core temperament and unspoken motive are stamped straight onto this draw.`,
    }
  }

  if (zodiacElement === cardElement) {
    return {
      label:
        locale === 'ja'
          ? `${zEl} × ${cEl} • 純粋共鳴`
          : locale === 'zh-TW'
            ? `${zEl} × ${cEl} • 純粹共振`
            : `${zEl} × ${cEl} • Pure Resonance`,
      tone: 'Resonance',
      accent: '#E2BE74',
      explanation:
        locale === 'ja'
          ? reversed
            ? `あなたの「${zEl}」の性質とカードの「${cEl}」が共鳴し、逆位置の影が心の奥にある同じパターンをくっきりと映し出しています。`
            : `あなたの「${zEl}」とカードの「${cEl}」が完全に響き合っています。今の直感は驚くほど正確——不安な深読みより、最初の感覚を信じて。`
          : locale === 'zh-TW'
            ? reversed
              ? `你的${zEl}特質與這張${cEl}牌直接共振，逆位陰影正精準照出你最想逃避卻不斷重演的感情模式。`
              : `你的${zEl}能量與這張${cEl}牌完全同頻，你此刻的直覺銳利得驚人——請相信第一個念頭，別被焦慮帶偏。`
            : reversed
              ? `Because your ${zodiacElement} sign mirrors this card's ${cardElement} current, its reversed shadow hits close to home — magnifying the exact pattern you have been trying to outrun.`
              : `Your ${zodiacElement} nature locks directly into this card's ${cardElement} frequency. Your instincts right now are razor-accurate — trust the first feeling, not the anxious second guess.`,
    }
  }

  const pair = [zodiacElement, cardElement].sort().join('-')

  if (pair === 'Air-Fire') {
    return {
      label:
        locale === 'ja'
          ? `${zEl} × ${cEl} • 烈火の加速`
          : locale === 'zh-TW'
            ? `${zEl} × ${cEl} • 星火燎原`
            : `${zEl} × ${cEl} • Wildfire Surge`,
      tone: 'Amplification',
      accent: '#F59E0B',
      explanation:
        locale === 'ja'
          ? reversed
            ? `風と火は勢いを一気に強めます。逆位置の今夜は、感情が高ぶったまま深夜のメッセージを送る前に深呼吸を。`
            : `風が火を煽り、一気に恋の熱量が跳ね上がります。急な連絡や本音のぶつかり合いが停滞を破るサイン。`
          : locale === 'zh-TW'
            ? reversed
              ? `風與火會迅速互相助燃——逆位提醒你，情緒衝上頭的深夜別急著傳訊，先讓脈搏慢下來。`
              : `風助火勢，情感動能瞬間點燃。預期會有突如其來的火花、直白訊息，打破原本客套的距離。`
            : reversed
              ? `Air and Fire feed each other fast — reversed, this warns against sending an impulsive midnight message before your pulse slows down.`
              : `Air fans Fire into instant ignition. Expect sudden chemistry, fast words, and a shift in momentum that refuses to stay polite.`,
    }
  }

  if (pair === 'Earth-Water') {
    return {
      label:
        locale === 'ja'
          ? `${zEl} × ${cEl} • 深い根差し`
          : locale === 'zh-TW'
            ? `${zEl} × ${cEl} • 深根滋養`
            : `${zEl} × ${cEl} • Deep Roots`,
      tone: 'Amplification',
      accent: '#10B981',
      explanation:
        locale === 'ja'
          ? reversed
            ? `地と水は深い誠実さを求めますが、逆位置では「言わなくても分かって」という頑固な沈黙を生みやすい時期です。`
            : `水が大地を潤すように、一過性の刺激ではなく確かな信頼へ育つ相性。焦らなければ深く根付きます。`
          : locale === 'zh-TW'
            ? reversed
              ? `土與水都渴望長久安穩，但逆位容易轉為沉默固執——把委屈藏在平靜表面下而不肯說開。`
              : `水潤厚土，這不是轉瞬即逝的心動；只要給予足夠耐心，這份情感具備紮根長久的底氣。`
            : reversed
              ? `Earth and Water crave devotion, yet reversed this creates quiet stubbornness — holding hurt beneath a calm surface instead of speaking it.`
              : `Water softens Earth into fertile ground. Feelings here are not fleeting sparks; they carry real staying power when given patience.`,
    }
  }

  if (pair === 'Fire-Water') {
    return {
      label:
        locale === 'ja'
          ? `${zEl} × ${cEl} • 紅の蒸気と葛藤`
          : locale === 'zh-TW'
            ? `${zEl} × ${cEl} • 水火交織張力`
            : `${zEl} × ${cEl} • Steam & Tension`,
      tone: 'Friction',
      accent: '#E11D48',
      explanation:
        locale === 'ja'
          ? reversed
            ? `火と水が逆位置でぶつかり、激しい恋しさと傷つく恐れが「熱い夜と冷たい朝」の温度差を生んでいます。`
            : `火と水が溶け合うときに立ち上る濃い蒸気のように、理屈では止められないほど劇的な引力が働いています。`
          : locale === 'zh-TW'
            ? reversed
              ? `火與水在逆位碰撞：強烈渴望遇上防備心，讓想念變成忽冷忽熱的拉扯與已讀沉默。`
              : `火遇上水升起濃烈霧氣——正是這份難以掌控的危險張力，讓你們對彼此格外上癮。`
            : reversed
              ? `Fire meets Water in reverse: passion collides with guarded vulnerability, turning longing into hot-and-cold silence.`
              : `Intoxicating steam rises where Fire and Water meet. The attraction is magnetic precisely because it feels slightly dangerous to control.`,
    }
  }

  if (pair === 'Air-Earth') {
    return {
      label:
        locale === 'ja'
          ? `${zEl} × ${cEl} • 思考と現実`
          : locale === 'zh-TW'
            ? `${zEl} × ${cEl} • 思緒與現實`
            : `${zEl} × ${cEl} • Mind vs. Reality`,
      tone: 'Friction',
      accent: '#E2BE74',
      explanation:
        locale === 'ja'
          ? reversed
            ? `言葉の解釈と現実の行動がズレやすい配置。推測ではなく、相手が実際に取った行動だけを基準にして。`
            : `風の明晰さが地の安定に形を与えます。曖昧なモヤを素直な一言で言語化すると流れが一変します。`
          : locale === 'zh-TW'
            ? reversed
              ? `風象反覆推演、土象只看證據。逆位代表話語與行動脫節——請用穩定付出判斷，而非猜測。`
              : `風為土帶來清晰視野，把模糊的曖昧轉成一次直接對話，就能徹底改變僵局。`
            : reversed
              ? `Air overthinks what Earth demands proof of. Reversed, mixed words and slow actions are clashing — judge by consistency, not theories.`
              : `Air brings clarity to Earth's patience. Grounding a vague emotional haze into one direct conversation changes everything.`,
    }
  }

  if (pair === 'Air-Water') {
    return {
      label:
        locale === 'ja'
          ? `${zEl} × ${cEl} • 囁く潮騒`
          : locale === 'zh-TW'
            ? `${zEl} × ${cEl} • 霧海低語`
            : `${zEl} × ${cEl} • Whispering Tide`,
      tone: 'Alchemy',
      accent: '#5EB7C9',
      explanation:
        locale === 'ja'
          ? reversed
            ? `心の奥では海のように揺れているのに、表面はクールな理屈で隠しがち。沈黙を無関心と決めつけないで。`
            : `心で感じていた繊細な想いが、ようやく相手へ届く言葉の形を見つけ始めています。`
          : locale === 'zh-TW'
            ? reversed
              ? `水象內心翻湧、風象卻退回理性冷靜。別把沉默當作沒感覺，對方正在反覆刪改想說的話。`
              : `理智與情感正在互相翻譯彼此的暗語，那些壓在心底的情緒終於找到跨越距離的詞彙。`
            : reversed
              ? `Water feels oceans while Air retreats into cool detachment. Don't mistake silence for emptiness — someone is editing their feelings heavily.`
              : `Head and heart translate each other's hidden language. What was felt silently is finally finding the exact words to cross the gap.`,
    }
  }

  return {
    label:
      locale === 'ja'
        ? `${zEl} × ${cEl} • 黄金の錬成`
        : locale === 'zh-TW'
          ? `${zEl} × ${cEl} • 熔金淬鍊`
          : `${zEl} × ${cEl} • Molten Forge`,
    tone: 'Alchemy',
    accent: '#F43F5E',
    explanation:
      locale === 'ja'
        ? reversed
          ? `今すぐ答えが欲しい火と、慎重に確かめたい地がすれ違っています。焦りが繊細な芽を折らないよう注意。`
          : `情熱の火が地の頑なな鎧を黄金のように溶かします。じっくり温めるほど驚くほど強い絆になります。`
        : locale === 'zh-TW'
          ? reversed
            ? `火想今晚就要答案，土卻堅持慢慢確認；逆位提醒別因心急而震裂原本能走遠的信任。`
            : `熾熱火焰慢慢融化土象的防備，穩定的耐心加上真誠渴望，會鍛造出出乎意料的深情。`
          : reversed
            ? `Fire wants movement tonight while Earth refuses to rush. Reversed, impatience risks cracking something that simply needed steady heat.`
            : `Fire melts Earth's armor into gold. Slow devotion paired with fierce desire turns tension into something surprisingly lasting.`,
  }
}

const ZODIAC_ORDER = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const

function getAstrologicalAspectLabel(
  signA: string,
  signB: string,
  locale: Locale,
): string {
  const i = ZODIAC_ORDER.indexOf(signA as (typeof ZODIAC_ORDER)[number])
  const j = ZODIAC_ORDER.indexOf(signB as (typeof ZODIAC_ORDER)[number])
  const dist =
    i >= 0 && j >= 0 ? Math.min(Math.abs(i - j), 12 - Math.abs(i - j)) : 0

  switch (dist) {
    case 0:
      return locale === 'ja'
        ? '0° コンジャンクション（鏡の重なり）'
        : locale === 'zh-TW'
          ? '0° 合相（鏡像共振）'
          : '0° Conjunction'
    case 1:
      return locale === 'ja'
        ? '30° セミセクスタイル（隣り合う異質）'
        : locale === 'zh-TW'
          ? '30° 半六分相（鄰宮異質吸引）'
          : '30° Semi-Sextile'
    case 2:
      return locale === 'ja'
        ? '60° セクスタイル（磁力の調和）'
        : locale === 'zh-TW'
          ? '60° 六分相（靈動契合）'
          : '60° Sextile'
    case 3:
      return locale === 'ja'
        ? '90° スクエア（高電圧の摩擦）'
        : locale === 'zh-TW'
          ? '90° 四分相（高壓張力）'
          : '90° Square'
    case 4:
      return locale === 'ja'
        ? '120° トライン（魂の調和）'
        : locale === 'zh-TW'
          ? '120° 三分相（靈魂流暢共振）'
          : '120° Trine'
    case 5:
      return locale === 'ja'
        ? '150° クインカンクス（宿命の引力）'
        : locale === 'zh-TW'
          ? '150° 梅花相（宿命盲點吸引）'
          : '150° Quincunx'
    default:
      return locale === 'ja'
        ? '180° オポジション（対極の引力）'
        : locale === 'zh-TW'
          ? '180° 對分相（極性宿命軸）'
          : '180° Opposition'
  }
}

export function computePartnerChemistry(
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
  locale: Locale = 'en',
): { title: string; aspectLabel: string; summary: string } | null {
  if (!partnerSign) return null

  const u = resolveZodiac(userSign, locale)
  const p = resolveZodiac(partnerSign, locale)
  const el = UI_COPY[locale].elements
  const pair = [userSign.element, partnerSign.element].sort().join('-')
  const aspectLabel = getAstrologicalAspectLabel(
    userSign.id,
    partnerSign.id,
    locale,
  )

  if (userSign.id === partnerSign.id) {
    return locale === 'ja'
      ? {
          title: `鏡の宿命 • ダブル${el[userSign.element]}`,
          aspectLabel,
          summary: `${u.name}同士は言葉にしなくても互いの防壁を見抜く強烈な親近感——ただし、どちらも先に折れたくない意地がぶつかりやすい。`,
        }
      : locale === 'zh-TW'
        ? {
            title: `鏡像磁場 • 雙倍${el[userSign.element]}`,
            aspectLabel,
            summary: `兩個${u.name}一眼就能看穿彼此的偽裝——心有靈犀卻也最倔強，誰都不想當先眨眼認輸的那一方。`,
          }
        : {
            title: `Mirror Axis • Double ${userSign.element}`,
            aspectLabel,
            summary: `Two ${userSign.name} hearts recognize each other's unspoken armor instantly — thrilling intimacy, yet neither wants to blink first.`,
          }
  }

  if (userSign.element === partnerSign.element) {
    return locale === 'ja'
      ? {
          title: `同調する${el[userSign.element]}の血流`,
          aspectLabel,
          summary: `${u.name}と${p.name}は同じ感情言語を持つ自然な引力。ただし同じ盲点も増幅し合いやすい相性です。`,
        }
      : locale === 'zh-TW'
        ? {
            title: `同頻${el[userSign.element]}引力`,
            aspectLabel,
            summary: `${u.name}與${p.name}天生說著同一套情感語言，靠近毫不費力，但也容易同時放大彼此的盲點。`,
          }
        : {
            title: `Twin ${userSign.element} Current`,
            aspectLabel,
            summary: `${userSign.name} and ${partnerSign.name} speak the same native emotional language — effortless pull, though you amplify each other's blindspots.`,
          }
  }

  switch (pair) {
    case 'Air-Fire':
      return locale === 'ja'
        ? {
            title: '電撃イグニッション',
            aspectLabel,
            summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）は一瞬で燃え上がる中毒的な会話とスリルが魅力。`,
          }
        : locale === 'zh-TW'
          ? {
              title: '電光熾燃組合',
              aspectLabel,
              summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）一拍即合、對話帶電，節奏飛快卻總讓人心癢難耐。`,
            }
          : {
              title: 'Electric Ignition',
              aspectLabel,
              summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) spark fast and burn loud — addictive banter, restless timing.`,
            }
    case 'Earth-Water':
      return locale === 'ja'
        ? {
            title: 'ベルベットの重力',
            aspectLabel,
            summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）はゆっくり深く結びつき、一度触れると忘れられない静かな絆。`,
          }
        : locale === 'zh-TW'
          ? {
              title: '絲絨深層引力',
              aspectLabel,
              summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）慢熱卻極致深情，一旦交心就很難從記憶裡抹去。`,
            }
          : {
              title: 'Velvet Gravity',
              aspectLabel,
              summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) build silent, intoxicating loyalty — slow to open, hard to forget.`,
            }
    case 'Fire-Water':
      return locale === 'ja'
        ? {
            title: '紅の蒸気と引かれ合い',
            aspectLabel,
            summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）は映画のようにドラマチック——深い渇望と意地の張り合いが交錯。`,
          }
        : locale === 'zh-TW'
          ? {
              title: '緋紅蒸氣張力',
              aspectLabel,
              summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）像暗夜電影般濃烈——極度渴望又容易因自尊互相拉扯。`,
            }
          : {
              title: 'Crimson Steam',
              aspectLabel,
              summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) create cinematic intensity — deep longing tangled with push-pull pride.`,
            }
    case 'Air-Earth':
      return locale === 'ja'
        ? {
            title: '理性と錨のコントラスト',
            aspectLabel,
            summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）は真逆ゆえに惹かれ合う相性——行間を読む側と、確証を見る側の駆け引き。`,
          }
        : locale === 'zh-TW'
          ? {
              title: '思維與定錨',
              aspectLabel,
              summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）彼此深深好奇——一個解讀潛台詞，另一個只相信穩定行動。`,
            }
          : {
              title: 'Mind & Anchor',
              aspectLabel,
              summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) fascinate each other — one lives in subtext while the other watches proof.`,
            }
    case 'Air-Water':
      return locale === 'ja'
        ? {
            title: '深海を漂う霧',
            aspectLabel,
            summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）はテレパシーのように通じ合うのに、どこか掴みきれない儚い引力。`,
          }
        : locale === 'zh-TW'
          ? {
              title: '深水薄霧',
              aspectLabel,
              summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）感應極強卻若即若離，冷靜外表下藏著洶湧暗流。`,
            }
          : {
              title: 'Mist Over Deep Water',
              aspectLabel,
              summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) feel psychic yet elusive — strong emotional undercurrents masked by cool poise.`,
            }
    default:
      return locale === 'ja'
        ? {
            title: '静かに燃える錬金術',
            aspectLabel,
            summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）は熱い衝動と粘り強い誠実さが重なり、時間をかけるほど劇的に深まる。`,
          }
        : locale === 'zh-TW'
          ? {
              title: '慢火煉金組合',
              aspectLabel,
              summary: `${u.name}（${el[u.element]}）× ${p.name}（${el[p.element]}）結合熾熱渴望與沉穩耐力，只要耐住性子就會越燒越旺。`,
            }
          : {
              title: 'Slow Burn Alchemy',
              aspectLabel,
              summary: `${userSign.name} (${userSign.element}) + ${partnerSign.name} (${partnerSign.element}) blend raw desire with quiet endurance — dramatic when patience holds.`,
            }
  }
}

function deriveVerdict(
  scenario: Scenario,
  drawnCards: DrawnCard[],
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
  locale: Locale,
): { title: string; summary: string } {
  const s = resolveScenario(scenario, locale)
  const u = resolveZodiac(userSign, locale)
  const p = partnerSign ? resolveZodiac(partnerSign, locale) : null

  const outcomeRaw = drawnCards.find((d) => d.slot === 'outcome') ?? drawnCards[2]
  const theirRaw =
    drawnCards.find((d) => d.slot === 'their_hidden_emotion') ?? drawnCards[1]

  const outcomeCard = resolveTarotCard(outcomeRaw.card, locale)
  const theirCard = resolveTarotCard(theirRaw.card, locale)

  const majorCount = drawnCards.filter((d) => d.card.suit === 'Major Arcana').length
  const reversedCount = drawnCards.filter((d) => d.reversed).length
  const el = UI_COPY[locale].elements
  const revTag = UI_COPY[locale].story.reversedTag

  if (majorCount >= 2 && !outcomeRaw.reversed) {
    if (locale === 'ja') {
      return {
        title: '運命の分岐点がすぐそこまで来ている',
        summary: `大アルカナが${majorCount}枚も出た今夜の鑑定は偶然ではありません。「${outcomeCard.name}」が${u.name}${p ? ` × ${p.name}` : ''}の結末を照らしています——自分の本音を小さくするのをやめた瞬間、沈黙は確かな答えへ動き出します。`,
      }
    }
    if (locale === 'zh-TW') {
      return {
        title: '命運轉折點正在逼近',
        summary: `這組牌陣出現了 ${majorCount} 張大阿爾克那，絕非背景雜訊。「${outcomeCard.name}」為${u.name}${p ? ` × ${p.name}` : ''}封緘結局：當你不再委屈自己的真心，停滯將瞬間迎來明朗轉動。`,
      }
    }
    return {
      title: 'A Fated Turning Point Approaches',
      summary: `With ${majorCount} Major Arcana shaping "${s.title}", this isn't background noise. ${outcomeCard.name} seals the spread for ${u.name}${p ? ` × ${p.name}` : ''}: clarity breaks the stillness once you stop shrinking your truth.`,
    }
  }

  if (reversedCount >= 2) {
    if (locale === 'ja') {
      return {
        title: '言えない抵抗——主導権を取り戻すとき',
        summary: `複数の逆位置が「${theirCard.name}」の奥にある迷いを映しています。${u.name}（${el[u.element]}）のあなたが曖昧なサインを追い続けるのをやめた瞬間、相手の本当の覚悟が試されます。`,
      }
    }
    if (locale === 'zh-TW') {
      return {
        title: '暗潮猶豫期——把重心收回到自己身上',
        summary: `多張逆位揭示了「${theirCard.name}」背後說不出口的掙扎。對${u.name}（${el[u.element]}）而言，當你停止解讀零碎訊號、讓對方用行動證明誠意，主導權就會瞬間回到你手中。`,
      }
    }
    return {
      title: 'Unspoken Resistance — Reclaim Your Gravity',
      summary: `Multiple reversed currents point to hidden hesitation around ${theirCard.name}. For a ${u.name} (${u.element}), power snaps back the second you stop decoding breadcrumbs and let their actions prove their intent.`,
    }
  }

  if (outcomeRaw.card.element === userSign.element && !outcomeRaw.reversed) {
    if (locale === 'ja') {
      return {
        title: 'エレメントの追い風があなた側へ傾く',
        summary: `「${outcomeCard.name}」があなたの「${el[u.element]}」の波動と美しく共鳴しています。「${theirCard.name}」を巡る曖昧さは、あなたが自分のペースを守ることで確かな進展へ変わります。`,
      }
    }
    if (locale === 'zh-TW') {
      return {
        title: '元素共振正全面偏向你這邊',
        summary: `「${outcomeCard.name}」與你的${el[u.element]}本質完美呼應。原本圍繞「${theirCard.name}」的不確定，只要你穩住自身步調，將迎來清晰可見的推進。`,
      }
    }
    return {
      title: 'Elemental Alignment Tips in Your Favor',
      summary: `${outcomeCard.name} mirrors your own ${u.element} element cleanly. What felt uncertain around ${theirCard.name} shifts toward unmistakable movement when you move on your terms.`,
    }
  }

  if (locale === 'ja') {
    return {
      title: `「${outcomeCard.name}」が最後の鍵を握る`,
      summary: `相手の「${theirCard.name}${theirRaw.reversed ? `（${revTag}）` : ''}」の裏には見せない想いが宿っています。けれど「${outcomeCard.name}${outcomeRaw.reversed ? `（${revTag}）` : ''}」は、${u.name}のあなたに一時的な熱ではなく継続する誠実さを選ぶよう告げています。`,
    }
  }
  if (locale === 'zh-TW') {
    return {
      title: `「${outcomeCard.name}」握著最終關鍵鑰匙`,
      summary: `對方的「${theirCard.name}${theirRaw.reversed ? `（${revTag}）` : ''}」背後其實藏著比表面更多的在意；而「${outcomeCard.name}${outcomeRaw.reversed ? `（${revTag}）` : ''}」提醒${u.name}的你：別只看午夜心動，更要看白晝裡的穩定行動。`,
    }
  }
  return {
    title: `${outcomeCard.name} Holds the Final Key`,
    summary: `Behind their ${theirCard.name}${theirRaw.reversed ? ' (Reversed)' : ''} lies more feeling than they show — yet ${outcomeCard.name}${outcomeRaw.reversed ? ' (Reversed)' : ''} reminds your ${u.name} heart to demand consistency, not just midnight intensity.`,
  }
}

export function buildStorySlides(
  scenario: Scenario,
  character: Character,
  userSign: ZodiacSign,
  partnerSign: ZodiacSign | null,
  drawnCards: DrawnCard[],
  locale: Locale = 'en',
): { slides: StorySlide[]; verdictTitle: string; verdictSummary: string } {
  const s = resolveScenario(scenario, locale)
  const c = resolveCharacter(character, locale)
  const u = resolveZodiac(userSign, locale)
  const p = partnerSign ? resolveZodiac(partnerSign, locale) : null
  const copy = UI_COPY[locale]

  const opener =
    c.voice_openers[(scenario.title.length + userSign.name.length) % c.voice_openers.length]
  const closer =
    c.voice_closers[(drawnCards[0].card.number + userSign.name.length) % c.voice_closers.length]

  const chemistry = computePartnerChemistry(userSign, partnerSign, locale)
  const verdict = deriveVerdict(scenario, drawnCards, userSign, partnerSign, locale)

  const prologueLabel =
    locale === 'ja'
      ? `プロローグ • ${s.mood_tag}`
      : locale === 'zh-TW'
        ? `序章 • ${s.mood_tag}`
        : `PROLOGUE • ${s.mood_tag}`

  const slides: StorySlide[] = [
    {
      id: 'slide-opening',
      kind: 'opening',
      chapterLabel: prologueLabel,
      headline: s.title,
      speakerDialogue: opener,
      subInsight: chemistry
        ? `${chemistry.title} (${chemistry.aspectLabel}): ${chemistry.summary}`
        : locale === 'ja'
          ? `${u.symbol} ${u.name}（${copy.elements[u.element]}）に合わせた鑑定。${s.hook_question}`
          : locale === 'zh-TW'
            ? `為 ${u.symbol} ${u.name}（${copy.elements[u.element]}）校準的專屬牌陣。${s.hook_question}`
            : `Reading tuned for ${u.symbol} ${u.name} (${u.element} • ${u.modality}). ${s.hook_question}`,
      blindspotNote: `${copy.sheet.blindspotTitle(u.name)}: ${u.emotional_blindspot}`,
    },
  ]

  drawnCards.forEach((drawn, idx) => {
    const baseCard = getTarotCardById(drawn.card.id) ?? drawn.card
    const locCard = resolveTarotCard(baseCard, locale)
    const slotLabel = copy.slots[drawn.slot]
    const slotPrompt = s.slot_prompts[drawn.slot]
    const synergy = computeElementSynergy(
      userSign.element,
      baseCard.element,
      drawn.reversed,
      locale,
      baseCard,
      userSign,
      partnerSign,
    )
    const loveReading = drawn.reversed ? locCard.reversed_love : locCard.upright_love
    const revSuffix = drawn.reversed ? ` (${copy.story.reversedTag})` : ''

    let characterFraming: string
    if (locale === 'ja') {
      characterFraming =
        character.id === 'vespera'
          ? `「${locCard.story_dialogue}」ここに現れた『${locCard.name}${revSuffix}』を見なさい——${loveReading}`
          : character.id === 'kael'
            ? `第${idx + 1}配置に『${locCard.name}${revSuffix}』が噛み合った。「${locCard.story_dialogue}」${loveReading}`
            : `「${locCard.story_dialogue}」『${locCard.name}${revSuffix}』があなたへ囁いているわ——${loveReading}`
    } else if (locale === 'zh-TW') {
      characterFraming =
        character.id === 'vespera'
          ? `「${locCard.story_dialogue}」看清楚落在這裡的『${locCard.name}${revSuffix}』——${loveReading}`
          : character.id === 'kael'
            ? `第 ${idx + 1} 牌位鎖定了『${locCard.name}${revSuffix}』。「${locCard.story_dialogue}」${loveReading}`
            : `「${locCard.story_dialogue}」聽聽『${locCard.name}${revSuffix}』對你輕聲說的話：${loveReading}`
    } else {
      characterFraming =
        character.id === 'vespera'
          ? `"${locCard.story_dialogue}" Look at ${locCard.name}${drawn.reversed ? ' inverted' : ''} here — ${loveReading}`
          : character.id === 'kael'
            ? `${locCard.name}${revSuffix} locks into slot ${idx + 1}. "${locCard.story_dialogue}" ${loveReading}`
            : `"${locCard.story_dialogue}" Feel what ${locCard.name}${drawn.reversed ? ' in shadow' : ''} is whispering to you: ${loveReading}`
    }

    const actLabel =
      locale === 'ja'
        ? `第${SPREAD_SLOTS[idx].numeral}幕 • ${slotLabel}`
        : locale === 'zh-TW'
          ? `第 ${SPREAD_SLOTS[idx].numeral} 幕 • ${slotLabel}`
          : `ACT ${SPREAD_SLOTS[idx].numeral} • ${slotLabel.toUpperCase()}`

    slides.push({
      id: `slide-card-${drawn.slot}`,
      kind: 'card',
      chapterLabel: actLabel,
      headline: `${locCard.name}${revSuffix}`,
      speakerDialogue: characterFraming,
      subInsight: slotPrompt,
      synergy,
      drawnCard: { ...drawn, slotLabel, card: locCard },
    })
  })

  const c0 = resolveTarotCard(drawnCards[0].card, locale)
  const c1 = resolveTarotCard(drawnCards[1].card, locale)
  const c2 = resolveTarotCard(drawnCards[2].card, locale)

  let synthesisText: string
  if (locale === 'ja') {
    synthesisText = p
      ? `${u.name}（${copy.elements[u.element]}）と${p.name}（${copy.elements[p.element]}）の軌跡の中で、あなたの『${c0.name}』と相手の『${c1.name}』が響き合い、最後に『${c2.name}』が扉を動かします。${u.name}特有の影——${u.love_shadow}——に気づくだけで、流れは一気に変わります。`
      : `『${c0.name}』から相手の『${c1.name}』、そして『${c2.name}』へ続く一本の赤い糸を見てください。${u.name}のあなたの最強の武器は「${u.magnetic_trait}」です。`
  } else if (locale === 'zh-TW') {
    synthesisText = p
      ? `在${u.name}（${copy.elements[u.element]}）與${p.name}（${copy.elements[p.element]}）的星盤交錯裡，你的『${c0.name}』與對方隱藏的『${c1.name}』正面交會，而『${c2.name}』將決定下一步走向。留意${u.name}的慣性陰影：${u.love_shadow}`
      : `把『${c0.name}』、對方心底的『${c1.name}』與結局『${c2.name}』連成一條紅線。你身為${u.name}最迷人的力量在於：${u.magnetic_trait}別讓慣性不安蓋過了你的光芒。`
  } else {
    synthesisText = p
      ? `Between your ${u.name} (${u.element}) pulse and ${p.name}'s (${p.element}) rhythm, ${c0.name} collides with their ${c1.name}. Watch out for your classic ${u.name} shadow — ${u.love_shadow.toLowerCase()} — while ${c2.name} decides where the story breaks next.`
      : `Trace the line from ${c0.name} through their hidden ${c1.name} into ${c2.name}. Your ${u.name} superpower is ${u.magnetic_trait.toLowerCase()} Don't let ${u.love_shadow.toLowerCase()} cloud the signal.`
  }

  slides.push({
    id: 'slide-synthesis',
    kind: 'synthesis',
    chapterLabel:
      locale === 'ja'
        ? '隠された赤い糸 • 星座シナジー統合'
        : locale === 'zh-TW'
          ? '隱藏紅線 • 星座元素總結'
          : 'THE HIDDEN THREAD • ZODIAC SYNTHESIS',
    headline: chemistry
      ? chemistry.title
      : locale === 'ja'
        ? `${u.symbol} ${u.name}の深層共鳴`
        : locale === 'zh-TW'
          ? `${u.symbol} ${u.name} 的深層共振`
          : `${u.symbol} ${u.name} Shadow Resonance`,
    speakerDialogue: synthesisText,
    subInsight: closer,
    blindspotNote: `${copy.sheet.blindspotTitle(u.name)}: ${u.emotional_blindspot}`,
  })

  slides.push({
    id: 'slide-finale',
    kind: 'finale',
    chapterLabel:
      locale === 'ja'
        ? '最終神託 • アーカイブ保存済み'
        : locale === 'zh-TW'
          ? '最終判決 • 已封存於檔案庫'
          : 'FINAL VERDICT • SEALED IN ARCHIVE',
    headline: verdict.title,
    speakerDialogue: verdict.summary,
    subInsight: c.signature_phrase,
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
  locale: Locale = 'en',
  scenario?: Scenario,
): string {
  const copy = UI_COPY[locale]
  const u = resolveZodiac(userSign, locale)
  const p = partnerSign ? resolveZodiac(partnerSign, locale) : null
  const c = resolveCharacter(character, locale)
  const title = scenario ? resolveScenario(scenario, locale).title : session.scenarioTitle

  const pairLabel = p
    ? `${u.symbol} ${u.name} × ${p.symbol} ${p.name}`
    : `${u.symbol} ${u.name} (${copy.elements[u.element]})`

  const cardsBlock = session.drawnCards
    .map((d, idx) => {
      const card = resolveTarotCard(d.card, locale)
      const slot = copy.slots[d.slot]
      const rev = d.reversed ? ` (${copy.story.reversedTag})` : ''
      return `${SPREAD_SLOTS[idx].numeral}. ${slot}: ${card.name}${rev} [${copy.elements[card.element]}]`
    })
    .join('\n')

  const header =
    locale === 'ja'
      ? '✦ TAROTZODIAC — 真夜中のアルカナ ✦'
      : locale === 'zh-TW'
        ? '✦ TAROTZODIAC — 午夜塔羅星盤 ✦'
        : '✦ TAROTZODIAC — MIDNIGHT ARCANA ✦'

  const verdictLine =
    locale === 'ja' ? '最終神託' : locale === 'zh-TW' ? '最終結論' : 'Verdict'

  return [
    header,
    `“${title}”`,
    `${c.full_title} | ${pairLabel}`,
    ``,
    cardsBlock,
    ``,
    `${verdictLine}: ${session.verdictTitle}`,
    session.verdictSummary,
  ].join('\n')
}
