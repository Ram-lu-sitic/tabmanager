/**
 * Store Helper Functions
 * Utilities for working with Zustand stores in tests
 */

import { beforeEach, afterEach } from 'vitest'
import { useTabStore, useActivityStore } from '@/store'
import { createMockConfig } from '../factories/configFactory'

/**
 * Reset all Zustand stores to initial state
 */
export const resetAllStores = (): void => {
  // Reset tab store
  useTabStore.setState({
    tabs: [],
    activeTabId: null,
    config: createMockConfig(),
    lastError: null,
  })

  // Reset activity store
  useActivityStore.getState().clearAll()
}

/**
 * Setup store test with automatic reset
 * Use this at the top of your describe block
 *
 * @example
 * describe('Store Test', () => {
 *   setupStoreTest()
 *
 *   it('should have clean state', () => {
 *     const { tabs } = useTabStore.getState()
 *     expect(tabs).toHaveLength(0)
 *   })
 * })
 */
export const setupStoreTest = (): void => {
  beforeEach(() => {
    resetAllStores()
  })

  afterEach(() => {
    resetAllStores()
  })
}

/**
 * Get current tab store state
 */
export const getTabStoreState = () => useTabStore.getState()

/**
 * Get current activity store state
 */
export const getActivityStoreState = () => useActivityStore.getState()

/**
 * Set tab store state (for test setup)
 */
export const setTabStoreState = (state: Partial<ReturnType<typeof useTabStore.getState>>) => {
  useTabStore.setState(state)
}
