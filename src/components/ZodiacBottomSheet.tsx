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
import { SPRING, TRANSITION } from '../utils/motion'
import { ZodiacIcon } from './ZodiacIcon'

interface ZodiacBottomSheetProps {
  scenario: Scenario | null
  initialUserSignId: string
  locale: Locale
  onClose: () => void
  onConfirm: (userSignId: string, partnerSignId: string | null) => void
}

const ELEMENT_DOT: Record<ElementType, string> = {
  Fire: '#F0445E',
  Water: '#5EB7C9',
  Air: '#CBD5E1',
  Earth: '#E2BE74',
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
          className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={copy.sheet.yourSign}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING.sheet}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border-x border-t border-[#F7F2E8]/12 bg-[#121016] shadow-[0_-18px_60px_rgba(0,0,0,0.92)] md:max-w-[520px] md:rounded-[28px] md:border"
          >
            <div className="flex items-center justify-between px-5 pt-3 pb-2">
              <div className="w-11 shrink-0" />
              <div className="h-1 w-10 rounded-full bg-[#F7F2E8]/20 md:hidden" />
              <button
                id="close-zodiac-sheet"
                type="button"
                onClick={onClose}
                aria-label="Close sheet"
                className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-[#F7F2E8]/[0.07] text-[#B8B0A4] transition-colors hover:bg-[#F7F2E8]/15 hover:text-[#F7F2E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 pb-6 min-[380px]:px-5">
              {/* Scenario Lead Summary (flat editorial strip with bottom hairline) */}
              <div className="flex items-center gap-3.5 border-b border-[#F7F2E8]/[0.08] pb-4">
                <CharacterPortrait
                  character={character}
                  variant="avatar"
                  showAura={false}
                  className="h-16 w-14 shrink-0 rounded-xl border border-[#F7F2E8]/12"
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
                  <h2 className="mt-1 font-[var(--font-serif)] text-[clamp(1.1rem,5vw,1.25rem)] leading-snug font-semibold break-words text-[#F7F2E8]">
                    {resolvedScenario.title}
                  </h2>
                </div>
              </div>

              {/* Your Sign Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-[var(--font-display)] text-xs font-bold tracking-[0.14em] text-[#F7F2E8] uppercase">
                    {copy.sheet.yourSign}
                  </label>
                  <span className="text-[11px] font-medium text-[#E2BE74]">
                    {userSign.symbol} {userSign.name} • {copy.elements[userSign.element]}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2" role="group" aria-label={copy.sheet.yourSign}>
                  {ZODIAC_SIGNS.map((rawSign) => {
                    const sign = resolveZodiac(rawSign, locale)
                    const selected = sign.id === userSignId
                    return (
                      <button
                        key={sign.id}
                        id={`user-sign-${sign.id}`}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setUserSignId(sign.id)}
                        className={`flex min-h-[84px] min-w-0 touch-manipulation flex-col items-center justify-center rounded-xl border px-1 py-2.5 transition-all ${
                          selected
                            ? 'border-[#E2BE74] bg-[#E2BE74]/14 text-[#F7F2E8] shadow-[0_0_18px_-6px_rgba(226,190,116,0.55)]'
                            : 'border-[#F7F2E8]/[0.08] bg-[#08070B]/65 text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                        }`}
                      >
                        <ZodiacIcon signId={sign.id} fallbackSymbol={sign.symbol} className="h-9 w-9" />
                        <span className="mt-1 text-center text-[11px] leading-tight font-semibold break-words">
                          {sign.name}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center justify-center gap-1 text-center text-[9px] leading-tight break-words text-[#7C756C]">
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

                {/* Single Hairline-Divided Archetype & Blindspot Dossier */}
                <div className="divide-y divide-[#F7F2E8]/[0.08] rounded-xl border border-[#F7F2E8]/[0.08] bg-[#08070B]/60 px-3.5">
                  <div className="space-y-1 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-bold text-[#F3DCA6]">
                        {userSign.archetype}
                      </span>
                      <span className="rounded-full border border-[#E2BE74]/30 bg-[#E2BE74]/12 px-2 py-0.5 text-[9px] font-semibold text-[#F3DCA6]">
                        {copy.sheet.tarotRulerPrefix} {tarotRulerName}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#B8B0A4]">
                      {userSign.ruling_planet} • {userSign.house}
                    </p>
                  </div>

                  <div className="py-2.5">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#E2BE74] uppercase">
                      {copy.sheet.blindspotTitle(userSign.name)}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                      {userSign.emotional_blindspot}
                    </p>
                  </div>
                </div>
              </div>

              {/* Optional Partner Sign Picker */}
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
                  aria-expanded={showPartnerPicker}
                  className={`flex min-h-[52px] w-full touch-manipulation items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    showPartnerPicker
                      ? 'border-[#F43F5E]/45 bg-[#F43F5E]/10 text-[#F7F2E8]'
                      : 'border-[#F7F2E8]/10 bg-[#08070B]/55 text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2 text-xs leading-snug font-semibold break-words">
                    <HeartHandshake className="h-4 w-4 text-[#F43F5E]" />
                    {partnerSign
                      ? copy.sheet.theirSignLabel(partnerSign.symbol, partnerSign.name)
                      : copy.sheet.addPartner}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7C756C]">
                    {showPartnerPicker ? copy.sheet.clearBtn : copy.sheet.addBtn}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {showPartnerPicker && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={TRANSITION.accordion}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-4 gap-2 pt-1" role="group" aria-label={copy.sheet.addPartner}>
                        {ZODIAC_SIGNS.map((rawSign) => {
                          const sign = resolveZodiac(rawSign, locale)
                          const selected = sign.id === partnerSignId
                          return (
                            <button
                              key={sign.id}
                              id={`partner-sign-${sign.id}`}
                              type="button"
                              aria-pressed={selected}
                              onClick={() =>
                                setPartnerSignId(selected ? null : sign.id)
                              }
                              className={`flex min-h-[76px] min-w-0 touch-manipulation flex-col items-center justify-center rounded-xl border px-1 py-2 transition-all ${
                                selected
                                  ? 'border-[#F43F5E] bg-[#F43F5E]/18 text-[#F7F2E8] shadow-[0_0_16px_-4px_rgba(244,63,94,0.65)]'
                                  : 'border-[#F7F2E8]/[0.08] bg-[#08070B]/65 text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                              }`}
                            >
                              <ZodiacIcon signId={sign.id} fallbackSymbol={sign.symbol} className="h-8 w-8" />
                              <span className="mt-1 text-center text-[10px] leading-tight font-semibold break-words">
                                {sign.name}
                              </span>
                            </button>
                          )
                        })}
                      </div>

                      {chemistry && (
                        <div className="mt-2.5 border-t border-[#F43F5E]/25 bg-[#F43F5E]/[0.07] px-3.5 py-3 rounded-xl">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p className="text-[10px] font-bold tracking-[0.14em] text-[#FDA4AF] uppercase">
                              {chemistry.title}
                            </p>
                            <span
                              id="partner-aspect-badge"
                              className="rounded-full border border-[#F43F5E]/40 bg-[#08070B]/65 px-2 py-0.5 text-[9px] font-semibold text-[#FDA4AF]"
                            >
                              {chemistry.aspectLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] leading-relaxed break-words text-[#F7F2E8]/90">
                            {chemistry.summary}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="shrink-0 border-t border-[#F7F2E8]/[0.08] bg-[#121016]/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] min-[380px]:px-5">
              <button
                id="confirm-zodiac-start-draw"
                type="button"
                onClick={() => onConfirm(userSignId, partnerSignId)}
                className="shimmer-cta flex min-h-[56px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl bg-[#F7F2E8] px-5 py-3.5 text-center text-sm leading-snug font-bold tracking-wider break-words text-[#08070B] uppercase shadow-[0_12px_30px_-8px_rgba(226,190,116,0.35)] transition-all hover:bg-white active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-[#B4822C]" />
                {copy.sheet.startDrawCta}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
