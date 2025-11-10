/**
 * IFrame Utilities Tests
 */

import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SANDBOX_ATTRIBUTES,
  STRICT_SANDBOX_ATTRIBUTES,
  canLoadUrl,
  getDomainFromUrl,
  getSandboxAttributes,
  isValidIFrameUrl,
} from '../../../src/components/IFrameWrapper/iframeUtils'

describe('iframeUtils', () => {
  describe('getSandboxAttributes', () => {
    it('should return default attributes when no custom sandbox provided', () => {
      const result = getSandboxAttributes()
      expect(result).toBe(DEFAULT_SANDBOX_ATTRIBUTES)
    })

    it('should return custom sandbox when provided', () => {
      const custom = 'allow-scripts allow-forms'
      const result = getSandboxAttributes(custom)
      expect(result).toBe(custom)
    })

    it('should return strict attributes when allowSameOrigin is false', () => {
      const result = getSandboxAttributes(undefined, false)
      expect(result).toBe(STRICT_SANDBOX_ATTRIBUTES)
    })

    it('should prioritize custom sandbox over allowSameOrigin', () => {
      const custom = 'allow-scripts'
      const result = getSandboxAttributes(custom, false)
      expect(result).toBe(custom)
    })
  })

  describe('isValidIFrameUrl', () => {
    it('should accept valid HTTP URLs', () => {
      expect(isValidIFrameUrl('http://example.com')).toBe(true)
    })

    it('should accept valid HTTPS URLs', () => {
      expect(isValidIFrameUrl('https://example.com')).toBe(true)
    })

    it('should reject invalid protocols', () => {
      expect(isValidIFrameUrl('ftp://example.com')).toBe(false)
      expect(isValidIFrameUrl('file:///etc/passwd')).toBe(false)
      expect(isValidIFrameUrl('javascript:alert(1)')).toBe(false)
    })

    it('should reject malformed URLs', () => {
      expect(isValidIFrameUrl('not-a-url')).toBe(false)
      expect(isValidIFrameUrl('')).toBe(false)
      expect(isValidIFrameUrl('://invalid')).toBe(false)
    })

    it('should accept URLs with paths and query params', () => {
      expect(isValidIFrameUrl('https://example.com/path?query=value')).toBe(true)
    })
  })

  describe('getDomainFromUrl', () => {
    it('should extract domain from valid URL', () => {
      expect(getDomainFromUrl('https://example.com')).toBe('example.com')
      expect(getDomainFromUrl('http://subdomain.example.com/path')).toBe('subdomain.example.com')
    })

    it('should return original URL if invalid', () => {
      const invalid = 'not-a-url'
      expect(getDomainFromUrl(invalid)).toBe(invalid)
    })

    it('should handle URLs with ports', () => {
      expect(getDomainFromUrl('http://localhost:3000')).toBe('localhost')
      expect(getDomainFromUrl('https://example.com:8080/path')).toBe('example.com')
    })
  })

  describe('canLoadUrl', () => {
    it('should return valid for correct URLs', () => {
      const result = canLoadUrl('https://example.com')
      expect(result.valid).toBe(true)
      expect(result.reason).toBeUndefined()
    })

    it('should reject empty URLs', () => {
      const result = canLoadUrl('')
      expect(result.valid).toBe(false)
      expect(result.reason).toBe('URL is empty')
    })

    it('should reject whitespace-only URLs', () => {
      const result = canLoadUrl('   ')
      expect(result.valid).toBe(false)
      expect(result.reason).toBe('URL is empty')
    })

    it('should reject invalid URL formats', () => {
      const result = canLoadUrl('not-a-url')
      expect(result.valid).toBe(false)
      expect(result.reason).toBe('Invalid URL format or protocol')
    })

    it('should reject invalid protocols', () => {
      const result = canLoadUrl('ftp://example.com')
      expect(result.valid).toBe(false)
      expect(result.reason).toBe('Invalid URL format or protocol')
    })

    it('should accept valid HTTP and HTTPS URLs', () => {
      expect(canLoadUrl('http://example.com').valid).toBe(true)
      expect(canLoadUrl('https://example.com').valid).toBe(true)
    })
  })

  describe('Constants', () => {
    it('should export DEFAULT_SANDBOX_ATTRIBUTES', () => {
      expect(DEFAULT_SANDBOX_ATTRIBUTES).toBeDefined()
      expect(DEFAULT_SANDBOX_ATTRIBUTES).toContain('allow-scripts')
      expect(DEFAULT_SANDBOX_ATTRIBUTES).toContain('allow-same-origin')
    })

    it('should export STRICT_SANDBOX_ATTRIBUTES', () => {
      expect(STRICT_SANDBOX_ATTRIBUTES).toBeDefined()
      expect(STRICT_SANDBOX_ATTRIBUTES).toContain('allow-scripts')
      expect(STRICT_SANDBOX_ATTRIBUTES).not.toContain('allow-same-origin')
    })
  })
})
