/**
 * Store Type Definitions
 * Exports all interfaces and types for TabStore
 */

import type { TabManagerConfig } from '../types/config'
import type { CloseTabResult, OpenTabResult, UpdateTabResult } from '../types/result'
import type { Tab, TabConfig, TabState } from '../types/tab'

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
 * Main Tab Store interface
 * Combines state, CRUD operations, state operations, and utilities
 */
export interface TabStore {
  // ============================================
  // State
  // ============================================
  tabs: Tab[]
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
  // Utility Methods
  // ============================================
  getTab: (tabId: string) => Tab | undefined
  getLimitStatus: () => TabLimitStatus
  reorderTabs: (fromIndex: number, toIndex: number) => void
  setConfig: (config: TabManagerConfig) => void
  clearLastError: () => void
}
