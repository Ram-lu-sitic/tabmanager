/**
 * Tab CRUD Operations
 * Core operations for managing tab lifecycle
 * All operations use Result Pattern for type-safe error handling
 */

import type { StateCreator } from 'zustand'
import type { CloseTabResult, OpenTabResult, UpdateTabResult } from '../types/result'
import { failure, success } from '../types/result'
import type { Tab, TabConfig } from '../types/tab'
import { useActivityStore } from './activityStore'
import { generateTabId } from './tabUtilities'
import type { TabStore } from './types'

/**
 * CRUD operations slice for TabStore
 * Handles creation, reading, updating, and deletion of tabs
 */
export const createOperationsSlice: StateCreator<
  TabStore,
  [],
  [],
  Pick<
    TabStore,
    'openTab' | 'closeTab' | 'closeAllTabs' | 'closeAllExceptActive' | 'activateTab' | 'updateTab'
  >
> = (set, get) => ({
  /**
   * Open a new tab with the given URL and title
   * Validates tab limit and URL before creation
   * @param url - The URL to load in the iframe
   * @param title - The tab display title
   * @param tabConfig - Optional tab-specific configuration
   * @returns Result with tab ID on success, error on failure
   */
  openTab: (url: string, title: string, tabConfig?: TabConfig): OpenTabResult => {
    const state = get()
    const maxTabs = state.config.maxTabs ?? 20

    // Validate tab limit
    if (state.tabs.length >= maxTabs) {
      console.warn(`[TabManager] Tab limit reached: ${state.tabs.length}/${maxTabs}`)

      // Set error in store for TabManager to react to
      set({ lastError: { code: 'LIMIT_REACHED', timestamp: Date.now() } })

      return failure({
        code: 'LIMIT_REACHED',
        current: state.tabs.length,
        max: maxTabs,
      })
    }

    // Validate URL (basic check)
    if (!url || url.trim() === '') {
      return failure({
        code: 'INVALID_URL',
        url,
        reason: 'URL cannot be empty',
      })
    }

    // Create new tab
    const now = Date.now()
    const newTab: Tab = {
      id: generateTabId(),
      type: 'normal', // NEW: Explicitly set type
      url,
      title,
      pinned: false,
      sleeping: false,
      virtualized: false,
      lastActiveTime: now,
      loading: true,
      error: false,
      timestamp: now,
      config: tabConfig,
    }

    // Sync with Activity Store (performance optimization)
    useActivityStore.getState().updateActivity(newTab.id, now)

    set((state) => ({
      tabs: [...state.tabs, newTab],
      activeTabId: newTab.id,
    }))

    return success(newTab.id)
  },

  /**
   * Close a tab by ID
   * If the closed tab was active, activeTabId is set to null
   * @param tabId - The ID of the tab to close
   * @returns Result with undefined on success, error if tab not found
   */
  closeTab: (tabId: string): CloseTabResult => {
    const state = get()
    const tab = state.tabs.find((t) => t.id === tabId)

    if (!tab) {
      return failure({
        code: 'TAB_NOT_FOUND',
        tabId,
      })
    }

    // Remove from Activity Store
    useActivityStore.getState().removeActivity(tabId)

    set((state) => ({
      tabs: state.tabs.filter((tab) => tab.id !== tabId),
      activeTabId: state.activeTabId === tabId ? null : state.activeTabId,
    }))

    return success(undefined)
  },

  /**
   * Close all tabs
   * Resets tabs array and activeTabId
   */
  closeAllTabs: () => {
    set({
      tabs: [],
      activeTabId: null,
    })
  },

  /**
   * Close all tabs except the currently active one
   * If no tab is active, closes all tabs
   */
  closeAllExceptActive: () => {
    set((state) => {
      const activeTab = state.tabs.find((tab) => tab.id === state.activeTabId)
      return {
        tabs: activeTab ? [activeTab] : [],
        activeTabId: activeTab ? activeTab.id : null,
      }
    })
  },

  /**
   * Activate a tab by ID
   * Updates lastActiveTime and wakes/devirtualizes the tab
   * @param tabId - The ID of the tab to activate
   */
  activateTab: (tabId: string) => {
    const now = Date.now()

    // Sync with Activity Store (performance optimization)
    useActivityStore.getState().updateActivity(tabId, now)

    set((state) => ({
      activeTabId: tabId,
      tabs: state.tabs.map((tab) => {
        if (tab.id === tabId) {
          // If tab was virtualized, set loading state while iframe recreates
          const wasVirtualized = tab.virtualized
          return {
            ...tab,
            lastActiveTime: now,
            sleeping: false,
            virtualized: false,
            loading: wasVirtualized ? true : tab.loading, // Set loading if restoring from virtualized
          }
        }
        return tab
      }),
    }))
  },

  /**
   * Update a tab's properties
   * Allows partial updates of any Tab field
   * @param tabId - The ID of the tab to update
   * @param updates - Partial tab object with fields to update
   * @returns Result with undefined on success, error if tab not found
   */
  updateTab: (tabId: string, updates: Partial<Tab>): UpdateTabResult => {
    const state = get()
    const tab = state.tabs.find((t) => t.id === tabId)

    if (!tab) {
      return failure({
        code: 'TAB_NOT_FOUND',
        tabId,
      })
    }

    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, ...updates } : tab)),
    }))

    return success(undefined)
  },
})
