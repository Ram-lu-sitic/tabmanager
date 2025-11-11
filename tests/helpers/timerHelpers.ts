/**
 * Timer Helper Functions
 * Utilities for working with fake timers in tests
 */

import { vi, beforeEach, afterEach } from 'vitest'
import { act } from '@testing-library/react'

/**
 * Setup fake timers in beforeEach and restore in afterEach
 * Use this at the top of your describe block
 *
 * @example
 * describe('My Test', () => {
 *   setupFakeTimers()
 *
 *   it('should work with fake timers', () => {
 *     advanceTime(5000)
 *   })
 * })
 */
export const setupFakeTimers = (): void => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })
}

/**
 * Advance timers by specified milliseconds
 * Automatically wraps in act() for React components
 *
 * @param ms - Milliseconds to advance
 */
export const advanceTime = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/**
 * Set a specific mock time
 * Useful for deterministic time-based tests
 *
 * @param time - Unix timestamp or Date object
 */
export const setMockTime = (time: number | Date): void => {
  const timestamp = typeof time === 'number' ? time : time.getTime()
  vi.setSystemTime(timestamp)
}

/**
 * Run all pending timers
 */
export const runAllTimers = (): void => {
  act(() => {
    vi.runAllTimers()
  })
}

/**
 * Run only currently pending timers
 */
export const runOnlyPendingTimers = (): void => {
  act(() => {
    vi.runOnlyPendingTimers()
  })
}

/**
 * Common time constants (in milliseconds)
 */
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  FIVE_MINUTES: 5 * 60 * 1000,
  TEN_MINUTES: 10 * 60 * 1000,
  HOUR: 60 * 60 * 1000,
} as const
