import { describe, it, expect, beforeEach } from 'vitest'
import { useScoreStore } from '../../store/scoreStore'

// Simple localStorage mock for node environment
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

// Assign mock to globalThis for node environment
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

describe('scoreStore', () => {
  beforeEach(() => {
    useScoreStore.setState({ score: 0, highScore: 0 })
    localStorageMock.clear()
  })

  describe('addPoints', () => {
    it('increments score from 0', () => {
      useScoreStore.getState().addPoints(10)
      expect(useScoreStore.getState().score).toBe(10)
    })

    it('accumulates multiple calls', () => {
      useScoreStore.getState().addPoints(10)
      useScoreStore.getState().addPoints(5)
      expect(useScoreStore.getState().score).toBe(15)
    })

    it('updates highScore when score exceeds it', () => {
      useScoreStore.getState().addPoints(20)
      expect(useScoreStore.getState().highScore).toBe(20)
    })

    it('preserves highScore after resetScore then lower score', () => {
      useScoreStore.getState().addPoints(20)
      useScoreStore.getState().resetScore()
      useScoreStore.getState().addPoints(5)
      expect(useScoreStore.getState().highScore).toBe(20)
      expect(useScoreStore.getState().score).toBe(5)
    })
  })

  describe('resetScore', () => {
    it('resets score to 0', () => {
      useScoreStore.getState().addPoints(50)
      useScoreStore.getState().resetScore()
      expect(useScoreStore.getState().score).toBe(0)
    })

    it('does not reset highScore', () => {
      useScoreStore.getState().addPoints(50)
      useScoreStore.getState().resetScore()
      expect(useScoreStore.getState().highScore).toBe(50)
    })
  })

  describe('loadHighScore / saveHighScore', () => {
    it('round-trips through localStorage', () => {
      // Set highScore to 100, then save
      useScoreStore.setState({ score: 0, highScore: 100 })
      useScoreStore.getState().saveHighScore()

      // Reset to 0, then load
      useScoreStore.setState({ score: 0, highScore: 0 })
      useScoreStore.getState().loadHighScore()

      expect(useScoreStore.getState().highScore).toBe(100)
    })

    it('loadHighScore does nothing if key missing', () => {
      useScoreStore.getState().loadHighScore()
      expect(useScoreStore.getState().highScore).toBe(0)
    })

    it('saveHighScore writes current highScore to localStorage', () => {
      useScoreStore.setState({ score: 0, highScore: 75 })
      useScoreStore.getState().saveHighScore()
      expect(localStorageMock.getItem('1010-highScore')).toBe('75')
    })
  })
})
