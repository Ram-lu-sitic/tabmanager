/**
 * TabManager Component - Functional & Declarative
 * Main component for managing tabs with iframes
 */

import { useCallback, useEffect, useState } from 'react'
import { useTabStore } from '../../store'
import { TabHeader } from '../TabHeader'
import { TabLimitModal } from '../TabLimitModal'
import { TabLimitToast } from '../TabLimitToast'
import { TabPanel } from '../TabPanel'
import type { TabManagerProps } from './types'
import '@/utils/libs/theme/theme.min.css'
import './TabManager.css'

export function TabManager({
  config,
  children,
  className = '',
  onTabsChange,
  onActiveTabChange,
}: TabManagerProps) {
  const setConfig = useTabStore((state) => state.setConfig)
  const openTab = useTabStore((state) => state.openTab)
  const activeTabId = useTabStore((state) => state.activeTabId)
  const tabs = useTabStore((state) => state.tabs)
  const storeConfig = useTabStore((state) => state.config)
  const lastError = useTabStore((state) => state.lastError)
  const clearLastError = useTabStore((state) => state.clearLastError)

  // Local state for toast and modal
  const [showToast, setShowToast] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [toastDismissed, setToastDismissed] = useState(false)

  // Initialize config in store
  useEffect(() => {
    setConfig(config)
  }, [config, setConfig])

  // Calculate limit status reactively
  const count = tabs.length
  const max = storeConfig.maxTabs ?? 20
  const percentage = max > 0 ? (count / max) * 100 : 0
  const isWarning = percentage >= 75
  const isBlocked = percentage >= 100

  // Monitor limit status and show warnings
  useEffect(() => {
    // Show warning toast at 75%
    if (isWarning && !isBlocked && !toastDismissed) {
      setShowToast(true)
    } else {
      setShowToast(false)
    }

    // Reset toast dismissed state when below warning threshold
    if (!isWarning) {
      setToastDismissed(false)
    }
  }, [isWarning, isBlocked, toastDismissed])

  // Monitor errors from store (e.g., limit reached from anywhere)
  useEffect(() => {
    if (lastError && lastError.code === 'LIMIT_REACHED') {
      setShowModal(true)
      clearLastError()
    }
  }, [lastError, clearLastError])

  // Callback when tabs change
  useEffect(() => {
    if (onTabsChange) {
      onTabsChange()
    }
  }, [onTabsChange])

  // Callback when active tab changes
  useEffect(() => {
    if (onActiveTabChange) {
      onActiveTabChange(activeTabId)
    }
  }, [activeTabId, onActiveTabChange])

  // Handler for new tab button
  const handleNewTab = useCallback(() => {
    // Open tab using Result Pattern
    const result = openTab('about:blank', 'New Tab')

    // Handle errors
    if (!result.success) {
      if (result.error.code === 'LIMIT_REACHED') {
        setShowModal(true)
      } else {
        console.error('[TabManager] Failed to open tab:', result.error)
      }
    }
  }, [openTab])

  const handleCloseToast = useCallback(() => {
    setShowToast(false)
    setToastDismissed(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setShowModal(false)
  }, [])

  return (
    <div className={`tab-manager ${className}`} data-theme="light">
      <div className="tab-manager__container">
        {children || (
          <>
            <div className="tab-manager__header">
              <TabHeader showNewTabButton={true} onNewTab={handleNewTab} />
            </div>

            <div className="tab-manager__content">
              <TabPanel />
            </div>
          </>
        )}
      </div>

      {/* Warning toast at 75% limit */}
      {showToast && <TabLimitToast count={count} max={max} onClose={handleCloseToast} />}

      {/* Blocking modal at 100% limit */}
      {showModal && <TabLimitModal max={max} onClose={handleCloseModal} />}
    </div>
  )
}
