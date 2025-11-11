/**
 * useInactivityTracker Types
 * Type definitions for inactivity tracking hook
 */

/**
 * Return type for useInactivityTracker hook
 */
export interface UseInactivityTrackerReturn {
  // Track activity for a specific tab
  trackActivity: (tabId: string) => void

  // Get time since last activity for a tab (milliseconds)
  getTimeSinceActivity: (tabId: string) => number

  // Get all inactive tabs (inactive > threshold)
  getInactiveTabs: (threshold: number) => string[]

  // Reset all activity tracking
  resetAll: () => void
}

/**
 * Options for useInactivityTracker hook
 */
export interface UseInactivityTrackerOptions {
  // Update store immediately on activity (default: true)
  updateStore?: boolean

  // Throttle activity tracking (milliseconds, default: 1000)
  throttle?: number

  // Callback when tab becomes inactive
  onInactive?: (tabId: string, timeSinceActivity: number) => void

  // Inactivity threshold for callback (milliseconds, default: 60000)
  inactivityThreshold?: number

  // Interval to check for inactive tabs (milliseconds, default: 60000)
  checkInterval?: number
}

/**
 * Activity tracking data
 */
export interface ActivityData {
  tabId: string
  lastActivityTime: number
}
