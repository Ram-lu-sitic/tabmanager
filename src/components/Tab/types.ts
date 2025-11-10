/**
 * Tab Component Types
 */

import type { Tab as TabType } from '../../types'

export interface TabProps {
  /** Tab data from store */
  tab: TabType

  /** Whether this tab is currently active */
  isActive: boolean

  /** Callback when tab is clicked */
  onClick?: (tabId: string) => void

  /** Callback when close button is clicked */
  onClose?: (tabId: string) => void

  /** Callback when pin button is clicked */
  onPin?: (tabId: string) => void

  /** Callback when unpin button is clicked */
  onUnpin?: (tabId: string) => void

  /** Additional CSS class */
  className?: string

  /** Whether drag and drop is enabled */
  draggable?: boolean
}

export interface TabIconProps {
  /** Current state of the tab */
  state: TabState

  /** Size of the icon */
  size?: 'sm' | 'md' | 'lg'

  /** Additional CSS class */
  className?: string
}

export type TabState = 'active' | 'loading' | 'error' | 'sleeping' | 'virtualized' | 'idle'

export interface TabStatesReturn {
  /** Current primary state */
  state: TabState

  /** Whether tab is pinned */
  isPinned: boolean

  /** Whether tab is active */
  isActive: boolean

  /** Whether tab is loading */
  isLoading: boolean

  /** Whether tab has error */
  hasError: boolean

  /** Whether tab is sleeping */
  isSleeping: boolean

  /** Whether tab is virtualized */
  isVirtualized: boolean
}
