/**
 * useTabVirtualization - Configuration Tests
 * Tests for initialization, configuration updates, and settings
 */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTabVirtualization } from '@/hooks/useTabVirtualization'
import { useTabStore } from '@/store'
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

describe('useTabVirtualization - Configuration', () => {
  setupStoreTest()
  setupFakeTimers()

  describe('Initialization', () => {
    it('should initialize with virtualization disabled', () => {
      // Act
      const { result } = renderHook(() => useTabVirtualization())

      // Assert
      expect(result.current.virtualizationEnabled).toBe(false)
      expect(result.current.decisions).toHaveLength(0)
    })
  })

  describe('Configuration Updates', () => {
    it('should update config correctly', () => {
      // Arrange
      const { result } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
        })
      )

      expect(result.current.virtualizationEnabled).toBe(false)

      // Act
      act(() => {
        result.current.updateConfig({ enabled: true })
      })

      // Assert
      expect(result.current.virtualizationEnabled).toBe(true)
    })

    it('should allow enabling virtualization', () => {
      // Arrange
      const { result } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
        })
      )

      // Act
      act(() => {
        result.current.updateConfig({
          enabled: true,
          inactivityTimeout: 5 * 60 * 1000, // 5 minutes
          maxActiveTabs: 8,
        })
      })

      // Assert
      expect(result.current.virtualizationEnabled).toBe(true)
    })

    it('should allow disabling virtualization', () => {
      // Arrange
      const { result } = renderHook(() =>
        useTabVirtualization({
          autoCheck: false,
        })
      )

      // Enable first
      act(() => {
        result.current.updateConfig({ enabled: true })
      })

      expect(result.current.virtualizationEnabled).toBe(true)

      // Act - Disable
      act(() => {
        result.current.updateConfig({ enabled: false })
      })

      // Assert
      expect(result.current.virtualizationEnabled).toBe(false)
    })
  })
})
