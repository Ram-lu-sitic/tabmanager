/**
 * Tab Store Utilities
 * Pure utility functions and utility operations slice
 */

import type { StateCreator } from 'zustand'
import type { TabManagerConfig } from '../types/config'
import type { TabLimitStatus, TabStore } from './types'

/**
 * Generates unique tab IDs using timestamp + counter + random string
 * Uses closure to maintain state between calls
 */
export const generateTabId = (() => {
  let lastTimestamp = 0
  let counter = 0

  return (): string => {
    const now = Date.now()
    counter = now === lastTimestamp ? counter + 1 : 0
    lastTimestamp = now
    return `tab-${now}-${counter}-${Math.random().toString(36).slice(2, 11)}`
  }
})()

/**
 * Utility operations slice for TabStore
 * Contains helper methods that don't modify core tab data
 */
export const createUtilitiesSlice: StateCreator<
  TabStore,
  [],
  [],
  Pick<TabStore, 'getTab' | 'getLimitStatus' | 'reorderTabs' | 'setConfig' | 'clearLastError'>
> = (set, get) => ({
  /**
   * Get a tab by ID
   * @param tabId - The tab ID to find
   * @returns The tab if found, undefined otherwise
   */
  getTab: (tabId: string) => {
    return get().tabs.find((tab) => tab.id === tabId)
  },

  /**
   * Get current tab limit status
   * Calculates warning/blocked states based on percentage
   * @returns Tab limit status with count, max, percentage, flags
   */
  getLimitStatus: (): TabLimitStatus => {
    const { tabs, config } = get()
    const count = tabs.length
    const max = config.maxTabs ?? 20
    const percentage = max > 0 ? (count / max) * 100 : 0

    return {
      count,
      max,
      percentage,
      isWarning: percentage >= 75,
      isBlocked: percentage >= 100,
    }
  },

  /**
   * Reorder tabs by moving from one index to another
   * @param fromIndex - Source index
   * @param toIndex - Destination index
   */
  reorderTabs: (fromIndex: number, toIndex: number) => {
    set((state) => {
      const newTabs = [...state.tabs]
      const [removed] = newTabs.splice(fromIndex, 1)
      if (removed) {
        newTabs.splice(toIndex, 0, removed)
      }
      return { tabs: newTabs }
    })
  },

  /**
   * Update store configuration
   * @param config - New configuration
   */
  setConfig: (config: TabManagerConfig) => {
    set({ config })
  },

  /**
   * Clear last error state
   * Used after error has been handled/displayed
   */
  clearLastError: () => {
    set({ lastError: null })
  },
})
