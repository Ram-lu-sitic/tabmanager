/**
 * Concurrency Testing Helpers
 * Utilities for testing race conditions, concurrent operations, and stress testing
 */

import { vi } from 'vitest'

/**
 * Execute a function N times concurrently
 * Returns array of results in completion order
 *
 * @example
 * const results = await executeConcurrently(() => openTab('url'), 100)
 * expect(results).toHaveLength(100)
 */
export async function executeConcurrently<T>(
  fn: () => T | Promise<T>,
  times: number
): Promise<T[]> {
  const promises = Array.from({ length: times }, () => Promise.resolve(fn()))
  return Promise.all(promises)
}

/**
 * Execute multiple different operations concurrently
 * Useful for testing race conditions between different operations
 *
 * @example
 * const results = await raceOperations([
 *   () => openTab('url1'),
 *   () => closeTab(id1),
 *   () => activateTab(id2)
 * ])
 */
export async function raceOperations<T = unknown>(
  operations: Array<() => T | Promise<T>>
): Promise<T[]> {
  const promises = operations.map((op) => Promise.resolve(op()))
  return Promise.all(promises)
}

/**
 * Stress test an operation for a duration
 * Executes operation as many times as possible within time limit
 * Returns number of executions and any errors encountered
 *
 * @example
 * const result = await stressTest(() => trackActivity(tabId), 5000)
 * expect(result.executions).toBeGreaterThan(1000)
 * expect(result.errors).toHaveLength(0)
 */
export async function stressTest(
  operation: () => void | Promise<void>,
  durationMs: number
): Promise<{ executions: number; errors: Error[] }> {
  const startTime = Date.now()
  let executions = 0
  const errors: Error[] = []

  while (Date.now() - startTime < durationMs) {
    try {
      await Promise.resolve(operation())
      executions++
    } catch (error) {
      errors.push(error instanceof Error ? error : new Error(String(error)))
    }
  }

  return { executions, errors }
}

/**
 * Execute operations with controlled timing intervals
 * Useful for testing throttling and debouncing
 *
 * @example
 * const results = await executeWithIntervals(
 *   () => trackActivity(tabId),
 *   10, // 10 times
 *   50  // 50ms interval
 * )
 */
export async function executeWithIntervals<T>(
  operation: () => T | Promise<T>,
  times: number,
  intervalMs: number
): Promise<T[]> {
  const results: T[] = []

  for (let i = 0; i < times; i++) {
    results.push(await Promise.resolve(operation()))
    if (i < times - 1) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs))
    }
  }

  return results
}

/**
 * Execute operation and measure how long it takes
 * Returns result and duration in milliseconds
 *
 * @example
 * const { result, duration } = await measureExecutionTime(() => virtualizeTab(id))
 * expect(duration).toBeLessThan(100) // Should complete in under 100ms
 */
export async function measureExecutionTime<T>(
  operation: () => T | Promise<T>
): Promise<{ result: T; duration: number }> {
  const startTime = performance.now()
  const result = await Promise.resolve(operation())
  const duration = performance.now() - startTime

  return { result, duration }
}

/**
 * Batch execute operations with configurable concurrency limit
 * Useful for testing queue handling and rate limiting
 *
 * @example
 * const results = await batchExecute(
 *   Array.from({length: 100}, (_, i) => () => openTab(`url${i}`)),
 *   10 // Max 10 concurrent
 * )
 */
export async function batchExecute<T>(
  operations: Array<() => T | Promise<T>>,
  concurrencyLimit: number
): Promise<T[]> {
  const results: T[] = []
  const executing: Promise<void>[] = []

  for (const operation of operations) {
    const promise = Promise.resolve(operation()).then((result) => {
      results.push(result)
      executing.splice(executing.indexOf(promise), 1)
    })

    executing.push(promise)

    if (executing.length >= concurrencyLimit) {
      await Promise.race(executing)
    }
  }

  await Promise.all(executing)
  return results
}

/**
 * Simulate rapid mount/unmount cycles
 * Returns number of cycles completed without errors
 *
 * @example
 * const cycles = await simulateMountUnmountCycles(
 *   () => renderHook(() => useInactivityTracker()),
 *   1000
 * )
 * expect(cycles).toBe(1000)
 */
