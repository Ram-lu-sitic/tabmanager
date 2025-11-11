/**
 * Test Factories
 * Centralized export of all factory functions
 */

// Tab factories
export {
  createMockTab,
  createMockTabList,
  createVirtualizedTab,
  createSleepingTab,
  createPinnedTab,
  createActiveTab,
  createInactiveTab,
  createLoadingTab,
  createErrorTab,
  resetTabIdCounter,
} from './tabFactory'

// Config factories
export {
  createMockConfig,
  createLimitedConfig,
  createNoSleepConfig,
  createVirtualizationConfig,
  createConfigWithVirtualization,
  createMinimalConfig,
} from './configFactory'

// Store factories
export { createMockStoreState, createStoreWithTabs, createStoreAtLimit } from './storeFactory'
