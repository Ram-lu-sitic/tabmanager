/**
 * useTabVirtualization Types
 * Type definitions for tab virtualization hook
 */

import type { VirtualizationConfig, VirtualizationDecision } from '@/utils/virtualization'

/**
 * Return type for useTabVirtualization hook
 */
export interface UseTabVirtualizationReturn {
  // State
  virtualizationEnabled: boolean
  decisions: VirtualizationDecision[]

  // Methods
  checkVirtualization: () => void
  virtualizeTab: (tabId: string) => Promise<void>
  devirtualizeTab: (tabId: string) => Promise<void>
  virtualizeMultiple: (tabIds: string[]) => Promise<void>

  // Config
  updateConfig: (config: Partial<VirtualizationConfig>) => void
}

/**
 * Options for useTabVirtualization hook
 */
export interface UseTabVirtualizationOptions {
  /**
   * Automatic check interval (milliseconds)
   * @deprecated No longer used. Virtualization is now event-driven using setTimeout cascade.
   * This option is kept for backward compatibility but has no effect.
   * Default: 60000 (1 minute) - IGNORED
   */
  checkInterval?: number

  /**
   * Enable automatic virtualization checks (event-driven)
   * When enabled, tabs are automatically scheduled for virtualization at exact timeout moments
   * Default: true
   */
  autoCheck?: boolean

  // Visible tab IDs (from split view)
  visibleTabIds?: Set<string>

  // Locked tab IDs (from session service)
  lockedTabIds?: Set<string>

  // Callbacks
  onBeforeVirtualize?: (tabId: string) => void
  onAfterVirtualize?: (tabId: string) => void
  onBeforeDevirtualize?: (tabId: string) => void
  onAfterDevirtualize?: (tabId: string) => void
  onVirtualizationError?: (tabId: string, error: Error) => void
}
