/**
 * Tests for virtualizationManager utility
 */

import { describe, expect, it } from 'vitest'
import {
  DEFAULT_VIRTUALIZATION_CONFIG,
  determineVirtualization,
  getTabsToVirtualize,
  shouldVirtualizeTab,
} from '@/utils/virtualization/virtualizationManager'
import type { Tab } from '@/types/tab'
import type { VirtualizationConfig } from '@/utils/virtualization/types'

describe('virtualizationManager', () => {
  const createMockTab = (overrides: Partial<Tab> = {}): Tab => ({
    id: 'tab-1',
    url: 'https://example.com',
    title: 'Example Tab',
    pinned: false,
    sleeping: false,
    virtualized: false,
    lastActiveTime: Date.now(),
    loading: false,
    error: false,
    timestamp: Date.now(),
    ...overrides,
  })

  describe('DEFAULT_VIRTUALIZATION_CONFIG', () => {
    it('should have correct default values', () => {
      expect(DEFAULT_VIRTUALIZATION_CONFIG).toEqual({
        enabled: false,
        inactivityTimeout: 600000, // 10 minutes
        maxActiveTabs: 10,
        excludePinned: true,
        captureScreenshot: true,
      })
    })
  })

  describe('determineVirtualization', () => {
    it('should return no virtualization when disabled', () => {
      const tabs = [createMockTab({ id: 'tab-1' }), createMockTab({ id: 'tab-2' })]
      const config: VirtualizationConfig = { enabled: false }

      const decisions = determineVirtualization(tabs, null, config)

      expect(decisions).toHaveLength(2)
      decisions.forEach((decision) => {
        expect(decision.shouldVirtualize).toBe(false)
      })
    })

    it('should never virtualize active tab', () => {
      const tabs = [createMockTab({ id: 'tab-1', lastActiveTime: Date.now() - 20 * 60 * 1000 })]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      }

      const decisions = determineVirtualization(tabs, 'tab-1', config)

      expect(decisions[0]?.shouldVirtualize).toBe(false)
      expect(decisions[0]?.reason).toBe('ACTIVE')
    })

    it('should never virtualize tabs in visible split view', () => {
      const tabs = [createMockTab({ id: 'tab-1', lastActiveTime: Date.now() - 20 * 60 * 1000 })]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      }
      const visibleTabIds = new Set(['tab-1'])

      const decisions = determineVirtualization(tabs, null, config, visibleTabIds)

      expect(decisions[0]?.shouldVirtualize).toBe(false)
      expect(decisions[0]?.reason).toBe('IN_VISIBLE_SPLIT')
    })

    it('should never virtualize locked tabs', () => {
      const tabs = [createMockTab({ id: 'tab-1', lastActiveTime: Date.now() - 20 * 60 * 1000 })]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      }
      const lockedTabIds = new Set(['tab-1'])

      const decisions = determineVirtualization(tabs, null, config, new Set(), lockedTabIds)

      expect(decisions[0]?.shouldVirtualize).toBe(false)
      expect(decisions[0]?.reason).toBe('LOCKED')
    })

    it('should not virtualize pinned tabs when excludePinned is true', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          pinned: true,
          lastActiveTime: Date.now() - 20 * 60 * 1000,
        }),
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
        excludePinned: true,
      }

      const decisions = determineVirtualization(tabs, null, config)

      expect(decisions[0]?.shouldVirtualize).toBe(false)
      expect(decisions[0]?.reason).toBe('PINNED')
    })

    it('should virtualize tabs exceeding inactivity timeout', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          lastActiveTime: Date.now() - 20 * 60 * 1000, // 20 minutes ago
        }),
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000, // 10 minutes
      }

      const decisions = determineVirtualization(tabs, null, config)

      expect(decisions[0]?.shouldVirtualize).toBe(true)
      expect(decisions[0]?.reason).toBe('INACTIVE_TIMEOUT')
    })

    it('should not virtualize recently active tabs', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          lastActiveTime: Date.now() - 5 * 60 * 1000, // 5 minutes ago
        }),
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000, // 10 minutes
      }

      const decisions = determineVirtualization(tabs, null, config)

      expect(decisions[0]?.shouldVirtualize).toBe(false)
      expect(decisions[0]?.reason).toBe('RECENTLY_ACTIVE')
    })

    it('should virtualize least important tabs when maxActiveTabs exceeded', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          lastActiveTime: Date.now() - 1 * 60 * 1000, // 1 min ago
        }),
        createMockTab({
          id: 'tab-2',
          lastActiveTime: Date.now() - 2 * 60 * 1000, // 2 min ago
        }),
        createMockTab({
          id: 'tab-3',
          lastActiveTime: Date.now() - 3 * 60 * 1000, // 3 min ago
        }),
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        maxActiveTabs: 2,
        inactivityTimeout: 60 * 60 * 1000, // 1 hour (won't trigger)
      }

      const decisions = determineVirtualization(tabs, null, config)

      // Should virtualize 1 tab (the least recently active)
      const toVirtualize = decisions.filter((d) => d.shouldVirtualize)
      expect(toVirtualize).toHaveLength(1)
      expect(toVirtualize[0]?.tabId).toBe('tab-3') // Least recently active
      expect(toVirtualize[0]?.reason).toBe('MAX_TABS_EXCEEDED')
    })

    it('should handle complex scenarios with multiple rules', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', pinned: true }), // Immune (pinned)
        createMockTab({ id: 'tab-2' }), // Active
        createMockTab({
          id: 'tab-3',
          lastActiveTime: Date.now() - 20 * 60 * 1000,
        }), // Should virtualize
        createMockTab({ id: 'tab-4' }), // In visible split
        createMockTab({
          id: 'tab-5',
          lastActiveTime: Date.now() - 15 * 60 * 1000,
        }), // Should virtualize
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
        excludePinned: true,
      }
      const visibleTabIds = new Set(['tab-4'])

      const decisions = determineVirtualization(tabs, 'tab-2', config, visibleTabIds)

      const toVirtualize = decisions.filter((d) => d.shouldVirtualize)
      expect(toVirtualize).toHaveLength(2)
      expect(toVirtualize.map((d) => d.tabId)).toContain('tab-3')
      expect(toVirtualize.map((d) => d.tabId)).toContain('tab-5')
    })

    it('should handle empty tabs array', () => {
      const config: VirtualizationConfig = { enabled: true }
      const decisions = determineVirtualization([], null, config)
      expect(decisions).toHaveLength(0)
    })
  })

  describe('getTabsToVirtualize', () => {
    it('should return tab IDs that should be virtualized', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          lastActiveTime: Date.now() - 20 * 60 * 1000,
        }),
        createMockTab({
          id: 'tab-2',
          lastActiveTime: Date.now() - 5 * 60 * 1000,
        }),
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      }

      const toVirtualize = getTabsToVirtualize(tabs, null, config)

      expect(toVirtualize).toHaveLength(1)
      expect(toVirtualize).toContain('tab-1')
    })

    it('should return empty array when no tabs need virtualization', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          lastActiveTime: Date.now() - 5 * 60 * 1000,
        }),
      ]
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      }

      const toVirtualize = getTabsToVirtualize(tabs, null, config)

      expect(toVirtualize).toHaveLength(0)
    })

    it('should return empty array when virtualization is disabled', () => {
      const tabs = [
        createMockTab({
          id: 'tab-1',
          lastActiveTime: Date.now() - 20 * 60 * 1000,
        }),
      ]
      const config: VirtualizationConfig = { enabled: false }

      const toVirtualize = getTabsToVirtualize(tabs, null, config)

      expect(toVirtualize).toHaveLength(0)
    })
  })

  describe('shouldVirtualizeTab', () => {
    it('should return decision for a specific tab', () => {
      const tab = createMockTab({
        id: 'tab-1',
        lastActiveTime: Date.now() - 20 * 60 * 1000,
      })
      const config: VirtualizationConfig = {
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      }

      const decision = shouldVirtualizeTab(tab, null, config)

      expect(decision.tabId).toBe('tab-1')
      expect(decision.shouldVirtualize).toBe(true)
      expect(decision.reason).toBe('INACTIVE_TIMEOUT')
    })

    it('should indicate tab should not be virtualized when active', () => {
      const tab = createMockTab({ id: 'tab-1' })
      const config: VirtualizationConfig = { enabled: true }

      const decision = shouldVirtualizeTab(tab, 'tab-1', config)

      expect(decision.shouldVirtualize).toBe(false)
      expect(decision.reason).toBe('ACTIVE')
    })

    it('should handle default config', () => {
      const tab = createMockTab({ id: 'tab-1' })

      const decision = shouldVirtualizeTab(tab, null)

      expect(decision.tabId).toBe('tab-1')
      expect(decision).toHaveProperty('shouldVirtualize')
      expect(decision).toHaveProperty('reason')
    })
  })
})
