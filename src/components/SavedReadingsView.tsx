import { motion } from 'framer-motion'
import { Bookmark, Check, Copy, Play, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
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
import type { Locale, ReadingSession } from '../types'
import { track } from '../utils/analytics'
import { formatShareableReading } from '../utils/readingEngine'
import { CharacterPortrait } from './CharacterPortrait'

interface SavedReadingsViewProps {
  readings: ReadingSession[]
  locale: Locale
  onOpenReading: (session: ReadingSession) => void
  onDeleteReading: (id: string) => void
  onGoDiscover: () => void
}

function formatShortDate(iso: string, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'zh-TW' ? 'zh-TW' : locale, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function SavedReadingsView({
  readings,
  locale,
  onOpenReading,
  onDeleteReading,
  onGoDiscover,
}: SavedReadingsViewProps) {
  const copy = UI_COPY[locale]
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (session: ReadingSession) => {
    track('saved_reading', {
      language: locale,
      scenario_id: session.scenarioId,
      character_id: session.characterId,
      action: 'shared',
      method: 'clipboard',
      source: 'saved',
    })
    const userSign = getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7]
    const partnerSign = getZodiacById(session.partnerSignId) ?? null
    const character = getCharacterById(session.characterId)
    const scenario = getScenarioById(session.scenarioId)
    const text = formatShareableReading(
      session,
      userSign,
      partnerSign,
      character,
      locale,
      scenario,
    )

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
    setCopiedId(session.id)
    window.setTimeout(() => setCopiedId(null), 2200)
  }

  return (
    <div className="space-y-5 px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-16">
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
          {copy.saved.eyebrow}
        </p>
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#F7F2E8] md:text-3xl">
          {copy.saved.title}
        </h1>
        <p className="max-w-[680px] text-xs text-[#B8B0A4] md:text-sm">
          {copy.saved.subtitle}
        </p>
      </header>

      {readings.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#F7F2E8]/15 bg-[#121016]/75 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2BE74]/35 bg-[#E2BE74]/12 text-[#E2BE74]">
            <Bookmark className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-[var(--font-serif)] text-xl font-semibold text-[#F7F2E8]">
            {copy.saved.emptyTitle}
          </h2>
          <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed text-[#B8B0A4]">
            {copy.saved.emptyBody}
          </p>
          <button
            id="empty-go-discover-btn"
            type="button"
            onClick={onGoDiscover}
            className="mt-5 flex items-center gap-2 rounded-2xl bg-[#F7F2E8] px-5 py-3 text-xs font-bold tracking-wider text-[#08070B] uppercase transition-colors hover:bg-white"
          >
            <Sparkles className="h-4 w-4 text-[#B4822C]" />
            {copy.saved.exploreCta}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {readings.map((session, idx) => {
            const character = resolveCharacter(
              getCharacterById(session.characterId),
              locale,
            )
            const userSign = resolveZodiac(
              getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7],
              locale,
            )
            const rawPartner = getZodiacById(session.partnerSignId)
            const partnerSign = rawPartner
              ? resolveZodiac(rawPartner, locale)
              : null
            const rawScenario = getScenarioById(session.scenarioId)
            const displayTitle = rawScenario
              ? resolveScenario(rawScenario, locale).title
              : session.scenarioTitle

            return (
              <motion.article
                key={session.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1], delay: Math.min(idx * 0.045, 0.27) }}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#F7F2E8]/10 bg-[#121016] p-4 shadow-xl"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <CharacterPortrait
                      character={character}
                      variant="avatar"
                      showAura={false}
                      className="h-14 w-12 shrink-0 rounded-xl border border-[#F7F2E8]/12"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[10px] font-bold tracking-wider uppercase"
                          style={{ color: character.accent_hex }}
                        >
                          {copy.categories[session.category]}
                        </span>
                        <span className="text-[10px] text-[#7C756C]">
                          {formatShortDate(session.createdAt, locale)}
                        </span>
                      </div>
                      <h2 className="mt-0.5 font-[var(--font-serif)] text-lg leading-snug font-semibold text-[#F7F2E8]">
                        {displayTitle}
                      </h2>
                      <p className="mt-1 text-[11px] font-medium text-[#E2BE74]">
                        {userSign.symbol} {userSign.name}
                        {partnerSign
                          ? ` × ${partnerSign.symbol} ${partnerSign.name}`
                          : ''}{' '}
                        • {character.name}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {session.drawnCards.map((d) => {
                      const card = resolveTarotCard(d.card, locale)
                      return (
                        <span
                          key={d.slot}
                          className="rounded-lg border border-[#E2BE74]/22 bg-[#08070B]/80 px-2.5 py-1 text-[10px] font-medium text-[#F7F2E8]"
                        >
                          {card.name}
                          {d.reversed ? ` (${copy.story.reversedTag})` : ''}
                        </span>
                      )
                    })}
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#B8B0A4]">
                    {session.verdictSummary}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center gap-2 border-t border-[#F7F2E8]/[0.08] pt-3">
                  <button
                    id={`open-saved-${session.id}`}
                    type="button"
                    onClick={() => {
                          track('saved_reading', {
                            language: locale,
                            scenario_id: session.scenarioId,
                            character_id: session.characterId,
                            action: 'opened',
                            source: 'saved',
                          })
                          onOpenReading(session)
                        }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F7F2E8] py-2.5 text-xs font-bold text-[#08070B] transition-colors hover:bg-white"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {copy.saved.reopenCta}
                  </button>
                  <button
                    id={`copy-saved-${session.id}`}
                    type="button"
                    onClick={() => handleCopy(session)}
                    aria-label="Copy reading summary"
                    className="flex items-center justify-center gap-1 rounded-xl border border-[#F7F2E8]/10 bg-[#08070B] px-3 py-2.5 text-xs font-semibold text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
                  >
                    {copiedId === session.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">
                          {copy.saved.copiedCta}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copy.saved.shareCta}</span>
                      </>
                    )}
                  </button>
                  <button
                    id={`delete-saved-${session.id}`}
                    type="button"
                    onClick={() => onDeleteReading(session.id)}
                    aria-label="Delete saved reading"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7F2E8]/10 bg-[#08070B] text-[#7C756C] transition-colors hover:border-[#F43F5E]/40 hover:text-[#FB7185]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}
    </div>
  )
}
