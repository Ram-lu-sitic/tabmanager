/**
 * Tests for useTabVirtualization hook
 */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTabVirtualization } from '@/hooks/useTabVirtualization'
import { useTabStore } from '@/store'
import type { TabState } from '@/types/tab'

// Mock state capture functions
vi.mock('@/utils/stateCapture', () => ({
  captureTabState: vi.fn().mockResolvedValue({
    tabId: 'test',
    url: 'https://example.com',
    title: 'Test',
    timestamp: Date.now(),
  }),
  restoreTabState: vi.fn().mockResolvedValue(undefined),
}))

describe('useTabVirtualization', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Reset store
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: { maxTabs: 20, defaultAllowSleep: true },
      lastError: null,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: { maxTabs: 20, defaultAllowSleep: true },
      lastError: null,
    })
  })

  it('should initialize with virtualization disabled', () => {
    const { result } = renderHook(() => useTabVirtualization())

    expect(result.current.virtualizationEnabled).toBe(false)
    expect(result.current.decisions).toHaveLength(0)
  })

  it('should calculate virtualization decisions', () => {
    const { openTab, updateLastActiveTime } = useTabStore.getState()

    // Create tabs
    const result1 = openTab('https://example1.com', 'Example 1')
    const result2 = openTab('https://example2.com', 'Example 2')

    const tabId1 = result1.success ? result1.data : ''
    const tabId2 = result2.success ? result2.data : ''

    // Make tab1 inactive
    updateLastActiveTime(tabId1, Date.now() - 20 * 60 * 1000) // 20 min ago
    updateLastActiveTime(tabId2, Date.now() - 1 * 60 * 1000) // 1 min ago

    const { result } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
      })
    )

    // Enable virtualization
    act(() => {
      result.current.updateConfig({
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000, // 10 minutes
      })
    })

    // Wait for decisions to update
    expect(result.current.decisions.length).toBeGreaterThan(0)
  })

  it('should virtualize a tab', async () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
      })
    )

    // Virtualize
    await act(async () => {
      await hookResult.current.virtualizeTab(tabId)
    })

    const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
    expect(tab?.virtualized).toBe(true)
  })

  it('should devirtualize a tab', async () => {
    const { openTab, virtualizeTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    // Virtualize first
    const savedState: TabState = {
      url: 'https://example.com',
      title: 'Example',
      timestamp: Date.now(),
    }
    virtualizeTab(tabId, savedState)

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
      })
    )

    // Devirtualize
    await act(async () => {
      await hookResult.current.devirtualizeTab(tabId)
    })

    const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
    expect(tab?.virtualized).toBe(false)
  })

  it('should virtualize multiple tabs', async () => {
    const { openTab } = useTabStore.getState()

    const result1 = openTab('https://example1.com', 'Example 1')
    const result2 = openTab('https://example2.com', 'Example 2')

    const tabId1 = result1.success ? result1.data : ''
    const tabId2 = result2.success ? result2.data : ''

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
      })
    )

    // Virtualize multiple
    await act(async () => {
      await hookResult.current.virtualizeMultiple([tabId1, tabId2])
    })

    const tabs = useTabStore.getState().tabs
    expect(tabs.find((t) => t.id === tabId1)?.virtualized).toBe(true)
    expect(tabs.find((t) => t.id === tabId2)?.virtualized).toBe(true)
  })

  it('should check virtualization when called', () => {
    const { openTab, updateLastActiveTime } = useTabStore.getState()

    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    // Make tab inactive
    updateLastActiveTime(tabId, Date.now() - 20 * 60 * 1000)

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
      })
    )

    // Enable virtualization
    act(() => {
      hookResult.current.updateConfig({
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      })
    })

    // Check virtualization
    act(() => {
      hookResult.current.checkVirtualization()
    })

    // Should have triggered virtualization check
    expect(hookResult.current.decisions.length).toBeGreaterThan(0)
  })

  it('should call callbacks during virtualization', async () => {
    const onBeforeVirtualize = vi.fn()
    const onAfterVirtualize = vi.fn()

    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
        onBeforeVirtualize,
        onAfterVirtualize,
      })
    )

    await act(async () => {
      await hookResult.current.virtualizeTab(tabId)
    })

    expect(onBeforeVirtualize).toHaveBeenCalledWith(tabId)
    expect(onAfterVirtualize).toHaveBeenCalledWith(tabId)
  })

  it('should call callbacks during devirtualization', async () => {
    const onBeforeDevirtualize = vi.fn()
    const onAfterDevirtualize = vi.fn()

    const { openTab, virtualizeTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    const savedState: TabState = {
      url: 'https://example.com',
      title: 'Example',
      timestamp: Date.now(),
    }
    virtualizeTab(tabId, savedState)

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
        onBeforeDevirtualize,
        onAfterDevirtualize,
      })
    )

    await act(async () => {
      await hookResult.current.devirtualizeTab(tabId)
    })

    expect(onBeforeDevirtualize).toHaveBeenCalledWith(tabId)
    expect(onAfterDevirtualize).toHaveBeenCalledWith(tabId)
  })

  it('should handle errors gracefully', async () => {
    const onVirtualizationError = vi.fn()

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
        onVirtualizationError,
      })
    )

    // Try to virtualize non-existent tab
    await act(async () => {
      await hookResult.current.virtualizeTab('non-existent')
    })

    // Should not throw, just fail silently
    expect(onVirtualizationError).not.toHaveBeenCalled() // Tab doesn't exist, so early return
  })

  it('should update config correctly', () => {
    const { result } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
      })
    )

    expect(result.current.virtualizationEnabled).toBe(false)

    act(() => {
      result.current.updateConfig({ enabled: true })
    })

    expect(result.current.virtualizationEnabled).toBe(true)
  })

  it('should respect autoCheck option', () => {
    const { openTab, updateLastActiveTime } = useTabStore.getState()

    const result = openTab('https://example.com', 'Example')
    const tabId = result.success ? result.data : ''

    updateLastActiveTime(tabId, Date.now() - 20 * 60 * 1000)

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: true,
        checkInterval: 1000, // 1 second for test
      })
    )

    act(() => {
      hookResult.current.updateConfig({
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      })
    })

    // Advance timers to trigger auto-check
    act(() => {
      vi.advanceTimersByTime(1100)
    })

    // Should have run check
    expect(hookResult.current.decisions.length).toBeGreaterThan(0)
  })

  it('should exclude tabs from visible split view', () => {
    const { openTab, updateLastActiveTime } = useTabStore.getState()

    // Create two tabs
    const result1 = openTab('https://example1.com', 'Example 1')
    const result2 = openTab('https://example2.com', 'Example 2')

    const tabId1 = result1.success ? result1.data : ''
    const tabId2 = result2.success ? result2.data : ''

    // Clear active tab so neither is active
    useTabStore.setState({ activeTabId: null })

    // Make both tabs inactive (20 minutes ago)
    const inactiveTime = Date.now() - 20 * 60 * 1000
    updateLastActiveTime(tabId1, inactiveTime)
    updateLastActiveTime(tabId2, inactiveTime)

    // Mark tab1 as visible in split view
    const visibleTabIds = new Set([tabId1])

    // Ensure tab2 is not already virtualized
    useTabStore.setState((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId2 ? { ...tab, virtualized: false } : tab)),
    }))

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
        visibleTabIds,
      })
    )

    act(() => {
      hookResult.current.updateConfig({
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      })
    })

    const decisions = hookResult.current.decisions

    // tab1 should not be virtualized (in visible split)
    const tab1Decision = decisions.find((d) => d.tabId === tabId1)
    expect(tab1Decision?.shouldVirtualize).toBe(false)

    // tab2 should be virtualized
    const tab2Decision = decisions.find((d) => d.tabId === tabId2)
    expect(tab2Decision?.shouldVirtualize).toBe(true)
  })

  it('should exclude locked tabs', () => {
    const { openTab, updateLastActiveTime, activateTab } = useTabStore.getState()

    // Create two tabs
    const result1 = openTab('https://example1.com', 'Example 1')
    const tabId1 = result1.success ? result1.data : ''
    const result2 = openTab('https://example2.com', 'Example 2')
    const tabId2 = result2.success ? result2.data : ''

    // Make tab1 active and tab2 inactive
    updateLastActiveTime(tabId1, Date.now())
    // Make tab2 inactive (20 minutes ago)
    updateLastActiveTime(tabId2, Date.now() - 20 * 60 * 1000)

    // Ensure tab2 is not virtualized yet
    useTabStore.setState((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId2 ? { ...tab, virtualized: false } : tab)),
    }))

    const lockedTabIds = new Set([tabId1])

    const { result: hookResult } = renderHook(() =>
      useTabVirtualization({
        autoCheck: false,
        lockedTabIds,
      })
    )

    act(() => {
      hookResult.current.updateConfig({
        enabled: true,
        inactivityTimeout: 10 * 60 * 1000,
      })
    })

    const decision = hookResult.current.decisions.find((d) => d.tabId === tabId1)
    expect(decision?.shouldVirtualize).toBe(false)
    expect(decision?.reason).toBe('LOCKED')
  })
})
