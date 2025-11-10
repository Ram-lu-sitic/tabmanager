/**
 * Virtualization Control Panel - Compact Sidebar Version
 * Demo component to test and visualize tab virtualization
 */

import { useCallback, useEffect, useState } from 'react'
import { useTabStore } from '../src/store'
import { useTabVirtualization } from '../src/hooks/useTabVirtualization'
import { useInactivityTracker } from '../src/hooks/useInactivityTracker'
import './VirtualizationPanel.css'

export function VirtualizationPanel() {
  const tabs = useTabStore((state) => state.tabs)
  const config = useTabStore((state) => state.config)
  const setConfig = useTabStore((state) => state.setConfig)

  const [enabled, setEnabled] = useState(true) // Default enabled for easy testing
  const [inactivityTimeout, setInactivityTimeout] = useState(30) // 30 seconds for demo
  const [maxActiveTabs, setMaxActiveTabs] = useState(5)

  // Virtualization hook - EVENT-DRIVEN (no more checkInterval needed!)
  const virtualization = useTabVirtualization({
    autoCheck: true, // Enable event-driven virtualization (schedules timeouts automatically)
    onBeforeVirtualize: (tabId) => {
      const tab = tabs.find((t) => t.id === tabId)
      console.log(`[Demo] 🌥️ Virtualizando: ${tab?.title}`)
    },
    onAfterVirtualize: (tabId) => {
      const tab = tabs.find((t) => t.id === tabId)
      console.log(`[Demo] ✅ Virtualizado: ${tab?.title}`)
    },
    onBeforeDevirtualize: (tabId) => {
      const tab = tabs.find((t) => t.id === tabId)
      console.log(`[Demo] 🔄 Restaurando: ${tab?.title}`)
    },
    onAfterDevirtualize: (tabId) => {
      const tab = tabs.find((t) => t.id === tabId)
      console.log(`[Demo] ✅ Restaurado: ${tab?.title}`)
    },
  })

  // Inactivity tracker
  const inactivityTracker = useInactivityTracker({
    throttle: 1000,
    updateStore: true,
  })

  // Update virtualization config when settings change
  useEffect(() => {
    virtualization.updateConfig({
      enabled,
      inactivityTimeout: inactivityTimeout * 1000,
      maxActiveTabs,
      excludePinned: true,
      captureScreenshot: true,
    })

    setConfig({
      ...config,
      virtualization: {
        enabled,
        inactivityTimeout: inactivityTimeout * 1000,
        maxActiveTabs,
        excludePinned: true,
        captureScreenshot: true,
      },
    })
  }, [enabled, inactivityTimeout, maxActiveTabs])

  const handleToggleEnabled = useCallback(() => {
    setEnabled((prev) => !prev)
  }, [])

  const handleManualCheck = useCallback(() => {
    virtualization.checkVirtualization()
    console.log('[Demo] 🔍 Check manual ejecutado')
  }, [virtualization])

  const handleVirtualizeAll = useCallback(async () => {
    const candidateIds = tabs.filter((t) => !t.virtualized && !t.pinned).map((t) => t.id)

    if (candidateIds.length > 0) {
      console.log(`[Demo] 🌥️ Virtualizando ${candidateIds.length} tabs...`)
      await virtualization.virtualizeMultiple(candidateIds)
      console.log(`[Demo] ✅ ${candidateIds.length} tabs virtualizadas`)
    } else {
      console.log('[Demo] ℹ️ No hay tabs para virtualizar')
    }
  }, [tabs, virtualization])

  const handleRestoreAll = useCallback(async () => {
    const virtualizedIds = tabs.filter((t) => t.virtualized).map((t) => t.id)

    if (virtualizedIds.length > 0) {
      console.log(`[Demo] 🔄 Restaurando ${virtualizedIds.length} tabs...`)
      for (const tabId of virtualizedIds) {
        await virtualization.devirtualizeTab(tabId)
      }
      console.log(`[Demo] ✅ ${virtualizedIds.length} tabs restauradas`)
    } else {
      console.log('[Demo] ℹ️ No hay tabs virtualizadas')
    }
  }, [tabs, virtualization])

  // Get statistics
  const activeCount = tabs.filter((t) => !t.virtualized).length
  const virtualizedCount = tabs.filter((t) => t.virtualized).length
  const inactiveTabs = inactivityTracker.getInactiveTabs(inactivityTimeout * 1000)

  return (
    <div className="virtualization-panel-compact">
      <div className="virtualization-panel-compact__header">
        <h3 className="virtualization-panel-compact__title">⚙️ Virtualización</h3>
        <span className="virtualization-panel-compact__badge">Phase 2</span>
      </div>

      <div className="virtualization-panel-compact__control">
        <label className="virtualization-panel-compact__toggle">
          <input type="checkbox" checked={enabled} onChange={handleToggleEnabled} />
          <span>Habilitar</span>
        </label>
      </div>

      <div className="virtualization-panel-compact__config">
        <label className="virtualization-panel-compact__label">
          <span>Timeout (seg):</span>
          <input
            type="number"
            value={inactivityTimeout}
            onChange={(e) => setInactivityTimeout(Number(e.target.value))}
            min={10}
            max={300}
            disabled={!enabled}
          />
        </label>

        <label className="virtualization-panel-compact__label">
          <span>Max Activas:</span>
          <input
            type="number"
            value={maxActiveTabs}
            onChange={(e) => setMaxActiveTabs(Number(e.target.value))}
            min={1}
            max={20}
            disabled={!enabled}
          />
        </label>
      </div>

      <div className="virtualization-panel-compact__stats">
        <div className="virtualization-panel-compact__stat virtualization-panel-compact__stat--active">
          <span className="virtualization-panel-compact__stat-label">🟢 Activas</span>
          <span className="virtualization-panel-compact__stat-value">{activeCount}</span>
        </div>
        <div className="virtualization-panel-compact__stat virtualization-panel-compact__stat--virtualized">
          <span className="virtualization-panel-compact__stat-label">☁️ Virtual</span>
          <span className="virtualization-panel-compact__stat-value">{virtualizedCount}</span>
        </div>
        <div className="virtualization-panel-compact__stat virtualization-panel-compact__stat--inactive">
          <span className="virtualization-panel-compact__stat-label">⏱️ Inact.</span>
          <span className="virtualization-panel-compact__stat-value">{inactiveTabs.length}</span>
        </div>
      </div>

      <div className="virtualization-panel-compact__actions">
        <button
          type="button"
          onClick={handleManualCheck}
          disabled={!enabled}
          className="virtualization-panel-compact__btn virtualization-panel-compact__btn--small"
          title="Ejecutar check manual"
        >
          🔍 Check
        </button>

        <button
          type="button"
          onClick={handleVirtualizeAll}
          disabled={tabs.length === 0}
          className="virtualization-panel-compact__btn virtualization-panel-compact__btn--small virtualization-panel-compact__btn--warning"
          title="Virtualizar todas las tabs"
        >
          ☁️ Virtual
        </button>

        <button
          type="button"
          onClick={handleRestoreAll}
          disabled={virtualizedCount === 0}
          className="virtualization-panel-compact__btn virtualization-panel-compact__btn--small virtualization-panel-compact__btn--success"
          title="Restaurar todas las tabs"
        >
          🔄 Restore
        </button>
      </div>

      {tabs.length > 0 && (
        <div className="virtualization-panel-compact__tabs">
          <div className="virtualization-panel-compact__tabs-header">
            <span>Tabs ({tabs.length})</span>
          </div>
          {tabs.map((tab) => {
            const timeSince = inactivityTracker.getTimeSinceActivity(tab.id)
            const secondsInactive = Math.floor(timeSince / 1000)

            return (
              <div
                key={tab.id}
                className={`virtualization-panel-compact__tab ${
                  tab.virtualized
                    ? 'virtualization-panel-compact__tab--virtualized'
                    : tab.sleeping
                      ? 'virtualization-panel-compact__tab--sleeping'
                      : 'virtualization-panel-compact__tab--active'
                }`}
                title={`${tab.title} - ${secondsInactive}s inactivo`}
              >
                <span className="virtualization-panel-compact__tab-icon">
                  {tab.virtualized ? '☁️' : tab.sleeping ? '😴' : tab.pinned ? '📌' : '🟢'}
                </span>
                <span className="virtualization-panel-compact__tab-title">{tab.title}</span>
                <span className="virtualization-panel-compact__tab-time">{secondsInactive}s</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="virtualization-panel-compact__info">
        <small>
          <strong>Tip:</strong> Abre varias tabs y espera {inactivityTimeout}s sin interactuar. O
          usa "Max Activas" para forzar virtualización.
        </small>
      </div>
    </div>
  )
}
