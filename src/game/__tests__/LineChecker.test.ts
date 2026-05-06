import { describe, it, expect } from 'vitest'
import { findCompleteLines, clearLines } from '../engine/LineChecker'
import { createBoard } from '../engine/BoardEngine'
import type { Board } from '../types/Board'

/**
 * Helper: fill an entire row by directly setting cell state (bypasses canPlace).
 */
function fillRow(board: Board, row: number): Board {
  return board.map((r, rIdx) =>
    rIdx === row ? r.map(() => ({ filled: true, color: '#7B2FBE' })) : r.map(cell => ({ ...cell }))
  )
}

/**
 * Helper: fill an entire column by directly setting cell state (bypasses canPlace).
 */
function fillCol(board: Board, col: number): Board {
  return board.map(r =>
    r.map((cell, cIdx) =>
      cIdx === col ? { filled: true, color: '#7B2FBE' } : { ...cell }
    )
  )
}

describe('findCompleteLines', () => {
  it('empty board returns no complete lines', () => {
    const board = createBoard()
    const result = findCompleteLines(board)
    expect(result.rows).toEqual([])
    expect(result.cols).toEqual([])
  })

  it('board with one complete row detected correctly', () => {
    let board = createBoard()
    board = fillRow(board, 5)
    const result = findCompleteLines(board)
    expect(result.rows).toContain(5)
    expect(result.rows).toHaveLength(1)
    expect(result.cols).toEqual([])
  })

  it('board with one complete column detected correctly', () => {
    let board = createBoard()
    board = fillCol(board, 3)
    const result = findCompleteLines(board)
    expect(result.cols).toContain(3)
    expect(result.cols).toHaveLength(1)
    expect(result.rows).toEqual([])
  })

  it('board with 2 complete rows detected (both indices returned)', () => {
    let board = createBoard()
    board = fillRow(board, 0)
    board = fillRow(board, 9)
    const result = findCompleteLines(board)
    expect(result.rows).toContain(0)
    expect(result.rows).toContain(9)
    expect(result.rows).toHaveLength(2)
    expect(result.cols).toEqual([])
  })

  it('board with simultaneous row + column completion detected', () => {
    let board = createBoard()
    board = fillRow(board, 2)
    board = fillCol(board, 7)
    const result = findCompleteLines(board)
    expect(result.rows).toContain(2)
    expect(result.cols).toContain(7)
  })
})

describe('clearLines', () => {
  it('clears specified rows to unfilled', () => {
    let board = createBoard()
    board = fillRow(board, 3)
    const cleared = clearLines(board, [3], [])
    for (let c = 0; c < 10; c++) {
      expect(cleared[3][c].filled).toBe(false)
    }
  })

  it('clears specified columns to unfilled', () => {
    let board = createBoard()
    board = fillCol(board, 5)
    const cleared = clearLines(board, [], [5])
    for (let r = 0; r < 10; r++) {
      expect(cleared[r][5].filled).toBe(false)
    }
  })

  it('handles simultaneous row + column (cell at intersection cleared once)', () => {
    let board = createBoard()
    board = fillRow(board, 4)
    board = fillCol(board, 4)
    const cleared = clearLines(board, [4], [4])
    // Intersection
    expect(cleared[4][4].filled).toBe(false)
    // Full row 4 cleared
    for (let c = 0; c < 10; c++) {
      expect(cleared[4][c].filled).toBe(false)
    }
    // Full col 4 cleared
    for (let r = 0; r < 10; r++) {
      expect(cleared[r][4].filled).toBe(false)
    }
  })

  it('returns new board and does not mutate input', () => {
    let board = createBoard()
    board = fillRow(board, 7)
    const snapshot: Board = board.map(row => row.map(cell => ({ ...cell })))
    const cleared = clearLines(board, [7], [])
    // Not same reference
    expect(cleared).not.toBe(board)
    // Input not mutated
    for (let c = 0; c < 10; c++) {
      expect(board[7][c]).toEqual(snapshot[7][c])
    }
  })
})
