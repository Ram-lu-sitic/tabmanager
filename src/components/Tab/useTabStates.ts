/**
 * Tab States Hook - Pure & Declarative
 * Computes derived states from tab data
 */

import { useMemo } from 'react'
import type { Tab } from '../../types'
import type { TabState, TabStatesReturn } from './types'

/**
 * Pure function: Determine primary tab state
 * Priority: loading > error > virtualized > sleeping > active > idle
 */
const computePrimaryState = (
  isLoading: boolean,
  hasError: boolean,
  isVirtualized: boolean,
  isSleeping: boolean,
  isActive: boolean
): TabState => {
  if (isLoading) return 'loading'
  if (hasError) return 'error'
  if (isVirtualized) return 'virtualized'
  if (isSleeping) return 'sleeping'
  if (isActive) return 'active'
  return 'idle'
}

/**
 * Pure function: Extract boolean states from tab
 */
const extractTabStates = (tab: Tab, isActive: boolean) => ({
  isLoading: tab.loading,
  hasError: tab.error,
  isSleeping: tab.sleeping,
  isVirtualized: tab.virtualized,
  isPinned: tab.pinned,
  isActive,
})

/**
 * Hook: Get all tab states and primary state
 */
export function useTabStates(tab: Tab, isActive: boolean): TabStatesReturn {
  const states = useMemo(() => extractTabStates(tab, isActive), [tab, isActive])

  const primaryState = useMemo(
    () =>
      computePrimaryState(
        states.isLoading,
        states.hasError,
        states.isVirtualized,
        states.isSleeping,
        states.isActive
      ),
    [states]
  )

  return {
    state: primaryState,
    isPinned: states.isPinned,
    isActive: states.isActive,
    isLoading: states.isLoading,
    hasError: states.hasError,
    isSleeping: states.isSleeping,
    isVirtualized: states.isVirtualized,
  }
}
