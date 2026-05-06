export type Shape = (0 | 1)[][]

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'extreme'

export interface PieceDef {
  id: string
  shape: Shape
  size: number
  color: string
  weightByDifficulty: Record<DifficultyLevel, number>
}

export interface PieceInstance {
  def: PieceDef
  id: string
  placed: boolean
}
