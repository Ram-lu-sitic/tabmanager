/**
 * Time utilities for testable Date.now() abstraction
 * This allows mocking time in tests while keeping production code simple
 */

/**
 * Get current timestamp
 * @returns Current time in milliseconds since epoch
 */
export const now = (): number => Date.now()
