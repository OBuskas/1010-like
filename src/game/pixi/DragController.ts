import { Container, Graphics, GraphicsContext } from 'pixi.js'
import type { Application } from 'pixi.js'

import { STEP, CELL_SIZE, RADIUS } from './BoardRenderer'
import type { BoardRenderer } from './BoardRenderer'
import type { PieceSlotRenderer } from './PieceSlotRenderer'
import { canPlace } from '../engine/BoardEngine'
import { useGameStore } from '../../store/gameStore'
import type { PieceInstance, Shape } from '../types/Piece'
import type { Position } from '../types/Board'

// ---------------------------------------------------------------------------
// Drag state
// ---------------------------------------------------------------------------

interface DragState {
  piece: PieceInstance
  slotIndex: number
  shapeRows: number
  shapeCols: number
}

// ---------------------------------------------------------------------------
// Color constants — same palette as BoardRenderer/PieceSlotRenderer
// ---------------------------------------------------------------------------

const PIECE_COLORS: Record<string, number> = {
  '#FFD600': 0xFFD600,
  '#7B2FBE': 0x7B2FBE,
  '#00E5FF': 0x00E5FF,
}

const COLOR_FALLBACK = 0xFFD600

// ---------------------------------------------------------------------------
// DragController
// ---------------------------------------------------------------------------

export class DragController {
  private readonly app: Application
  private readonly boardRenderer: BoardRenderer
  private readonly slotRenderer: PieceSlotRenderer

  /** Floating container that follows the cursor during drag */
  private readonly dragContainer: Container

  /** Pre-built flyweight GraphicsContext objects for drag piece rendering */
  private readonly colorCtxMap: Record<string, GraphicsContext>

  /** Active drag state — null when not dragging */
  private dragging: DragState | null = null

  /** Duplicate move guard — PixiJS bug #11042 */
  private lastMoveX = -1
  private lastMoveY = -1

  /** Zustand unsubscribe handle for currentPieces subscription */
  private unsubPieces: (() => void) | null = null

  constructor(
    app: Application,
    boardRenderer: BoardRenderer,
    slotRenderer: PieceSlotRenderer
  ) {
    this.app = app
    this.boardRenderer = boardRenderer
    this.slotRenderer = slotRenderer

    // ---------------------------------------------------------------------------
    // Build flyweight GraphicsContext objects for drag piece cells (full CELL_SIZE)
    // ---------------------------------------------------------------------------
    this.colorCtxMap = {}
    for (const [hex, color] of Object.entries(PIECE_COLORS)) {
      this.colorCtxMap[hex] = new GraphicsContext()
        .roundRect(0, 0, CELL_SIZE, CELL_SIZE, RADIUS)
        .fill({ color })
    }

    // ---------------------------------------------------------------------------
    // Drag container — sits on top of everything
    // ---------------------------------------------------------------------------
    this.dragContainer = new Container()
    this.dragContainer.visible = false
    this.dragContainer.zIndex = 9999
    app.stage.addChild(this.dragContainer)

    // ---------------------------------------------------------------------------
    // Configure stage for pointer events
    // ---------------------------------------------------------------------------
    app.stage.eventMode = 'static'
    app.stage.hitArea = app.screen

    // Stage-level pointer events
    app.stage.on('globalpointermove', this.onDragMove, this)
    app.stage.on('pointerup', this.onDrop, this)
    app.stage.on('pointerupoutside', this.onDrop, this)

    // Attach pointerdown listeners to slot containers
    this.attachSlotListeners()

    // Re-attach when currentPieces batch changes (new batch after all 3 placed)
    this.unsubPieces = useGameStore.subscribe(
      (state) => state.currentPieces,
      () => {
        // Restore visibility on all slots (hideSlot sets visible=false during drag)
        for (let i = 0; i < 3; i++) {
          this.slotRenderer.showSlot(i)
        }
        this.detachSlotListeners()
        this.attachSlotListeners()
      }
    )
  }

  // ---------------------------------------------------------------------------
  // Slot pointer listeners
  // ---------------------------------------------------------------------------

  private readonly slotPointerDownHandlers: Array<(event: PointerEvent) => void> = []

