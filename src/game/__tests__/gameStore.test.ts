import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../../store/gameStore'
import { useScoreStore } from '../../store/scoreStore'
import { getPieceById } from '../constants/pieces'
import type { PieceInstance } from '../types/Piece'

// Simple localStorage mock for node environment
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

function resetStores() {
  useScoreStore.setState({ score: 0, highScore: 0 })
  useGameStore.getState().resetGame()
}

describe('gameStore', () => {
  beforeEach(() => {
    resetStores()
    localStorageMock.clear()
  })

  describe('placePiece', () => {
    it('places SQ_1 at (0,0) and marks cell filled', () => {
      const sq1Def = getPieceById('SQ_1')!
      const piece: PieceInstance = { def: sq1Def, id: 'test-id-1', placed: false }

      // Inject a known piece into currentPieces slot 0
      const state = useGameStore.getState()
      const pieces = state.currentPieces
      const updatedPieces: [PieceInstance, PieceInstance, PieceInstance] = [
        piece,
        pieces[1],
        pieces[2],
      ]
      useGameStore.setState({ currentPieces: updatedPieces })

      useGameStore.getState().placePiece(piece, { row: 0, col: 0 })

      const board = useGameStore.getState().board
      expect(board[0][0].filled).toBe(true)
      expect(board[0][0].color).toBe(sq1Def.color)
    })

    it('marks the piece as placed in currentPieces', () => {
      const sq1Def = getPieceById('SQ_1')!
      const piece: PieceInstance = { def: sq1Def, id: 'test-mark-placed', placed: false }

      const state = useGameStore.getState()
      const updatedPieces: [PieceInstance, PieceInstance, PieceInstance] = [
        piece,
        state.currentPieces[1],
        state.currentPieces[2],
      ]
      useGameStore.setState({ currentPieces: updatedPieces, placedCount: 0 })

      useGameStore.getState().placePiece(piece, { row: 5, col: 5 })

      const current = useGameStore.getState().currentPieces
      const found = current.find(p => p.id === 'test-mark-placed')
      expect(found?.placed).toBe(true)
    })

    it('rejects placement at occupied cell — board and state unchanged', () => {
      const sq1Def = getPieceById('SQ_1')!
      const piece1: PieceInstance = { def: sq1Def, id: 'piece-a', placed: false }
      const piece2: PieceInstance = { def: sq1Def, id: 'piece-b', placed: false }

      // Place piece1 at (0,0)
      const state = useGameStore.getState()
      useGameStore.setState({
        currentPieces: [piece1, state.currentPieces[1], state.currentPieces[2]],
        placedCount: 0,
      })
      useGameStore.getState().placePiece(piece1, { row: 0, col: 0 })

      // Now try placing piece2 at the same spot
      const stateBefore = useGameStore.getState()
      useGameStore.setState({
        currentPieces: [piece2, stateBefore.currentPieces[1], stateBefore.currentPieces[2]],
      })
      useGameStore.getState().placePiece(piece2, { row: 0, col: 0 })

      // piece2 should remain unplaced
      const stateAfter = useGameStore.getState()
      const p2 = stateAfter.currentPieces.find(p => p.id === 'piece-b')
      expect(p2?.placed).toBe(false)
    })

    it('rejects placement of already-placed piece', () => {
      const sq1Def = getPieceById('SQ_1')!
      const piece: PieceInstance = { def: sq1Def, id: 'already-placed', placed: true }

      const state = useGameStore.getState()
      useGameStore.setState({
        currentPieces: [piece, state.currentPieces[1], state.currentPieces[2]],
      })

      const boardBefore = useGameStore.getState().board
      useGameStore.getState().placePiece(piece, { row: 3, col: 3 })
      const boardAfter = useGameStore.getState().board

      // Board reference unchanged (no placement happened)
      expect(boardAfter).toBe(boardBefore)
    })
  })

  describe('checkGameOver', () => {
    it('returns false on empty board (any SQ_1 fits)', () => {
      const result = useGameStore.getState().checkGameOver()
      expect(result).toBe(false)
    })

    it('returns true when no unplaced piece fits anywhere', () => {
      // Fill the entire board
      const filledBoard = Array.from({ length: 10 }, () =>
        Array.from({ length: 10 }, () => ({ filled: true, color: '#FF0000' }))
      ) as ReturnType<typeof useGameStore.getState>['board']

      // All pieces unplaced but board completely full
      useGameStore.setState({ board: filledBoard })
      const result = useGameStore.getState().checkGameOver()
      expect(result).toBe(true)
    })
  })

  describe('resetGame', () => {
    it('clears the board (all cells unfilled)', () => {
      // Fill a cell
      const state = useGameStore.getState()
      const sq1Def = getPieceById('SQ_1')!
      const piece: PieceInstance = { def: sq1Def, id: 'reset-test', placed: false }
      useGameStore.setState({
        currentPieces: [piece, state.currentPieces[1], state.currentPieces[2]],
        placedCount: 0,
      })
      useGameStore.getState().placePiece(piece, { row: 0, col: 0 })
      expect(useGameStore.getState().board[0][0].filled).toBe(true)

      // Reset
      useGameStore.getState().resetGame()

      const board = useGameStore.getState().board
      for (const row of board) {
        for (const cell of row) {
          expect(cell.filled).toBe(false)
        }
      }
    })

    it('spawns a fresh batch of 3 unplaced pieces', () => {
      useGameStore.getState().resetGame()
      const { currentPieces, placedCount } = useGameStore.getState()
      expect(currentPieces).toHaveLength(3)
      expect(currentPieces.every(p => !p.placed)).toBe(true)
      expect(placedCount).toBe(0)
    })

    it('resets score to 0 via scoreStore', () => {
      useScoreStore.getState().addPoints(100)
      useGameStore.getState().resetGame()
      expect(useScoreStore.getState().score).toBe(0)
    })
  })

  describe('spawnNextBatch', () => {
    it('produces 3 unplaced PieceInstances', () => {
      useGameStore.getState().spawnNextBatch()
      const { currentPieces } = useGameStore.getState()
      expect(currentPieces).toHaveLength(3)
      expect(currentPieces.every(p => !p.placed)).toBe(true)
    })

    it('resets placedCount to 0', () => {
      useGameStore.setState({ placedCount: 3 })
      useGameStore.getState().spawnNextBatch()
      expect(useGameStore.getState().placedCount).toBe(0)
    })

    it('each piece has a unique id', () => {
      useGameStore.getState().spawnNextBatch()
      const ids = useGameStore.getState().currentPieces.map(p => p.id)
      expect(new Set(ids).size).toBe(3)
    })
  })

  describe('addPoints integration', () => {
    it('placing a piece awards points via scoreStore', () => {
      const sq1Def = getPieceById('SQ_1')!
      const piece: PieceInstance = { def: sq1Def, id: 'score-test', placed: false }
      const state = useGameStore.getState()
      useGameStore.setState({
        currentPieces: [piece, state.currentPieces[1], state.currentPieces[2]],
        placedCount: 0,
      })

      useGameStore.getState().placePiece(piece, { row: 0, col: 0 })

      // SQ_1 has size=1, 0 lines cleared → points = 1
      expect(useScoreStore.getState().score).toBeGreaterThan(0)
    })
  })
})
