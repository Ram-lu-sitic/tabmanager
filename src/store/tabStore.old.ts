/**
 * Tab Store (Zustand)
 * Global state management for tabs with CRUD operations
 * Uses Result Pattern for type-safe error handling
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { TabManagerConfig } from '../types/config'
import type { CloseTabResult, OpenTabResult, UpdateTabResult } from '../types/result'
import { failure, success } from '../types/result'
import type { Tab, TabConfig } from '../types/tab'

export interface TabLimitStatus {
  count: number
  max: number
  percentage: number
  isWarning: boolean
  isBlocked: boolean
}

export interface TabStore {
  // State
  tabs: Tab[]
  activeTabId: string | null
  config: TabManagerConfig
  lastError: { code: string; timestamp: number } | null

  // CRUD Operations (Result Pattern)
  openTab: (url: string, title: string, config?: TabConfig) => OpenTabResult
  closeTab: (tabId: string) => CloseTabResult
  closeAllTabs: () => void
  closeAllExceptActive: () => void
  activateTab: (tabId: string) => void
  updateTab: (tabId: string, updates: Partial<Tab>) => UpdateTabResult

  // Tab State Operations
  pinTab: (tabId: string) => void
  unpinTab: (tabId: string) => void
  sleepTab: (tabId: string) => void
  wakeTab: (tabId: string) => void

  // Utility
  getTab: (tabId: string) => Tab | undefined
  getLimitStatus: () => TabLimitStatus
  reorderTabs: (fromIndex: number, toIndex: number) => void
  setConfig: (config: TabManagerConfig) => void
  clearLastError: () => void
}

const generateTabId = (() => {
  let lastTimestamp = 0
  let counter = 0

  return (): string => {
    const now = Date.now()
    counter = now === lastTimestamp ? counter + 1 : 0
    lastTimestamp = now
    return `tab-${now}-${counter}-${Math.random().toString(36).slice(2, 11)}`
  }
})()

export const useTabStore = create<TabStore>()(
  devtools(
    (set, get) => ({
      // Initial State
      tabs: [],
      activeTabId: null,
      config: {
        maxTabs: 20,
        defaultAllowSleep: true,
      },
      lastError: null,

      // CRUD Operations
      openTab: (url: string, title: string, tabConfig?: TabConfig): OpenTabResult => {
        const state = get()
        const maxTabs = state.config.maxTabs ?? 20

        // Validate limit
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

        const newTab: Tab = {
          id: generateTabId(),
          url,
          title,
          pinned: false,
          sleeping: false,
          virtualized: false,
          lastActiveTime: Date.now(),
          loading: true,
          error: false,
          timestamp: Date.now(),
          config: tabConfig,
        }

        set(
          (state) => ({
            tabs: [...state.tabs, newTab],
            activeTabId: newTab.id,
          }),
          false,
          'openTab'
        )

        return success(newTab.id)
      },

      closeTab: (tabId: string): CloseTabResult => {
        const state = get()
        const tab = state.tabs.find((t) => t.id === tabId)

        if (!tab) {
          return failure({
            code: 'TAB_NOT_FOUND',
            tabId,
          })
        }

        set(
          (state) => ({
            tabs: state.tabs.filter((tab) => tab.id !== tabId),
            activeTabId: state.activeTabId === tabId ? null : state.activeTabId,
          }),
          false,
          'closeTab'
        )

        return success(undefined)
      },

      closeAllTabs: () => {
        set(
          {
            tabs: [],
            activeTabId: null,
          },
          false,
          'closeAllTabs'
        )
      },

      closeAllExceptActive: () => {
        set(
          (state) => {
            const activeTab = state.tabs.find((tab) => tab.id === state.activeTabId)
            return {
              tabs: activeTab ? [activeTab] : [],
              activeTabId: activeTab ? activeTab.id : null,
            }
          },
          false,
          'closeAllExceptActive'
        )
      },

      activateTab: (tabId: string) => {
        set(
          (state) => ({
            activeTabId: tabId,
            tabs: state.tabs.map((tab) =>
              tab.id === tabId
                ? {
                    ...tab,
                    lastActiveTime: Date.now(),
                    sleeping: false,
                    virtualized: false,
                  }
                : tab
            ),
          }),
          false,
          'activateTab'
        )
      },

      updateTab: (tabId: string, updates: Partial<Tab>): UpdateTabResult => {
        const state = get()
        const tab = state.tabs.find((t) => t.id === tabId)

        if (!tab) {
          return failure({
            code: 'TAB_NOT_FOUND',
            tabId,
          })
        }

        set(
          (state) => ({
            tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, ...updates } : tab)),
          }),
          false,
          'updateTab'
        )

        return success(undefined)
      },

      // Tab State Operations
      pinTab: (tabId: string) => {
        set(
          (state) => ({
            tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, pinned: true } : tab)),
          }),
          false,
          'pinTab'
        )
      },

      unpinTab: (tabId: string) => {
        set(
          (state) => ({
            tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, pinned: false } : tab)),
          }),
          false,
          'unpinTab'
        )
      },

      sleepTab: (tabId: string) => {
        set(
          (state) => ({
            tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, sleeping: true } : tab)),
          }),
          false,
          'sleepTab'
        )
      },

      wakeTab: (tabId: string) => {
        set(
          (state) => ({
            tabs: state.tabs.map((tab) =>
              tab.id === tabId ? { ...tab, sleeping: false, lastActiveTime: Date.now() } : tab
            ),
          }),
          false,
          'wakeTab'
        )
      },

      // Utility
      getTab: (tabId: string): Tab | undefined => {
        return get().tabs.find((tab) => tab.id === tabId)
      },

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

      reorderTabs: (fromIndex: number, toIndex: number) => {
        set(
          (state) => {
            const newTabs = [...state.tabs]
            const [removed] = newTabs.splice(fromIndex, 1)
            if (removed) {
              newTabs.splice(toIndex, 0, removed)
            }
            return { tabs: newTabs }
          },
          false,
          'reorderTabs'
        )
      },

      setConfig: (config: TabManagerConfig) => {
        set({ config }, false, 'setConfig')
      },

      clearLastError: () => {
        set({ lastError: null }, false, 'clearLastError')
      },
    }),
    { name: 'TabStore' }
  )
)
