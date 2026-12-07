import { motion } from 'framer-motion'
import { Bookmark, Check, Copy, Play, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ZODIAC_SIGNS, getCharacterById, getZodiacById } from '../data'
import type { ReadingSession } from '../types'
import { formatShareableReading } from '../utils/readingEngine'
import { CharacterPortrait } from './CharacterPortrait'

interface SavedReadingsViewProps {
  readings: ReadingSession[]
  onOpenReading: (session: ReadingSession) => void
  onDeleteReading: (id: string) => void
  onGoDiscover: () => void
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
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
  onOpenReading,
  onDeleteReading,
  onGoDiscover,
}: SavedReadingsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (session: ReadingSession) => {
    const userSign = getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7]
    const partnerSign = getZodiacById(session.partnerSignId) ?? null
    const character = getCharacterById(session.characterId)
    const text = formatShareableReading(session, userSign, partnerSign, character)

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
    <div className="space-y-5 px-4 pt-5 pb-28">
      <header className="space-y-1">
        <p className="text-[10px] font-bold tracking-[0.22em] text-[#D4AF37] uppercase">
          Local Midnight Vault
        </p>
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-white">
          Saved Readings
        </h1>
        <p className="text-xs text-zinc-400">
          Every completed 3-card story spread is automatically archived on your
          device so you can revisit or share it anytime.
        </p>
      </header>

      {readings.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/15 bg-[#141418]/70 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#C4B5FD]">
            <Bookmark className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-[var(--font-serif)] text-xl font-semibold text-white">
            Your archive is still quiet
          </h2>
          <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-zinc-400">
            Choose a relationship scenario from Discover and draw 3 cards to unlock
            your first visual-novel reading.
          </p>
          <button
            id="empty-go-discover-btn"
            type="button"
            onClick={onGoDiscover}
            className="mt-5 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#E11D48] px-5 py-3 text-xs font-bold tracking-wider text-white uppercase"
          >
            <Sparkles className="h-4 w-4" />
            Explore Scenarios
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {readings.map((session, idx) => {
            const character = getCharacterById(session.characterId)
            const userSign = getZodiacById(session.userSignId) ?? ZODIAC_SIGNS[7]
            const partnerSign = getZodiacById(session.partnerSignId)

            return (
              <motion.article
                key={session.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.05, 0.25) }}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#141418] p-4 shadow-xl"
              >
                <div className="flex items-start gap-3">
                  <CharacterPortrait
                    character={character}
                    variant="avatar"
                    className="h-14 w-12 shrink-0 rounded-xl border border-white/12"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-bold tracking-wider uppercase"
                        style={{ color: character.accent_hex }}
                      >
                        {session.category}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {formatShortDate(session.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-0.5 font-[var(--font-serif)] text-lg leading-snug font-semibold text-white">
                      {session.scenarioTitle}
                    </h2>
                    <p className="mt-1 text-[11px] font-medium text-[#D4AF37]">
                      {userSign.symbol} {userSign.name}
                      {partnerSign
                        ? ` × ${partnerSign.symbol} ${partnerSign.name}`
                        : ''}{' '}
                      • {character.name}
                    </p>
                  </div>
                </div>

                {/* Drawn 3 Cards Chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {session.drawnCards.map((d) => (
                    <span
                      key={d.slot}
                      className="rounded-lg border border-white/10 bg-[#09090B]/80 px-2.5 py-1 text-[10px] font-medium text-zinc-200"
                    >
                      {d.card.name}
                      {d.reversed ? ' (Rev)' : ''}
                    </span>
                  ))}
                </div>

                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {session.verdictSummary}
                </p>

                {/* Action Row */}
                <div className="mt-3.5 flex items-center gap-2 border-t border-white/8 pt-3">
                  <button
                    id={`open-saved-${session.id}`}
                    type="button"
                    onClick={() => onOpenReading(session)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#8B5CF6]/20 py-2.5 text-xs font-bold text-[#EDE9FE] hover:bg-[#8B5CF6]/30"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Reopen Story
                  </button>
                  <button
                    id={`copy-saved-${session.id}`}
                    type="button"
                    onClick={() => handleCopy(session)}
                    aria-label="Copy reading summary"
                    className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white"
                  >
                    {copiedId === session.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                  <button
                    id={`delete-saved-${session.id}`}
                    type="button"
                    onClick={() => onDeleteReading(session.id)}
                    aria-label="Delete saved reading"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#09090B] text-zinc-500 hover:border-[#E11D48]/40 hover:text-[#FB7185]"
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
