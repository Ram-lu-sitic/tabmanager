/**
 * Async Helper Functions
 * Utilities for handling async operations in tests
 */

import { act } from '@testing-library/react'

/**
 * Wait for next tick (Promise resolution)
 * Useful for waiting for state updates
 */
export const waitForNextTick = async (): Promise<void> => {
  await act(async () => {
    await Promise.resolve()
  })
}

/**
 * Wait for multiple ticks
 * @param ticks - Number of ticks to wait
 */
export const waitForTicks = async (ticks: number): Promise<void> => {
  for (let i = 0; i < ticks; i++) {
    await waitForNextTick()
  }
}

/**
 * Flush all pending promises
 * Useful for ensuring all async operations complete
 */
export const flushPromises = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => setImmediate(resolve))
  })
}

/**
 * Wait for a condition to be true
 * Alternative to waitFor that's more explicit
 *
 * @param condition - Function that returns true when condition is met
 * @param timeout - Max time to wait in ms (default: 1000)
 * @param interval - Check interval in ms (default: 50)
 */
export const waitForCondition = async (
  condition: () => boolean,
  timeout = 1000,
  interval = 50
): Promise<void> => {
  const startTime = Date.now()

  while (!condition()) {
    if (Date.now() - startTime > timeout) {
      throw new Error(`Condition not met within ${timeout}ms`)
    }
    await new Promise((resolve) => setTimeout(resolve, interval))
  }
}

/**
 * Create a deferred promise for manual resolution
 * Useful for testing async flows
 *
 * @example
 * const deferred = createDeferred<string>()
 * myAsyncFunction().then(deferred.resolve)
 * await deferred.promise
 */
export const createDeferred = <T>(): {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason?: unknown) => void
} => {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void

  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}
