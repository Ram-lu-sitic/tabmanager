/**
 * useInactivityTracker Hook
 * Tracks tab activity and inactivity for virtualization decisions
 */

import { useActivityStore, useTabStore } from '@/store'
import { useCallback, useEffect, useRef } from 'react'
import type { UseInactivityTrackerOptions, UseInactivityTrackerReturn } from './types'

/**
 * Default options for useInactivityTracker
 */
const DEFAULT_OPTIONS: Required<UseInactivityTrackerOptions> = {
  updateStore: true,
  throttle: 1000, // 1 second
  onInactive: () => {},
  inactivityThreshold: 60000, // 1 minute
  checkInterval: 60000, // 1 minute
}

/**
 * Hook for tracking tab activity and inactivity
 * Updates lastActiveTime in store and detects inactive tabs
 *
 * @param options - Inactivity tracker options
 * @returns Activity tracking API
 *
 * @example
 * ```typescript
 * const { trackActivity, getInactiveTabs } = useInactivityTracker({
 *   updateStore: true,
 *   inactivityThreshold: 300000 // 5 minutes
 * })
 *
 * // Track activity when user interacts
 * const handleTabClick = (tabId: string) => {
 *   trackActivity(tabId)
 * }
 *
 * // Get tabs inactive for more than 5 minutes
 * const inactiveTabs = getInactiveTabs(300000)
 * ```
 */
export function useInactivityTracker(
  options: UseInactivityTrackerOptions = {}
): UseInactivityTrackerReturn {
  const opts = { ...DEFAULT_OPTIONS, ...options }

  // Store access - only get tabs for filtering, not for activity tracking
  const tabs = useTabStore((state) => state.tabs)

  // Activity store access - separate store for performance optimization
  const updateActivityInStore = useActivityStore((state) => state.updateActivity)
  const getTimeSinceActivityFromStore = useActivityStore((state) => state.getTimeSinceActivity)
  const getInactiveTabsFromStore = useActivityStore((state) => state.getInactiveTabs)

  // Throttle map to prevent excessive updates
  const throttleMapRef = useRef<Map<string, number>>(new Map())

  // Check interval for inactive callbacks
  const checkIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined)

  /**
   * Track activity for a specific tab
   * Updates lastActiveTime in Activity Store (throttled)
   */
  const trackActivity = useCallback(
    (tabId: string) => {
      const now = Date.now()
      const lastUpdate = throttleMapRef.current.get(tabId) ?? 0

      // Throttle updates
      if (now - lastUpdate < opts.throttle) {
        return
      }

      throttleMapRef.current.set(tabId, now)

      // Update Activity Store if enabled (separate from main tab store)
      if (opts.updateStore) {
        updateActivityInStore(tabId, now)
      }
    },
    [opts.throttle, opts.updateStore, updateActivityInStore]
  )

  /**
   * Get time since last activity for a tab (milliseconds)
   * Reads from Activity Store instead of main tab store
   */
  const getTimeSinceActivity = useCallback(
    (tabId: string): number => {
      return getTimeSinceActivityFromStore(tabId)
    },
    [getTimeSinceActivityFromStore]
  )

  /**
   * Get all tabs inactive for longer than threshold
   * Reads from Activity Store and filters against existing tabs
   */
  const getInactiveTabs = useCallback(
    (threshold: number): string[] => {
      // Get inactive tab IDs from Activity Store
      const inactiveIds = getInactiveTabsFromStore(threshold)

      // Filter to only include tabs that still exist in main store
      const existingTabIds = new Set(tabs.map((t) => t.id))
      return inactiveIds.filter((id) => existingTabIds.has(id))
    },
    [tabs, getInactiveTabsFromStore]
  )

  /**
   * Reset all activity tracking
   */
  const resetAll = useCallback(() => {
    throttleMapRef.current.clear()
  }, [])

  /**
   * Check for inactive tabs and fire callback
   */
  const checkInactivity = useCallback(() => {
    const inactiveTabs = getInactiveTabs(opts.inactivityThreshold)

    for (const tabId of inactiveTabs) {
      const timeSinceActivity = getTimeSinceActivity(tabId)
      opts.onInactive?.(tabId, timeSinceActivity)
    }
  }, [getInactiveTabs, getTimeSinceActivity, opts])

  /**
   * Setup interval to check for inactive tabs
   */
  useEffect(() => {
    if (!opts.onInactive) return

    // Check at configured interval (default: every minute)
    checkIntervalRef.current = setInterval(checkInactivity, opts.checkInterval)

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
      }
    }
  }, [checkInactivity, opts.onInactive, opts.checkInterval])

  /**
   * Track activity on active tab change
   */
  const activeTabId = useTabStore((state) => state.activeTabId)

  useEffect(() => {
    if (activeTabId) {
      trackActivity(activeTabId)
    }
  }, [activeTabId, trackActivity])

  return {
    trackActivity,
    getTimeSinceActivity,
    getInactiveTabs,
    resetAll,
  }
}
