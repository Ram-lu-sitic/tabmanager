/**
 * Restore Tab State
 * Restores tab state after re-creating from virtualization
 */

import type { CapturedTabState, RestoreOptions } from './types'

/**
 * Default restore options
 */
const DEFAULT_RESTORE_OPTIONS: Required<RestoreOptions> = {
  restoreScrollPosition: true,
  scrollRestoreDelay: 500,
}

/**
 * Restores tab state after iframe has been re-created
 * This includes scroll position and any application metadata
 *
 * @param capturedState - Previously captured state
 * @param iframeRef - Reference to the new iframe element
 * @param options - Restore options
 * @returns Promise that resolves when restoration is complete
 *
 * @example
 * ```typescript
 * await restoreTabState(
 *   tab.savedState,
 *   iframeRef.current,
 *   { restoreScrollPosition: true }
 * )
 * ```
 */
export async function restoreTabState(
  capturedState: CapturedTabState,
  iframeRef: HTMLIFrameElement | null,
  options: RestoreOptions = {}
): Promise<void> {
  const opts = { ...DEFAULT_RESTORE_OPTIONS, ...options }

  if (!iframeRef) {
    console.warn('[TabManager] Cannot restore state: iframe ref is null')
    return
  }

  // Wait for iframe to load
  await waitForIframeLoad(iframeRef)

  // Restore scroll position if requested and available
  if (opts.restoreScrollPosition && capturedState.scrollPosition) {
    // Add delay to ensure content is fully loaded
    await delay(opts.scrollRestoreDelay)

    try {
      restoreScrollPosition(iframeRef, capturedState.scrollPosition)
    } catch (error) {
      // CORS may prevent access, silently continue
      console.warn('[TabManager] Could not restore scroll position:', error)
    }
  }
}

/**
 * Waits for iframe to finish loading
 *
 * @param iframe - The iframe element
 * @returns Promise that resolves when iframe is loaded
 */
function waitForIframeLoad(iframe: HTMLIFrameElement): Promise<void> {
  return new Promise((resolve) => {
    if (iframe.contentDocument?.readyState === 'complete') {
      resolve()
      return
    }

    const handleLoad = () => {
      iframe.removeEventListener('load', handleLoad)
      resolve()
    }

    iframe.addEventListener('load', handleLoad)

    // Timeout fallback
    setTimeout(resolve, 5000)
  })
}

/**
 * Restores scroll position in iframe
 * May fail due to CORS restrictions
 *
 * @param iframe - The iframe element
 * @param scrollPosition - The scroll position to restore
 */
function restoreScrollPosition(
  iframe: HTMLIFrameElement,
  scrollPosition: { x: number; y: number }
): void {
  const iframeWindow = iframe.contentWindow
  if (!iframeWindow) {
    console.warn('[TabManager] Cannot restore scroll: iframe window is null')
    return
  }

  iframeWindow.scrollTo(scrollPosition.x, scrollPosition.y)
}

/**
 * Simple delay utility
 *
 * @param ms - Milliseconds to delay
 * @returns Promise that resolves after delay
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
