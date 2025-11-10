/**
 * TabIcon Component - Pure & Declarative
 * Renders state icons for tabs
 */

import { type FC, memo } from 'react'
import type { TabIconProps, TabState } from './types'
import './Tab.css'

/**
 * Icon map for each tab state
 */
const stateIcons: Record<TabState, string> = {
  active: '●', // Dot for active
  loading: '⟳', // Spinner
  error: '⚠', // Warning
  sleeping: '☾', // Moon (sleeping)
  virtualized: '☁', // Cloud (virtualized)
  idle: '○', // Empty circle
}

/**
 * Aria labels for accessibility
 */
const stateLabels: Record<TabState, string> = {
  active: 'Active tab',
  loading: 'Loading',
  error: 'Error loading tab',
  sleeping: 'Tab is sleeping',
  virtualized: 'Tab is virtualized',
  idle: 'Inactive tab',
}

/**
 * Size classes
 */
const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'tab-icon--sm',
  md: 'tab-icon--md',
  lg: 'tab-icon--lg',
}

export const TabIcon: FC<TabIconProps> = memo(({ state, size = 'md', className = '' }) => {
  const icon = stateIcons[state]
  const label = stateLabels[state]
  const sizeClass = sizeClasses[size]

  return (
    <span
      className={`tab-icon tab-icon--${state} ${sizeClass} ${className}`}
      aria-label={label}
      role="img"
    >
      {icon}
    </span>
  )
})

TabIcon.displayName = 'TabIcon'
