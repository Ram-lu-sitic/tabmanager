/**
 * Tests for captureTabState utility
 */

import { describe, expect, it, vi, beforeEach } from 'vitest'
import { captureTabState } from '@/utils/stateCapture/captureTabState'
import type { Tab } from '@/types/tab'
import * as screenshotCapture from '@/utils/stateCapture/screenshotCapture'

describe('captureTabState', () => {
  let mockTab: Tab
  let mockIframe: HTMLIFrameElement

  beforeEach(() => {
    mockTab = {
      id: 'tab-1',
      url: 'https://example.com',
      title: 'Example Tab',
      pinned: false,
      sleeping: false,
      virtualized: false,
      lastActiveTime: Date.now(),
      loading: false,
      error: false,
      timestamp: Date.now(),
    }

    // Create mock iframe
    mockIframe = document.createElement('iframe')
    Object.defineProperty(mockIframe, 'contentWindow', {
      value: {
        scrollX: 100,
        scrollY: 200,
      },
      writable: true,
    })
  })

  it('should capture basic tab state', async () => {
    const state = await captureTabState(mockTab, mockIframe, {
      captureScreenshot: false,
      captureScrollPosition: false,
    })

    expect(state.tabId).toBe('tab-1')
    expect(state.url).toBe('https://example.com')
    expect(state.title).toBe('Example Tab')
    expect(state.timestamp).toBeGreaterThan(0)
  })

  it('should capture scroll position when accessible', async () => {
    const state = await captureTabState(mockTab, mockIframe, {
      captureScrollPosition: true,
      captureScreenshot: false,
    })

    expect(state.scrollPosition).toEqual({ x: 100, y: 200 })
  })

  it('should handle null iframe gracefully', async () => {
    const state = await captureTabState(mockTab, null, {
      captureScrollPosition: true,
      captureScreenshot: false,
    })

    expect(state.scrollPosition).toBeUndefined()
    expect(state.screenshot).toBeUndefined()
  })

  it('should attempt screenshot capture when enabled', async () => {
    const captureScreenshotSpy = vi.spyOn(screenshotCapture, 'captureScreenshot')
    captureScreenshotSpy.mockResolvedValue('data:image/png;base64,mock')

    const state = await captureTabState(mockTab, mockIframe, {
      captureScreenshot: true,
      screenshotQuality: 0.8,
    })

    expect(captureScreenshotSpy).toHaveBeenCalledWith(mockIframe, {
      quality: 0.8,
      maxWidth: 400,
      maxHeight: 300,
    })
    expect(state.screenshot).toBe('data:image/png;base64,mock')

    captureScreenshotSpy.mockRestore()
  })

  it('should handle screenshot capture failure gracefully', async () => {
    const captureScreenshotSpy = vi.spyOn(screenshotCapture, 'captureScreenshot')
    captureScreenshotSpy.mockRejectedValue(new Error('CORS error'))

    const state = await captureTabState(mockTab, mockIframe, {
      captureScreenshot: true,
    })

    expect(state.screenshot).toBeUndefined()

    captureScreenshotSpy.mockRestore()
  })

  it('should use default options when not provided', async () => {
    const state = await captureTabState(mockTab, mockIframe)

    expect(state.scrollPosition).toEqual({ x: 100, y: 200 })
    // Screenshot will be undefined because captureScreenshot returns null by default
  })

  it('should handle CORS error when accessing scroll position', async () => {
    // Create iframe without contentWindow access
    const restrictedIframe = document.createElement('iframe')
    Object.defineProperty(restrictedIframe, 'contentWindow', {
      get: () => {
        throw new Error('SecurityError: CORS')
      },
    })

    const state = await captureTabState(mockTab, restrictedIframe, {
      captureScrollPosition: true,
      captureScreenshot: false,
    })

    expect(state.scrollPosition).toBeUndefined()
  })

  it('should respect custom screenshot dimensions', async () => {
    const captureScreenshotSpy = vi.spyOn(screenshotCapture, 'captureScreenshot')
    captureScreenshotSpy.mockResolvedValue(null)

    await captureTabState(mockTab, mockIframe, {
      captureScreenshot: true,
      maxWidth: 800,
      maxHeight: 600,
    })

    expect(captureScreenshotSpy).toHaveBeenCalledWith(mockIframe, {
      quality: 0.8,
      maxWidth: 800,
      maxHeight: 600,
    })

    captureScreenshotSpy.mockRestore()
  })
})
