/**
 * Tests for useInactivityTracker hook
 */

import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useInactivityTracker } from '@/hooks/useInactivityTracker'
import { useActivityStore, useTabStore } from '@/store'

describe('useInactivityTracker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Reset store
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: { maxTabs: 20, defaultAllowSleep: true },
      lastError: null,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    // Cleanup Activity Store (separate store for lastActiveTime tracking)
    useActivityStore.getState().clearAll()
    // Cleanup Tab Store
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: { maxTabs: 20, defaultAllowSleep: true },
      lastError: null,
    })
  })

  it('should track activity for a tab', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

    act(() => {
      hookResult.current.trackActivity(tabId)
    })

    const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
    expect(tab?.lastActiveTime).toBeGreaterThan(0)
  })

  it('should throttle activity updates', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''
    const activityStore = useActivityStore.getState()

    // Set initial time
    const baseTime = 1000000
    vi.setSystemTime(baseTime)

    const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 1000 }))

    // First update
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
    expect(thirdUpdate).toBe(baseTime + 1100) // Should be updated

    // Reset mocked time
    vi.useRealTimers()
  })

  it('should get time since last activity', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    // Set fixed time using our mock
    const currentTime = 1000000
    vi.setSystemTime(currentTime)

    // Set activity 5 seconds ago directly in the store
    const activityTime = currentTime - 5000
    useActivityStore.getState().updateActivity(tabId, activityTime)

    // Verify the activity was set correctly
    expect(useActivityStore.getState().getActivity(tabId)).toBe(activityTime)

    const { result: hookResult } = renderHook(() => useInactivityTracker())

    // Get the time since activity
    const timeSince = hookResult.current.getTimeSinceActivity(tabId)

    // Should be exactly 5000ms (currentTime - activityTime)
    expect(timeSince).toBe(5000)

    // Reset mocked time
    vi.useRealTimers()
  })

  it('should return Infinity for non-existent tab', () => {
    const { result: hookResult } = renderHook(() => useInactivityTracker())

    const timeSince = hookResult.current.getTimeSinceActivity('non-existent')

    expect(timeSince).toBe(Number.POSITIVE_INFINITY)
  })

  it('should get all inactive tabs', () => {
    const { openTab } = useTabStore.getState()
    const activityStore = useActivityStore.getState()

    // Create tabs and get their IDs
    const result1 = openTab('https://example1.com', 'Example 1')
    const result2 = openTab('https://example2.com', 'Example 2')
    const result3 = openTab('https://example3.com', 'Example 3')

    const tabId1 = result1.success ? result1.data : ''
    const tabId2 = result2.success ? result2.data : ''
    const tabId3 = result3.success ? result3.data : ''

    // Set fixed current time
    const currentTime = 1000000
    vi.setSystemTime(currentTime)

    // Update activities with explicit timestamps
    const elevenMinutesAgo = currentTime - 11 * 60 * 1000
    const fiveMinutesAgo = currentTime - 5 * 60 * 1000
    const fifteenMinutesAgo = currentTime - 15 * 60 * 1000

    activityStore.updateActivity(tabId1, elevenMinutesAgo)
    activityStore.updateActivity(tabId2, fiveMinutesAgo)
    activityStore.updateActivity(tabId3, fifteenMinutesAgo)

    // Verify activities were set correctly
    expect(activityStore.getActivity(tabId1)).toBe(elevenMinutesAgo)
    expect(activityStore.getActivity(tabId2)).toBe(fiveMinutesAgo)
    expect(activityStore.getActivity(tabId3)).toBe(fifteenMinutesAgo)

    const { result: hookResult } = renderHook(() => useInactivityTracker())

    // Get tabs inactive for more than 10 minutes
    const inactiveTabs = hookResult.current.getInactiveTabs(10 * 60 * 1000)

    // Should return tabs 1 and 3 (inactive for >10 min)
    expect(inactiveTabs).toHaveLength(2)
    expect(inactiveTabs).toContain(tabId1)
    expect(inactiveTabs).toContain(tabId3)
    expect(inactiveTabs).not.toContain(tabId2) // tab2 is active (only 5 min old)

    // Reset mocked time
    vi.useRealTimers()
  })

  it('should reset all activity tracking', () => {
    const { openTab } = useTabStore.getState()
    const activityStore = useActivityStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 1000 }))

    // Set initial time
    const baseTime = 1000000
    vi.setSystemTime(baseTime)

    // First activity
    act(() => {
      hookResult.current.trackActivity(tabId)
    })

    const firstTime = activityStore.getActivity(tabId)
    expect(firstTime).toBe(baseTime)

    // Reset throttle map
    act(() => {
      hookResult.current.resetAll()
    })

    // Advance time and track again
    const newTime = baseTime + 100
    vi.setSystemTime(newTime)

    act(() => {
      hookResult.current.trackActivity(tabId)
    })

    // Get the updated time
    const secondTime = activityStore.getActivity(tabId)

    // Should be updated to the new time
    expect(secondTime).toBe(newTime)
    expect(secondTime).toBeGreaterThan(firstTime)

    // Reset mocked time
    vi.useRealTimers()
  })

  it('should not update store when updateStore is false', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    const initialTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime

    const { result: hookResult } = renderHook(() =>
      useInactivityTracker({ updateStore: false, throttle: 0 })
    )

    act(() => {
      hookResult.current.trackActivity(tabId)
    })

    const afterTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime

    expect(afterTime).toBe(initialTime) // Should not change
  })

  it('should track activity on active tab change', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    // Render hook
    renderHook(() => useInactivityTracker({ throttle: 0 }))

    const initialTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime

    // Change active tab
    act(() => {
      useTabStore.setState({ activeTabId: tabId })
    })

    // Wait for effect to run
    waitFor(() => {
      const newTime = useTabStore.getState().tabs.find((t) => t.id === tabId)?.lastActiveTime
      expect(newTime).toBeGreaterThan(initialTime ?? 0)
    })
  })

  it('should call onInactive callback for inactive tabs', async () => {
    // Create a mock function with better debugging
    const onInactive = vi.fn()

    // Set up test data
    const { openTab } = useTabStore.getState()
    const activityStore = useActivityStore.getState()

    // Create a tab
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    // Set fixed current time
    const currentTime = 1000000
    vi.setSystemTime(currentTime)

    // Set tab as inactive (5 minutes ago)
    const activityTime = currentTime - 5 * 60 * 1000
    activityStore.updateActivity(tabId, activityTime)

    // Verify the activity was set correctly
    expect(activityStore.getActivity(tabId)).toBe(activityTime)

    // Render the hook with the onInactive callback
    const { unmount } = renderHook(() =>
      useInactivityTracker({
        onInactive,
        inactivityThreshold: 2 * 60 * 1000, // 2 minutes
        checkInterval: 100, // Smaller interval for faster tests
      })
    )

    // Fast-forward time to trigger the check
    await act(async () => {
      vi.advanceTimersByTime(200) // More than the check interval
      await Promise.resolve() // Let any pending promises resolve
    })

    try {
      // Verify the callback was called with the correct arguments
      expect(onInactive).toHaveBeenCalledTimes(1)

      const [calledTabId, timeSinceActivity] = onInactive.mock.calls[0]
      expect(calledTabId).toBe(tabId)

      // Check the time since activity is approximately 5 minutes
      expect(timeSinceActivity).toBeGreaterThanOrEqual(5 * 60 * 1000 - 1000) // Allow 1s leeway
      expect(timeSinceActivity).toBeLessThanOrEqual(5 * 60 * 1000 + 1000)
    } finally {
      // Ensure cleanup
      unmount()
      vi.useRealTimers()
    }
  })

  it('should handle multiple tabs correctly', () => {
    const { openTab } = useTabStore.getState()

    const result1 = openTab('https://example1.com', 'Example 1')
    const result2 = openTab('https://example2.com', 'Example 2')

    const tabId1 = result1.success ? result1.data : ''
    const tabId2 = result2.success ? result2.data : ''

    const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

    // Track activity for both tabs
    act(() => {
      hookResult.current.trackActivity(tabId1)
      hookResult.current.trackActivity(tabId2)
    })

    const tabs = useTabStore.getState().tabs
    const tab1 = tabs.find((t) => t.id === tabId1)
    const tab2 = tabs.find((t) => t.id === tabId2)

    expect(tab1?.lastActiveTime).toBeGreaterThan(0)
    expect(tab2?.lastActiveTime).toBeGreaterThan(0)
  })
})
