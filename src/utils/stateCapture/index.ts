/**
 * State Capture Module
 * Exports utilities for capturing and restoring tab state during virtualization
 */

export { captureTabState } from './captureTabState'
export { restoreTabState } from './restoreTabState'
export { captureScreenshot, generateFallbackThumbnail } from './screenshotCapture'
export type { CapturedTabState, CaptureOptions, RestoreOptions } from './types'
export type { ScreenshotOptions } from './screenshotCapture'
