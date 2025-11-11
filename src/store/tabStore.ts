/**
 * Tab Store (Zustand)
 * Main store combining all slices with DevTools middleware
 * Uses Result Pattern for type-safe error handling
 *
 * Architecture:
 * - Operations Slice: CRUD operations for tabs
 * - State Operations Slice: Pin/sleep state management
 * - Utilities Slice: Helper methods and selectors
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { createOperationsSlice } from './tabOperations'
import { createStateOperationsSlice } from './tabStateOperations'
import { createUtilitiesSlice } from './tabUtilities'
import { createVirtualizationSlice } from './tabVirtualizationOperations'
import { createSplitViewSlice } from './splitViewSlice'
import type { TabStore } from './types'

/**
 * Main Zustand store for tab management
 * Combines all slices and adds DevTools support
 *
 * Usage:
 * ```typescript
 * import { useTabStore } from '@/store'
 *
 * function Component() {
 *   // Select only what you need (automatic re-render optimization)
 *   const tabs = useTabStore((state) => state.tabs)
 *   const openTab = useTabStore((state) => state.openTab)
 *
 *   const handleOpen = () => {
 *     const result = openTab('https://example.com', 'Example')
 *     if (!result.success) {
 *       console.error(result.error)
 *     }
 *   }
 * }
 * ```
 */
export const useTabStore = create<TabStore>()(
  devtools(
    (...args) => ({
      // ============================================
      // Initial State
      // ============================================
      tabs: [], // Includes both normal and splitview tabs
      tabCache: new Map(), // Cache for tabs inside splitviews
      activeTabId: null,
      config: {
        maxTabs: 20,
        defaultAllowSleep: true,
      },
      lastError: null,

      // ============================================
      // Combine all slices
      // ============================================
      ...createOperationsSlice(...args),
      ...createStateOperationsSlice(...args),
      ...createVirtualizationSlice(...args),
      ...createSplitViewSlice(...args),
      ...createUtilitiesSlice(...args),
    }),
    { name: 'TabStore' } // DevTools name
  )
)
