/**
 * TabHeaderMenu Component
 * Dropdown menu with tab management options
 */

import { type FC, memo, useCallback, useEffect, useRef, useState } from 'react'
import { useTabStore } from '../../store'
import './TabHeaderMenu.css'

export interface TabHeaderMenuProps {
  onNewTab?: () => void
  className?: string
}

export const TabHeaderMenu: FC<TabHeaderMenuProps> = memo(({ onNewTab, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const closeAllTabs = useTabStore((state) => state.closeAllTabs)
  const closeAllExceptActive = useTabStore((state) => state.closeAllExceptActive)

  const toggleMenu = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  const handleNewTab = useCallback(() => {
    setIsOpen(false)
    onNewTab?.()
  }, [onNewTab])

  const handleCloseAll = useCallback(() => {
    setIsOpen(false)
    closeAllTabs()
  }, [closeAllTabs])

  const handleCloseAllExceptActive = useCallback(() => {
    setIsOpen(false)
    closeAllExceptActive()
  }, [closeAllExceptActive])

  // Close menu when clicking outside
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  // Close menu on Escape key
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <div ref={menuRef} className={`tab-header-menu ${className}`}>
      <button
        type="button"
        className="tab-header-menu__button"
        onClick={toggleMenu}
        aria-label="Menú de pestañas"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        ⋮
      </button>

      {isOpen && (
        <div className="tab-header-menu__dropdown" role="menu">
          <button
            type="button"
            className="tab-header-menu__item"
            onClick={handleNewTab}
            role="menuitem"
          >
            <span className="tab-header-menu__item-icon">➕</span>
            <span className="tab-header-menu__item-label">Nueva pestaña</span>
            <span className="tab-header-menu__item-shortcut">Ctrl+Alt+T</span>
          </button>

          <div className="tab-header-menu__divider" />

          <button
            type="button"
            className="tab-header-menu__item"
            onClick={handleCloseAll}
            role="menuitem"
          >
            <span className="tab-header-menu__item-icon">❌</span>
            <span className="tab-header-menu__item-label">Cerrar todas</span>
          </button>

          <button
            type="button"
            className="tab-header-menu__item"
            onClick={handleCloseAllExceptActive}
            role="menuitem"
          >
            <span className="tab-header-menu__item-icon">🔒</span>
            <span className="tab-header-menu__item-label">Cerrar todas excepto esta</span>
          </button>
        </div>
      )}
    </div>
  )
})

TabHeaderMenu.displayName = 'TabHeaderMenu'
