import { motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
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
import { track } from '../utils/analytics'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'
import { ZodiacIcon } from './ZodiacIcon'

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
  const reduceMotion = useReducedMotion()
  const signRailRef = useRef<HTMLDivElement>(null)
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

  useEffect(() => {
    const rail = signRailRef.current
    const active = rail?.querySelector<HTMLElement>('[data-active-sign="true"]')
    if (!rail || !active) return
    rail.scrollTo({
      left: active.offsetLeft - (rail.clientWidth - active.clientWidth) / 2,
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }, [userSign.id, reduceMotion])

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

    track('daily_draw', {
      language: locale,
      character_id: randomGuide.id,
      user_sign: userSign.id,
      card_id: picked.id,
      reversed,
      is_redraw: Boolean(dailyRecord),
      source: 'daily',
    })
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
    <div className="mx-auto max-w-[760px] space-y-5 px-4 pt-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-8 md:pb-16">
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
          {copy.daily.eyebrow} • {getTodayKey()}
        </p>
        <h1 className="font-[var(--font-display)] text-[clamp(1.5rem,6vw,1.875rem)] leading-tight font-bold break-words text-[#F7F2E8]">
          {copy.daily.title}
        </h1>
        <p className="text-xs leading-relaxed text-[#B8B0A4] md:text-sm">
          {copy.daily.subtitle}
        </p>
      </header>

      {/* Zodiac sign rail — snap + edge fade, active sign centred */}
      <div className="relative -mx-4 px-4 md:-mx-6 md:px-6">
      <div
        ref={signRailRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain scroll-px-4 pr-12 pb-1 [mask-image:linear-gradient(to_right,black_90%,transparent)]"
      >
        {ZODIAC_SIGNS.map((rawSign) => {
          const sign = resolveZodiac(rawSign, locale)
          const active = sign.id === userSign.id
          return (
            <button
              key={sign.id}
              id={`daily-sign-${sign.id}`}
              type="button"
              onClick={() => onChangeUserSign(sign.id)}
              data-active-sign={active}
              aria-pressed={active}
              className={`flex min-h-[48px] shrink-0 snap-start touch-manipulation items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'border-[#E2BE74] bg-[#E2BE74]/14 text-[#F7F2E8]'
                  : 'border-[#F7F2E8]/10 bg-[#121016] text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
              }`}
            >
              <ZodiacIcon signId={sign.id} fallbackSymbol={sign.symbol} className="h-5 w-5" />
              <span>{sign.name}</span>
            </button>
          )
        })}
      </div>
      </div>

      {/* Candlelight Altar Stage */}
      <div className="relative overflow-hidden rounded-[28px] border border-[#F7F2E8]/10 bg-[#121016]/90 px-4 py-5 shadow-[0_22px_54px_rgba(0,0,0,0.8)] sm:px-6 md:px-8 md:py-8">
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(226,190,116,0.42), rgba(225,29,72,0.12), transparent 72%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-[min(58vw,232px)] shrink-0">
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
            priority
            fluid
          />
          </div>

          {!drawnCard ? (
            <div className="mt-5 w-full max-w-[420px] space-y-2.5 text-center">
              <p className="font-[var(--font-serif)] text-[clamp(1.25rem,5.5vw,1.5rem)] leading-snug font-semibold break-words text-[#F7F2E8]">
                {copy.daily.promptHeadline}
              </p>
              <p className="text-xs text-[#B8B0A4]">
                {copy.daily.promptSub(resolvedUser.symbol, resolvedUser.name)}
              </p>
              <button
                id="draw-daily-card-btn"
                type="button"
                onClick={handleDrawCard}
                className="mt-2 flex min-h-[52px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl bg-[#F7F2E8] px-5 py-3.5 text-center text-xs leading-snug font-bold tracking-[0.16em] break-words text-[#08070B] uppercase shadow-[0_12px_30px_-8px_rgba(226,190,116,0.35)] transition-colors hover:bg-white active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-[#B4822C]" />
                {copy.daily.drawCta}
              </button>
            </div>
          ) : (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 w-full min-w-0 space-y-5"
            >
              <div className="text-center">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#E2BE74] uppercase">
                  {copy.suits[drawnCard.suit]} • {copy.elements[drawnCard.element]} •{' '}
                  {dailyRecord?.reversed
                    ? copy.story.reversedTag
                    : copy.story.uprightTag}
                </p>
                <h2 className="mt-1 font-[var(--font-serif)] text-[clamp(1.5rem,6.5vw,1.875rem)] leading-tight font-bold break-words text-[#F7F2E8]">
                  {drawnCard.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#F3DCA6]">
                  {drawnCard.archetype} • {drawnCard.astrology}
                </p>
                <p className="mt-1 text-[11px] text-[#7C756C]">
                  {drawnCard.keywords.join(' · ')}
                </p>
              </div>

              {/* Clean Hairline-Divided Editorial Reading Dossier */}
              <div className="divide-y divide-[#F7F2E8]/[0.08] border-y border-[#F7F2E8]/[0.08]">
                <div className="py-4">
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <CharacterPortrait
                      character={guide}
                      variant="avatar"
                      showAura={false}
                      className="h-9 w-9 rounded-full border border-[#F7F2E8]/15"
                    />
                    <div>
                      <p
                        className="font-[var(--font-display)] text-xs font-bold uppercase"
                        style={{ color: guide.accent_hex }}
                      >
                        {guide.name}
                      </p>
                      <p className="text-[10px] text-[#7C756C]">{guide.title}</p>
                    </div>
                  </div>
                  <p className="font-[var(--font-serif)] text-[clamp(1.05rem,4.8vw,1.2rem)] leading-relaxed break-words italic text-[#F7F2E8]">
                    “{drawnCard.story_dialogue}”
                  </p>
                  <p className="mt-2.5 text-[13px] leading-relaxed break-words text-[#B8B0A4] md:text-sm">
                    {dailyRecord?.reversed
                      ? drawnCard.reversed_love
                      : drawnCard.upright_love}
                  </p>
                </div>

                {synergy && (
                  <div
                    className="border-l-2 py-4 pl-3.5"
                    style={{ borderLeftColor: synergy.accent }}
                  >
                    <p
                      className="text-[10px] font-bold tracking-[0.14em] uppercase"
                      style={{ color: synergy.accent }}
                    >
                      {synergy.label}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                      {synergy.explanation}
                    </p>
                  </div>
                )}

                <div className="space-y-2 py-4">
                  <p className="text-[10px] font-bold tracking-[0.14em] text-[#E2BE74] uppercase">
                    {copy.daily.wikiBoxTitle}
                  </p>
                  <div className="space-y-2 text-xs leading-relaxed">
                    <div>
                      <span className="font-semibold text-[#B8B0A4]">
                        {copy.story.symbolismLabel}:{' '}
                      </span>
                      <span className="text-[#F7F2E8]/90">{drawnCard.symbolism}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#F3DCA6]">
                        {copy.story.adviceLabel}:{' '}
                      </span>
                      <span className="text-[#F7F2E8]">{drawnCard.advice}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#5EB7C9]">
                        {copy.story.timingLabel}:{' '}
                      </span>
                      <span className="text-[#F7F2E8]/90">{drawnCard.timing}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  id="share-daily-card-btn"
                  type="button"
                  onClick={handleCopyDaily}
                  className="flex min-h-[52px] min-w-[160px] flex-1 touch-manipulation items-center justify-center gap-2 rounded-2xl bg-[#F7F2E8] px-4 py-3 text-center text-xs leading-snug font-bold tracking-wider break-words text-[#08070B] uppercase transition-colors hover:bg-white"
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
                  className="flex min-h-[52px] flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-2xl border border-[#F7F2E8]/14 bg-[#08070B] px-4 py-3 text-center text-xs leading-snug font-semibold break-words text-[#B8B0A4] transition-colors hover:text-[#F7F2E8] sm:flex-none sm:px-5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {copy.daily.redrawCta}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
