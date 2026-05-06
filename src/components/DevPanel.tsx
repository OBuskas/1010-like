// DevPanel — temporary dev panel for state mutation and Zustand->PixiJS flow testing.
// Will be removed in Phase 3+.

import { useGameStore } from '../store/gameStore'
import { useScoreStore } from '../store/scoreStore'
import { getPieceById } from '../game/constants/pieces'

export function DevPanel() {
  const phase = useGameStore((s) => s.phase)
  const difficulty = useGameStore((s) => s.difficulty)
  const placedCount = useGameStore((s) => s.placedCount)
  const board = useGameStore((s) => s.board)
  const score = useScoreStore((s) => s.score)
  const highScore = useScoreStore((s) => s.highScore)

  const cell00Filled = board[0][0].filled

  function handleToggleCell() {
    const sq1Def = getPieceById('SQ_1')
    if (!sq1Def) return

    if (!cell00Filled) {
      const piece = { def: sq1Def, id: crypto.randomUUID(), placed: false }
      useGameStore.getState().placePiece(piece, { row: 0, col: 0 })
    } else {
      useGameStore.getState().resetGame()
    }
  }

  function handleAddPoints() {
    useScoreStore.getState().addPoints(100)
  }

  function handleSpawnBatch() {
    useGameStore.getState().spawnNextBatch()
  }

  function handleReset() {
    useGameStore.getState().resetGame()
  }

  function handleCheckGameOver() {
    const isOver = useGameStore.getState().checkGameOver()
    alert(isOver ? 'Game Over!' : 'Game still going')
  }

  function handleFillRow() {
    useGameStore.setState((state) => {
      const newBoard = state.board.map((r, rowIdx) =>
        rowIdx === 0
          ? r.map(() => ({ filled: true, color: '#FFD600' }))
          : r
      )
      return { board: newBoard }
    })
  }

  function handleFillDiagonal() {
    const COLORS = ['#FFD600', '#7B2FBE', '#00E5FF']
    useGameStore.setState((state) => {
      const newBoard = state.board.map((r, rowIdx) =>
        r.map((cell, colIdx) =>
          rowIdx === colIdx
            ? { filled: true, color: COLORS[rowIdx % COLORS.length] }
            : cell
        )
      )
      return { board: newBoard }
    })
  }

  const panelStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: 16,
    right: 16,
    background: 'rgba(13, 13, 26, 0.85)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 8,
    padding: '12px 16px',
    color: '#ffffff',
    fontFamily: 'IBM Plex Mono, monospace',
    fontSize: 12,
    lineHeight: 1.6,
    zIndex: 1000,
    minWidth: 200,
  }

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  }

  const btnStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.25)',
    borderRadius: 4,
    color: '#ffffff',
    fontFamily: 'IBM Plex Mono, monospace',
    fontSize: 11,
    cursor: 'pointer',
    padding: '3px 8px',
    marginBottom: 4,
    width: '100%',
    textAlign: 'left',
  }

  return (
    <div style={panelStyle}>
      <div style={{ fontWeight: 'bold', marginBottom: 8, color: '#00E5FF' }}>DEV PANEL</div>
      <div style={rowStyle}>
        <span>Phase:</span> <span>{phase}</span>
      </div>
      <div style={rowStyle}>
        <span>Score:</span> <span>{score}</span>
      </div>
      <div style={rowStyle}>
        <span>High Score:</span> <span>{highScore}</span>
      </div>
      <div style={rowStyle}>
        <span>Difficulty:</span> <span>{difficulty}</span>
      </div>
      <div style={rowStyle}>
        <span>Placed:</span> <span>{placedCount}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <button style={btnStyle} onClick={handleToggleCell}>
          Toggle Cell (0,0) {cell00Filled ? '[filled]' : '[empty]'}
        </button>
        <button style={btnStyle} onClick={handleFillRow}>
          Fill Row (row 0, yellow)
        </button>
        <button style={btnStyle} onClick={handleFillDiagonal}>
          Fill Diagonal (3 colors)
        </button>
        <button style={btnStyle} onClick={handleAddPoints}>
          Add 100 Points
        </button>
        <button style={btnStyle} onClick={handleSpawnBatch}>
          Spawn New Batch
        </button>
        <button style={btnStyle} onClick={handleReset}>
          Reset Game
        </button>
        <button style={btnStyle} onClick={handleCheckGameOver}>
          Check Game Over
        </button>
      </div>
    </div>
  )
}

export default DevPanel
