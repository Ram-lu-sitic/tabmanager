/**
 * Tests for tabVirtualizationOperations slice
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useActivityStore, useTabStore } from '@/store'
import type { TabState } from '@/types/tab'

describe('tabVirtualizationOperations', () => {
  beforeEach(() => {
    // Reset store before each test
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: { maxTabs: 20, defaultAllowSleep: true },
      lastError: null,
    })
  })

  afterEach(() => {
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

  describe('virtualizeTab', () => {
    it('should mark tab as virtualized with saved state', () => {
      const { openTab, virtualizeTab } = useTabStore.getState()

      // Create a tab
      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      const tabId = result.success ? result.data : ''
      expect(tabId).toBeTruthy()

      // Virtualize the tab
      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        scrollPosition: { x: 100, y: 200 },
        screenshot: 'data:image/png;base64,mock',
        timestamp: Date.now(),
      }

      virtualizeTab(tabId, savedState)

      const tabs = useTabStore.getState().tabs
      const tab = tabs.find((t) => t.id === tabId)

      expect(tab?.virtualized).toBe(true)
      expect(tab?.savedState).toEqual(savedState)
    })

    it('should not affect other tabs', () => {
      const { openTab, virtualizeTab } = useTabStore.getState()

      // Create multiple tabs
      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      expect(result1.success && result2.success).toBe(true)
      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      // Virtualize only first tab
      const savedState: TabState = {
        url: 'https://example1.com',
        title: 'Example 1',
        timestamp: Date.now(),
      }

      virtualizeTab(tabId1, savedState)

      const tabs = useTabStore.getState().tabs
      const tab1 = tabs.find((t) => t.id === tabId1)
      const tab2 = tabs.find((t) => t.id === tabId2)

      expect(tab1?.virtualized).toBe(true)
      expect(tab2?.virtualized).toBe(false)
    })

    it('should handle non-existent tab gracefully', () => {
      const { virtualizeTab } = useTabStore.getState()

      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        timestamp: Date.now(),
      }

      // Should not throw
      expect(() => virtualizeTab('non-existent', savedState)).not.toThrow()
    })

    it('should preserve other tab properties', () => {
      const { openTab, pinTab, virtualizeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // Pin the tab
      pinTab(tabId)

      // Virtualize the tab
      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        timestamp: Date.now(),
      }

      virtualizeTab(tabId, savedState)

      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)

      expect(tab?.virtualized).toBe(true)
      expect(tab?.pinned).toBe(true) // Should still be pinned
      expect(tab?.url).toBe('https://example.com') // URL unchanged
    })
  })

  describe('devirtualizeTab', () => {
    it('should mark tab as non-virtualized', () => {
      const { openTab, virtualizeTab, devirtualizeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // First virtualize
      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        timestamp: Date.now(),
      }
      virtualizeTab(tabId, savedState)

      // Then devirtualize
      devirtualizeTab(tabId)

      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)

      expect(tab?.virtualized).toBe(false)
      expect(tab?.loading).toBe(true) // Should be loading
    })

    it('should set loading state when devirtualizing', () => {
      const { openTab, virtualizeTab, devirtualizeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        timestamp: Date.now(),
      }

      virtualizeTab(tabId, savedState)
      devirtualizeTab(tabId)

      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)

      expect(tab?.loading).toBe(true)
      expect(tab?.virtualized).toBe(false)
    })

    it('should keep savedState for restoration', () => {
      const { openTab, virtualizeTab, devirtualizeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        scrollPosition: { x: 100, y: 200 },
        timestamp: Date.now(),
      }

      virtualizeTab(tabId, savedState)
      devirtualizeTab(tabId)

      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)

      // savedState should still be present for IFrameWrapper to restore
      expect(tab?.savedState).toEqual(savedState)
    })

    it('should handle non-existent tab gracefully', () => {
      const { devirtualizeTab } = useTabStore.getState()

      // Should not throw
      expect(() => devirtualizeTab('non-existent')).not.toThrow()
    })

    it('should not affect other tabs', () => {
      const { openTab, virtualizeTab, devirtualizeTab } = useTabStore.getState()

      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      const savedState: TabState = {
        url: 'https://example1.com',
        title: 'Example 1',
        timestamp: Date.now(),
      }

      // Virtualize both
      virtualizeTab(tabId1, savedState)
      virtualizeTab(tabId2, { ...savedState, url: 'https://example2.com' })

      // Devirtualize only first
      devirtualizeTab(tabId1)

      const tabs = useTabStore.getState().tabs
      const tab1 = tabs.find((t) => t.id === tabId1)
      const tab2 = tabs.find((t) => t.id === tabId2)

      expect(tab1?.virtualized).toBe(false)
      expect(tab2?.virtualized).toBe(true)
    })
  })

  describe('updateLastActiveTime', () => {
    it('should update lastActiveTime for a tab', () => {
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const initialTime = useActivityStore.getState().getActivity(tabId)

      // Wait a bit
      const newTime = Date.now() + 1000

      updateLastActiveTime(tabId, newTime)

      // Check Activity Store (not tab object) - performance optimization
      const activityTime = useActivityStore.getState().getActivity(tabId)

      expect(activityTime).toBe(newTime)
      expect(activityTime).not.toBe(initialTime)
    })

    it('should use current time when timestamp not provided', () => {
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const beforeUpdate = Date.now()
      updateLastActiveTime(tabId)
      const afterUpdate = Date.now()

      // Check Activity Store (not tab object) - performance optimization
      const activityTime = useActivityStore.getState().getActivity(tabId)

      expect(activityTime).toBeGreaterThanOrEqual(beforeUpdate)
      expect(activityTime).toBeLessThanOrEqual(afterUpdate)
    })

    it('should not affect other tabs', () => {
      const { openTab, updateLastActiveTime } = useTabStore.getState()

      const result1 = openTab('https://example1.com', 'Example 1')
      const result2 = openTab('https://example2.com', 'Example 2')

      const tabId1 = result1.success ? result1.data : ''
      const tabId2 = result2.success ? result2.data : ''

      const tab2InitialTime = useActivityStore.getState().getActivity(tabId2)

      // Update only first tab
      const newTime = Date.now() + 5000
      updateLastActiveTime(tabId1, newTime)

      // Check Activity Store (not tab objects) - performance optimization
      const tab1ActivityTime = useActivityStore.getState().getActivity(tabId1)
      const tab2ActivityTime = useActivityStore.getState().getActivity(tabId2)

      expect(tab1ActivityTime).toBe(newTime)
      expect(tab2ActivityTime).toBe(tab2InitialTime)
    })

    it('should handle non-existent tab gracefully', () => {
      const { updateLastActiveTime } = useTabStore.getState()

      // Should not throw
      expect(() => updateLastActiveTime('non-existent', Date.now())).not.toThrow()
    })

    it('should preserve other tab properties', () => {
      const { openTab, pinTab, updateLastActiveTime } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      pinTab(tabId)

      const newTime = Date.now() + 1000
      updateLastActiveTime(tabId, newTime)

      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)

      // Check Activity Store for lastActiveTime (not tab object) - performance optimization
      const activityTime = useActivityStore.getState().getActivity(tabId)
      expect(activityTime).toBe(newTime)

      // Tab properties should be unchanged
      expect(tab?.pinned).toBe(true) // Should still be pinned
      expect(tab?.url).toBe('https://example.com') // URL unchanged
    })
  })

  describe('Integration tests', () => {
    it('should handle complete virtualization lifecycle', () => {
      const { openTab, virtualizeTab, devirtualizeTab, updateLastActiveTime } =
        useTabStore.getState()

      // 1. Create tab
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      // 2. Update active time
      const activeTime = Date.now()
      updateLastActiveTime(tabId, activeTime)

      // Check Activity Store (not tab object) - performance optimization
      let activityTime = useActivityStore.getState().getActivity(tabId)
      expect(activityTime).toBe(activeTime)

      // 3. Virtualize
      const savedState: TabState = {
        url: 'https://example.com',
        title: 'Example',
        scrollPosition: { x: 100, y: 200 },
        timestamp: Date.now(),
      }
      virtualizeTab(tabId, savedState)

      let tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
      expect(tab?.virtualized).toBe(true)
      expect(tab?.savedState).toEqual(savedState)

      // 4. Devirtualize
      devirtualizeTab(tabId)

      tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
      expect(tab?.virtualized).toBe(false)
      expect(tab?.loading).toBe(true)

      // 5. Update active time again
      const newActiveTime = Date.now() + 1000
      updateLastActiveTime(tabId, newActiveTime)

      // Check Activity Store again (not tab object) - performance optimization
      activityTime = useActivityStore.getState().getActivity(tabId)
      expect(activityTime).toBe(newActiveTime)
    })
  })
})
