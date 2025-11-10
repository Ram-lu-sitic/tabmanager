/**
 * Screenshot Capture
 * Captures screenshots of iframes for tab thumbnails
 */

/**
 * Screenshot capture options
 */
export interface ScreenshotOptions {
  /** Image quality (0-1) */
  quality?: number
  /** Maximum width */
  maxWidth?: number
  /** Maximum height */
  maxHeight?: number
}

/**
 * Captures a screenshot of an iframe element
 * Uses canvas to render the iframe content
 *
 * Note: Due to CORS restrictions, this will only work for
 * same-origin iframes or iframes with proper CORS headers
 *
 * @param iframe - The iframe element to capture
 * @param options - Screenshot options
 * @returns Promise with base64 encoded screenshot or null if failed
 *
 * @example
 * ```typescript
 * const screenshot = await captureScreenshot(iframeRef.current, {
 *   quality: 0.8,
 *   maxWidth: 400,
 *   maxHeight: 300
 * })
 * ```
 */
export async function captureScreenshot(
  iframe: HTMLIFrameElement,
  options: ScreenshotOptions = {}
): Promise<string | null> {
  // @ts-ignore - quality will be used when screenshot capture is implemented
  const { quality = 0.8, maxWidth = 400, maxHeight = 300 } = options

  try {
    // Get iframe dimensions
    const rect = iframe.getBoundingClientRect()
    const width = Math.min(rect.width, maxWidth)
    const height = Math.min(rect.height, maxHeight)

    // Create canvas
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      return null
    }

    // Try to access iframe document
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document

    if (!iframeDoc) {
      // CORS restriction - return null
      return null
    }

    // For now, return null as actual cross-origin screenshot capture
    // requires more complex solutions (html2canvas, server-side, etc.)
    // This is a placeholder for future enhancement
    return null
  } catch (error) {
    // CORS or other error
    console.warn('[TabManager] Screenshot capture failed:', error)
    return null
  }
}

/**
 * Generates a fallback thumbnail using canvas
 * Creates a simple colored rectangle with tab info
 *
 * @param title - Tab title
 * @param url - Tab URL
 * @param options - Screenshot options
 * @returns Base64 encoded fallback image
 */
export function generateFallbackThumbnail(
  title: string,
  url: string,
  options: ScreenshotOptions = {}
): string {
  const { maxWidth = 400, maxHeight = 300 } = options

  const canvas = document.createElement('canvas')
  canvas.width = maxWidth
  canvas.height = maxHeight
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return ''
  }

  // Background
  ctx.fillStyle = '#f3f4f6'
  ctx.fillRect(0, 0, maxWidth, maxHeight)

  // Title
  ctx.fillStyle = '#111827'
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const titleText = title.length > 30 ? `${title.substring(0, 30)}...` : title
  ctx.fillText(titleText, maxWidth / 2, maxHeight / 2 - 20)

  // URL
  ctx.fillStyle = '#6b7280'
  ctx.font = '12px system-ui, -apple-system, sans-serif'
  const urlText = url.length > 40 ? `${url.substring(0, 40)}...` : url
  ctx.fillText(urlText, maxWidth / 2, maxHeight / 2 + 10)

  // Border
  ctx.strokeStyle = '#d1d5db'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, maxWidth - 2, maxHeight - 2)

  return canvas.toDataURL('image/png')
}
