/**
 * Tab Store - Update Tab Tests
 * Tests for updating tab properties and reordering
 */

import { describe, expect, it } from 'vitest'
import { useTabStore } from '@/store'
import { setupStoreTest } from '../../helpers'

describe('TabStore - updateTab', () => {
  setupStoreTest()

  describe('Tab Updates', () => {
    it('should update tab properties', () => {
      const { openTab, updateTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const updateResult = updateTab(result.data, { title: 'Updated Title', loading: false })
        expect(updateResult.success).toBe(true)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].title).toBe('Updated Title')
        expect(tabs[0].loading).toBe(false)
      }
    })

    it('should not affect other tabs', () => {
      const { openTab, updateTab } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)

      if (result1.success) {
        const updateResult = updateTab(result1.data, { title: 'Updated' })
        expect(updateResult.success).toBe(true)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].title).toBe('Updated')
        expect(tabs[1].title).toBe('Tab 2')
      }
    })

    it('should fail when updating non-existent tab', () => {
      const { updateTab } = useTabStore.getState()

      const result = updateTab('non-existent-id', { title: 'Updated' })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.code).toBe('TAB_NOT_FOUND')
        if (result.error.code === 'TAB_NOT_FOUND') {
          expect(result.error.tabId).toBe('non-existent-id')
        }
      }
    })
  })

  describe('Tab Reordering', () => {
    it('should reorder tabs', () => {
      const { openTab, reorderTabs } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      const result3 = openTab('https://example.com/3', 'Tab 3')
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)
      expect(result3.success).toBe(true)

      // Act - Move first tab to third position
      reorderTabs(0, 2)

      // Assert
      const { tabs } = useTabStore.getState()
      expect(tabs[0].title).toBe('Tab 2')
      expect(tabs[1].title).toBe('Tab 3')
      expect(tabs[2].title).toBe('Tab 1')
    })

    it('should handle reorder to same position', () => {
      const { openTab, reorderTabs } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)

      reorderTabs(0, 0)

      const { tabs } = useTabStore.getState()
      expect(tabs[0].title).toBe('Tab 1')
      expect(tabs[1].title).toBe('Tab 2')
    })
  })
})
