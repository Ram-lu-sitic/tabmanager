/**
 * SplitView Types
 * Type definitions for split view functionality
 */

import type { CSSProperties, ReactNode } from 'react'

/**
 * Split view orientation
 */
export type SplitOrientation = 'vertical' | 'horizontal'

/**
 * Split view panel configuration
 */
export interface SplitPanel {
  /** Panel ID */
  id: string
  /** Tab ID rendered in this panel */
  tabId: string
  /** Panel size as percentage (0-100) */
  size: number
  /** Minimum panel size in pixels */
  minSize?: number
  /** Maximum panel size in pixels */
  maxSize?: number
}

/**
 * Split view configuration
 */
export interface SplitViewConfig {
  /** Split view ID */
  id: string
  /** Split orientation */
  orientation: SplitOrientation
  /** Panels in this split view */
  panels: SplitPanel[]
  /** Whether this split view is pinned */
  pinned?: boolean
  /** Creation timestamp */
  timestamp: number
}

/**
 * SplitView component props
 */
export interface SplitViewProps {
  /** Split view configuration */
  config: SplitViewConfig
  /** Children to render in panels (TabPanel components) */
  children: ReactNode[]
  /** Custom class name */
  className?: string
  /** Custom styles */
  style?: CSSProperties
  /** Callback when panel sizes change */
  onPanelResize?: (panelId: string, newSize: number) => void
  /** Callback when split view is closed */
  onClose?: (splitViewId: string) => void
  /** Whether resizing is enabled (default: true) */
  resizable?: boolean
  /** Minimum panel size in percentage (default: 20) */
  minPanelSize?: number
  /** Maximum panel size in percentage (default: 80) */
  maxPanelSize?: number
}

/**
 * SplitViewResizer component props
 */
export interface SplitViewResizerProps {
  /** Resizer ID */
  id: string
  /** Split orientation */
  orientation: SplitOrientation
  /** Index of left/top panel */
  panelIndex: number
  /** Callback when resize starts */
  onResizeStart?: (panelIndex: number) => void
  /** Callback during resize */
  onResize?: (panelIndex: number, delta: number) => void
  /** Callback when resize ends */
  onResizeEnd?: (panelIndex: number) => void
  /** Custom class name */
  className?: string
}

/**
 * Split view resize state
 */
export interface ResizeState {
  /** Whether currently resizing */
  isResizing: boolean
  /** Index of panel being resized */
  panelIndex: number | null
  /** Start position (x or y) */
  startPosition: number
  /** Start sizes of panels */
  startSizes: number[]
}

/**
 * Split view creation options
 */
export interface CreateSplitViewOptions {
  /** Tab IDs to include in split view */
  tabIds: string[]
  /** Split orientation (default: vertical) */
  orientation?: SplitOrientation
  /** Initial panel sizes (must sum to 100) */
  sizes?: number[]
  /** Whether to pin the split view */
  pinned?: boolean
}

/**
 * Split view store state
 */
export interface SplitViewStoreState {
  /** Active split views */
  splitViews: SplitViewConfig[]
  /** Currently active split view ID */
  activeSplitViewId: string | null
}

/**
 * Split view store actions
 */
export interface SplitViewStoreActions {
  /** Create a new split view */
  createSplitView: (options: CreateSplitViewOptions) => { success: boolean; data?: string; error?: string }
  /** Close a split view */
  closeSplitView: (splitViewId: string) => void
  /** Update panel sizes */
  updatePanelSizes: (splitViewId: string, sizes: number[]) => void
  /** Pin/unpin split view */
  toggleSplitViewPin: (splitViewId: string) => void
  /** Remove tab from split view */
  removeTabFromSplit: (splitViewId: string, tabId: string) => void
  /** Set active split view */
  setActiveSplitView: (splitViewId: string | null) => void
}
