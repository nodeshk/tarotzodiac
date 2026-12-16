import { AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { BottomNav, type NavTab } from './components/BottomNav'
import { DailyDrawView } from './components/DailyDrawView'
import { HomeView } from './components/HomeView'
import { SavedReadingsView } from './components/SavedReadingsView'
import { StoryReader } from './components/StoryReader'
import { TarotRitualStage } from './components/TarotRitualStage'
import { WikiView } from './components/WikiView'
import { ZodiacBottomSheet } from './components/ZodiacBottomSheet'
import {
  ZODIAC_SIGNS,
  getCharacterById,
  getZodiacById,
  resolveScenario,
} from './data'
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
import { recordAnonymousEvent } from './utils/telemetry'

interface ActiveRitualState {
  scenario: Scenario
  userSignId: string
  partnerSignId: string | null
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('discover')
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All')
  const [locale, setLocale] = useState<Locale>(() => loadLocale())
  const [userSignId, setUserSignId] = useState<string>(() => loadLastUserSign())
  const [savedReadings, setSavedReadings] = useState<ReadingSession[]>(() =>
    loadSavedReadings(),
  )

  const [sheetScenario, setSheetScenario] = useState<Scenario | null>(null)
  const [activeRitual, setActiveRitual] = useState<ActiveRitualState | null>(null)
  const [activeStorySession, setActiveStorySession] =
    useState<ReadingSession | null>(null)

  const userSign = getZodiacById(userSignId) ?? ZODIAC_SIGNS[7]

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const handleChangeLocale = (nextLocale: Locale) => {
    setLocale(nextLocale)
    saveLocale(nextLocale)
  }

  const handleChangeUserSign = (signId: string) => {
    setUserSignId(signId)
    saveLastUserSign(signId)
  }

  const handleSelectScenario = (scenario: Scenario) => {
    recordAnonymousEvent('scenario_click', scenario.id, locale)
    setSheetScenario(scenario)
  }

  const handleConfirmZodiac = (
    chosenUserSign: string,
    partnerSign: string | null,
  ) => {
    if (!sheetScenario) return
    handleChangeUserSign(chosenUserSign)
    recordAnonymousEvent('ritual_start', sheetScenario.id, locale)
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

    recordAnonymousEvent('reading_complete', scenario.id, locale)
    const updatedArchive = saveReadingSession(session)
    setSavedReadings(updatedArchive)
    setActiveRitual(null)
    setActiveStorySession(session)
  }

  const handleDeleteSaved = (id: string) => {
    setSavedReadings(deleteReadingSession(id))
  }

  return (
    <div className="velvet-atmosphere relative min-h-[100dvh] w-full bg-[#08070B] text-[#F7F2E8]">
      {/* Subtle full-bleed film grain atmosphere */}
      <div className="velvet-noise pointer-events-none fixed inset-0 z-0" />

      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedReadings.length}
        userSign={userSign}
        locale={locale}
        onChangeLocale={handleChangeLocale}
        onChangeUserSign={handleChangeUserSign}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1160px]">
        {activeTab === 'discover' && (
          <HomeView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectScenario={handleSelectScenario}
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
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedReadings.length}
        locale={locale}
      />

      <ZodiacBottomSheet
        scenario={sheetScenario}
        initialUserSignId={userSignId}
        locale={locale}
        onClose={() => setSheetScenario(null)}
        onConfirm={handleConfirmZodiac}
      />

      <AnimatePresence>
        {activeRitual && (
          <TarotRitualStage
            scenario={activeRitual.scenario}
            userSign={getZodiacById(activeRitual.userSignId) ?? ZODIAC_SIGNS[7]}
            partnerSign={getZodiacById(activeRitual.partnerSignId) ?? null}
            locale={locale}
            onCancel={() => setActiveRitual(null)}
            onComplete={handleCompleteRitual}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStorySession && (
          <StoryReader
            session={activeStorySession}
            locale={locale}
            onClose={() => setActiveStorySession(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
