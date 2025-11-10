/**
 * Vitest Setup File
 * Global test configuration and mocks
 */

import { vi } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Note: cleanup is handled automatically by @testing-library/react
// No need for manual afterEach here

// Mock window.postMessage
global.postMessage = vi.fn()

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  disconnect() {}
  observe() {}
  takeRecords() {
    return []
  }
  unobserve() {}
} as any

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  disconnect() {}
  observe() {}
  unobserve() {}
} as any

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock HTMLCanvasElement.toDataURL for screenshot tests
// Track canvas operations to generate unique hashes
const canvasOperations = new WeakMap<HTMLCanvasElement, string[]>()

HTMLCanvasElement.prototype.toDataURL = vi.fn().mockImplementation(function (
  this: HTMLCanvasElement,
  type = 'image/png'
) {
  // Generate hash based on canvas operations
  const operations = canvasOperations.get(this) || []
  const seed = `${this.width}x${this.height}:${operations.join(',')}`
  const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  // Generate a realistic-length base64 string (minimal valid PNG is ~100+ chars)
  const baseHash = hash.toString(36).padStart(20, '0')
  const fakeBase64 = `iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ${baseHash}AAABJRU5ErkJggg==`
  return `data:${type};base64,${fakeBase64}`
})

// Mock CanvasRenderingContext2D methods used in thumbnail generation
const originalGetContext = HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(function (
  this: HTMLCanvasElement,
  contextType: string
) {
  if (contextType === '2d') {
    // Initialize operations tracker for this canvas
    if (!canvasOperations.has(this)) {
      canvasOperations.set(this, [])
    }
    const ops = canvasOperations.get(this)!

    return {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      fillRect: vi.fn((x: number, y: number, w: number, h: number) => {
        ops.push(`fillRect(${x},${y},${w},${h})`)
      }),
      fillText: vi.fn((text: string, x: number, y: number) => {
        ops.push(`fillText(${text},${x},${y})`)
      }),
      strokeRect: vi.fn((x: number, y: number, w: number, h: number) => {
        ops.push(`strokeRect(${x},${y},${w},${h})`)
      }),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
    }
  }
  return originalGetContext.call(this, contextType as any)
})

// Mock time utilities with controllable time for testing
// Create a mocked time store that can be controlled by tests
let mockedTime: number | null = null

// Expose setMockedTime globally for tests (using globalThis for Bun compatibility)
;(globalThis as any).setMockedTime = (time: number | null) => {
  mockedTime = time
}

vi.mock('@/utils/time', () => ({
  now: () => mockedTime ?? Date.now(),
}))
