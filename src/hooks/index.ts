/**
 * Hooks Module
 * Exports all custom hooks
 */

export { useTabManager } from './useTabManager'
export { useTabVirtualization } from './useTabVirtualization'
export { useInactivityTracker } from './useInactivityTracker'

export type {
  UseTabVirtualizationOptions,
  UseTabVirtualizationReturn,
} from './useTabVirtualization'

export type {
  UseInactivityTrackerOptions,
  UseInactivityTrackerReturn,
} from './useInactivityTracker'
