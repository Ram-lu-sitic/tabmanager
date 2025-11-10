/**
 * TabManager Component Types
 */

import type { ReactNode } from 'react'
import type { TabManagerConfig } from '../../types/config'

export interface TabManagerProps {
  /**
   * Configuration for the TabManager
   */
  config: TabManagerConfig

  /**
   * Optional children to render (for custom layouts)
   */
  children?: ReactNode

  /**
   * Optional class name for styling
   */
  className?: string

  /**
   * Optional callback when tabs change
   */
  onTabsChange?: () => void

  /**
   * Optional callback when active tab changes
   */
  onActiveTabChange?: (tabId: string | null) => void
}
