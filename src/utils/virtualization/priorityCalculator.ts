/**
 * Priority Calculator
 * Calculates virtualization priority for tabs
 * Higher priority = less likely to be virtualized
 */

import type { Tab } from '@/types/tab'
import type { PriorityFactors, TabWithPriority } from './types'

/**
 * Priority weights for different factors
 */
const PRIORITY_WEIGHTS = {
  PINNED: 1000, // Pinned tabs get highest priority
  ACTIVE: 900, // Currently active tab
  IN_VISIBLE_SPLIT: 800, // Visible in split view
  HAS_LOCK: 700, // Session service lock
  RECENT_ACTIVITY: 500, // Recently used
  USER_INTERACTIONS: 300, // Frequently used
} as const

/**
 * Time thresholds for priority calculation
 */
const TIME_THRESHOLDS = {
  VERY_RECENT: 60 * 1000, // 1 minute
  RECENT: 5 * 60 * 1000, // 5 minutes
  MODERATE: 30 * 60 * 1000, // 30 minutes
} as const

/**
 * Calculate virtualization priority for a single tab
 * Higher score = less likely to be virtualized
 *
 * @param tab - The tab to calculate priority for
 * @param factors - Additional priority factors
 * @returns Priority score (0-∞)
 */
export function calculateTabPriority(tab: Tab, factors: Partial<PriorityFactors> = {}): number {
  let priority = 0

  // Base priority from tab properties
  if (tab.pinned) {
    priority += PRIORITY_WEIGHTS.PINNED
  }

  // Add priority from external factors
  if (factors.isActive) {
    priority += PRIORITY_WEIGHTS.ACTIVE
  }

  if (factors.isInVisibleSplit) {
    priority += PRIORITY_WEIGHTS.IN_VISIBLE_SPLIT
  }

  if (factors.hasLock) {
    priority += PRIORITY_WEIGHTS.HAS_LOCK
  }

  // Time-based priority (more recent = higher priority)
  // Use continuous decay instead of discrete thresholds
  const timeSinceActive = factors.timeSinceActive ?? Date.now() - tab.lastActiveTime

  if (timeSinceActive < TIME_THRESHOLDS.VERY_RECENT) {
    // Very recent: full priority
    priority += PRIORITY_WEIGHTS.RECENT_ACTIVITY
  } else if (timeSinceActive < TIME_THRESHOLDS.RECENT) {
    // Recent: 70% priority
    priority += PRIORITY_WEIGHTS.RECENT_ACTIVITY * 0.7
  } else if (timeSinceActive < TIME_THRESHOLDS.MODERATE) {
    // Moderate: 30% priority
    priority += PRIORITY_WEIGHTS.RECENT_ACTIVITY * 0.3
  } else {
    // Old tabs: Decreasing priority based on age
    // Use logarithmic decay to ensure older tabs still get ordered
    const ageInHours = timeSinceActive / (60 * 60 * 1000)
    const decayScore = Math.max(0, 100 - Math.log10(ageInHours + 1) * 20)
    priority += decayScore
  }

  // User interaction frequency (if available)
  if (factors.userInteractions !== undefined && factors.userInteractions > 0) {
    // Logarithmic scaling to prevent extreme values
    const interactionScore =
      Math.log10(factors.userInteractions + 1) * PRIORITY_WEIGHTS.USER_INTERACTIONS
    priority += interactionScore
  }

  return priority
}

/**
 * Calculate priorities for multiple tabs
 * Returns tabs sorted by priority (highest first)
 *
 * @param tabs - Array of tabs to prioritize
 * @param factorsMap - Map of tabId to priority factors
 * @returns Array of tabs with priorities, sorted by priority descending
 */
export function calculateTabPriorities(
  tabs: Tab[],
  factorsMap: Map<string, Partial<PriorityFactors>> = new Map()
): TabWithPriority[] {
  const tabsWithPriority = tabs.map((tab) => {
    const factors = factorsMap.get(tab.id) ?? {}
    const priority = calculateTabPriority(tab, factors)

    return {
      tab,
      priority,
    }
  })

  // Sort by priority descending (highest priority first)
  return tabsWithPriority.sort((a, b) => b.priority - a.priority)
}

/**
 * Get tabs that should be considered for virtualization
 * Excludes tabs with immunity (active, pinned, locked, in visible split)
 *
 * @param tabs - All tabs
 * @param activeTabId - Currently active tab ID
 * @param visibleTabIds - Tab IDs visible in split view
 * @param excludePinned - Whether to exclude pinned tabs
 * @param lockedTabIds - Tab IDs with session service lock
 * @returns Array of tabs eligible for virtualization, sorted by priority
 */
export function getVirtualizationCandidates(
  tabs: Tab[],
  activeTabId: string | null,
  visibleTabIds: Set<string> = new Set(),
  excludePinned = true,
  lockedTabIds: Set<string> = new Set()
): TabWithPriority[] {
  const now = Date.now()

  // Filter out immune tabs
  const candidates = tabs.filter((tab) => {
    // Active tab is immune
    if (tab.id === activeTabId) return false

    // Tabs in visible split are immune
    if (visibleTabIds.has(tab.id)) return false

    // Pinned tabs are immune (if configured)
    if (excludePinned && tab.pinned) return false

    // Locked tabs are immune
    if (lockedTabIds.has(tab.id)) return false

    return true
  })

  // Calculate priorities for candidates
  const factorsMap = new Map<string, Partial<PriorityFactors>>()
  candidates.forEach((tab) => {
    factorsMap.set(tab.id, {
      isPinned: tab.pinned,
      isActive: false,
      isInVisibleSplit: false,
      hasLock: false,
      timeSinceActive: now - tab.lastActiveTime,
    })
  })

  return calculateTabPriorities(candidates, factorsMap)
}
