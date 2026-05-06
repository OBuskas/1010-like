import { describe, it, expect } from 'vitest'
import { PIECES, getPieceById } from '../constants/pieces'
import type { DifficultyLevel } from '../types/Piece'

const DIFFICULTY_LEVELS: DifficultyLevel[] = ['easy', 'medium', 'hard', 'extreme']

describe('PIECES catalog', () => {
  it('has exactly 25 pieces', () => {
    expect(PIECES).toHaveLength(25)
  })

  it('all piece IDs are unique', () => {
    const ids = PIECES.map(p => p.id)
    const unique = new Set(ids)
    expect(unique.size).toBe(25)
  })

  it("each piece's size matches count of 1s in its shape matrix", () => {
    for (const piece of PIECES) {
      const counted = piece.shape.reduce(
        (sum: number, row) => sum + row.reduce((s: number, v) => s + v, 0),
        0
      )
      expect(counted).toBe(piece.size)
    }
  })

  it('getPieceById returns correct piece for known ID', () => {
    const sq1 = getPieceById('SQ_1')
    expect(sq1).toBeDefined()
    expect(sq1?.id).toBe('SQ_1')
    expect(sq1?.shape).toEqual([[1]])
    expect(sq1?.size).toBe(1)
  })

  it('getPieceById returns undefined for unknown ID', () => {
    expect(getPieceById('UNKNOWN')).toBeUndefined()
    expect(getPieceById('')).toBeUndefined()
  })

  it('every piece has weightByDifficulty with all 4 difficulty levels', () => {
    for (const piece of PIECES) {
      for (const level of DIFFICULTY_LEVELS) {
        expect(piece.weightByDifficulty).toHaveProperty(level)
        expect(typeof piece.weightByDifficulty[level]).toBe('number')
        expect(piece.weightByDifficulty[level]).toBeGreaterThan(0)
      }
    }
  })

  describe('colors match categories', () => {
    it('SQ_* pieces are #FFD600', () => {
      const squares = PIECES.filter(p => p.id.startsWith('SQ_'))
      expect(squares).toHaveLength(3)
      for (const p of squares) {
        expect(p.color).toBe('#FFD600')
      }
    })

    it('LH_* and LV_* pieces are #7B2FBE', () => {
      const lines = PIECES.filter(p => p.id.startsWith('LH_') || p.id.startsWith('LV_'))
      expect(lines).toHaveLength(10)
      for (const p of lines) {
        expect(p.color).toBe('#7B2FBE')
      }
    })

    it('L2_R*, L3_R*, L4_R* pieces are #00E5FF', () => {
      const lShapes = PIECES.filter(
        p => p.id.startsWith('L2_R') || p.id.startsWith('L3_R') || p.id.startsWith('L4_R')
      )
      expect(lShapes).toHaveLength(12)
      for (const p of lShapes) {
        expect(p.color).toBe('#00E5FF')
      }
    })
  })
})
