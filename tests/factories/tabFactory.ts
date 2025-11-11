/**
 * Tab Factory Functions
 * Utility functions to create mock Tab objects for testing
 */

import type { Tab } from '@/types/tab'

/**
 * Base timestamp for consistent testing
 */
const BASE_TIMESTAMP = 1700000000000

/**
 * Counter for generating unique IDs
 */
let idCounter = 0

/**
 * Generate a unique tab ID
 */
const generateTabId = (): string => {
  idCounter += 1
  return `test-tab-${idCounter}-${Date.now()}`
}

/**
 * Reset the ID counter (useful in beforeEach)
 */
export const resetTabIdCounter = (): void => {
  idCounter = 0
}

/**
 * Create a mock Tab with default values
 */
export const createMockTab = (overrides?: Partial<Tab>): Tab => ({
  id: generateTabId(),
  url: 'https://example.com',
  title: 'Example Tab',
  icon: '📄',
  pinned: false,
  sleeping: false,
  virtualized: false,
  lastActiveTime: BASE_TIMESTAMP,
  loading: false,
  error: false,
  timestamp: BASE_TIMESTAMP,
  ...overrides,
})

/**
 * Create a list of mock tabs
 */
export const createMockTabList = (count: number, baseOverrides?: Partial<Tab>): Tab[] => {
  return Array.from({ length: count }, (_, index) =>
    createMockTab({
      url: `https://example.com/${index}`,
      title: `Tab ${index + 1}`,
      ...baseOverrides,
    })
  )
}

/**
 * Create a virtualized tab
 */
export const createVirtualizedTab = (overrides?: Partial<Tab>): Tab =>
  createMockTab({
    virtualized: true,
    sleeping: false,
    savedState: {
      url: overrides?.url || 'https://example.com',
      title: overrides?.title || 'Virtualized Tab',
      timestamp: BASE_TIMESTAMP,
      scrollPosition: { x: 0, y: 100 },
      screenshot: 'data:image/png;base64,mock',
    },
    ...overrides,
  })

/**
 * Create a sleeping tab
 */
export const createSleepingTab = (overrides?: Partial<Tab>): Tab =>
  createMockTab({
    sleeping: true,
    virtualized: false,
    lastActiveTime: BASE_TIMESTAMP - 5 * 60 * 1000, // 5 minutes ago
    ...overrides,
  })

/**
 * Create a pinned tab
 */
export const createPinnedTab = (overrides?: Partial<Tab>): Tab =>
  createMockTab({
    pinned: true,
    ...overrides,
  })

/**
 * Create an active tab (recently active)
 */
export const createActiveTab = (overrides?: Partial<Tab>): Tab =>
  createMockTab({
    sleeping: false,
    virtualized: false,
    lastActiveTime: Date.now(),
    ...overrides,
  })

/**
 * Create an inactive tab (old lastActiveTime)
 */
export const createInactiveTab = (minutesInactive = 10, overrides?: Partial<Tab>): Tab =>
  createMockTab({
    lastActiveTime: Date.now() - minutesInactive * 60 * 1000,
    ...overrides,
  })

/**
 * Create a loading tab
 */
export const createLoadingTab = (overrides?: Partial<Tab>): Tab =>
  createMockTab({
    loading: true,
    error: false,
    ...overrides,
  })

/**
 * Create an error tab
 */
export const createErrorTab = (overrides?: Partial<Tab>): Tab =>
  createMockTab({
    loading: false,
    error: true,
    ...overrides,
  })
