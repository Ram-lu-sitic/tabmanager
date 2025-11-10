/**
 * Tests for restoreTabState utility
 */

import { describe, expect, it, vi, beforeEach } from 'vitest'
import { restoreTabState } from '@/utils/stateCapture/restoreTabState'
import type { CapturedTabState } from '@/utils/stateCapture/types'

describe('restoreTabState', () => {
  let mockCapturedState: CapturedTabState
  let mockIframe: HTMLIFrameElement

  beforeEach(() => {
    mockCapturedState = {
      tabId: 'tab-1',
      url: 'https://example.com',
      title: 'Example Tab',
      scrollPosition: { x: 100, y: 200 },
      screenshot: 'data:image/png;base64,mock',
      timestamp: Date.now(),
    }

    // Create mock iframe with scrollTo
    mockIframe = document.createElement('iframe')
    const mockContentWindow = {
      scrollTo: vi.fn(),
      document: {
        readyState: 'complete',
      },
    }
    Object.defineProperty(mockIframe, 'contentWindow', {
      value: mockContentWindow,
      writable: true,
    })
    Object.defineProperty(mockIframe, 'contentDocument', {
      value: { readyState: 'complete' },
      writable: true,
    })
  })

  it('should handle null iframe gracefully', async () => {
    await expect(restoreTabState(mockCapturedState, null)).resolves.toBeUndefined()
  })

  it('should wait for iframe to load before restoring', async () => {
    const loadingIframe = document.createElement('iframe')
    Object.defineProperty(loadingIframe, 'contentDocument', {
      value: { readyState: 'loading' },
      writable: true,
    })

    // Simulate load event after a delay
    setTimeout(() => {
      loadingIframe.dispatchEvent(new Event('load'))
    }, 10)

    await expect(
      restoreTabState(mockCapturedState, loadingIframe, {
        restoreScrollPosition: false,
      })
    ).resolves.toBeUndefined()
  })

  it('should restore scroll position when available', async () => {
    await restoreTabState(mockCapturedState, mockIframe, {
      restoreScrollPosition: true,
      scrollRestoreDelay: 0, // No delay for testing
    })

    const contentWindow = mockIframe.contentWindow as any
    expect(contentWindow.scrollTo).toHaveBeenCalledWith(100, 200)
  })

  it('should skip scroll restoration when disabled', async () => {
    await restoreTabState(mockCapturedState, mockIframe, {
      restoreScrollPosition: false,
    })

    const contentWindow = mockIframe.contentWindow as any
    expect(contentWindow.scrollTo).not.toHaveBeenCalled()
  })

  it('should skip scroll restoration when no scroll position saved', async () => {
    const stateWithoutScroll: CapturedTabState = {
      ...mockCapturedState,
      scrollPosition: undefined,
    }

    await restoreTabState(stateWithoutScroll, mockIframe, {
      restoreScrollPosition: true,
      scrollRestoreDelay: 0,
    })

    const contentWindow = mockIframe.contentWindow as any
    expect(contentWindow.scrollTo).not.toHaveBeenCalled()
  })

  it('should handle CORS error when restoring scroll', async () => {
    // Create iframe that throws on contentWindow access
    const restrictedIframe = document.createElement('iframe')
    Object.defineProperty(restrictedIframe, 'contentDocument', {
      value: { readyState: 'complete' },
      writable: true,
    })
    Object.defineProperty(restrictedIframe, 'contentWindow', {
      get: () => {
        throw new Error('SecurityError: CORS')
      },
    })

    // Should not throw
    await expect(
      restoreTabState(mockCapturedState, restrictedIframe, {
        restoreScrollPosition: true,
        scrollRestoreDelay: 0,
      })
    ).resolves.toBeUndefined()
  })

  it('should use default options when not provided', async () => {
    await restoreTabState(mockCapturedState, mockIframe)

    // Default scrollRestoreDelay is 500ms, so we wait
    await new Promise((resolve) => setTimeout(resolve, 600))

    const contentWindow = mockIframe.contentWindow as any
    expect(contentWindow.scrollTo).toHaveBeenCalledWith(100, 200)
  })

  it('should timeout if iframe never loads', async () => {
    const neverLoadingIframe = document.createElement('iframe')
    Object.defineProperty(neverLoadingIframe, 'contentDocument', {
      value: { readyState: 'loading' },
      writable: true,
    })

    // Should resolve after timeout (5000ms in implementation)
    // We test with a shorter timeout by mocking
    const startTime = Date.now()
    await restoreTabState(mockCapturedState, neverLoadingIframe, {
      restoreScrollPosition: false,
    })
    const elapsed = Date.now() - startTime

    // Should have waited for timeout
    expect(elapsed).toBeGreaterThanOrEqual(4900) // Allow some margin
  }, 6000) // Increase test timeout

  it('should handle null contentWindow gracefully', async () => {
    const iframeWithoutWindow = document.createElement('iframe')
    Object.defineProperty(iframeWithoutWindow, 'contentDocument', {
      value: { readyState: 'complete' },
      writable: true,
    })
    Object.defineProperty(iframeWithoutWindow, 'contentWindow', {
      value: null,
      writable: true,
    })

    await expect(
      restoreTabState(mockCapturedState, iframeWithoutWindow, {
        restoreScrollPosition: true,
        scrollRestoreDelay: 0,
      })
    ).resolves.toBeUndefined()
  })
})
