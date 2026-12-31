import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  BookOpen,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  ExternalLink,
  ImageDown,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  SCENARIOS,
  ZODIAC_SIGNS,
  getCharacterById,
  getScenarioById,
  getZodiacById,
  resolveCharacter,
  resolveScenario,
  resolveTarotCard,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { FeedbackRating, Locale, ReadingSession } from '../types'
import { buildStorySlides, formatShareableReading } from '../utils/readingEngine'
import { track } from '../utils/analytics'
import { buildCurrentShareUrl } from '../utils/deepLink'
import {
  renderVerdictShareCard,
  shareOrDownloadCard,
} from '../utils/shareCard'
import { submitAnonymousFeedback } from '../utils/telemetry'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'
import { ZodiacIcon } from './ZodiacIcon'
import { backgroundStyle } from '../utils/cardArt'

interface StoryReaderProps {
  session: ReadingSession
  locale: Locale
  onClose: () => void
}

export function StoryReader({ session, locale, onClose }: StoryReaderProps) {
  const copy = UI_COPY[locale]
  const reduceMotion = useReducedMotion()
  const scenario = getScenarioById(session.scenarioId) ?? SCENARIOS[0]
  const rawCharacter = getCharacterById(session.characterId)
  const character = resolveCharacter(rawCharacter, locale)
  const rawUserSign = getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7]
  const rawPartnerSign = getZodiacById(session.partnerSignId) ?? null
  const userSign = resolveZodiac(rawUserSign, locale)
  const partnerSign = rawPartnerSign ? resolveZodiac(rawPartnerSign, locale) : null

  const { slides, verdictTitle, verdictSummary } = useMemo(
    () =>
      buildStorySlides(
        scenario,
        rawCharacter,
        rawUserSign,
        rawPartnerSign,
        session.drawnCards,
        locale,
      ),
    [scenario, rawCharacter, rawUserSign, rawPartnerSign, session.drawnCards, locale],
  )

  const [slideIndex, setSlideIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [cardFaceVisible, setCardFaceVisible] = useState(true)
  const [loreExpanded, setLoreExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const [shareCardDone, setShareCardDone] = useState(false)
  const [shareCardBusy, setShareCardBusy] = useState(false)
  const verdictTrackedRef = useRef(false)

  // Optional anonymous feedback state for the daily self-reasoning loop
  const [feedbackRating, setFeedbackRating] = useState<FeedbackRating | null>(null)
  const [feedbackNote, setFeedbackNote] = useState('')
  const [feedbackSent, setFeedbackSent] = useState(false)
  const [githubSignalUrl, setGithubSignalUrl] = useState<string | null>(null)

  const currentSlide = slides[slideIndex]
  const beatExpression =
    currentSlide.kind === 'opening'
      ? 'knowing-smile'
      : currentSlide.kind === 'card'
        ? currentSlide.drawnCard?.reversed
          ? 'surprised'
          : 'concerned'
        : currentSlide.kind === 'synthesis'
          ? 'concerned'
          : 'knowing-smile'
  const isFirst = slideIndex === 0
  const isLast = slideIndex === slides.length - 1

  const goNext = useCallback(() => {
    setSlideIndex((idx) => {
      if (idx >= slides.length - 1) return idx
      setDirection(1)
      setCardFaceVisible(true)
      setLoreExpanded(false)
      return idx + 1
    })
  }, [slides.length])

  const goPrev = useCallback(() => {
    setSlideIndex((idx) => {
      if (idx <= 0) return idx
      setDirection(-1)
      setCardFaceVisible(true)
      setLoreExpanded(false)
      return idx - 1
    })
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
      ) {
        return
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev, onClose])

  useEffect(() => {
    if (isLast && !verdictTrackedRef.current) {
      verdictTrackedRef.current = true
      track('verdict_viewed', {
        language: locale,
        scenario_id: session.scenarioId,
        character_id: session.characterId,
        user_sign: session.userSignId,
        partner_sign: session.partnerSignId ?? undefined,
        experiment_id: 'EXP-007',
      })
    }
  }, [isLast, locale, session])

  const handleShareCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    track('share_card_shared', {
      language: locale,
      scenario_id: session.scenarioId,
      character_id: session.characterId,
      method: 'clipboard_text',
      experiment_id: 'EXP-007',
    })
    const shareText = formatShareableReading(
      session,
      rawUserSign,
      rawPartnerSign,
      rawCharacter,
      locale,
      scenario,
    )
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = shareText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
    }
    window.setTimeout(() => setCopied(false), 2600)
  }

  const handleShareCardImage = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (shareCardBusy) return
    setShareCardBusy(true)
    try {
      const shareUrl = buildCurrentShareUrl({
        scenarioId: session.scenarioId,
        locale,
        utm: {
          utm_source: 'share_card',
          utm_medium: 'image',
          utm_campaign: 'verdict_card',
          utm_content: session.scenarioId,
        },
      })
      const blob = await renderVerdictShareCard({
        locale,
        signPairLabel: partnerSign
          ? `${userSign.name} × ${partnerSign.name}`
          : userSign.name,
        signs: partnerSign && rawPartnerSign
          ? [
              { id: rawUserSign.id, name: userSign.name },
              { id: rawPartnerSign.id, name: partnerSign.name },
            ]
          : [{ id: rawUserSign.id, name: userSign.name }],
        scenarioTitle: resolveScenario(scenario, locale).title,
        characterName: character.name,
        characterTitle: character.title,
        accentHex: character.accent_hex,
        cards: session.drawnCards.map((d) => {
          const card = resolveTarotCard(d.card, locale)
          return {
            slotLabel: copy.slots[d.slot],
            name: card.name,
            roman: card.roman,
            reversed: d.reversed,
            reversedLabel: copy.story.reversedTag,
            cardId: d.card.id,
            suit: d.card.suit,
            number: d.card.number,
          }
        }),
        verdictTitle,
        verdictSummary,
        linkLabel: shareUrl.replace(/^https?:\/\//, ''),
      })
      track('share_card_exported', {
        language: locale,
        scenario_id: session.scenarioId,
        character_id: session.characterId,
        format: 'png_1080x1350',
        experiment_id: 'EXP-007',
      })
      const outcome = await shareOrDownloadCard(
        blob,
        `tarotzodiac-${session.scenarioId}-verdict.png`,
        verdictTitle,
        `${verdictTitle} — ${shareUrl}`,
      )
      if (outcome !== 'cancelled') {
        track('share_card_shared', {
          language: locale,
          scenario_id: session.scenarioId,
          character_id: session.characterId,
          method: outcome === 'shared' ? 'web_share' : 'download',
          experiment_id: 'EXP-007',
        })
        setShareCardDone(true)
        window.setTimeout(() => setShareCardDone(false), 2600)
      }
    } catch {
      // Export is best-effort; text share above remains available.
    } finally {
      setShareCardBusy(false)
    }
  }

  const handleSelectFeedback = (rating: FeedbackRating) => {
    setFeedbackRating(rating)
    const res = submitAnonymousFeedback({
      scenarioId: session.scenarioId,
      scenarioTitle: session.scenarioTitle,
      locale,
      rating,
      note: feedbackNote,
    })
    setGithubSignalUrl(res.githubIssueUrl)
    setFeedbackSent(true)
  }

  return (
    <div
      className="c-bg fixed inset-0 z-50 flex items-center justify-center bg-[#0A1128]"
      style={backgroundStyle('verdict')}
      role="dialog"
      aria-modal="true"
      aria-label="Visual Novel Tarot Story Reader"
    >
      {/* Fullscreen ambient desktop backdrop */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <CharacterPortrait
          character={character}
          variant="story"
          expression={beatExpression}
          showAura={false}
          className="h-full w-full scale-110 opacity-20 blur-2xl"
        />
        <div className="absolute inset-0 bg-[#08070B]/70" />
      </div>

      {/* Centered Cinema Story Frame */}
      <div className="relative flex h-[100dvh] w-full max-w-[460px] flex-col overflow-hidden bg-[#0A1128]/55 shadow-[0_24px_80px_rgba(0,0,0,0.95)] md:my-4 md:h-[calc(100dvh-2rem)] md:rounded-[28px] md:border md:border-[#F7F2E8]/12">
        {/* Layout v2: full-bleed portrait top ~45%, fading into navy so
            the glass dialogue plaque below stays legible. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[46dvh] max-h-[460px] min-h-[280px]">
          <CharacterPortrait
            character={character}
            variant="story"
            expression={beatExpression}
            showAura={false}
            className="h-full w-full opacity-90 [mask-image:linear-gradient(to_bottom,black_62%,transparent)]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1128]/55 via-transparent to-[#0A1128]" />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${character.accent_hex}22, transparent 62%)`,
            }}
          />
        </div>

        {/* Top Segmented Story Progress Bars */}
        <div className="relative z-30 flex shrink-0 gap-1.5 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]" role="progressbar" aria-valuenow={slideIndex + 1} aria-valuemin={1} aria-valuemax={slides.length} aria-label={copy.story.slideOf(slideIndex + 1, slides.length)}>
          {slides.map((s, idx) => (
            <div
              key={s.id}
              className="h-1 flex-1 overflow-hidden rounded-full bg-[#F7F2E8]/18"
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: '#E2BE74' }}
                initial={false}
                animate={{
                  width: idx <= slideIndex ? '100%' : '0%',
                  opacity: idx <= slideIndex ? 1 : 0.3,
                }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
              />
            </div>
          ))}
        </div>

        {/* Top Story Header */}
        <header className="relative z-30 flex shrink-0 items-center justify-between gap-3 px-4 pt-2 pb-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CharacterPortrait
              character={character}
              variant="avatar"
              expression={beatExpression}
              showAura={false}
              className="h-11 w-11 shrink-0 rounded-full border border-[#F7F2E8]/20"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-[var(--font-display)] text-xs font-bold tracking-wider text-[#F7F2E8]">
                  {character.name}
                </span>
                <span className="rounded bg-[#F7F2E8]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#E2BE74]">
                            <ZodiacIcon signId={rawUserSign.id} fallbackSymbol={userSign.symbol} className="mr-1 inline-block h-4 w-4 align-[-3px]" />
                            {userSign.name}
                            {partnerSign ? (
                              <>
                                {' × '}
                                <ZodiacIcon signId={rawPartnerSign?.id ?? ''} fallbackSymbol={partnerSign.symbol} className="inline-block h-4 w-4 align-[-3px]" />
                              </>
                            ) : (
                              ''
                            )}
                </span>
              </div>
              <p className="text-[10px] tracking-[0.14em] text-[#B8B0A4] uppercase">
                {copy.story.slideOf(slideIndex + 1, slides.length)}
              </p>
            </div>
          </div>

          <button
            id="close-story-reader"
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            aria-label="Close story reader"
            className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#F7F2E8]/15 bg-black/55 text-[#F7F2E8] backdrop-blur-md transition-colors hover:bg-[#F7F2E8]/15"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Scrollable Middle Tap-to-Advance Stage */}
        <div
          id="story-tap-stage"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const clickX = e.clientX - rect.left
            if (clickX < rect.width * 0.32) {
              goPrev()
            } else if (!isLast) {
              goNext()
            }
          }}
          className="no-scrollbar relative z-20 flex min-h-0 flex-1 cursor-pointer flex-col justify-between overflow-y-auto overscroll-contain px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide.id}
              custom={direction}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -direction * 28 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
              className="flex flex-1 flex-col justify-between gap-4"
            >
              {/* UPPER VISUAL CENTERPIECE */}
              <div className="flex min-h-[min(40dvh,380px)] flex-1 flex-col items-center justify-center pt-1 pb-2 text-center">
                <span
                  className="rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase backdrop-blur-md"
                  style={{
                    borderColor: `${character.accent_hex}50`,
                    backgroundColor: 'rgba(8, 7, 11, 0.76)',
                    color: character.accent_hex,
                  }}
                >
                  {currentSlide.chapterLabel}
                </span>

                {currentSlide.kind === 'opening' && (
                  <div className="mt-auto flex flex-col items-center px-1">
                    <h2 className="max-w-[360px] font-[var(--font-serif)] text-[clamp(1.5rem,7vw,2rem)] leading-[1.18] font-bold break-words text-[#F7F2E8] [text-shadow:0_2px_18px_rgba(10,17,40,0.9)]">
                      {currentSlide.headline}
                    </h2>
                  </div>
                )}

                {currentSlide.kind === 'card' && currentSlide.drawnCard && (
                  <div className="mt-3 flex flex-col items-center">
                    <div
                      onClick={(e) => {
                        e.stopPropagation()
                        setCardFaceVisible((v) => !v)
                      }}
                      className="cursor-pointer"
                    >
                      <div className="w-[min(52vw,196px)]">
                        <TarotCardVisual
                          card={currentSlide.drawnCard.card}
                          isFlipped={cardFaceVisible}
                          reversed={currentSlide.drawnCard.reversed}
                          size="md"
                          fluid
                          highlightHex={character.accent_hex}
                          locale={locale}
                        />
                      </div>
                    </div>
                    <p className="mt-2 max-w-[340px] text-[10px] leading-relaxed tracking-[0.12em] break-words text-[#B8B0A4] uppercase">
                      {copy.story.tapCardFlip} •{' '}
                      {resolveTarotCard(currentSlide.drawnCard.card, locale).keywords.join(' · ')}
                    </p>

                    {currentSlide.synergy && (
                      <div
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold tracking-wider uppercase"
                        style={{
                          borderColor: `${currentSlide.synergy.accent}55`,
                          backgroundColor: `${currentSlide.synergy.accent}1A`,
                          color: '#F7F2E8',
                        }}
                      >
                        <Sparkles
                          className="h-3 w-3"
                          style={{ color: currentSlide.synergy.accent }}
                        />
                        {currentSlide.synergy.label}
                      </div>
                    )}
                  </div>
                )}

                {(currentSlide.kind === 'synthesis' ||
                  currentSlide.kind === 'finale') && (
                  <div className="mt-3 flex flex-col items-center">
                    <div className="flex items-end justify-center gap-3">
                      {session.drawnCards.map((d) => (
                        <div key={d.slot} className="flex w-[min(25vw,104px)] flex-col items-center">
                          <TarotCardVisual
                            card={d.card}
                            isFlipped={true}
                            reversed={d.reversed}
                            size="sm"
                            fluid
                            highlightHex={character.accent_hex}
                            locale={locale}
                          />
                          <span className="mt-1.5 text-[9px] font-semibold tracking-wider text-[#B8B0A4] uppercase">
                            {copy.slotShort[d.slot]}
                          </span>
                        </div>
                      ))}
                    </div>

                    <h2 className="mt-3.5 max-w-[360px] font-[var(--font-serif)] text-[clamp(1.3rem,6vw,1.6rem)] leading-[1.2] font-bold break-words text-[#F7F2E8] [text-shadow:0_2px_18px_rgba(10,17,40,0.9)]">
                      {currentSlide.headline}
                    </h2>
                  </div>
                )}
              </div>

              {/* LOWER EDITORIAL VISUAL NOVEL DIALOGUE PLAQUE (hairline sections, zero nested card clutter) */}
              <div className="space-y-3">
                <div className="c-glass tz-verdict-halo relative overflow-hidden p-4 shadow-[0_14px_40px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:p-5">
                  <div className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E2BE74]/55 to-transparent" />

                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className="font-[var(--font-display)] text-xs font-bold tracking-[0.14em] uppercase"
                      style={{ color: character.accent_hex }}
                    >
                      {character.full_title}
                    </span>
                    {currentSlide.drawnCard && (
                      <span className="text-[10px] font-semibold text-[#E2BE74]">
                        {copy.story.cardElementBadge(
                          copy.elements[currentSlide.drawnCard.card.element],
                        )}
                      </span>
                    )}
                  </div>

                  {currentSlide.subInsight && currentSlide.kind === 'card' && (
                    <div className="mb-1.5 space-y-0.5">
                      <p className="text-[11px] font-semibold text-[#B8B0A4]">
                        {copy.story.positionPrefix} {currentSlide.subInsight}
                      </p>
                      {currentSlide.drawnCard && (
                        <p className="text-[10px] font-medium text-[#F3DCA6]">
                          {resolveTarotCard(currentSlide.drawnCard.card, locale).archetype} •{' '}
                          {resolveTarotCard(currentSlide.drawnCard.card, locale).astrology}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="font-[var(--font-serif)] text-[clamp(1.02rem,4.6vw,1.15rem)] leading-[1.55] font-medium break-words text-[#F7F2E8]">
                    {currentSlide.speakerDialogue}
                  </p>

                  {currentSlide.synergy && (
                    <div className="mt-3 border-t border-[#F7F2E8]/10 pt-2.5">
                      <p className="text-[11px] leading-relaxed text-[#B8B0A4]">
                        {currentSlide.synergy.explanation}
                      </p>
                    </div>
                  )}

                  {currentSlide.kind === 'card' && currentSlide.drawnCard && (
                    <div
                      className="mt-3 border-t border-[#F7F2E8]/10 pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        id="toggle-card-lore-btn"
                        type="button"
                        onClick={() => setLoreExpanded((prev) => !prev)}
                        className="flex min-h-[44px] w-full touch-manipulation items-center justify-between gap-2 py-2 text-left text-xs leading-snug font-semibold break-words text-[#F3DCA6] transition-colors hover:text-[#E2BE74]"
                      >
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#E2BE74]" />
                          {loreExpanded
                            ? copy.story.loreToggleClose
                            : copy.story.loreToggleOpen}
                        </span>
                        {loreExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <AnimatePresence initial={false}>
                        {loreExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-2 space-y-2 border-l-2 border-[#E2BE74]/40 pl-3 text-[11px] leading-relaxed">
                              <div>
                                <p className="text-[9px] font-bold tracking-[0.14em] text-[#B8B0A4] uppercase">
                                  {copy.story.symbolismLabel}
                                </p>
                                <p className="mt-0.5 text-[#F7F2E8]/90">
                                  {resolveTarotCard(currentSlide.drawnCard.card, locale).symbolism}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9px] font-bold tracking-[0.14em] text-[#F3DCA6] uppercase">
                                  {copy.story.adviceLabel}
                                </p>
                                <p className="mt-0.5 text-[#F7F2E8]">
                                  {resolveTarotCard(currentSlide.drawnCard.card, locale).advice}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9px] font-bold tracking-[0.14em] text-[#5EB7C9] uppercase">
                                  {copy.story.timingLabel}
                                </p>
                                <p className="mt-0.5 text-[#F7F2E8]/90">
                                  {resolveTarotCard(currentSlide.drawnCard.card, locale).timing}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {currentSlide.blindspotNote && (
                    <div className="mt-3 border-t border-[#E2BE74]/22 pt-2.5">
                      <p className="text-[11px] leading-relaxed text-[#F3DCA6]">
                        {currentSlide.blindspotNote}
                      </p>
                    </div>
                  )}

                  {currentSlide.subInsight && currentSlide.kind !== 'card' && (
                    <p className="mt-2.5 border-t border-[#F7F2E8]/10 pt-2.5 text-xs italic text-[#B8B0A4]">
                      {currentSlide.subInsight}
                    </p>
                  )}
                </div>

                {/* Final Slide Actions + Anonymous Self-Reasoning Feedback */}
                {isLast && (
                  <div
                    className="space-y-2.5 pt-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-400">
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      <span>{copy.story.savedAutoNotice}</span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
                    <button
                      id="share-card-result-btn"
                      type="button"
                      onClick={handleShareCopy}
                      className="flex min-h-[52px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl bg-[#F7F2E8] px-4 py-3.5 text-center text-xs leading-snug font-bold tracking-[0.12em] break-words text-[#08070B] uppercase shadow-[0_12px_30px_-8px_rgba(226,190,116,0.35)] transition-colors hover:bg-white active:scale-[0.98]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          {copy.story.copiedCta}
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          {copy.story.shareCta}
                        </>
                      )}
                    </button>

                    <button
                      id="share-card-image-btn"
                      type="button"
                      onClick={handleShareCardImage}
                      disabled={shareCardBusy}
                      className="flex min-h-[52px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl border border-[#E2BE74]/45 bg-[#E2BE74]/12 px-4 py-3.5 text-center text-xs leading-snug font-bold tracking-[0.12em] break-words text-[#F3DCA6] uppercase transition-colors hover:bg-[#E2BE74]/22 active:scale-[0.98] disabled:opacity-50"
                    >
                      {shareCardDone ? (
                        <>
                          <Check className="h-4 w-4" />
                          {copy.story.shareCardDoneCta}
                        </>
                      ) : (
                        <>
                          <ImageDown className="h-4 w-4" />
                          {copy.story.shareCardCta}
                        </>
                      )}
                    </button>

                    </div>

                    {/* Optional Anonymous Signal Box feeding the Daily Self-Reasoning Loop */}
                    <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#121016]/90 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-semibold text-[#F7F2E8]">
                          {copy.story.feedbackTitle}
                        </p>
                        <span className="text-[9px] text-[#7C756C]">
                          {copy.story.feedbackSubtitle}
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {(
                          [
                            ['accurate', '🔥', copy.story.feedbackAccurate],
                            ['clarity', '🌙', copy.story.feedbackClarity],
                            ['vague', '❄️', copy.story.feedbackVague],
                          ] as [FeedbackRating, string, string][]
                        ).map(([ratingKey, emoji, label]) => {
                          const active = feedbackRating === ratingKey
                          return (
                            <button
                              key={ratingKey}
                              id={`feedback-rate-${ratingKey}`}
                              type="button"
                              onClick={() => handleSelectFeedback(ratingKey)}
                              className={`flex min-h-[48px] touch-manipulation items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center text-[11px] leading-snug font-semibold break-words transition-all ${
                                active
                                  ? 'border-[#E2BE74] bg-[#E2BE74]/18 text-[#F7F2E8]'
                                  : 'border-[#F7F2E8]/10 bg-[#08070B]/70 text-[#B8B0A4] hover:border-[#F7F2E8]/25'
                              }`}
                            >
                              <span>{emoji}</span>
                              <span>{label}</span>
                            </button>
                          )
                        })}
                      </div>

                      {feedbackSent && (
                        <div className="mt-2.5 space-y-2 border-t border-[#F7F2E8]/[0.08] pt-2">
                          <input
                            id="feedback-note-input"
                            type="text"
                            value={feedbackNote}
                            onChange={(e) => setFeedbackNote(e.target.value)}
                            onBlur={() => {
                              if (feedbackRating && feedbackNote.trim()) {
                                const res = submitAnonymousFeedback({
                                  scenarioId: session.scenarioId,
                                  scenarioTitle: session.scenarioTitle,
                                  locale,
                                  rating: feedbackRating,
                                  note: feedbackNote,
                                })
                                setGithubSignalUrl(res.githubIssueUrl)
                              }
                            }}
                            placeholder={copy.story.feedbackNotePlaceholder}
                            className="min-h-[48px] w-full rounded-xl border border-[#F7F2E8]/10 bg-[#08070B] px-3 py-2.5 text-base text-[#F7F2E8] placeholder:text-[#7C756C] focus:border-[#E2BE74]/60 focus:outline-none sm:text-sm"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-emerald-400">
                              {copy.story.feedbackThanks}
                            </span>
                            {githubSignalUrl && (
                              <a
                                id="feedback-github-issue-link"
                                href={githubSignalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-[44px] shrink-0 touch-manipulation items-center gap-1 rounded-lg border border-[#E2BE74]/35 bg-[#E2BE74]/12 px-3 py-2 text-[11px] font-semibold text-[#F3DCA6] hover:bg-[#E2BE74]/20"
                              >
                                <span>{copy.story.feedbackSendGithub}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        id="replay-story-btn"
                        type="button"
                        onClick={() => {
                          setDirection(-1)
                          setSlideIndex(0)
                          setLoreExpanded(false)
                        }}
                        className="flex min-h-[52px] min-w-[140px] flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-2xl border border-[#F7F2E8]/12 bg-[#121016] px-4 py-3 text-center text-xs leading-snug font-semibold break-words text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {copy.story.replayCta}
                      </button>
                      <button
                        id="finish-story-btn"
                        type="button"
                        onClick={onClose}
                        className="flex min-h-[52px] min-w-[140px] flex-1 touch-manipulation items-center justify-center rounded-2xl border border-[#E2BE74]/35 bg-[#E2BE74]/12 px-4 py-3 text-center text-xs leading-snug font-semibold break-words text-[#F3DCA6] transition-colors hover:bg-[#E2BE74]/22"
                      >
                        {copy.story.backToDiscoverCta}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pinned Bottom Slide Navigation Footer (always visible inside viewport even when Lore drawer expands) */}
        {!isLast && (
          <footer className="relative z-30 flex shrink-0 items-center justify-between gap-2 border-t border-[#F7F2E8]/[0.08] bg-[#08070B]/92 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
            <button
              id="story-prev-btn"
              type="button"
              disabled={isFirst}
              onClick={(e) => {
                e.stopPropagation()
                goPrev()
              }}
              className="flex min-h-[48px] touch-manipulation items-center gap-1 rounded-full px-4 py-2.5 text-xs font-medium break-words text-[#B8B0A4] transition-colors hover:text-[#F7F2E8] disabled:opacity-25"
            >
              <ChevronLeft className="h-4 w-4" />
              {copy.story.backBtn}
            </button>

            <span className="hidden min-w-0 text-center text-[10px] leading-snug font-semibold tracking-[0.14em] break-words text-[#7C756C] uppercase min-[380px]:block">
              {copy.story.tapRightHint}
            </span>

            <button
              id="story-next-btn"
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                goNext()
              }}
              className="flex min-h-[48px] touch-manipulation items-center gap-1 rounded-full bg-[#F7F2E8] px-5 py-2.5 text-xs font-bold break-words text-[#08070B] transition-colors hover:bg-white"
            >
              {copy.story.nextBtn}
              <ChevronRight className="h-4 w-4" />
            </button>
          </footer>
        )}
      </div>
    </div>
  )
}
