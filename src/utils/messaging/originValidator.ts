/**
 * Origin Validation Utilities
 * Validates message origins against whitelist with wildcard support
 */

import type { MessagingConfig } from '@/types/messages'

/**
 * Checks if an origin is allowed according to the whitelist
 */
export const isOriginAllowed = (origin: string, allowedOrigins: string[]): boolean => {
  // Allow all in development mode (use with caution)
  if (allowedOrigins.includes('*')) {
    return true
  }

  // Exact match
  if (allowedOrigins.includes(origin)) {
    return true
  }

  // Wildcard match (e.g., "*.example.com")
  return allowedOrigins.some((allowed) => {
    if (!allowed.includes('*')) return false

    const pattern = allowed
      .replace(/\./g, '\\.') // Escape dots
      .replace(/\*/g, '.*') // Replace * with .*
    const regex = new RegExp(`^${pattern}$`)

    return regex.test(origin)
  })
}

/**
 * Validates the origin of a MessageEvent
 */
export const validateMessageOrigin = (
  event: MessageEvent,
  config: MessagingConfig
): { valid: boolean; error?: string } => {
  const origin = event.origin

  if (!origin) {
    return { valid: false, error: 'No origin in message event' }
  }

  if (!isOriginAllowed(origin, config.allowedOrigins)) {
    return {
      valid: false,
      error: `Origin ${origin} not allowed. Allowed: ${config.allowedOrigins.join(', ')}`,
    }
  }

  return { valid: true }
}

/**
 * Extracts origin from a URL string
 */
export const extractOriginFromUrl = (url: string): string | null => {
  try {
    const urlObj = new URL(url)
    return urlObj.origin
  } catch {
    return null
  }
}
