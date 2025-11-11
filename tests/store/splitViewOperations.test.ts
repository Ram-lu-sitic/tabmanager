/**
 * SplitView Store Operations Tests
 * Tests for pure store operation functions
 */

import { describe, expect, it } from 'vitest'
import * as splitViewOps from '@/store/splitViewOperations'
import type { TabStoreState } from '@/store/types'
import type { Tab } from '@/types/tab'

// Helper to create mock state
const createMockState = (tabs: Tab[] = []): TabStoreState => ({
  tabs,
  activeTabId: null,
  splitViews: [],
  activeSplitViewId: null,
  config: {
    maxTabs: 20,
    defaultAllowSleep: true,
  },
})

// Helper to create mock tab
const createMockTab = (id: string): Tab => ({
  id,
  url: `https://example.com/${id}`,
  title: `Tab ${id}`,
  pinned: false,
  sleeping: false,
  virtualized: false,
  lastActiveTime: Date.now(),
  loading: false,
  error: false,
  timestamp: Date.now(),
})

describe('createSplitView', () => {
  it('should create split view successfully', () => {
    const state = createMockState([createMockTab('tab1'), createMockTab('tab2')])

    const result = splitViewOps.createSplitView(state, {
      tabIds: ['tab1', 'tab2'],
      orientation: 'vertical',
    })

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data).toMatch(/^split-/)
  })

  it('should fail with less than 2 tabs', () => {
    const state = createMockState([createMockTab('tab1')])

    const result = splitViewOps.createSplitView(state, {
      tabIds: ['tab1'],
      orientation: 'vertical',
    })

    expect(result.success).toBe(false)
    expect(result.error).toBe('At least 2 tabs required for split view')
  })

  it('should fail if tab IDs not found', () => {
    const state = createMockState([createMockTab('tab1')])

    const result = splitViewOps.createSplitView(state, {
      tabIds: ['tab1', 'tab2', 'tab3'],
      orientation: 'vertical',
    })

    expect(result.success).toBe(false)
    expect(result.error).toBe('One or more tab IDs not found')
  })

  it('should validate custom sizes', () => {
    const state = createMockState([createMockTab('tab1'), createMockTab('tab2')])

    const result = splitViewOps.createSplitView(state, {
      tabIds: ['tab1', 'tab2'],
      orientation: 'vertical',
      sizes: [30, 40], // Invalid: does not sum to 100
    })

    expect(result.success).toBe(false)
    expect(result.error).toBe('Invalid panel sizes (must sum to 100%)')
  })
})

describe('closeSplitView', () => {
  it('should close split view and update state', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
      activeSplitViewId: 'split-1',
    }

    const result = splitViewOps.closeSplitView(state, 'split-1')

    expect(result.splitViews).toHaveLength(0)
    expect(result.activeSplitViewId).toBeNull()
  })

  it('should return empty object if split view not found', () => {
    const state = createMockState()

    const result = splitViewOps.closeSplitView(state, 'nonexistent')

    expect(result).toEqual({})
  })
})

describe('updatePanelSizes', () => {
  it('should update panel sizes', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
    }

    const result = splitViewOps.updatePanelSizes(state, 'split-1', [60, 40])

    expect(result.splitViews).toBeDefined()
    expect(result.splitViews![0].panels[0].size).toBeCloseTo(60, 1)
    expect(result.splitViews![0].panels[1].size).toBeCloseTo(40, 1)
  })

  it('should return empty object if split view not found', () => {
    const state = createMockState()

    const result = splitViewOps.updatePanelSizes(state, 'nonexistent', [50, 50])

    expect(result).toEqual({})
  })

  it('should reject invalid sizes', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
    }

    const result = splitViewOps.updatePanelSizes(state, 'split-1', [30, 40])

    expect(result).toEqual({})
  })
})

describe('toggleSplitViewPin', () => {
  it('should toggle pin status', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          pinned: false,
          timestamp: Date.now(),
        },
      ],
    }

    const result = splitViewOps.toggleSplitViewPin(state, 'split-1')

    expect(result.splitViews![0].pinned).toBe(true)
  })
})

describe('removeTabFromSplit', () => {
  it('should remove tab and recalculate sizes', () => {
    const state: TabStoreState = {
      ...createMockState([
        createMockTab('tab1'),
        createMockTab('tab2'),
        createMockTab('tab3'),
      ]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 33.33, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 33.33, minSize: 10 },
            { id: 'panel-3', tabId: 'tab3', size: 33.34, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
    }

    const result = splitViewOps.removeTabFromSplit(state, 'split-1', 'tab2')

    expect(result.splitViews![0].panels).toHaveLength(2)
    expect(result.splitViews![0].panels.find((p) => p.tabId === 'tab2')).toBeUndefined()
  })

  it('should close split view if less than 2 panels remain', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
      activeSplitViewId: 'split-1',
    }

    const result = splitViewOps.removeTabFromSplit(state, 'split-1', 'tab2')

    expect(result.splitViews).toHaveLength(0)
    expect(result.activeSplitViewId).toBeNull()
  })
})

describe('setActiveSplitView', () => {
  it('should set active split view', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
      activeSplitViewId: null,
    }

    const result = splitViewOps.setActiveSplitView(state, 'split-1')

    expect(result.activeSplitViewId).toBe('split-1')
  })

  it('should allow setting to null', () => {
    const state: TabStoreState = {
      ...createMockState([createMockTab('tab1'), createMockTab('tab2')]),
      splitViews: [
        {
          id: 'split-1',
          orientation: 'vertical',
          panels: [
            { id: 'panel-1', tabId: 'tab1', size: 50, minSize: 10 },
            { id: 'panel-2', tabId: 'tab2', size: 50, minSize: 10 },
          ],
          timestamp: Date.now(),
        },
      ],
      activeSplitViewId: 'split-1',
    }

    const result = splitViewOps.setActiveSplitView(state, null)

    expect(result.activeSplitViewId).toBeNull()
  })

  it('should reject nonexistent split view ID', () => {
    const state = createMockState()

    const result = splitViewOps.setActiveSplitView(state, 'nonexistent')

    expect(result).toEqual({})
  })
})
