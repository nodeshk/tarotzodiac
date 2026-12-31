import type { CategoryFilter, ElementType, Locale, SpreadSlotKey, TarotSuit } from '../../types'

export const LOCALE_OPTIONS: {
  id: Locale
  short: string
  compact: string
  native: string
}[] = [
  { id: 'en', short: 'EN', compact: 'EN', native: 'English' },
  { id: 'ja', short: '日本語', compact: '日', native: '日本語' },
  { id: 'zh-TW', short: '繁中', compact: '繁', native: '繁體中文' },
]

export interface UiDictionary {
  brandSub: string
  nav: {
    discover: string
    daily: string
    wiki: string
    saved: string
  }
  categories: Record<CategoryFilter, string>
  elements: Record<ElementType, string>
  modalities: Record<'Cardinal' | 'Fixed' | 'Mutable', string>
  suits: Record<TarotSuit, string>
  slots: Record<SpreadSlotKey, string>
  slotShort: Record<SpreadSlotKey, string>
  home: {
    featuredBadge: string
    triggerTitle: string
    triggerSub: string
    readBy: string
    enterSpreadCta: string
    spreadsCount: (n: number) => string
    readingsCount: (n: number) => string
    dailyTeaserEyebrow: string
    dailyTeaserTitle: string
    dailyTeaserCta: string
    consultGuideCta: string
    topRankedBadge: string
    changeSignTitle: string
    changeSignSub: string
    shelves: {
      seasonalEyebrow: string
      seasonalTitle: string
      trendingEyebrow: string
      trendingTitle: string
      reunionEyebrow: string
      reunionTitle: string
      secretEyebrow: string
      secretTitle: string
      situationshipEyebrow: string
      situationshipTitle: string
      guidesEyebrow: string
      guidesTitle: string
      curatedEyebrow: string
    }
  }
  sheet: {
    yourSign: string
    blindspotTitle: (signName: string) => string
    tarotRulerPrefix: string
    addPartner: string
    theirSignLabel: (symbol: string, name: string) => string
    addBtn: string
    clearBtn: string
    startDrawCta: string
  }
  ritual: {
    shufflingHeadline: string
    shufflingSub: (guideName: string, element: string) => string
    allSpoken: string
    selectSlotPrompt: (numeral: string, slotLabel: string) => string
    readySub: (guideName: string) => string
    tapFanSub: string
    tapFanSlot: string
    waitingSlot: string
    reshuffle: string
    letFateDraw: (left: number) => string
    enterStoryCta: string
  }
  story: {
    slideOf: (current: number, total: number) => string
    tapCardFlip: string
    positionPrefix: string
    cardElementBadge: (element: string) => string
    loreToggleOpen: string
    loreToggleClose: string
    symbolismLabel: string
    adviceLabel: string
    timingLabel: string
    astrologyLabel: string
    savedAutoNotice: string
    shareCta: string
    copiedCta: string
    shareCardCta: string
    shareCardDoneCta: string
    replayCta: string
    backToDiscoverCta: string
    backBtn: string
    nextBtn: string
    tapRightHint: string
    reversedTag: string
    uprightTag: string
    feedbackTitle: string
    feedbackSubtitle: string
    feedbackAccurate: string
    feedbackClarity: string
    feedbackVague: string
    feedbackNotePlaceholder: string
    feedbackSendGithub: string
    feedbackThanks: string
  }
  daily: {
    eyebrow: string
    title: string
    subtitle: string
    promptHeadline: string
    promptSub: (symbol: string, signName: string) => string
    drawCta: string
    shareCta: string
    copiedCta: string
    redrawCta: string
    wikiBoxTitle: string
  }
  saved: {
    eyebrow: string
    title: string
    subtitle: string
    emptyTitle: string
    emptyBody: string
    exploreCta: string
    reopenCta: string
    shareCta: string
    copiedCta: string
  }
  wiki: {
    eyebrow: string
    title: string
    subtitle: string
    tarotTab: string
    zodiacTab: string
    searchPlaceholder: string
    allSuits: string
    cardsCount: (n: number) => string
    uprightBtn: string
    reversedBtn: string
    symbolismLabel: string
    astrologyLabel: string
    zodiacAffinityLabel: string
    uprightLabel: string
    reversedLabel: string
    adviceLabel: string
    timingLabel: string
    dialogueLabel: string
    tarotRulerLabel: string
    decanCardsLabel: string
    houseLabel: string
    rulingPlanetLabel: string
    polarityLabel: string
    attachmentLabel: string
    loveLanguageLabel: string
    magneticTraitLabel: string
    blindspotLabel: string
    loveShadowLabel: string
    redFlagLabel: string
    greenFlagLabel: string
    bestMatchesLabel: string
    karmicMatchesLabel: string
    emptySearch: string
    tapCardHint: string
  }
}

