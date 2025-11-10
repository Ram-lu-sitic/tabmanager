/**
 * Collapsible Panel Component
 * Reusable accordion-style panel for sidebar sections
 */

import { type ReactNode, useState } from 'react'
import './CollapsiblePanel.css'

interface CollapsiblePanelProps {
  title: string
  icon?: string
  defaultOpen?: boolean
  children: ReactNode
}

export function CollapsiblePanel({
  title,
  icon,
  defaultOpen = false,
  children,
}: CollapsiblePanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className={`collapsible-panel ${isOpen ? 'collapsible-panel--open' : ''}`}>
      <button
        type="button"
        className="collapsible-panel__header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="collapsible-panel__title">
          {icon && <span className="collapsible-panel__icon">{icon}</span>}
          {title}
        </span>
        <span className="collapsible-panel__chevron">{isOpen ? '▼' : '▶'}</span>
      </button>

      {isOpen && <div className="collapsible-panel__content">{children}</div>}
    </div>
  )
}
