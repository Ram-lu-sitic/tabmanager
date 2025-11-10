/**
 * TabPanel Component - Functional & Declarative
 * Renders all tabs in DOM, shows only active via CSS
 * Logic separated in useTabPanelLogic hook
 */

import { type FC, memo } from 'react'
import { useTabStore } from '../../store'
import type { Tab } from '../../types'
import { IFrameWrapper, getSandboxAttributes } from '../IFrameWrapper'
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

export const TabPanel: FC<TabPanelProps> = ({ className = '' }) => {
  const tabs = useTabStore((state) => state.tabs)
  const { activeTab, hasActiveTab } = useTabPanelLogic()

  if (!hasActiveTab) {
    return <EmptyState className={className} />
  }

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
