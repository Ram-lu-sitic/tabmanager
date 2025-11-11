/**
 * SplitView Utils Tests
 * Tests for pure utility functions
 */

import { describe, expect, it } from 'vitest'
import {
  normalizePanelSizes,
  calculateEqualSizes,
  validatePanelSizes,
  calculateResizedSizes,
  pixelToPercentage,
  generateSplitViewId,
  generatePanelId,
} from '@/components/SplitView/splitViewUtils'

describe('normalizePanelSizes', () => {
  it('should normalize sizes to sum exactly 100', () => {
    const sizes = [33.33, 33.33, 33.33]
    const result = normalizePanelSizes(sizes)

    expect(result.reduce((sum, size) => sum + size, 0)).toBe(100)
  })

  it('should handle single panel', () => {
    const result = normalizePanelSizes([100])
    expect(result).toEqual([100])
  })

  it('should handle empty array', () => {
    const result = normalizePanelSizes([])
    expect(result).toEqual([])
  })

  it('should adjust last panel to ensure sum is 100', () => {
    const sizes = [30, 30, 30]
    const result = normalizePanelSizes(sizes)

    expect(result[2]).toBeCloseTo(40, 2)
    expect(result.reduce((sum, size) => sum + size, 0)).toBe(100)
  })
})

describe('calculateEqualSizes', () => {
  it('should calculate equal sizes for 2 panels', () => {
    const result = calculateEqualSizes(2)
    expect(result).toEqual([50, 50])
  })

  it('should calculate equal sizes for 3 panels', () => {
    const result = calculateEqualSizes(3)
    expect(result.every((size) => size > 33 && size < 34)).toBe(true)
    expect(result.reduce((sum, size) => sum + size, 0)).toBeCloseTo(100, 1)
  })

  it('should handle single panel', () => {
    const result = calculateEqualSizes(1)
    expect(result).toEqual([100])
  })
})

describe('validatePanelSizes', () => {
  it('should validate valid sizes', () => {
    expect(validatePanelSizes([50, 50])).toBe(true)
    expect(validatePanelSizes([33.33, 33.33, 33.34])).toBe(true)
  })

  it('should reject sizes that do not sum to 100', () => {
    expect(validatePanelSizes([50, 40])).toBe(false)
    expect(validatePanelSizes([30, 30, 30])).toBe(false)
  })

  it('should reject sizes below minimum', () => {
    expect(validatePanelSizes([5, 95], 10)).toBe(false)
  })

  it('should reject sizes above 100', () => {
    expect(validatePanelSizes([110, -10])).toBe(false)
  })

  it('should reject empty array', () => {
    expect(validatePanelSizes([])).toBe(false)
  })
})

describe('calculateResizedSizes', () => {
  const panels = [
    { id: 'p1', tabId: 't1', size: 50, minSize: 10 },
    { id: 'p2', tabId: 't2', size: 50, minSize: 10 },
  ]

  it('should calculate new sizes after positive delta', () => {
    const result = calculateResizedSizes(panels, 0, 10, 10)

    expect(result[0]).toBeCloseTo(60, 1)
    expect(result[1]).toBeCloseTo(40, 1)
  })

  it('should calculate new sizes after negative delta', () => {
    const result = calculateResizedSizes(panels, 0, -10, 10)

    expect(result[0]).toBeCloseTo(40, 1)
    expect(result[1]).toBeCloseTo(60, 1)
  })

  it('should respect minimum size constraints', () => {
    const result = calculateResizedSizes(panels, 0, 50, 10)

    // Should not exceed limits (left panel cannot be > 90)
    expect(result[0]).toBeLessThanOrEqual(90)
    expect(result[1]).toBeGreaterThanOrEqual(10)
  })

  it('should return original sizes if constraint violated', () => {
    const result = calculateResizedSizes(panels, 0, 100, 10)

    // Delta too large, should return original
    expect(result).toEqual([50, 50])
  })
})

describe('pixelToPercentage', () => {
  it('should convert pixels to percentage', () => {
    expect(pixelToPercentage(100, 1000)).toBe(10)
    expect(pixelToPercentage(250, 1000)).toBe(25)
  })

  it('should handle negative values', () => {
    expect(pixelToPercentage(-100, 1000)).toBe(-10)
  })

  it('should return 0 for 0 container size', () => {
    expect(pixelToPercentage(100, 0)).toBe(0)
  })
})

describe('generateSplitViewId', () => {
  it('should generate unique IDs', () => {
    const id1 = generateSplitViewId()
    const id2 = generateSplitViewId()

    expect(id1).toMatch(/^split-/)
    expect(id2).toMatch(/^split-/)
    expect(id1).not.toBe(id2)
  })
})

describe('generatePanelId', () => {
  it('should generate panel ID with correct format', () => {
    const panelId = generatePanelId('split-123', 0)
    expect(panelId).toBe('split-123-panel-0')
  })

  it('should generate unique panel IDs for different indices', () => {
    const splitViewId = 'split-123'
    const id1 = generatePanelId(splitViewId, 0)
    const id2 = generatePanelId(splitViewId, 1)

    expect(id1).not.toBe(id2)
    expect(id1).toContain(splitViewId)
    expect(id2).toContain(splitViewId)
  })
})
