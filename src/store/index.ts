/**
 * Store Public Exports
 * Main entry point for importing store hook and types
 */

// Main store hook
export { useTabStore } from './tabStore'

// Activity store hook (separate for performance optimization)
export { useActivityStore } from './activityStore'

// Public types
export type { TabStore, TabLimitStatus } from './types'
export type { ActivityStore, TabActivity } from './activityStore'
export type { MessagingSlice } from './tabMessagingOperations'
