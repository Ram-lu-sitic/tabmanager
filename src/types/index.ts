/**
 * Core Types for TabManager Library
 * All interfaces and type definitions
 */

// Re-export all types from submodules
export type { Tab, TabType, TabConfig, TabState, SplitViewTabConfig } from './tab'
export type {
  TabManagerConfig,
  Shortcuts,
  Breakpoints,
  SplitViewConfig,
  PersistenceConfig,
  VirtualizationConfig,
} from './config'

// Result Pattern Types
export type {
  Result,
  Success,
  Failure,
  TabError,
  OpenTabResult,
  CloseTabResult,
  UpdateTabResult,
} from './result'

export { success, failure, isSuccess, isFailure, unwrap, unwrapOr, map, mapError } from './result'
