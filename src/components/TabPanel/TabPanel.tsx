/**
 * TabPanel Component - Functional & Declarative
 * Renders all tabs in DOM, shows only active via CSS
 * Logic separated in useTabPanelLogic hook
 */

import { type FC, memo } from 'react'
import { useTabStore } from '../../store'
import type { Tab } from '../../types'
import { IFrameWrapper, getSandboxAttributes } from '../IFrameWrapper'
import { SplitViewContainer } from '../SplitView'
import type { TabPanelProps } from './types'
import { useTabPanelLogic } from './useTabPanelLogic'
import './TabPanel.css'

const EmptyState: FC<{ className: string }> = memo(({ className }) => (
  <div className={`tab-panel tab-panel--empty ${className}`}>
    <div className="tab-panel__empty-state">
      <p className="tab-panel__empty-text">No active tab. Open a tab to get started.</p>
    </div>
  </div>
))

EmptyState.displayName = 'EmptyState'

const VirtualizedPlaceholder: FC<{ tab: Tab }> = memo(({ tab }) => (
  <div className="tab-panel__virtualized-placeholder">
    <div className="tab-panel__virtualized-icon">☁️</div>
    <h3 className="tab-panel__virtualized-title">{tab.title}</h3>
    <p className="tab-panel__virtualized-text">Tab virtualized to save memory</p>
    <p className="tab-panel__virtualized-hint">Click to restore</p>
  </div>
))

VirtualizedPlaceholder.displayName = 'VirtualizedPlaceholder'

const TabIFrame: FC<{ tab: Tab; isActive: boolean }> = memo(
  ({ tab, isActive }) => {
    // Don't render iframe if tab is virtualized
    if (tab.virtualized) {
      return (
        <div
          className="tab-panel__iframe-container"
          style={{ display: isActive ? 'block' : 'none' }}
        >
          <VirtualizedPlaceholder tab={tab} />
        </div>
      )
    }

    const sandbox = tab.config?.sandbox
      ? getSandboxAttributes(tab.config.sandbox)
      : getSandboxAttributes()

    return (
      <div className="tab-panel__iframe-container" style={{ display: isActive ? 'block' : 'none' }}>
        <IFrameWrapper tabId={tab.id} url={tab.url} title={tab.title} sandbox={sandbox} />
      </div>
    )
  },
  (prev, next) =>
    prev.isActive === next.isActive &&
    prev.tab.id === next.tab.id &&
    prev.tab.virtualized === next.tab.virtualized
)

TabIFrame.displayName = 'TabIFrame'

export const TabPanel: FC<TabPanelProps> = ({ tabId, className = '' }) => {
  const tabs = useTabStore((state) => state.tabs)
  const getTabFromCache = useTabStore((state) => state.getTabFromCache)
  const { activeTab, hasActiveTab } = useTabPanelLogic()

  // DEBUG: Log SIEMPRE al inicio
  console.log('[TabPanel] ===== INICIO =====')
  console.log('[TabPanel] tabId prop:', tabId)
  console.log('[TabPanel] activeTab:', activeTab)
  console.log('[TabPanel] activeTab?.type:', activeTab?.type)
  console.log('[TabPanel] hasActiveTab:', hasActiveTab)
  console.log('[TabPanel] tabs.length:', tabs.length)

  // If specific tabId provided (SplitView panel mode)
  // This is used by SplitViewContainer to render individual panels
  if (tabId) {
    // First try to find in tabs array (for normal tabs outside splitview)
    let tab = tabs.find((t) => t.id === tabId)
    console.log(`[TabPanel] Looking for tabId ${tabId} in tabs array:`, tab ? 'FOUND' : 'NOT FOUND')

    // If not found, try cache (tabs inside splitviews are cached)
    if (!tab) {
      tab = getTabFromCache(tabId)
      console.log(`[TabPanel] Looking for tabId ${tabId} in cache:`, tab ? 'FOUND' : 'NOT FOUND')
    }

    if (!tab) {
      console.error(`[TabPanel] Tab ${tabId} not found in tabs or cache!`)
      return <EmptyState className={className} />
    }

    console.log(`[TabPanel] Rendering iframe for tab ${tabId}:`, tab.title)
    // Render iframe for this specific tab
    return (
      <div className={`tab-panel ${className}`}>
        <div className="tab-panel__content">
          <TabIFrame tab={tab} isActive={true} />
        </div>
      </div>
    )
  }

  // Normal mode: render active tab
  if (!hasActiveTab) {
    console.log('[TabPanel] NO activeTab, renderizando EmptyState')
    return <EmptyState className={className} />
  }

  // If active tab is a splitview, render SplitViewContainer
  console.log('[TabPanel] Verificando si es splitview:', activeTab?.type === 'splitview')
  if (activeTab?.type === 'splitview') {
    console.log('[TabPanel] ¡ES SPLITVIEW! Renderizando SplitViewContainer con ID:', activeTab.id)
    return (
      <div className={`tab-panel ${className}`}>
        <div className="tab-panel__content">
          <SplitViewContainer splitViewId={activeTab.id} />
        </div>
      </div>
    )
  }

  console.log('[TabPanel] NO es splitview, renderizando tabs normales')

  // Normal tabs: render all, show only active via CSS
  return (
    <div className={`tab-panel ${className}`}>
      <div className="tab-panel__content">
        {tabs.map((tab) => (
          <TabIFrame key={tab.id} tab={tab} isActive={tab.id === activeTab?.id} />
        ))}
      </div>
    </div>
  )
}

TabPanel.displayName = 'TabPanel'
