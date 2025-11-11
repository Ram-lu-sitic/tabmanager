/**
 * Config Factory Functions
 * Utility functions to create mock TabManagerConfig objects for testing
 */

import type { TabManagerConfig, VirtualizationConfig } from '@/types/config'

/**
 * Create a mock TabManagerConfig with default values
 */
export const createMockConfig = (overrides?: Partial<TabManagerConfig>): TabManagerConfig => ({
  maxTabs: 20,
  defaultAllowSleep: true,
  ...overrides,
})

/**
 * Create a config with custom max tabs
 */
export const createLimitedConfig = (maxTabs: number): TabManagerConfig =>
  createMockConfig({ maxTabs })

/**
 * Create a config with sleep disabled
 */
export const createNoSleepConfig = (): TabManagerConfig =>
  createMockConfig({ defaultAllowSleep: false })

/**
 * Create a virtualization config
 */
export const createVirtualizationConfig = (
  overrides?: Partial<VirtualizationConfig>
): VirtualizationConfig => ({
  enabled: true,
  inactivityTimeout: 600000, // 10 minutes
  maxActiveTabs: 10,
  excludePinned: true,
  captureScreenshot: true,
  ...overrides,
})

/**
 * Create a config with virtualization enabled
 */
export const createConfigWithVirtualization = (
  virtualizationOverrides?: Partial<VirtualizationConfig>
): TabManagerConfig =>
  createMockConfig({
    virtualization: createVirtualizationConfig(virtualizationOverrides),
  })

/**
 * Create a minimal config (for quick tests)
 */
export const createMinimalConfig = (): TabManagerConfig => ({
  maxTabs: 5,
  defaultAllowSleep: false,
})
