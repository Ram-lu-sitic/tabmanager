/**
 * TabManager - Toast Warning Tests
 * Tests for TabLimitToast at 75% warning threshold
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TabManager } from '../../../src/components/TabManager'
import { useTabStore } from '../../../src/store'
import { setupStoreTest } from '../../helpers'
import { createMockConfig } from '../../factories'

describe('TabManager - TabLimitToast (Warning at 75%)', () => {
  setupStoreTest()

  const config = createMockConfig({ maxTabs: 20 })

  describe('Toast Visibility', () => {
    it('should show toast when reaching 75% of limit (15 tabs)', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange & Act - Open 15 tabs (75% of 20)
      act(() => {
        for (let i = 0; i < 15; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Assert - Wait for toast to appear
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      expect(screen.getByText(/acercándose al límite de pestañas/i)).toBeInTheDocument()
      expect(screen.getByText(/tienes 15 de 20 pestañas abiertas/i)).toBeInTheDocument()
    })

    it('should show toast at 80% (16 tabs)', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Act - Open 16 tabs (80%)
      act(() => {
        for (let i = 0; i < 16; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Assert
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      expect(screen.getByText(/16 de 20 pestañas/i)).toBeInTheDocument()
    })

    it('should NOT show toast below 75% (14 tabs)', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Act - Open 14 tabs (70%)
      act(() => {
        for (let i = 0; i < 14; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Assert - Toast should not be present
      await waitFor(
        () => {
          expect(screen.queryByRole('alert')).not.toBeInTheDocument()
        },
        { timeout: 1000 }
      )
    })
  })

  describe('Toast Auto-hide Behavior', () => {
    it('should hide toast when closing tabs below 75%', async () => {
      render(<TabManager config={config} />)

      const { openTab, closeTab } = useTabStore.getState()

      // Arrange - Open 16 tabs to show toast
      const tabIds: string[] = []
      act(() => {
        for (let i = 0; i < 16; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (result.success) tabIds.push(result.data)
        }
      })

      // Toast should be visible
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      // Act - Close 3 tabs (leaves 13, which is 65%)
      act(() => {
        for (let i = 0; i < 3; i++) {
          closeTab(tabIds[i])
        }
      })

      // Assert - Toast should disappear
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
    })
  })

  describe('Toast Manual Dismissal', () => {
    it('should allow toast to be dismissed', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 15 tabs
      act(() => {
        for (let i = 0; i < 15; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Wait for toast
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      // Act - Find and click close button
      const closeButton = screen.getByLabelText(/cerrar notificación/i)
      act(() => {
        closeButton.click()
      })

      // Assert - Toast should be gone
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
    })

    it('should NOT re-show toast after dismiss until tabs drop below 75%', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Arrange - Open 15 tabs
      act(() => {
        for (let i = 0; i < 15; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Wait and dismiss toast
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      const closeButton = screen.getByLabelText(/cerrar notificación/i)
      act(() => {
        closeButton.click()
      })

      // Toast dismissed
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })

      // Act - Open one more tab (still above 75%)
      act(() => {
        const result = openTab('https://example.com/16', 'Tab 16')
        if (!result.success) throw new Error('Failed to open tab 16')
      })

      // Assert - Toast should NOT reappear (user dismissed it)
      await waitFor(
        () => {
          expect(screen.queryByRole('alert')).not.toBeInTheDocument()
        },
        { timeout: 1000 }
      )
    })

    it('should show toast again after dropping below 75% then going back above', async () => {
      render(<TabManager config={config} />)

      const { openTab, closeTab } = useTabStore.getState()

      // Arrange - Open 15 tabs and dismiss toast
      const tabIds: string[] = []
      act(() => {
        for (let i = 0; i < 15; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (result.success) tabIds.push(result.data)
        }
      })

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      const closeButton = screen.getByLabelText(/cerrar notificación/i)
      act(() => {
        closeButton.click()
      })

      // Act - Close tabs to go below 75% (close 5 tabs = 10 remaining = 50%)
      act(() => {
        for (let i = 0; i < 5; i++) {
          closeTab(tabIds[i])
        }
      })

      // Now open tabs again to go above 75%
      act(() => {
        for (let i = 0; i < 6; i++) {
          const result = openTab(`https://example.com/new-${i}`, `New Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open new tab ${i}`)
        }
      })

      // Assert - Toast should appear again (reset happened)
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })
    })
  })
})
