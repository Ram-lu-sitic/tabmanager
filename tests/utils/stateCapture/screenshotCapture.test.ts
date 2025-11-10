/**
 * Tests for screenshotCapture utility
 */

import { beforeEach, describe, expect, it } from 'vitest'
import {
  captureScreenshot,
  generateFallbackThumbnail,
} from '@/utils/stateCapture/screenshotCapture'

describe('screenshotCapture', () => {
  let mockIframe: HTMLIFrameElement

  beforeEach(() => {
    mockIframe = document.createElement('iframe')
    Object.defineProperty(mockIframe, 'getBoundingClientRect', {
      value: () => ({
        width: 800,
        height: 600,
        top: 0,
        left: 0,
        right: 800,
        bottom: 600,
      }),
    })
  })

  describe('captureScreenshot', () => {
    it('should return null due to CORS restrictions', async () => {
      const result = await captureScreenshot(mockIframe)
      expect(result).toBeNull()
    })

    it('should return null when contentDocument is not accessible', async () => {
      Object.defineProperty(mockIframe, 'contentDocument', {
        value: null,
        writable: true,
      })

      const result = await captureScreenshot(mockIframe)
      expect(result).toBeNull()
    })

    it('should handle custom dimensions', async () => {
      const result = await captureScreenshot(mockIframe, {
        maxWidth: 400,
        maxHeight: 300,
        quality: 0.9,
      })

      // Still returns null in current implementation
      expect(result).toBeNull()
    })

    it('should handle errors gracefully', async () => {
      // Create iframe that throws on property access
      const errorIframe = document.createElement('iframe')
      Object.defineProperty(errorIframe, 'getBoundingClientRect', {
        get: () => {
          throw new Error('Test error')
        },
      })

      const result = await captureScreenshot(errorIframe)
      expect(result).toBeNull()
    })
  })

  describe('generateFallbackThumbnail', () => {
    it('should generate fallback thumbnail with title and URL', () => {
      const result = generateFallbackThumbnail('Example Tab', 'https://example.com')

      expect(result).toMatch(/^data:image\/png;base64,/)
      expect(result.length).toBeGreaterThan(100) // Should have actual image data
    })

    it('should handle long titles gracefully', () => {
      const longTitle = 'A'.repeat(100)
      const result = generateFallbackThumbnail(longTitle, 'https://example.com')

      expect(result).toMatch(/^data:image\/png;base64,/)
    })

    it('should handle long URLs gracefully', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(200)
      const result = generateFallbackThumbnail('Example', longUrl)

      expect(result).toMatch(/^data:image\/png;base64,/)
    })

    it('should respect custom dimensions', () => {
      const result = generateFallbackThumbnail('Example Tab', 'https://example.com', {
        maxWidth: 800,
        maxHeight: 600,
      })

      expect(result).toMatch(/^data:image\/png;base64,/)
    })

    it('should handle empty title and URL', () => {
      const result = generateFallbackThumbnail('', '')

      expect(result).toMatch(/^data:image\/png;base64,/)
    })

    it('should generate different thumbnails for different content', () => {
      const result1 = generateFallbackThumbnail('Tab 1', 'https://example1.com')
      const result2 = generateFallbackThumbnail('Tab 2', 'https://example2.com')

      // Thumbnails should be different (different colors based on URL hash)
      expect(result1).not.toBe(result2)
    })

    it('should handle special characters in title', () => {
      const result = generateFallbackThumbnail('Test <>&"\'', 'https://example.com')

      expect(result).toMatch(/^data:image\/png;base64,/)
    })

    it('should handle Unicode characters', () => {
      const result = generateFallbackThumbnail('测试标签 🚀', 'https://example.com')

      expect(result).toMatch(/^data:image\/png;base64,/)
    })
  })
})
