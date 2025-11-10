/**
 * State Capture Types
 * Types for tab state capture and restoration
 */

/**
 * Captured state of a tab before virtualization
 * Contains all information needed to restore the tab
 */
export interface CapturedTabState {
  /** Tab ID */
  tabId: string
  /** Current URL */
  url: string
  /** Tab title */
  title: string
  /** Scroll position (if accessible via CORS) */
  scrollPosition?: { x: number; y: number }
  /** Screenshot/thumbnail as base64 encoded string */
  screenshot?: string
  /** Application-provided metadata */
  metadata?: Record<string, unknown>
  /** Timestamp when state was captured */
  timestamp: number
}

/**
 * Options for capturing tab state
 */
export interface CaptureOptions {
  /** Whether to capture screenshot (default: true) */
  captureScreenshot?: boolean
  /** Screenshot quality (0-1, default: 0.8) */
  screenshotQuality?: number
  /** Maximum screenshot width (default: 400) */
  maxWidth?: number
  /** Maximum screenshot height (default: 300) */
  maxHeight?: number
  /** Whether to capture scroll position (default: true) */
  captureScrollPosition?: boolean
}

/**
 * Options for restoring tab state
 */
export interface RestoreOptions {
  /** Whether to restore scroll position (default: true) */
  restoreScrollPosition?: boolean
  /** Delay before restoring scroll (ms, default: 500) */
  scrollRestoreDelay?: number
}
