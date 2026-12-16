import { AnimatePresence, motion } from 'framer-motion'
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
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  SCENARIOS,
  ZODIAC_SIGNS,
  getCharacterById,
  getScenarioById,
  getZodiacById,
  resolveCharacter,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { FeedbackRating, Locale, ReadingSession } from '../types'
import { buildStorySlides, formatShareableReading } from '../utils/readingEngine'
import { recordAnonymousEvent, submitAnonymousFeedback } from '../utils/telemetry'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'

interface StoryReaderProps {
  session: ReadingSession
  locale: Locale
  onClose: () => void
}

export function StoryReader({ session, locale, onClose }: StoryReaderProps) {
  const copy = UI_COPY[locale]
  const scenario = getScenarioById(session.scenarioId) ?? SCENARIOS[0]
  const rawCharacter = getCharacterById(session.characterId)
  const character = resolveCharacter(rawCharacter, locale)
  const rawUserSign = getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7]
  const rawPartnerSign = getZodiacById(session.partnerSignId) ?? null
  const userSign = resolveZodiac(rawUserSign, locale)
  const partnerSign = rawPartnerSign ? resolveZodiac(rawPartnerSign, locale) : null

  const { slides } = useMemo(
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

  // Optional anonymous feedback state for the daily self-reasoning loop
  const [feedbackRating, setFeedbackRating] = useState<FeedbackRating | null>(null)
  const [feedbackNote, setFeedbackNote] = useState('')
  const [feedbackSent, setFeedbackSent] = useState(false)
  const [githubSignalUrl, setGithubSignalUrl] = useState<string | null>(null)

  const currentSlide = slides[slideIndex]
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

  const handleShareCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    recordAnonymousEvent('share_click', session.scenarioId, locale)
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
      className="fixed inset-0 z-50 flex justify-center bg-[#09090B]"
      role="dialog"
      aria-modal="true"
      aria-label="Visual Novel Tarot Story Reader"
    >
      <div className="relative flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden bg-[#09090B] shadow-2xl">
        <div className="pointer-events-none absolute inset-0">
          <CharacterPortrait
            character={character}
            variant="story"
            showAura={false}
            className="h-full w-full scale-105 opacity-35 blur-[1px]"
          />
          <div className="story-vignette absolute inset-0" />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${character.accent_hex}26, transparent 62%)`,
            }}
          />
        </div>

        {/* Instagram-Story Segmented Progress Bars */}
        <div className="relative z-30 flex gap-1.5 px-3 pt-3">
          {slides.map((s, idx) => (
            <div
              key={s.id}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/18"
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: character.accent_hex }}
                initial={false}
                animate={{
                  width: idx <= slideIndex ? '100%' : '0%',
                  opacity: idx <= slideIndex ? 1 : 0.3,
                }}
                transition={{ duration: 0.35 }}
              />
            </div>
          ))}
        </div>

        {/* Top Story Header */}
        <header className="relative z-30 flex items-center justify-between px-4 pt-3 pb-2">
          <div className="flex items-center gap-2.5">
            <CharacterPortrait
              character={character}
              variant="avatar"
              className="h-10 w-10 rounded-full border border-white/20"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-[var(--font-display)] text-xs font-bold tracking-wider text-white">
                  {character.name}
                </span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#D4AF37]">
                  {userSign.symbol} {userSign.name}
                  {partnerSign ? ` × ${partnerSign.symbol}` : ''}
                </span>
              </div>
              <p className="text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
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
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-zinc-200 backdrop-blur-md hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Main Tap-to-Advance Stage */}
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
          className="no-scrollbar relative z-20 flex flex-1 cursor-pointer flex-col justify-between overflow-y-auto px-4 pt-2 pb-4"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direction * 28 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-between gap-4"
            >
              {/* UPPER VISUAL CENTERPIECE */}
              <div className="flex flex-1 flex-col items-center justify-center pt-1 text-center">
                <span
                  className="rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase backdrop-blur-md"
                  style={{
                    borderColor: `${character.accent_hex}55`,
                    backgroundColor: 'rgba(9, 9, 11, 0.72)',
                    color: character.accent_hex,
                  }}
                >
                  {currentSlide.chapterLabel}
                </span>

                {currentSlide.kind === 'opening' && (
                  <div className="mt-4 flex flex-col items-center">
                    <CharacterPortrait
                      character={character}
                      variant="poster"
                      className="h-[210px] w-[158px] rounded-2xl border border-white/15"
                    />
                    <h2 className="mt-4 max-w-[340px] font-[var(--font-serif)] text-[24px] leading-[1.18] font-bold text-white">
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
                      <TarotCardVisual
                        card={currentSlide.drawnCard.card}
                        isFlipped={cardFaceVisible}
                        reversed={currentSlide.drawnCard.reversed}
                        size="md"
                        highlightHex={character.accent_hex}
                        locale={locale}
                      />
                    </div>
                    <p className="mt-2 text-[10px] tracking-[0.12em] text-zinc-400 uppercase">
                      {copy.story.tapCardFlip} •{' '}
                      {currentSlide.drawnCard.card.keywords.join(' · ')}
                    </p>

                    {currentSlide.synergy && (
                      <div
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold tracking-wider uppercase"
                        style={{
                          borderColor: `${currentSlide.synergy.accent}55`,
                          backgroundColor: `${currentSlide.synergy.accent}1A`,
                          color: '#F4F4F6',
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
                        <div key={d.slot} className="flex flex-col items-center">
                          <TarotCardVisual
                            card={d.card}
                            isFlipped={true}
                            reversed={d.reversed}
                            size="xs"
                            highlightHex={character.accent_hex}
                            locale={locale}
                          />
                          <span className="mt-1.5 text-[9px] font-semibold tracking-wider text-zinc-400 uppercase">
                            {copy.slotShort[d.slot]}
                          </span>
                        </div>
                      ))}
                    </div>

                    <h2 className="mt-3.5 max-w-[350px] font-[var(--font-serif)] text-[22px] leading-[1.2] font-bold text-white">
                      {currentSlide.headline}
                    </h2>
                  </div>
                )}
              </div>

              {/* LOWER VISUAL NOVEL DIALOGUE BOX */}
              <div className="space-y-2.5">
                <div className="relative rounded-3xl border border-white/12 bg-[#141418]/92 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className="font-[var(--font-display)] text-xs font-bold tracking-[0.14em] uppercase"
                      style={{ color: character.accent_hex }}
                    >
                      {character.full_title}
                    </span>
                    {currentSlide.drawnCard && (
                      <span className="text-[10px] font-semibold text-[#D4AF37]">
                        {copy.story.cardElementBadge(
                          copy.elements[currentSlide.drawnCard.card.element],
                        )}
                      </span>
                    )}
                  </div>

                  {currentSlide.subInsight && currentSlide.kind === 'card' && (
                    <div className="mb-1.5 space-y-0.5">
                      <p className="text-[11px] font-semibold text-zinc-400">
                        {copy.story.positionPrefix} {currentSlide.subInsight}
                      </p>
                      {currentSlide.drawnCard && (
                        <p className="text-[10px] font-medium text-[#FDE68A]/85">
                          {currentSlide.drawnCard.card.archetype} •{' '}
                          {currentSlide.drawnCard.card.astrology}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="font-[var(--font-serif)] text-[17px] leading-[1.48] font-medium text-zinc-100">
                    {currentSlide.speakerDialogue}
                  </p>

                  {currentSlide.synergy && (
                    <div className="mt-3 rounded-2xl border border-white/8 bg-[#09090B]/70 px-3 py-2.5">
                      <p className="text-[11px] leading-relaxed text-zinc-300">
                        {currentSlide.synergy.explanation}
                      </p>
                    </div>
                  )}

                  {currentSlide.kind === 'card' && currentSlide.drawnCard && (
                    <div
                      className="mt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        id="toggle-card-lore-btn"
                        type="button"
                        onClick={() => setLoreExpanded((prev) => !prev)}
                        className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/25 bg-[#09090B]/60 px-3 py-2 text-[11px] font-semibold text-[#FDE68A] transition-colors hover:border-[#D4AF37]/45"
                      >
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" />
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
                            <div className="mt-2 space-y-2 rounded-2xl border border-white/10 bg-[#09090B]/85 p-3 text-[11px] leading-relaxed">
                              <div>
                                <p className="text-[9px] font-bold tracking-[0.14em] text-[#C4B5FD] uppercase">
                                  {copy.story.symbolismLabel}
                                </p>
                                <p className="mt-0.5 text-zinc-300">
                                  {currentSlide.drawnCard.card.symbolism}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9px] font-bold tracking-[0.14em] text-[#FDE68A] uppercase">
                                  {copy.story.adviceLabel}
                                </p>
                                <p className="mt-0.5 text-zinc-200">
                                  {currentSlide.drawnCard.card.advice}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                                  {copy.story.timingLabel}
                                </p>
                                <p className="mt-0.5 text-zinc-300">
                                  {currentSlide.drawnCard.card.timing}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {currentSlide.blindspotNote && (
                    <div className="mt-3 rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-3 py-2.5">
                      <p className="text-[11px] leading-relaxed text-[#DDD6FE]">
                        {currentSlide.blindspotNote}
                      </p>
                    </div>
                  )}

                  {currentSlide.subInsight && currentSlide.kind !== 'card' && (
                    <p className="mt-2.5 border-t border-white/8 pt-2.5 text-xs italic text-zinc-400">
                      {currentSlide.subInsight}
                    </p>
                  )}
                </div>

                {/* Final Slide Actions + Anonymous Self-Reasoning Feedback */}
                {isLast ? (
                  <div
                    className="space-y-2.5 pt-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-400">
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      <span>{copy.story.savedAutoNotice}</span>
                    </div>

                    <button
                      id="share-card-result-btn"
                      type="button"
                      onClick={handleShareCopy}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#E11D48] px-5 py-3.5 text-xs font-bold tracking-[0.14em] text-white uppercase shadow-[0_12px_30px_-6px_rgba(139,92,246,0.75)] active:scale-[0.98]"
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

                    {/* Optional Anonymous Signal Box feeding the Daily Self-Reasoning Loop */}
                    <div className="rounded-2xl border border-white/10 bg-[#141418]/90 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-semibold text-zinc-200">
                          {copy.story.feedbackTitle}
                        </p>
                        <span className="text-[9px] text-zinc-500">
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
                              className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-semibold transition-all ${
                                active
                                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/25 text-white'
                                  : 'border-white/10 bg-[#09090B]/70 text-zinc-300 hover:border-white/25'
                              }`}
                            >
                              <span>{emoji}</span>
                              <span>{label}</span>
                            </button>
                          )
                        })}
                      </div>

                      {feedbackSent && (
                        <div className="mt-2.5 space-y-2 border-t border-white/8 pt-2">
                          <input
                            id="feedback-note-input"
                            type="text"
                            value={feedbackNote}
                            onChange={(e) => {
                              const nextNote = e.target.value
                              setFeedbackNote(nextNote)
                              if (feedbackRating) {
                                const res = submitAnonymousFeedback({
                                  scenarioId: session.scenarioId,
                                  scenarioTitle: session.scenarioTitle,
                                  locale,
                                  rating: feedbackRating,
                                  note: nextNote,
                                })
                                setGithubSignalUrl(res.githubIssueUrl)
                              }
                            }}
                            placeholder={copy.story.feedbackNotePlaceholder}
                            className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#8B5CF6]/60 focus:outline-none"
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
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-2.5 py-1 text-[10px] font-semibold text-[#FDE68A] hover:bg-[#D4AF37]/20"
                              >
                                <span>{copy.story.feedbackSendGithub}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        id="replay-story-btn"
                        type="button"
                        onClick={() => {
                          setDirection(-1)
                          setSlideIndex(0)
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-[#141418] py-3 text-xs font-semibold text-zinc-300 hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {copy.story.replayCta}
                      </button>
                      <button
                        id="finish-story-btn"
                        type="button"
                        onClick={onClose}
                        className="flex flex-1 items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/12 py-3 text-xs font-semibold text-[#FDE68A] hover:bg-[#D4AF37]/20"
                      >
                        {copy.story.backToDiscoverCta}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between px-1 pt-0.5">
                    <button
                      id="story-prev-btn"
                      type="button"
                      disabled={isFirst}
                      onClick={(e) => {
                        e.stopPropagation()
                        goPrev()
                      }}
                      className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white disabled:opacity-25"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      {copy.story.backBtn}
                    </button>

                    <span className="text-[10px] font-semibold tracking-[0.14em] text-zinc-500 uppercase">
                      {copy.story.tapRightHint}
                    </span>

                    <button
                      id="story-next-btn"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        goNext()
                      }}
                      className="flex items-center gap-1 rounded-full border border-white/12 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                    >
                      {copy.story.nextBtn}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
