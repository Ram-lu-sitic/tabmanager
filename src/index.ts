/**
 * TabManager - React Library for Tab Management with IFrames
 * @module @sitic-web/tab-manager
 */

// Main Component
export { TabManager } from './components/TabManager'
export type { TabManagerProps } from './components/TabManager'

// Store (Zustand)
export { useTabStore, type TabStore } from './store'

// Hooks (will be implemented in later phases)
export { useTabManager } from './hooks/useTabManager'
export { useIFrameMessaging } from './hooks/useIFrameMessaging'
export { useTabDragDrop } from './hooks/useTabDragDrop'
export { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
export { useBreakpoint } from './hooks/useBreakpoint'
export { useSwipeGesture } from './hooks/useSwipeGesture'

// Types
export type {
  Tab,
  TabConfig,
  TabState,
} from './types/tab'

export type { SplitViewTab } from './types/splitView'

export type {
  TabManagerConfig,
  Shortcuts,
  Breakpoints,
  SplitViewConfig,
  PersistenceConfig,
  VirtualizationConfig,
} from './types/config'

export type { TabMessage } from './types/messages'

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
