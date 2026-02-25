import { useState, useEffect, useCallback, useRef } from 'react'
import MainMenu    from './components/screens/MainMenu.jsx'
import WorldMap    from './components/map/WorldMap.jsx'
import GameScreen  from './components/GameScreen.jsx'
import VictoryScreen from './components/screens/VictoryScreen.jsx'
import PauseMenu   from './components/ui/PauseMenu.jsx'
import TeacherPanel from './components/admin/TeacherPanel.jsx'
import HiddenAreaManager from './components/environment/HiddenAreaManager.jsx'
import { loadCheckpoint, saveCheckpoint, clearCheckpoint } from './hooks/useCheckpoint.js'
import { LOCATION_COUNT, HIDDEN_LOCATIONS, LOCATIONS } from './data/locations_enhanced.js'

const TEACHER_DATA_KEY = 'wordforest_teacher_data'
const HIDDEN_DATA_KEY  = 'wordforest_hidden_data'

function loadTeacherSettings() {
  try { return JSON.parse(localStorage.getItem(TEACHER_DATA_KEY))?.globalSettings || null } catch { return null }
}
function loadHiddenData() {
  try { return JSON.parse(localStorage.getItem(HIDDEN_DATA_KEY)) || {} } catch { return {} }
}
function saveHiddenData(d) {
  try { localStorage.setItem(HIDDEN_DATA_KEY, JSON.stringify(d)) } catch {}
}

// ─── Quit handler: closes the browser tab (works in Electron/PWA; shows confirm in browser) ──
function doQuit() {
  // Try window.close (works if opened via JS or Electron)
  window.close()
  // Fallback: show a browser-native confirm then reload to menu
  // (window.close() silently fails in most browsers for security)
}

