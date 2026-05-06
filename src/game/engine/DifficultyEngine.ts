import type { DifficultyLevel } from '../types/Piece'

/**
 * Score thresholds that mark the start of each difficulty band.
 *
 * Exported for testability — external code should prefer getDifficulty().
 */
export const DIFFICULTY_THRESHOLDS: Record<DifficultyLevel, number> = {
  easy: 0,
  medium: 500,
  hard: 1500,
  extreme: 3000,
}

/**
 * Map a cumulative score to the current difficulty level.
 *
 * Thresholds (inclusive lower bound):
 *   easy    0 – 499
 *   medium  500 – 1499
 *   hard    1500 – 2999
 *   extreme 3000+
 */
export function getDifficulty(score: number): DifficultyLevel {
  if (score >= DIFFICULTY_THRESHOLDS.extreme) return 'extreme'
  if (score >= DIFFICULTY_THRESHOLDS.hard) return 'hard'
  if (score >= DIFFICULTY_THRESHOLDS.medium) return 'medium'
  return 'easy'
}
