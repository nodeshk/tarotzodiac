import { motion } from 'framer-motion'
import { BookOpen, Bookmark, Compass, Sparkles } from 'lucide-react'
import { UI_COPY } from '../data/i18n/ui'
import type { Locale } from '../types'
import { AnimatedNumber } from './anim/AnimatedNumber'
import { SPRING } from '../utils/motion'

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
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-4 md:hidden">
      <nav
        aria-label="Primary navigation"
        className="liquid-glass pointer-events-auto flex w-full max-w-[404px] items-center justify-between rounded-full border border-[#F7F2E8]/12 px-1.5 py-1.5"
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
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-2.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#F7F2E8]' : 'text-[#B8B0A4] hover:text-[#F7F2E8]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={SPRING.pill}
                  className="absolute inset-0 rounded-full border border-[#E2BE74]/35 bg-[#E2BE74]/16"
                />
              )}
              <span className="relative z-10 flex items-center gap-1 whitespace-nowrap">
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#E2BE74]' : ''}`} />
                <span>{item.label}</span>
                {item.id === 'saved' && savedCount > 0 && (
                  <motion.span
                    key={savedCount}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={SPRING.pop}
                    className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E11D48] px-1 text-[9px] font-bold text-white"
                  >
                    <AnimatedNumber value={savedCount} />
                  </motion.span>
                )}
              </span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
