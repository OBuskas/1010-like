import type { Board } from './Board'
import type { PieceInstance, DifficultyLevel } from './Piece'

export type GamePhase = 'idle' | 'playing' | 'animating' | 'gameover'

export interface GameState {
  phase: GamePhase
  board: Board
  currentPieces: [PieceInstance, PieceInstance, PieceInstance]
  placedCount: number
  score: number
  highScore: number
  difficulty: DifficultyLevel
}
