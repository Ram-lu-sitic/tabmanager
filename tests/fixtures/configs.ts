/**
 * Config Fixtures
 * Predefined configuration data for testing
 */

import type { TabManagerConfig, VirtualizationConfig } from '@/types/config'

/**
 * Default config (matches production defaults)
 */
export const DEFAULT_CONFIG: TabManagerConfig = {
  maxTabs: 20,
  defaultAllowSleep: true,
}

/**
 * Config with low limit for testing limits
 */
export const LIMITED_CONFIG: TabManagerConfig = {
  maxTabs: 5,
  defaultAllowSleep: true,
}

/**
 * Config with sleep disabled
 */
export const NO_SLEEP_CONFIG: TabManagerConfig = {
  maxTabs: 20,
  defaultAllowSleep: false,
}

/**
 * Default virtualization config
 */
export const VIRTUALIZATION_CONFIG: VirtualizationConfig = {
  enabled: true,
  inactivityTimeout: 600000, // 10 minutes
  maxActiveTabs: 10,
  excludePinned: true,
  captureScreenshot: true,
}

/**
 * Config with virtualization enabled
 */
export const CONFIG_WITH_VIRTUALIZATION: TabManagerConfig = {
  maxTabs: 20,
  defaultAllowSleep: true,
  virtualization: VIRTUALIZATION_CONFIG,
}

/**
 * Aggressive virtualization config (for testing)
 */
export const AGGRESSIVE_VIRTUALIZATION_CONFIG: VirtualizationConfig = {
  enabled: true,
  inactivityTimeout: 60000, // 1 minute
  maxActiveTabs: 3,
  excludePinned: false,
  captureScreenshot: false,
}

/**
 * Collection of common config fixtures
 */
export const COMMON_CONFIGS = {
  DEFAULT: DEFAULT_CONFIG,
  LIMITED: LIMITED_CONFIG,
  NO_SLEEP: NO_SLEEP_CONFIG,
  WITH_VIRTUALIZATION: CONFIG_WITH_VIRTUALIZATION,
} as const
