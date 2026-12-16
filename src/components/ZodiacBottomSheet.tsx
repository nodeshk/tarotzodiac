import { AnimatePresence, motion } from 'framer-motion'
import { HeartHandshake, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import {
  ZODIAC_SIGNS,
  getCharacterById,
  getTarotCardById,
  getZodiacById,
  resolveCharacter,
  resolveScenario,
  resolveTarotCard,
  resolveZodiac,
} from '../data'
import { UI_COPY } from '../data/i18n/ui'
import type { ElementType, Locale, Scenario } from '../types'
import { computePartnerChemistry } from '../utils/readingEngine'
import { CharacterPortrait } from './CharacterPortrait'

interface ZodiacBottomSheetProps {
  scenario: Scenario | null
  initialUserSignId: string
  locale: Locale
  onClose: () => void
  onConfirm: (userSignId: string, partnerSignId: string | null) => void
}

const ELEMENT_DOT: Record<ElementType, string> = {
  Fire: '#E11D48',
  Water: '#8B5CF6',
  Air: '#94A3B8',
  Earth: '#D4AF37',
}

export function ZodiacBottomSheet({
  scenario,
  initialUserSignId,
  locale,
  onClose,
  onConfirm,
}: ZodiacBottomSheetProps) {
  const [userSignId, setUserSignId] = useState<string>(initialUserSignId)
  const [showPartnerPicker, setShowPartnerPicker] = useState<boolean>(false)
  const [partnerSignId, setPartnerSignId] = useState<string | null>(null)

  const copy = UI_COPY[locale]
  const rawUserSign = getZodiacById(userSignId) ?? ZODIAC_SIGNS[7]
  const rawPartnerSign = getZodiacById(partnerSignId) ?? null
  const userSign = resolveZodiac(rawUserSign, locale)
  const partnerSign = rawPartnerSign ? resolveZodiac(rawPartnerSign, locale) : null

  const rulerCardRaw = getTarotCardById(rawUserSign.tarot_card_id)
  const tarotRulerName = rulerCardRaw
    ? resolveTarotCard(rulerCardRaw, locale).name
    : ''

  const chemistry = computePartnerChemistry(rawUserSign, rawPartnerSign, locale)
  const resolvedScenario = scenario ? resolveScenario(scenario, locale) : null
  const character = scenario
    ? resolveCharacter(getCharacterById(scenario.character_id), locale)
    : null

  return (
    <AnimatePresence>
      {scenario && resolvedScenario && character && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={copy.sheet.yourSign}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border-x border-t border-white/12 bg-[#141418] shadow-[0_-18px_60px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center justify-between px-5 pt-3 pb-2">
              <div className="w-8" />
              <div className="h-1 w-10 rounded-full bg-white/20" />
              <button
                id="close-zodiac-sheet"
                type="button"
                onClick={onClose}
                aria-label="Close sheet"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-zinc-400 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-5 pb-6">
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/8 bg-[#09090B]/70 p-3">
                <CharacterPortrait
                  character={character}
                  variant="avatar"
                  className="h-16 w-14 shrink-0 rounded-xl border border-white/12"
                />
                <div className="min-w-0 flex-1">
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] uppercase"
                    style={{
                      backgroundColor: character.badge_bg,
                      color: character.accent_hex,
                    }}
                  >
                    {character.full_title}
                  </span>
                  <h2 className="mt-1 font-[var(--font-serif)] text-lg leading-snug font-semibold text-white">
                    {resolvedScenario.title}
                  </h2>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-[var(--font-display)] text-xs font-bold tracking-[0.14em] text-zinc-200 uppercase">
                    {copy.sheet.yourSign}
                  </label>
                  <span className="text-[11px] font-medium text-[#D4AF37]">
                    {userSign.symbol} {userSign.name} • {copy.elements[userSign.element]}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {ZODIAC_SIGNS.map((rawSign) => {
                    const sign = resolveZodiac(rawSign, locale)
                    const selected = sign.id === userSignId
                    return (
                      <button
                        key={sign.id}
                        id={`user-sign-${sign.id}`}
                        type="button"
                        onClick={() => setUserSignId(sign.id)}
                        className={`flex flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 transition-all ${
                          selected
                            ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-white shadow-[0_0_18px_-4px_rgba(139,92,246,0.75)]'
                            : 'border-white/8 bg-[#09090B]/60 text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                        }`}
                      >
                        <span className="text-lg leading-none">{sign.symbol}</span>
                        <span className="mt-1 text-[11px] font-semibold">
                          {sign.name}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[9px] text-zinc-400">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: ELEMENT_DOT[sign.element] }}
                          />
                          {copy.elements[sign.element]}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="space-y-2 rounded-xl border border-white/8 bg-[#09090B]/60 px-3.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-bold text-[#FDE68A]">
                      {userSign.archetype}
                    </span>
                    <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/12 px-2 py-0.5 text-[9px] font-semibold text-[#FDE68A]">
                      {copy.sheet.tarotRulerPrefix} {tarotRulerName}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400">
                    {userSign.ruling_planet} • {userSign.house}
                  </p>
                  <div className="border-t border-white/8 pt-2">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#C4B5FD] uppercase">
                      {copy.sheet.blindspotTitle(userSign.name)}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                      {userSign.emotional_blindspot}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  id="toggle-partner-sign"
                  type="button"
                  onClick={() => {
                    if (showPartnerPicker) {
                      setShowPartnerPicker(false)
                      setPartnerSignId(null)
                    } else {
                      setShowPartnerPicker(true)
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    showPartnerPicker
                      ? 'border-[#E11D48]/45 bg-[#E11D48]/10 text-white'
                      : 'border-white/10 bg-[#09090B]/50 text-zinc-300 hover:border-white/20'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <HeartHandshake className="h-4 w-4 text-[#FB7185]" />
                    {partnerSign
                      ? copy.sheet.theirSignLabel(partnerSign.symbol, partnerSign.name)
                      : copy.sheet.addPartner}
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-400">
                    {showPartnerPicker ? copy.sheet.clearBtn : copy.sheet.addBtn}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {showPartnerPicker && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        {ZODIAC_SIGNS.map((rawSign) => {
                          const sign = resolveZodiac(rawSign, locale)
                          const selected = sign.id === partnerSignId
                          return (
                            <button
                              key={sign.id}
                              id={`partner-sign-${sign.id}`}
                              type="button"
                              onClick={() =>
                                setPartnerSignId(selected ? null : sign.id)
                              }
                              className={`flex flex-col items-center justify-center rounded-xl border px-1.5 py-2 transition-all ${
                                selected
                                  ? 'border-[#E11D48] bg-[#E11D48]/20 text-white shadow-[0_0_16px_-4px_rgba(225,29,72,0.7)]'
                                  : 'border-white/8 bg-[#09090B]/60 text-zinc-400 hover:border-white/20'
                              }`}
                            >
                              <span className="text-base leading-none">
                                {sign.symbol}
                              </span>
                              <span className="mt-1 text-[10px] font-semibold">
                                {sign.name}
                              </span>
                            </button>
                          )
                        })}
                      </div>

                      {chemistry && (
                        <div className="mt-2.5 rounded-xl border border-[#E11D48]/30 bg-[#E11D48]/10 px-3.5 py-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p className="text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                              {chemistry.title}
                            </p>
                            <span
                              id="partner-aspect-badge"
                              className="rounded-full border border-[#E11D48]/40 bg-[#09090B]/60 px-2 py-0.5 text-[9px] font-semibold text-[#FDA4AF]"
                            >
                              {chemistry.aspectLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                            {chemistry.summary}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="border-t border-white/8 bg-[#141418]/95 px-5 pt-3 pb-6">
              <button
                id="confirm-zodiac-start-draw"
                type="button"
                onClick={() => onConfirm(userSignId, partnerSignId)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#E11D48] px-5 py-3.5 text-sm font-bold tracking-wider text-white uppercase shadow-[0_10px_30px_-6px_rgba(139,92,246,0.75)] transition-transform active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4" />
                {copy.sheet.startDrawCta}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
