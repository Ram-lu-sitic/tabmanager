/**
 * SplitView Slice for Zustand Store  
 * Creates splitview tabs (type='splitview') in the tabs array
 */

import type { StateCreator } from 'zustand'
import type { TabStore } from './types'
import type { CreateSplitViewOptions } from '@/components/SplitView/types'
import type { Tab } from '@/types/tab'
import {
  generatePanelId,
  generateSplitViewId,
  calculateEqualSizes,
  normalizePanelSizes,
} from '@/components/SplitView/splitViewUtils'

function validatePanelSizes(sizes: number[], tolerance = 0.5): boolean {
  if (sizes.length === 0) return false
  const sum = sizes.reduce((acc, size) => acc + size, 0)
  return Math.abs(sum - 100) <= tolerance
}

export const createSplitViewSlice: StateCreator<
  TabStore,
  [['zustand/devtools', never]],
  [],
  Pick<TabStore, 'createSplitView' | 'closeSplitView' | 'updatePanelSizes' | 'detachTabFromSplit'>
> = (set, get) => ({
  createSplitView: (options: CreateSplitViewOptions) => {
    const { tabIds, orientation = 'vertical', sizes, pinned = false } = options
    const state = get()

    if (tabIds.length < 2) {
      return { success: false, error: 'At least 2 tabs required for split view' }
    }

    const existingTabs = tabIds
      .map((id) => state.tabs.find((t) => t.id === id && t.type === 'normal'))
      .filter((t): t is Tab => t !== undefined)

    if (existingTabs.length !== tabIds.length) {
      return { success: false, error: 'One or more tab IDs not found or already in splitview' }
    }

    if (sizes && !validatePanelSizes(sizes)) {
      return { success: false, error: 'Invalid panel sizes (must sum to 100%)' }
    }

    const splitViewId = generateSplitViewId()
    const panelSizes = sizes ? normalizePanelSizes(sizes) : calculateEqualSizes(tabIds.length)

    const panels = tabIds.map((tabId, index) => ({
      id: generatePanelId(splitViewId, index),
      tabId,
      size: panelSizes[index] ?? 0,
      minSize: 10,
    }))

    const titles = existingTabs.map((t) => t.title)
    const splitViewTab: Tab = {
      id: splitViewId,
      type: 'splitview',
      url: `splitview://${splitViewId}`,
      title: titles.join(' | '),
      pinned,
      sleeping: false,
      virtualized: false,
      lastActiveTime: Date.now(),
      loading: false,
      error: false,
      timestamp: Date.now(),
      splitConfig: { panels, orientation },
    }

    const firstTabIndex = state.tabs.findIndex((t) => t.id === tabIds[0])

    set(
      (state) => {
        // IMPORTANT: Save tabs to cache before removing from array
        // This preserves iframe state and original tab data
        const newCache = new Map(state.tabCache)
        for (const tab of existingTabs) {
          newCache.set(tab.id, tab)
        }

        const remainingTabs = state.tabs.filter((t) => !tabIds.includes(t.id))
        const newTabs = [...remainingTabs]
        newTabs.splice(firstTabIndex >= 0 ? firstTabIndex : remainingTabs.length, 0, splitViewTab)

        return {
          tabs: newTabs,
          tabCache: newCache,
          activeTabId: splitViewId
        }
      },
      false,
      'createSplitView'
    )

    return { success: true, data: splitViewId }
  },

  closeSplitView: (splitViewId: string) => {
    set(
      (state) => {
        const splitViewTab = state.tabs.find((t) => t.id === splitViewId && t.type === 'splitview')
        if (!splitViewTab || !splitViewTab.splitConfig) return {}

        const splitViewIndex = state.tabs.findIndex((t) => t.id === splitViewId)

        // Restore tabs from cache
        const restoredTabs: Tab[] = []
        const newCache = new Map(state.tabCache)

        for (const panel of splitViewTab.splitConfig.panels) {
          const cachedTab = newCache.get(panel.tabId)
          if (cachedTab) {
            restoredTabs.push(cachedTab)
            newCache.delete(panel.tabId) // Remove from cache after restoring
          }
        }

        // Insert restored tabs at splitview position
        const tabs = state.tabs.filter((t) => t.id !== splitViewId)
        tabs.splice(splitViewIndex >= 0 ? splitViewIndex : tabs.length, 0, ...restoredTabs)

        const activeTabId = state.activeTabId === splitViewId ? (restoredTabs[0]?.id ?? tabs[0]?.id ?? null) : state.activeTabId

        return { tabs, tabCache: newCache, activeTabId }
      },
      false,
      'closeSplitView'
    )
  },

  updatePanelSizes: (splitViewId: string, sizes: number[]) => {
    set(
      (state) => {
        const tabIndex = state.tabs.findIndex((t) => t.id === splitViewId && t.type === 'splitview')
        if (tabIndex === -1) return {}
        const tab = state.tabs[tabIndex]!
        if (!tab.splitConfig) return {}
        if (sizes.length !== tab.splitConfig.panels.length || !validatePanelSizes(sizes)) return {}

        const normalized = normalizePanelSizes(sizes)
        const updatedPanels = tab.splitConfig.panels.map((panel, index) => ({
          ...panel,
          size: normalized[index] ?? panel.size,
        }))

        const newTabs = [...state.tabs]
        newTabs[tabIndex] = {
          ...tab,
          splitConfig: { ...tab.splitConfig, panels: updatedPanels },
        }

        return { tabs: newTabs }
      },
      false,
      'updatePanelSizes'
    )
  },

  detachTabFromSplit: (splitViewId: string, tabId: string) => {
    set(
      (state) => {
        const tabIndex = state.tabs.findIndex((t) => t.id === splitViewId && t.type === 'splitview')
        if (tabIndex === -1) return {}
        const splitViewTab = state.tabs[tabIndex]!
        if (!splitViewTab.splitConfig) return {}

        const panelToDetach = splitViewTab.splitConfig.panels.find((p) => p.tabId === tabId)
        if (!panelToDetach) return {}

        // Restore tab from cache
        const newCache = new Map(state.tabCache)
        const detachedTab = newCache.get(tabId)
        if (!detachedTab) {
          console.error(`[SplitView] Tab ${tabId} not found in cache, cannot detach`)
          return {}
        }
        newCache.delete(tabId) // Remove from cache after restoring

        const remainingPanels = splitViewTab.splitConfig.panels.filter((p) => p.tabId !== tabId)

        // If only 1 panel remains, destroy splitview and restore both tabs
        if (remainingPanels.length < 2) {
          const lastPanel = remainingPanels[0]
          const lastTab = newCache.get(lastPanel!.tabId)
          if (!lastTab) {
            console.error(`[SplitView] Last tab ${lastPanel!.tabId} not found in cache`)
            return {}
          }
          newCache.delete(lastPanel!.tabId) // Remove from cache

          const newTabs = [...state.tabs]
          newTabs.splice(tabIndex, 1, detachedTab, lastTab)
          return { tabs: newTabs, tabCache: newCache }
        }

        // Update splitview with remaining panels
        const updatedSplitViewTab: Tab = {
          ...splitViewTab,
          splitConfig: { ...splitViewTab.splitConfig, panels: remainingPanels },
        }

        const newTabs = [...state.tabs]
        newTabs.splice(tabIndex, 1, updatedSplitViewTab)
        newTabs.splice(tabIndex + 1, 0, detachedTab)
        return { tabs: newTabs, tabCache: newCache }
      },
      false,
      'detachTabFromSplit'
    )
  },
})
