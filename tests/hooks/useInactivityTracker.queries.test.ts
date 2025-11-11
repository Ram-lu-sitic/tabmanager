/**
 * useInactivityTracker - Query Tests (Rewritten)
 * Tests for querying activity data - simplified approach without complex fake timers
 */

import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useInactivityTracker } from '@/hooks/useInactivityTracker'
import { useActivityStore, useTabStore } from '@/store'
import { setupStoreTest } from '../helpers'

describe('useInactivityTracker - Queries (Rewritten)', () => {
  setupStoreTest()

  afterEach(() => {
    // Cleanup Activity Store
    useActivityStore.getState().clearAll()
    vi.clearAllTimers()
    vi.restoreAllMocks()
  })

  describe('Get Time Since Activity', () => {
    it('should return time since last activity using real timestamps', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Track activity now
      const beforeTime = Date.now()
      act(() => {
        hookResult.current.trackActivity(tabId)
      })
      const afterTime = Date.now()

      // Get time since (should be very small, just now)
      const timeSince = hookResult.current.getTimeSinceActivity(tabId)

      // Assert - Should be very recent (less than 100ms)
      expect(timeSince).toBeGreaterThanOrEqual(0)
      expect(timeSince).toBeLessThan(100)
    })

    it('should return increasing time as time passes', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Track activity
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      const firstCheck = hookResult.current.getTimeSinceActivity(tabId)

      // Wait a bit
      await new Promise((resolve) => setTimeout(resolve, 50))

      const secondCheck = hookResult.current.getTimeSinceActivity(tabId)

      // Assert - Second check should show more time elapsed
      expect(secondCheck).toBeGreaterThan(firstCheck)
      expect(secondCheck).toBeGreaterThanOrEqual(50)
    })

    it('should return Infinity for non-existent tab', () => {
      const { result: hookResult } = renderHook(() => useInactivityTracker())
      const timeSince = hookResult.current.getTimeSinceActivity('non-existent-tab-id')
      expect(timeSince).toBe(Number.POSITIVE_INFINITY)
    })
  })

  describe('Get Inactive Tabs', () => {
    it('should identify tabs as inactive based on threshold', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      // Create 3 tabs
      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')
      const result3 = openTab('https://example3.com', 'Example 3')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''
      const tabId3 = result3.success ? result3.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker())

      // Manually set activity times in the activity store AFTER hook is rendered
      const now = Date.now()
      act(() => {
        activityStore.updateActivity(tabId1, now - 15 * 60 * 1000) // 15 min ago
        activityStore.updateActivity(tabId2, now - 5 * 60 * 1000) // 5 min ago
        activityStore.updateActivity(tabId3, now - 20 * 60 * 1000) // 20 min ago
      })

      // Act - Get tabs inactive for more than 10 minutes
      const inactiveTabs = hookResult.current.getInactiveTabs(10 * 60 * 1000)

      // Assert - Should return tab1 and tab3 (both > 10 min)
      expect(inactiveTabs).toHaveLength(2)
      expect(inactiveTabs).toContain(tabId1)
      expect(inactiveTabs).toContain(tabId3)
      expect(inactiveTabs).not.toContain(tabId2) // tab2 is recent
    })

    it('should only return tabs that still exist in tab store', () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker())

      const now = Date.now()
      act(() => {
        activityStore.updateActivity(tabId1, now - 15 * 60 * 1000)
        activityStore.updateActivity(tabId2, now - 15 * 60 * 1000)
      })

      // Close tab1 (but activity data remains in activity store)
      act(() => {
        closeTab(tabId1)
      })

      // Act
      const inactiveTabs = hookResult.current.getInactiveTabs(10 * 60 * 1000)

      // Assert - Should only return tab2 (tab1 was closed)
      expect(inactiveTabs).toHaveLength(1)
      expect(inactiveTabs).toContain(tabId2)
      expect(inactiveTabs).not.toContain(tabId1)
    })
  })

  describe('Inactivity Callbacks', () => {
    it('should call onInactive callback when interval triggers', async () => {
      // Arrange
      const onInactive = vi.fn()
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Render hook with short check interval for testing
      const { unmount } = renderHook(() =>
        useInactivityTracker({
          onInactive,
          inactivityThreshold: 2 * 60 * 1000, // 2 minutes
          checkInterval: 50, // Check every 50ms for fast test
        })
      )

      // Set activity to 5 minutes ago AFTER hook is rendered
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
      act(() => {
        activityStore.updateActivity(tabId, fiveMinutesAgo)
      })

      // Act - Wait for interval to trigger
      await waitFor(
        () => {
          expect(onInactive).toHaveBeenCalled()
        },
        { timeout: 200 }
      )

      // Assert
      expect(onInactive).toHaveBeenCalledWith(tabId, expect.any(Number))

      const timeSinceActivity = onInactive.mock.calls[0][1]
      expect(timeSinceActivity).toBeGreaterThanOrEqual(5 * 60 * 1000 - 1000) // ~5 min

      unmount()
    })

    it('should not call callback if no tabs are inactive', async () => {
      // Arrange
      const onInactive = vi.fn()
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Set activity to recent (30 seconds ago)
      const recentTime = Date.now() - 30 * 1000
      activityStore.updateActivity(tabId, recentTime)

      const { unmount } = renderHook(() =>
        useInactivityTracker({
          onInactive,
          inactivityThreshold: 2 * 60 * 1000, // 2 minutes
          checkInterval: 50,
        })
      )

      // Act - Wait a bit
      await new Promise((resolve) => setTimeout(resolve, 150))

      // Assert - Should NOT have been called (tab is recent)
      expect(onInactive).not.toHaveBeenCalled()

      unmount()
    })
  })
})
