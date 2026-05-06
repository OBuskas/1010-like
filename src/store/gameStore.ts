import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {} from '@redux-devtools/extension'

import { createBoard, canPlace, placePiece as enginePlacePiece } from '../game/engine/BoardEngine'
import { findCompleteLines, clearLines as engineClearLines } from '../game/engine/LineChecker'
import { calculateScore } from '../game/engine/ScoreEngine'
import { getDifficulty } from '../game/engine/DifficultyEngine'
import { spawnBatch } from '../game/engine/PieceSpawner'

import type { Board, Position } from '../game/types/Board'
import type { PieceDef, PieceInstance, DifficultyLevel } from '../game/types/Piece'
import type { GamePhase } from '../game/types/Game'
import { BOARD_SIZE } from '../game/constants/board'

import { useScoreStore } from './scoreStore'

// ---------------------------------------------------------------------------
// Store shape
// ---------------------------------------------------------------------------

interface GameState {
  phase: GamePhase
  board: Board
  currentPieces: [PieceInstance, PieceInstance, PieceInstance]
  placedCount: number
  difficulty: DifficultyLevel
  lastClear: { rows: number[], cols: number[] } | null
}

interface GameActions {
  placePiece: (piece: PieceInstance, pos: Position) => void
  clearLines: (rows: number[], cols: number[]) => void
  spawnNextBatch: () => void
  checkGameOver: () => boolean
  resetGame: () => void
  setPhase: (phase: GamePhase) => void
}

export type GameStore = GameState & GameActions

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function wrapBatch(defs: PieceDef[]): [PieceInstance, PieceInstance, PieceInstance] {
  return defs.map(def => ({
    def,
    id: crypto.randomUUID(),
    placed: false,
  })) as [PieceInstance, PieceInstance, PieceInstance]
}

function makeInitialState(): GameState {
  const board = createBoard()
  const defs = spawnBatch('easy')
  return {
    phase: 'playing',
    board,
    currentPieces: wrapBatch(defs),
    placedCount: 0,
    difficulty: 'easy',
    lastClear: null,
  }
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useGameStore = create<GameStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...makeInitialState(),

      placePiece(piece: PieceInstance, pos: Position) {
        const state = get()

        // Guard: must be unplaced and position must be valid
        if (piece.placed) return
        if (!canPlace(state.board, piece.def, pos)) return

        // Place piece on board
        let newBoard = enginePlacePiece(state.board, piece.def, pos, piece.def.color)

        // Detect + clear lines
        const { rows, cols } = findCompleteLines(newBoard)
        const hadClear = rows.length > 0 || cols.length > 0
        if (hadClear) {
          newBoard = engineClearLines(newBoard, rows, cols)
        }

        // Mark piece as placed in currentPieces (immutable)
        const newCurrentPieces = state.currentPieces.map(p =>
          p.id === piece.id ? { ...p, placed: true } : { ...p }
        ) as [PieceInstance, PieceInstance, PieceInstance]

        const newPlacedCount = state.placedCount + 1

        // Calculate score and award points
        const linesCleared = rows.length + cols.length
        const pts = calculateScore(linesCleared, piece.def.size)
        useScoreStore.getState().addPoints(pts)

        // Update state
        set({
          board: newBoard,
          currentPieces: newCurrentPieces,
          placedCount: newPlacedCount,
          lastClear: hadClear ? { rows, cols } : null,
        })

        // Auto-spawn next batch when all 3 pieces placed
        if (newPlacedCount >= 3) {
          get().spawnNextBatch()
        } else if (get().checkGameOver()) {
          // Mid-batch game over: remaining pieces don't fit anywhere
          get().setPhase('gameover')
        }
      },

      clearLines(rows: number[], cols: number[]) {
        set(state => ({
          board: engineClearLines(state.board, rows, cols),
        }))
      },

      spawnNextBatch() {
        const score = useScoreStore.getState().score
        const difficulty = getDifficulty(score)
        const defs = spawnBatch(difficulty)
        set({
          currentPieces: wrapBatch(defs),
          placedCount: 0,
          difficulty,
        })
        // Check game over on fresh batch
        if (get().checkGameOver()) {
          get().setPhase('gameover')
        }
      },

      checkGameOver(): boolean {
        const state = get()
        const unplaced = state.currentPieces.filter(p => !p.placed)

        for (const piece of unplaced) {
          for (let row = 0; row < BOARD_SIZE; row++) {
            for (let col = 0; col < BOARD_SIZE; col++) {
              if (canPlace(state.board, piece.def, { row, col })) {
                return false
              }
            }
          }
        }
        return true
      },

      resetGame() {
        useScoreStore.getState().resetScore()
        set(makeInitialState())
      },

      setPhase(phase: GamePhase) {
        set({ phase })
      },
    })),
    { name: 'gameStore' }
  )
)
