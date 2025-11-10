/**
 * Virtualization Manager
 * Core logic for managing tab virtualization lifecycle
 */

import type { Tab } from '@/types/tab'
import { getVirtualizationCandidates } from './priorityCalculator'
import type { VirtualizationConfig, VirtualizationDecision, VirtualizationReason } from './types'

/**
 * Default virtualization configuration
 */
export const DEFAULT_VIRTUALIZATION_CONFIG: Required<VirtualizationConfig> = {
  enabled: false,
  inactivityTimeout: 600000, // 10 minutes
  maxActiveTabs: 10,
  excludePinned: true,
  captureScreenshot: true,
}

/**
 * Determine which tabs should be virtualized
 * Returns decisions for each tab
 *
 * @param tabs - All tabs
 * @param activeTabId - Currently active tab ID
 * @param config - Virtualization configuration
 * @param visibleTabIds - Tab IDs visible in split view
 * @param lockedTabIds - Tab IDs with session service lock
 * @param activityTimes - Optional map of tabId -> lastActiveTime (from Activity Store)
 * @returns Array of virtualization decisions
 */
export function determineVirtualization(
  tabs: Tab[],
  activeTabId: string | null,
  config: VirtualizationConfig = {},
  visibleTabIds: Set<string> = new Set(),
  lockedTabIds: Set<string> = new Set(),
  activityTimes?: Map<string, number>
): VirtualizationDecision[] {
  const cfg = { ...DEFAULT_VIRTUALIZATION_CONFIG, ...config }

  // If virtualization disabled, no tabs should be virtualized
  if (!cfg.enabled) {
    return tabs.map((tab) => ({
      tabId: tab.id,
      shouldVirtualize: false,
      reason: 'ACTIVE' as VirtualizationReason,
      priority: 0,
    }))
  }

  const now = Date.now()
  const decisions: VirtualizationDecision[] = []

  // Check each tab
  for (const tab of tabs) {
    let shouldVirtualize = false
    let reason: VirtualizationReason = 'RECENTLY_ACTIVE'
    const priority = 0

    // Locked tabs cannot be virtualized (highest priority)
    if (lockedTabIds.has(tab.id)) {
      reason = 'LOCKED'
      shouldVirtualize = false
    }
    // Active tab cannot be virtualized
    else if (tab.id === activeTabId) {
      reason = 'ACTIVE'
      shouldVirtualize = false
    }
    // Tabs in visible split cannot be virtualized
    else if (visibleTabIds.has(tab.id)) {
      reason = 'IN_VISIBLE_SPLIT'
      shouldVirtualize = false
    }
    // Pinned tabs (if excluded)
    else if (cfg.excludePinned && tab.pinned) {
      reason = 'PINNED'
      shouldVirtualize = false
    }
    // Check inactivity timeout
    else {
      // PERFORMANCE OPTIMIZATION: Read from Activity Store if provided, otherwise fall back to tab object
      // Activity Store is the source of truth for lastActiveTime
      const lastActiveTime = activityTimes?.get(tab.id) ?? tab.lastActiveTime
      const timeSinceActive = now - lastActiveTime

      if (timeSinceActive >= cfg.inactivityTimeout) {
        reason = 'INACTIVE_TIMEOUT'
        shouldVirtualize = true
      }
    }

    decisions.push({
      tabId: tab.id,
      shouldVirtualize,
      reason,
      priority,
    })
  }

  // If maxActiveTabs exceeded, virtualize least important tabs
  const activeTabs = tabs.filter((tab) => !tab.virtualized)
  if (activeTabs.length > cfg.maxActiveTabs) {
    const excessCount = activeTabs.length - cfg.maxActiveTabs

    console.log(
      `[VirtualizationManager] Active tabs (${activeTabs.length}) exceed max (${cfg.maxActiveTabs}). Need to virtualize ${excessCount} tabs.`
    )

    // Get candidates sorted by priority (highest first)
    const candidates = getVirtualizationCandidates(
      activeTabs,
      activeTabId,
      visibleTabIds,
      cfg.excludePinned,
      lockedTabIds
    )

    // Mark lowest priority tabs for virtualization (take last N = lowest priority)
    const toVirtualize = candidates.slice(-excessCount)

    console.log(
      '[VirtualizationManager] Tabs to virtualize due to max exceeded:',
      toVirtualize.map((c) => `${c.tab.title} (priority: ${c.priority})`)
    )

    for (const { tab, priority } of toVirtualize) {
      const decision = decisions.find((d) => d.tabId === tab.id)
      if (decision && !decision.shouldVirtualize) {
        decision.shouldVirtualize = true
        decision.reason = 'MAX_TABS_EXCEEDED'
        decision.priority = priority
      }
    }
  }

  return decisions
}

/**
 * Get tabs that should be virtualized immediately
 *
 * @param tabs - All tabs
 * @param activeTabId - Currently active tab ID
 * @param config - Virtualization configuration
 * @param visibleTabIds - Tab IDs visible in split view
 * @param lockedTabIds - Tab IDs with session service lock
 * @param activityTimes - Optional map of tabId -> lastActiveTime (from Activity Store)
 * @returns Array of tab IDs to virtualize
 */
export function getTabsToVirtualize(
  tabs: Tab[],
  activeTabId: string | null,
  config: VirtualizationConfig = {},
  visibleTabIds: Set<string> = new Set(),
  lockedTabIds: Set<string> = new Set(),
  activityTimes?: Map<string, number>
): string[] {
  const decisions = determineVirtualization(
    tabs,
    activeTabId,
    config,
    visibleTabIds,
    lockedTabIds,
    activityTimes
  )

  return decisions.filter((d) => d.shouldVirtualize).map((d) => d.tabId)
}

/**
 * Check if a specific tab should be virtualized
 *
 * @param tab - The tab to check
 * @param activeTabId - Currently active tab ID
 * @param config - Virtualization configuration
 * @param visibleTabIds - Tab IDs visible in split view
 * @param lockedTabIds - Tab IDs with session service lock
 * @param activityTimes - Optional map of tabId -> lastActiveTime (from Activity Store)
 * @returns Virtualization decision for the tab
 */
export function shouldVirtualizeTab(
  tab: Tab,
  activeTabId: string | null,
  config: VirtualizationConfig = {},
  visibleTabIds: Set<string> = new Set(),
  lockedTabIds: Set<string> = new Set(),
  activityTimes?: Map<string, number>
): VirtualizationDecision {
  const decisions = determineVirtualization(
    [tab],
    activeTabId,
    config,
    visibleTabIds,
    lockedTabIds,
    activityTimes
  )

  return (
    decisions[0] ?? {
      tabId: tab.id,
      shouldVirtualize: false,
      reason: 'RECENTLY_ACTIVE',
      priority: 0,
    }
  )
}
