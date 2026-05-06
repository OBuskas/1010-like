# 1010! Puzzle Game

A web-based recreation of the classic **1010!** puzzle game. Drag pieces onto a 10×10 grid, complete rows and columns to clear them, and keep playing until no moves remain. Built with a modern React + PixiJS stack for smooth 2D rendering and a satisfying neon arcade feel.

![Theme](https://img.shields.io/badge/theme-neon%20arcade-00E5FF)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![PixiJS](https://img.shields.io/badge/PixiJS-8-E91E63)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)

---

## Play the Game

```bash
pnpm install
pnpm dev
```

Then open `http://localhost:5173` in your browser.

### Controls

- **Drag & drop** pieces from the right-side slot onto the board
- Green ghost = valid placement, red ghost = invalid
- Complete a full row or column to clear it automatically
- Score points for each piece placed and bonus points for cleared lines
- Game ends when none of the 3 available pieces fit on the board

---

## How It Works

### Game Rules (1010!)

- Board size: **10×10**
- Each round gives you **3 random pieces**
- Place all 3 to get a new batch
- **No piece rotation** — this is core to the puzzle
- Clearing multiple lines at once triggers a **combo** with a 1.5× multiplier
- Difficulty scales automatically as your score grows, affecting which pieces spawn more often

### Piece Catalog

The game includes **25 unique pieces** across 6 categories:

| Category | Pieces | Color |
|----------|--------|-------|
| 1×1, 2×2, 3×3 Squares | 3 | Yellow `#FFD600` |
| Horizontal Lines (2–6) | 5 | Purple `#7B2FBE` |
| Vertical Lines (2–6) | 5 | Purple `#7B2FBE` |
| L-Shapes (2, 3, 4 cells) | 12 | Cyan `#00E5FF` |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI Framework | React 19 + TypeScript 5 |
| Game Renderer | PixiJS 8 (WebGL 2D) |
| React ↔ Pixi Bridge | `@pixi/react` 8 |
| State Management | Zustand 4 |
| Build Tool | Vite 5 |
| Test Runner | Vitest 1 |

---

## Architecture

The codebase is split into four strict layers:

```
┌─────────────────────────────────────────┐
│  React Components (HUD, Overlays, UI)   │
├─────────────────────────────────────────┤
│  PixiJS Renderers (Board, Slots, Drag)  │
├─────────────────────────────────────────┤
│  Zustand Stores (Game State, Score)     │
├─────────────────────────────────────────┤
│  Pure TypeScript Engine (Logic, Rules)  │
└─────────────────────────────────────────┘
```

- **Engine** (`src/game/engine/`) — Pure game logic with zero framework dependencies. Handles board validation, line clearing, scoring, piece spawning, and difficulty curves. Fully unit-testable without a browser.
- **Stores** (`src/store/`) — Zustand stores coordinate state mutations. The game store orchestrates placement → line detection → scoring → batch spawning in a single action.
- **PixiJS Layer** (`src/game/pixi/`) — Canvas rendering and input handling. Uses a "mutation-only" pattern: 100 board cell graphics are created once and only their `context` (color) is swapped when state changes.
- **React UI** (`src/components/`) — Overlay components for the HUD, game-over screen, and a development panel.

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Vite dev server with HMR |
| `pnpm build` | Type-check and build for production |
| `pnpm preview` | Preview the production build locally |
| `pnpm test` | Run the Vitest test suite |

---

## Testing

Run the full test suite with:

```bash
pnpm test
```

The **engine layer** is pure TypeScript with zero browser dependencies — those tests run in Node without any DOM. The suite also covers Zustand store behavior (with a localStorage mock) and piece catalog integrity.

Tests cover:
- Board creation, placement validation, and immutability
- Line and column detection/clearing
- Score calculation with combo multipliers
- Difficulty thresholds
- Weighted piece spawning and catalog integrity
- Zustand store behavior (game flow, score persistence)

---

## Project Roadmap

| Phase | Status | Description |
|-------|--------|-------------|
| 1 — Engine | ✅ | Pure TS game logic: 25 pieces, scoring, difficulty |
| 2 — Bootstrap | ✅ | PixiJS canvas + Zustand infrastructure |
| 3 — Board Rendering | ✅ | Neon 10×10 grid with real-time cell updates |
| 4 — Pieces & Drag-Drop | ✅ | 3-piece batch, full drag with ghost preview |
| 5 — Game Loop | ✅ | Line clear, scoring, game over, HUD, persistence |
| 6 — Animations | 🚧 | Bounce, flash, particles, game-over fade *(in progress)* |

### Deferred (v2)
- Sound effects and music
- Touch/mobile polish
- Menu screen and tutorial
- Online leaderboard

---

## Design & Theme

- **Visual identity**: Neon arcade — dark background (`#0D0D1A`), vibrant piece colors, subtle glow effects
- **Typography**: Orbitron (display / HUD), IBM Plex Mono (UI / dev panel)
- **Fonts loaded via** Google Fonts CDN in `index.css`

---

## License

Personal project — built for fun. Not affiliated with Gram Games or the original 1010! mobile game.
