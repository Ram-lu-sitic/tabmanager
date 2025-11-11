/**
 * Store Factory Functions
 * Utility functions to create mock store states for testing
 */

import type { TabStore } from '@/store/types'
import type { Tab } from '@/types/tab'
import { createMockConfig } from './configFactory'

/**
 * Create a mock TabStore initial state
 */
export const createMockStoreState = (overrides?: Partial<TabStore>): Partial<TabStore> => ({
  tabs: [],
  activeTabId: null,
  config: createMockConfig(),
  lastError: null,
  ...overrides,
})

/**
 * Create a store state with tabs
 */
export const createStoreWithTabs = (tabs: Tab[], activeTabId?: string | null): Partial<TabStore> =>
  createMockStoreState({
    tabs,
    activeTabId: activeTabId ?? (tabs.length > 0 ? tabs[0].id : null),
  })

/**
 * Create a store state at max limit
 */
export const createStoreAtLimit = (maxTabs: number, tabs: Tab[]): Partial<TabStore> =>
  createMockStoreState({
    tabs: tabs.slice(0, maxTabs),
    config: createMockConfig({ maxTabs }),
  })
