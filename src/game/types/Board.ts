export interface Cell {
  filled: boolean
  color?: string
}

export type Board = Cell[][]

export interface Position {
  row: number
  col: number
}
