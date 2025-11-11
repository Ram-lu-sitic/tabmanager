/**
 * SplitViewTab Component - Special tab for splitview tabs
 * Shows combined title and dropdown on hover with individual panels
 */

import { type FC, memo, useCallback, useState } from 'react'
import type { Tab } from '@/types/tab'
import { SplitViewTabDropdown } from './SplitViewTabDropdown'
import './SplitViewTab.css'

export interface SplitViewTabProps {
  /** The splitview tab from store */
  tab: Tab

  /** Whether this splitview is currently active */
  isActive: boolean

  /** Callback when tab is clicked */
  onClick?: (tabId: string) => void

  /** Callback when close button is clicked */
  onClose?: (tabId: string) => void

  /** Callback when pin button is clicked */
  onPin?: (tabId: string) => void

  /** Callback when unpin button is clicked */
  onUnpin?: (tabId: string) => void

  /** Callback when detaching a panel */
  onDetachPanel?: (splitViewId: string, tabId: string) => void

  /** Additional CSS class */
  className?: string

  /** Whether drag and drop is enabled */
  draggable?: boolean
}

const SplitIcon: FC = () => (
  <span className="splitview-tab__split-icon" aria-label="Split view">
    ⬌
  </span>
)

const CloseButton: FC<{
  onClick: (e: React.MouseEvent) => void
  disabled: boolean
}> = memo(({ onClick, disabled }) => (
  <button
    type="button"
    className="splitview-tab__close"
    onClick={onClick}
    disabled={disabled}
    aria-label="Close split view"
  >
    ×
  </button>
))

CloseButton.displayName = 'CloseButton'

const PinButton: FC<{
  isPinned: boolean
  onClick: (e: React.MouseEvent) => void
}> = memo(({ isPinned, onClick }) => (
  <button
    type="button"
    className={`splitview-tab__pin ${isPinned ? 'splitview-tab__pin--active' : ''}`}
    onClick={onClick}
    aria-label={isPinned ? 'Unpin split view' : 'Pin split view'}
    title={isPinned ? 'Unpin' : 'Pin'}
  >
    📌
  </button>
))

PinButton.displayName = 'PinButton'

/**
 * Custom comparison for SplitViewTab memoization
 */
const areSplitViewTabPropsEqual = (
  prevProps: SplitViewTabProps,
  nextProps: SplitViewTabProps
): boolean => {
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
    prevProps.onUnpin !== nextProps.onUnpin ||
    prevProps.onDetachPanel !== nextProps.onDetachPanel
  ) {
    return false
  }

  const prevTab = prevProps.tab
  const nextTab = nextProps.tab

  if (
    prevTab.id !== nextTab.id ||
    prevTab.title !== nextTab.title ||
    prevTab.pinned !== nextTab.pinned ||
    prevTab.loading !== nextTab.loading ||
    prevTab.error !== nextTab.error
  ) {
    return false
  }

  // Compare splitConfig panels
  if (prevTab.splitConfig && nextTab.splitConfig) {
    if (prevTab.splitConfig.panels.length !== nextTab.splitConfig.panels.length) {
      return false
    }
    for (let i = 0; i < prevTab.splitConfig.panels.length; i++) {
      if (prevTab.splitConfig.panels[i]?.id !== nextTab.splitConfig.panels[i]?.id) {
        return false
      }
    }
  }

  return true
}

export const SplitViewTab: FC<SplitViewTabProps> = memo(
  ({
    tab,
    isActive,
    onClick,
    onClose,
    onPin,
    onUnpin,
    onDetachPanel,
    className = '',
    draggable = false,
  }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)

    const handleClick = useCallback(() => {
      onClick?.(tab.id)
    }, [onClick, tab.id])

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.(tab.id)
        }
      },
      [onClick, tab.id]
    )

    const handleClose = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        onClose?.(tab.id)
      },
      [onClose, tab.id]
    )

    const handlePin = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        if (tab.pinned) {
          onUnpin?.(tab.id)
        } else {
          onPin?.(tab.id)
        }
      },
      [tab.pinned, tab.id, onPin, onUnpin]
    )

    const handleMouseEnter = useCallback(() => {
      setIsDropdownOpen(true)
    }, [])

    const handleMouseLeave = useCallback(() => {
      setIsDropdownOpen(false)
    }, [])

    const handleDetachPanel = useCallback(
      (panelTabId: string) => {
        onDetachPanel?.(tab.id, panelTabId)
      },
      [tab.id, onDetachPanel]
    )

    const tabClasses = [
      'splitview-tab',
      isActive && 'splitview-tab--active',
      tab.pinned && 'splitview-tab--pinned',
      tab.loading && 'splitview-tab--loading',
      tab.error && 'splitview-tab--error',
      className,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div
        className={tabClasses}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        draggable={draggable}
        role="tab"
        tabIndex={0}
        aria-selected={isActive}
        aria-label={tab.title}
        title={tab.title}
      >
        <SplitIcon />

        <span className="splitview-tab__title">{tab.title}</span>

        {tab.pinned && <PinButton isPinned={tab.pinned} onClick={handlePin} />}

        <CloseButton onClick={handleClose} disabled={tab.pinned} />

        {isDropdownOpen && tab.splitConfig && (
          <SplitViewTabDropdown
            panels={tab.splitConfig.panels}
            onDetach={handleDetachPanel}
            onClose={() => setIsDropdownOpen(false)}
          />
        )}
      </div>
    )
  },
  areSplitViewTabPropsEqual
)

SplitViewTab.displayName = 'SplitViewTab'