  private attachSlotListeners(): void {
    const containers = this.slotRenderer.getSlotContainers()
    containers.forEach((container, slotIndex) => {
      container.eventMode = 'static'
      container.cursor = 'grab'

      const handler = (event: unknown) => {
        const e = event as { stopPropagation: () => void; globalX: number; globalY: number }
        e.stopPropagation()

        const piece = useGameStore.getState().currentPieces[slotIndex]
        if (!piece || piece.placed) return

        this.startDrag(piece, slotIndex, e)
      }

      // Store handler reference for cleanup
      this.slotPointerDownHandlers[slotIndex] = handler as (event: PointerEvent) => void
      container.on('pointerdown', handler)
    })
  }

  private detachSlotListeners(): void {
    const containers = this.slotRenderer.getSlotContainers()
    containers.forEach((container, slotIndex) => {
      const handler = this.slotPointerDownHandlers[slotIndex]
      if (handler) {
        container.off('pointerdown', handler)
      }
    })
  }

  // ---------------------------------------------------------------------------
  // startDrag
  // ---------------------------------------------------------------------------

  private startDrag(
    piece: PieceInstance,
    slotIndex: number,
    event: { globalX: number; globalY: number }
  ): void {
    // 1. Hide the slot
    this.slotRenderer.hideSlot(slotIndex)

    const shape: Shape = piece.def.shape
    const shapeRows = shape.length
    const shapeCols = shape[0]?.length ?? 0

    // 2. Build drag graphics from piece shape at full CELL_SIZE
    const colorCtx = this.colorCtxMap[piece.def.color] ?? this.colorCtxMap[COLOR_FALLBACK]
    this.dragContainer.removeChildren()

    for (let r = 0; r < shapeRows; r++) {
      for (let c = 0; c < shapeCols; c++) {
        if (shape[r][c] === 1) {
          const g = new Graphics(colorCtx)
          g.x = c * STEP
          g.y = r * STEP
          this.dragContainer.addChild(g)
        }
      }
    }

    // 3. Set pivot to center of bounding box
    this.dragContainer.pivot.set(
      (shapeCols * STEP) / 2,
      (shapeRows * STEP) / 2
    )

    // 4. Set drag state
    this.dragging = { piece, slotIndex, shapeRows, shapeCols }

    // 5. Position at cursor
    this.dragContainer.x = event.globalX
    this.dragContainer.y = event.globalY

    // 6. Show drag container
    this.dragContainer.visible = true

    // 7. Scale-up tween: 0.65 -> 1.0 over 150ms with ease-out cubic
    const duration = 150
    let elapsed = 0
    this.dragContainer.scale.set(0.65)

    const scaleUp = (ticker: { deltaMS: number }) => {
      elapsed += ticker.deltaMS
      const t = Math.min(elapsed / duration, 1)
      // ease-out cubic: 1 - (1-t)^3
      const eased = 1 - Math.pow(1 - t, 3)
      const scale = 0.65 + (1.0 - 0.65) * eased
      this.dragContainer.scale.set(scale)

      if (t >= 1) {
        this.app.ticker.remove(scaleUp)
      }
    }
    this.app.ticker.add(scaleUp)
  }

  // ---------------------------------------------------------------------------
  // onDragMove
  // ---------------------------------------------------------------------------

  private onDragMove(event: { globalX: number; globalY: number }): void {
    if (!this.dragging) return

    // Duplicate move guard
    if (event.globalX === this.lastMoveX && event.globalY === this.lastMoveY) return
    this.lastMoveX = event.globalX
    this.lastMoveY = event.globalY

    // Move drag container to cursor
    this.dragContainer.x = event.globalX
    this.dragContainer.y = event.globalY

    // Calculate grid position relative to board container
    const local = this.boardRenderer.container.toLocal({ x: event.globalX, y: event.globalY })
    const { shapeRows, shapeCols, piece } = this.dragging

    const gridCol = Math.floor(local.x / STEP)
    const gridRow = Math.floor(local.y / STEP)
    const adjustedCol = gridCol - Math.floor(shapeCols / 2)
    const adjustedRow = gridRow - Math.floor(shapeRows / 2)

    // Check if cursor is near the board (within potential partial placement range)
    const boardLocalX = local.x
    const boardLocalY = local.y
    const boardPixels = 10 * STEP

    if (
      boardLocalX >= -STEP * shapeCols &&
      boardLocalX <= boardPixels + STEP * shapeCols &&
      boardLocalY >= -STEP * shapeRows &&
      boardLocalY <= boardPixels + STEP * shapeRows
    ) {
      const valid = canPlace(useGameStore.getState().board, piece.def, { row: adjustedRow, col: adjustedCol })
      this.boardRenderer.showGhost(piece.def.shape, { row: adjustedRow, col: adjustedCol }, valid)
    } else {
      this.boardRenderer.clearGhost()
    }
  }

