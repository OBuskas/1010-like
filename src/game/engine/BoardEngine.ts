import type { Board, Position } from '../types/Board'
import type { PieceDef } from '../types/Piece'
import { BOARD_SIZE } from '../constants/board'

/**
 * Creates an empty 10x10 board with all cells unfilled.
 */
export function createBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ filled: false }))
  )
}

/**
 * Returns true if the piece can be placed at the given position on the board.
 * pos is the top-left corner of the piece's bounding box.
 * Checks bounds AND that no covered cell is already filled.
 */
export function canPlace(board: Board, piece: PieceDef, pos: Position): boolean {
  const { shape } = piece
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 1) {
        const boardRow = pos.row + r
        const boardCol = pos.col + c
        if (
          boardRow < 0 ||
          boardRow >= BOARD_SIZE ||
          boardCol < 0 ||
          boardCol >= BOARD_SIZE
        ) {
          return false
        }
        if (board[boardRow][boardCol].filled) {
          return false
        }
      }
    }
  }
  return true
}

/**
 * Returns a new board with the piece placed at the given position.
 * Does NOT mutate the input board. Caller must ensure canPlace is true.
 */
export function placePiece(board: Board, piece: PieceDef, pos: Position, color: string): Board {
  // Deep clone the board
  const newBoard: Board = board.map(row => row.map(cell => ({ ...cell })))

  const { shape } = piece
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 1) {
        newBoard[pos.row + r][pos.col + c] = { filled: true, color }
      }
    }
  }

  return newBoard
}
