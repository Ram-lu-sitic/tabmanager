/**
 * TabManager Limit Tests
 * Tests for toast and modal integration (75% warning and 100% blocked)
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { TabManager } from '../../../src/components/TabManager'
import { useTabStore } from '../../../src/store'
import type { TabManagerConfig } from '../../../src/types'

describe('TabManager - Limit Warnings (Toast & Modal)', () => {
  const config: TabManagerConfig = {
    maxTabs: 20,
    defaultAllowSleep: true,
  }

  beforeEach(() => {
    // Reset store before each test
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: {
        maxTabs: 20,
        defaultAllowSleep: true,
      },
    })
  })

  describe('TabLimitToast - Warning at 75%', () => {
    it('should show toast when reaching 75% of limit (15 tabs)', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 15 tabs (75% of 20)
      act(() => {
        for (let i = 0; i < 15; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Wait for toast to appear
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      // Verify toast content
      expect(screen.getByText(/acercándose al límite de pestañas/i)).toBeInTheDocument()
      expect(screen.getByText(/tienes 15 de 20 pestañas abiertas/i)).toBeInTheDocument()
    })

    it('should show toast at 80% (16 tabs)', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 16 tabs (80%)
      act(() => {
        for (let i = 0; i < 16; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      expect(screen.getByText(/16 de 20 pestañas/i)).toBeInTheDocument()
    })

    it('should NOT show toast below 75% (14 tabs)', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 14 tabs (70%)
      act(() => {
        for (let i = 0; i < 14; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Toast should not be present
      await waitFor(
        () => {
          expect(screen.queryByRole('alert')).not.toBeInTheDocument()
        },
        { timeout: 1000 }
      )
    })

    it('should hide toast when closing tabs below 75%', async () => {
      render(<TabManager config={config} />)

      const { openTab, closeTab } = useTabStore.getState()

      // Open 16 tabs to show toast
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

      // Close 3 tabs (leaves 13, which is 65%)
      act(() => {
        for (let i = 0; i < 3; i++) {
          closeTab(tabIds[i])
        }
      })

      // Toast should disappear
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
    })

    it('should allow toast to be dismissed', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 15 tabs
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

      // Find and click close button
      const closeButton = screen.getByLabelText(/cerrar notificación/i)
      act(() => {
        closeButton.click()
      })

      // Toast should be gone
      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
    })

    it('should NOT re-show toast after dismiss until tabs drop below 75%', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 15 tabs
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

      // Open one more tab (still above 75%)
      act(() => {
        const result = openTab('https://example.com/16', 'Tab 16')
        if (!result.success) throw new Error('Failed to open tab 16')
      })

      // Toast should NOT reappear (user dismissed it)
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

      // Open 15 tabs and dismiss toast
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

      // Close tabs to go below 75% (close 5 tabs = 10 remaining = 50%)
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

      // Toast should appear again (reset happened)
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })
    })
  })

  describe('TabLimitModal - Blocked at 100%', () => {
    it('should show modal when attempting to open tab at 100% limit', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 20 tabs (100%)
      act(() => {
        for (let i = 0; i < 20; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Try to open one more via the "New Tab" button in TabHeader
      // This will trigger handleNewTab which checks limit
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

      // Modal should appear
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      // Verify modal content
      expect(screen.getByText(/límite de pestañas alcanzado/i)).toBeInTheDocument()
      expect(screen.getByText(/20 pestañas abiertas/i)).toBeInTheDocument()
    })

    it('should NOT show modal below 100%', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 19 tabs (95%)
      act(() => {
        for (let i = 0; i < 19; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Try to open one more (should succeed)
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

      // Modal should NOT appear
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

    it('should close modal when clicking backdrop', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 20 tabs and trigger modal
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

      // Click backdrop
      const backdrop = screen.getByLabelText(/cerrar modal/i)
      act(() => {
        backdrop.click()
      })

      // Modal should close
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })

    it('should close modal when clicking "Entendido" button', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 20 tabs and trigger modal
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

      // Click "Entendido" button
      const closeButton = screen.getByText(/entendido/i)
      act(() => {
        closeButton.click()
      })

      // Modal should close
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })
  })

  describe('Toast and Modal together', () => {
    it('should show toast at 75%, then modal at 100%', async () => {
      render(<TabManager config={config} />)

      const { openTab } = useTabStore.getState()

      // Open 15 tabs (75% - toast should appear)
      act(() => {
        for (let i = 0; i < 15; i++) {
          openTab(`https://example.com/${i}`, `Tab ${i}`)
        }
      })

      // Toast visible
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      // Open 5 more tabs (100%)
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

      // Modal should appear
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      // Toast should be hidden when modal appears (100% = blocked, toast is for warning only)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('Custom maxTabs configuration', () => {
    it('should respect custom maxTabs limit of 5', async () => {
      const customConfig: TabManagerConfig = {
        maxTabs: 5,
        defaultAllowSleep: true,
      }

      render(<TabManager config={customConfig} />)

      const { openTab } = useTabStore.getState()

      // Open 4 tabs (80% of 5 - should show toast)
      act(() => {
        for (let i = 0; i < 4; i++) {
          const result = openTab(`https://example.com/${i}`, `Tab ${i}`)
          if (!result.success) throw new Error(`Failed to open tab ${i}`)
        }
      })

      // Toast should appear (80% > 75%)
      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument()
      })

      expect(screen.getByText(/4 de 5 pestañas/i)).toBeInTheDocument()

      // Open one more (100%)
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

      // Modal should show with custom limit
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      expect(screen.getByText(/5 pestañas abiertas/i)).toBeInTheDocument()
    })
  })
})
