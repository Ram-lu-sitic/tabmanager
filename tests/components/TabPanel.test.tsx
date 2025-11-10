/**
 * TabPanel Component Tests
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { TabPanel } from '../../src/components/TabPanel'
import { useTabStore } from '../../src/store/tabStore'

describe('TabPanel Component', () => {
  beforeEach(() => {
    useTabStore.setState({
      tabs: [],
      activeTabId: null,
      config: { maxTabs: 20, defaultAllowSleep: true },
    })
  })

  it('should render empty state when no active tab', () => {
    render(<TabPanel />)

    expect(screen.getByText('No active tab. Open a tab to get started.')).toBeInTheDocument()
  })

  it('should render IFrameWrapper when active tab exists', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')

    render(<TabPanel />)

    // IFrameWrapper should be rendered (check for iframe)
    const iframe = document.querySelector('iframe')
    expect(iframe).toBeInTheDocument()
    expect(iframe?.src).toBe('https://example.com/')
    expect(iframe?.title).toBe('Example Tab')
  })

  it('should apply custom className', () => {
    const { container } = render(<TabPanel className="custom-class" />)

    const tabPanel = container.querySelector('.tab-panel')
    expect(tabPanel).toHaveClass('custom-class')
  })

  it('should update when active tab changes', async () => {
    const { openTab, activateTab } = useTabStore.getState()

    let tabId1: string
    let tabId2: string
    await act(async () => {
      const result1 = openTab('https://example.com/1', 'Tab 1')
      const result2 = openTab('https://example.com/2', 'Tab 2')
      if (!result1.success || !result2.success) throw new Error('Failed to open tabs')
      tabId1 = result1.data
      tabId2 = result2.data
    })

    const { container } = render(<TabPanel />)

    // Initially shows Tab 2 (last opened is active)
    await waitFor(
      () => {
        const { activeTabId } = useTabStore.getState()
        expect(activeTabId).toBe(tabId2)
      },
      { timeout: 2000 }
    )

    // Verify both iframes are rendered but only Tab 2 is visible
    const allIframeContainers = container.querySelectorAll('.tab-panel__iframe-container')
    expect(allIframeContainers).toHaveLength(2)

    // Find the visible iframe (check parent container's display style)
    await waitFor(
      () => {
        const visibleContainer = Array.from(allIframeContainers).find(
          (container) => (container as HTMLElement).style.display !== 'none'
        )
        const hiddenContainer = Array.from(allIframeContainers).find(
          (container) => (container as HTMLElement).style.display === 'none'
        )

        expect(visibleContainer).toBeTruthy()
        expect(hiddenContainer).toBeTruthy()

        const visibleIframe = visibleContainer?.querySelector('iframe')
        expect(visibleIframe?.src).toBe('https://example.com/2')
      },
      { timeout: 2000 }
    )

    // Switch to Tab 1
    await act(async () => {
      activateTab(tabId1)
    })

    // Wait for activeTabId to update in store
    await waitFor(
      () => {
        const { activeTabId } = useTabStore.getState()
        expect(activeTabId).toBe(tabId1)
      },
      { timeout: 2000 }
    )

    // Now Tab 1 should be visible and Tab 2 hidden
    await waitFor(
      () => {
        const visibleContainer = Array.from(allIframeContainers).find(
          (container) => (container as HTMLElement).style.display !== 'none'
        )
        const visibleIframe = visibleContainer?.querySelector('iframe')
        expect(visibleIframe?.src).toBe('https://example.com/1')

        // Verify Tab 2 is now hidden
        const hiddenContainer = Array.from(allIframeContainers).find(
          (container) =>
            (container as HTMLElement).style.display === 'none' &&
            container.querySelector('iframe')?.src === 'https://example.com/2'
        )
        expect(hiddenContainer).toBeTruthy()
      },
      { timeout: 2000 }
    )
  })

  it('should use default sandbox attributes', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')

    render(<TabPanel />)

    const iframe = document.querySelector('iframe')
    expect(iframe?.getAttribute('sandbox')).toContain('allow-scripts')
    expect(iframe?.getAttribute('sandbox')).toContain('allow-same-origin')
  })

  it('should use custom sandbox from tab config', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab', {
      sandbox: 'allow-scripts',
    })
    if (!result.success) throw new Error('Failed to open tab')

    render(<TabPanel />)

    const iframe = document.querySelector('iframe')
    expect(iframe?.getAttribute('sandbox')).toBe('allow-scripts')
  })

  it('should show loading state initially', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')

    render(<TabPanel />)

    // Loading indicator should be present
    expect(screen.getByText(/Loading Example Tab.../i)).toBeInTheDocument()
  })
})
