/**
 * Store Type Definitions
 * Exports all interfaces and types for TabStore
 */

import type { TabManagerConfig } from '../types/config'
import type { CloseTabResult, OpenTabResult, UpdateTabResult } from '../types/result'
import type { Tab, TabConfig, TabState } from '../types/tab'
import type { CreateSplitViewOptions } from '@/components/SplitView/types'

/**
 * Tab limit status information
 * Used for determining when to show warnings/blocks
 */
export interface TabLimitStatus {
  count: number
  max: number
  percentage: number
  isWarning: boolean // >= 75%
  isBlocked: boolean // >= 100%
}

/**
 * Tab Store State (for operations)
 * Subset of TabStore used in operation functions
 * NOTE: tabs now includes both normal tabs and splitview tabs (type='splitview')
 */
export interface TabStoreState {
  tabs: Tab[]
  activeTabId: string | null
  config: TabManagerConfig
}

/**
 * Main Tab Store interface
 * Combines state, CRUD operations, state operations, and utilities
 * NOTE: splitview tabs are now part of tabs array with type='splitview'
 */
export interface TabStore {
  // ============================================
  // State
  // ============================================
  tabs: Tab[] // Includes both normal and splitview tabs
  tabCache: Map<string, Tab> // Cache for tabs inside splitviews (preserves iframe state)
  activeTabId: string | null
  config: TabManagerConfig
  lastError: { code: string; timestamp: number } | null

  // ============================================
  // CRUD Operations (Result Pattern)
  // ============================================
  openTab: (url: string, title: string, config?: TabConfig) => OpenTabResult
  closeTab: (tabId: string) => CloseTabResult
  closeAllTabs: () => void
  closeAllExceptActive: () => void
  activateTab: (tabId: string) => void
  updateTab: (tabId: string, updates: Partial<Tab>) => UpdateTabResult

  // ============================================
  // Tab State Operations
  // ============================================
  pinTab: (tabId: string) => void
  unpinTab: (tabId: string) => void
  sleepTab: (tabId: string) => void
  wakeTab: (tabId: string) => void

  // ============================================
  // Virtualization Operations
  // ============================================
  virtualizeTab: (tabId: string, savedState: TabState) => void
  devirtualizeTab: (tabId: string) => void
  updateLastActiveTime: (tabId: string, timestamp?: number) => void

  // ============================================
  // SplitView Operations
  // ============================================
  createSplitView: (options: CreateSplitViewOptions) => { success: boolean; data?: string; error?: string }
  closeSplitView: (splitViewId: string) => void
  updatePanelSizes: (splitViewId: string, sizes: number[]) => void
  detachTabFromSplit: (splitViewId: string, tabId: string) => void

  // ============================================
  // Utility Methods
  // ============================================
  getTab: (tabId: string) => Tab | undefined
  getTabFromCache: (tabId: string) => Tab | undefined // Get tab from cache (for splitview panels)
  getLimitStatus: () => TabLimitStatus
  reorderTabs: (fromIndex: number, toIndex: number) => void
  setConfig: (config: TabManagerConfig) => void
  clearLastError: () => void
  reset: () => void
}
