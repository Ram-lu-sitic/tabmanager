/**
 * TabManager Component Tests
 */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { TabManager } from '../../src/components/TabManager'
import { useTabStore } from '../../src/store/tabStore'
import type { TabManagerConfig } from '../../src/types/config'

describe('TabManager Component', () => {
  const defaultConfig: TabManagerConfig = {
    maxTabs: 20,
    defaultAllowSleep: true,
  }

  beforeEach(() => {
    // Reset store before each test
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: defaultConfig,
    })
  })

  it('should render without crashing', () => {
    const { container } = render(<TabManager config={defaultConfig} />)

    expect(container.querySelector('.tab-manager')).toBeInTheDocument()
  })

  it('should display tabs in header when tabs exist', async () => {
    const { openTab } = useTabStore.getState()

    await act(async () => {
      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      if (!result1.success || !result2.success) throw new Error('Failed to open tabs')
    })

    render(<TabManager config={defaultConfig} />)

    expect(screen.getByText('Tab 1')).toBeInTheDocument()
    expect(screen.getByText('Tab 2')).toBeInTheDocument()
  })

  it('should show new tab button', () => {
    render(<TabManager config={defaultConfig} />)

    // Click the menu button to show the dropdown
    const menuButton = screen.getByLabelText('Menú de pestañas')
    fireEvent.click(menuButton)

    // Now look for the new tab button in the dropdown
    const newTabButton = screen.getByText('Nueva pestaña')
    expect(newTabButton).toBeInTheDocument()
  })

  it('should show "No active tab" when no tabs are active', () => {
    render(<TabManager config={defaultConfig} />)

    expect(screen.getByText(/No active tab/i)).toBeInTheDocument()
  })

  it('should initialize config in store', () => {
    const customConfig: TabManagerConfig = {
      maxTabs: 30,
      defaultAllowSleep: false,
    }

    render(<TabManager config={customConfig} />)

    const { config } = useTabStore.getState()
    expect(config.maxTabs).toBe(30)
    expect(config.defaultAllowSleep).toBe(false)
  })

  it('should call onTabsChange when tabs change', async () => {
    const onTabsChange = vi.fn()
    const { openTab } = useTabStore.getState()

    render(<TabManager config={defaultConfig} onTabsChange={onTabsChange} />)

    await act(async () => {
      const result = openTab('https://example.com', 'Example')
      if (!result.success) throw new Error('Failed to open tab')
    })

    // onTabsChange should be called when tabs change
    expect(onTabsChange).toHaveBeenCalled()
  })

  it('should call onActiveTabChange when active tab changes', async () => {
    const onActiveTabChange = vi.fn()
    const { openTab } = useTabStore.getState()

    render(<TabManager config={defaultConfig} onActiveTabChange={onActiveTabChange} />)

    let tabId: string | null = null
    await act(async () => {
      const result = openTab('https://example.com', 'Example')
      if (!result.success) {
        throw new Error('Failed to open tab')
      }
      tabId = result.data
    })

    // Wait for effect to run
    await waitFor(() => {
      expect(onActiveTabChange).toHaveBeenLastCalledWith(tabId)
    })
  })

  it('should accept custom className', () => {
    const { container } = render(<TabManager config={defaultConfig} className="custom-class" />)

    const tabManager = container.querySelector('.tab-manager')
    expect(tabManager).toHaveClass('custom-class')
  })

  it('should render custom children when provided', () => {
    render(
      <TabManager config={defaultConfig}>
        <div>Custom Content</div>
      </TabManager>
    )

    expect(screen.getByText('Custom Content')).toBeInTheDocument()
  })

  it('should apply theme data attribute', () => {
    const { container } = render(<TabManager config={defaultConfig} />)

    const tabManager = container.querySelector('.tab-manager')
    expect(tabManager).toHaveAttribute('data-theme', 'light')
  })
})
