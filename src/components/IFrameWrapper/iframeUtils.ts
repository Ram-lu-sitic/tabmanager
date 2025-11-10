/**
 * IFrame Utilities
 * Pure functions for iframe configuration and validation
 */

/**
 * Default sandbox attributes for iframes
 * Provides security while allowing most functionality
 */
export const DEFAULT_SANDBOX_ATTRIBUTES =
  'allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-downloads'

/**
 * Strict sandbox attributes (more restrictive)
 */
export const STRICT_SANDBOX_ATTRIBUTES = 'allow-scripts allow-forms'

/**
 * Generates sandbox attribute string based on tab config
 */
export function getSandboxAttributes(customSandbox?: string, allowSameOrigin = true): string {
  if (customSandbox) {
    return customSandbox
  }

  return allowSameOrigin ? DEFAULT_SANDBOX_ATTRIBUTES : STRICT_SANDBOX_ATTRIBUTES
}

/**
 * Validates if a URL is safe to load in iframe
 * Returns true if valid, false otherwise
 */
export function isValidIFrameUrl(url: string): boolean {
  try {
    const parsed = new URL(url)

    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return false
    }

    // Block localhost in production (optional check)
    // Uncomment if needed:
    // if (import.meta.env.PROD && parsed.hostname === 'localhost') {
    //   return false
    // }

    return true
  } catch {
    return false
  }
}

/**
 * Extracts domain from URL for display purposes
 */
export function getDomainFromUrl(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.hostname
  } catch {
    return url
  }
}

/**
 * Checks if URL is accessible (performs basic validation)
 * Note: This only validates format, not actual reachability
 */
export function canLoadUrl(url: string): { valid: boolean; reason?: string } {
  if (!url || url.trim() === '') {
    return { valid: false, reason: 'URL is empty' }
  }

  if (!isValidIFrameUrl(url)) {
    return { valid: false, reason: 'Invalid URL format or protocol' }
  }

  return { valid: true }
}
