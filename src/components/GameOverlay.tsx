import { useGameStore } from '../store/gameStore'
import { useScoreStore } from '../store/scoreStore'

export function GameOverlay() {
  const phase = useGameStore((s) => s.phase)
  const score = useScoreStore((s) => s.score)

  if (phase !== 'gameover') return null

  function handleRestart() {
    useGameStore.getState().resetGame()
  }

  const overlayStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    zIndex: 10,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    fontFamily: "'Orbitron', sans-serif",
    color: '#FFFFFF',
  }

  const titleStyle: React.CSSProperties = {
    fontSize: 36,
    fontWeight: 900,
    letterSpacing: 3,
    textTransform: 'uppercase' as const,
  }

  const scoreLabelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 400,
    opacity: 0.6,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  }

  const scoreValueStyle: React.CSSProperties = {
    fontSize: 48,
    fontWeight: 700,
    lineHeight: 1,
  }

  const restartBtnStyle: React.CSSProperties = {
    background: '#7B2FBE',
    border: 'none',
    borderRadius: 6,
    color: '#FFFFFF',
    fontFamily: "'Orbitron', sans-serif",
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    padding: '12px 32px',
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
    marginTop: 8,
  }

  return (
    <div style={overlayStyle}>
      <span style={titleStyle}>Game Over</span>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <span style={scoreLabelStyle}>Final Score</span>
        <span style={scoreValueStyle}>{score}</span>
      </div>
      <button style={restartBtnStyle} onClick={handleRestart}>
        Restart
      </button>
    </div>
  )
}
