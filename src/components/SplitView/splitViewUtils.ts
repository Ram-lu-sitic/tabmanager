/**
 * SplitView Utilities
 * Pure functions for split view calculations and validations
 */

import type { SplitPanel, SplitOrientation } from './types'

/**
 * Calculate panel sizes ensuring they sum to 100%
 * Distributes any rounding errors to the last panel
 *
 * @param sizes - Array of panel sizes (should sum to ~100)
 * @returns Normalized sizes that sum exactly to 100
 */
export const normalizePanelSizes = (sizes: number[]): number[] => {
  if (sizes.length === 0) return []
  if (sizes.length === 1) return [100]

  // Round to 2 decimal places
  const rounded = sizes.map((size) => Math.round(size * 100) / 100)

  // Calculate total
  const total = rounded.reduce((sum, size) => sum + size, 0)

  // Adjust last panel to make sum exactly 100
  const adjusted = [...rounded]
  const lastIndex = adjusted.length - 1
  if (lastIndex >= 0 && adjusted[lastIndex] !== undefined) {
    adjusted[lastIndex] = adjusted[lastIndex]! + (100 - total)
  }

  return adjusted
}

/**
 * Calculate new panel sizes after resize
 * Maintains constraints (min/max sizes) and ensures sum is 100%
 *
 * @param panels - Current panels
 * @param resizedIndex - Index of panel being resized
 * @param delta - Change in size (positive = grow, negative = shrink)
 * @param minSize - Minimum panel size in percentage (default: 20)
 * @param maxSize - Maximum panel size in percentage (default: 80)
 * @returns New panel sizes
 */
export const calculateResizedSizes = (
  panels: SplitPanel[],
  resizedIndex: number,
  delta: number,
  minSize: number = 20,
  maxSize: number = 80
): number[] => {
  if (resizedIndex < 0 || resizedIndex >= panels.length - 1) {
    return panels.map((p) => p.size)
  }

  const currentSizes = panels.map((p) => p.size)
  const newSizes = [...currentSizes]

  // Calculate new sizes for resized panel and its neighbor
  const leftSize = currentSizes[resizedIndex]
  const rightSize = currentSizes[resizedIndex + 1]

  if (leftSize === undefined || rightSize === undefined) {
    return currentSizes
  }

  const newLeftSize = leftSize + delta
  const newRightSize = rightSize - delta

  // Apply constraints: min and max
  if (newLeftSize < minSize || newLeftSize > maxSize || newRightSize < minSize || newRightSize > maxSize) {
    return currentSizes
  }

  if (resizedIndex + 1 < newSizes.length) {
    newSizes[resizedIndex] = newLeftSize
    newSizes[resizedIndex + 1] = newRightSize
  }

  return normalizePanelSizes(newSizes)
}

/**
 * Convert pixel delta to percentage delta
 *
 * @param pixelDelta - Change in pixels
 * @param containerSize - Total container size in pixels
 * @returns Percentage change
 */
export const pixelToPercentage = (pixelDelta: number, containerSize: number): number => {
  if (containerSize === 0) return 0
  return (pixelDelta / containerSize) * 100
}

/**
 * Calculate equal sizes for N panels
 *
 * @param panelCount - Number of panels
 * @returns Array of equal sizes that sum to 100
 */
export const calculateEqualSizes = (panelCount: number): number[] => {
  if (panelCount <= 0) return []
  if (panelCount === 1) return [100]

  const equalSize = 100 / panelCount
  const sizes = Array(panelCount).fill(equalSize)

  return normalizePanelSizes(sizes)
}

/**
 * Validate panel sizes
 * Checks that sizes are positive, sum to 100, and meet constraints
 *
 * @param sizes - Panel sizes to validate
 * @param minSize - Minimum allowed size (default: 20)
 * @param maxSize - Maximum allowed size (default: 80)
 * @returns True if valid
 */
export const validatePanelSizes = (sizes: number[], minSize: number = 20, maxSize: number = 80): boolean => {
  if (sizes.length === 0) return false

  // All sizes must be within min/max range
  const allValid = sizes.every((size) => size >= minSize && size <= maxSize)
  if (!allValid) return false

  // Sum must be approximately 100 (allow 0.01 tolerance for rounding)
  const total = sizes.reduce((sum, size) => sum + size, 0)
  return Math.abs(total - 100) < 0.01
}

/**
 * Generate unique split view ID
 *
 * @returns Unique ID string
 */
export const generateSplitViewId = (): string => {
  return `split-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Generate unique panel ID
 *
 * @param splitViewId - Parent split view ID
 * @param index - Panel index
 * @returns Unique panel ID
 */
export const generatePanelId = (splitViewId: string, index: number): string => {
  return `${splitViewId}-panel-${index}`
}

/**
 * Get resizer cursor style based on orientation
 *
 * @param orientation - Split orientation
 * @returns CSS cursor value
 */
export const getResizerCursor = (orientation: SplitOrientation): string => {
  return orientation === 'vertical' ? 'col-resize' : 'row-resize'
}

/**
 * Calculate container dimension for resize
 * Returns width for vertical split, height for horizontal
 *
 * @param element - Container element
 * @param orientation - Split orientation
 * @returns Dimension in pixels
 */
export const getRelevantDimension = (
  element: HTMLElement,
  orientation: SplitOrientation
): number => {
  const rect = element.getBoundingClientRect()
  return orientation === 'vertical' ? rect.width : rect.height
}
