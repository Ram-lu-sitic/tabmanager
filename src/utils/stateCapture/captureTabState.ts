/**
 * Capture Tab State
 * Captures current state of a tab before virtualization
 */

import type { Tab } from '@/types/tab'
import { captureScreenshot } from './screenshotCapture'
import type { CaptureOptions, CapturedTabState } from './types'

/**
 * Default capture options
 */
const DEFAULT_CAPTURE_OPTIONS: Required<CaptureOptions> = {
  captureScreenshot: true,
  screenshotQuality: 0.8,
  maxWidth: 400,
  maxHeight: 300,
  captureScrollPosition: true,
}

/**
 * Captures the current state of a tab
 * This includes URL, scroll position, screenshot, and any metadata
 *
 * @param tab - The tab to capture state from
 * @param iframeRef - Reference to the iframe element
 * @param options - Capture options
 * @returns Promise with captured state
 *
 * @example
 * ```typescript
 * const capturedState = await captureTabState(
 *   tab,
 *   iframeRef.current,
 *   { captureScreenshot: true }
 * )
 * ```
 */
export async function captureTabState(
  tab: Tab,
  iframeRef: HTMLIFrameElement | null,
  options: CaptureOptions = {}
): Promise<CapturedTabState> {
  const opts = { ...DEFAULT_CAPTURE_OPTIONS, ...options }

  const state: CapturedTabState = {
    tabId: tab.id,
    url: tab.url,
    title: tab.title,
    timestamp: Date.now(),
  }

  // Capture scroll position if possible and requested
  if (opts.captureScrollPosition && iframeRef) {
    try {
      const scrollPos = getIframeScrollPosition(iframeRef)
      if (scrollPos) {
        state.scrollPosition = scrollPos
      }
    } catch (error) {
      // CORS may prevent access, silently continue
      console.warn('[TabManager] Could not capture scroll position:', error)
    }
  }

  // Capture screenshot if requested
  if (opts.captureScreenshot && iframeRef) {
    try {
      const screenshot = await captureScreenshot(iframeRef, {
        quality: opts.screenshotQuality,
        maxWidth: opts.maxWidth,
        maxHeight: opts.maxHeight,
      })
      if (screenshot) {
        state.screenshot = screenshot
      }
    } catch (error) {
      // Screenshot capture may fail, silently continue
      console.warn('[TabManager] Could not capture screenshot:', error)
    }
  }

  // TODO Phase 3: Capture application metadata via postMessage
  // This will be implemented when useIFrameMessaging is complete

  return state
}

/**
 * Gets scroll position from iframe
 * May fail due to CORS restrictions
 *
 * @param iframe - The iframe element
 * @returns Scroll position or null if inaccessible
 */
function getIframeScrollPosition(iframe: HTMLIFrameElement): { x: number; y: number } | null {
  try {
    const iframeWindow = iframe.contentWindow
    if (!iframeWindow) return null

    return {
      x: iframeWindow.scrollX || iframeWindow.pageXOffset || 0,
      y: iframeWindow.scrollY || iframeWindow.pageYOffset || 0,
    }
  } catch (_error) {
    // CORS restriction
    return null
  }
}
