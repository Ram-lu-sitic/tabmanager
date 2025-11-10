/**
 * useTabVirtualization Hook
 * Manages tab virtualization lifecycle and automatic checks
 */

import { useActivityStore, useTabStore } from '@/store'
import type { CapturedTabState } from '@/utils/stateCapture'
import { captureTabState } from '@/utils/stateCapture'
import type { VirtualizationConfig } from '@/utils/virtualization'
import { DEFAULT_VIRTUALIZATION_CONFIG, determineVirtualization } from '@/utils/virtualization'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { UseTabVirtualizationOptions, UseTabVirtualizationReturn } from './types'

/**
 * Default options for useTabVirtualization
 */
const DEFAULT_OPTIONS: Required<UseTabVirtualizationOptions> = {
  checkInterval: 60000, // 1 minute
  autoCheck: true,
  visibleTabIds: new Set(),
  lockedTabIds: new Set(),
  onBeforeVirtualize: () => {},
  onAfterVirtualize: () => {},
  onBeforeDevirtualize: () => {},
  onAfterDevirtualize: () => {},
  onVirtualizationError: () => {},
}

/**
 * Hook for managing tab virtualization
 * Handles automatic checks, virtualization/devirtualization, and state capture/restore
 *
 * @param options - Virtualization options
 * @returns Virtualization API
 *
 * @example
 * ```typescript
 * const {
 *   virtualizationEnabled,
 *   checkVirtualization,
 *   virtualizeTab
 * } = useTabVirtualization({
 *   autoCheck: true,
 *   visibleTabIds: new Set(['tab-1', 'tab-2'])
 * })
 * ```
 */
