import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {} from '@redux-devtools/extension'

const LS_KEY = '1010-highScore'

interface ScoreState {
  score: number
  highScore: number
}

interface ScoreActions {
  addPoints: (pts: number) => void
  resetScore: () => void
  loadHighScore: () => void
  saveHighScore: () => void
}

export type ScoreStore = ScoreState & ScoreActions

export const useScoreStore = create<ScoreStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      score: 0,
      highScore: 0,

      addPoints(pts: number) {
        set(state => {
          const newScore = state.score + pts
          const newHighScore = Math.max(state.highScore, newScore)
          return { score: newScore, highScore: newHighScore }
        })
      },

      resetScore() {
        set(state => ({ score: 0, highScore: state.highScore }))
      },

      loadHighScore() {
        const raw = globalThis.localStorage?.getItem(LS_KEY)
        if (raw !== null && raw !== undefined) {
          const parsed = parseInt(raw, 10)
          if (!isNaN(parsed)) {
            set({ highScore: parsed })
          }
        }
      },

      saveHighScore() {
        const { highScore } = get()
        globalThis.localStorage?.setItem(LS_KEY, String(highScore))
      },
    })),
    { name: 'scoreStore' }
  )
)
