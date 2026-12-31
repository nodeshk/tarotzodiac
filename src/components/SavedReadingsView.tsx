import { motion } from 'framer-motion'
import { Bookmark, Check, Copy, Play, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  CHARACTERS,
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
import { TarotCardVisual } from './TarotCardVisual'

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
    <div className="space-y-6 px-4 pt-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-8 md:pb-16">
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#E2BE74] uppercase">
          {copy.saved.eyebrow}
        </p>
        <h1 className="font-[var(--font-display)] text-[clamp(1.5rem,6vw,1.875rem)] leading-tight font-bold break-words text-[#F7F2E8]">
          {copy.saved.title}
        </h1>
        <p className="max-w-[680px] text-xs text-[#B8B0A4] md:text-sm">
          {copy.saved.subtitle}
        </p>
      </header>

      {readings.length === 0 ? (
        /* Layout v2 empty state: invitation + daily teaser + guides —
           fills the viewport instead of a dashed void. All CTAs use the
           existing onGoDiscover route (no new props). */
        <div className="space-y-5">
          <div className="flex flex-col items-center rounded-3xl border border-[#E2BE74]/25 bg-[#121016]/85 px-6 py-8 text-center shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] md:py-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E2BE74]/35 bg-[#E2BE74]/12 text-[#E2BE74]">
              <Bookmark className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-[var(--font-serif)] text-[clamp(1.35rem,5.5vw,1.75rem)] leading-snug font-semibold break-words text-[#F7F2E8]">
              {copy.saved.emptyTitle}
            </h2>
            <p className="mt-2 max-w-[420px] text-sm leading-relaxed break-words text-[#B8B0A4]">
              {copy.saved.emptyBody}
            </p>
            <button
              id="empty-go-discover-btn"
              type="button"
              onClick={onGoDiscover}
              className="mt-6 flex min-h-[52px] w-full max-w-[360px] touch-manipulation items-center justify-center gap-2 rounded-2xl bg-[#F7F2E8] px-5 py-3.5 text-center text-xs leading-snug font-bold tracking-wider break-words text-[#08070B] uppercase transition-colors hover:bg-white active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-[#B4822C]" />
              {copy.saved.exploreCta}
            </button>
          </div>

          {/* Daily teaser */}
          <div className="flex items-center gap-4 overflow-hidden rounded-3xl border border-[#F7F2E8]/10 bg-[#121016] p-4 sm:gap-5 sm:p-5">
            <div className="w-[72px] shrink-0 sm:w-[88px]" aria-hidden="true">
              <TarotCardVisual isFlipped={false} size="xs" fluid locale={locale} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-[0.18em] break-words text-[#E2BE74] uppercase">
                {copy.home.dailyTeaserEyebrow}
              </p>
              <h2 className="mt-1 font-[var(--font-serif)] text-[clamp(1.1rem,4.8vw,1.4rem)] leading-snug font-semibold break-words text-[#F7F2E8]">
                {copy.home.dailyTeaserTitle}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed break-words text-[#B8B0A4]">
                {copy.daily.subtitle}
              </p>
              <button
                id="empty-daily-teaser-btn"
                type="button"
                onClick={onGoDiscover}
                className="mt-3 inline-flex min-h-[48px] touch-manipulation items-center justify-center gap-2 rounded-2xl border border-[#E2BE74]/45 bg-[#E2BE74]/12 px-5 py-3 text-xs font-bold tracking-wider break-words text-[#F3DCA6] uppercase transition-colors hover:bg-[#E2BE74]/22"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                {copy.home.dailyTeaserCta}
              </button>
            </div>
          </div>

          {/* Guides */}
          <section aria-label={copy.home.shelves.guidesTitle} className="space-y-3">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#E2BE74] uppercase">
                {copy.home.shelves.guidesEyebrow}
              </p>
              <h2 className="font-[var(--font-display)] text-lg leading-snug font-bold break-words text-[#F7F2E8]">
                {copy.home.shelves.guidesTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CHARACTERS.map((rawGuide) => {
                const guide = resolveCharacter(rawGuide, locale)
                return (
                  <article
                    key={guide.id}
                    className="flex min-w-0 gap-3.5 overflow-hidden rounded-3xl border border-[#F7F2E8]/10 bg-[#121016] p-3.5 sm:flex-col sm:gap-0 sm:p-4"
                  >
                    <CharacterPortrait
                      character={guide}
                      variant="poster"
                      showAura={false}
                      className="aspect-[3/4] w-[84px] shrink-0 rounded-2xl border border-[#F7F2E8]/12 sm:w-full"
                    />
                    <div className="flex min-w-0 flex-1 flex-col sm:pt-3.5">
                      <h3 className="font-[var(--font-display)] text-sm leading-snug font-bold break-words text-[#F7F2E8]">
                        {guide.full_title}
                      </h3>
                      <p className="mt-1 mb-3 line-clamp-3 text-xs leading-relaxed break-words text-[#B8B0A4]">
                        {guide.tagline}
                      </p>
                      <button
                        id={`empty-guide-${guide.id}-btn`}
                        type="button"
                        onClick={onGoDiscover}
                        className="mt-auto inline-flex min-h-[48px] touch-manipulation items-center justify-center gap-1.5 rounded-2xl border border-[#F7F2E8]/14 bg-[#08070B] px-4 py-3 text-xs font-bold tracking-wider break-words text-[#F3DCA6] uppercase transition-colors hover:border-[#E2BE74]/50"
                      >
                        {copy.home.consultGuideCta}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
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
                      <h2 className="mt-0.5 font-[var(--font-serif)] text-lg leading-snug font-semibold break-words text-[#F7F2E8]">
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
                          className="rounded-lg border border-[#E2BE74]/22 bg-[#08070B]/80 px-2.5 py-1.5 text-[11px] leading-snug font-medium break-words text-[#F7F2E8]"
                        >
                          {card.name}
                          {d.reversed ? ` (${copy.story.reversedTag})` : ''}
                        </span>
                      )
                    })}
                  </div>

                  <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed break-words text-[#B8B0A4]">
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
                    className="flex min-h-[48px] min-w-0 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-[#F7F2E8] px-3 py-3 text-center text-xs leading-snug font-bold break-words text-[#08070B] transition-colors hover:bg-white"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {copy.saved.reopenCta}
                  </button>
                  <button
                    id={`copy-saved-${session.id}`}
                    type="button"
                    onClick={() => handleCopy(session)}
                    aria-label="Copy reading summary"
                    className="flex min-h-[48px] touch-manipulation items-center justify-center gap-1 rounded-xl border border-[#F7F2E8]/10 bg-[#08070B] px-3.5 py-3 text-xs font-semibold break-words text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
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
                    className="flex h-12 w-12 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-[#F7F2E8]/10 bg-[#08070B] text-[#7C756C] transition-colors hover:border-[#F43F5E]/40 hover:text-[#FB7185]"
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
