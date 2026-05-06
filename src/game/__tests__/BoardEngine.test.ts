import { describe, it, expect } from 'vitest'
import { createBoard, canPlace, placePiece } from '../engine/BoardEngine'
import { getPieceById } from '../constants/pieces'
import type { Board } from '../types/Board'

const SQ_1 = getPieceById('SQ_1')!
const SQ_2 = getPieceById('SQ_2')!
const LH_3 = getPieceById('LH_3')!

describe('createBoard', () => {
  it('returns a 10x10 grid', () => {
    const board = createBoard()
    expect(board).toHaveLength(10)
    for (const row of board) {
      expect(row).toHaveLength(10)
    }
  })

  it('all cells are unfilled', () => {
    const board = createBoard()
    for (const row of board) {
      for (const cell of row) {
        expect(cell.filled).toBe(false)
      }
    }
  })
})

describe('canPlace', () => {
  it('returns true for valid placement in empty area', () => {
    const board = createBoard()
    expect(canPlace(board, SQ_1, { row: 0, col: 0 })).toBe(true)
    expect(canPlace(board, SQ_2, { row: 0, col: 0 })).toBe(true)
    expect(canPlace(board, LH_3, { row: 5, col: 5 })).toBe(true)
  })

  it('returns false when piece goes out of bounds on right edge', () => {
    const board = createBoard()
    // LH_3 is 3 wide — placing at col 8 would hit col 10 (out of bounds)
    expect(canPlace(board, LH_3, { row: 0, col: 8 })).toBe(false)
  })

  it('returns false when piece goes out of bounds on bottom edge', () => {
    const board = createBoard()
    // SQ_2 is 2 tall — placing at row 9 would hit row 10 (out of bounds)
    expect(canPlace(board, SQ_2, { row: 9, col: 0 })).toBe(false)
  })

  it('returns false when piece overlaps an already-filled cell', () => {
    let board = createBoard()
    // Fill (0,0)
    board = placePiece(board, SQ_1, { row: 0, col: 0 }, '#FFD600')
    expect(canPlace(board, SQ_1, { row: 0, col: 0 })).toBe(false)
    expect(canPlace(board, SQ_2, { row: 0, col: 0 })).toBe(false)
  })

  it('SQ_1 at (9,9) returns true', () => {
    const board = createBoard()
    expect(canPlace(board, SQ_1, { row: 9, col: 9 })).toBe(true)
  })

  it('SQ_1 at (10,9) returns false (out of bounds)', () => {
    const board = createBoard()
    expect(canPlace(board, SQ_1, { row: 10, col: 9 })).toBe(false)
  })
})

describe('placePiece', () => {
  it('fills correct cells with correct color', () => {
    const board = createBoard()
    const color = '#FFD600'
    const result = placePiece(board, SQ_2, { row: 0, col: 0 }, color)
    expect(result[0][0]).toEqual({ filled: true, color })
    expect(result[0][1]).toEqual({ filled: true, color })
    expect(result[1][0]).toEqual({ filled: true, color })
    expect(result[1][1]).toEqual({ filled: true, color })
    // Adjacent cells remain empty
    expect(result[0][2].filled).toBe(false)
    expect(result[2][0].filled).toBe(false)
  })

  it('returns a new board object (not same reference)', () => {
    const board = createBoard()
    const result = placePiece(board, SQ_1, { row: 0, col: 0 }, '#FFD600')
    expect(result).not.toBe(board)
  })

  it('does not mutate the original board', () => {
    const board = createBoard()
    // Snapshot original state
    const originalBoard: Board = board.map(row => row.map(cell => ({ ...cell })))
    placePiece(board, SQ_2, { row: 3, col: 3 }, '#FFD600')
    // Original board should be unchanged
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        expect(board[r][c]).toEqual(originalBoard[r][c])
      }
    }
  })
})
