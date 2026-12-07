import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RefreshCw, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getCharacterById } from '../data'
import type { DrawnCard, Scenario, TarotCard, ZodiacSign } from '../types'
import {
  SPREAD_SLOTS,
  pickCardOrientation,
  shuffleDeck,
} from '../utils/readingEngine'
import { CharacterPortrait } from './CharacterPortrait'
import { TarotCardVisual } from './TarotCardVisual'

interface TarotRitualStageProps {
  scenario: Scenario
  userSign: ZodiacSign
  partnerSign: ZodiacSign | null
  onCancel: () => void
  onComplete: (drawnCards: DrawnCard[]) => void
}

const FAN_COUNT = 9

export function TarotRitualStage({
  scenario,
  userSign,
  partnerSign,
  onCancel,
  onComplete,
}: TarotRitualStageProps) {
  const character = getCharacterById(scenario.character_id)

  const [phase, setPhase] = useState<'shuffling' | 'fan'>('shuffling')
  const [shuffleNonce, setShuffleNonce] = useState(0)
  const [fanCards, setFanCards] = useState<TarotCard[]>(() =>
    shuffleDeck().slice(0, FAN_COUNT),
  )
  const [pickedIndices, setPickedIndices] = useState<number[]>([])
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([])
  const [flippedSlots, setFlippedSlots] = useState<boolean[]>([false, false, false])

  // Trigger brief mesmerizing shuffle animation then open the 3-card fan
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase('fan')
    }, 1250)
    return () => window.clearTimeout(timer)
  }, [shuffleNonce])

  const nextSlotIndex = drawnCards.length
  const isComplete = drawnCards.length === 3

  const activePrompt = useMemo(() => {
    if (isComplete) return 'All three cards have spoken. Step into the reading.'
    const slot = SPREAD_SLOTS[nextSlotIndex]
    return `Select Card ${slot.numeral} of 3 — ${slot.label}`
  }, [isComplete, nextSlotIndex])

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
      slotLabel: slotMeta.label,
      card,
      reversed,
    }

    setPickedIndices((prev) => [...prev, fanIdx])
    setDrawnCards((prev) => [...prev, newDrawn])

    // Dramatic beat before 3D flip reveal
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
    const added: DrawnCard[] = chosen.map((fanIdx, offset) => {
      const slotMeta = SPREAD_SLOTS[baseLen + offset]
      return {
        slot: slotMeta.key,
        slotLabel: slotMeta.label,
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
    <div className="fixed inset-0 z-50 flex justify-center bg-[#09090B]">
      <div className="obsidian-grain relative flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="relative z-20 flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2.5">
            <CharacterPortrait
              character={character}
              variant="avatar"
              className="h-9 w-9 rounded-full border border-white/15"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.16em] text-[#D4AF37] uppercase">
                {userSign.symbol} {userSign.name}
                {partnerSign ? ` × ${partnerSign.symbol} ${partnerSign.name}` : ''}
              </p>
              <p className="truncate text-xs font-semibold text-zinc-200 max-w-[230px]">
                {scenario.title}
              </p>
            </div>
          </div>

          <button
            id="cancel-ritual-stage"
            type="button"
            onClick={onCancel}
            aria-label="Exit reading"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* 3-Card Spread Tray */}
        <section className="relative z-10 px-4 pt-3">
          <div className="grid grid-cols-3 gap-2.5">
            {SPREAD_SLOTS.map((slot, idx) => {
              const drawn = drawnCards[idx]
              const isNext = !isComplete && idx === nextSlotIndex
              const isFlipped = flippedSlots[idx]

              return (
                <div
                  key={slot.key}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <div
                    className={`relative flex h-[156px] w-[100px] items-center justify-center rounded-xl transition-all ${
                      drawn
                        ? ''
                        : isNext
                          ? 'border border-dashed border-[#8B5CF6]/70 bg-[#8B5CF6]/8 shadow-[0_0_24px_-6px_rgba(139,92,246,0.5)]'
                          : 'border border-dashed border-white/12 bg-[#141418]/60'
                    }`}
                  >
                    {drawn ? (
                      <motion.div
                        initial={{ y: 42, scale: 0.85, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                      >
                        <TarotCardVisual
                          card={drawn.card}
                          isFlipped={isFlipped}
                          reversed={drawn.reversed}
                          size="sm"
                          highlightHex={character.accent_hex}
                        />
                      </motion.div>
                    ) : (
                      <div className="flex flex-col items-center gap-1 px-2">
                        <span className="font-[var(--font-display)] text-sm font-semibold text-[#D4AF37]/70">
                          {slot.numeral}
                        </span>
                        <span className="text-[9px] tracking-wider text-zinc-500 uppercase">
                          {isNext ? 'Tap Fan' : 'Waiting'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-h-[30px]">
                    <p
                      className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
                        drawn || isNext ? 'text-zinc-200' : 'text-zinc-500'
                      }`}
                    >
                      {slot.label}
                    </p>
                    {drawn && isFlipped && (
                      <p className="mt-0.5 line-clamp-1 text-[10px] text-[#C4B5FD]">
                        {drawn.card.name}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Center Guidance Prompt */}
        <div className="relative z-10 px-6 pt-3 text-center">
          <p className="font-[var(--font-serif)] text-xl font-semibold text-white">
            {phase === 'shuffling' ? 'Shuffling the 78-Card Arcana…' : activePrompt}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {phase === 'shuffling'
              ? `${character.name} is tuning the spread to your ${userSign.element} energy.`
              : isComplete
                ? `${character.name} is ready to reveal your personalized story slides.`
                : 'Hold your question in mind and tap any gilded card from the fan below.'}
          </p>
        </div>

        {/* Lower Interactive Deck Area */}
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-2">
          <AnimatePresence mode="wait">
            {phase === 'shuffling' ? (
              <motion.div
                key="shuffling-stack"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                className="relative flex h-[180px] w-[140px] items-center justify-center"
              >
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    animate={{
                      x: [0, i % 2 === 0 ? -56 : 56, 0],
                      rotate: [0, i % 2 === 0 ? -14 : 14, 0],
                      y: [0, (i - 2.5) * 4, 0],
                    }}
                    transition={{
                      duration: 0.62,
                      repeat: Infinity,
                      repeatType: 'mirror',
                      delay: i * 0.06,
                      ease: 'easeInOut',
                    }}
                  >
                    <TarotCardVisual isFlipped={false} size="sm" />
                  </motion.div>
                ))}
              </motion.div>
            ) : !isComplete ? (
              <motion.div
                key="tarot-fan"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 18 }}
                className="relative flex h-[215px] w-full items-end justify-center pb-5"
              >
                {fanCards.map((card, idx) => {
                  const isPicked = pickedIndices.includes(idx)
                  const center = (FAN_COUNT - 1) / 2
                  const offset = idx - center
                  const angle = offset * 6.8
                  const xShift = offset * 34
                  const yArc = Math.abs(offset) * Math.abs(offset) * 1.9

                  return (
                    <motion.button
                      key={card.id}
                      id={`fan-card-${idx}`}
                      type="button"
                      disabled={isPicked}
                      onClick={() => handlePickFanCard(idx)}
                      aria-label={`Draw tarot card ${idx + 1}`}
                      initial={{ opacity: 0, y: 40, rotate: 0, x: 0 }}
                      animate={{
                        opacity: isPicked ? 0 : 1,
                        x: xShift,
                        y: isPicked ? -90 : yArc,
                        rotate: angle,
                        scale: isPicked ? 0.78 : 1,
                      }}
                      whileHover={isPicked ? undefined : { y: yArc - 22, scale: 1.08 }}
                      whileTap={isPicked ? undefined : { scale: 0.96 }}
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 22,
                        delay: idx * 0.025,
                      }}
                      style={{ zIndex: idx + 1 }}
                      className="absolute origin-bottom focus:outline-none"
                    >
                      <TarotCardVisual isFlipped={false} size="xs" />
                    </motion.button>
                  )
                })}
              </motion.div>
            ) : (
              <motion.div
                key="spread-ready"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-3 px-6 text-center"
              >
                <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#141418]/90 px-4 py-3 text-xs leading-relaxed text-zinc-300">
                  “{character.signature_phrase}”
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Action Footer */}
        <footer className="relative z-20 flex items-center gap-2.5 border-t border-white/8 bg-[#09090B]/92 px-4 pt-3 pb-6 backdrop-blur-xl">
          {!isComplete ? (
            <>
              <button
                id="reshuffle-deck-btn"
                type="button"
                onClick={handleReshuffle}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-[#141418] px-4 py-3.5 text-xs font-semibold text-zinc-300 hover:border-white/25 hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reshuffle
              </button>
              <button
                id="quick-draw-btn"
                type="button"
                disabled={phase !== 'fan'}
                onClick={handleQuickDraw}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#8B5CF6]/50 bg-[#8B5CF6]/20 px-4 py-3.5 text-xs font-bold tracking-wider text-[#EDE9FE] uppercase transition-colors hover:bg-[#8B5CF6]/30 disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                Let Fate Draw ({3 - drawnCards.length} left)
              </button>
            </>
          ) : (
            <motion.button
              id="enter-story-reader-btn"
              type="button"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={() => onComplete(drawnCards)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#E11D48] px-5 py-4 text-sm font-bold tracking-wider text-white uppercase shadow-[0_12px_32px_-6px_rgba(139,92,246,0.8)] active:scale-[0.98]"
            >
              <span>Enter Story Reading</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          )}
        </footer>
      </div>
    </div>
  )
}
