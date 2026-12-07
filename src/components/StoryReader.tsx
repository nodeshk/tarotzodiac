import { AnimatePresence, motion } from 'framer-motion'
import {
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCharacterById, getScenarioById, getZodiacById, SCENARIOS, ZODIAC_SIGNS } from '../data'
import type { ReadingSession } from '../types'
import { buildStorySlides, formatShareableReading } from '../utils/readingEngine'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'

interface StoryReaderProps {
  session: ReadingSession
  onClose: () => void
}

export function StoryReader({ session, onClose }: StoryReaderProps) {
  const scenario = getScenarioById(session.scenarioId) ?? SCENARIOS[0]
  const character = getCharacterById(session.characterId)
  const userSign = getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7]
  const partnerSign = getZodiacById(session.partnerSignId) ?? null

  const { slides } = useMemo(
    () =>
      buildStorySlides(
        scenario,
        character,
        userSign,
        partnerSign,
        session.drawnCards,
      ),
    [scenario, character, userSign, partnerSign, session.drawnCards],
  )

  const [slideIndex, setSlideIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [cardFaceVisible, setCardFaceVisible] = useState(true)
  const [copied, setCopied] = useState(false)

  const currentSlide = slides[slideIndex]
  const isFirst = slideIndex === 0
  const isLast = slideIndex === slides.length - 1

  const goNext = useCallback(() => {
    setSlideIndex((idx) => {
      if (idx >= slides.length - 1) return idx
      setDirection(1)
      setCardFaceVisible(true)
      return idx + 1
    })
  }, [slides.length])

  const goPrev = useCallback(() => {
    setSlideIndex((idx) => {
      if (idx <= 0) return idx
      setDirection(-1)
      setCardFaceVisible(true)
      return idx - 1
    })
  }, [])

  // Keyboard support for desktop testing & accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
    const shareText = formatShareableReading(session, userSign, partnerSign, character)
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
    } catch {
      // Fallback textarea copy when clipboard API is restricted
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

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-[#09090B]"
      role="dialog"
      aria-modal="true"
      aria-label="Visual Novel Tarot Story Reader"
    >
      <div className="relative flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden bg-[#09090B] shadow-2xl">
        {/* Background Atmospheric Webtoon Character Backdrop */}
        <div className="pointer-events-none absolute inset-0">
          <CharacterPortrait
            character={character}
            variant="story"
            showAura={false}
            className="h-full w-full opacity-35 blur-[1px] scale-105"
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
                  width: idx < slideIndex ? '100%' : idx === slideIndex ? '100%' : '0%',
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
                Slide {slideIndex + 1} of {slides.length}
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
          className="relative z-20 flex flex-1 cursor-pointer flex-col justify-between overflow-y-auto px-4 pt-2 pb-4 no-scrollbar"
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
                  className="rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase backdrop-blur-md"
                  style={{
                    borderColor: `${character.accent_hex}55`,
                    backgroundColor: 'rgba(9, 9, 11, 0.72)',
                    color: character.accent_hex,
                  }}
                >
                  {currentSlide.chapterLabel}
                </span>

                {/* OPENING SLIDE VISUAL */}
                {currentSlide.kind === 'opening' && (
                  <div className="mt-4 flex flex-col items-center">
                    <CharacterPortrait
                      character={character}
                      variant="poster"
                      className="h-[220px] w-[166px] rounded-2xl border border-white/15"
                    />
                    <h2 className="mt-4 max-w-[340px] font-[var(--font-serif)] text-[26px] leading-[1.12] font-bold text-white">
                      {currentSlide.headline}
                    </h2>
                  </div>
                )}

                {/* CARD SLIDE VISUAL */}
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
                      />
                    </div>
                    <p className="mt-2 text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
                      Tap card to flip • {currentSlide.drawnCard.card.keywords.join(' · ')}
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

                {/* SYNTHESIS OR FINALE 3-CARD TRIO */}
                {(currentSlide.kind === 'synthesis' ||
                  currentSlide.kind === 'finale') && (
                  <div className="mt-4 flex flex-col items-center">
                    <div className="flex items-end justify-center gap-3">
                      {session.drawnCards.map((d, i) => (
                        <div
                          key={d.slot}
                          className="flex flex-col items-center"
                        >
                          <TarotCardVisual
                            card={d.card}
                            isFlipped={true}
                            reversed={d.reversed}
                            size="xs"
                            highlightHex={character.accent_hex}
                          />
                          <span className="mt-1.5 text-[9px] font-semibold tracking-wider text-zinc-400 uppercase">
                            {i === 0 ? 'You' : i === 1 ? 'Hidden' : 'Outcome'}
                          </span>
                        </div>
                      ))}
                    </div>

                    <h2 className="mt-4 max-w-[350px] font-[var(--font-serif)] text-[24px] leading-[1.15] font-bold text-white">
                      {currentSlide.headline}
                    </h2>
                  </div>
                )}
              </div>

              {/* LOWER VISUAL NOVEL DIALOGUE BOX */}
              <div className="space-y-2.5">
                <div className="relative rounded-3xl border border-white/12 bg-[#141418]/92 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl">
                  {/* Speaker Nameplate */}
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className="font-[var(--font-display)] text-xs font-bold tracking-[0.16em] uppercase"
                      style={{ color: character.accent_hex }}
                    >
                      {character.name} — {character.title}
                    </span>
                    {currentSlide.drawnCard && (
                      <span className="text-[10px] font-semibold text-[#D4AF37]">
                        {currentSlide.drawnCard.card.element} Card
                      </span>
                    )}
                  </div>

                  {currentSlide.subInsight && currentSlide.kind === 'card' && (
                    <p className="mb-1.5 text-[11px] font-semibold text-zinc-400">
                      Position: {currentSlide.subInsight}
                    </p>
                  )}

                  <p className="font-[var(--font-serif)] text-[18px] leading-[1.42] font-medium text-zinc-100">
                    {currentSlide.speakerDialogue}
                  </p>

                  {/* Zodiac Synergy Explanation on Card Slides */}
                  {currentSlide.synergy && (
                    <div className="mt-3 rounded-2xl border border-white/8 bg-[#09090B]/70 px-3 py-2.5">
                      <p className="text-[11px] leading-relaxed text-zinc-300">
                        {currentSlide.synergy.explanation}
                      </p>
                    </div>
                  )}

                  {/* Blindspot or Sub-insight */}
                  {currentSlide.blindspotNote && (
                    <div className="mt-3 rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-3 py-2.5">
                      <p className="text-[11px] leading-relaxed text-[#DDD6FE]">
                        {currentSlide.blindspotNote}
                      </p>
                    </div>
                  )}

                  {currentSlide.subInsight &&
                    currentSlide.kind !== 'card' && (
                      <p className="mt-2.5 border-t border-white/8 pt-2.5 text-xs italic text-zinc-400">
                        {currentSlide.subInsight}
                      </p>
                    )}
                </div>

                {/* Final Slide Actions: Share Card Result + Saved Confirmation */}
                {isLast ? (
                  <div
                    className="space-y-2.5 pt-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-400">
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      <span>Automatically saved to your Reading Archive</span>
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
                          Copied Reading to Clipboard!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Share Card Result
                        </>
                      )}
                    </button>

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
                        Replay Slides
                      </button>
                      <button
                        id="finish-story-btn"
                        type="button"
                        onClick={onClose}
                        className="flex flex-1 items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/12 py-3 text-xs font-semibold text-[#FDE68A] hover:bg-[#D4AF37]/20"
                      >
                        Back to Discover
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Tap-to-Advance Navigation Footer */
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
                      Back
                    </button>

                    <span className="text-[10px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
                      Tap right to continue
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
                      Next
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
