import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, RefreshCw, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  getCharacterById,
  resolveCharacter,
  resolveScenario,
  resolveTarotCard,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { DrawnCard, Locale, Scenario, TarotCard, ZodiacSign } from '../types'
import {
  SPREAD_SLOTS,
  pickCardOrientation,
  shuffleDeck,
} from '../utils/readingEngine'
import { track } from '../utils/analytics'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'
import { ZodiacIcon } from './ZodiacIcon'
import { backgroundStyle, preloadCardArt } from '../utils/cardArt'

interface TarotRitualStageProps {
  scenario: Scenario
  userSign: ZodiacSign
  partnerSign: ZodiacSign | null
  locale: Locale
  onCancel: () => void
  onComplete: (drawnCards: DrawnCard[]) => void
}

const FAN_COUNT = 9

export function TarotRitualStage({
  scenario,
  userSign,
  partnerSign,
  locale,
  onCancel,
  onComplete,
}: TarotRitualStageProps) {
  const copy = UI_COPY[locale]
  const reduceMotion = useReducedMotion()
  const character = resolveCharacter(getCharacterById(scenario.character_id), locale)
  const resolvedScenario = resolveScenario(scenario, locale)
  const resolvedUser = resolveZodiac(userSign, locale)
  const resolvedPartner = partnerSign ? resolveZodiac(partnerSign, locale) : null

  const [phase, setPhase] = useState<'shuffling' | 'fan'>('shuffling')
  const [shuffleNonce, setShuffleNonce] = useState(0)
  const [fanCards, setFanCards] = useState<TarotCard[]>(() =>
    shuffleDeck().slice(0, FAN_COUNT),
  )
  const [pickedIndices, setPickedIndices] = useState<number[]>([])
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([])
  const [flippedSlots, setFlippedSlots] = useState<boolean[]>([false, false, false])

  // Warm C card art for the dealt fan so flips never wait on the network.
  useEffect(() => {
    preloadCardArt(fanCards)
  }, [fanCards])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase('fan')
    }, 1250)
    return () => window.clearTimeout(timer)
  }, [shuffleNonce])

  const nextSlotIndex = drawnCards.length
  const isComplete = drawnCards.length === 3

  const activePrompt = useMemo(() => {
    if (isComplete) return copy.ritual.allSpoken
    const slot = SPREAD_SLOTS[nextSlotIndex]
    return copy.ritual.selectSlotPrompt(slot.numeral, copy.slots[slot.key])
  }, [isComplete, nextSlotIndex, copy])

  const handleReshuffle = () => {
    setPhase('shuffling')
    setPickedIndices([])
    setDrawnCards([])
    setFlippedSlots([false, false, false])
    setFanCards(shuffleDeck().slice(0, FAN_COUNT))
    setShuffleNonce((n) => n + 1)
  }

  const handlePickFanCard = (fanIdx: number) => {
    if (phase !== 'fan' || isComplete || pickedIndices.includes(fanIdx)) return

    const slotMeta = SPREAD_SLOTS[drawnCards.length]
    const card = fanCards[fanIdx]
    const reversed = pickCardOrientation()
    const slotPosition = drawnCards.length

    const newDrawn: DrawnCard = {
      slot: slotMeta.key,
      slotLabel: copy.slots[slotMeta.key],
      card,
      reversed,
    }

    track('ritual_card_picked', {
      language: locale,
      scenario_id: scenario.id,
      character_id: scenario.character_id,
      slot: slotMeta.key,
      card_id: card.id,
      reversed,
      pick_index: slotPosition + 1,
      method: 'fan',
    })
    setPickedIndices((prev) => [...prev, fanIdx])
    setDrawnCards((prev) => [...prev, newDrawn])

    window.setTimeout(() => {
      setFlippedSlots((prev) => {
        const next = [...prev]
        next[slotPosition] = true
        return next
      })
    }, 180)
  }

  const handleQuickDraw = () => {
    if (phase !== 'fan' || isComplete) return

    const remainingNeeded = 3 - drawnCards.length
    const available = Array.from({ length: FAN_COUNT }, (_, i) => i).filter(
      (i) => !pickedIndices.includes(i),
    )

    const chosen: number[] = []
    for (let k = 0; k < remainingNeeded; k++) {
      const randPos = Math.floor(Math.random() * available.length)
      chosen.push(available[randPos])
      available.splice(randPos, 1)
    }

    const baseLen = drawnCards.length
    chosen.forEach((fanIdx, offset) => {
      const slotMeta = SPREAD_SLOTS[baseLen + offset]
      track('ritual_card_picked', {
        language: locale,
        scenario_id: scenario.id,
        character_id: scenario.character_id,
        slot: slotMeta.key,
        card_id: fanCards[fanIdx].id,
        pick_index: baseLen + offset + 1,
        method: 'quick_draw',
      })
    })
    const added: DrawnCard[] = chosen.map((fanIdx, offset) => {
      const slotMeta = SPREAD_SLOTS[baseLen + offset]
      return {
        slot: slotMeta.key,
        slotLabel: copy.slots[slotMeta.key],
        card: fanCards[fanIdx],
        reversed: pickCardOrientation(),
      }
    })

    setPickedIndices((prev) => [...prev, ...chosen])
    setDrawnCards((prev) => [...prev, ...added])

    added.forEach((_, offset) => {
      const idxToFlip = baseLen + offset
      window.setTimeout(() => {
        setFlippedSlots((prev) => {
          const next = [...prev]
          next[idxToFlip] = true
          return next
        })
      }, 220 + offset * 240)
    })
  }

  return (
    <div
      className="c-bg fixed inset-0 z-50 flex justify-center overflow-hidden bg-[#0A1128]"
      style={backgroundStyle('ritual')}
    >
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 opacity-[0.07] md:h-[580px] md:w-[580px]"
      >
        <circle cx="200" cy="200" r="185" fill="none" stroke="#E2BE74" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="142" fill="none" stroke="#F7F2E8" strokeWidth="0.8" />
        <circle cx="200" cy="200" r="95" fill="none" stroke="#E2BE74" strokeWidth="0.8" strokeDasharray="2 4" />
        <line x1="200" y1="15" x2="200" y2="385" stroke="#E2BE74" strokeWidth="0.6" />
        <line x1="15" y1="200" x2="385" y2="200" stroke="#E2BE74" strokeWidth="0.6" />
      </svg>

      {/* Layout v2: header + slots top (~20%), prompt, hero fan centre
          (flex-1, ~55%), actions pinned bottom with safe-area. The middle
          scrolls instead of clipping at 200% text / short landscape. */}
      <div className="relative z-10 flex h-dvh w-full max-w-[460px] flex-col md:max-w-[640px]">
        <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-1 md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <CharacterPortrait
              character={character}
              variant="avatar"
              showAura={false}
              className="h-10 w-10 shrink-0 rounded-full border border-[#F7F2E8]/15"
            />
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold tracking-[0.14em] text-[#E2BE74] uppercase">
                <ZodiacIcon signId={resolvedUser.id} fallbackSymbol={resolvedUser.symbol} className="mr-1 inline-block h-4 w-4 align-[-3px]" />
                {resolvedUser.name}
                {resolvedPartner ? (
                  <>
                    {' × '}
                    <ZodiacIcon signId={resolvedPartner.id} fallbackSymbol={resolvedPartner.symbol} className="mr-1 inline-block h-4 w-4 align-[-3px]" />
                    {resolvedPartner.name}
                  </>
                ) : (
                  ''
                )}
              </p>
              <p className="truncate text-xs font-semibold text-[#F7F2E8]">
                {resolvedScenario.title}
              </p>
            </div>
          </div>

          <button
            id="cancel-ritual-stage"
            type="button"
            onClick={onCancel}
            aria-label="Exit reading"
            className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#F7F2E8]/12 bg-[#121016] text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="no-scrollbar relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
          {/* Spread slots — top band, fluid so 320px never overflows */}
          <section aria-label={copy.ritual.tapFanSub} className="shrink-0 px-4 pt-2 md:px-6">
            <div className="mx-auto grid max-w-[392px] grid-cols-3 gap-2.5 md:gap-5">
              {SPREAD_SLOTS.map((slot, idx) => {
                const drawn = drawnCards[idx]
                const isNext = !isComplete && idx === nextSlotIndex
                const isFlipped = flippedSlots[idx]
                const displayCard = drawn ? resolveTarotCard(drawn.card, locale) : null

                return (
                  <div key={slot.key} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
                    <div
                      className={`relative flex aspect-[5/8] w-full max-w-[94px] items-center justify-center rounded-xl transition-all [@media(max-height:640px)]:max-w-[64px] ${
                        drawn
                          ? ''
                          : isNext
                            ? 'border border-dashed border-[#E2BE74]/70 bg-[#E2BE74]/[0.06] shadow-[0_0_24px_-6px_rgba(226,190,116,0.42)]'
                            : 'border border-dashed border-[#F7F2E8]/12 bg-[#121016]/65'
                      }`}
                    >
                      {drawn ? (
                        <motion.div
                          className="w-full"
                          initial={reduceMotion ? false : { y: 42, scale: 0.85, opacity: 0 }}
                          animate={{ y: 0, scale: 1, opacity: 1 }}
                          transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 270, damping: 23, mass: 0.95 }}
                        >
                          <TarotCardVisual
                            card={drawn.card}
                            isFlipped={isFlipped}
                            reversed={drawn.reversed}
                            size="sm"
                            fluid
                            highlightHex={character.accent_hex}
                            locale={locale}
                          />
                        </motion.div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 px-1.5">
                          <span className="font-[var(--font-display)] text-base font-semibold text-[#E2BE74]/75">
                            {slot.numeral}
                          </span>
                          <span className="text-[9px] leading-tight tracking-wider break-words text-[#7C756C] uppercase">
                            {isNext ? copy.ritual.tapFanSlot : copy.ritual.waitingSlot}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-h-[30px] w-full min-w-0">
                      <p
                        className={`text-[10px] leading-tight font-bold tracking-[0.1em] break-words uppercase ${
                          drawn || isNext ? 'text-[#F7F2E8]' : 'text-[#7C756C]'
                        }`}
                      >
                        {copy.slots[slot.key]}
                      </p>
                      {displayCard && isFlipped && (
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-[#F3DCA6]">
                          {displayCard.name}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Instruction directly above the fan */}
          <div className="shrink-0 px-5 pt-2 text-center md:px-6">
            <p className="font-[var(--font-serif)] text-[clamp(1.15rem,5.5vw,1.5rem)] leading-snug font-semibold break-words text-[#F7F2E8]">
              {phase === 'shuffling' ? copy.ritual.shufflingHeadline : activePrompt}
            </p>
            <p className="mx-auto mt-1 max-w-[420px] text-xs leading-relaxed break-words text-[#B8B0A4]">
              {phase === 'shuffling'
                ? copy.ritual.shufflingSub(
                    character.name,
                    copy.elements[userSign.element],
                  )
                : isComplete
                  ? copy.ritual.readySub(character.name)
                  : copy.ritual.tapFanSub}
            </p>
          </div>

          {/* Hero fan — centre stage. Card/step are CSS vars so the arc is
              Reel-v3 scale at 390px yet fully inside 320px: card 115px +
              8×20px step = 275px span. Buttons are card-sized (>44px). */}
          <div className="relative flex min-h-[280px] flex-1 flex-col items-center justify-center overflow-hidden px-2 [@media(max-height:640px)]:min-h-[230px]">
            <AnimatePresence mode="wait">
              {phase === 'shuffling' ? (
                <motion.div
                  key="shuffling-stack"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  className="relative flex h-[min(46dvh,280px)] w-[min(38vw,168px)] items-center justify-center"
                >
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      className="absolute w-full"
                      animate={
                        reduceMotion
                          ? { x: (i - 2.5) * 7, rotate: (i - 2.5) * 3, y: 0 }
                          : {
                              x: [0, i % 2 === 0 ? -56 : 56, 0],
                              rotate: [0, i % 2 === 0 ? -14 : 14, 0],
                              y: [0, (i - 2.5) * 4, 0],
                            }
                      }
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.62,
                              repeat: Infinity,
                              repeatType: 'mirror',
                              delay: i * 0.06,
                              ease: 'easeInOut',
                            }
                      }
                    >
                      <TarotCardVisual isFlipped={false} size="md" fluid locale={locale} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : !isComplete ? (
                <motion.div
                  key="tarot-fan"
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
                  className="relative h-[calc(var(--fan-card)*1.6+64px)] w-full shrink-0 [--fan-card:clamp(112px,40vw,168px)] [--fan-step:clamp(18px,6vw,30px)] md:[--fan-card:184px] md:[--fan-step:38px] [@media(max-height:640px)]:[--fan-card:clamp(88px,29vw,120px)]"
                >
                  {fanCards.map((card, idx) => {
                    const isPicked = pickedIndices.includes(idx)
                    const center = (FAN_COUNT - 1) / 2
                    const offset = idx - center
                    const angle = offset * 3
                    const yArc = Math.abs(offset) * Math.abs(offset) * 1.5

                    return (
                      <div
                        key={card.id}
                        className="absolute bottom-8 w-[var(--fan-card)]"
                        style={{
                          left: `calc(50% - var(--fan-card) / 2 + ${offset} * var(--fan-step))`,
                          zIndex: idx + 1,
                        }}
                      >
                        <motion.button
                          id={`fan-card-${idx}`}
                          type="button"
                          disabled={isPicked}
                          onClick={() => handlePickFanCard(idx)}
                          aria-label={`Draw tarot card ${idx + 1}`}
                          initial={reduceMotion ? false : { opacity: 0, y: 40, rotate: 0 }}
                          animate={{
                            opacity: isPicked ? 0 : 1,
                            y: isPicked ? -90 : yArc,
                            rotate: angle,
                            scale: isPicked ? 0.78 : 1,
                          }}
                          whileHover={isPicked || reduceMotion ? undefined : { y: yArc - 18, scale: 1.06 }}
                          whileTap={isPicked ? undefined : { scale: 0.96 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  type: 'spring',
                                  stiffness: 280,
                                  damping: 24,
                                  mass: 0.9,
                                  delay: idx * 0.025,
                                }
                          }
                          className="block w-full origin-center touch-manipulation rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2BE74] disabled:pointer-events-none"
                        >
                          <TarotCardVisual isFlipped={false} size="md" fluid locale={locale} />
                        </motion.button>
                      </div>
                    )
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="spread-ready"
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center gap-3 px-6 py-4 text-center"
                >
                  <div className="max-w-[440px] rounded-2xl border border-[#E2BE74]/28 bg-[#121016]/90 px-5 py-4 font-[var(--font-serif)] text-[clamp(0.95rem,4vw,1.05rem)] leading-relaxed break-words italic text-[#F7F2E8]/90">
                    “{character.signature_phrase}”
                  </div>
                  <div className="flex max-w-[440px] flex-wrap justify-center gap-1.5">
                    {drawnCards.map((d) => (
                      <span
                        key={d.slot}
                        className="rounded-full border border-[#E2BE74]/30 bg-[#0A1128]/80 px-3 py-1.5 text-[11px] font-semibold break-words text-[#F3DCA6]"
                      >
                        {copy.slotShort[d.slot]} · {resolveTarotCard(d.card, locale).name}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <footer className="relative z-20 flex shrink-0 flex-wrap items-stretch gap-2.5 border-t border-[#F7F2E8]/[0.08] bg-[#08070B]/92 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:px-6">
          {!isComplete ? (
            <>
              <button
                id="reshuffle-deck-btn"
                type="button"
                onClick={handleReshuffle}
                className="flex min-h-[52px] touch-manipulation items-center justify-center gap-1.5 rounded-2xl border border-[#F7F2E8]/12 bg-[#121016] px-4 py-3 text-xs font-semibold break-words text-[#B8B0A4] transition-colors hover:border-[#F7F2E8]/25 hover:text-[#F7F2E8]"
              >
                <RefreshCw className="h-4 w-4 shrink-0" />
                {copy.ritual.reshuffle}
              </button>
              <button
                id="quick-draw-btn"
                type="button"
                disabled={phase !== 'fan'}
                onClick={handleQuickDraw}
                className="flex min-h-[52px] min-w-0 flex-1 touch-manipulation items-center justify-center gap-2 rounded-2xl border border-[#E2BE74]/45 bg-[#E2BE74]/12 px-4 py-3 text-center text-xs leading-snug font-bold tracking-wider break-words text-[#F3DCA6] uppercase transition-colors hover:bg-[#E2BE74]/22 disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-[#E2BE74]" />
                {copy.ritual.letFateDraw(3 - drawnCards.length)}
              </button>
            </>
          ) : (
            <motion.button
              id="enter-story-reader-btn"
              type="button"
              initial={reduceMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={() => onComplete(drawnCards)}
              className="flex min-h-[56px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl bg-[#F7F2E8] px-5 py-4 text-center text-sm leading-snug font-bold tracking-wider break-words text-[#08070B] uppercase shadow-[0_12px_32px_-8px_rgba(226,190,116,0.4)] transition-colors hover:bg-white active:scale-[0.98]"
            >
              <span>{copy.ritual.enterStoryCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </motion.button>
          )}
        </footer>
      </div>
    </div>
  )
}
