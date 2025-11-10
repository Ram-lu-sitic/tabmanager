/**
 * Tab Type Definitions
 */

export interface Tab {
  id: string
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
