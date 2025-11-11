/**
 * SplitView Component
 * Main split view container with resizable panels
 * Pure UI component - logic in useSplitViewLogic hook
 */

import type { SplitViewProps } from './types'
import { useSplitViewLogic } from './useSplitViewLogic'
import { SplitViewResizer } from './SplitViewResizer'
import { generatePanelId } from './splitViewUtils'
import styles from './SplitView.module.css'

/**
 * SplitView component
 * Renders split view with resizable panels
 */
export const SplitView = ({
  config,
  children,
  className,
  style,
  onPanelResize,
  onClose,
  resizable = true,
  minPanelSize = 20,
  maxPanelSize = 80,
}: SplitViewProps) => {
  const { containerRef, panels, resizeState, resizable: canResize, handlers } = useSplitViewLogic({
    config,
    onPanelResize,
    onClose,
    resizable,
    minPanelSize,
    maxPanelSize,
  })

  // Validate children count matches panels
  if (children.length !== panels.length) {
    console.warn(
      `SplitView: children count (${children.length}) does not match panels count (${panels.length})`
    )
  }

  const orientationClass = config.orientation === 'vertical' ? styles['splitVertical'] : styles['splitHorizontal']
  const resizingClass = resizeState.isResizing ? styles['splitResizing'] : ''

  return (
    <div
      ref={containerRef}
      className={`${styles['splitView']} ${orientationClass} ${resizingClass} ${className || ''}`}
      style={style}
      data-split-id={config.id}
      data-orientation={config.orientation}
      data-pinned={config.pinned || false}
    >
      {panels.map((panel, index) => {
        const panelId = generatePanelId(config.id, index)
        const child = children[index]

        return (
          <div key={panel.id}>
            {/* Panel */}
            <div
              className={styles['panel']}
              data-panel-id={panel.id}
              data-tab-id={panel.tabId}
              style={{
                [config.orientation === 'vertical' ? 'width' : 'height']: `${panel.size}%`,
                minWidth: config.orientation === 'vertical' ? `${minPanelSize}%` : undefined,
                minHeight: config.orientation === 'horizontal' ? `${minPanelSize}%` : undefined,
              }}
            >
              {child}
            </div>

            {/* Resizer (between panels, not after last panel) */}
            {canResize && index < panels.length - 1 && (
              <SplitViewResizer
                id={`${panelId}-resizer`}
                orientation={config.orientation}
                panelIndex={index}
                onResizeStart={(idx) => handlers.onResizeStart(idx, 0)}
                onResize={(idx, delta) => handlers.onResizeMove(idx, delta)}
                onResizeEnd={handlers.onResizeEnd}
              />
            )}
          </div>
        )
      })}

      {/* Close button (optional) */}
      {onClose && (
        <button
          type="button"
          className={styles['closeButton']}
          onClick={handlers.onClose}
          aria-label="Close split view"
          title="Close split view"
        >
          ×
        </button>
      )}
    </div>
  )
}
