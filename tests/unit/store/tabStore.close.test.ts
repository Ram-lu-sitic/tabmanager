/**
 * Tab Store - Close Tab Tests
 * Tests for closing tabs and cleanup operations
 */

import { describe, expect, it } from 'vitest'
import { useTabStore } from '@/store'
import { setupStoreTest } from '../../helpers'

describe('TabStore - closeTab', () => {
  setupStoreTest()

  describe('Single Tab Closure', () => {
    it('should remove tab by id successfully', () => {
      const { openTab, closeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const closeResult = closeTab(result.data)
        expect(closeResult.success).toBe(true)

        const { tabs } = useTabStore.getState()
        expect(tabs).toHaveLength(0)
      }
    })

    it('should fail when closing non-existent tab', () => {
      const { closeTab } = useTabStore.getState()

      const result = closeTab('non-existent-id')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.code).toBe('TAB_NOT_FOUND')
        if (result.error.code === 'TAB_NOT_FOUND') {
          expect(result.error.tabId).toBe('non-existent-id')
        }
      }
    })

    it('should clear activeTabId if closing active tab', () => {
      const { openTab, closeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        closeTab(result.data)
        const { activeTabId } = useTabStore.getState()
        expect(activeTabId).toBeNull()
      }
    })

    it('should not clear activeTabId if closing non-active tab', () => {
      const { openTab, closeTab } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')

      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)

      if (result1.success && result2.success) {
        closeTab(result1.data)

        const { activeTabId } = useTabStore.getState()
        expect(activeTabId).toBe(result2.data)
      }
    })
  })

  describe('closeAllTabs', () => {
    it('should close all tabs', () => {
      const { openTab, closeAllTabs } = useTabStore.getState()

      // Arrange - Create multiple tabs
      for (let i = 0; i < 5; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      expect(useTabStore.getState().tabs).toHaveLength(5)

      // Act
      closeAllTabs()

      // Assert
      const { tabs, activeTabId } = useTabStore.getState()
      expect(tabs).toHaveLength(0)
      expect(activeTabId).toBeNull()
    })

    it('should work when no tabs are open', () => {
      const { closeAllTabs } = useTabStore.getState()

      closeAllTabs()

      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(0)
    })
  })

  describe('closeAllExceptActive', () => {
    it('should close all tabs except the active one', () => {
      const { openTab, closeAllExceptActive } = useTabStore.getState()

      // Arrange - Open 5 tabs
      const tabIds: string[] = []
      for (let i = 0; i < 5; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Active tab should be the last one opened
      const activeId = useTabStore.getState().activeTabId

      // Act
      closeAllExceptActive()

      // Assert
      const { tabs, activeTabId } = useTabStore.getState()
      expect(tabs).toHaveLength(1)
      expect(activeTabId).toBe(activeId)
      expect(tabs[0].id).toBe(activeId)
    })

    it('should keep correct tab after closing all except active', () => {
      const { openTab, activateTab, closeAllExceptActive } = useTabStore.getState()

      // Arrange - Open 3 tabs
      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      const result3 = openTab('https://example.com/3', 'Tab 3')
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)
      expect(result3.success).toBe(true)

      // Activate second tab
      if (result2.success) activateTab(result2.data)

      // Act
      closeAllExceptActive()

      // Assert
      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(1)
      expect(tabs[0].title).toBe('Tab 2')
      expect(tabs[0].url).toBe('https://example.com/2')
    })

    it('should handle no active tab', () => {
      const { openTab, closeAllExceptActive } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)

      // Manually set no active tab
      useTabStore.setState({ activeTabId: null })

      closeAllExceptActive()

      const { tabs, activeTabId } = useTabStore.getState()
      expect(tabs).toHaveLength(0)
      expect(activeTabId).toBeNull()
    })

    it('should work when only one tab exists', () => {
      const { openTab, closeAllExceptActive } = useTabStore.getState()

      const result = openTab('https://example.com/1', 'Tab 1')
      expect(result.success).toBe(true)

      closeAllExceptActive()

      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(1)
    })
  })
})
