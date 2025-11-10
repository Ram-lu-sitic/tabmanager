/**
 * Origin Validator Tests
 */

import { describe, it, expect } from 'vitest'
import {
  isOriginAllowed,
  validateMessageOrigin,
  extractOriginFromUrl,
} from '@/utils/messaging/originValidator'
import type { MessagingConfig } from '@/types/messages'

describe('originValidator', () => {
  describe('isOriginAllowed', () => {
    it('should allow all origins when wildcard is present', () => {
      const allowedOrigins = ['*']

      expect(isOriginAllowed('http://example.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://malicious.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('http://localhost:3000', allowedOrigins)).toBe(true)
    })

    it('should allow exact match', () => {
      const allowedOrigins = ['http://localhost:3000', 'https://app.example.com']

      expect(isOriginAllowed('http://localhost:3000', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://app.example.com', allowedOrigins)).toBe(true)
    })

    it('should reject non-matching origins', () => {
      const allowedOrigins = ['http://localhost:3000']

      expect(isOriginAllowed('http://localhost:3001', allowedOrigins)).toBe(false)
      expect(isOriginAllowed('https://localhost:3000', allowedOrigins)).toBe(false)
      expect(isOriginAllowed('http://malicious.com', allowedOrigins)).toBe(false)
    })

    it('should support wildcard subdomain matching', () => {
      const allowedOrigins = ['https://*.example.com']

      expect(isOriginAllowed('https://app.example.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://api.example.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://sub.domain.example.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://example.com', allowedOrigins)).toBe(false)
      expect(isOriginAllowed('https://other.com', allowedOrigins)).toBe(false)
    })

    it('should support multiple wildcards', () => {
      const allowedOrigins = ['https://*.example.com', 'http://*.localhost.com']

      expect(isOriginAllowed('https://app.example.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('http://test.localhost.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://malicious.com', allowedOrigins)).toBe(false)
    })

    it('should handle mixed exact and wildcard origins', () => {
      const allowedOrigins = ['http://localhost:3000', 'https://*.example.com']

      expect(isOriginAllowed('http://localhost:3000', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('https://app.example.com', allowedOrigins)).toBe(true)
      expect(isOriginAllowed('http://localhost:3001', allowedOrigins)).toBe(false)
    })
  })

  describe('validateMessageOrigin', () => {
    const mockConfig: MessagingConfig = {
      allowedOrigins: ['http://localhost:3000', 'https://app.example.com'],
      timeout: 5000,
      maxRetries: 3,
      enableQueue: true,
      enableAutoRestore: true,
      debug: false,
    }

    it('should validate allowed origin', () => {
      const event = new MessageEvent('message', {
        data: {},
        origin: 'http://localhost:3000',
      })

      const result = validateMessageOrigin(event, mockConfig)
      expect(result.valid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should reject disallowed origin', () => {
      const event = new MessageEvent('message', {
        data: {},
        origin: 'http://malicious.com',
      })

      const result = validateMessageOrigin(event, mockConfig)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('not allowed')
    })

    it('should reject event without origin', () => {
      const event = new MessageEvent('message', {
        data: {},
      })

      const result = validateMessageOrigin(event, mockConfig)
      expect(result.valid).toBe(false)
      expect(result.error).toBe('No origin in message event')
    })

    it('should work with wildcard config', () => {
      const wildcardConfig: MessagingConfig = {
        ...mockConfig,
        allowedOrigins: ['https://*.example.com'],
      }

      const event1 = new MessageEvent('message', {
        data: {},
        origin: 'https://app.example.com',
      })

      const event2 = new MessageEvent('message', {
        data: {},
        origin: 'https://api.example.com',
      })

      expect(validateMessageOrigin(event1, wildcardConfig).valid).toBe(true)
      expect(validateMessageOrigin(event2, wildcardConfig).valid).toBe(true)
    })
  })

  describe('extractOriginFromUrl', () => {
    it('should extract origin from valid URL', () => {
      expect(extractOriginFromUrl('http://localhost:3000/path')).toBe('http://localhost:3000')
      expect(extractOriginFromUrl('https://example.com/api/data')).toBe('https://example.com')
      expect(extractOriginFromUrl('https://sub.domain.com:8080/page')).toBe(
        'https://sub.domain.com:8080'
      )
    })

    it('should return null for invalid URL', () => {
      expect(extractOriginFromUrl('not-a-url')).toBeNull()
      expect(extractOriginFromUrl('')).toBeNull()
      // javascript: URLs return "null" as string, not null
      expect(extractOriginFromUrl('javascript:alert(1)')).toBe('null')
    })

    it('should handle URLs without path', () => {
      expect(extractOriginFromUrl('http://localhost:3000')).toBe('http://localhost:3000')
      expect(extractOriginFromUrl('https://example.com')).toBe('https://example.com')
    })

    it('should preserve protocol', () => {
      expect(extractOriginFromUrl('http://example.com')).toBe('http://example.com')
      expect(extractOriginFromUrl('https://example.com')).toBe('https://example.com')
    })
  })
})
