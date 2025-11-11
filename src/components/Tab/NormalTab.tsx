/**
 * NormalTab Component - Functional & Declarative
 * Individual normal tab in TabHeader with state indicators
 */

import { type FC, memo, useCallback } from 'react'
import { TabIcon } from './TabIcon'
import type { TabProps } from './types'
import { useTabStates } from './useTabStates'
import './Tab.css'

const CloseButton: FC<{
  onClick: (e: React.MouseEvent) => void
  disabled: boolean
}> = memo(({ onClick, disabled }) => (
  <button
    type="button"
    className="tab__close"
    onClick={onClick}
    disabled={disabled}
    aria-label="Close tab"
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
    className={`tab__pin ${isPinned ? 'tab__pin--active' : ''}`}
    onClick={onClick}
    aria-label={isPinned ? 'Unpin tab' : 'Pin tab'}
    title={isPinned ? 'Unpin' : 'Pin'}
  >
    📌
  </button>
))

PinButton.displayName = 'PinButton'

/**
 * Custom comparison function for NormalTab component memoization
 * Ignores lastActiveTime changes to prevent unnecessary re-renders
 * Only re-renders when properties that affect visual representation change
 */
const areNormalTabPropsEqual = (prevProps: TabProps, nextProps: TabProps): boolean => {
  // Quick reference check - if same object, no need to deep compare
  if (prevProps === nextProps) return true

  // Compare primitives
  if (
    prevProps.isActive !== nextProps.isActive ||
    prevProps.className !== nextProps.className ||
    prevProps.draggable !== nextProps.draggable
  ) {
    return false
  }

  // Compare callbacks (function identity)
  if (
    prevProps.onClick !== nextProps.onClick ||
    prevProps.onClose !== nextProps.onClose ||
    prevProps.onPin !== nextProps.onPin ||
    prevProps.onUnpin !== nextProps.onUnpin
  ) {
    return false
  }

  // Compare tab object - EXCLUDE lastActiveTime
  const prevTab = prevProps.tab
  const nextTab = nextProps.tab

  if (
    prevTab.id !== nextTab.id ||
    prevTab.url !== nextTab.url ||
    prevTab.title !== nextTab.title ||
    prevTab.icon !== nextTab.icon ||
    prevTab.pinned !== nextTab.pinned ||
    prevTab.sleeping !== nextTab.sleeping ||
    prevTab.virtualized !== nextTab.virtualized ||
    prevTab.loading !== nextTab.loading ||
    prevTab.error !== nextTab.error ||
    prevTab.hasLock !== nextTab.hasLock
    // NOTE: Intentionally NOT comparing lastActiveTime
    // This field updates frequently but doesn't affect visual representation
  ) {
    return false
  }

  // Props are equal
  return true
}

export const NormalTab: FC<TabProps> = memo(
  ({ tab, isActive, onClick, onClose, onPin, onUnpin, className = '', draggable = false }) => {
    const { state, isPinned } = useTabStates(tab, isActive)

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
        if (isPinned) {
          onUnpin?.(tab.id)
        } else {
          onPin?.(tab.id)
        }
      },
      [isPinned, onPin, onUnpin, tab.id]
    )

    const tabClasses = [
      'tab',
      isActive && 'tab--active',
      isPinned && 'tab--pinned',
      `tab--${state}`,
      className,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div
        className={tabClasses}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        draggable={draggable}
        role="tab"
        tabIndex={0}
        aria-selected={isActive}
        aria-label={tab.title}
        title={tab.title}
      >
        <TabIcon state={state} size="sm" className="tab__icon" />

        <span className="tab__title">{tab.title}</span>

        {isPinned && <PinButton isPinned={isPinned} onClick={handlePin} />}

        <CloseButton onClick={handleClose} disabled={isPinned} />
      </div>
    )
  },
  areNormalTabPropsEqual
)

NormalTab.displayName = 'NormalTab'
