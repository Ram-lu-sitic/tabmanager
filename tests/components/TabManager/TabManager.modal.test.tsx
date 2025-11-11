/**
 * TabManager - Modal Blocked Tests
 * Tests for TabLimitModal at 100% blocked threshold
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TabManager } from '../../../src/components/TabManager'
import { useTabStore } from '../../../src/store'
import { setupStoreTest } from '../../helpers'
import { createMockConfig } from '../../factories'

describe('TabManager - TabLimitModal (Blocked at 100%)', () => {
  setupStoreTest()

  const config = createMockConfig({ maxTabs: 20 })

  describe('Modal Visibility', () => {
    it('should show modal when attempting to open tab at 100% limit', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 20 tabs (100%)
      act(() => {
        for (let i = 0; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Act - Try to open one more via the "New Tab" button in TabHeader
      const newTabButton = screen.getByLabelText(/menú de pestañas/i)
      act(() => {
        newTabButton.click()
      })

      // Wait for dropdown menu
      await waitFor(() => {
        expect(screen.getByRole('menu')).toBeInTheDocument()
      })

      // Click "Nueva pestaña"
      const newTabMenuItem = screen.getByText(/nueva pestaña/i)
      act(() => {
        newTabMenuItem.click()
      })

      // Assert - Modal should appear
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      expect(screen.getByText(/límite de pestañas alcanzado/i)).toBeInTheDocument()
      expect(screen.getByText(/20 pestañas abiertas/i)).toBeInTheDocument()
    })

    it('should NOT show modal below 100%', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 19 tabs (95%)
      act(() => {
        for (let i = 0; i < 19; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Act - Try to open one more (should succeed)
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

      // Assert - Modal should NOT appear
      await waitFor(
        () => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        },
        { timeout: 1000 }
      )

      // Tab should have been created (now 20 total)
      const { tabs } = useTabStore.getState()
      expect(tabs).toHaveLength(20)
    })
  })

  describe('Modal Dismissal', () => {
    it('should close modal when clicking backdrop', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 20 tabs and trigger modal
      act(() => {
        for (let i = 0; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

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

      // Modal should be visible
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      // Act - Click backdrop
      const backdrop = screen.getByLabelText(/cerrar modal/i)
      act(() => {
        backdrop.click()
      })

      // Assert - Modal should close
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })

    it('should close modal when clicking "Entendido" button', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 20 tabs and trigger modal
      act(() => {
        for (let i = 0; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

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

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      // Act - Click "Entendido" button
      const closeButton = screen.getByText(/entendido/i)
      act(() => {
        closeButton.click()
      })

      // Assert - Modal should close
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })
  })
})
