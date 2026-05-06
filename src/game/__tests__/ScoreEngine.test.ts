import { describe, it, expect } from 'vitest'
import { calculateScore } from '../engine/ScoreEngine'

describe('calculateScore', () => {
  describe('0 lines cleared — placement points only', () => {
    it('0 lines + 4-cell piece = 4 pts', () => {
      expect(calculateScore(0, 4)).toBe(4)
    })

    it('0 lines + 1-cell piece = 1 pt', () => {
      expect(calculateScore(0, 1)).toBe(1)
    })

    it('0 lines + 0-cell piece = 0 pts (edge case)', () => {
      expect(calculateScore(0, 0)).toBe(0)
    })
  })

  describe('1 line cleared — single-line bonus, no combo multiplier', () => {
    it('1 line + 4-cell piece = 14 pts (10 + 4)', () => {
      expect(calculateScore(1, 4)).toBe(14)
    })
  })

  describe('2+ lines cleared — combo multiplier 1.5x', () => {
    it('2 lines + 4-cell piece = 34 pts (floor(2*10*1.5) + 4 = 30 + 4)', () => {
      expect(calculateScore(2, 4)).toBe(34)
    })

    it('3 lines + 4-cell piece = 49 pts (floor(3*10*1.5) + 4 = 45 + 4)', () => {
      expect(calculateScore(3, 4)).toBe(49)
    })

    it('4 lines + 9-cell piece = 69 pts (floor(4*10*1.5) + 9 = 60 + 9)', () => {
      expect(calculateScore(4, 9)).toBe(69)
    })
  })
})
