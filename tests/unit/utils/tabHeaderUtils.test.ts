/**
 * Tab Header Utilities Tests
 */

import { describe, expect, it } from 'vitest'
import {
  calculateScrollPosition,
  canCloseTab,
  getTabIndex,
  groupTabsByPinned,
  isTabListScrollable,
  sortTabs,
} from '../../../src/components/TabHeader/tabHeaderUtils'
import type { Tab } from '../../../src/types'

const createMockTab = (id: string, overrides?: Partial<Tab>): Tab => ({
  id,
  url: 'https://example.com',
  title: `Tab ${id}`,
  pinned: false,
  sleeping: false,
  virtualized: false,
  lastActiveTime: Date.now(),
  loading: false,
  error: false,
  timestamp: Date.now(),
  ...overrides,
})

describe('tabHeaderUtils', () => {
  describe('sortTabs', () => {
    it('should put pinned tabs first', () => {
      const tabs = [
        createMockTab('1', { pinned: false, timestamp: 1000 }),
        createMockTab('2', { pinned: true, timestamp: 3000 }),
        createMockTab('3', { pinned: false, timestamp: 2000 }),
      ]

      const sorted = sortTabs(tabs)

      expect(sorted[0].id).toBe('2') // Pinned tab first
      expect(sorted[1].id).toBe('1')
      expect(sorted[2].id).toBe('3')
    })

    it('should sort by timestamp when all unpinned', () => {
      const tabs = [
        createMockTab('1', { timestamp: 3000 }),
        createMockTab('2', { timestamp: 1000 }),
        createMockTab('3', { timestamp: 2000 }),
      ]

      const sorted = sortTabs(tabs)

      expect(sorted[0].id).toBe('2') // Oldest first
      expect(sorted[1].id).toBe('3')
      expect(sorted[2].id).toBe('1')
    })

    it('should not mutate original array', () => {
      const tabs = [createMockTab('1'), createMockTab('2')]
      const originalLength = tabs.length

      sortTabs(tabs)

      expect(tabs.length).toBe(originalLength)
    })
  })

  describe('isTabListScrollable', () => {
    it('should return true when content overflows', () => {
      expect(isTabListScrollable(500, 800)).toBe(true)
    })

    it('should return false when content fits', () => {
      expect(isTabListScrollable(800, 500)).toBe(false)
    })

    it('should return false when exact fit', () => {
      expect(isTabListScrollable(500, 500)).toBe(false)
    })
  })

  describe('calculateScrollPosition', () => {
    it('should return 0 when tab is already visible', () => {
      const position = calculateScrollPosition(2, 100, 1000)
      expect(position).toBe(0)
    })

    it('should calculate centered position for far tab', () => {
      const position = calculateScrollPosition(10, 100, 500)
      expect(position).toBeGreaterThan(0)
    })

    it('should never return negative position', () => {
      const position = calculateScrollPosition(0, 100, 500)
      expect(position).toBeGreaterThanOrEqual(0)
    })
  })

  describe('getTabIndex', () => {
    it('should return correct index', () => {
      const tabs = [createMockTab('1'), createMockTab('2'), createMockTab('3')]

      expect(getTabIndex(tabs, '2')).toBe(1)
    })

    it('should return -1 for non-existent tab', () => {
      const tabs = [createMockTab('1'), createMockTab('2')]

      expect(getTabIndex(tabs, 'non-existent')).toBe(-1)
    })
  })

  describe('canCloseTab', () => {
    it('should return false for pinned tab', () => {
      const tab = createMockTab('1', { pinned: true })
      expect(canCloseTab(tab)).toBe(false)
    })

    it('should return true for unpinned tab', () => {
      const tab = createMockTab('1', { pinned: false })
      expect(canCloseTab(tab)).toBe(true)
    })
  })

  describe('groupTabsByPinned', () => {
    it('should group tabs correctly', () => {
      const tabs = [
        createMockTab('1', { pinned: true }),
        createMockTab('2', { pinned: false }),
        createMockTab('3', { pinned: true }),
        createMockTab('4', { pinned: false }),
      ]

      const groups = groupTabsByPinned(tabs)

      expect(groups.pinned).toHaveLength(2)
      expect(groups.unpinned).toHaveLength(2)
      expect(groups.pinned[0].id).toBe('1')
      expect(groups.pinned[1].id).toBe('3')
    })

    it('should handle all pinned tabs', () => {
      const tabs = [createMockTab('1', { pinned: true }), createMockTab('2', { pinned: true })]

      const groups = groupTabsByPinned(tabs)

      expect(groups.pinned).toHaveLength(2)
      expect(groups.unpinned).toHaveLength(0)
    })

    it('should handle all unpinned tabs', () => {
      const tabs = [createMockTab('1', { pinned: false }), createMockTab('2', { pinned: false })]

      const groups = groupTabsByPinned(tabs)

      expect(groups.pinned).toHaveLength(0)
      expect(groups.unpinned).toHaveLength(2)
    })
  })
})
