/**
 * Tab Store - Open Tab Tests
 * Tests for opening new tabs
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { useTabStore } from '@/store'
import { setupStoreTest } from '../../helpers'
import { createMockConfig } from '../../factories'

describe('TabStore - openTab', () => {
  setupStoreTest()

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

  describe('Basic Tab Creation', () => {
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
  })

  describe('Tab Configuration', () => {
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
  })

  describe('Multiple Tabs', () => {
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
  })

  describe('Validation', () => {
    it('should fail when URL is empty', () => {
      const { openTab } = useTabStore.getState()

      const result = openTab('', 'Empty URL')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.code).toBe('INVALID_URL')
      }
    })
  })

  describe('Config Management', () => {
    it('should update config', () => {
      const { setConfig } = useTabStore.getState()

      const newConfig = createMockConfig({
        maxTabs: 30,
        defaultAllowSleep: false,
      })

      setConfig(newConfig)

      const { config } = useTabStore.getState()
      expect(config.maxTabs).toBe(30)
      expect(config.defaultAllowSleep).toBe(false)
    })
  })

  describe('Tab Retrieval', () => {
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
})
