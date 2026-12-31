import { AnimatePresence } from 'framer-motion'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { BottomNav, type NavTab } from './components/BottomNav'
import { HomeView } from './components/HomeView'
import { ZodiacBottomSheet } from './components/ZodiacBottomSheet'

// P0-8: non-home views are code-split; Home (LCP surface) stays eager.
const DailyDrawView = lazy(() =>
  import('./components/DailyDrawView').then((m) => ({
    default: m.DailyDrawView,
  })),
)
const SavedReadingsView = lazy(() =>
  import('./components/SavedReadingsView').then((m) => ({
    default: m.SavedReadingsView,
  })),
)
const StoryReader = lazy(() =>
  import('./components/StoryReader').then((m) => ({
    default: m.StoryReader,
  })),
)
const TarotRitualStage = lazy(() =>
  import('./components/TarotRitualStage').then((m) => ({
    default: m.TarotRitualStage,
  })),
)
const WikiView = lazy(() =>
  import('./components/WikiView').then((m) => ({ default: m.WikiView })),
)
import {
  ZODIAC_SIGNS,
  getCharacterById,
  getScenarioById,
  getZodiacById,
  resolveScenario,
} from './data'
import type { TriggerId } from './data/triggers'
import type {
  CategoryFilter,
  DrawnCard,
  Locale,
  ReadingSession,
  Scenario,
} from './types'
import { buildStorySlides } from './utils/readingEngine'
import {
  deleteReadingSession,
  loadLastUserSign,
  loadLocale,
  loadSavedReadings,
  saveLastUserSign,
  saveLocale,
  saveReadingSession,
} from './utils/storage'
import { track } from './utils/analytics'
import {
  captureAttribution,
  parseDeepLink,
  syncUrlToScenario,
} from './utils/deepLink'
import { LiquidGlassDefs } from './components/anim/LiquidGlass'
import { Starfield } from './components/anim/Starfield'
import { TRANSITION } from './utils/motion'
import { motion } from 'framer-motion'

interface ActiveRitualState {
  scenario: Scenario
  userSignId: string
  partnerSignId: string | null
}

