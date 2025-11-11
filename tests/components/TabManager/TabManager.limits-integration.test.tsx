/**
 * TabManager - Limits Integration Tests
 * Integration tests for toast + modal behavior and custom configurations
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TabManager } from '../../../src/components/TabManager'
import { useTabStore } from '../../../src/store'
import { setupStoreTest } from '../../helpers'
import { createMockConfig } from '../../factories'

describe('TabManager - Limits Integration', () => {
  setupStoreTest()

  describe('Toast and Modal Together', () => {
    it('should show toast at 75%, then modal at 100%', async () => {
      const config = createMockConfig({ maxTabs: 20 })
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 15 tabs (75% - toast should appear)
      act(() => {
        for (let i = 0; i < 15; i++) {
          openTab(`https://example.com/${i}`, `Tab ${i}`)
        }
      })

      // Assert - Toast visible
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      // Act - Open 5 more tabs (100%)
      act(() => {
        for (let i = 15; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Try to open one more
      const newTabButton = screen.getByLabelText(/menú de pestañas/i)
      act(() => {
        newTabButton.click()
      })

      await waitFor(() => {
        expect(screen.getByRole('menu')).toBeInTheDocument()
      })

      const newTabMenuItem = screen.getByText(/nueva pestaña/i)
      act(() => {
        newTabMenuItem.click()
      })

      // Assert - Modal should appear
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      // Toast should be hidden when modal appears (100% = blocked, toast is for warning only)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('Custom maxTabs Configuration', () => {
    it('should respect custom maxTabs limit of 5', async () => {
      const customConfig = createMockConfig({
        maxTabs: 5,
        defaultAllowSleep: true,
      })

      render(<TabManager config={customConfig} />)

      const { openTab } = useTabStore.getState()

      // Act - Open 4 tabs (80% of 5 - should show toast)
      act(() => {
        for (let i = 0; i < 4; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Assert - Toast should appear (80% > 75%)
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      expect(screen.getByText(/4 de 5 pestañas/i)).toBeInTheDocument()

      // Act - Open one more (100%)
      act(() => {
        const result = openTab('https://example.com/5', 'Tab 5')
        if (!result.success) throw new Error('Failed to open tab 5')
      })

      // Try to open one more
      const newTabButton = screen.getByLabelText(/menú de pestañas/i)
      act(() => {
        newTabButton.click()
      })

      await waitFor(() => {
        expect(screen.getByRole('menu')).toBeInTheDocument()
      })

      const newTabMenuItem = screen.getByText(/nueva pestaña/i)
      act(() => {
        newTabMenuItem.click()
      })

      // Assert - Modal should show with custom limit
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      expect(screen.getByText(/5 pestañas abiertas/i)).toBeInTheDocument()
    })

    it('should work with very low limits (maxTabs = 3)', async () => {
      const customConfig = createMockConfig({ maxTabs: 3 })

      render(<TabManager config={customConfig} />)

      const { openTab } = useTabStore.getState()

      // Act - Open 3 tabs (100%)
      act(() => {
        for (let i = 0; i < 3; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Try to open one more
      const newTabButton = screen.getByLabelText(/menú de pestañas/i)
      act(() => {
        newTabButton.click()
      })

      await waitFor(() => {
        expect(screen.getByRole('menu')).toBeInTheDocument()
      })

      const newTabMenuItem = screen.getByText(/nueva pestaña/i)
      act(() => {
        newTabMenuItem.click()
      })

      // Assert - Modal should appear immediately
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      expect(screen.getByText(/3 pestañas abiertas/i)).toBeInTheDocument()
    })

    it('should work with high limits (maxTabs = 50)', async () => {
      const customConfig = createMockConfig({ maxTabs: 50 })

      render(<TabManager config={customConfig} />)

      const { openTab } = useTabStore.getState()

      // Act - Open 38 tabs (76% of 50 - should show toast)
      act(() => {
        for (let i = 0; i < 38; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Assert - Toast should appear
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      expect(screen.getByText(/38 de 50 pestañas/i)).toBeInTheDocument()

      // Verify we can still open more tabs
      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(38)
    })
  })
})
