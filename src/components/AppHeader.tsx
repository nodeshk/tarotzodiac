import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Bookmark, ChevronDown, Compass, Moon, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { ZODIAC_SIGNS, resolveZodiac } from '../data'
import { LOCALE_OPTIONS, UI_COPY } from '../data/i18n/ui'
import type { ElementType, Locale, ZodiacSign } from '../types'
import type { NavTab } from './BottomNav'
import { AnimatedNumber } from './anim/AnimatedNumber'
import { SPRING } from '../utils/motion'
import { ZodiacIcon } from './ZodiacIcon'

interface AppHeaderProps {
  activeTab: NavTab
  onSelectTab: (tab: NavTab) => void
  savedCount: number
  userSign: ZodiacSign
  locale: Locale
  onChangeLocale: (locale: Locale) => void
  onChangeUserSign: (signId: string) => void
}

const ELEMENT_DOT: Record<ElementType, string> = {
  Fire: '#F0445E',
  Water: '#5EB7C9',
  Air: '#CBD5E1',
  Earth: '#E2BE74',
}

export function AppHeader({
  activeTab,
  onSelectTab,
  savedCount,
  userSign,
  locale,
  onChangeLocale,
  onChangeUserSign,
}: AppHeaderProps) {
  const [showSignModal, setShowSignModal] = useState(false)
  const copy = UI_COPY[locale]
  const resolvedUserSign = resolveZodiac(userSign, locale)

  const navItems: { id: NavTab; label: string; icon: typeof Compass }[] = [
    { id: 'discover', label: copy.nav.discover, icon: Compass },
    { id: 'daily', label: copy.nav.daily, icon: Sparkles },
    { id: 'wiki', label: copy.nav.wiki, icon: BookOpen },
    { id: 'saved', label: copy.nav.saved, icon: Bookmark },
  ]

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#F7F2E8]/[0.07] bg-[#0A1128]/85 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-2 px-4 md:h-16 md:px-6">
          {/* Brand Wordmark */}
          <button
            id="header-brand-home-btn"
            type="button"
            onClick={() => onSelectTab('discover')}
            aria-label="TarotZodiac Discover"
            className="flex shrink-0 items-center gap-2 text-left transition-opacity hover:opacity-90"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2BE74]/35 bg-[#121016]">
              <Moon className="h-3.5 w-3.5 text-[#E2BE74]" />
            </span>
            <span className="font-[var(--font-display)] text-[13.5px] font-bold tracking-[0.18em] text-[#F7F2E8] sm:text-[15px] sm:tracking-[0.2em]">
              TAROTZODIAC
            </span>
          </button>

          {/* Desktop Integrated Navigation */}
          <nav
            aria-label="Desktop navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  id={`desktop-nav-tab-${item.id}`}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                    isActive
                      ? 'text-[#F7F2E8]'
                      : 'text-[#B8B0A4] hover:text-[#F7F2E8]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[#E2BE74]' : 'text-[#7C756C]'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedCount > 0 && (
                    <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E11D48] px-1 text-[9px] font-bold text-white">
                      <AnimatedNumber value={savedCount} />
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={SPRING.pill}
                      className="absolute right-3 bottom-0 left-3 h-[2px] rounded-full bg-[#E2BE74]"
                    />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right Controls: Locale Switcher + Quick Zodiac Sign */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              className="flex items-center rounded-full border border-[#F7F2E8]/10 bg-[#121016] p-0.5"
              role="group"
              aria-label="Language selector"
            >
              {LOCALE_OPTIONS.map((opt) => {
                const active = locale === opt.id
                return (
                  <button
                    key={opt.id}
                    id={`locale-btn-${opt.id.toLowerCase()}`}
                    type="button"
                    aria-label={opt.native}
                    onClick={() => onChangeLocale(opt.id)}
                    className={`rounded-full px-2 py-1 text-[10.5px] font-semibold transition-colors sm:px-2.5 sm:text-[11px] ${
                      active
                        ? 'bg-[#F7F2E8] text-[#08070B]'
                        : 'text-[#B8B0A4] hover:text-[#F7F2E8]'
                    }`}
                  >
                    <span className="sm:hidden">{opt.compact}</span>
                    <span className="hidden sm:inline">{opt.short}</span>
                  </button>
                )
              })}
            </div>

            <button
              id="header-zodiac-btn"
              type="button"
              onClick={() => setShowSignModal(true)}
              aria-label={`${resolvedUserSign.name} — ${copy.home.changeSignTitle}`}
              className="flex items-center gap-1 rounded-full border border-[#F7F2E8]/12 bg-[#121016] px-2.5 py-1 text-xs font-medium text-[#F7F2E8] transition-colors hover:border-[#E2BE74]/45"
            >
              <ZodiacIcon signId={resolvedUserSign.id} fallbackSymbol={resolvedUserSign.symbol} className="h-5 w-5" />
              <span className="hidden max-w-[76px] truncate min-[370px]:inline">
                {resolvedUserSign.name}
              </span>
              <ChevronDown className="h-3 w-3 text-[#7C756C]" />
            </button>
          </div>
        </div>
      </header>

      {/* Quick Zodiac Sign Switcher Modal */}
      <AnimatePresence>
        {showSignModal && (
          <div
            id="quick-zodiac-modal"
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={copy.home.changeSignTitle}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSignModal(false)}
              className="absolute inset-0 bg-black/78 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={SPRING.sheet}
              className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-t-[28px] border-x border-t border-[#F7F2E8]/12 bg-[#121016] px-5 pt-4 pb-6 shadow-[0_-18px_60px_rgba(0,0,0,0.9)] sm:rounded-[28px] sm:border"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-[var(--font-display)] text-base font-bold text-[#F7F2E8]">
                    {copy.home.changeSignTitle}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#B8B0A4]">
                    {copy.home.changeSignSub}
                  </p>
                </div>
                <button
                  id="close-quick-zodiac-modal"
                  type="button"
                  onClick={() => setShowSignModal(false)}
                  aria-label="Close sign switcher"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F7F2E8]/[0.07] text-[#B8B0A4] transition-colors hover:text-[#F7F2E8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {ZODIAC_SIGNS.map((rawSign) => {
                  const sign = resolveZodiac(rawSign, locale)
                  const active = rawSign.id === userSign.id
                  return (
                    <button
                      key={rawSign.id}
                      id={`quick-sign-${rawSign.id}`}
                      type="button"
                      onClick={() => {
                        onChangeUserSign(rawSign.id)
                        setShowSignModal(false)
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-colors ${
                        active
                          ? 'border-[#E2BE74] bg-[#E2BE74]/14 text-[#F7F2E8]'
                          : 'border-[#F7F2E8]/[0.08] bg-[#08070B]/70 text-[#B8B0A4] hover:border-[#F7F2E8]/22 hover:text-[#F7F2E8]'
                      }`}
                    >
                      <ZodiacIcon signId={rawSign.id} fallbackSymbol={rawSign.symbol} className="h-9 w-9" />
                      <span className="mt-1 text-[11px] font-semibold">
                        {sign.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-[9px] text-[#7C756C]">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: ELEMENT_DOT[rawSign.element] }}
                        />
                        {copy.elements[rawSign.element]}
                      </span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
