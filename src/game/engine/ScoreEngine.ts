/**
 * ScoreEngine — pure scoring function for the 1010! engine.
 *
 * Formula:
 *   - 0 lines cleared  → pieceSize (placement points only)
 *   - 1 line cleared   → (1 * 10) + pieceSize (no combo multiplier)
 *   - 2+ lines cleared → (linesCleared * 10 * 1.5) + pieceSize (combo multiplier)
 */

/**
 * Calculate score for a single placement.
 *
 * @param linesCleared  Number of complete rows + columns cleared after placement.
 * @param pieceSize     Total filled cells in the placed piece.
 * @returns             Integer point value (Math.floor applied to combo results).
 */
export function calculateScore(linesCleared: number, pieceSize: number): number {
  if (linesCleared === 0) {
    return pieceSize
  }
  if (linesCleared === 1) {
    return linesCleared * 10 + pieceSize
  }
  // 2+ lines: combo multiplier 1.5
  return Math.floor(linesCleared * 10 * 1.5) + pieceSize
}
