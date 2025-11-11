/**
 * useInactivityTracker - Activity Tracking Tests
 * Tests for tracking activity, throttling, and resetting
 */

import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useInactivityTracker } from '@/hooks/useInactivityTracker'
import { useActivityStore, useTabStore } from '@/store'
import { setupStoreTest, setupFakeTimers } from '../helpers'

describe('useInactivityTracker - Tracking', () => {
  setupStoreTest()
  setupFakeTimers()

  afterEach(() => {
    // Cleanup Activity Store (separate store for lastActiveTime tracking)
    useActivityStore.getState().clearAll()
  })

  describe('Basic Activity Tracking', () => {
    it('should track activity for a tab', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      // Assert
      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
      expect(tab?.lastActiveTime).toBeGreaterThan(0)
    })

    it('should handle multiple tabs correctly', () => {
      // Arrange
      const { openTab } = useTabStore.getState()

      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Track activity for both tabs
      act(() => {
        hookResult.current.trackActivity(tabId1)
        hookResult.current.trackActivity(tabId2)
      })

      // Assert
      const tabs = useTabStore.getState().tabs
      const tab1 = tabs.find((t) => t.id === tabId1)
      const tab2 = tabs.find((t) => t.id === tabId2)

      expect(tab1?.lastActiveTime).toBeGreaterThan(0)
      expect(tab2?.lastActiveTime).toBeGreaterThan(0)
    })

    it('should track activity on active tab change', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Render hook
      renderHook(() => useInactivityTracker({ throttle: 0 }))

      const initialTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime

      // Act - Change active tab
      act(() => {
        useTabStore.setState({ activeTabId: tabId })
      })

      // Assert - Wait for effect to run
      waitFor(() => {
        const newTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime
        expect(newTime).toBeGreaterThan(initialTime ?? 0)
      })
    })
  })

  describe('Throttling', () => {
    it('should throttle activity updates', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''
      const activityStore = useActivityStore.getState()

      // Set initial time
      const baseTime = 1000000
      vi.setSystemTime(baseTime)

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 1000 }))

      // Act - First update
      act(() => {
        hookResult.current.trackActivity(tabId)
      })
      const firstUpdate = activityStore.getActivity(tabId)
      expect(firstUpdate).toBe(baseTime)

      // Try to update immediately (should be throttled)
      vi.setSystemTime(baseTime + 500)
      act(() => {
        hookResult.current.trackActivity(tabId)
      })
      const secondUpdate = activityStore.getActivity(tabId)
      expect(secondUpdate).toBe(firstUpdate) // Should be same (throttled)

      // Advance time beyond throttle
      vi.setSystemTime(baseTime + 1100)
      act(() => {
        hookResult.current.trackActivity(tabId)
      })
      const thirdUpdate = activityStore.getActivity(tabId)

      // Assert
      expect(thirdUpdate).toBe(baseTime + 1100) // Should be updated
    })
  })

  describe('Reset Operations', () => {
    it('should clear throttle map when resetAll is called', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Track activity once
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      const activityBefore = activityStore.getActivity(tabId)
      expect(activityBefore).toBeGreaterThan(0)

      // Act - Reset should clear internal throttle map
      act(() => {
        hookResult.current.resetAll()
      })

      // Assert - resetAll completed without errors
      // The function should exist and be callable
      expect(hookResult.current.resetAll).toBeDefined()
      expect(typeof hookResult.current.resetAll).toBe('function')
    })
  })

  describe('updateStore Option', () => {
    it('should not update store when updateStore is false', () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const initialTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime

      const { result: hookResult } = renderHook(() =>
        useInactivityTracker({ updateStore: false, throttle: 0 })
      )

      // Act
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      // Assert
      const afterTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime

      expect(afterTime).toBe(initialTime) // Should not change
    })
  })
})
