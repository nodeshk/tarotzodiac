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
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pl-[max(0.75rem,env(safe-area-inset-left,0px))] lg:hidden">
      <nav
        aria-label="Primary navigation"
        className="liquid-glass pointer-events-auto flex min-h-[56px] w-full min-w-0 max-w-[404px] items-stretch justify-between rounded-full border border-[#F7F2E8]/12 px-1.5 py-1.5"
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
              className={`relative flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1 rounded-full px-1.5 py-2 text-[0.6875rem] leading-tight font-semibold transition-colors min-[430px]:px-2 ${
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
              <span className="relative z-10 flex min-w-0 flex-col items-center justify-center gap-0.5 text-center">
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#E2BE74]' : ''}`} />
                <span className="min-w-0 leading-tight break-words">{item.label}</span>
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