export function useTabVirtualization(
  options: UseTabVirtualizationOptions = {}
): UseTabVirtualizationReturn {
  const opts = { ...DEFAULT_OPTIONS, ...options }

  // Store state - using selective subscriptions for performance
  const tabs = useTabStore((state) => state.tabs)
  const activeTabId = useTabStore((state) => state.activeTabId)
  const config = useTabStore((state) => state.config)
  const updateTab = useTabStore((state) => state.updateTab)

  // Activity Store - separate store for lastActiveTime tracking (performance optimization)
  const getActivity = useActivityStore((state) => state.getActivity)
  const activityTimes = useActivityStore((state) => state.activities)

  // Local state for virtualization config
  const [virtConfig, setVirtConfig] = useState<VirtualizationConfig>(
    config.virtualization ?? DEFAULT_VIRTUALIZATION_CONFIG
  )

  // Ref to store iframe references (managed externally)
  const iframeRefsRef = useRef<Map<string, HTMLIFrameElement>>(new Map())

  // Track scheduled virtualization timeouts per tab (EVENT-DRIVEN)
  const scheduledTimeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map())

  // Ref to break circular dependency between scheduleTabVirtualization and updateVirtualizationSchedule
  const updateVirtualizationScheduleRef = useRef<(() => void) | null>(null)

  // Calculate virtualization decisions
  // Pass Activity Store map for accurate lastActiveTime tracking (performance optimization)
  const decisions = useMemo(
    () =>
      determineVirtualization(
        tabs,
        activeTabId,
        virtConfig,
        opts.visibleTabIds,
        opts.lockedTabIds,
        activityTimes
      ),
    [tabs, activeTabId, virtConfig, opts.visibleTabIds, opts.lockedTabIds, activityTimes]
  )

  /**
   * Virtualize a single tab
   * Captures state, updates tab, removes iframe from DOM
   */
  const virtualizeTab = useCallback(
    async (tabId: string): Promise<void> => {
      try {
        const tab = tabs.find((t) => t.id === tabId)
        if (!tab || tab.virtualized) return

        opts.onBeforeVirtualize?.(tabId)

        // Capture tab state before virtualization
        const iframeRef = iframeRefsRef.current.get(tabId) ?? null
        const capturedState: CapturedTabState = await captureTabState(tab, iframeRef, {
          captureScreenshot: virtConfig.captureScreenshot,
        })

        // Update tab with virtualized state
        updateTab(tabId, {
          virtualized: true,
          savedState: capturedState,
        })

        // Remove iframe ref (actual DOM cleanup handled by component)
        iframeRefsRef.current.delete(tabId)

        opts.onAfterVirtualize?.(tabId)
      } catch (error) {
        console.error(`[TabManager] Failed to virtualize tab ${tabId}:`, error)
        opts.onVirtualizationError?.(tabId, error as Error)
      }
    },
    [tabs, virtConfig, updateTab, opts]
  )

  /**
   * Devirtualize (restore) a single tab
   * Recreates iframe, restores state
   */
  const devirtualizeTab = useCallback(
    async (tabId: string): Promise<void> => {
      try {
        const tab = tabs.find((t) => t.id === tabId)
        if (!tab || !tab.virtualized || !tab.savedState) return

        opts.onBeforeDevirtualize?.(tabId)

        // Update tab to non-virtualized state
        // IFrameWrapper component will recreate iframe on render
        updateTab(tabId, {
          virtualized: false,
          loading: true,
        })

        // State restoration will happen in IFrameWrapper after iframe loads
        // We keep savedState for now so IFrameWrapper can access it

        opts.onAfterDevirtualize?.(tabId)
      } catch (error) {
        console.error(`[TabManager] Failed to devirtualize tab ${tabId}:`, error)
        opts.onVirtualizationError?.(tabId, error as Error)
      }
    },
    [tabs, updateTab, opts]
  )

  /**
   * Virtualize multiple tabs at once
   */
  const virtualizeMultiple = useCallback(
    async (tabIds: string[]): Promise<void> => {
      await Promise.all(tabIds.map((id) => virtualizeTab(id)))
    },
    [virtualizeTab]
  )

  /**
   * Schedule virtualization for a specific tab at exact timeout moment (EVENT-DRIVEN)
   * Uses Activity Store for lastActiveTime to avoid unnecessary re-renders
   */
  const scheduleTabVirtualization = useCallback(
    (tabId: string, tab: (typeof tabs)[number]) => {
      if (!virtConfig.enabled) return

      // Clear any existing timeout for this tab
      const existingTimeout = scheduledTimeoutsRef.current.get(tabId)
      if (existingTimeout) {
        clearTimeout(existingTimeout)
      }

      // Calculate time until tab should virtualize
      // Read from Activity Store instead of tab object
      const now = Date.now()
      const lastActiveTime = getActivity(tabId) || now
      const timeSinceActive = now - lastActiveTime
      const timeUntilVirtualization = (virtConfig.inactivityTimeout ?? 600000) - timeSinceActive

      // If already past timeout, virtualize immediately
      if (timeUntilVirtualization <= 0) {
        virtualizeTab(tabId)
        return
      }

      // Schedule virtualization at exact moment
      const timeout = setTimeout(() => {
        virtualizeTab(tabId)
        scheduledTimeoutsRef.current.delete(tabId)

        // Re-evaluate schedule after virtualizing to update other tabs and force re-render
        // Direct call ensures React's render cycle picks up the change immediately
        updateVirtualizationScheduleRef.current?.()
      }, timeUntilVirtualization)

      scheduledTimeoutsRef.current.set(tabId, timeout)

      console.log(
        `[useTabVirtualization] Scheduled "${tab.title}" to virtualize in ${Math.round(timeUntilVirtualization / 1000)}s`
      )
    },
    [virtConfig, virtualizeTab, getActivity]
  )

  /**
   * Cancel scheduled virtualization for a tab (e.g., when it becomes active)
   */
  const cancelTabVirtualization = useCallback((tabId: string) => {
    const timeout = scheduledTimeoutsRef.current.get(tabId)
    if (timeout) {
      clearTimeout(timeout)
      scheduledTimeoutsRef.current.delete(tabId)
      console.log(`[useTabVirtualization] Cancelled scheduled virtualization for tab ${tabId}`)
    }
  }, [])

  /**
   * Enforce maxActiveTabs limit - virtualize least recently used tabs immediately
   * Uses LRU (Least Recently Used) algorithm: virtualizes tabs with oldest lastActiveTime
   * Reads activity from Activity Store for performance optimization
   */
  const enforceMaxActiveTabs = useCallback(() => {
    if (!virtConfig.enabled) return

    const activeTabs = tabs.filter((t) => !t.virtualized)
    const maxActiveTabs = virtConfig.maxActiveTabs ?? 10

    if (activeTabs.length > maxActiveTabs) {
      const excessCount = activeTabs.length - maxActiveTabs

      // Filter tabs that have immunity (cannot be virtualized)
      const virtualizable = activeTabs.filter((tab) => {
        // Active tab is never virtualized
        if (tab.id === activeTabId) return false

        // Tabs visible in split view
        if (opts.visibleTabIds?.has(tab.id)) return false

        // Tabs locked by session service
        if (opts.lockedTabIds?.has(tab.id)) return false

        // Pinned tabs (if excludePinned enabled)
        if (virtConfig.excludePinned && tab.pinned) return false

        return true
      })

      // Sort by lastActiveTime ASCENDING (oldest first = most inactive)
      // Read from Activity Store instead of tab object
      const sortedByInactivity = virtualizable.sort((a, b) => {
        const aActivity = getActivity(a.id) || 0
        const bActivity = getActivity(b.id) || 0
        return aActivity - bActivity
      })

      // Take the N tabs with MOST inactivity (first elements = oldest)
      const toVirtualize = sortedByInactivity.slice(0, excessCount)

      console.log(
        `[useTabVirtualization] Enforcing maxActiveTabs: virtualizing ${toVirtualize.length} least recently used tabs`,
        toVirtualize.map((t) => ({
          title: t.title,
          inactiveFor: Math.round((Date.now() - (getActivity(t.id) || Date.now())) / 1000) + 's',
        }))
      )

      // Virtualize immediately (don't wait for timeout)
      toVirtualize.forEach((tab) => virtualizeTab(tab.id))
    }
  }, [tabs, virtConfig, activeTabId, opts, virtualizeTab, getActivity])

  /**
   * Re-evaluate all tabs and schedule/cancel as needed (called when tabs/activeTab changes)
   */
  const updateVirtualizationSchedule = useCallback(() => {
    if (!virtConfig.enabled) {
      // Clear all timeouts if disabled
      for (const timeout of scheduledTimeoutsRef.current.values()) {
        clearTimeout(timeout)
      }
      scheduledTimeoutsRef.current.clear()
      return
    }

    // Re-evaluate all tabs
    for (const decision of decisions) {
      const tab = tabs.find((t) => t.id === decision.tabId)
      if (!tab) continue

      // Skip if tab is already virtualized
      if (tab.virtualized) {
        cancelTabVirtualization(decision.tabId)
        continue
      }

      // If tab should NOT be virtualized (active, locked, visible, etc.)
      if (!decision.shouldVirtualize) {
        cancelTabVirtualization(decision.tabId)
        continue
      }

      // Tab should be virtualized - schedule it
      scheduleTabVirtualization(decision.tabId, tab)
    }

    // Enforce max tabs limit immediately
    enforceMaxActiveTabs()
  }, [
    tabs,
    virtConfig,
    decisions,
    scheduleTabVirtualization,
    cancelTabVirtualization,
    enforceMaxActiveTabs,
  ])

  // Store ref to updateVirtualizationSchedule to break circular dependency
  useEffect(() => {
    updateVirtualizationScheduleRef.current = updateVirtualizationSchedule
  }, [updateVirtualizationSchedule])

  /**
   * Manual check/trigger for virtualization (backward compatibility)
   * @deprecated Use event-driven approach automatically, this is only for manual triggers
   */
  const checkVirtualization = useCallback(() => {
    updateVirtualizationSchedule()
  }, [updateVirtualizationSchedule])

  /**
   * Update virtualization config
   */
  const updateConfig = useCallback((newConfig: Partial<VirtualizationConfig>) => {
    setVirtConfig((prev) => ({ ...prev, ...newConfig }))
  }, [])

  /**
   * Effect: Update schedule when tabs or active tab changes (EVENT-DRIVEN)
   * CRITICAL: Must include tabs and activeTabId to detect lastActiveTime changes
   */
  useEffect(() => {
    if (!opts.autoCheck || !virtConfig.enabled) return

    updateVirtualizationSchedule()

    // Cleanup on unmount
    return () => {
      for (const timeout of scheduledTimeoutsRef.current.values()) {
        clearTimeout(timeout)
      }
      scheduledTimeoutsRef.current.clear()
    }
  }, [opts.autoCheck, virtConfig.enabled, tabs, activeTabId, updateVirtualizationSchedule])

  return {
    virtualizationEnabled: virtConfig.enabled ?? false,
    decisions,
    checkVirtualization,
    virtualizeTab,
    devirtualizeTab,
    virtualizeMultiple,
    updateConfig,
  }
}