export default function App() {
  // ── Screen flow: menu | map | game | victory ──────────────────────────────
  const [screen,        setScreen]        = useState('menu')

  // ── Game progress ─────────────────────────────────────────────────────────
  const [selectedLoc,   setSelectedLoc]   = useState(0)
  const [unlockedCount, setUnlockedCount] = useState(1)
  const [completedCount,setCompletedCount]= useState(0)
  const [inventory,     setInventory]     = useState([])
  const [score,         setScore]         = useState(0)

  // ── Lives system ─────────────────────────────────────────────────────────
  const teacherSettings = loadTeacherSettings()
  const MAX_LIVES       = teacherSettings?.livesCount ?? 5
  const [lives,         setLives]         = useState(MAX_LIVES)
  const [totalWrong,    setTotalWrong]    = useState(0)

  // ── Power-ups ─────────────────────────────────────────────────────────────
  const [hintCharges,   setHintCharges]   = useState(teacherSettings?.hintCharges ?? 3)
  const [skipCharges,   setSkipCharges]   = useState(0)
  const [streakShields, setStreakShields] = useState(0)
  const [revealCharges, setRevealCharges] = useState(0)

  // ── Combo streak ─────────────────────────────────────────────────────────
  const [combo,         setCombo]         = useState(0)
  const [bestCombo,     setBestCombo]     = useState(0)
  const [showCombo,     setShowCombo]     = useState(false)
  const comboTimerRef = useRef(null)

  // ── Pause state ──────────────────────────────────────────────────────────
  const [paused,        setPaused]        = useState(false)

  // ── Hidden areas ─────────────────────────────────────────────────────────
  const [hiddenData,    setHiddenData]    = useState(loadHiddenData)
  const [discoveredAreas, setDiscoveredAreas] = useState(() => {
    const d = loadHiddenData()
    return new Set(Object.keys(d).filter(k => d[k]?.discovered))
  })
  const [flashArea,     setFlashArea]     = useState(null)
  const [enteredArea,   setEnteredArea]   = useState(null)
  const [chestsOpened,  setChestsOpened]  = useState(0)

  // ─── Check if a saved checkpoint exists ───────────────────────────────────
  const hasCheckpoint = !!loadCheckpoint()

  // ─── Load checkpoint into state ───────────────────────────────────────────
  const applyCheckpoint = useCallback((chk) => {
    if (!chk) return
    setUnlockedCount(Math.max(chk.unlockedCount ?? 1, 1))
    setCompletedCount(chk.completedCount ?? 0)
    setInventory(chk.inventory ?? [])
    setScore(chk.score ?? 0)
    setLives(chk.lives ?? MAX_LIVES)
    setTotalWrong(chk.totalWrong ?? 0)
    setHintCharges(chk.hintCharges ?? (teacherSettings?.hintCharges ?? 3))
    setSkipCharges(chk.skipCharges ?? 0)
    setStreakShields(chk.streakShields ?? 0)
    setRevealCharges(chk.revealCharges ?? 0)
    setCombo(chk.combo ?? 0)
    setBestCombo(chk.bestCombo ?? 0)
  }, [MAX_LIVES, teacherSettings])

  // ─── Persist current state as checkpoint ──────────────────────────────────
  const persist = useCallback((overrides = {}) => {
    saveCheckpoint({
      unlockedCount, completedCount, inventory, score,
      lives, totalWrong, hintCharges, skipCharges,
      streakShields, revealCharges, combo, bestCombo,
      ...overrides,
    })
  }, [unlockedCount, completedCount, inventory, score, lives, totalWrong, hintCharges, skipCharges, streakShields, revealCharges, combo, bestCombo])

  // ─── Global keyboard: ESC → pause (only during game) ─────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape' && screen === 'game') {
        setPaused(p => !p)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [screen])

  // ─── Hidden area unlock checker ───────────────────────────────────────────
  const checkHiddenAreaUnlocks = useCallback((ctx) => {
    HIDDEN_LOCATIONS.forEach(area => {
      if (discoveredAreas.has(area.id)) return
      const c = area.unlockCondition
      let unlock = false
      if (c.type === 'streak'   && ctx.combo >= c.value && (c.atLocation === undefined || ctx.completedLoc === c.atLocation)) unlock = true
      if (c.type === 'complete' && ctx.completedLoc === c.atLocation) unlock = true
      if (c.type === 'chest'    && ctx.chestsOpened >= c.value) unlock = true
      if (unlock) {
        setDiscoveredAreas(prev => new Set([...prev, area.id]))
        const nh = { ...hiddenData, [area.id]: { discovered: true, completed: false } }
        setHiddenData(nh); saveHiddenData(nh)
        setFlashArea(area)
      }
    })
  }, [discoveredAreas, hiddenData])

  // ─── Correct answer ───────────────────────────────────────────────────────
  const handleCorrectAnswer = useCallback((word) => {
    const nc = combo + 1
    setCombo(nc)
    setBestCombo(p => Math.max(p, nc))
    setShowCombo(true)
    clearTimeout(comboTimerRef.current)
    comboTimerRef.current = setTimeout(() => setShowCombo(false), 2500)
    const bonus = nc >= 3 ? (teacherSettings?.comboStreakBonus ?? 20) * Math.floor(nc / 2) : 0
    setScore(s => s + 100 + bonus)
    setInventory(p => [...p, word])
    checkHiddenAreaUnlocks({ combo: nc, completedLoc: null, chestsOpened })
  }, [combo, chestsOpened, checkHiddenAreaUnlocks, teacherSettings])

  // ─── Wrong answer ─────────────────────────────────────────────────────────
  const handleWrongAnswer = useCallback(() => {
    if (streakShields > 0) { setStreakShields(s => s - 1) }
    else { setCombo(0) }
    setTotalWrong(w => w + 1)
    const nl = lives - 1
    setLives(nl)
    if (nl <= 0) {
      setTimeout(() => {
        const chk = loadCheckpoint()
        setLives(MAX_LIVES); setTotalWrong(0); setCombo(0)
        if (chk) { setUnlockedCount(chk.unlockedCount ?? 1); setCompletedCount(chk.completedCount ?? 0); setScore(Math.max(0, (chk.score ?? 0) - 50)) }
        setScreen('map')
      }, 3000)
    }
  }, [lives, streakShields, MAX_LIVES])

  // ─── Chest opened ─────────────────────────────────────────────────────────
  const handleChestOpened = useCallback((id, reward) => {
    const nc = chestsOpened + 1
    setChestsOpened(nc)
    switch (reward) {
      case 'hint':        setHintCharges(h => h + 1); break
      case 'heart':       setLives(l => Math.min(l + 1, MAX_LIVES + 1)); break
      case 'reveal':      setRevealCharges(r => r + 1); break
      case 'skip':        setSkipCharges(s => s + 1); break
      case 'streak_save': setStreakShields(s => s + 1); break
      case 'score_boost': setScore(s => s + 50); break
    }
    checkHiddenAreaUnlocks({ combo, completedLoc: null, chestsOpened: nc })
  }, [chestsOpened, combo, MAX_LIVES, checkHiddenAreaUnlocks])

  // ─── Dialogue choice ──────────────────────────────────────────────────────
  const handleDialogueChoice = useCallback((choice) => {
    if (choice.outcome === 'unlock_hidden' && choice.hiddenId) {
      const area = HIDDEN_LOCATIONS.find(a => a.id === choice.hiddenId)
      if (area && !discoveredAreas.has(area.id)) {
        setDiscoveredAreas(prev => new Set([...prev, area.id]))
        const nh = { ...hiddenData, [area.id]: { discovered: true, completed: false } }
        setHiddenData(nh); saveHiddenData(nh); setFlashArea(area)
      }
    }
    if (choice.bonus?.type === 'hint')  setHintCharges(h => h + (choice.bonus.value || 1))
    if (choice.bonus?.type === 'score') setScore(s => s + (choice.bonus.value || 30))
  }, [discoveredAreas, hiddenData])

  // ─── Power-up handlers ────────────────────────────────────────────────────
  const handleUseHint   = useCallback(() => setHintCharges(h => Math.max(0, h - 1)), [])
  const handleSkip      = useCallback(() => setSkipCharges(s => Math.max(0, s - 1)), [])
  const handleUseReveal = useCallback(() => setRevealCharges(r => Math.max(0, r - 1)), [])

  // ─── Area cleared ─────────────────────────────────────────────────────────
  const handleAreaCleared = useCallback((newInv, newScore, isVictory) => {
    const nc = Math.max(completedCount, selectedLoc + 1)
    const nu = Math.min(nc + 1, LOCATION_COUNT)
    setCompletedCount(nc); setUnlockedCount(nu)
    setInventory(newInv);  setScore(newScore)
    checkHiddenAreaUnlocks({ combo, completedLoc: selectedLoc, chestsOpened })
    saveCheckpoint({ unlockedCount: nu, completedCount: nc, inventory: newInv, score: newScore, lives, totalWrong, hintCharges, skipCharges, streakShields, revealCharges, combo, bestCombo })
    if (isVictory) setScreen('victory')
    else setScreen('map')
  }, [completedCount, selectedLoc, combo, chestsOpened, lives, totalWrong, hintCharges, skipCharges, streakShields, revealCharges, bestCombo, checkHiddenAreaUnlocks])

  // ─── Pause handlers ───────────────────────────────────────────────────────
  const handlePauseRestartArea = useCallback(() => {
    setPaused(false)
    // Re-key the GameScreen to restart current area
    setSelectedLoc(l => l) // same loc, but we need a re-mount trick:
    // Simplest: add a restartKey that changes
    setRestartKey(k => k + 1)
  }, [])

  const [restartKey, setRestartKey] = useState(0)

  const handlePauseMainMenu = useCallback(() => {
    setPaused(false)
    persist()   // save before leaving
    setScreen('menu')
  }, [persist])

  const handlePauseQuit = useCallback(() => {
    persist()
    doQuit()
    // Fallback if window.close() fails:
    setScreen('menu')
  }, [persist])

  // ─── Menu handlers ────────────────────────────────────────────────────────
  const handleNewGame = useCallback(() => {
    clearCheckpoint()
    setSelectedLoc(0); setUnlockedCount(1); setCompletedCount(0)
    setInventory([]); setScore(0); setLives(MAX_LIVES)
    setTotalWrong(0); setHintCharges(teacherSettings?.hintCharges ?? 3)
    setSkipCharges(0); setStreakShields(0); setRevealCharges(0)
    setCombo(0); setBestCombo(0); setRestartKey(0)
    setScreen('map')
  }, [MAX_LIVES, teacherSettings])

  const handleContinue = useCallback(() => {
    const chk = loadCheckpoint()
    if (chk) applyCheckpoint(chk)
    setScreen('map')
  }, [applyCheckpoint])

  const handleMenuQuit = useCallback(() => {
    doQuit()
  }, [])

  const handleRestart = useCallback(() => {
    clearCheckpoint()
    setScreen('menu')
    setSelectedLoc(0); setUnlockedCount(1); setCompletedCount(0)
    setInventory([]); setScore(0); setLives(MAX_LIVES)
    setTotalWrong(0); setHintCharges(teacherSettings?.hintCharges ?? 3)
    setSkipCharges(0); setStreakShields(0); setRevealCharges(0)
    setCombo(0); setBestCombo(0)
  }, [MAX_LIVES, teacherSettings])

  // ─── Hidden area handlers ─────────────────────────────────────────────────
  const handleEnterHiddenArea  = id => setEnteredArea(HIDDEN_LOCATIONS.find(a => a.id === id) || null)
  const handleCompleteHiddenArea = (id, words) => {
    const nh = { ...hiddenData, [id]: { discovered: true, completed: true } }
    setHiddenData(nh); saveHiddenData(nh); setEnteredArea(null)
    setInventory(p => [...p, ...words.filter(w => !p.includes(w))])
    setScore(s => s + words.length * 75)
    const area = HIDDEN_LOCATIONS.find(a => a.id === id)
    area?.chests?.forEach(c => handleChestOpened(c.id, c.reward))
  }

  // ─── Shared HUD props ─────────────────────────────────────────────────────
  const hudProps = {
    lives, maxLives: MAX_LIVES, losingHeart: false,
    combo, showCombo, streakShieldActive: streakShields > 0,
    onUseHint: handleUseHint,
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* Pause overlay (shown over game screen) */}
      {screen === 'game' && paused && (
        <PauseMenu
          loc={LOCATIONS[selectedLoc]}
          score={score}
          lives={lives}
          maxLives={MAX_LIVES}
          combo={combo}
          wordsRestored={inventory.length}
          onResume={() => setPaused(false)}
          onRestartArea={handlePauseRestartArea}
          onMainMenu={handlePauseMainMenu}
          onQuit={handlePauseQuit}
        />
      )}

      {/* Hidden area flash + screen */}
      <HiddenAreaManager
        discoveredAreas={discoveredAreas}
        enteredArea={enteredArea}
        flashArea={flashArea}
        onEnterArea={handleEnterHiddenArea}
        onCompleteArea={handleCompleteHiddenArea}
        onExitArea={() => setEnteredArea(null)}
        onDismissFlash={() => setFlashArea(null)}
      />

      {/* ── Main Menu ── */}
      {screen === 'menu' && (
        <MainMenu
          hasCheckpoint={hasCheckpoint}
          onNewGame={handleNewGame}
          onContinue={handleContinue}
          onQuit={handleMenuQuit}
        />
      )}

      {/* ── World Map ── */}
      {screen === 'map' && (
        <WorldMap
          unlockedCount={unlockedCount}
          completedCount={completedCount}
          onSelectLocation={(id) => { setSelectedLoc(id); setScreen('game') }}
          discoveredHiddenAreas={discoveredAreas}
          hiddenAreaData={hiddenData}
          onEnterHiddenArea={handleEnterHiddenArea}
        />
      )}

      {/* ── Game Screen ── */}
      {screen === 'game' && (
        <>
          {/* Pause button (top center, always visible during game) */}
          <button
            onClick={() => setPaused(true)}
            style={{
              position: 'fixed', top: '1rem', left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 40,
              fontFamily: "'Cinzel', serif", fontSize: '0.6rem', letterSpacing: '0.14em',
              color: '#789878', background: 'rgba(4,12,6,0.82)',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '0.35rem 0.9rem', borderRadius: 20,
              cursor: 'pointer', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', gap: '0.4rem',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#4dff91'; e.currentTarget.style.borderColor = '#4dff9140' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#789878'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
          >
            <span style={{ fontSize: '0.75rem' }}>⏸</span> MENU
          </button>

          <GameScreen
            key={`${selectedLoc}-${completedCount}-${restartKey}`}
            locIdx={selectedLoc}
            inventory={inventory}
            score={score}
            onAreaCleared={handleAreaCleared}
            onCorrectAnswer={handleCorrectAnswer}
            onWrongAnswer={handleWrongAnswer}
            onChestOpened={handleChestOpened}
            onDialogueChoice={handleDialogueChoice}
            hudProps={hudProps}
            hintCharges={hintCharges}
            skipCharges={skipCharges}
            revealCharges={revealCharges}
            onUseReveal={handleUseReveal}
          />
        </>
      )}

      {/* ── Victory Screen ── */}
      {screen === 'victory' && (
        <VictoryScreen
          inventory={inventory}
          score={score}
          bestCombo={bestCombo}
          hiddenAreasFound={discoveredAreas.size}
          onRestart={handleRestart}
          onMainMenu={() => setScreen('menu')}
        />
      )}
    </>
  )
}