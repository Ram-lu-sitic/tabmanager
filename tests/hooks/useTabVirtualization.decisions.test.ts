/**
 * useTabVirtualization - Decision Logic Tests
 * Tests for virtualization decisions and exclusions
 */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTabVirtualization } from '@/hooks/useTabVirtualization'
import { useTabStore } from '@/store'
import { setupStoreTest, setupFakeTimers } from '../helpers'

// Mock state capture functions
vi.mock('@/utils/stateCapture', () => ({
  captureTabState: vi.fn().mockResolvedValue({
    tabId: 'test',
    url: 'https://example.com',
    title: 'Test',
    timestamp: Date.now(),
  }),
  restoreTabState: vi.fn().mockResolvedValue(undefined),
}))

describe('useTabVirtualization - Decisions', () => {
  setupStoreTest()
  setupFakeTimers()

  describe('Virtualization Decision Calculation', () => {
    it('should calculate virtualization decisions', () => {
      // Arrange
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      // Create tabs
      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      // Make tab1 inactive
      updateLastActiveTime(tabId1, Date.now() - 20 * 60 * 1000) // 20 min ago
      updateLastActiveTime(tabId2, Date.now() - 1 * 60 * 1000) // 1 min ago

      const { result } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
        })
      )

      // Act - Enable virtualization
      act(() => {
        result.current.updateConfig({
          enabled: true,
          inactivityTimeout: 10 * 60 * 1000, // 10 minutes
        })
      })

      // Assert - Wait for decisions to update
      expect(result.current.decisions.length).toBeGreaterThan(0)
    })

    it('should check virtualization when called', () => {
      // Arrange
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Make tab inactive
      updateLastActiveTime(tabId, Date.now() - 20 * 60 * 1000)

      const { result: hookResult } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
        })
      )

      // Enable virtualization
      act(() => {
        hookResult.current.updateConfig({
          enabled: true,
          inactivityTimeout: 10 * 60 * 1000,
        })
      })

      // Act - Check virtualization
      act(() => {
        hookResult.current.checkVirtualization()
      })

      // Assert - Should have triggered virtualization check
      expect(hookResult.current.decisions.length).toBeGreaterThan(0)
    })

    it('should respect autoCheck option', () => {
      // Arrange
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      updateLastActiveTime(tabId, Date.now() - 20 * 60 * 1000)

      const { result: hookResult } = renderHook(() =>
        useTabVirtualization({
          autoCheck: true,
          checkInterval: 1000, // 1 second for test
        })
      )

      act(() => {
        hookResult.current.updateConfig({
          enabled: true,
          inactivityTimeout: 10 * 60 * 1000,
        })
      })

      // Act - Advance timers to trigger auto-check
      act(() => {
        vi.advanceTimersByTime(1100)
      })

      // Assert - Should have run check
      expect(hookResult.current.decisions.length).toBeGreaterThan(0)
    })
  })

  describe('Split View Exclusion', () => {
    it('should exclude tabs from visible split view', () => {
      // Arrange
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      // Create two tabs
      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      // Clear active tab so neither is active
      useTabStore.setState({ activeTabId: null })

      // Make both tabs inactive (20 minutes ago)
      const inactiveTime = Date.now() - 20 * 60 * 1000
      updateLastActiveTime(tabId1, inactiveTime)
      updateLastActiveTime(tabId2, inactiveTime)

      // Mark tab1 as visible in split view
      const visibleTabIds = new Set([tabId1])

      // Ensure tab2 is not already virtualized
      useTabStore.setState((state) => ({
        tabs: state.tabs.map((tab) => (tab.id === tabId2 ? { ...tab, virtualized: false } : tab)),
      }))

      const { result: hookResult } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
          visibleTabIds,
        })
      )

      // Act
      act(() => {
        hookResult.current.updateConfig({
          enabled: true,
          inactivityTimeout: 10 * 60 * 1000,
        })
      })

      // Assert
      const decisions = hookResult.current.decisions

      // tab1 should not be virtualized (in visible split)
      const tab1Decision = decisions.find((d) => d.tabId === tabId1)
      expect(tab1Decision?.shouldVirtualize).toBe(false)

      // tab2 should be virtualized
      const tab2Decision = decisions.find((d) => d.tabId === tabId2)
      expect(tab2Decision?.shouldVirtualize).toBe(true)
    })
  })

  describe('Locked Tabs Exclusion', () => {
    it('should exclude locked tabs', () => {
      // Arrange
      const { openTab, updateLastActiveTime, activateTab } = useTabStore.getState()

      // Create two tabs
      const result1 = openTab('https://example1.com', 'Example 1')
      const tabId1 = result1.success ? result1.data : ''
      const result2 = openTab('https://example2.com', 'Example 2')
      const tabId2 = result2.success ? result2.data : ''

      // Make tab1 active and tab2 inactive
      updateLastActiveTime(tabId1, Date.now())
      // Make tab2 inactive (20 minutes ago)
      updateLastActiveTime(tabId2, Date.now() - 20 * 60 * 1000)

      // Ensure tab2 is not virtualized yet
      useTabStore.setState((state) => ({
        tabs: state.tabs.map((tab) => (tab.id === tabId2 ? { ...tab, virtualized: false } : tab)),
      }))

      const lockedTabIds = new Set([tabId1])

      const { result: hookResult } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
          lockedTabIds,
        })
      )

      // Act
      act(() => {
        hookResult.current.updateConfig({
          enabled: true,
          inactivityTimeout: 10 * 60 * 1000,
        })
      })

      // Assert
      const decision = hookResult.current.decisions.find((d) => d.tabId === tabId1)
      expect(decision?.shouldVirtualize).toBe(false)
      expect(decision?.reason).toBe('LOCKED')
    })
  })
})
