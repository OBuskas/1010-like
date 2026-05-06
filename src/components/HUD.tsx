import { useState, useEffect, useRef } from 'react'
import { useScoreStore } from '../store/scoreStore'
import { useGameStore } from '../store/gameStore'

export function HUD() {
  const score = useScoreStore((s) => s.score)
  const highScore = useScoreStore((s) => s.highScore)
  const difficulty = useGameStore((s) => s.difficulty)

  // Score count-up animation
  const [displayScore, setDisplayScore] = useState(0)
  const animRef = useRef<number | null>(null)
  const startRef = useRef({ from: 0, to: 0, startTime: 0 })

  useEffect(() => {
    startRef.current = { from: displayScore, to: score, startTime: performance.now() }
    const duration = 300

    const tick = (now: number) => {
      const { from, to, startTime } = startRef.current
      const t = Math.min((now - startTime) / duration, 1)
      setDisplayScore(Math.round(from + (to - from) * t))
      if (t < 1) animRef.current = requestAnimationFrame(tick)
    }

    if (animRef.current) cancelAnimationFrame(animRef.current)
    animRef.current = requestAnimationFrame(tick)

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score])

  function handleRestart() {
    useGameStore.getState().resetGame()
  }

  const difficultyColors: Record<string, string> = {
    easy: '#4CAF50',
    medium: '#FFD600',
    hard: '#FF6D00',
    extreme: '#FF1744',
  }

  const containerStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontFamily: "'Orbitron', sans-serif",
    color: '#FFFFFF',
    gap: 12,
  }

  const statBlockStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 400,
    opacity: 0.6,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  }

  const valueStyle: React.CSSProperties = {
    fontSize: 22,
    fontWeight: 700,
    lineHeight: 1,
  }

  const highScoreValueStyle: React.CSSProperties = {
    ...valueStyle,
    fontSize: 16,
    opacity: 0.7,
  }

  const diffBadgeStyle: React.CSSProperties = {
    background: '#7B2FBE',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 700,
    fontFamily: "'Orbitron', sans-serif",
    padding: '3px 10px',
    borderRadius: 10,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    border: `1px solid ${difficultyColors[difficulty] ?? '#7B2FBE'}`,
  }

  const restartBtnStyle: React.CSSProperties = {
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.3)',
    borderRadius: 4,
    color: '#FFFFFF',
    fontFamily: "'Orbitron', sans-serif",
    fontSize: 10,
    fontWeight: 400,
    cursor: 'pointer',
    padding: '5px 12px',
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
    transition: 'border-color 0.15s',
  }

  return (
    <div style={containerStyle}>
      <div style={statBlockStyle}>
        <span style={labelStyle}>Score</span>
        <span style={valueStyle}>{displayScore}</span>
      </div>

      <div style={statBlockStyle}>
        <span style={labelStyle}>Best</span>
        <span style={highScoreValueStyle}>{highScore}</span>
      </div>

      <div style={statBlockStyle}>
        <span style={labelStyle}>Tier</span>
        <span style={diffBadgeStyle}>{difficulty}</span>
      </div>

      <button style={restartBtnStyle} onClick={handleRestart}>
        Restart
      </button>
    </div>
  )
}
