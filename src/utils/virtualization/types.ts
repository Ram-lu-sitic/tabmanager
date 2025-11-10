/**
 * Virtualization Type Definitions
 * Types for tab virtualization system
 */

import type { Tab } from '@/types/tab'

/**
 * Virtualization configuration options
 */
export interface VirtualizationConfig {
  enabled?: boolean // Default: false
  inactivityTimeout?: number // Default: 600000 (10 min)
  maxActiveTabs?: number // Default: 10
  excludePinned?: boolean // Default: true
  captureScreenshot?: boolean // Default: true
}

/**
 * Tab with priority score for virtualization
 */
export interface TabWithPriority {
  tab: Tab
  priority: number // Higher = more important, less likely to virtualize
}

/**
 * Virtualization decision for a tab
 */
export interface VirtualizationDecision {
  tabId: string
  shouldVirtualize: boolean
  reason: VirtualizationReason
  priority: number
}

/**
 * Reasons why a tab should or shouldn't be virtualized
 */
export type VirtualizationReason =
  | 'ACTIVE' // Currently active tab
  | 'IN_VISIBLE_SPLIT' // Tab is in visible split view
  | 'PINNED' // Tab is pinned and excludePinned is true
  | 'LOCKED' // Tab has session service lock
  | 'RECENTLY_ACTIVE' // Tab was active within threshold
  | 'INACTIVE_TIMEOUT' // Tab exceeded inactivity timeout
  | 'MAX_TABS_EXCEEDED' // Too many active tabs

/**
 * Priority factors for virtualization
 */
export interface PriorityFactors {
  isPinned: boolean
  isActive: boolean
  isInVisibleSplit: boolean
  hasLock: boolean
  timeSinceActive: number // milliseconds
  userInteractions: number // frequency of use
}