export default function App() {
  // P0-3: parse the landing deep link once (scenario/lang/trigger/UTM).
  const [deepLink] = useState(() =>
    parseDeepLink(
      typeof window !== 'undefined' ? window.location.search : '',
    ),
  )
  const [activeTab, setActiveTab] = useState<NavTab>('discover')
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All')
  const [locale, setLocale] = useState<Locale>(
    () => deepLink.locale ?? loadLocale(),
  )
  const [activeTrigger, setActiveTrigger] = useState<TriggerId | null>(
    deepLink.trigger,
  )
  const [userSignId, setUserSignId] = useState<string>(() => loadLastUserSign())
  const [savedReadings, setSavedReadings] = useState<ReadingSession[]>(() =>
    loadSavedReadings(),
  )

  const [sheetScenario, setSheetScenario] = useState<Scenario | null>(() =>
    deepLink.scenarioId
      ? (getScenarioById(deepLink.scenarioId) ?? null)
      : null,
  )
  const deepLinkTrackedRef = useRef(false)
  const [activeRitual, setActiveRitual] = useState<ActiveRitualState | null>(null)
  const [activeStorySession, setActiveStorySession] =
    useState<ReadingSession | null>(null)

  const userSign = getZodiacById(userSignId) ?? ZODIAC_SIGNS[7]

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  useEffect(() => {
    captureAttribution(deepLink)
    if (deepLink.locale) saveLocale(deepLink.locale)
    if (!deepLinkTrackedRef.current && sheetScenario) {
      deepLinkTrackedRef.current = true
      track('scenario_viewed', {
        language: locale,
        scenario_id: sheetScenario.id,
        character_id: sheetScenario.character_id,
        trigger: deepLink.trigger ?? undefined,
        source: 'deep_link',
      })
    }
    // Landing-only: runs once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChangeLocale = (nextLocale: Locale) => {
    setLocale(nextLocale)
    saveLocale(nextLocale)
    syncUrlToScenario(sheetScenario?.id ?? null, nextLocale, activeTrigger)
  }

  const handleChangeUserSign = (signId: string) => {
    setUserSignId(signId)
    saveLastUserSign(signId)
  }

  const handleSelectScenario = (
    scenario: Scenario,
    source: 'home' | 'trigger_chip' = 'home',
    trigger?: TriggerId,
  ) => {
    if (trigger) setActiveTrigger(trigger)
    track('scenario_viewed', {
      language: locale,
      scenario_id: scenario.id,
      character_id: scenario.character_id,
      trigger: trigger ?? activeTrigger ?? undefined,
      source,
    })
    syncUrlToScenario(scenario.id, locale, trigger ?? activeTrigger)
    setSheetScenario(scenario)
  }

  const handleSelectTrigger = (trigger: TriggerId, scenario: Scenario) => {
    track('trigger_chip_clicked', {
      language: locale,
      trigger,
      scenario_id: scenario.id,
      character_id: scenario.character_id,
      source: 'trigger_chip',
      experiment_id: 'EXP-001',
    })
    handleSelectScenario(scenario, 'trigger_chip', trigger)
  }

  const handleConfirmZodiac = (
    chosenUserSign: string,
    partnerSign: string | null,
  ) => {
    if (!sheetScenario) return
    handleChangeUserSign(chosenUserSign)
    track('reading_started', {
      language: locale,
      scenario_id: sheetScenario.id,
      character_id: sheetScenario.character_id,
      trigger: activeTrigger ?? undefined,
      user_sign: chosenUserSign,
      partner_sign: partnerSign ?? undefined,
      source: 'zodiac_sheet',
    })
    setActiveRitual({
      scenario: sheetScenario,
      userSignId: chosenUserSign,
      partnerSignId: partnerSign,
    })
    setSheetScenario(null)
  }

  const handleCompleteRitual = (drawnCards: DrawnCard[]) => {
    if (!activeRitual) return

    const { scenario, userSignId: uId, partnerSignId: pId } = activeRitual
    const resolvedUserSign = getZodiacById(uId) ?? ZODIAC_SIGNS[7]
    const resolvedPartnerSign = getZodiacById(pId) ?? null
    const character = getCharacterById(scenario.character_id)

    const { verdictTitle, verdictSummary } = buildStorySlides(
      scenario,
      character,
      resolvedUserSign,
      resolvedPartnerSign,
      drawnCards,
      locale,
    )

    const session: ReadingSession = {
      id: `reading-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      scenarioId: scenario.id,
      scenarioTitle: resolveScenario(scenario, locale).title,
      category: scenario.category,
      characterId: scenario.character_id,
      userSignId: uId,
      partnerSignId: pId,
      drawnCards,
      verdictTitle,
      verdictSummary,
    }

    track('reading_completed', {
      language: locale,
      scenario_id: scenario.id,
      character_id: scenario.character_id,
      trigger: activeTrigger ?? undefined,
      user_sign: uId,
      partner_sign: pId ?? undefined,
    })
    const updatedArchive = saveReadingSession(session)
    track('saved_reading', {
      language: locale,
      scenario_id: scenario.id,
      character_id: scenario.character_id,
      trigger: activeTrigger ?? undefined,
      action: 'saved',
      source: 'auto_save',
    })
    setSavedReadings(updatedArchive)
    setActiveRitual(null)
    setActiveStorySession(session)
  }

  const handleDeleteSaved = (id: string) => {
    const removed = savedReadings.find((r) => r.id === id)
    setSavedReadings(deleteReadingSession(id))
    if (removed) {
      track('saved_reading', {
        language: locale,
        scenario_id: removed.scenarioId,
        character_id: removed.characterId,
        action: 'deleted',
        source: 'saved',
      })
    }
  }

  return (
    <div className="velvet-atmosphere relative min-h-[100dvh] w-full min-w-0 overflow-x-clip bg-[#0A1128] text-[#FFF6E0]">
      {/* Subtle full-bleed film grain atmosphere */}
      <div className="velvet-noise pointer-events-none fixed inset-0 z-0" />
      <Starfield className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-70" />
      <LiquidGlassDefs />

      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedReadings.length}
        userSign={userSign}
        locale={locale}
        onChangeLocale={handleChangeLocale}
        onChangeUserSign={handleChangeUserSign}
      />

      <main className="tz-content-bottom relative z-10 mx-auto w-full min-w-0 max-w-[1160px]">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TRANSITION.entrance}
        >
        <Suspense fallback={null}>
        {activeTab === 'discover' && (
          <HomeView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectScenario={(scenario) => handleSelectScenario(scenario)}
            onSelectTrigger={handleSelectTrigger}
            onGoDaily={() => setActiveTab('daily')}
            userSign={userSign}
            locale={locale}
          />
        )}

        {activeTab === 'daily' && (
          <DailyDrawView
            userSign={userSign}
            locale={locale}
            onChangeUserSign={handleChangeUserSign}
          />
        )}

        {activeTab === 'wiki' && (
          <WikiView locale={locale} userSign={userSign} />
        )}

        {activeTab === 'saved' && (
          <SavedReadingsView
            readings={savedReadings}
            locale={locale}
            onOpenReading={(session) => setActiveStorySession(session)}
            onDeleteReading={handleDeleteSaved}
            onGoDiscover={() => setActiveTab('discover')}
          />
        )}
        </Suspense>
        </motion.div>
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedReadings.length}
        locale={locale}
      />

      <ZodiacBottomSheet
        key={`${sheetScenario?.id ?? 'closed'}-${userSignId}`}
        scenario={sheetScenario}
        initialUserSignId={userSignId}
        locale={locale}
        onClose={() => setSheetScenario(null)}
        onConfirm={handleConfirmZodiac}
      />

      <AnimatePresence>
        {activeRitual && (
          <Suspense fallback={null}>
          <TarotRitualStage
            scenario={activeRitual.scenario}
            userSign={getZodiacById(activeRitual.userSignId) ?? ZODIAC_SIGNS[7]}
            partnerSign={getZodiacById(activeRitual.partnerSignId) ?? null}
            locale={locale}
            onCancel={() => setActiveRitual(null)}
            onComplete={handleCompleteRitual}
          />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStorySession && (
          <Suspense fallback={null}>
          <StoryReader
            session={activeStorySession}
            locale={locale}
            onClose={() => setActiveStorySession(null)}
          />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  )
}
