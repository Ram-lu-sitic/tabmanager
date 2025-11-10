/**
 * Tab State Operations
 * Operations for managing tab states (pin, sleep, wake)
 * These are simpler operations that only modify tab flags
 */

import type { StateCreator } from 'zustand'
import { useActivityStore } from './activityStore'
import type { TabStore } from './types'

/**
 * State operations slice for TabStore
 * Handles tab state changes (pinning, sleeping)
 */
export const createStateOperationsSlice: StateCreator<
  TabStore,
  [],
  [],
  Pick<TabStore, 'pinTab' | 'unpinTab' | 'sleepTab' | 'wakeTab'>
> = (set) => ({
  /**
   * Pin a tab
   * Pinned tabs are immune to bulk close operations and virtualization
   * @param tabId - The ID of the tab to pin
   */
  pinTab: (tabId: string) => {
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, pinned: true } : tab)),
    }))
  },

  /**
   * Unpin a tab
   * Removes pin protection from the tab
   * @param tabId - The ID of the tab to unpin
   */
  unpinTab: (tabId: string) => {
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, pinned: false } : tab)),
    }))
  },

  /**
   * Put a tab to sleep
   * Sleeping tabs keep their iframe in DOM but hidden (display: none)
   * JavaScript execution is paused by the browser
   * @param tabId - The ID of the tab to sleep
   */
  sleepTab: (tabId: string) => {
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, sleeping: true } : tab)),
    }))
  },

  /**
   * Wake a tab from sleep
   * Shows the iframe again and updates lastActiveTime
   * @param tabId - The ID of the tab to wake
   */
  wakeTab: (tabId: string) => {
    const now = Date.now()

    // Sync with Activity Store (performance optimization)
    useActivityStore.getState().updateActivity(tabId, now)

    set((state) => ({
      tabs: state.tabs.map((tab) =>
        tab.id === tabId ? { ...tab, sleeping: false, lastActiveTime: now } : tab
      ),
    }))
  },
})
