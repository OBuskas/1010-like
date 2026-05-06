import { useEffect } from 'react'
import { GameCanvas } from './components/GameCanvas'
import { HUD } from './components/HUD'
import { GameOverlay } from './components/GameOverlay'
import { DevPanel } from './components/DevPanel'
import { useScoreStore } from './store/scoreStore'

function App() {
  useEffect(() => {
    useScoreStore.getState().loadHighScore()

    // Auto-save high score to localStorage when it changes
    const unsub = useScoreStore.subscribe(
      (state) => state.highScore,
      () => useScoreStore.getState().saveHighScore()
    )
    return () => unsub()
  }, [])

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#0D0D1A',
      }}
    >
      <div
        style={{
          maxWidth: 640,
          maxHeight: 800,
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <HUD />
        <GameCanvas />
        <GameOverlay />
      </div>
    </div>
  )
}

export default App
