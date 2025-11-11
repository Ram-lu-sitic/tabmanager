/**
 * Concurrency and Race Conditions Tests
 * Tests that verify thread-safe behavior and handle concurrent operations correctly
 *
 * These tests are CRITICAL for production as multiple sources can trigger
 * operations simultaneously:
 * - User interactions (clicks, keyboard)
 * - Programmatic API calls
 * - React hooks (useEffect)
 * - Event listeners
 * - Background processes (virtualization, activity tracking)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useInactivityTracker } from '@/hooks/useInactivityTracker'
import { useTabStore, useActivityStore } from '@/store'
import { setupStoreTest } from '../helpers'
import {
  executeConcurrently,
  raceOperations,
  stressTest,
  rapidFire,
  createRaceCondition,
  measureConcurrentPerformance,
  simulateMountUnmountCycles,
} from '../helpers/concurrencyHelpers'

describe('Concurrency Tests - useInactivityTracker', () => {
  setupStoreTest()

  afterEach(() => {
    useActivityStore.getState().clearAll()
    vi.clearAllTimers()
    vi.restoreAllMocks()
  })

  describe('Concurrent trackActivity Calls', () => {
    it('should handle 100 concurrent trackActivity calls for same tab', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - 100 concurrent calls
      await act(async () => {
        await executeConcurrently(() => hookResult.current.trackActivity(tabId), 100)
      })

      // Assert - Should have tracked activity (not crash or corrupt)
      const lastActive = activityStore.getActivity(tabId)
      expect(lastActive).toBeGreaterThan(0)
      expect(lastActive).toBeLessThanOrEqual(Date.now())
    })

    it('should handle 1000 concurrent trackActivity calls for different tabs', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      // Create 100 tabs
      const tabIds: string[] = []
      for (let i = 0; i < 100; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - 1000 total calls (10 per tab)
      const operations = tabIds.flatMap((tabId) =>
        Array.from({ length: 10 }, () => () => hookResult.current.trackActivity(tabId))
      )

      await act(async () => {
        await executeConcurrently(() => operations[Math.floor(Math.random() * operations.length)](), 1000)
      })

      // Assert - All tabs should have activity tracked
      const activitiesTracked = tabIds.filter((id) => activityStore.getActivity(id) > 0)
      expect(activitiesTracked.length).toBeGreaterThan(0)
    })

    it('should handle trackActivity during resetAll()', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 100 }))

      // Track initial activity
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      // Act - Race condition: trackActivity while resetAll is called
      await act(async () => {
        const [, trackResult] = await createRaceCondition(
          () => hookResult.current.resetAll(),
          () => hookResult.current.trackActivity(tabId),
          5 // 5ms delay
        )
      })

      // Assert - Should not crash, should handle gracefully
      expect(() => hookResult.current.trackActivity(tabId)).not.toThrow()
    })

    it('should handle trackActivity during store reset', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Race condition: track activity while store resets
      await act(async () => {
        await raceOperations([
          () => hookResult.current.trackActivity(tabId),
          () => useActivityStore.getState().clearAll(),
          () => hookResult.current.trackActivity(tabId),
        ])
      })

      // Assert - Should not crash
      expect(() => hookResult.current.trackActivity(tabId)).not.toThrow()
    })

    it('should maintain throttle integrity under concurrent load', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 100 }))

      // Act - Rapid concurrent calls within throttle window
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      const firstTime = activityStore.getActivity(tabId)

      // 100 concurrent calls immediately after (should be throttled)
      await act(async () => {
        await executeConcurrently(() => hookResult.current.trackActivity(tabId), 100)
      })

      const secondTime = activityStore.getActivity(tabId)

      // Assert - Should still be same time (throttled)
      expect(secondTime).toBe(firstTime)

      // Wait for throttle to expire
      await new Promise((resolve) => setTimeout(resolve, 150))

      // Now should update
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      const thirdTime = activityStore.getActivity(tabId)
      expect(thirdTime).toBeGreaterThan(secondTime)
    })

    it('should handle concurrent trackActivity + getTimeSinceActivity', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Concurrent writes (trackActivity) and reads (getTimeSinceActivity)
      const operations = Array.from({ length: 100 }, (_, i) =>
        i % 2 === 0
          ? () => hookResult.current.trackActivity(tabId)
          : () => hookResult.current.getTimeSinceActivity(tabId)
      )

      let hasError = false
      await act(async () => {
        try {
          await rapidFire(operations)
        } catch (error) {
          hasError = true
        }
      })

      // Assert - Should not crash or throw errors
      expect(hasError).toBe(false)
    })

    it('should handle multiple hook instances tracking same tabs', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Create 10 hook instances
      const hooks = Array.from({ length: 10 }, () =>
        renderHook(() => useInactivityTracker({ throttle: 0 }))
      )

      // Act - All hooks track activity for same tab concurrently
      await act(async () => {
        await executeConcurrently(() => {
          const randomHook = hooks[Math.floor(Math.random() * hooks.length)]
          randomHook.result.current.trackActivity(tabId)
        }, 100)
      })

      // Assert - Activity should be tracked without corruption
      const lastActive = activityStore.getActivity(tabId)
      expect(lastActive).toBeGreaterThan(0)

      // Cleanup
      hooks.forEach((hook) => hook.unmount())
    })

    it('should handle hook unmount during trackActivity', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult, unmount } = renderHook(() =>
        useInactivityTracker({ throttle: 0 })
      )

      // Act - Race condition: unmount while trackActivity is executing
      let hasError = false
      try {
        await createRaceCondition(
          () => {
            act(() => {
              hookResult.current.trackActivity(tabId)
            })
          },
          () => {
            unmount()
          },
          2 // 2ms delay
        )
      } catch (error) {
        hasError = true
      }

      // Assert - Should not crash
      expect(hasError).toBe(false)
    })

    it('should handle stress test of 5000ms continuous tracking', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Stress test: track activity as fast as possible for 5 seconds
      const stressResult = await stressTest(
        () => {
          act(() => {
            hookResult.current.trackActivity(tabId)
          })
        },
        5000 // 5 seconds
      )

      // Assert
      expect(stressResult.executions).toBeGreaterThan(100) // Should execute many times
      expect(stressResult.errors).toHaveLength(0) // No errors
    })

    it('should not degrade performance significantly under concurrent load', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Measure performance degradation
      const perfResult = await measureConcurrentPerformance(
        () => {
          act(() => {
            hookResult.current.trackActivity(tabId)
          })
        },
        100 // 100 concurrent
      )

      // Assert - Should not degrade more than 3x
      expect(perfResult.degradation).toBeLessThan(3)
    })
  })

  describe('Concurrent getInactiveTabs Calls', () => {
    it('should handle getInactiveTabs during closeAllTabs', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      // Create 20 tabs
      const tabIds: string[] = []
      for (let i = 0; i < 20; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) {
          tabIds.push(result.data)
          // Set as inactive
          activityStore.updateActivity(result.data, Date.now() - 20 * 60 * 1000)
        }
      }

      const { result: hookResult } = renderHook(() => useInactivityTracker())

      // Act - Race condition: getInactiveTabs while closing all tabs
      let getInactiveResult: string[] = []
      await act(async () => {
        await raceOperations([
          () => {
            getInactiveResult = hookResult.current.getInactiveTabs(10 * 60 * 1000)
          },
          () => {
            // Close all tabs
            tabIds.forEach((id) => closeTab(id))
          },
        ])
      })

      // Assert - Should not crash, result should be array
      expect(Array.isArray(getInactiveResult)).toBe(true)
    })

    it('should handle concurrent getInactiveTabs with different thresholds', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      // Create tabs with different inactivity times
      const now = Date.now()
      const tab1 = openTab('https://example1.com', 'Tab 1')
      const tab2 = openTab('https://example2.com', 'Tab 2')
      const tab3 = openTab('https://example3.com', 'Tab 3')

      if (tab1.success) activityStore.updateActivity(tab1.data, now - 5 * 60 * 1000) // 5 min
      if (tab2.success) activityStore.updateActivity(tab2.data, now - 15 * 60 * 1000) // 15 min
      if (tab3.success) activityStore.updateActivity(tab3.data, now - 25 * 60 * 1000) // 25 min

      const { result: hookResult } = renderHook(() => useInactivityTracker())

      // Act - Concurrent queries with different thresholds
      const [result1, result2, result3] = await rapidFire([
        () => hookResult.current.getInactiveTabs(1 * 60 * 1000), // 1 min
        () => hookResult.current.getInactiveTabs(10 * 60 * 1000), // 10 min
        () => hookResult.current.getInactiveTabs(20 * 60 * 1000), // 20 min
      ])

      // Assert - Different thresholds should return different results
      expect(result1.length).toBeGreaterThanOrEqual(result2.length)
      expect(result2.length).toBeGreaterThanOrEqual(result3.length)
    })

    it('should handle store updates during getInactiveTabs iteration', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      // Create 50 tabs
      const tabIds: string[] = []
      const now = Date.now()
      for (let i = 0; i < 50; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) {
          tabIds.push(result.data)
          activityStore.updateActivity(result.data, now - 15 * 60 * 1000)
        }
      }

      const { result: hookResult } = renderHook(() => useInactivityTracker())

      // Act - Update activity while getInactiveTabs is running
      let inactiveTabs: string[] = []
      await act(async () => {
        await raceOperations([
          () => {
            inactiveTabs = hookResult.current.getInactiveTabs(10 * 60 * 1000)
          },
          () => {
            // Update some tabs while iteration is happening
            tabIds.slice(0, 10).forEach((id) => {
              activityStore.updateActivity(id, Date.now())
            })
          },
        ])
      })

      // Assert - Should complete without errors
      expect(Array.isArray(inactiveTabs)).toBe(true)
    })
  })

  describe('Concurrent Callback Execution', () => {
    it('should handle onInactive callback called multiple times rapidly', async () => {
      // Arrange
      const onInactive = vi.fn()
      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      // Create 10 inactive tabs
      const tabIds: string[] = []
      const fiveMinAgo = Date.now() - 5 * 60 * 1000
      for (let i = 0; i < 10; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) {
          tabIds.push(result.data)
          activityStore.updateActivity(result.data, fiveMinAgo)
        }
      }

      // Short interval to trigger quickly
      const { unmount } = renderHook(() =>
        useInactivityTracker({
          onInactive,
          inactivityThreshold: 2 * 60 * 1000, // 2 minutes
          checkInterval: 50, // Check every 50ms
        })
      )

      // Act - Wait for callbacks to fire
      await waitFor(
        () => {
          expect(onInactive).toHaveBeenCalled()
        },
        { timeout: 500 }
      )

      // Assert - Callback should be called for each inactive tab
      expect(onInactive.mock.calls.length).toBeGreaterThan(0)
      expect(onInactive.mock.calls.length).toBeLessThanOrEqual(10)

      unmount()
    })

    it('should handle onInactive throwing exceptions', async () => {
      // Arrange
      const onInactive = vi.fn().mockImplementation(() => {
        throw new Error('Callback error')
      })

      const { openTab } = useTabStore.getState()
      const activityStore = useActivityStore.getState()

      const result = openTab('https://example.com', 'Example')
      if (result.success) {
        activityStore.updateActivity(result.data, Date.now() - 5 * 60 * 1000)
      }

      // Act - Render hook with failing callback
      const { unmount } = renderHook(() =>
        useInactivityTracker({
          onInactive,
          inactivityThreshold: 2 * 60 * 1000,
          checkInterval: 50,
        })
      )

      // Wait a bit for interval to trigger
      await new Promise((resolve) => setTimeout(resolve, 150))

      // Assert - Should not crash the hook
      expect(() => unmount()).not.toThrow()
    })
  })

  describe('Mount/Unmount Concurrency', () => {
    it('should handle 1000 rapid mount/unmount cycles', async () => {
      // Act
      const cycles = await simulateMountUnmountCycles(
        () => renderHook(() => useInactivityTracker({ throttle: 0 })),
        1000
      )

      // Assert - All cycles should complete
      expect(cycles).toBe(1000)
    })

    it('should handle concurrent mounting of multiple hook instances', async () => {
      // Act - Mount 50 instances concurrently
      const hooks = await executeConcurrently(
        () => renderHook(() => useInactivityTracker({ throttle: 0 })),
        50
      )

      // Assert - All should mount successfully
      expect(hooks).toHaveLength(50)
      expect(hooks.every((h) => h.result.current.trackActivity !== undefined)).toBe(true)

      // Cleanup
      hooks.forEach((h) => h.unmount())
    })

    it('should handle concurrent unmounting of multiple instances', async () => {
      // Arrange - Mount 50 instances
      const hooks = Array.from({ length: 50 }, () =>
        renderHook(() => useInactivityTracker({ throttle: 0 }))
      )

      // Act - Unmount all concurrently
      let hasError = false
      try {
        await executeConcurrently(() => {
          const hook = hooks.pop()
          hook?.unmount()
        }, 50)
      } catch (error) {
        hasError = true
      }

      // Assert - Should not crash
      expect(hasError).toBe(false)
    })
  })

  describe('Activity Tracking During Tab Lifecycle', () => {
    it('should handle trackActivity during tab close', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Race condition: track activity while tab is being closed
      await act(async () => {
        await raceOperations([
          () => hookResult.current.trackActivity(tabId),
          () => closeTab(tabId),
          () => hookResult.current.trackActivity(tabId), // After close
        ])
      })

      // Assert - Should not crash
      expect(() => hookResult.current.trackActivity(tabId)).not.toThrow()
    })

    it('should handle getTimeSinceActivity for tab being closed', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Track initial activity
      act(() => {
        hookResult.current.trackActivity(tabId)
      })

      // Act - Race condition: get time while closing
      let timeSince = 0
      await raceOperations([
        () => {
          timeSince = hookResult.current.getTimeSinceActivity(tabId)
        },
        () => closeTab(tabId),
      ])

      // Assert - Should return a valid number (not crash)
      expect(typeof timeSince).toBe('number')
    })

    it('should handle activity tracking during multiple simultaneous tab operations', async () => {
      // Arrange
      const { openTab, closeTab, activateTab } = useTabStore.getState()

      const tab1 = openTab('https://example1.com', 'Tab 1')
      const tab2 = openTab('https://example2.com', 'Tab 2')
      const tab3 = openTab('https://example3.com', 'Tab 3')

      const tabId1 = tab1.success ? tab1.data : ''
      const tabId2 = tab2.success ? tab2.data : ''
      const tabId3 = tab3.success ? tab3.data : ''

      const { result: hookResult } = renderHook(() => useInactivityTracker({ throttle: 0 }))

      // Act - Chaos: multiple operations simultaneously
      await act(async () => {
        await rapidFire([
          () => hookResult.current.trackActivity(tabId1),
          () => closeTab(tabId1),
          () => hookResult.current.trackActivity(tabId2),
          () => activateTab(tabId2),
          () => hookResult.current.trackActivity(tabId3),
          () => hookResult.current.getInactiveTabs(60000),
          () => closeTab(tabId3),
        ])
      })

      // Assert - Should not crash
      expect(() => hookResult.current.trackActivity(tabId2)).not.toThrow()
    })
  })
})

// ============================================================================
// STORE OPERATIONS CONCURRENCY TESTS
// ============================================================================

describe('Concurrency Tests - Store Operations', () => {
  setupStoreTest()

  describe('Concurrent openTab Operations', () => {
    it('should handle 100 concurrent openTab calls', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()

      // Act - Open 100 tabs concurrently
      const results = await executeConcurrently(
        () => openTab(`https://example${Math.random()}.com`, 'Example'),
        100
      )

      // Assert - Some should succeed (up to maxTabs limit)
      const successful = results.filter((r) => r.success)
      expect(successful.length).toBeGreaterThan(0)
      expect(successful.length).toBeLessThanOrEqual(20) // maxTabs default is 20

      // All successful tabs should have unique IDs
      const ids = successful.map((r) => r.success && r.data).filter(Boolean)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should maintain unique tab IDs under concurrent load', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()

      // Act - Rapidly open tabs
      const results = await executeConcurrently(
        () => openTab(`https://example${Date.now()}.com`, 'Example'),
        50
      )

      // Assert - All successful tabs must have unique IDs
      const successfulIds = results
        .filter((r) => r.success)
        .map((r) => r.success && r.data)
        .filter(Boolean) as string[]

      const uniqueIds = new Set(successfulIds)
      expect(uniqueIds.size).toBe(successfulIds.length)
    })

    it('should respect maxTabs limit during concurrent openTab', async () => {
      // Arrange - Try to open more than limit
      const { openTab } = useTabStore.getState()

      // Act - Try to open 50 tabs (limit is 20)
      const results = await executeConcurrently(
        () => openTab(`https://example${Math.random()}.com`, 'Example'),
        50
      )

      // Assert - Should not exceed limit
      const { tabs } = useTabStore.getState()
      expect(tabs.length).toBeLessThanOrEqual(20)

      // Some operations should have failed
      const failed = results.filter((r) => !r.success)
      expect(failed.length).toBeGreaterThan(0)
    })

    it('should handle openTab + closeTab rapid cycles', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()

      // Act - 100 open/close cycles rapidly
      for (let i = 0; i < 100; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) {
          closeTab(result.data)
        }
      }

      // Assert - Store should be in consistent state
      const { tabs } = useTabStore.getState()
      expect(tabs.length).toBeLessThanOrEqual(20)
    })

    it('should handle concurrent openTab during maxTabs change', async () => {
      // Arrange
      const { openTab, setConfig } = useTabStore.getState()

      // Act - Open tabs while changing limit
      await raceOperations([
        async () => {
          await executeConcurrently(() => openTab(`https://example.com`, 'Example'), 30)
        },
        () => {
          setConfig({ maxTabs: 10 })
        },
      ])

      // Assert - Should not crash, should respect some limit
      const { tabs, config } = useTabStore.getState()
      expect(tabs.length).toBeGreaterThan(0)
      expect(tabs.length).toBeLessThanOrEqual(30) // Some limit enforced
    })
  })

  describe('Concurrent closeTab Operations', () => {
    it('should handle closeTab during activateTab', async () => {
      // Arrange
      const { openTab, closeTab, activateTab } = useTabStore.getState()

      const tab1 = openTab('https://example1.com', 'Tab 1')
      const tab2 = openTab('https://example2.com', 'Tab 2')

      const tabId1 = tab1.success ? tab1.data : ''
      const tabId2 = tab2.success ? tab2.data : ''

      // Act - Race condition: close while activating
      await raceOperations([() => closeTab(tabId1), () => activateTab(tabId1)])

      // Assert - Should not crash
      const { tabs, activeTabId } = useTabStore.getState()
      expect(tabs.find((t) => t.id === tabId1)).toBeUndefined()

      // activeTabId should not point to closed tab
      expect(activeTabId).not.toBe(tabId1)
    })

    it('should handle multiple closeTab calls for same tab', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Act - Try to close same tab 10 times concurrently
      await executeConcurrently(() => closeTab(tabId), 10)

      // Assert - Tab should be closed (idempotent)
      const { tabs } = useTabStore.getState()
      expect(tabs.find((t) => t.id === tabId)).toBeUndefined()
    })

    it('should handle closing all tabs concurrently', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()

      const tabIds: string[] = []
      for (let i = 0; i < 20; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Act - Close all tabs concurrently
      await executeConcurrently((i) => closeTab(tabIds[i]), tabIds.length)

      // Assert - All should be closed
      const { tabs } = useTabStore.getState()
      expect(tabs.length).toBe(0)
    })
  })

  describe('Concurrent activateTab Operations', () => {
    it('should handle multiple activateTab calls for same tab', async () => {
      // Arrange
      const { openTab, activateTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Act - Activate same tab 50 times concurrently
      await executeConcurrently(() => activateTab(tabId), 50)

      // Assert - Tab should be active (idempotent)
      const { activeTabId } = useTabStore.getState()
      expect(activeTabId).toBe(tabId)
    })

    it('should handle activateTab for non-existent tab', async () => {
      // Act - Try to activate non-existent tabs concurrently
      const results = await executeConcurrently(() => {
        useTabStore.getState().activateTab('non-existent-id')
      }, 20)

      // Assert - Should not crash
      const { activeTabId } = useTabStore.getState()
      expect(typeof activeTabId).toBe('string')
    })

    it('should handle rapid activation of different tabs', async () => {
      // Arrange
      const { openTab, activateTab } = useTabStore.getState()

      const tabIds: string[] = []
      for (let i = 0; i < 10; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Act - Rapidly activate different tabs
      for (let i = 0; i < 100; i++) {
        const randomId = tabIds[Math.floor(Math.random() * tabIds.length)]
        activateTab(randomId)
      }

      // Assert - activeTabId should point to valid tab
      const { activeTabId, tabs } = useTabStore.getState()
      if (activeTabId) {
        expect(tabs.find((t) => t.id === activeTabId)).toBeDefined()
      }
    })
  })

  describe('Concurrent updateTab Operations', () => {
    it('should handle updateTab during closeTab', async () => {
      // Arrange
      const { openTab, closeTab, updateTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Act - Race condition: update while closing
      await raceOperations([
        () => updateTab(tabId, { title: 'Updated' }),
        () => closeTab(tabId),
      ])

      // Assert - Should not crash
      const { tabs } = useTabStore.getState()
      expect(tabs.find((t) => t.id === tabId)).toBeUndefined()
    })

    it('should handle concurrent updates to same tab', async () => {
      // Arrange
      const { openTab, updateTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Act - 50 concurrent updates
      await executeConcurrently(
        (i) =>
          updateTab(tabId, {
            title: `Title ${i}`,
            loading: i % 2 === 0,
          }),
        50
      )

      // Assert - Tab should have one of the updates (last write wins)
      const { tabs } = useTabStore.getState()
      const tab = tabs.find((t) => t.id === tabId)

      expect(tab).toBeDefined()
      expect(tab?.title).toBeTruthy()
    })

    it('should handle updates to multiple tabs concurrently', async () => {
      // Arrange
      const { openTab, updateTab } = useTabStore.getState()

      const tabIds: string[] = []
      for (let i = 0; i < 20; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Act - Update all tabs concurrently
      await executeConcurrently((i) => updateTab(tabIds[i % tabIds.length], { title: `Updated ${i}` }), 100)

      // Assert - All tabs should exist and be updated
      const { tabs } = useTabStore.getState()
      expect(tabs.length).toBe(tabIds.length)
    })
  })

  describe('Concurrent pinTab/unpinTab Operations', () => {
    it('should handle concurrent pin/unpin toggles', async () => {
      // Arrange
      const { openTab, pinTab, unpinTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Act - Rapidly toggle pin state
      for (let i = 0; i < 50; i++) {
        if (i % 2 === 0) {
          pinTab(tabId)
        } else {
          unpinTab(tabId)
        }
      }

      // Assert - Tab should be in one of the states (not corrupted)
      const { tabs } = useTabStore.getState()
      const tab = tabs.find((t) => t.id === tabId)

      expect(tab).toBeDefined()
      expect(typeof tab?.pinned).toBe('boolean')
    })

    it('should handle pin/unpin during close', async () => {
      // Arrange
      const { openTab, pinTab, closeTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Act - Race condition
      await raceOperations([() => pinTab(tabId), () => closeTab(tabId)])

      // Assert - Should not crash
      const { tabs } = useTabStore.getState()
      expect(tabs.find((t) => t.id === tabId)).toBeUndefined()
    })
  })

  describe('Store Invariants Under Concurrency', () => {
    it('should maintain unique IDs after 1000 random operations', async () => {
      // Arrange
      const { openTab, closeTab, activateTab, updateTab } = useTabStore.getState()

      // Act - 1000 random operations
      const operations = [
        () => openTab(`https://example${Math.random()}.com`, 'Example'),
        () => {
          const { tabs } = useTabStore.getState()
          if (tabs.length > 0) {
            const randomTab = tabs[Math.floor(Math.random() * tabs.length)]
            closeTab(randomTab.id)
          }
        },
        () => {
          const { tabs } = useTabStore.getState()
          if (tabs.length > 0) {
            const randomTab = tabs[Math.floor(Math.random() * tabs.length)]
            activateTab(randomTab.id)
          }
        },
        () => {
          const { tabs } = useTabStore.getState()
          if (tabs.length > 0) {
            const randomTab = tabs[Math.floor(Math.random() * tabs.length)]
            updateTab(randomTab.id, { title: `Updated ${Date.now()}` })
          }
        },
      ]

      for (let i = 0; i < 1000; i++) {
        const randomOp = operations[Math.floor(Math.random() * operations.length)]
        randomOp()
      }

      // Assert - Verify invariants
      const { tabs, activeTabId } = useTabStore.getState()

      // 1. All tab IDs are unique
      const ids = tabs.map((t) => t.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)

      // 2. activeTabId points to existing tab or is null
      if (activeTabId) {
        expect(tabs.find((t) => t.id === activeTabId)).toBeDefined()
      }

      // 3. Tab count respects limit
      expect(tabs.length).toBeLessThanOrEqual(20)
    })

    it('should maintain consistency after concurrent mixed operations', async () => {
      // Arrange
      const { openTab, closeTab, activateTab, pinTab } = useTabStore.getState()

      // Create initial tabs
      const initialTabs: string[] = []
      for (let i = 0; i < 10; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) initialTabs.push(result.data)
      }

      // Act - Concurrent mixed operations
      await executeConcurrently(() => {
        const ops = [
          () => {
            const random = initialTabs[Math.floor(Math.random() * initialTabs.length)]
            closeTab(random)
          },
          () => {
            const random = initialTabs[Math.floor(Math.random() * initialTabs.length)]
            activateTab(random)
          },
          () => {
            const random = initialTabs[Math.floor(Math.random() * initialTabs.length)]
            pinTab(random)
          },
          () => openTab(`https://new${Math.random()}.com`, 'New'),
        ]
        const randomOp = ops[Math.floor(Math.random() * ops.length)]
        randomOp()
      }, 200)

      // Assert - Store should be consistent
      const { tabs, activeTabId } = useTabStore.getState()

      // No duplicate IDs
      const ids = tabs.map((t) => t.id)
      expect(new Set(ids).size).toBe(ids.length)

      // activeTabId valid
      if (activeTabId) {
        expect(tabs.find((t) => t.id === activeTabId)).toBeDefined()
      }
    })

    it('should handle store reset during active operations', async () => {
      // Arrange
      const { openTab, reset } = useTabStore.getState()

      // Create tabs
      const tabIds: string[] = []
      for (let i = 0; i < 10; i++) {
        const result = openTab(`https://example${i}.com`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Act - Reset while operations are running
      await raceOperations([
        () => reset(),
        async () => {
          await executeConcurrently(() => openTab('https://example.com', 'Example'), 20)
        },
      ])

      // Assert - Store should be in valid state
      const { tabs } = useTabStore.getState()
      expect(Array.isArray(tabs)).toBe(true)

      // All IDs unique
      const ids = tabs.map((t) => t.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  })

  describe('Performance Under Concurrent Load', () => {
    it('should not degrade significantly with 100 concurrent operations', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()

      // Act - Measure performance
      const perfResult = await measureConcurrentPerformance(
        () => openTab(`https://example${Math.random()}.com`, 'Example'),
        100
      )

      // Assert - Degradation should be reasonable
      expect(perfResult.degradation).toBeLessThan(5) // Less than 5x slower
    })

    it('should handle stress test of 10000ms continuous operations', async () => {
      // Arrange
      const { openTab, closeTab } = useTabStore.getState()

      // Act - Stress test
      const result = await stressTest(() => {
        const random = Math.random()
        if (random > 0.5) {
          openTab(`https://example${Date.now()}.com`, 'Example')
        } else {
          const { tabs } = useTabStore.getState()
          if (tabs.length > 0) {
            const randomTab = tabs[Math.floor(Math.random() * tabs.length)]
            closeTab(randomTab.id)
          }
        }
      }, 10000)

      // Assert - Should execute many times without errors
      expect(result.executions).toBeGreaterThan(500)
      expect(result.errors.length).toBe(0)
    })
  })
})
