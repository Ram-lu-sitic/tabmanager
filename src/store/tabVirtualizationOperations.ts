/**
 * Tab Virtualization Operations
 * Operations for managing tab virtualization state
 */

import type { StateCreator } from 'zustand'
import type { TabState } from '../types/tab'
import { useActivityStore } from './activityStore'
import type { TabStore } from './types'

/**
 * Virtualization operations slice for TabStore
 * Handles virtualization state changes
 */
export const createVirtualizationSlice: StateCreator<
  TabStore,
  [],
  [],
  Pick<TabStore, 'virtualizeTab' | 'devirtualizeTab' | 'updateLastActiveTime'>
> = (set) => ({
  /**
   * Virtualize a tab
   * Marks tab as virtualized and saves its state
   * @param tabId - The tab ID to virtualize
   * @param savedState - The captured state to save
   */
  virtualizeTab: (tabId: string, savedState: TabState) => {
    set((state) => ({
      tabs: state.tabs.map((tab) =>
        tab.id === tabId
          ? {
              ...tab,
              virtualized: true,
              savedState,
            }
          : tab
      ),
    }))
  },

  /**
   * Devirtualize a tab
   * Marks tab as non-virtualized and clears saved state
   * @param tabId - The tab ID to devirtualize
   */
  devirtualizeTab: (tabId: string) => {
    set((state) => ({
      tabs: state.tabs.map((tab) =>
        tab.id === tabId
          ? {
              ...tab,
              virtualized: false,
              loading: true,
              // Keep savedState temporarily for restoration in IFrameWrapper
            }
          : tab
      ),
    }))
  },

  /**
   * Update last active time for a tab
   * Used by inactivity tracker
   * DEPRECATED: This function is now a no-op. Use Activity Store directly instead.
   * Kept for backward compatibility.
   * @param tabId - The tab ID to update
   * @param timestamp - The timestamp (default: now)
   */
  updateLastActiveTime: (tabId: string, timestamp?: number) => {
    // PERFORMANCE OPTIMIZATION:
    // No longer updates tabs array to prevent unnecessary re-renders
    // Activity tracking moved to separate Activity Store
    // This function kept for backward compatibility but does nothing
    const now = timestamp ?? Date.now()

    // Sync with Activity Store directly (outside React render cycle)
    useActivityStore.getState().updateActivity(tabId, now)

    // NOTE: We intentionally DON'T update the tabs array anymore
    // The lastActiveTime field in Tab objects becomes stale, but that's intentional
    // All consumers should read from Activity Store instead
  },
})
