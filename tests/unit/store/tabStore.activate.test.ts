/**
 * Tab Store - Activate Tab Tests
 * Tests for tab activation, sleep, and wake operations
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTabStore } from '@/store'
import { setupStoreTest } from '../../helpers'

describe('TabStore - activateTab', () => {
  setupStoreTest()

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('Tab Activation', () => {
    it('should set activeTabId', () => {
      const { openTab, activateTab } = useTabStore.getState()

      // Arrange
      openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      openTab('https://example.com/3', 'Tab 3')

      expect(result2.success).toBe(true)

      // Act
      if (result2.success) {
        activateTab(result2.data)

        // Assert
        const { activeTabId } = useTabStore.getState()
        expect(activeTabId).toBe(result2.data)
      }
    })

    it('should update lastActiveTime', () => {
      const { openTab, activateTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const initialTime = useTabStore.getState().tabs[0].lastActiveTime

        // Advance time to ensure difference
        vi.advanceTimersByTime(100)

        activateTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].lastActiveTime).toBeGreaterThan(initialTime)
      }
    })

    it('should wake sleeping tab', () => {
      const { openTab, sleepTab, activateTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        sleepTab(result.data)
        activateTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].sleeping).toBe(false)
      }
    })

    it('should restore virtualized tab', () => {
      const { openTab, updateTab, activateTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        updateTab(result.data, { virtualized: true })
        activateTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].virtualized).toBe(false)
      }
    })
  })

  describe('Sleep Operations', () => {
    it('should sleep tab', () => {
      const { openTab, sleepTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        sleepTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].sleeping).toBe(true)
      }
    })

    it('should wake tab', () => {
      const { openTab, sleepTab, wakeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        sleepTab(result.data)
        wakeTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].sleeping).toBe(false)
      }
    })

    it('should update lastActiveTime when waking', () => {
      const { openTab, sleepTab, wakeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const initialTime = useTabStore.getState().tabs[0].lastActiveTime

        sleepTab(result.data)

        // Advance time
        vi.advanceTimersByTime(100)

        wakeTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].lastActiveTime).toBeGreaterThanOrEqual(initialTime)
      }
    })
  })

  describe('Pin Operations', () => {
    it('should pin tab', () => {
      const { openTab, pinTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        pinTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].pinned).toBe(true)
      }
    })

    it('should unpin tab', () => {
      const { openTab, pinTab, unpinTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        pinTab(result.data)
        unpinTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].pinned).toBe(false)
      }
    })
  })
})
