/**
 * Tab Store Tests
 * Unit tests for Zustand tab store
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { useTabStore } from '../../../src/store/tabStore'
import type { TabManagerConfig } from '../../../src/types/config'

describe('TabStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: {
        maxTabs: 20,
        defaultAllowSleep: true,
      },
    })
  })

  describe('Initial State', () => {
    it('should have empty tabs initially', () => {
      const { tabs } = useTabStore.getState()
      expect(tabs).toEqual([])
    })

    it('should have null activeTabId initially', () => {
      const { activeTabId } = useTabStore.getState()
      expect(activeTabId).toBeNull()
    })

    it('should have default config', () => {
      const { config } = useTabStore.getState()
      expect(config.maxTabs).toBe(20)
      expect(config.defaultAllowSleep).toBe(true)
    })
  })

  describe('openTab', () => {
    it('should create a new tab successfully', () => {
      const { openTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const updatedTabs = useTabStore.getState().tabs

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBeDefined()
        expect(updatedTabs).toHaveLength(1)
        expect(updatedTabs[0].url).toBe('https://example.com')
        expect(updatedTabs[0].title).toBe('Example')
        expect(updatedTabs[0].id).toBe(result.data)
      }
    })

    it('should set new tab as active', () => {
      const { openTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const { activeTabId } = useTabStore.getState()

      expect(result.success).toBe(true)
      if (result.success) {
        expect(activeTabId).toBe(result.data)
      }
    })

    it('should initialize tab with correct default values', () => {
      const { openTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      const { tabs } = useTabStore.getState()

      expect(result.success).toBe(true)
      expect(tabs[0].pinned).toBe(false)
      expect(tabs[0].sleeping).toBe(false)
      expect(tabs[0].virtualized).toBe(false)
      expect(tabs[0].loading).toBe(true)
      expect(tabs[0].error).toBe(false)
      expect(tabs[0].lastActiveTime).toBeDefined()
      expect(tabs[0].timestamp).toBeDefined()
    })

    it('should accept custom config', () => {
      const { openTab } = useTabStore.getState()

      const tabConfig = {
        allowSleep: false,
        refreshInterval: 5000,
      }

      const result = openTab('https://example.com', 'Example', tabConfig)
      const { tabs } = useTabStore.getState()

      expect(result.success).toBe(true)
      expect(tabs[0].config).toEqual(tabConfig)
    })

    it('should generate unique IDs for multiple tabs', () => {
      const { openTab } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      const result3 = openTab('https://example.com/3', 'Tab 3')

      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)
      expect(result3.success).toBe(true)

      if (result1.success && result2.success && result3.success) {
        expect(result1.data).not.toBe(result2.data)
        expect(result2.data).not.toBe(result3.data)
        expect(result1.data).not.toBe(result3.data)
      }
    })

    it('should fail when URL is empty', () => {
      const { openTab } = useTabStore.getState()

      const result = openTab('', 'Empty URL')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.code).toBe('INVALID_URL')
      }
    })
  })

  describe('closeTab', () => {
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

  describe('activateTab', () => {
    it('should set activeTabId', () => {
      const { openTab, activateTab } = useTabStore.getState()

      openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      openTab('https://example.com/3', 'Tab 3')

      expect(result2.success).toBe(true)
      if (result2.success) {
        activateTab(result2.data)

        const { activeTabId } = useTabStore.getState()
        expect(activeTabId).toBe(result2.data)
      }
    })

    it('should update lastActiveTime', async () => {
      const { openTab, activateTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const initialTime = useTabStore.getState().tabs[0].lastActiveTime

        // Wait a bit
        const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
        await wait(10)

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

  describe('updateTab', () => {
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

  describe('pinTab / unpinTab', () => {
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

  describe('sleepTab / wakeTab', () => {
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

    it('should update lastActiveTime when waking', async () => {
      const { openTab, sleepTab, wakeTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const initialTime = useTabStore.getState().tabs[0].lastActiveTime

        sleepTab(result.data)

        // Small delay
        const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
        await wait(10)

        wakeTab(result.data)

        const { tabs } = useTabStore.getState()
        expect(tabs[0].lastActiveTime).toBeGreaterThanOrEqual(initialTime)
      }
    })
  })

  describe('getTab', () => {
    it('should return tab by id', () => {
      const { openTab, getTab } = useTabStore.getState()

      const result = openTab('https://example.com', 'Example')
      expect(result.success).toBe(true)

      if (result.success) {
        const tab = getTab(result.data)

        expect(tab).toBeDefined()
        expect(tab?.id).toBe(result.data)
        expect(tab?.title).toBe('Example')
      }
    })

    it('should return undefined for non-existent tab', () => {
      const { getTab } = useTabStore.getState()

      const tab = getTab('non-existent-id')

      expect(tab).toBeUndefined()
    })
  })

  describe('reorderTabs', () => {
    it('should reorder tabs', () => {
      const { openTab, reorderTabs } = useTabStore.getState()

      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      const result3 = openTab('https://example.com/3', 'Tab 3')
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(true)
      expect(result3.success).toBe(true)

      reorderTabs(0, 2) // Move first tab to third position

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

  describe('setConfig', () => {
    it('should update config', () => {
      const { setConfig } = useTabStore.getState()

      const newConfig: TabManagerConfig = {
        maxTabs: 30,
        defaultAllowSleep: false,
      }

      setConfig(newConfig)

      const { config } = useTabStore.getState()
      expect(config.maxTabs).toBe(30)
      expect(config.defaultAllowSleep).toBe(false)
    })
  })

  describe('Tab Limits', () => {
    describe('openTab with limit validation', () => {
      it('should fail when trying to open tab at max limit', () => {
        const { openTab, config } = useTabStore.getState()
        const maxTabs = config.maxTabs ?? 20

        // Open tabs up to the limit
        for (let i = 0; i < maxTabs; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        // Try to open one more tab (should fail)
        const result = openTab('https://example.com/overflow', 'Overflow Tab')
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

        // Open tabs up to the limit
        const tabIds: string[] = []
        for (let i = 0; i < maxTabs; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (result.success) tabIds.push(result.data)
        }

        // Try to open one more (should fail)
        const failResult = openTab('https://example.com/fail', 'Fail')
        expect(failResult.success).toBe(false)

        // Close one tab
        const closeResult = closeTab(tabIds[0])
        expect(closeResult.success).toBe(true)

        // Now should be able to open a new tab
        const newResult = openTab('https://example.com/new', 'New Tab')
        expect(newResult.success).toBe(true)

        const { tabs } = useTabStore.getState()
        expect(tabs).toHaveLength(maxTabs)
      })

      it('should respect custom maxTabs config', () => {
        const { setConfig, openTab } = useTabStore.getState()

        // Set custom limit
        setConfig({ maxTabs: 5, defaultAllowSleep: true })

        // Open 5 tabs
        for (let i = 0; i < 5; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        // 6th tab should fail
        const failResult = openTab('https://example.com/6', 'Tab 6')
        expect(failResult.success).toBe(false)

        const { tabs } = useTabStore.getState()
        expect(tabs).toHaveLength(5)
      })

      it('should handle maxTabs of 0 gracefully', () => {
        const { setConfig, openTab } = useTabStore.getState()

        setConfig({ maxTabs: 0, defaultAllowSleep: true })

        // Should not be able to open any tabs
        const result = openTab('https://example.com', 'Tab 1')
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

        // Should use default of 20
        for (let i = 0; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        // 21st should fail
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

        // Open 10 tabs (50% of 20)
        for (let i = 0; i < 10; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        const status = getLimitStatus()

        expect(status.count).toBe(10)
        expect(status.max).toBe(20)
        expect(status.percentage).toBe(50)
        expect(status.isWarning).toBe(false)
        expect(status.isBlocked).toBe(false)
      })

      it('should return warning status at 75%', () => {
        const { openTab, getLimitStatus } = useTabStore.getState()

        // Open 15 tabs (75% of 20)
        for (let i = 0; i < 15; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        const status = getLimitStatus()

        expect(status.count).toBe(15)
        expect(status.max).toBe(20)
        expect(status.percentage).toBe(75)
        expect(status.isWarning).toBe(true)
        expect(status.isBlocked).toBe(false)
      })

      it('should return warning status at 80%', () => {
        const { openTab, getLimitStatus } = useTabStore.getState()

        // Open 16 tabs (80% of 20)
        for (let i = 0; i < 16; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        const status = getLimitStatus()

        expect(status.count).toBe(16)
        expect(status.percentage).toBe(80)
        expect(status.isWarning).toBe(true)
        expect(status.isBlocked).toBe(false)
      })

      it('should return blocked status at 100%', () => {
        const { openTab, getLimitStatus, config } = useTabStore.getState()
        const maxTabs = config.maxTabs ?? 20

        // Open 20 tabs (100% of 20)
        for (let i = 0; i < maxTabs; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        const status = getLimitStatus()

        expect(status.count).toBe(20)
        expect(status.max).toBe(20)
        expect(status.percentage).toBe(100)
        expect(status.isWarning).toBe(true)
        expect(status.isBlocked).toBe(true)
      })

      it('should update status after closing tab', () => {
        const { openTab, closeTab, getLimitStatus } = useTabStore.getState()

        // Open 20 tabs
        const tabIds: string[] = []
        for (let i = 0; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (result.success) tabIds.push(result.data)
        }

        // Status should be blocked
        let status = getLimitStatus()
        expect(status.isBlocked).toBe(true)

        // Close 6 tabs (leaves 14, which is 70%)
        for (let i = 0; i < 6; i++) {
          const result = closeTab(tabIds[i])
          expect(result.success).toBe(true)
        }

        // Status should no longer be warning or blocked
        status = getLimitStatus()
        expect(status.count).toBe(14)
        expect(status.percentage).toBe(70)
        expect(status.isWarning).toBe(false)
        expect(status.isBlocked).toBe(false)
      })
    })

    describe('closeAllTabs', () => {
      it('should close all tabs', () => {
        const { openTab, closeAllTabs } = useTabStore.getState()

        // Open several tabs
        for (let i = 0; i < 5; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          expect(result.success).toBe(true)
        }

        expect(useTabStore.getState().tabs).toHaveLength(5)

        closeAllTabs()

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

        // Open 5 tabs
        const tabIds: string[] = []
        for (let i = 0; i < 5; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (result.success) tabIds.push(result.data)
        }

        // Active tab should be the last one opened
        const activeId = useTabStore.getState().activeTabId

        closeAllExceptActive()

        const { tabs, activeTabId } = useTabStore.getState()
        expect(tabs).toHaveLength(1)
        expect(activeTabId).toBe(activeId)
        expect(tabs[0].id).toBe(activeId)
      })

      it('should keep correct tab after closing all except active', () => {
        const { openTab, activateTab, closeAllExceptActive } = useTabStore.getState()

        // Open 3 tabs
        const result1 = openTab('https://example.com/1', 'Tab 1')
        const result2 = openTab('https://example.com/2', 'Tab 2')
        const result3 = openTab('https://example.com/3', 'Tab 3')
        expect(result1.success).toBe(true)
        expect(result2.success).toBe(true)
        expect(result3.success).toBe(true)

        // Activate second tab
        if (result2.success) activateTab(result2.data)

        closeAllExceptActive()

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
})
