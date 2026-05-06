import { PIECES } from '../constants/pieces'
import type { PieceDef, DifficultyLevel } from '../types/Piece'

/**
 * Weighted random selection from the full PIECES catalog.
 *
 * Exported for unit testing.
 *
 * @param pieces    Piece catalog to draw from.
 * @param difficulty  Current difficulty level — selects the weight column.
 * @param rng       Random number generator returning a value in [0, 1).
 * @returns         The selected PieceDef.
 */
export function selectWeightedPiece(
  pieces: PieceDef[],
  difficulty: DifficultyLevel,
  rng: () => number,
): PieceDef {
  const totalWeight = pieces.reduce((sum, p) => sum + p.weightByDifficulty[difficulty], 0)
  const target = rng() * totalWeight

  let accumulated = 0
  for (const piece of pieces) {
    accumulated += piece.weightByDifficulty[difficulty]
    if (accumulated > target) {
      return piece
    }
  }

  // Fallback — unreachable in practice (handles floating-point edge at rng() == 1.0)
  return pieces[pieces.length - 1]
}

/**
 * Spawn a batch of 3 pieces weighted by the current difficulty level.
 *
 * Pieces may repeat within a batch (intentional — matches 1010! rules).
 *
 * @param difficulty  Current difficulty level.
 * @param rng         Optional RNG override for deterministic testing (default: Math.random).
 * @returns           Array of exactly 3 PieceDef objects.
 */
export function spawnBatch(difficulty: DifficultyLevel, rng: () => number = Math.random): PieceDef[] {
  return [
    selectWeightedPiece(PIECES, difficulty, rng),
    selectWeightedPiece(PIECES, difficulty, rng),
    selectWeightedPiece(PIECES, difficulty, rng),
  ]
}
