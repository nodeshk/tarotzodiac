import { AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { BottomNav, type NavTab } from './components/BottomNav'
import { DailyDrawView } from './components/DailyDrawView'
import { HomeView } from './components/HomeView'
import { SavedReadingsView } from './components/SavedReadingsView'
import { StoryReader } from './components/StoryReader'
import { TarotRitualStage } from './components/TarotRitualStage'
import { ZodiacBottomSheet } from './components/ZodiacBottomSheet'
import { ZODIAC_SIGNS, getCharacterById, getZodiacById } from './data'
import type {
  CategoryFilter,
  DrawnCard,
  ReadingSession,
  Scenario,
} from './types'
import { buildStorySlides } from './utils/readingEngine'
import {
  deleteReadingSession,
  loadLastUserSign,
  loadSavedReadings,
  saveLastUserSign,
  saveReadingSession,
} from './utils/storage'

interface ActiveRitualState {
  scenario: Scenario
  userSignId: string
  partnerSignId: string | null
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('discover')
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All')
  const [userSignId, setUserSignId] = useState<string>(() => loadLastUserSign())
  const [savedReadings, setSavedReadings] = useState<ReadingSession[]>(() =>
    loadSavedReadings(),
  )

  // Funnel state: Bottom Sheet -> Tarot Shuffle & Fan Draw -> Visual Novel Story Reader
  const [sheetScenario, setSheetScenario] = useState<Scenario | null>(null)
  const [activeRitual, setActiveRitual] = useState<ActiveRitualState | null>(null)
  const [activeStorySession, setActiveStorySession] =
    useState<ReadingSession | null>(null)

  const userSign = getZodiacById(userSignId) ?? ZODIAC_SIGNS[7]

  const handleChangeUserSign = (signId: string) => {
    setUserSignId(signId)
    saveLastUserSign(signId)
  }

  const handleConfirmZodiac = (chosenUserSign: string, partnerSign: string | null) => {
    if (!sheetScenario) return
    handleChangeUserSign(chosenUserSign)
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
    )

    const session: ReadingSession = {
      id: `reading-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      category: scenario.category,
      characterId: scenario.character_id,
      userSignId: uId,
      partnerSignId: pId,
      drawnCards,
      verdictTitle,
      verdictSummary,
    }

    const updatedArchive = saveReadingSession(session)
    setSavedReadings(updatedArchive)
    setActiveRitual(null)
    setActiveStorySession(session)
  }

  const handleDeleteSaved = (id: string) => {
    setSavedReadings(deleteReadingSession(id))
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#09090B] text-[#F4F4F6]">
      {/* Mobile-First Obsidian App Shell */}
      <main className="obsidian-grain relative mx-auto min-h-[100dvh] w-full max-w-[440px] border-x border-white/[0.05] bg-[#09090B] shadow-[0_0_80px_rgba(0,0,0,0.95)]">
        {activeTab === 'discover' && (
          <HomeView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectScenario={(scenario) => setSheetScenario(scenario)}
            userSign={userSign}
          />
        )}

        {activeTab === 'daily' && (
          <DailyDrawView
            userSign={userSign}
            onChangeUserSign={handleChangeUserSign}
          />
        )}

        {activeTab === 'saved' && (
          <SavedReadingsView
            readings={savedReadings}
            onOpenReading={(session) => setActiveStorySession(session)}
            onDeleteReading={handleDeleteSaved}
            onGoDiscover={() => setActiveTab('discover')}
          />
        )}

        {/* Floating Bottom Navigation Bar */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          savedCount={savedReadings.length}
        />
      </main>

      {/* Funnel Step 1: Zodiac Sign Bottom Sheet */}
      <ZodiacBottomSheet
        scenario={sheetScenario}
        initialUserSignId={userSignId}
        onClose={() => setSheetScenario(null)}
        onConfirm={handleConfirmZodiac}
      />

      {/* Funnel Step 2: Animated Tarot Shuffle & 3-Card Fan Draw */}
      <AnimatePresence>
        {activeRitual && (
          <TarotRitualStage
            scenario={activeRitual.scenario}
            userSign={getZodiacById(activeRitual.userSignId) ?? ZODIAC_SIGNS[7]}
            partnerSign={getZodiacById(activeRitual.partnerSignId) ?? null}
            onCancel={() => setActiveRitual(null)}
            onComplete={handleCompleteRitual}
          />
        )}
      </AnimatePresence>

      {/* Funnel Step 3 & 4: Full-Screen Visual Novel Story Reader */}
      <AnimatePresence>
        {activeStorySession && (
          <StoryReader
            session={activeStorySession}
            onClose={() => setActiveStorySession(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
