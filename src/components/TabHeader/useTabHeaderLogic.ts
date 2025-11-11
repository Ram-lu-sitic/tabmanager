/**
 * TabHeader Logic Hook - Pure & Declarative
 * Manages tab header state and user interactions
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTabStore } from '../../store'
import { isTabListScrollable, sortTabs } from './tabHeaderUtils'
import type { TabHeaderLogicReturn } from './types'

/**
 * Hook: Tab header logic and event handlers
 */
export function useTabHeaderLogic(): TabHeaderLogicReturn {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isScrollable, setIsScrollable] = useState(false)

  // Select from store
  const tabs = useTabStore((state) => state.tabs)
  const activeTabId = useTabStore((state) => state.activeTabId)
  const activateTab = useTabStore((state) => state.activateTab)
  const closeTab = useTabStore((state) => state.closeTab)
  const closeSplitView = useTabStore((state) => state.closeSplitView)
  const pinTab = useTabStore((state) => state.pinTab)
  const unpinTab = useTabStore((state) => state.unpinTab)

  // Sort tabs: pinned first
  const sortedTabs = useMemo(() => sortTabs(tabs), [tabs])

  /**
   * Handle tab click - activate tab
   */
  const handleTabClick = useCallback(
    (tabId: string) => {
      activateTab(tabId)
    },
    [activateTab]
  )

  /**
   * Handle tab close
   * Detects if tab is splitview and uses appropriate close function
   */
  const handleTabClose = useCallback(
    (tabId: string) => {
      const tab = tabs.find((t) => t.id === tabId)
      if (tab?.type === 'splitview') {
        closeSplitView(tabId)
      } else {
        closeTab(tabId)
      }
    },
    [tabs, closeTab, closeSplitView]
  )

  /**
   * Handle tab pin
   */
  const handleTabPin = useCallback(
    (tabId: string) => {
      pinTab(tabId)
    },
    [pinTab]
  )

  /**
   * Handle tab unpin
   */
  const handleTabUnpin = useCallback(
    (tabId: string) => {
      unpinTab(tabId)
    },
    [unpinTab]
  )

  /**
   * Scroll to show a specific tab
   */
  const scrollToTab = useCallback((tabId: string) => {
    if (!containerRef.current) return

    const tabElement = containerRef.current.querySelector(`[data-tab-id="${tabId}"]`) as HTMLElement

    if (tabElement) {
      tabElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      })
    }
  }, [])

  /**
   * Check if tabs overflow container (scrollable)
   */
  useEffect(() => {
    const checkOverflow = () => {
      if (!containerRef.current) return

      const container = containerRef.current
      const scrollable = isTabListScrollable(container.clientWidth, container.scrollWidth)
      setIsScrollable(scrollable)
    }

    checkOverflow()

    // Re-check on resize
    window.addEventListener('resize', checkOverflow)
    return () => window.removeEventListener('resize', checkOverflow)
  }, [])

  /**
   * Auto-scroll to active tab when it changes
   */
  useEffect(() => {
    if (activeTabId && isScrollable) {
      scrollToTab(activeTabId)
    }
  }, [activeTabId, isScrollable, scrollToTab])

  return {
    tabs: sortedTabs,
    activeTabId,
    handleTabClick,
    handleTabClose,
    handleTabPin,
    handleTabUnpin,
    isScrollable,
    scrollToTab,
  }
}
