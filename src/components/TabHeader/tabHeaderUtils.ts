/**
 * TabHeader Utilities - Pure Functions
 * Helper functions for tab header operations
 */

import type { Tab } from '../../types'

/**
 * Sort tabs: pinned first, then by timestamp
 */
export const sortTabs = (tabs: Tab[]): Tab[] => {
  return [...tabs].sort((a, b) => {
    // Pinned tabs first
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1

    // Then by timestamp (older first)
    return a.timestamp - b.timestamp
  })
}

/**
 * Calculate if tab list is scrollable
 */
export const isTabListScrollable = (containerWidth: number, totalTabsWidth: number): boolean => {
  return totalTabsWidth > containerWidth
}

/**
 * Calculate scroll position to show a specific tab
 */
export const calculateScrollPosition = (
  tabIndex: number,
  tabWidth: number,
  containerWidth: number
): number => {
  const tabPosition = tabIndex * tabWidth
  const visibleStart = 0
  const visibleEnd = containerWidth

  // Tab is already visible
  if (tabPosition >= visibleStart && tabPosition + tabWidth <= visibleEnd) {
    return 0 // No scroll needed
  }

  // Scroll to show the tab centered if possible
  return Math.max(0, tabPosition - containerWidth / 2 + tabWidth / 2)
}

/**
 * Get tab index by ID
 */
export const getTabIndex = (tabs: Tab[], tabId: string): number => {
  return tabs.findIndex((tab) => tab.id === tabId)
}

/**
 * Check if tab can be closed (not pinned)
 */
export const canCloseTab = (tab: Tab): boolean => {
  return !tab.pinned
}

/**
 * Group tabs by pinned status
 */
export const groupTabsByPinned = (tabs: Tab[]): { pinned: Tab[]; unpinned: Tab[] } => {
  return tabs.reduce(
    (groups, tab) => {
      if (tab.pinned) {
        groups.pinned.push(tab)
      } else {
        groups.unpinned.push(tab)
      }
      return groups
    },
    { pinned: [] as Tab[], unpinned: [] as Tab[] }
  )
}