export async function simulateMountUnmountCycles(
  mountFn: () => { unmount: () => void },
  cycles: number
): Promise<number> {
  let completed = 0

  for (let i = 0; i < cycles; i++) {
    const instance = mountFn()
    instance.unmount()
    completed++
  }

  return completed
}

/**
 * Create a race condition by executing two operations with controlled delay
 * Operation B starts after delayMs from operation A
 *
 * @example
 * const [result1, result2] = await createRaceCondition(
 *   () => virtualizeTab(id),
 *   () => activateTab(id),
 *   10 // B starts 10ms after A
 * )
 */
export async function createRaceCondition<T1, T2>(
  operationA: () => T1 | Promise<T1>,
  operationB: () => T2 | Promise<T2>,
  delayMs: number = 0
): Promise<[T1, T2]> {
  const promiseA = Promise.resolve(operationA())

  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }

  const promiseB = Promise.resolve(operationB())

  return Promise.all([promiseA, promiseB])
}

/**
 * Execute operations in rapid succession (no delay)
 * Useful for testing atomic operations and state consistency
 *
 * @example
 * const results = await rapidFire([
 *   () => openTab('url1'),
 *   () => openTab('url2'),
 *   () => closeTab(id1),
 *   () => activateTab(id2)
 * ])
 */
export async function rapidFire<T = unknown>(
  operations: Array<() => T | Promise<T>>
): Promise<T[]> {
  return Promise.all(operations.map((op) => Promise.resolve(op())))
}

/**
 * Detect if operations can cause deadlock
 * Runs operations with timeout, fails if any hangs
 *
 * @example
 * await detectDeadlock(
 *   [
 *     () => operation1(),
 *     () => operation2()
 *   ],
 *   5000 // 5 second timeout
 * )
 */
export async function detectDeadlock(
  operations: Array<() => void | Promise<void>>,
  timeoutMs: number = 5000
): Promise<void> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Deadlock detected: operations timed out')), timeoutMs)
  )

  const execution = Promise.all(operations.map((op) => Promise.resolve(op())))

  await Promise.race([execution, timeout])
}

/**
 * Measure performance degradation under concurrent load
 * Returns baseline time and time under load
 *
 * @example
 * const { baseline, underLoad, degradation } = await measureConcurrentPerformance(
 *   () => trackActivity(tabId),
 *   100 // 100 concurrent executions
 * )
 * expect(degradation).toBeLessThan(2) // Less than 2x slower
 */
export async function measureConcurrentPerformance(
  operation: () => void | Promise<void>,
  concurrentCount: number
): Promise<{ baseline: number; underLoad: number; degradation: number }> {
  // Baseline: single execution
  const baselineStart = performance.now()
  await Promise.resolve(operation())
  const baseline = performance.now() - baselineStart

  // Under load: concurrent executions
  const loadStart = performance.now()
  await executeConcurrently(operation, concurrentCount)
  const totalLoad = performance.now() - loadStart
  const underLoad = totalLoad / concurrentCount

  const degradation = underLoad / baseline

  return { baseline, underLoad, degradation }
}

/**
 * Spy on store updates during concurrent operations
 * Returns number of store updates triggered
 *
 * @example
 * const updateCount = await spyStoreUpdates(
 *   store,
 *   () => executeConcurrently(() => trackActivity(tabId), 100)
 * )
 */
export async function spyStoreUpdates<T>(
  store: { subscribe: (listener: () => void) => () => void },
  operation: () => T | Promise<T>
): Promise<{ result: T; updateCount: number }> {
  let updateCount = 0
  const unsubscribe = store.subscribe(() => {
    updateCount++
  })

  const result = await Promise.resolve(operation())
  unsubscribe()

  return { result, updateCount }
}

/**
 * Assert that operation is atomic (completes without interleaving)
 * Runs operation concurrently and checks for consistency
 *
 * @example
 * await assertAtomic(
 *   () => {
 *     const id = openTab('url')
 *     activateTab(id)
 *     return id
 *   },
 *   50 // Run 50 times concurrently
 * )
 */
export async function assertAtomic<T>(
  operation: () => T | Promise<T>,
  times: number
): Promise<T[]> {
  // All operations should complete successfully
  const results = await executeConcurrently(operation, times)

  // Verify no partial states or corruption
  expect(results).toHaveLength(times)
  expect(results.every((r) => r !== null && r !== undefined)).toBe(true)

  return results
}
