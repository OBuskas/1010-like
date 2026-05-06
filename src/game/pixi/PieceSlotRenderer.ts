import { Container, Graphics, GraphicsContext } from 'pixi.js'
import type { PieceInstance } from '../types/Piece'
import { CELL_SIZE, GAP, RADIUS } from './BoardRenderer'

// ---------------------------------------------------------------------------
// Layout constants (exported for DragController)
// ---------------------------------------------------------------------------

export const SLOT_CELL_SIZE = Math.round(CELL_SIZE * 0.65) // ~28px at 65%
export const SLOT_GAP = Math.round(GAP * 0.65)            // ~1px
export const SLOT_STEP = SLOT_CELL_SIZE + SLOT_GAP        // ~29px
const SLOT_RADIUS = Math.round(RADIUS * 0.65)             // ~3px

// Max piece bounding box is 5x5; SLOT_ITEM_HEIGHT spans that height
const SLOT_ITEM_HEIGHT = 5 * SLOT_STEP
const SLOT_GAP_BETWEEN = 16 // gap between the 3 slot items

// ---------------------------------------------------------------------------
// Color constants — same as BoardRenderer PIECE_COLORS keys
// ---------------------------------------------------------------------------

const COLOR_EMPTY = 0x1E1E30

const PIECE_COLORS: Record<string, number> = {
  '#FFD600': 0xFFD600, // squares
  '#7B2FBE': 0x7B2FBE, // lines
  '#00E5FF': 0x00E5FF, // L-shapes
}

// ---------------------------------------------------------------------------
// PieceSlotItem — one slot card with a 5x5 pre-built Graphics grid
// ---------------------------------------------------------------------------

class PieceSlotItem {
  readonly container: Container

  private readonly cells: Graphics[][] // [row][col], 5x5
  private readonly colorCtxMap: Record<string, GraphicsContext>
  private readonly emptyCtx: GraphicsContext
  private readonly placeholderCtx: GraphicsContext

  private prevPieceId: string | null = null
  private prevPlaced: boolean | null = null

  constructor(colorCtxMap: Record<string, GraphicsContext>, emptyCtx: GraphicsContext, placeholderCtx: GraphicsContext) {
    this.colorCtxMap = colorCtxMap
    this.emptyCtx = emptyCtx
    this.placeholderCtx = placeholderCtx

    this.container = new Container()
    this.container.eventMode = 'static'

    // Dim placeholder rectangle behind slot for visual presence
    const placeholder = new Graphics(this.placeholderCtx)
    placeholder.x = 0
    placeholder.y = 0
    this.container.addChild(placeholder)

    // Pre-build 5x5 Graphics cells, all starting invisible
    this.cells = []
    for (let r = 0; r < 5; r++) {
      this.cells[r] = []
      for (let c = 0; c < 5; c++) {
        const g = new Graphics(this.emptyCtx)
        g.x = c * SLOT_STEP
        g.y = r * SLOT_STEP
        g.visible = false
        this.container.addChild(g)
        this.cells[r][c] = g
      }
    }
  }

  draw(piece: PieceInstance | null): void {
    // Dirty check — skip unchanged slots
    const newId = piece?.id ?? null
    const newPlaced = piece?.placed ?? null
    if (newId === this.prevPieceId && newPlaced === this.prevPlaced) return

    this.prevPieceId = newId
    this.prevPlaced = newPlaced

    if (!piece || piece.placed) {
      // Empty slot — hide all cells
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          this.cells[r][c].visible = false
        }
      }
      return
    }

    // Draw piece shape
    const shape = piece.def.shape
    const colorCtx = this.colorCtxMap[piece.def.color] ?? this.emptyCtx

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const cell = this.cells[r][c]
        if (r < shape.length && c < shape[r].length && shape[r][c] === 1) {
          cell.context = colorCtx
          cell.visible = true
        } else {
          cell.visible = false
        }
      }
    }
  }

  destroy(): void {
    this.container.destroy({ children: true })
  }
}

