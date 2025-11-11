/**
 * Tab Component - Wrapper for Normal and SplitView Tabs
 * Conditionally renders NormalTab or SplitViewTab based on tab type
 */

import { type FC, memo } from 'react'
import { NormalTab } from './NormalTab'
import { SplitViewTab } from './SplitViewTab'
import type { TabProps } from './types'
import { useTabStore } from '@/store'

/**
 * Custom comparison for Tab wrapper memoization
 */
const areTabPropsEqual = (prevProps: TabProps, nextProps: TabProps): boolean => {
  if (prevProps === nextProps) return true

  if (
    prevProps.isActive !== nextProps.isActive ||
    prevProps.className !== nextProps.className ||
    prevProps.draggable !== nextProps.draggable
  ) {
    return false
  }

  if (
    prevProps.onClick !== nextProps.onClick ||
    prevProps.onClose !== nextProps.onClose ||
    prevProps.onPin !== nextProps.onPin ||
    prevProps.onUnpin !== nextProps.onUnpin
  ) {
    return false
  }

  const prevTab = prevProps.tab
  const nextTab = nextProps.tab

  if (
    prevTab.id !== nextTab.id ||
    prevTab.type !== nextTab.type ||
    prevTab.title !== nextTab.title ||
    prevTab.pinned !== nextTab.pinned ||
    prevTab.loading !== nextTab.loading ||
    prevTab.error !== nextTab.error
  ) {
    return false
  }

  return true
}

export const Tab: FC<TabProps> = memo(
  ({ tab, isActive, onClick, onClose, onPin, onUnpin, className = '', draggable = false }) => {
    const detachTabFromSplit = useTabStore((state) => state.detachTabFromSplit)

    // Render SplitViewTab for splitview tabs
    if (tab.type === 'splitview') {
      return (
        <SplitViewTab
          tab={tab}
          isActive={isActive}
          onClick={onClick}
          onClose={onClose}
          onPin={onPin}
          onUnpin={onUnpin}
          onDetachPanel={detachTabFromSplit}
          className={className}
          draggable={draggable}
        />
      )
    }

    // Render NormalTab for normal tabs
    return (
      <NormalTab
        tab={tab}
        isActive={isActive}
        onClick={onClick}
        onClose={onClose}
        onPin={onPin}
        onUnpin={onUnpin}
        className={className}
        draggable={draggable}
      />
    )
  },
  areTabPropsEqual
)

Tab.displayName = 'Tab'
