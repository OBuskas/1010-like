import type { PieceDef } from '../types/Piece'

// Color constants
const COLOR_QUADRADOS = '#FFD600'
const COLOR_LINHAS = '#7B2FBE'
const COLOR_FORMAS_L = '#00E5FF'

// Helper: count total filled cells in a shape
function countCells(shape: (0 | 1)[][]): number {
  return shape.reduce((sum: number, row) => sum + row.reduce((s: number, v) => s + v, 0), 0)
}

// Interpolated weights for LH_3..LH_5 and LV_3..LV_5:
// LH_2/LV_2: easy=16, medium=10, hard=5,  extreme=2
// LH_6/LV_6: easy=1,  medium=4,  hard=12, extreme=18
// Linear over 4 steps (indices 2..6):
//   easy:    step = (1-16)/4   = -3.75  → LH_3=12, LH_4=8,  LH_5=4
//   medium:  step = (4-10)/4   = -1.5   → LH_3=9,  LH_4=7,  LH_5=6
//   hard:    step = (12-5)/4   =  1.75  → LH_3=7,  LH_4=9,  LH_5=10
//   extreme: step = (18-2)/4   =  4     → LH_3=6,  LH_4=10, LH_5=14

export const PIECES: PieceDef[] = [
  // ── QUADRADOS (3 peças) ──────────────────────────────────────────────────
  {
    id: 'SQ_1',
    shape: [[1]],
    size: countCells([[1]]),
    color: COLOR_QUADRADOS,
    weightByDifficulty: { easy: 20, medium: 12, hard: 5, extreme: 2 },
  },
  {
    id: 'SQ_2',
    shape: [[1, 1], [1, 1]],
    size: countCells([[1, 1], [1, 1]]),
    color: COLOR_QUADRADOS,
    weightByDifficulty: { easy: 12, medium: 14, hard: 12, extreme: 8 },
  },
  {
    id: 'SQ_3',
    shape: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
    size: countCells([[1, 1, 1], [1, 1, 1], [1, 1, 1]]),
    color: COLOR_QUADRADOS,
    weightByDifficulty: { easy: 2, medium: 6, hard: 14, extreme: 20 },
  },

  // ── LINHAS HORIZONTAIS (5 peças) ─────────────────────────────────────────
  {
    id: 'LH_2',
    shape: [[1, 1]],
    size: countCells([[1, 1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 16, medium: 10, hard: 5, extreme: 2 },
  },
  {
    id: 'LH_3',
    shape: [[1, 1, 1]],
    size: countCells([[1, 1, 1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 12, medium: 9, hard: 7, extreme: 6 },
  },
  {
    id: 'LH_4',
    shape: [[1, 1, 1, 1]],
    size: countCells([[1, 1, 1, 1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 8, medium: 7, hard: 9, extreme: 10 },
  },
  {
    id: 'LH_5',
    shape: [[1, 1, 1, 1, 1]],
    size: countCells([[1, 1, 1, 1, 1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 4, medium: 6, hard: 10, extreme: 14 },
  },
  {
    id: 'LH_6',
    shape: [[1, 1, 1, 1, 1, 1]],
    size: countCells([[1, 1, 1, 1, 1, 1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 1, medium: 4, hard: 12, extreme: 18 },
  },

  // ── LINHAS VERTICAIS (5 peças) ────────────────────────────────────────────
  {
    id: 'LV_2',
    shape: [[1], [1]],
    size: countCells([[1], [1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 16, medium: 10, hard: 5, extreme: 2 },
  },
  {
    id: 'LV_3',
    shape: [[1], [1], [1]],
    size: countCells([[1], [1], [1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 12, medium: 9, hard: 7, extreme: 6 },
  },
  {
    id: 'LV_4',
    shape: [[1], [1], [1], [1]],
    size: countCells([[1], [1], [1], [1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 8, medium: 7, hard: 9, extreme: 10 },
  },
  {
    id: 'LV_5',
    shape: [[1], [1], [1], [1], [1]],
    size: countCells([[1], [1], [1], [1], [1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 4, medium: 6, hard: 10, extreme: 14 },
  },
  {
    id: 'LV_6',
    shape: [[1], [1], [1], [1], [1], [1]],
    size: countCells([[1], [1], [1], [1], [1], [1]]),
    color: COLOR_LINHAS,
    weightByDifficulty: { easy: 1, medium: 4, hard: 12, extreme: 18 },
  },

  // ── FORMAS EM L — 2 células (4 peças) ────────────────────────────────────
  {
    id: 'L2_R0',
    shape: [[1, 0], [1, 1]],
    size: countCells([[1, 0], [1, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 14, medium: 10, hard: 6, extreme: 3 },
  },
  {
    id: 'L2_R1',
    shape: [[1, 1], [1, 0]],
    size: countCells([[1, 1], [1, 0]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 14, medium: 10, hard: 6, extreme: 3 },
  },
  {
    id: 'L2_R2',
    shape: [[1, 1], [0, 1]],
    size: countCells([[1, 1], [0, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 14, medium: 10, hard: 6, extreme: 3 },
  },
  {
    id: 'L2_R3',
    shape: [[0, 1], [1, 1]],
    size: countCells([[0, 1], [1, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 14, medium: 10, hard: 6, extreme: 3 },
  },

  // ── FORMAS EM L — 3 células (4 peças) ────────────────────────────────────
  {
    id: 'L3_R0',
    shape: [[1, 0], [1, 0], [1, 1]],
    size: countCells([[1, 0], [1, 0], [1, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 8, medium: 10, hard: 10, extreme: 8 },
  },
  {
    id: 'L3_R1',
    shape: [[1, 1, 1], [1, 0, 0]],
    size: countCells([[1, 1, 1], [1, 0, 0]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 8, medium: 10, hard: 10, extreme: 8 },
  },
  {
    id: 'L3_R2',
    shape: [[1, 1], [0, 1], [0, 1]],
    size: countCells([[1, 1], [0, 1], [0, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 8, medium: 10, hard: 10, extreme: 8 },
  },
  {
    id: 'L3_R3',
    shape: [[0, 0, 1], [1, 1, 1]],
    size: countCells([[0, 0, 1], [1, 1, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 8, medium: 10, hard: 10, extreme: 8 },
  },

  // ── FORMAS EM L — 4 células (4 peças) ────────────────────────────────────
  {
    id: 'L4_R0',
    shape: [[1, 0], [1, 0], [1, 0], [1, 1]],
    size: countCells([[1, 0], [1, 0], [1, 0], [1, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 2, medium: 5, hard: 12, extreme: 18 },
  },
  {
    id: 'L4_R1',
    shape: [[1, 1, 1, 1], [1, 0, 0, 0]],
    size: countCells([[1, 1, 1, 1], [1, 0, 0, 0]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 2, medium: 5, hard: 12, extreme: 18 },
  },
  {
    id: 'L4_R2',
    shape: [[1, 1], [0, 1], [0, 1], [0, 1]],
    size: countCells([[1, 1], [0, 1], [0, 1], [0, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 2, medium: 5, hard: 12, extreme: 18 },
  },
  {
    id: 'L4_R3',
    shape: [[0, 0, 0, 1], [1, 1, 1, 1]],
    size: countCells([[0, 0, 0, 1], [1, 1, 1, 1]]),
    color: COLOR_FORMAS_L,
    weightByDifficulty: { easy: 2, medium: 5, hard: 12, extreme: 18 },
  },
]

export function getPieceById(id: string): PieceDef | undefined {
  return PIECES.find(p => p.id === id)
}
