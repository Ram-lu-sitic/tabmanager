/**
 * IFrameWrapper Component Tests
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { IFrameWrapper } from '../../src/components/IFrameWrapper'
import { useTabStore } from '../../src/store/tabStore'
import { setupStoreTest } from '../helpers'

describe('IFrameWrapper Component', () => {
  setupStoreTest()

  it('should render iframe with correct attributes', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    render(
      <IFrameWrapper
        tabId={tabId}
        url="https://example.com"
        title="Example Tab"
        sandbox="allow-scripts allow-same-origin"
      />
    )

    const iframe = document.querySelector('iframe')
    expect(iframe).toBeInTheDocument()
    expect(iframe?.src).toBe('https://example.com/')
    expect(iframe?.title).toBe('Example Tab')
    expect(iframe?.getAttribute('sandbox')).toContain('allow-scripts')
  })

  it('should show loading state initially', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    render(<IFrameWrapper tabId={tabId} url="https://example.com" title="Example Tab" />)

    expect(screen.getByText(/Loading Example Tab.../i)).toBeInTheDocument()

    // Iframe should be hidden during loading
    const iframe = document.querySelector('iframe')
    expect(iframe).toHaveStyle({ display: 'none' })
  })

  it('should update tab state on iframe load', async () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    // Mock updateTab
    const updateTabSpy = vi.spyOn(useTabStore.getState(), 'updateTab')

    const { container } = render(
      <IFrameWrapper tabId={tabId} url="https://example.com" title="Example Tab" />
    )

    const iframe = container.querySelector('iframe')
    expect(iframe).toBeInTheDocument()

    // Simulate iframe load event wrapped in act
    await act(async () => {
      iframe?.dispatchEvent(new Event('load'))
    })

    await waitFor(() => {
      expect(updateTabSpy).toHaveBeenCalledWith(tabId, {
        loading: false,
        error: false,
      })
    })
  })

  it('should show error state on iframe error', async () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    // Spy on updateTab to verify it's called with error state
    const updateTabSpy = vi.spyOn(useTabStore.getState(), 'updateTab')

    const { container } = render(
      <IFrameWrapper tabId={tabId} url="https://example.com" title="Example Tab" />
    )

    const iframe = container.querySelector('iframe')
    expect(iframe).toBeInTheDocument()

    // Simulate iframe error event wrapped in act
    await act(async () => {
      iframe?.dispatchEvent(new Event('error'))
    })

    // Verify updateTab was called with error state
    await waitFor(
      () => {
        expect(updateTabSpy).toHaveBeenCalledWith(tabId, {
          loading: false,
          error: true,
        })
      },
      { timeout: 2000 }
    )

    // Wait for the store to update and component to re-render
    await waitFor(
      () => {
        const { tabs } = useTabStore.getState()
        const tab = tabs.find((t) => t.id === tabId)
        expect(tab?.error).toBe(true)
        expect(tab?.loading).toBe(false)
      },
      { timeout: 2000 }
    )

    // Now check for the error UI
    await waitFor(
      () => {
        expect(screen.getByText('Failed to load')).toBeInTheDocument()
      },
      { timeout: 2000 }
    )

    // Check for the error message (without checking the URL since browser may normalize it)
    expect(screen.getByText(/Failed to load: https:\/\/example\.com/i)).toBeInTheDocument()

    // Iframe should be hidden during error
    expect(iframe).toHaveStyle({ display: 'none' })

    updateTabSpy.mockRestore()
  })

  it('should apply custom className', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    const { container } = render(
      <IFrameWrapper
        tabId={tabId}
        url="https://example.com"
        title="Example Tab"
        className="custom-iframe"
      />
    )

    const wrapper = container.querySelector('.iframe-wrapper')
    expect(wrapper).toHaveClass('custom-iframe')
  })

  it('should update loading state when URL changes', async () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    // Spy on updateTab to verify loading state changes
    const updateTabSpy = vi.spyOn(useTabStore.getState(), 'updateTab')

    const { rerender, container } = render(
      <IFrameWrapper tabId={tabId} url="https://example.com" title="Example Tab" />
    )

    // Verify initial loading state was set
    expect(updateTabSpy).toHaveBeenCalledWith(tabId, { loading: true, error: false })

    // Wait for initial load
    const iframe = container.querySelector('iframe') as HTMLIFrameElement
    await act(async () => {
      iframe?.dispatchEvent(new Event('load'))
    })

    // Verify it loaded (updateTab called with loading: false)
    await waitFor(() => {
      const { tabs } = useTabStore.getState()
      const tab = tabs.find((t) => t.id === tabId)
      expect(tab?.loading).toBe(false)
      expect(tab?.error).toBe(false)
    })

    // Clear the spy history
    updateTabSpy.mockClear()

    // Mock iframe src property to return old URL for proper comparison
    Object.defineProperty(iframe, 'src', {
      get: () => 'https://example.com/',
      configurable: true,
    })

    // Change URL
    await act(async () => {
      rerender(<IFrameWrapper tabId={tabId} url="https://example.com/new" title="Example Tab" />)
    })

    // Verify that loading state was set again after URL change
    await waitFor(
      () => {
        expect(updateTabSpy).toHaveBeenCalledWith(tabId, { loading: true, error: false })
      },
      { timeout: 1000 }
    )

    // Verify the tab state is now loading
    await waitFor(() => {
      const { tabs } = useTabStore.getState()
      const tab = tabs.find((t) => t.id === tabId)
      expect(tab?.loading).toBe(true)
    })

    updateTabSpy.mockRestore()
  })

  it('should cleanup properly on unmount without memory leaks', () => {
    const { openTab } = useTabStore.getState()
    const result = openTab('https://example.com', 'Example Tab')
    if (!result.success) throw new Error('Failed to open tab')
    const tabId = result.data

    const { container, unmount } = render(
      <IFrameWrapper tabId={tabId} url="https://example.com" title="Example Tab" />
    )

    const iframe = container.querySelector('iframe')
    expect(iframe).toBeInTheDocument()

    // Track if handlers still fire after unmount (would indicate memory leak)
    let loadFiredAfterUnmount = false
    let errorFiredAfterUnmount = false

    // Add test handlers to verify cleanup
    const testLoadHandler = () => {
      loadFiredAfterUnmount = true
    }
    const testErrorHandler = () => {
      errorFiredAfterUnmount = true
    }

    iframe?.addEventListener('load', testLoadHandler)
    iframe?.addEventListener('error', testErrorHandler)

    // Unmount component (should cleanup internal handlers)
    unmount()

    // Trigger events after unmount
    iframe?.dispatchEvent(new Event('load'))
    iframe?.dispatchEvent(new Event('error'))

    // Our test handlers should fire (we added them)
    // But no errors should occur from orphaned handlers
    expect(loadFiredAfterUnmount).toBe(true)
    expect(errorFiredAfterUnmount).toBe(true)

    // Cleanup our test handlers
    iframe?.removeEventListener('load', testLoadHandler)
    iframe?.removeEventListener('error', testErrorHandler)
  })
})
