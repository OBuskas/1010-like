import { describe, it, expect } from 'vitest'
import { spawnBatch, selectWeightedPiece } from '../engine/PieceSpawner'
import { PIECES } from '../constants/pieces'
import type { DifficultyLevel } from '../types/Piece'

// All valid piece IDs for membership checks
const PIECE_IDS = new Set(PIECES.map(p => p.id))

describe('spawnBatch', () => {
  it('returns exactly 3 pieces', () => {
    const batch = spawnBatch('easy')
    expect(batch).toHaveLength(3)
  })

  it('each returned piece is a valid PieceDef from the catalog', () => {
    const batch = spawnBatch('easy')
    for (const piece of batch) {
      expect(PIECE_IDS.has(piece.id)).toBe(true)
    }
  })

  it('all pieces in batch have valid id, shape, size, and color properties', () => {
    const batch = spawnBatch('hard')
    for (const piece of batch) {
      expect(typeof piece.id).toBe('string')
      expect(piece.id.length).toBeGreaterThan(0)
      expect(Array.isArray(piece.shape)).toBe(true)
      expect(piece.shape.length).toBeGreaterThan(0)
      expect(typeof piece.size).toBe('number')
      expect(piece.size).toBeGreaterThan(0)
      expect(typeof piece.color).toBe('string')
      expect(piece.color.startsWith('#')).toBe(true)
    }
  })

  it('pieces can repeat in a batch (valid 1010! behaviour)', () => {
    // With a constant RNG all three picks are identical — this is valid
    const alwaysZero = () => 0
    const batch = spawnBatch('easy', alwaysZero)
    expect(batch[0].id).toBe(batch[1].id)
    expect(batch[1].id).toBe(batch[2].id)
  })

  describe('statistical distribution', () => {
    it('on easy difficulty, SQ_1 appears significantly more than SQ_3 over 1000 spawns', () => {
      // SQ_1 weight=20 vs SQ_3 weight=2 on easy — expect ratio ~10:1
      // Assertion uses safety margin: SQ_1 count > SQ_3 count * 3
      const counts: Record<string, number> = {}
      for (let i = 0; i < 1000; i++) {
        const batch = spawnBatch('easy')
        for (const piece of batch) {
          counts[piece.id] = (counts[piece.id] ?? 0) + 1
        }
      }
      const sq1Count = counts['SQ_1'] ?? 0
      const sq3Count = counts['SQ_3'] ?? 0
      expect(sq1Count).toBeGreaterThan(sq3Count * 3)
    })

    it('on extreme difficulty, SQ_3 appears significantly more than SQ_1 over 1000 spawns', () => {
      // SQ_3 weight=20 vs SQ_1 weight=2 on extreme — expect ratio ~10:1
      const counts: Record<string, number> = {}
      for (let i = 0; i < 1000; i++) {
        const batch = spawnBatch('extreme')
        for (const piece of batch) {
          counts[piece.id] = (counts[piece.id] ?? 0) + 1
        }
      }
      const sq1Count = counts['SQ_1'] ?? 0
      const sq3Count = counts['SQ_3'] ?? 0
      expect(sq3Count).toBeGreaterThan(sq1Count * 3)
    })
  })
})

describe('selectWeightedPiece', () => {
  it('with rng returning 0, selects the first piece with non-zero weight', () => {
    // rng=0 → target=0, first piece whose accumulated weight > 0 wins
    // On easy: SQ_1 has weight=20 (first in catalog), so it wins
    const piece = selectWeightedPiece(PIECES, 'easy', () => 0)
    expect(piece.id).toBe('SQ_1')
  })

  it('with rng returning 0.999, selects a piece near the end of weight distribution', () => {
    // rng=0.999 → target is near totalWeight, so we expect a piece with significant
    // weight at the tail of the catalog (L4 shapes on easy have low weight=2, but
    // for extreme they have weight=18 so high rng picks them).
    // For easy: last piece with non-zero weight in iteration order
    // We just verify the result is a valid catalog piece (statistical boundary test)
    const piece = selectWeightedPiece(PIECES, 'easy', () => 0.999)
    expect(PIECE_IDS.has(piece.id)).toBe(true)
    // With rng=0.999 we should NOT get the very first piece (SQ_1) on easy
    // since target is 99.9% of totalWeight, far past SQ_1's 20/totalWeight share
    expect(piece.id).not.toBe('SQ_1')
  })

  it('selects expected piece for rng=0 across all difficulty levels', () => {
    const difficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'extreme']
    for (const diff of difficulties) {
      // First piece is always SQ_1; any difficulty gives it weight>0, so rng=0 always picks it
      const piece = selectWeightedPiece(PIECES, diff, () => 0)
      expect(piece.id).toBe('SQ_1')
    }
  })
})
