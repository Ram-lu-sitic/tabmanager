/**
 * SplitViewTabDropdown Component
 * Shows individual panels that compose a splitview tab
 * Allows detaching panels by dragging
 */

import { type FC, useCallback } from 'react'
import type { SplitPanel } from '@/components/SplitView/types'
import './SplitViewTab.css'

export interface SplitViewTabDropdownProps {
  /** Panels in the splitview */
  panels: SplitPanel[]

  /** Callback when detaching a panel */
  onDetach: (tabId: string) => void

  /** Callback when dropdown should close */
  onClose: () => void
}

export const SplitViewTabDropdown: FC<SplitViewTabDropdownProps> = ({ panels, onDetach }) => {
  const handleDetach = useCallback(
    (tabId: string) => (e: React.MouseEvent) => {
      e.stopPropagation()
      onDetach(tabId)
    },
    [onDetach]
  )

  const handlePanelClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
  }, [])

  return (
    <div className="splitview-tab-dropdown" onClick={handlePanelClick}>
      <div className="splitview-tab-dropdown__header">
        <span className="splitview-tab-dropdown__title">Split View Panels</span>
        <span className="splitview-tab-dropdown__count">{panels.length}</span>
      </div>

      <div className="splitview-tab-dropdown__panels">
        {panels.map((panel) => (
          <div
            key={panel.id}
            className="splitview-tab-dropdown__panel"
            data-panel-id={panel.id}
            draggable={true}
          >
            <div className="splitview-tab-dropdown__panel-content">
              <span className="splitview-tab-dropdown__panel-id">Tab {panel.tabId}</span>
              <span className="splitview-tab-dropdown__panel-size">{panel.size.toFixed(0)}%</span>
            </div>

            <button
              type="button"
              className="splitview-tab-dropdown__detach-button"
              onClick={handleDetach(panel.tabId)}
              title="Detach panel"
              aria-label="Detach panel from split view"
            >
              ↗
            </button>
          </div>
        ))}
      </div>

      <div className="splitview-tab-dropdown__footer">
        <span className="splitview-tab-dropdown__hint">
          Click detach button or drag panel to remove from split view
        </span>
      </div>
    </div>
  )
}

SplitViewTabDropdown.displayName = 'SplitViewTabDropdown'
