import { Container, Graphics, GraphicsContext, BlurFilter } from 'pixi.js'
import type { Application } from 'pixi.js'
import type { Board, Position } from '../types/Board'
import type { Shape } from '../types/Piece'

// ---------------------------------------------------------------------------
// Layout constants
// ---------------------------------------------------------------------------

export const CELL_SIZE = 44
export const GAP = 2
export const STEP = CELL_SIZE + GAP // 46px
export const RADIUS = 5
export const BOARD_PIXEL_SIZE = 10 * STEP - GAP // 458px

// ---------------------------------------------------------------------------
// Color constants
// ---------------------------------------------------------------------------

const COLOR_EMPTY = 0x1E1E30

const PIECE_COLORS: Record<string, number> = {
  '#FFD600': 0xFFD600, // quadrados/squares
  '#7B2FBE': 0x7B2FBE, // linhas/lines
  '#00E5FF': 0x00E5FF, // formas L/L-shapes
}

// ---------------------------------------------------------------------------
// BoardRenderer
// ---------------------------------------------------------------------------

export class BoardRenderer {
  readonly container: Container

  private readonly emptyCtx: GraphicsContext
  private readonly filledCtxMap: Record<string, GraphicsContext>
  private readonly flashCtx: GraphicsContext
  private readonly ghostValidCtx: GraphicsContext
  private readonly ghostInvalidCtx: GraphicsContext
  private readonly cells: Graphics[][]
  private prevBoard: Board | null = null
  private readonly ghostCells: Set<string> = new Set()

  constructor() {
    this.container = new Container()

    // Pre-build GraphicsContext objects — created ONCE, never mutated
    this.emptyCtx = new GraphicsContext()
      .roundRect(0, 0, CELL_SIZE, CELL_SIZE, RADIUS)
      .fill({ color: COLOR_EMPTY })

    this.flashCtx = new GraphicsContext()
      .roundRect(0, 0, CELL_SIZE, CELL_SIZE, RADIUS)
      .fill({ color: 0xFFFFFF })

    this.filledCtxMap = {}
    for (const [hex, color] of Object.entries(PIECE_COLORS)) {
      this.filledCtxMap[hex] = new GraphicsContext()
        .roundRect(0, 0, CELL_SIZE, CELL_SIZE, RADIUS)
        .fill({ color })
    }

    // Ghost preview contexts — green (valid) and red (invalid) at 50% alpha
    this.ghostValidCtx = new GraphicsContext()
      .roundRect(0, 0, CELL_SIZE, CELL_SIZE, RADIUS)
      .fill({ color: 0x00FF94, alpha: 0.5 })

    this.ghostInvalidCtx = new GraphicsContext()
      .roundRect(0, 0, CELL_SIZE, CELL_SIZE, RADIUS)
      .fill({ color: 0xFF3B3B, alpha: 0.5 })

    // Create 100 Graphics cells (10x10) — positioned once, context-swapped on update
    this.cells = []
    for (let row = 0; row < 10; row++) {
      this.cells[row] = []
      for (let col = 0; col < 10; col++) {
        const g = new Graphics(this.emptyCtx)
        g.x = col * STEP
        g.y = row * STEP
        this.container.addChild(g)
        this.cells[row][col] = g
      }
    }

    // Build glow frame border
    this.buildFrame()
  }

  private buildFrame(): void {
    const frame = new Graphics()
    const pad = 6

    frame.roundRect(
      -pad,
      -pad,
      BOARD_PIXEL_SIZE + pad * 2,
      BOARD_PIXEL_SIZE + pad * 2,
      RADIUS + 2
    )
    frame.stroke({ color: 0x00E5FF, width: 1.5, alpha: 0.35 })

    try {
      frame.filters = [new BlurFilter({ strength: 4 })]
    } catch {
      // BlurFilter unavailable — stroke-only fallback is fine
    }

    this.container.addChild(frame)
  }

