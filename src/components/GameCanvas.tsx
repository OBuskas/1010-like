import '../game/pixi/PixiApp' // side-effect: registers extend() for <pixiContainer> etc.

import { Application, useApplication } from '@pixi/react'
import { initDevtools } from '@pixi/devtools'
import { useRef, useState, useEffect } from 'react'

import { useGameStore } from '../store/gameStore'
import { BoardRenderer, BOARD_PIXEL_SIZE } from '../game/pixi/BoardRenderer'
import { PieceSlotRenderer, SLOT_STEP } from '../game/pixi/PieceSlotRenderer'
import { DragController } from '../game/pixi/DragController'

// ----------------------------------------------------------------------------
// GameScene — child component so useApplication() is inside <Application>
// ----------------------------------------------------------------------------

function GameScene() {
  const { app } = useApplication()

  useEffect(() => {
    // -------------------------------------------------------------------------
    // Board renderer
    // -------------------------------------------------------------------------
    const boardRenderer = new BoardRenderer()

    // Center board+slots group on the canvas
    const SLOT_PANEL_WIDTH = 5 * SLOT_STEP
    const SLOT_GAP_PX = 24
    const totalWidth = BOARD_PIXEL_SIZE + SLOT_GAP_PX + SLOT_PANEL_WIDTH
    boardRenderer.container.x = Math.floor((app.screen.width - totalWidth) / 2)
    boardRenderer.container.y = Math.floor((app.screen.height - BOARD_PIXEL_SIZE) / 2)

    app.stage.addChild(boardRenderer.container)

    // Initial draw from current store state
    boardRenderer.draw(useGameStore.getState().board)

    // Subscribe to board changes — only dirty cells update
    const unsubBoard = useGameStore.subscribe(
      (state) => state.board,
      (board) => boardRenderer.draw(board)
    )

    // Subscribe to lastClear — trigger flash on cleared rows/cols
    const unsubClear = useGameStore.subscribe(
      (state) => state.lastClear,
      (lastClear) => {
        if (lastClear) {
          const lineCount = lastClear.rows.length + lastClear.cols.length
          const isCombo = lineCount >= 2
          boardRenderer.triggerFlash(
            lastClear.rows,
            lastClear.cols,
            isCombo ? 250 : 150,
            app
          )
        }
      }
    )

    // -------------------------------------------------------------------------
    // Piece slot renderer — positioned to the right of the board
    // -------------------------------------------------------------------------
    const slotRenderer = new PieceSlotRenderer()

    // Position slots to the right of the board with 24px gap
    slotRenderer.container.x = boardRenderer.container.x + BOARD_PIXEL_SIZE + 24
    // Vertically center the slot panel relative to the board
    const slotPanelHeight = slotRenderer.container.getBounds().height
    slotRenderer.container.y = boardRenderer.container.y + Math.floor((BOARD_PIXEL_SIZE - slotPanelHeight) / 2)

    app.stage.addChild(slotRenderer.container)

    // Initial draw of slot pieces
    slotRenderer.draw(useGameStore.getState().currentPieces)

    // Subscribe to currentPieces changes
    const unsubPieces = useGameStore.subscribe(
      (state) => state.currentPieces,
      (pieces) => slotRenderer.draw(pieces)
    )

    // -------------------------------------------------------------------------
    // Drag controller — wires pointer events between slots and board
    // -------------------------------------------------------------------------
    const dragController = new DragController(app, boardRenderer, slotRenderer)

    return () => {
      unsubBoard()
      unsubClear()
      unsubPieces()

      dragController.destroy()

      app.stage.removeChild(slotRenderer.container)
      slotRenderer.destroy()

      app.stage.removeChild(boardRenderer.container)
      boardRenderer.destroy()
    }
  }, [app])

  return <pixiContainer />
}

// ----------------------------------------------------------------------------
// GameCanvas — Application wrapper with StrictMode-safe onInit gate
// ----------------------------------------------------------------------------

export function GameCanvas() {
  const parentRef = useRef<HTMLDivElement>(null)
  const [pixiReady, setPixiReady] = useState(false)

  return (
    <div ref={parentRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Application
        resizeTo={parentRef}
        background={0x0D0D1A}
        onInit={(app) => {
          if (import.meta.env.DEV) {
            initDevtools({ app })
          }
          setPixiReady(true)
        }}
      >
        {pixiReady && <GameScene />}
      </Application>
    </div>
  )
}

export default GameCanvas
