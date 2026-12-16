import { motion } from 'framer-motion'
import { BookOpen, Bookmark, Compass, Sparkles } from 'lucide-react'
import { UI_COPY } from '../data/i18n/ui'
import type { Locale } from '../types'

export type NavTab = 'discover' | 'daily' | 'wiki' | 'saved'

interface BottomNavProps {
  activeTab: NavTab
  onSelectTab: (tab: NavTab) => void
  savedCount: number
  locale: Locale
}

export function BottomNav({
  activeTab,
  onSelectTab,
  savedCount,
  locale,
}: BottomNavProps) {
  const navCopy = UI_COPY[locale].nav

  const navItems: { id: NavTab; label: string; icon: typeof Compass }[] = [
    { id: 'discover', label: navCopy.discover, icon: Compass },
    { id: 'daily', label: navCopy.daily, icon: Sparkles },
    { id: 'wiki', label: navCopy.wiki, icon: BookOpen },
    { id: 'saved', label: navCopy.saved, icon: Bookmark },
  ]

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-5">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex w-full max-w-[404px] items-center justify-between rounded-full border border-white/10 bg-[#141418]/90 px-1.5 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-2.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full border border-[#8B5CF6]/45 bg-gradient-to-r from-[#8B5CF6]/25 via-[#8B5CF6]/18 to-[#E11D48]/20 shadow-[0_0_20px_-4px_rgba(139,92,246,0.65)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1 whitespace-nowrap">
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#C4B5FD]' : ''}`} />
                <span>{item.label}</span>
                {item.id === 'saved' && savedCount > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E11D48] px-1 text-[9px] font-bold text-white">
                    {savedCount}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
