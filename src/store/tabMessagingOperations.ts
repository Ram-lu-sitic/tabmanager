/**
 * Tab Messaging Operations
 * Store operations for messaging-related functionality
 */

import type { StateCreator } from 'zustand'
import type { TabStore } from './types'

export interface MessagingSlice {
  // State
  lockedTabs: Set<string>

  // Actions
  lockTab: (tabId: string, reason: string) => void
  unlockTab: (tabId: string) => void
  isTabLocked: (tabId: string) => boolean
}

export const createMessagingSlice: StateCreator<
  TabStore & MessagingSlice,
  [],
  [],
  MessagingSlice
> = (set, get) => ({
  lockedTabs: new Set(),

  lockTab: (tabId: string, reason: string) => {
    const { tabs } = get()
    const tab = tabs.find((t) => t.id === tabId)

    if (!tab) {
      console.warn(`[TabMessaging] Cannot lock tab ${tabId}: not found`)
      return
    }

    set((state) => ({
      lockedTabs: new Set(state.lockedTabs).add(tabId),
    }))

    console.log(`[TabMessaging] Tab ${tabId} locked. Reason: ${reason}`)
  },

  unlockTab: (tabId: string) => {
    set((state) => {
      const newLocked = new Set(state.lockedTabs)
      newLocked.delete(tabId)

      return { lockedTabs: newLocked }
    })

    console.log(`[TabMessaging] Tab ${tabId} unlocked`)
  },

  isTabLocked: (tabId: string) => {
    return get().lockedTabs.has(tabId)
  },
})