export const UI_COPY: Record<Locale, UiDictionary> = {
  en: {
    brandSub: 'Midnight Arcana • 78 Cards',
    nav: {
      discover: 'Discover',
      daily: 'Daily',
      wiki: 'Wiki',
      saved: 'Saved',
    },
    categories: {
      All: 'All',
      Seasonal: 'Seasonal',
      'Reunion / Ex': 'Reunion / Ex',
      'Secret Feelings': 'Secret Feelings',
      Situationship: 'Situationship',
      Compatibility: 'Compatibility',
    },
    elements: {
      Fire: 'Fire',
      Water: 'Water',
      Air: 'Air',
      Earth: 'Earth',
    },
    modalities: {
      Cardinal: 'Cardinal',
      Fixed: 'Fixed',
      Mutable: 'Mutable',
    },
    suits: {
      'Major Arcana': 'Major Arcana',
      Wands: 'Wands',
      Cups: 'Cups',
      Swords: 'Swords',
      Pentacles: 'Pentacles',
    },
    slots: {
      you: 'You',
      their_hidden_emotion: 'Their Hidden Emotion',
      outcome: 'The Outcome',
    },
    slotShort: {
      you: 'You',
      their_hidden_emotion: 'Hidden',
      outcome: 'Outcome',
    },
    home: {
      featuredBadge: 'Featured Tonight',
      triggerTitle: 'What happened tonight?',
      triggerSub: 'Start from the moment, not the category.',
      readBy: 'Read by',
      enterSpreadCta: 'Enter 3-Card Story Spread',
      spreadsCount: (n) => `${n} spread${n === 1 ? '' : 's'}`,
      readingsCount: (n) => `${n} reading${n === 1 ? '' : 's'}`,
      dailyTeaserEyebrow: 'Daily Omen Pulse',
      dailyTeaserTitle: 'Pull your one-card love omen',
      dailyTeaserCta: 'Draw Now',
      consultGuideCta: 'Consult Guide',
      topRankedBadge: 'Spotlight',
      changeSignTitle: 'Choose Your Zodiac Sign',
      changeSignSub: 'Personalizes your element synergy, daily card & lore affinities.',
      shelves: {
        seasonalEyebrow: 'New Year · Limited Season',
        seasonalTitle: 'Your Year in Love',
        trendingEyebrow: 'Start With a Question',
        trendingTitle: 'Midnight Questions',
        reunionEyebrow: 'No Contact & Second Chances',
        reunionTitle: 'Reunion / Ex',
        secretEyebrow: 'Read Between Their Lines',
        secretTitle: 'Secret Feelings',
        situationshipEyebrow: 'Gray Zones & Cosmic Pull',
        situationshipTitle: 'Situationship & Compatibility',
        guidesEyebrow: 'Choose Your Voice',
        guidesTitle: 'The Midnight Guides',
        curatedEyebrow: 'Curated Collection',
      },
    },
    sheet: {
      yourSign: 'Your Zodiac Sign',
      blindspotTitle: (signName) => `${signName} Emotional Blindspot`,
      tarotRulerPrefix: 'Tarot Ruler:',
      addPartner: "Add Partner's / Their Sign (Optional)",
      theirSignLabel: (symbol, name) => `Their Sign: ${symbol} ${name}`,
      addBtn: '+ Add',
      clearBtn: 'Clear',
      startDrawCta: 'Shuffle & Draw 3 Cards',
    },
    ritual: {
      shufflingHeadline: 'Shuffling the 78-Card Arcana…',
      shufflingSub: (guideName, element) =>
        `${guideName} is tuning the spread to your ${element} energy.`,
      allSpoken: 'All three cards have spoken. Step into the reading.',
      selectSlotPrompt: (numeral, slotLabel) =>
        `Select Card ${numeral} of 3 — ${slotLabel}`,
      readySub: (guideName) =>
        `${guideName} is ready to reveal your personalized story slides.`,
      tapFanSub:
        'Hold your question in mind and tap any gilded card from the fan below.',
      tapFanSlot: 'Tap Fan',
      waitingSlot: 'Waiting',
      reshuffle: 'Reshuffle',
      letFateDraw: (left) => `Let Fate Draw (${left} left)`,
      enterStoryCta: 'Enter Story Reading',
    },
    story: {
      slideOf: (current, total) => `Slide ${current} of ${total}`,
      tapCardFlip: 'Tap card to flip',
      positionPrefix: 'Position:',
      cardElementBadge: (element) => `${element} Card`,
      loreToggleOpen: 'Arcana Symbolism & Timing',
      loreToggleClose: 'Hide Lore',
      symbolismLabel: 'Iconography & Symbolism',
      adviceLabel: 'Oracle Guidance',
      timingLabel: 'Timing Signature',
      astrologyLabel: 'Astrology',
      savedAutoNotice: 'Automatically saved to your Reading Archive',
      shareCta: 'Share Card Result',
      copiedCta: 'Copied Reading to Clipboard!',
      shareCardCta: 'Save / Share Verdict Card',
      shareCardDoneCta: 'Verdict Card Ready',
      replayCta: 'Replay Slides',
      backToDiscoverCta: 'Back to Discover',
      backBtn: 'Back',
      nextBtn: 'Next',
      tapRightHint: 'Tap right to continue',
      reversedTag: 'Reversed',
      uprightTag: 'Upright',
      feedbackTitle: 'Did this reading resonate?',
      feedbackSubtitle: 'Anonymous signal improves tomorrow’s midnight oracle.',
      feedbackAccurate: 'Hit home',
      feedbackClarity: 'Clear insight',
      feedbackVague: 'Too vague',
      feedbackNotePlaceholder: 'Optional: what question do you wish existed?',
      feedbackSendGithub: 'Send Anonymous Signal',
      feedbackThanks: 'Signal recorded — thank you for shaping the oracle.',
    },
    daily: {
      eyebrow: 'Daily Midnight Pulse',
      title: 'Daily Love Card',
      subtitle:
        'One card pulled from the 78-card deck, attuned to your zodiac element and unspoken emotional current today.',
      promptHeadline: 'What energy is hovering over your love life today?',
      promptSub: (symbol, signName) =>
        `Tap the face-down card or press below to draw for ${symbol} ${signName}.`,
      drawCta: "Draw Today's Card",
      shareCta: 'Share Daily',
      copiedCta: 'Copied!',
      redrawCta: 'Redraw',
      wikiBoxTitle: 'Arcana Lore & Timing',
    },
    saved: {
      eyebrow: 'Local Midnight Vault',
      title: 'Saved Readings',
      subtitle:
        'Every completed 3-card story spread is automatically archived on your device so you can revisit or share it anytime.',
      emptyTitle: 'Your archive is still quiet',
      emptyBody:
        'Choose a relationship scenario from Discover and draw 3 cards to unlock your first visual-novel reading.',
      exploreCta: 'Explore Scenarios',
      reopenCta: 'Reopen Story',
      shareCta: 'Share',
      copiedCta: 'Copied',
    },
    wiki: {
      eyebrow: 'Golden Dawn & Relationship Codex',
      title: 'Arcana & Zodiac Wiki',
      subtitle:
        'Explore the complete 78-card Tarot deck, planetary decans, Rider-Waite symbolism, and all 12 relationship archetypes.',
      tarotTab: '78 Tarot Arcana',
      zodiacTab: '12 Zodiac Signs',
      searchPlaceholder: 'Search card name, keyword, or planet…',
      allSuits: 'All Suits',
      cardsCount: (n) => `${n} cards`,
      uprightBtn: 'Upright',
      reversedBtn: 'Reversed',
      symbolismLabel: 'Iconography & Symbolism',
      astrologyLabel: 'Astrological Correspondence',
      zodiacAffinityLabel: 'Zodiac Affinity',
      uprightLabel: 'Upright in Love',
      reversedLabel: 'Reversed Shadow',
      adviceLabel: 'Oracle Guidance',
      timingLabel: 'Timing Signature',
      dialogueLabel: 'Guide Voice',
      tarotRulerLabel: 'Canonical Tarot Ruler',
      decanCardsLabel: 'Decan & Affinity Cards',
      houseLabel: 'House',
      rulingPlanetLabel: 'Ruler',
      polarityLabel: 'Polarity',
      attachmentLabel: 'Attachment Tendency',
      loveLanguageLabel: 'Love Language',
      magneticTraitLabel: 'Magnetic Trait',
      blindspotLabel: 'Emotional Blindspot',
      loveShadowLabel: 'Love Shadow',
      redFlagLabel: 'Red Flag Trigger',
      greenFlagLabel: 'Green Flag Key',
      bestMatchesLabel: 'Harmonious Matches',
      karmicMatchesLabel: 'Karmic Pull Matches',
      emptySearch: 'No Tarot cards matched that filter. Try another keyword or suit.',
      tapCardHint: 'Tap card to flip',
    },
  },

  ja: {
    brandSub: '真夜中のアルカナ • 78枚完全版',
    nav: {
      discover: '見つける',
      daily: '今日',
      wiki: '事典',
      saved: '履歴',
    },
    categories: {
      All: 'すべて',
      Seasonal: '季節限定',
      'Reunion / Ex': '復縁・元恋人',
      'Secret Feelings': '隠された本音',
      Situationship: '曖昧な関係',
      Compatibility: '相性・運命',
    },
    elements: {
      Fire: '火',
      Water: '水',
      Air: '風',
      Earth: '地',
    },
    modalities: {
      Cardinal: '活動宮',
      Fixed: '不動宮',
      Mutable: '柔軟宮',
    },
    suits: {
      'Major Arcana': '大アルカナ',
      Wands: 'ワンド',
      Cups: 'カップ',
      Swords: 'ソード',
      Pentacles: 'ペンタクル',
    },
    slots: {
      you: 'あなたの現在地',
      their_hidden_emotion: '相手の本音',
      outcome: '二人の結末',
    },
    slotShort: {
      you: 'あなた',
      their_hidden_emotion: '相手の本音',
      outcome: '結末',
    },
    home: {
      featuredBadge: '今夜のおすすめ',
      triggerTitle: '今夜、何があった？',
      triggerSub: 'カテゴリではなく、その瞬間から始める。',
      readBy: '案内人:',
      enterSpreadCta: '3枚引きストーリー鑑定へ',
      spreadsCount: (n) => `${n}件の鑑定`,
      readingsCount: (n) => `${n}件のシナリオ`,
      dailyTeaserEyebrow: '今日の恋愛オラクル',
      dailyTeaserTitle: '今日の1枚で恋の空気を視る',
      dailyTeaserCta: '今すぐ引く',
      consultGuideCta: 'この占い師に相談',
      topRankedBadge: '注目鑑定',
      changeSignTitle: 'あなたの星座を選択',
      changeSignSub: '相性共鳴・今日の1枚・事典の守護リンクに反映されます。',
      shelves: {
        seasonalEyebrow: '新年・季節限定',
        seasonalTitle: '今年の恋の行方',
        trendingEyebrow: '問いから始める',
        trendingTitle: '真夜中の問い',
        reunionEyebrow: '音信不通・やり直しの行方',
        reunionTitle: '復縁・元恋人',
        secretEyebrow: '沈黙の裏にある想い',
        secretTitle: '隠された本音',
        situationshipEyebrow: 'グレーゾーンと星の引力',
        situationshipTitle: '曖昧な関係・相性',
        guidesEyebrow: '占い師を選ぶ',
        guidesTitle: '真夜中の案内人たち',
        curatedEyebrow: 'カテゴリー特集',
      },
    },
    sheet: {
      yourSign: 'あなたの星座',
      blindspotTitle: (signName) => `${signName}の恋愛の盲点`,
      tarotRulerPrefix: '守護タロット:',
      addPartner: '相手の星座を追加する（任意）',
      theirSignLabel: (symbol, name) => `相手の星座: ${symbol} ${name}`,
      addBtn: '+ 追加',
      clearBtn: '解除',
      startDrawCta: 'シャッフルして3枚引く',
    },
    ritual: {
      shufflingHeadline: '78枚のタロットをシャッフル中…',
      shufflingSub: (guideName, element) =>
        `${guideName}があなたの「${element}」の波動に合わせています。`,
      allSpoken: '3枚のカードが出揃いました。物語の扉を開きましょう。',
      selectSlotPrompt: (numeral, slotLabel) =>
        `${numeral}枚目を選んでください — ${slotLabel}`,
      readySub: (guideName) =>
        `${guideName}があなた専用のストーリー鑑定を紡ぎます。`,
      tapFanSub: '知りたい想いを胸に浮かべ、扇状のカードから直感で選んでください。',
      tapFanSlot: 'カードを選ぶ',
      waitingSlot: '待機中',
      reshuffle: '切り直す',
      letFateDraw: (left) => `運命に任せる（残り${left}枚）`,
      enterStoryCta: 'ストーリー鑑定を読む',
    },
    story: {
      slideOf: (current, total) => `スライド ${current} / ${total}`,
      tapCardFlip: 'カードをタップして裏返す',
      positionPrefix: '配置の意味:',
      cardElementBadge: (element) => `${element}のカード`,
      loreToggleOpen: '象徴・助言・時期を見る',
      loreToggleClose: '解説を閉じる',
      symbolismLabel: '図像と象徴',
      adviceLabel: 'オラクルの助言',
      timingLabel: '時期のサイン',
      astrologyLabel: '占星術対応',
      savedAutoNotice: '鑑定履歴に自動保存されました',
      shareCta: '鑑定結果をコピーして共有',
      copiedCta: 'クリップボードにコピーしました！',
      shareCardCta: '結果カードを保存・共有',
      shareCardDoneCta: '結果カードを作成しました',
      replayCta: '最初から読み返す',
      backToDiscoverCta: 'トップへ戻る',
      backBtn: '戻る',
      nextBtn: '次へ',
      tapRightHint: '右側タップで進む',
      reversedTag: '逆位置',
      uprightTag: '正位置',
      feedbackTitle: 'この鑑定は心に響きましたか？',
      feedbackSubtitle: '匿名の反応が明日の真夜中オラクルを進化させます。',
      feedbackAccurate: '刺さった',
      feedbackClarity: '視界が開けた',
      feedbackVague: '少し曖昧',
      feedbackNotePlaceholder: '任意：次に占ってほしい悩みのテーマは？',
      feedbackSendGithub: '匿名フィードバックを送る',
      feedbackThanks: 'シグナルを受け取りました。明日の進化に活かします。',
    },
    daily: {
      eyebrow: '今夜のデイリー・パルス',
      title: '今日の恋愛タロット',
      subtitle:
        '78枚から今日だけの1枚を引き、あなたの星座エレメントと響き合う恋の気配を読み解きます。',
      promptHeadline: '今日のあなたの恋を包む空気は？',
      promptSub: (symbol, signName) =>
        `カードをタップするか下のボタンから ${symbol} ${signName} の今日の1枚を引いてください。`,
      drawCta: '今日のカードを引く',
      shareCta: '結果を共有',
      copiedCta: 'コピー済み',
      redrawCta: '引き直す',
      wikiBoxTitle: 'アルカナ象徴＆タイミング解説',
    },
    saved: {
      eyebrow: 'ローカル鑑定アーカイブ',
      title: '保存した鑑定',
      subtitle:
        '完了した3枚引きストーリー鑑定は自動的に端末へ保存され、いつでも読み返せます。',
      emptyTitle: 'まだ保存された鑑定はありません',
      emptyBody:
        '「見つける」から気になる恋のシナリオを選び、3枚のカードを引いてみましょう。',
      exploreCta: 'シナリオを見る',
      reopenCta: '物語を開く',
      shareCta: '共有',
      copiedCta: '完了',
    },
    wiki: {
      eyebrow: '黄金の夜明け団 × 恋愛星盤事典',
      title: 'アルカナ＆星座ウィキ',
      subtitle:
        '78枚のタロット象徴・惑星デカン対応から、12星座の愛着傾向・地雷・運命の相性までを完全収録。',
      tarotTab: '78枚タロット事典',
      zodiacTab: '12星座プロフィール',
      searchPlaceholder: 'カード名・キーワード・惑星で検索…',
      allSuits: 'すべて',
      cardsCount: (n) => `${n}枚`,
      uprightBtn: '正位置',
      reversedBtn: '逆位置',
      symbolismLabel: '図像と象徴',
      astrologyLabel: '占星術対応（惑星・デカン）',
      zodiacAffinityLabel: '共鳴する星座',
      uprightLabel: '正位置の恋愛解釈',
      reversedLabel: '逆位置の影・注意点',
      adviceLabel: 'オラクルの助言',
      timingLabel: '時期のサイン',
      dialogueLabel: '案内人の囁き',
      tarotRulerLabel: '守護大アルカナ',
      decanCardsLabel: '対応するデカン／コートカード',
      houseLabel: 'ハウス',
      rulingPlanetLabel: '守護星',
      polarityLabel: '陰陽',
      attachmentLabel: '愛着傾向',
      loveLanguageLabel: '愛情表現',
      magneticTraitLabel: '魅了する磁力',
      blindspotLabel: '恋愛の盲点',
      loveShadowLabel: '無意識の影',
      redFlagLabel: '冷める地雷トリガー',
      greenFlagLabel: '心を開く鍵',
      bestMatchesLabel: '調和するベスト相性',
      karmicMatchesLabel: '惹かれ合う宿命相性',
      emptySearch: '一致するカードが見つかりません。別の言葉やスートでお試しください。',
      tapCardHint: 'タップで裏返す',
    },
  },

  'zh-TW': {
    brandSub: '午夜奧秘 • 完整 78 張塔羅',
    nav: {
      discover: '探索',
      daily: '每日',
      wiki: '百科',
      saved: '收藏',
    },
    categories: {
      All: '全部',
      Seasonal: '季節限定',
      'Reunion / Ex': '復合・前任',
      'Secret Feelings': '隱藏真心',
      Situationship: '曖昧關係',
      Compatibility: '星盤契合',
    },
    elements: {
      Fire: '火象',
      Water: '水象',
      Air: '風象',
      Earth: '土象',
    },
    modalities: {
      Cardinal: '開創',
      Fixed: '固定',
      Mutable: '變動',
    },
    suits: {
      'Major Arcana': '大阿爾克那',
      Wands: '權杖',
      Cups: '聖杯',
      Swords: '寶劍',
      Pentacles: '錢幣',
    },
    slots: {
      you: '你的心境',
      their_hidden_emotion: '對方的隱藏情緒',
      outcome: '最終走向',
    },
    slotShort: {
      you: '你',
      their_hidden_emotion: '對方真心',
      outcome: '走向',
    },
    home: {
      featuredBadge: '今晚精選',
      triggerTitle: '今晚，發生了什麼？',
      triggerSub: '從那個瞬間開始，而不是從分類開始。',
      readBy: '解牌導師：',
      enterSpreadCta: '進入三牌故事解讀',
      spreadsCount: (n) => `${n} 組牌陣`,
      readingsCount: (n) => `${n} 個主題`,
      dailyTeaserEyebrow: '今日愛情靈諭',
      dailyTeaserTitle: '抽取今日一張戀愛指引牌',
      dailyTeaserCta: '立即抽牌',
      consultGuideCta: '預約此導師解牌',
      topRankedBadge: '焦點解讀',
      changeSignTitle: '切換你的本命星座',
      changeSignSub: '即時套用至元素共振、每日一牌與星盤守護連結。',
      shelves: {
        seasonalEyebrow: '新年・季節限定',
        seasonalTitle: '今年的愛情走向',
        trendingEyebrow: '從一個問題開始',
        trendingTitle: '午夜的疑問',
        reunionEyebrow: '斷聯・回頭・未完之緣',
        reunionTitle: '復合・前任',
        secretEyebrow: '讀懂已讀不回背後的話',
        secretTitle: '隱藏真心',
        situationshipEyebrow: '曖昧拉扯與星座引力',
        situationshipTitle: '曖昧關係與契合度',
        guidesEyebrow: '選擇你的午夜導師',
        guidesTitle: '三大神秘解牌師',
        curatedEyebrow: '精選分類',
      },
    },
    sheet: {
      yourSign: '選擇你的星座',
      blindspotTitle: (signName) => `${signName}的情感盲點`,
      tarotRulerPrefix: '命定守護牌：',
      addPartner: '加入對方的星座（選填）',
      theirSignLabel: (symbol, name) => `對方星座：${symbol} ${name}`,
      addBtn: '+ 加入',
      clearBtn: '清除',
      startDrawCta: '洗牌並抽出 3 張牌',
    },
    ritual: {
      shufflingHeadline: '正在洗牌 78 張午夜塔羅…',
      shufflingSub: (guideName, element) =>
        `${guideName}正在校準你的${element}能量場。`,
      allSpoken: '三張命運之牌已揭曉，準備進入專屬解讀。',
      selectSlotPrompt: (numeral, slotLabel) =>
        `請抽取第 ${numeral} 張牌 — ${slotLabel}`,
      readySub: (guideName) =>
        `${guideName}已準備好為你展開專屬故事滑頁。`,
      tapFanSub: '在心中默念你的疑問，憑直覺點選下方扇形牌陣。',
      tapFanSlot: '點選抽牌',
      waitingSlot: '等待揭牌',
      reshuffle: '重新洗牌',
      letFateDraw: (left) => `交給命運抽取（剩 ${left} 張）`,
      enterStoryCta: '進入故事解讀',
    },
    story: {
      slideOf: (current, total) => `第 ${current} / ${total} 頁`,
      tapCardFlip: '點擊牌面翻轉檢視',
      positionPrefix: '牌位焦點：',
      cardElementBadge: (element) => `${element}牌面`,
      loreToggleOpen: '展開牌面象徵與時機',
      loreToggleClose: '收合百科細節',
      symbolismLabel: '圖像與象徵',
      adviceLabel: '神諭指引',
      timingLabel: '時機節奏',
      astrologyLabel: '星盤對應',
      savedAutoNotice: '已自動收藏至你的占卜紀錄',
      shareCta: '複製占卜結果卡片',
      copiedCta: '已複製到剪貼簿！',
      shareCardCta: '儲存／分享結論卡',
      shareCardDoneCta: '結論卡已準備好',
      replayCta: '重看故事',
      backToDiscoverCta: '返回探索',
      backBtn: '上一頁',
      nextBtn: '下一頁',
      tapRightHint: '點擊右側繼續',
      reversedTag: '逆位',
      uprightTag: '正位',
      feedbackTitle: '這次解讀說中你的心事了嗎？',
      feedbackSubtitle: '匿名回饋將幫助每日 AI 自我推演持續進化內容。',
      feedbackAccurate: '超準戳心',
      feedbackClarity: '豁然開朗',
      feedbackVague: '有點模糊',
      feedbackNotePlaceholder: '選填：你還想占卜什麼感情難題？',
      feedbackSendGithub: '送出匿名回饋訊號',
      feedbackThanks: '已記錄匿名訊號，感謝你讓午夜神諭更懂人心。',
    },
    daily: {
      eyebrow: '今日午夜能量',
      title: '每日愛情指引牌',
      subtitle:
        '從完整 78 張牌中為今日抽取一張核心牌，結合你的星座元素解讀當下情感暗流。',
      promptHeadline: '今天圍繞著你感情的能量是什麼？',
      promptSub: (symbol, signName) =>
        `點擊牌背或按下按鈕，為 ${symbol} ${signName} 抽取今日專屬牌。`,
      drawCta: '抽取今日之牌',
      shareCta: '分享今日牌',
      copiedCta: '已複製！',
      redrawCta: '重抽',
      wikiBoxTitle: '牌面象徵與時機解析',
    },
    saved: {
      eyebrow: '本機午夜檔案庫',
      title: '已儲存的占卜',
      subtitle:
        '每次完成的三牌故事解讀都會自動保存於此裝置，隨時可以重新展開或分享。',
      emptyTitle: '你的占卜檔案庫還是空的',
      emptyBody: '回到「探索」挑選一個觸動你的情感主題，抽出三張塔羅牌吧。',
      exploreCta: '探索主題',
      reopenCta: '重開故事',
      shareCta: '分享',
      copiedCta: '已複製',
    },
    wiki: {
      eyebrow: '金色黎明傳承 × 情感星盤典籍',
      title: '塔羅與星座百科',
      subtitle:
        '完整收錄 78 張塔羅象徵與行星區間對應，以及 12 星座的依附模式、地雷觸發點與宿命配對。',
      tarotTab: '78 張塔羅全書',
      zodiacTab: '12 星座戀愛檔案',
      searchPlaceholder: '搜尋牌名、關鍵字或行星對應…',
      allSuits: '全牌組',
      cardsCount: (n) => `${n} 張`,
      uprightBtn: '正位',
      reversedBtn: '逆位',
      symbolismLabel: '圖騰與象徵意涵',
      astrologyLabel: '星盤對應（行星 / 區間）',
      zodiacAffinityLabel: '共振星座連結',
      uprightLabel: '正位戀愛解析',
      reversedLabel: '逆位暗影警示',
      adviceLabel: '神諭行動建議',
      timingLabel: '時機與節奏',
      dialogueLabel: '導師午夜低語',
      tarotRulerLabel: '命定守護大阿爾克那',
      decanCardsLabel: '對應星區與宮廷牌組',
      houseLabel: '宮位',
      rulingPlanetLabel: '守護星',
      polarityLabel: '陰陽',
      attachmentLabel: '依附型態傾向',
      loveLanguageLabel: '核心愛的語言',
      magneticTraitLabel: '致命吸引力特質',
      blindspotLabel: '情感盲點',
      loveShadowLabel: '戀愛陰影面',
      redFlagLabel: '踩雷冷卻警報',
      greenFlagLabel: '卸防定心鑰匙',
      bestMatchesLabel: '天作和諧星座',
      karmicMatchesLabel: '宿命拉扯星座',
      emptySearch: '找不到符合的塔羅牌，請試試其他關鍵字或牌組分類。',
      tapCardHint: '點擊牌面翻轉',
    },
  },
}
