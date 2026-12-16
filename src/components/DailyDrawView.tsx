import { motion } from 'framer-motion'
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import {
  CHARACTERS,
  TAROT_DECK,
  ZODIAC_SIGNS,
  getCharacterById,
  getTarotCardById,
  resolveCharacter,
  resolveTarotCard,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { DailyDrawRecord, Locale, ZodiacSign } from '../types'
import {
  computeElementSynergy,
  pickCardOrientation,
  shuffleDeck,
} from '../utils/readingEngine'
import {
  getTodayKey,
  loadTodayDailyDraw,
  saveTodayDailyDraw,
} from '../utils/storage'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'

interface DailyDrawViewProps {
  userSign: ZodiacSign
  locale: Locale
  onChangeUserSign: (signId: string) => void
}

export function DailyDrawView({
  userSign,
  locale,
  onChangeUserSign,
}: DailyDrawViewProps) {
  const copy = UI_COPY[locale]
  const resolvedUser = resolveZodiac(userSign, locale)

  const [dailyRecord, setDailyRecord] = useState<DailyDrawRecord | null>(() =>
    loadTodayDailyDraw(),
  )
  const [isRevealed, setIsRevealed] = useState<boolean>(() =>
    Boolean(loadTodayDailyDraw()),
  )
  const [copied, setCopied] = useState(false)

  const rawDrawnCard = dailyRecord ? getTarotCardById(dailyRecord.cardId) : undefined
  const drawnCard = rawDrawnCard ? resolveTarotCard(rawDrawnCard, locale) : undefined
  const guide = resolveCharacter(
    dailyRecord ? getCharacterById(dailyRecord.characterId) : CHARACTERS[0],
    locale,
  )

  const synergy =
    rawDrawnCard && dailyRecord
      ? computeElementSynergy(
          userSign.element,
          rawDrawnCard.element,
          dailyRecord.reversed,
          locale,
          rawDrawnCard,
          userSign,
        )
      : null

  const handleDrawCard = () => {
    const picked = shuffleDeck(TAROT_DECK)[0]
    const reversed = pickCardOrientation()
    const randomGuide = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]

    const nextRecord: DailyDrawRecord = {
      date: getTodayKey(),
      userSignId: userSign.id,
      cardId: picked.id,
      reversed,
      characterId: randomGuide.id,
    }

    setDailyRecord(nextRecord)
    saveTodayDailyDraw(nextRecord)
    setIsRevealed(false)

    window.setTimeout(() => {
      setIsRevealed(true)
    }, 160)
  }

  const handleCopyDaily = async () => {
    if (!drawnCard || !dailyRecord) return
    const orient = dailyRecord.reversed
      ? copy.story.reversedTag
      : copy.story.uprightTag

    const text = [
      `✦ TAROTZODIAC — ${copy.daily.title} (${dailyRecord.date}) ✦`,
      `${resolvedUser.symbol} ${resolvedUser.name} (${copy.elements[userSign.element]})`,
      `${drawnCard.name} (${orient}) [${copy.elements[drawnCard.element]}]`,
      guide.full_title,
      ``,
      `“${drawnCard.story_dialogue}”`,
      dailyRecord.reversed ? drawnCard.reversed_love : drawnCard.upright_love,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2400)
  }

  return (
    <div className="space-y-5 px-4 pt-5 pb-28">
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
          {copy.daily.eyebrow} • {getTodayKey()}
        </p>
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-white">
          {copy.daily.title}
        </h1>
        <p className="text-xs leading-relaxed text-zinc-400">
          {copy.daily.subtitle}
        </p>
      </header>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {ZODIAC_SIGNS.map((rawSign) => {
          const sign = resolveZodiac(rawSign, locale)
          const active = sign.id === userSign.id
          return (
            <button
              key={sign.id}
              id={`daily-sign-${sign.id}`}
              type="button"
              onClick={() => onChangeUserSign(sign.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-white shadow-[0_0_16px_-4px_rgba(139,92,246,0.7)]'
                  : 'border-white/10 bg-[#141418] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>{sign.symbol}</span>
              <span>{sign.name}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-[#141418]/85 px-5 py-7 shadow-[0_18px_45px_rgba(0,0,0,0.7)]">
        <TarotCardVisual
          card={rawDrawnCard}
          isFlipped={isRevealed && Boolean(rawDrawnCard)}
          reversed={dailyRecord?.reversed}
          size="lg"
          highlightHex={guide.accent_hex}
          locale={locale}
          onClick={() => {
            if (!rawDrawnCard) {
              handleDrawCard()
            } else {
              setIsRevealed((r) => !r)
            }
          }}
          className="cursor-pointer"
        />

        {!drawnCard ? (
          <div className="mt-6 w-full space-y-3 text-center">
            <p className="font-[var(--font-serif)] text-xl font-semibold text-white">
              {copy.daily.promptHeadline}
            </p>
            <p className="text-xs text-zinc-400">
              {copy.daily.promptSub(resolvedUser.symbol, resolvedUser.name)}
            </p>
            <button
              id="draw-daily-card-btn"
              type="button"
              onClick={handleDrawCard}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#E11D48] px-5 py-3.5 text-xs font-bold tracking-[0.16em] text-white uppercase shadow-[0_10px_28px_-6px_rgba(139,92,246,0.75)] active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              {copy.daily.drawCta}
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 w-full space-y-4"
          >
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-[0.16em] text-[#D4AF37] uppercase">
                {copy.suits[drawnCard.suit]} • {copy.elements[drawnCard.element]} •{' '}
                {dailyRecord?.reversed
                  ? copy.story.reversedTag
                  : copy.story.uprightTag}
              </p>
              <h2 className="mt-1 font-[var(--font-serif)] text-2xl font-bold text-white">
                {drawnCard.name}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#C4B5FD]">
                {drawnCard.archetype} • {drawnCard.astrology}
              </p>
              <p className="mt-1 text-[11px] text-zinc-400">
                {drawnCard.keywords.join(' · ')}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#09090B]/75 p-4">
              <div className="mb-2.5 flex items-center gap-2.5">
                <CharacterPortrait
                  character={guide}
                  variant="avatar"
                  className="h-9 w-9 rounded-full border border-white/15"
                />
                <div>
                  <p
                    className="font-[var(--font-display)] text-xs font-bold uppercase"
                    style={{ color: guide.accent_hex }}
                  >
                    {guide.name}
                  </p>
                  <p className="text-[10px] text-zinc-400">{guide.title}</p>
                </div>
              </div>
              <p className="font-[var(--font-serif)] text-[17px] leading-snug italic text-zinc-100">
                “{drawnCard.story_dialogue}”
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                {dailyRecord?.reversed
                  ? drawnCard.reversed_love
                  : drawnCard.upright_love}
              </p>
            </div>

            {synergy && (
              <div
                className="rounded-2xl border px-4 py-3"
                style={{
                  borderColor: `${synergy.accent}45`,
                  backgroundColor: `${synergy.accent}14`,
                }}
              >
                <p className="text-[10px] font-bold tracking-[0.14em] text-white uppercase">
                  {synergy.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                  {synergy.explanation}
                </p>
              </div>
            )}

            <div className="space-y-2 rounded-2xl border border-[#D4AF37]/25 bg-[#09090B]/75 p-4">
              <p className="text-[10px] font-bold tracking-[0.14em] text-[#D4AF37] uppercase">
                {copy.daily.wikiBoxTitle}
              </p>
              <div className="space-y-2 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-[#C4B5FD]">
                    {copy.story.symbolismLabel}:{' '}
                  </span>
                  <span className="text-zinc-300">{drawnCard.symbolism}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#FDE68A]">
                    {copy.story.adviceLabel}:{' '}
                  </span>
                  <span className="text-zinc-200">{drawnCard.advice}</span>
                </div>
                <div>
                  <span className="font-semibold text-emerald-300">
                    {copy.story.timingLabel}:{' '}
                  </span>
                  <span className="text-zinc-300">{drawnCard.timing}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                id="share-daily-card-btn"
                type="button"
                onClick={handleCopyDaily}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 py-3 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#8B5CF6]/30"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    {copy.daily.copiedCta}
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    {copy.daily.shareCta}
                  </>
                )}
              </button>
              <button
                id="redraw-daily-card-btn"
                type="button"
                onClick={handleDrawCard}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-[#09090B] px-4 py-3 text-xs font-semibold text-zinc-300 hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {copy.daily.redrawCta}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