// ---------------------------------------------------------------------------
// PieceSlotRenderer — 3-slot vertical panel
// ---------------------------------------------------------------------------

export class PieceSlotRenderer {
  readonly container: Container

  private readonly slotItems: PieceSlotItem[]

  // Shared flyweight GraphicsContext objects
  private readonly colorCtxMap: Record<string, GraphicsContext>
  private readonly emptyCtx: GraphicsContext
  private readonly placeholderCtx: GraphicsContext

  constructor() {
    this.container = new Container()

    // Build flyweight GraphicsContext objects — created ONCE, never mutated
    this.emptyCtx = new GraphicsContext()
      .roundRect(0, 0, SLOT_CELL_SIZE, SLOT_CELL_SIZE, SLOT_RADIUS)
      .fill({ color: COLOR_EMPTY })

    // Placeholder backdrop at full slot-item bounding box (5×SLOT_STEP wide/tall)
    const placeholderSize = SLOT_ITEM_HEIGHT
    this.placeholderCtx = new GraphicsContext()
      .roundRect(0, 0, placeholderSize, placeholderSize, SLOT_RADIUS)
      .fill({ color: COLOR_EMPTY, alpha: 0.3 })

    this.colorCtxMap = {}
    for (const [hex, color] of Object.entries(PIECE_COLORS)) {
      this.colorCtxMap[hex] = new GraphicsContext()
        .roundRect(0, 0, SLOT_CELL_SIZE, SLOT_CELL_SIZE, SLOT_RADIUS)
        .fill({ color })
    }

    // Create 3 PieceSlotItem instances arranged vertically
    this.slotItems = []
    for (let i = 0; i < 3; i++) {
      const item = new PieceSlotItem(this.colorCtxMap, this.emptyCtx, this.placeholderCtx)
      item.container.y = i * (SLOT_ITEM_HEIGHT + SLOT_GAP_BETWEEN)
      this.container.addChild(item.container)
      this.slotItems.push(item)
    }
  }

  // ---------------------------------------------------------------------------
  // draw() — called by Zustand subscription in GameScene
  // ---------------------------------------------------------------------------

  draw(pieces: [PieceInstance, PieceInstance, PieceInstance]): void {
    for (let i = 0; i < 3; i++) {
      this.slotItems[i].draw(pieces[i])
    }
  }

  // ---------------------------------------------------------------------------
  // Public API for DragController (Plan 02)
  // ---------------------------------------------------------------------------

  hideSlot(index: number): void {
    const item = this.slotItems[index]
    if (item) {
      item.container.visible = false
      item.container.eventMode = 'none'
    }
  }

  showSlot(index: number): void {
    const item = this.slotItems[index]
    if (item) {
      item.container.visible = true
      item.container.eventMode = 'static'
    }
  }

  /** Returns the 3 PieceSlotItem containers — DragController attaches pointerdown here */
  getSlotContainers(): Container[] {
    return this.slotItems.map(item => item.container)
  }

  /** Returns the global bounds of a slot item for return-to-slot animation */
  getSlotBounds(index: number): { x: number; y: number; width: number; height: number } {
    const item = this.slotItems[index]
    if (!item) return { x: 0, y: 0, width: SLOT_ITEM_HEIGHT, height: SLOT_ITEM_HEIGHT }
    const bounds = item.container.getBounds()
    return {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
    }
  }

  // ---------------------------------------------------------------------------
  // destroy()
  // ---------------------------------------------------------------------------

  destroy(): void {
    for (const item of this.slotItems) {
      item.destroy()
    }
    this.container.destroy({ children: true })
    this.emptyCtx.destroy()
    this.placeholderCtx.destroy()
    for (const ctx of Object.values(this.colorCtxMap)) {
      ctx.destroy()
    }
  }
}
