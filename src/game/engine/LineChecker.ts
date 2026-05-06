import type { Board } from '../types/Board'
import { BOARD_SIZE } from '../constants/board'

/**
 * Scans the board and returns indices of all fully-filled rows and columns.
 */
export function findCompleteLines(board: Board): { rows: number[]; cols: number[] } {
  const rows: number[] = []
  const cols: number[] = []

  for (let r = 0; r < BOARD_SIZE; r++) {
    if (board[r].every(cell => cell.filled)) {
      rows.push(r)
    }
  }

  for (let c = 0; c < BOARD_SIZE; c++) {
    let colComplete = true
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (!board[r][c].filled) {
        colComplete = false
        break
      }
    }
    if (colComplete) {
      cols.push(c)
    }
  }

  return { rows, cols }
}

/**
 * Returns a new board with all cells in specified rows and columns cleared.
 * Does NOT mutate the input board.
 */
export function clearLines(board: Board, rows: number[], cols: number[]): Board {
  const rowSet = new Set(rows)
  const colSet = new Set(cols)

  return board.map((row, r) =>
    row.map((cell, c) => {
      if (rowSet.has(r) || colSet.has(c)) {
        return { filled: false }
      }
      return { ...cell }
    })
  )
}
