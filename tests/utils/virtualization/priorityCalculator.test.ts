/**
 * Tests for priorityCalculator utility
 */

import { describe, expect, it } from 'vitest'
import {
  calculateTabPriority,
  calculateTabPriorities,
  getVirtualizationCandidates,
} from '@/utils/virtualization/priorityCalculator'
import type { Tab } from '@/types/tab'
import type { PriorityFactors } from '@/utils/virtualization/types'

describe('priorityCalculator', () => {
  const createMockTab = (overrides: Partial<Tab> = {}): Tab => ({
    id: 'tab-1',
    url: 'https://example.com',
    title: 'Example Tab',
    pinned: false,
    sleeping: false,
    virtualized: false,
    lastActiveTime: Date.now() - 10 * 60 * 1000, // 10 minutes ago
    loading: false,
    error: false,
    timestamp: Date.now(),
    ...overrides,
  })

  describe('calculateTabPriority', () => {
    it('should give highest priority to pinned tabs', () => {
      const pinnedTab = createMockTab({ pinned: true })
      const regularTab = createMockTab({ pinned: false })

      const pinnedPriority = calculateTabPriority(pinnedTab)
      const regularPriority = calculateTabPriority(regularTab)

      expect(pinnedPriority).toBeGreaterThan(regularPriority)
      expect(pinnedPriority).toBeGreaterThanOrEqual(1000) // PINNED weight
    })

    it('should prioritize active tabs', () => {
      const tab = createMockTab()
      const factors: Partial<PriorityFactors> = {
        isActive: true,
      }

      const priority = calculateTabPriority(tab, factors)

      expect(priority).toBeGreaterThanOrEqual(900) // ACTIVE weight
    })

    it('should prioritize tabs in visible split view', () => {
      const tab = createMockTab()
      const factors: Partial<PriorityFactors> = {
        isInVisibleSplit: true,
      }

      const priority = calculateTabPriority(tab, factors)

      expect(priority).toBeGreaterThanOrEqual(800) // IN_VISIBLE_SPLIT weight
    })

    it('should prioritize locked tabs', () => {
      const tab = createMockTab()
      const factors: Partial<PriorityFactors> = {
        hasLock: true,
      }

      const priority = calculateTabPriority(tab, factors)

      expect(priority).toBeGreaterThanOrEqual(700) // HAS_LOCK weight
    })

    it('should give higher priority to recently active tabs', () => {
      const recentTab = createMockTab({
        lastActiveTime: Date.now() - 30 * 1000, // 30 seconds ago
      })
      const oldTab = createMockTab({
        lastActiveTime: Date.now() - 60 * 60 * 1000, // 1 hour ago
      })

      const recentPriority = calculateTabPriority(recentTab, {
        timeSinceActive: 30 * 1000,
      })
      const oldPriority = calculateTabPriority(oldTab, {
        timeSinceActive: 60 * 60 * 1000,
      })

      expect(recentPriority).toBeGreaterThan(oldPriority)
    })

    it('should consider user interaction frequency', () => {
      const tab = createMockTab()

      const highInteractionPriority = calculateTabPriority(tab, {
        userInteractions: 100,
      })
      const lowInteractionPriority = calculateTabPriority(tab, {
        userInteractions: 1,
      })

      expect(highInteractionPriority).toBeGreaterThan(lowInteractionPriority)
    })

    it('should combine multiple priority factors', () => {
      const tab = createMockTab({ pinned: true })
      const factors: Partial<PriorityFactors> = {
        isActive: true,
        isInVisibleSplit: true,
        hasLock: true,
        timeSinceActive: 1000,
        userInteractions: 50,
      }

      const priority = calculateTabPriority(tab, factors)

      // Should be very high due to all factors
      expect(priority).toBeGreaterThan(3000)
    })

    it('should handle tabs with no special factors', () => {
      const tab = createMockTab()
      const priority = calculateTabPriority(tab)

      expect(priority).toBeGreaterThanOrEqual(0)
    })
  })

  describe('calculateTabPriorities', () => {
    it('should calculate priorities for multiple tabs', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', pinned: true }),
        createMockTab({ id: 'tab-2', pinned: false }),
        createMockTab({ id: 'tab-3', pinned: false }),
      ]

      const result = calculateTabPriorities(tabs)

      expect(result).toHaveLength(3)
      expect(result[0]?.tab.id).toBe('tab-1') // Pinned should be first
      result.forEach((item) => {
        expect(item).toHaveProperty('tab')
        expect(item).toHaveProperty('priority')
      })
    })

    it('should sort tabs by priority descending', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', pinned: false }),
        createMockTab({ id: 'tab-2', pinned: true }),
        createMockTab({ id: 'tab-3', pinned: false }),
      ]

      const result = calculateTabPriorities(tabs)

      // Priorities should be in descending order
      for (let i = 0; i < result.length - 1; i++) {
        expect(result[i]?.priority).toBeGreaterThanOrEqual(result[i + 1]?.priority ?? 0)
      }
    })

    it('should handle empty tabs array', () => {
      const result = calculateTabPriorities([])
      expect(result).toHaveLength(0)
    })

    it('should use provided factors map', () => {
      const tabs = [createMockTab({ id: 'tab-1' })]
      const factorsMap = new Map<string, Partial<PriorityFactors>>()
      factorsMap.set('tab-1', { isActive: true, userInteractions: 100 })

      const result = calculateTabPriorities(tabs, factorsMap)

      expect(result[0]?.priority).toBeGreaterThan(900) // Should include active weight
    })
  })

  describe('getVirtualizationCandidates', () => {
    it('should exclude active tab', () => {
      const tabs = [
        createMockTab({ id: 'tab-1' }),
        createMockTab({ id: 'tab-2' }),
        createMockTab({ id: 'tab-3' }),
      ]

      const candidates = getVirtualizationCandidates(tabs, 'tab-1')

      expect(candidates).toHaveLength(2)
      expect(candidates.find((c) => c.tab.id === 'tab-1')).toBeUndefined()
    })

    it('should exclude tabs in visible split view', () => {
      const tabs = [
        createMockTab({ id: 'tab-1' }),
        createMockTab({ id: 'tab-2' }),
        createMockTab({ id: 'tab-3' }),
      ]
      const visibleTabIds = new Set(['tab-2'])

      const candidates = getVirtualizationCandidates(tabs, null, visibleTabIds)

      expect(candidates).toHaveLength(2)
      expect(candidates.find((c) => c.tab.id === 'tab-2')).toBeUndefined()
    })

    it('should exclude pinned tabs when configured', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', pinned: true }),
        createMockTab({ id: 'tab-2', pinned: false }),
        createMockTab({ id: 'tab-3', pinned: false }),
      ]

      const candidates = getVirtualizationCandidates(tabs, null, new Set(), true)

      expect(candidates).toHaveLength(2)
      expect(candidates.find((c) => c.tab.id === 'tab-1')).toBeUndefined()
    })

    it('should include pinned tabs when excludePinned is false', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', pinned: true }),
        createMockTab({ id: 'tab-2', pinned: false }),
      ]

      const candidates = getVirtualizationCandidates(tabs, null, new Set(), false)

      expect(candidates).toHaveLength(2)
      expect(candidates.find((c) => c.tab.id === 'tab-1')).toBeDefined()
    })

    it('should exclude locked tabs', () => {
      const tabs = [
        createMockTab({ id: 'tab-1' }),
        createMockTab({ id: 'tab-2' }),
        createMockTab({ id: 'tab-3' }),
      ]
      const lockedTabIds = new Set(['tab-2'])

      const candidates = getVirtualizationCandidates(tabs, null, new Set(), true, lockedTabIds)

      expect(candidates).toHaveLength(2)
      expect(candidates.find((c) => c.tab.id === 'tab-2')).toBeUndefined()
    })

    it('should handle multiple exclusion criteria', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', pinned: true }),
        createMockTab({ id: 'tab-2' }),
        createMockTab({ id: 'tab-3' }),
        createMockTab({ id: 'tab-4' }),
      ]
      const visibleTabIds = new Set(['tab-3'])
      const lockedTabIds = new Set(['tab-4'])

      const candidates = getVirtualizationCandidates(
        tabs,
        'tab-2',
        visibleTabIds,
        true,
        lockedTabIds
      )

      expect(candidates).toHaveLength(0) // All excluded
    })

    it('should return candidates sorted by priority', () => {
      const tabs = [
        createMockTab({ id: 'tab-1', lastActiveTime: Date.now() - 60 * 60 * 1000 }), // 1 hour ago
        createMockTab({ id: 'tab-2', lastActiveTime: Date.now() - 5 * 60 * 1000 }), // 5 min ago
        createMockTab({ id: 'tab-3', lastActiveTime: Date.now() - 30 * 60 * 1000 }), // 30 min ago
      ]

      const candidates = getVirtualizationCandidates(tabs, null)

      // Should be sorted by priority (most recent first = highest priority)
      expect(candidates[0]?.tab.id).toBe('tab-2')
      expect(candidates[2]?.tab.id).toBe('tab-1')
    })

    it('should handle empty tabs array', () => {
      const candidates = getVirtualizationCandidates([], null)
      expect(candidates).toHaveLength(0)
    })
  })
})
