/**
 * useTabManager Hook
 * Consumer-facing API for TabManager functionality
 * Wrapper around Zustand store with convenient methods
 */

import { useTabStore } from '@/store'
import type { TabLimitStatus } from '@/store/types'
import type { TabManagerConfig } from '@/types/config'
import type { CloseTabResult, OpenTabResult, UpdateTabResult } from '@/types/result'
import type { Tab, TabConfig } from '@/types/tab'

/**
 * Main hook for consumers to interact with TabManager
 * Provides all tab operations, state, and utilities
 *
 * @example
 * ```typescript
 * function MyComponent() {
 *   const {
 *     tabs,
 *     activeTabId,
 *     openTab,
 *     closeTab,
 *     activateTab
 *   } = useTabManager()
 *
 *   const handleOpen = () => {
 *     const result = openTab('https://example.com', 'Example')
 *     if (!result.success) {
 *       console.error(result.error)
 *     }
 *   }
 * }
 * ```
 */
export function useTabManager() {
  // State selectors
  const tabs = useTabStore((state) => state.tabs)
  const activeTabId = useTabStore((state) => state.activeTabId)
  const config = useTabStore((state) => state.config)
  const lastError = useTabStore((state) => state.lastError)

  // CRUD operations
  const openTab = useTabStore((state) => state.openTab)
  const closeTab = useTabStore((state) => state.closeTab)
  const closeAllTabs = useTabStore((state) => state.closeAllTabs)
  const closeAllExceptActive = useTabStore((state) => state.closeAllExceptActive)
  const activateTab = useTabStore((state) => state.activateTab)
  const updateTab = useTabStore((state) => state.updateTab)

  // State operations
  const pinTab = useTabStore((state) => state.pinTab)
  const unpinTab = useTabStore((state) => state.unpinTab)
  const sleepTab = useTabStore((state) => state.sleepTab)
  const wakeTab = useTabStore((state) => state.wakeTab)

  // Virtualization operations
  const virtualizeTab = useTabStore((state) => state.virtualizeTab)
  const devirtualizeTab = useTabStore((state) => state.devirtualizeTab)
  const updateLastActiveTime = useTabStore((state) => state.updateLastActiveTime)

  // Utilities
  const getTab = useTabStore((state) => state.getTab)
  const getLimitStatus = useTabStore((state) => state.getLimitStatus)
  const reorderTabs = useTabStore((state) => state.reorderTabs)
  const setConfig = useTabStore((state) => state.setConfig)
  const clearLastError = useTabStore((state) => state.clearLastError)

  return {
    // State
    tabs,
    activeTabId,
    config,
    lastError,

    // CRUD Operations
    openTab,
    closeTab,
    closeAllTabs,
    closeAllExceptActive,
    activateTab,
    updateTab,

    // State Operations
    pinTab,
    unpinTab,
    sleepTab,
    wakeTab,

    // Virtualization Operations
    virtualizeTab,
    devirtualizeTab,
    updateLastActiveTime,

    // Utilities
    getTab,
    getLimitStatus,
    reorderTabs,
    setConfig,
    clearLastError,
  }
}

// Export types for consumers
export type {
  Tab,
  TabConfig,
  TabManagerConfig,
  OpenTabResult,
  CloseTabResult,
  UpdateTabResult,
  TabLimitStatus,
}