  draw(board: Board): void {
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 10; col++) {
        const cell = board[row][col]
        const prev = this.prevBoard?.[row][col]

        // Dirty check — skip unchanged cells
        if (prev && prev.filled === cell.filled && prev.color === cell.color) {
          continue
        }

        const g = this.cells[row][col]

        if (cell.filled && cell.color) {
          g.context = this.filledCtxMap[cell.color] ?? this.emptyCtx
        } else {
          g.context = this.emptyCtx
        }
      }
    }

    // Store reference for next dirty check — safe because Zustand uses immutable updates
    this.prevBoard = board
  }

  // ---------------------------------------------------------------------------
  // Ghost preview methods — called by DragController during drag
  // ---------------------------------------------------------------------------

  /**
   * Highlights the board cells covered by `shape` at `pos` with a green or red
   * ghost context depending on whether the placement is `valid`.
   * Clears any previous ghost first.
   */
  showGhost(shape: Shape, pos: Position, valid: boolean): void {
    this.clearGhost()
    const ctx = valid ? this.ghostValidCtx : this.ghostInvalidCtx

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] === 1) {
          const row = pos.row + r
          const col = pos.col + c
          if (row >= 0 && row < 10 && col >= 0 && col < 10) {
            this.cells[row][col].context = ctx
            this.ghostCells.add(`${row},${col}`)
          }
        }
      }
    }
  }

  /**
   * Restores all ghost cells to their correct board state using prevBoard.
   * If prevBoard is null (draw() never called), restores to emptyCtx.
   */
  clearGhost(): void {
    for (const key of this.ghostCells) {
      const [row, col] = key.split(',').map(Number)
      if (this.prevBoard) {
        const cell = this.prevBoard[row][col]
        this.cells[row][col].context = cell.filled && cell.color
          ? (this.filledCtxMap[cell.color] ?? this.emptyCtx)
          : this.emptyCtx
      } else {
        this.cells[row][col].context = this.emptyCtx
      }
    }
    this.ghostCells.clear()
  }

  // ---------------------------------------------------------------------------
  // Bounce animation — called by DragController after valid placement
  // ---------------------------------------------------------------------------

  /**
   * Runs a scale pulse (1.0 -> 1.15 -> 1.0 over 200ms) on each filled cell
   * of the shape at pos, using app.ticker for the animation loop.
   */
  triggerBounce(pos: Position, shape: Shape, app: Application): void {
    const duration = 200
    const cellsToAnimate: Graphics[] = []

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] === 1) {
          const row = pos.row + r
          const col = pos.col + c
          if (row >= 0 && row < 10 && col >= 0 && col < 10) {
            cellsToAnimate.push(this.cells[row][col])
          }
        }
      }
    }

    if (cellsToAnimate.length === 0) return

    let elapsed = 0

    const bounce = (ticker: { deltaMS: number }) => {
      elapsed += ticker.deltaMS
      const t = Math.min(elapsed / duration, 1)
      // ease-out-in: peaks at t=0.5, returns to 1.0 at t=1
      const scale = 1 + 0.15 * Math.sin(t * Math.PI)
      for (const cell of cellsToAnimate) {
        cell.scale.set(scale)
      }

      if (t >= 1) {
        for (const cell of cellsToAnimate) {
          cell.scale.set(1)
        }
        app.ticker.remove(bounce)
      }
    }

    app.ticker.add(bounce)
  }

  // ---------------------------------------------------------------------------
  // Flash animation — called from GameScene on line clear
  // ---------------------------------------------------------------------------

  /**
   * Swaps cleared cells to a white flash context for durationMs, then restores
   * them by calling draw() with the current (already-cleared) board state.
   */
  triggerFlash(rows: number[], cols: number[], durationMs: number, app: Application): void {
    const cellKeys = new Set<string>()
    for (const row of rows) {
      for (let c = 0; c < 10; c++) cellKeys.add(`${row},${c}`)
    }
    for (const col of cols) {
      for (let r = 0; r < 10; r++) cellKeys.add(`${r},${col}`)
    }

    // Swap to white flash context
    for (const key of cellKeys) {
      const [r, c] = key.split(',').map(Number)
      this.cells[r][c].context = this.flashCtx
    }

    // Null out prevBoard so the next draw() treats all cells as dirty
    const savedBoard = this.prevBoard
    this.prevBoard = null

    let elapsed = 0
    const flash = (ticker: { deltaMS: number }) => {
      elapsed += ticker.deltaMS
      if (elapsed >= durationMs) {
        // Restore from the saved cleared board state
        if (savedBoard) {
          this.draw(savedBoard)
        }
        app.ticker.remove(flash)
      }
    }
    app.ticker.add(flash)
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  destroy(): void {
    this.container.destroy({ children: true })
    this.emptyCtx.destroy()
    this.flashCtx.destroy()
    this.ghostValidCtx.destroy()
    this.ghostInvalidCtx.destroy()
    Object.values(this.filledCtxMap).forEach(ctx => ctx.destroy())
  }
}