  // ---------------------------------------------------------------------------
  // onDrop
  // ---------------------------------------------------------------------------

  private onDrop(event: { globalX: number; globalY: number }): void {
    if (!this.dragging) return

    const savedDragging = this.dragging
    this.dragging = null

    // Clear ghost FIRST before any state changes
    this.boardRenderer.clearGhost()

    const { piece, slotIndex, shapeCols, shapeRows } = savedDragging

    // Calculate grid position
    const local = this.boardRenderer.container.toLocal({ x: event.globalX, y: event.globalY })
    const gridCol = Math.floor(local.x / STEP)
    const gridRow = Math.floor(local.y / STEP)
    const adjustedCol = gridCol - Math.floor(shapeCols / 2)
    const adjustedRow = gridRow - Math.floor(shapeRows / 2)

    const dropPos: Position = { row: adjustedRow, col: adjustedCol }
    const valid = canPlace(useGameStore.getState().board, piece.def, dropPos)

    if (valid) {
      // Valid placement — dispatch to store
      useGameStore.getState().placePiece(piece, dropPos)

      // Hide and clear drag container
      this.dragContainer.removeChildren()
      this.dragContainer.visible = false

      // Trigger bounce on placed cells
      this.boardRenderer.triggerBounce(dropPos, piece.def.shape, this.app)
    } else {
      // Invalid drop — return piece to slot
      this.dragContainer.removeChildren()
      this.dragContainer.visible = false

      this.slotRenderer.showSlot(slotIndex)

      // Shake animation on slot container
      this.triggerShake(slotIndex)
    }
  }

  // ---------------------------------------------------------------------------
  // triggerShake — oscillating X translation on slot container
  // ---------------------------------------------------------------------------

  private triggerShake(slotIndex: number): void {
    const containers = this.slotRenderer.getSlotContainers()
    const container = containers[slotIndex]
    if (!container) return

    const amplitude = 6
    const cycles = 4
    const duration = 400
    let elapsed = 0
    const originX = container.x

    const shake = (ticker: { deltaMS: number }) => {
      elapsed += ticker.deltaMS
      const t = Math.min(elapsed / duration, 1)
      // Decaying oscillation
      const decay = 1 - t
      const offsetX = amplitude * decay * Math.sin((t * cycles * Math.PI * 2))
      container.x = originX + offsetX

      if (t >= 1) {
        container.x = originX
        this.app.ticker.remove(shake)
      }
    }
    this.app.ticker.add(shake)
  }

  // ---------------------------------------------------------------------------
  // destroy
  // ---------------------------------------------------------------------------

  destroy(): void {
    // Remove stage listeners
    this.app.stage.off('globalpointermove', this.onDragMove, this)
    this.app.stage.off('pointerup', this.onDrop, this)
    this.app.stage.off('pointerupoutside', this.onDrop, this)

    // Remove slot pointerdown listeners
    this.detachSlotListeners()

    // Unsubscribe from store
    if (this.unsubPieces) {
      this.unsubPieces()
      this.unsubPieces = null
    }

    // Destroy drag container and graphics contexts
    this.dragContainer.removeChildren()
    this.app.stage.removeChild(this.dragContainer)
    this.dragContainer.destroy()

    for (const ctx of Object.values(this.colorCtxMap)) {
      ctx.destroy()
    }
  }
}
