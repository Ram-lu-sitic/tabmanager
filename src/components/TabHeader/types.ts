/**
 * TabHeader Component Types
 */

import type { Tab as TabType } from '../../types'

export interface TabHeaderProps {
  /** Additional CSS class */
  className?: string

  /** Whether to show the new tab button */
  showNewTabButton?: boolean

  /** Callback when new tab button is clicked */
  onNewTab?: () => void

  /** Whether drag and drop is enabled */
  enableDragDrop?: boolean

  /** Maximum number of tabs to show before scrolling */
  maxVisibleTabs?: number
}

export interface TabHeaderLogicReturn {
  /** All tabs from store */
  tabs: TabType[]

  /** Currently active tab ID */
  activeTabId: string | null

  /** Handler for tab click */
  handleTabClick: (tabId: string) => void

  /** Handler for tab close */
  handleTabClose: (tabId: string) => void

  /** Handler for tab pin */
  handleTabPin: (tabId: string) => void

  /** Handler for tab unpin */
  handleTabUnpin: (tabId: string) => void

  /** Whether tabs list is scrollable */
  isScrollable: boolean

  /** Scroll to show tab */
  scrollToTab: (tabId: string) => void
}

export interface TabListMetrics {
  /** Width of the container */
  containerWidth: number

  /** Total width of all tabs */
  totalTabsWidth: number

  /** Whether content overflows */
  isOverflowing: boolean
}
