/**
 * Tab Type Definitions
 */

import type { SplitPanel, SplitOrientation } from '@/components/SplitView/types'

/**
 * Tab type discriminator
 */
export type TabType = 'normal' | 'splitview'

/**
 * Split view configuration for splitview tabs
 */
export interface SplitViewTabConfig {
  panels: SplitPanel[]
  orientation: SplitOrientation
}

/**
 * Base Tab interface
 */
export interface Tab {
  id: string
  type: TabType
  url: string
  title: string
  icon?: string
  pinned: boolean
  sleeping: boolean
  virtualized: boolean
  lastActiveTime: number
  loading: boolean
  error: boolean
  timestamp: number
  config?: TabConfig
  savedState?: TabState
  hasLock?: boolean

  // Only for type='splitview'
  splitConfig?: SplitViewTabConfig
}

export interface TabConfig {
  allowSleep?: boolean
  refreshInterval?: number
  sandbox?: string
  allowedOrigins?: string[]
}

export interface TabState {
  url: string
  title: string
  scrollPosition?: { x: number; y: number }
  screenshot?: string
  timestamp: number
  metadata?: Record<string, unknown>
}
