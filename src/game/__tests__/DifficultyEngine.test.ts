import { describe, it, expect } from 'vitest'
import { getDifficulty, DIFFICULTY_THRESHOLDS } from '../engine/DifficultyEngine'

describe('getDifficulty', () => {
  describe('easy band (0–499)', () => {
    it('score 0 returns easy', () => {
      expect(getDifficulty(0)).toBe('easy')
    })

    it('score 499 returns easy', () => {
      expect(getDifficulty(499)).toBe('easy')
    })
  })

  describe('medium band (500–1499)', () => {
    it('score 500 returns medium', () => {
      expect(getDifficulty(500)).toBe('medium')
    })

    it('score 1499 returns medium', () => {
      expect(getDifficulty(1499)).toBe('medium')
    })
  })

  describe('hard band (1500–2999)', () => {
    it('score 1500 returns hard', () => {
      expect(getDifficulty(1500)).toBe('hard')
    })

    it('score 2999 returns hard', () => {
      expect(getDifficulty(2999)).toBe('hard')
    })
  })

  describe('extreme band (3000+)', () => {
    it('score 3000 returns extreme', () => {
      expect(getDifficulty(3000)).toBe('extreme')
    })

    it('score 99999 returns extreme', () => {
      expect(getDifficulty(99999)).toBe('extreme')
    })
  })
})

describe('DIFFICULTY_THRESHOLDS', () => {
  it('threshold values match documented bands', () => {
    expect(DIFFICULTY_THRESHOLDS.easy).toBe(0)
    expect(DIFFICULTY_THRESHOLDS.medium).toBe(500)
    expect(DIFFICULTY_THRESHOLDS.hard).toBe(1500)
    expect(DIFFICULTY_THRESHOLDS.extreme).toBe(3000)
  })
})
