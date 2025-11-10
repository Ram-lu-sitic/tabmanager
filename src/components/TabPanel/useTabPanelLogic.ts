/**
 * TabPanel Logic Hook
 * Determines which tab to display and its state
 */

import { useMemo } from 'react'
import { useTabStore } from '../../store'
import type { Tab } from '../../types/tab'

export interface TabPanelLogicReturn {
  activeTab: Tab | null
  hasActiveTab: boolean
  isLoading: boolean
  hasError: boolean
  isSleeping: boolean
  isVirtualized: boolean
}

/**
 * Hook that provides the logic for TabPanel
 * Selects the active tab from the store and computes derived states
 */
export function useTabPanelLogic(): TabPanelLogicReturn {
  // Select only what we need from the store
  const tabs = useTabStore((state) => state.tabs)
  const activeTabId = useTabStore((state) => state.activeTabId)

  // Find the active tab
  const activeTab = useMemo(() => {
    if (!activeTabId) return null
    return tabs.find((tab) => tab.id === activeTabId) ?? null
  }, [tabs, activeTabId])

  // Compute derived states
  const hasActiveTab = activeTab !== null
  const isLoading = activeTab?.loading ?? false
  const hasError = activeTab?.error ?? false
  const isSleeping = activeTab?.sleeping ?? false
  const isVirtualized = activeTab?.virtualized ?? false

  return {
    activeTab,
    hasActiveTab,
    isLoading,
    hasError,
    isSleeping,
    isVirtualized,
  }
}
