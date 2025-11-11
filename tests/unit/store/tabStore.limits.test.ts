/**
 * Tab Store - Limits Tests
 * Tests for tab limits and limit status tracking
 */

import { describe, expect, it } from 'vitest'
import { useTabStore } from '@/store'
import { setupStoreTest } from '../../helpers'
import { createMockConfig } from '../../factories'

describe('TabStore - Tab Limits', () => {
  setupStoreTest()

  describe('openTab with limit validation', () => {
    it('should fail when trying to open tab at max limit', () => {
      const { openTab, config } = useTabStore.getState()
      const maxTabs = config.maxTabs ?? 20

      // Arrange - Open tabs up to the limit
      for (let i = 0; i < maxTabs; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Act - Try to open one more tab (should fail)
      const result = openTab('https://example.com/overflow', 'Overflow Tab')

      // Assert
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.code).toBe('LIMIT_REACHED')
        if (result.error.code === 'LIMIT_REACHED') {
          expect(result.error.current).toBe(maxTabs)
          expect(result.error.max).toBe(maxTabs)
        }
      }

      // Verify tabs length is still at max
      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(maxTabs)
    })

    it('should allow opening tab after closing one at limit', () => {
      const { openTab, closeTab, config } = useTabStore.getState()
      const maxTabs = config.maxTabs ?? 20

      // Arrange - Open tabs up to the limit
      const tabIds: string[] = []
      for (let i = 0; i < maxTabs; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Try to open one more (should fail)
      const failResult = openTab('https://example.com/fail', 'Fail')
      expect(failResult.success).toBe(false)

      // Act - Close one tab and open new one
      const closeResult = closeTab(tabIds[0])
      expect(closeResult.success).toBe(true)

      const newResult = openTab('https://example.com/new', 'New Tab')

      // Assert
      expect(newResult.success).toBe(true)

      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(maxTabs)
    })

    it('should respect custom maxTabs config', () => {
      const { setConfig, openTab } = useTabStore.getState()

      // Arrange - Set custom limit
      setConfig(createMockConfig({ maxTabs: 5 }))

      // Act - Open 5 tabs
      for (let i = 0; i < 5; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Assert - 6th tab should fail
      const failResult = openTab('https://example.com/6', 'Tab 6')
      expect(failResult.success).toBe(false)

      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(5)
    })

    it('should handle maxTabs of 0 gracefully', () => {
      const { setConfig, openTab } = useTabStore.getState()

      setConfig(createMockConfig({ maxTabs: 0 }))

      // Act - Should not be able to open any tabs
      const result = openTab('https://example.com', 'Tab 1')

      // Assert
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.code).toBe('LIMIT_REACHED')
      }

      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(0)
    })

    it('should handle undefined maxTabs by using default (20)', () => {
      const { setConfig, openTab } = useTabStore.getState()

      setConfig({ defaultAllowSleep: true }) // No maxTabs specified

      // Act - Should use default of 20
      for (let i = 0; i < 20; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Assert - 21st should fail
      const failResult = openTab('https://example.com/21', 'Tab 21')
      expect(failResult.success).toBe(false)

      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(20)
    })
  })

  describe('getLimitStatus', () => {
    it('should return correct limit status at 0%', () => {
      const { getLimitStatus } = useTabStore.getState()

      const status = getLimitStatus()

      expect(status.count).toBe(0)
      expect(status.max).toBe(20)
      expect(status.percentage).toBe(0)
      expect(status.isWarning).toBe(false)
      expect(status.isBlocked).toBe(false)
    })

    it('should return correct limit status below 75%', () => {
      const { openTab, getLimitStatus } = useTabStore.getState()

      // Arrange - Open 10 tabs (50% of 20)
      for (let i = 0; i < 10; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Act
      const status = getLimitStatus()

      // Assert
      expect(status.count).toBe(10)
      expect(status.max).toBe(20)
      expect(status.percentage).toBe(50)
      expect(status.isWarning).toBe(false)
      expect(status.isBlocked).toBe(false)
    })

    it('should return warning status at 75%', () => {
      const { openTab, getLimitStatus } = useTabStore.getState()

      // Arrange - Open 15 tabs (75% of 20)
      for (let i = 0; i < 15; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Act
      const status = getLimitStatus()

      // Assert
      expect(status.count).toBe(15)
      expect(status.max).toBe(20)
      expect(status.percentage).toBe(75)
      expect(status.isWarning).toBe(true)
      expect(status.isBlocked).toBe(false)
    })

    it('should return warning status at 80%', () => {
      const { openTab, getLimitStatus } = useTabStore.getState()

      // Arrange - Open 16 tabs (80% of 20)
      for (let i = 0; i < 16; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Act
      const status = getLimitStatus()

      // Assert
      expect(status.count).toBe(16)
      expect(status.percentage).toBe(80)
      expect(status.isWarning).toBe(true)
      expect(status.isBlocked).toBe(false)
    })

    it('should return blocked status at 100%', () => {
      const { openTab, getLimitStatus, config } = useTabStore.getState()
      const maxTabs = config.maxTabs ?? 20

      // Arrange - Open 20 tabs (100% of 20)
      for (let i = 0; i < maxTabs; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        expect(result.success).toBe(true)
      }

      // Act
      const status = getLimitStatus()

      // Assert
      expect(status.count).toBe(20)
      expect(status.max).toBe(20)
      expect(status.percentage).toBe(100)
      expect(status.isWarning).toBe(true)
      expect(status.isBlocked).toBe(true)
    })

    it('should update status after closing tab', () => {
      const { openTab, closeTab, getLimitStatus } = useTabStore.getState()

      // Arrange - Open 20 tabs
      const tabIds: string[] = []
      for (let i = 0; i < 20; i++) {
        const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
        if (result.success) tabIds.push(result.data)
      }

      // Status should be blocked
      let status = getLimitStatus()
      expect(status.isBlocked).toBe(true)

      // Act - Close 6 tabs (leaves 14, which is 70%)
      for (let i = 0; i < 6; i++) {
        const result = closeTab(tabIds[i])
        expect(result.success).toBe(true)
      }

      // Assert - Status should no longer be warning or blocked
      status = getLimitStatus()
      expect(status.count).toBe(14)
      expect(status.percentage).toBe(70)
      expect(status.isWarning).toBe(false)
      expect(status.isBlocked).toBe(false)
    })
  })
})
