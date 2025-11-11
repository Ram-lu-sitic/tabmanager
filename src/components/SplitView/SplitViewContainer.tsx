/**
 * SplitViewContainer - Connects Store to SplitView UI
 * Wrapper component that fetches splitview data from store and renders SplitView
 * This component is responsible for:
 * - Getting splitview tab from store
 * - Getting panels from tab.splitConfig
 * - Rendering TabPanel for each panel (which gets tab from cache)
 */

import { type FC, memo } from 'react'
import { useTabStore } from '@/store'
import { SplitView } from './SplitView'
import { TabPanel } from '../TabPanel'
import type { SplitViewConfig } from './types'

interface SplitViewContainerProps {
  /** ID of the splitview tab */
  splitViewId: string
  /** Additional CSS class names */
  className?: string
}

/**
 * SplitViewContainer Component
 * Fetches splitview configuration from store and renders panels
 */
export const SplitViewContainer: FC<SplitViewContainerProps> = memo(({ splitViewId, className = '' }) => {
  // Get splitview tab from store
  const splitViewTab = useTabStore((state) => state.tabs.find((t) => t.id === splitViewId && t.type === 'splitview'))

  // Get store actions
  const updatePanelSizes = useTabStore((state) => state.updatePanelSizes)
  const closeSplitView = useTabStore((state) => state.closeSplitView)

  // If splitview not found, render nothing
  if (!splitViewTab || !splitViewTab.splitConfig) {
    console.error(`[SplitViewContainer] SplitView tab ${splitViewId} not found or missing splitConfig`)
    return null
  }

  const { panels, orientation } = splitViewTab.splitConfig

  // Build SplitViewConfig for the generic SplitView component
  const config: SplitViewConfig = {
    id: splitViewId,
    orientation,
    panels,
    pinned: splitViewTab.pinned,
    timestamp: splitViewTab.timestamp,
  }

  // Handlers
  const handlePanelResize = (panelId: string, newSize: number) => {
    // Rebuild sizes array with updated size for the resized panel
    const newSizes = panels.map((panel) => (panel.id === panelId ? newSize : panel.size))
    updatePanelSizes(splitViewId, newSizes)
  }

  const handleClose = () => {
    closeSplitView(splitViewId)
  }

  console.log('[SplitViewContainer] Rendering with panels:', panels)

  return (
    <SplitView
      config={config}
      className={className}
      onPanelResize={handlePanelResize}
      onClose={handleClose}
      resizable={true}
      minPanelSize={20} // 20% minimum as per requirements
      maxPanelSize={80} // 80% maximum as per requirements
    >
      {panels.map((panel) => (
        <TabPanel key={panel.tabId} tabId={panel.tabId} />
      ))}
    </SplitView>
  )
})

SplitViewContainer.displayName = 'SplitViewContainer'
