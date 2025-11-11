/**
 * TabManager - React Library for Tab Management with IFrames
 * @module @sitic-web/tab-manager
 */

// Main Component
export { TabManager } from './components/TabManager'
export type { TabManagerProps } from './components/TabManager'

// SplitView Component
export { SplitView } from './components/SplitView'
export type { SplitViewProps } from './components/SplitView'

// Store (Zustand)
export { useTabStore, type TabStore } from './store'

// Hooks (will be implemented in later phases)
export { useTabManager } from './hooks/useTabManager'
export { useTabDragDrop } from './hooks/useTabDragDrop'
export { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
export { useBreakpoint } from './hooks/useBreakpoint'
export { useSwipeGesture } from './hooks/useSwipeGesture'

// Types
export type {
  Tab,
  TabType,
  TabConfig,
  TabState,
  SplitViewTabConfig,
} from './types/tab'

export type {
  TabManagerConfig,
  Shortcuts,
  Breakpoints,
  SplitViewConfig as SplitViewConfigType,
  PersistenceConfig,
  VirtualizationConfig,
} from './types/config'

// SplitView-specific types
export type {
  SplitOrientation,
  SplitPanel,
  SplitViewConfig,
  CreateSplitViewOptions,
} from './components/SplitView/types'

// Result Pattern Types (fundamental to library philosophy)
export type {
  Result,
  Success,
  Failure,
  TabError,
  OpenTabResult,
  CloseTabResult,
  UpdateTabResult,
} from './types/result'

// Result Pattern Helpers
export {
  success,
  failure,
  isSuccess,
  isFailure,
  unwrap,
  unwrapOr,
  map,
  mapError,
} from './types/result'

// Utilities (optional, if needed by consumers)
// export { persistenceService } from './utils/persistence'
