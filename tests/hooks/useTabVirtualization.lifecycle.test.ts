/**
 * useTabVirtualization - Virtualization Lifecycle Tests
 * Tests for virtualizing and devirtualizing tabs
 */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTabVirtualization } from '@/hooks/useTabVirtualization'
import { useTabStore } from '@/store'
import type { TabState } from '@/types/tab'
import { setupStoreTest, setupFakeTimers } from '../helpers'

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

describe('useTabVirtualization - Lifecycle', () => {
  setupStoreTest()
  setupFakeTimers()

  describe('Virtualization', () => {
    it('should virtualize a tab', async () => {
      // Arrange
      const { openTab } = useTabStore.getState()
      const result = openTab('https://example.com', 'Example')
      const tabId = result.success ? result.data : ''

      const { result: hookResult } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
        })
      )

      // Act - Virtualize
      await act(async () => {
        await hookResult.current.virtualizeTab(tabId)
      })

      // Assert
      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
      expect(tab?.virtualized).toBe(true)
    })

    it('should virtualize multiple tabs', async () => {
      // Arrange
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

      // Act - Virtualize multiple
      await act(async () => {
        await hookResult.current.virtualizeMultiple([tabId1, tabId2])
      })

      // Assert
      const tabs = useTabStore.getState().tabs
      expect(tabs.find((t) => t.id === tabId1)?.virtualized).toBe(true)
      expect(tabs.find((t) => t.id === tabId2)?.virtualized).toBe(true)
    })

    it('should call callbacks during virtualization', async () => {
      // Arrange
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

      // Act
      await act(async () => {
        await hookResult.current.virtualizeTab(tabId)
      })

      // Assert
      expect(onBeforeVirtualize).toHaveBeenCalledWith(tabId)
      expect(onAfterVirtualize).toHaveBeenCalledWith(tabId)
    })
  })

  describe('Devirtualization', () => {
    it('should devirtualize a tab', async () => {
      // Arrange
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

      // Act - Devirtualize
      await act(async () => {
        await hookResult.current.devirtualizeTab(tabId)
      })

      // Assert
      const tab = useTabStore.getState().tabs.find((t) => t.id === tabId)
      expect(tab?.virtualized).toBe(false)
    })

    it('should call callbacks during devirtualization', async () => {
      // Arrange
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

      // Act
      await act(async () => {
        await hookResult.current.devirtualizeTab(tabId)
      })

      // Assert
      expect(onBeforeDevirtualize).toHaveBeenCalledWith(tabId)
      expect(onAfterDevirtualize).toHaveBeenCalledWith(tabId)
    })
  })

  describe('Error Handling', () => {
    it('should handle errors gracefully', async () => {
      // Arrange
      const onVirtualizationError = vi.fn()

      const { result: hookResult } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
          onVirtualizationError,
        })
      )

      // Act - Try to virtualize non-existent tab
      await act(async () => {
        await hookResult.current.virtualizeTab('non-existent')
      })

      // Assert - Should not throw, just fail silently
      expect(onVirtualizationError).not.toHaveBeenCalled() // Tab doesn't exist, so early return
    })
  })
})
