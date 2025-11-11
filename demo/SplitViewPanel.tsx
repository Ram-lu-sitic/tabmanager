/**
 * SplitViewPanel Component
 * Panel de control para funcionalidad de SplitView
 */

import { useCallback, useMemo } from 'react'
import { useTabStore } from '../src/store'
import type { CreateSplitViewOptions } from '../src/components/SplitView/types'

export function SplitViewPanel() {
  const tabs = useTabStore((state) => state.tabs)
  const activeTabId = useTabStore((state) => state.activeTabId)
  const createSplitView = useTabStore((state) => state.createSplitView)
  const closeSplitView = useTabStore((state) => state.closeSplitView)
  const activateTab = useTabStore((state) => state.activateTab)
  const pinTab = useTabStore((state) => state.pinTab)
  const unpinTab = useTabStore((state) => state.unpinTab)

  // Get splitview tabs
  const splitViewTabs = useMemo(() => {
    return tabs.filter((tab) => tab.type === 'splitview')
  }, [tabs])

  // Get normal tabs (available for creating splits)
  const normalTabs = useMemo(() => {
    return tabs.filter((tab) => tab.type === 'normal')
  }, [tabs])

  const handleCreateSplit2 = useCallback(() => {
    if (normalTabs.length < 2) {
      alert('Se necesitan al menos 2 tabs normales para crear una vista dividida')
      return
    }

    const options: CreateSplitViewOptions = {
      tabIds: [normalTabs[0].id, normalTabs[1].id],
      orientation: 'vertical',
    }

    const result = createSplitView(options)
    if (!result.success) {
      alert(`Error al crear vista dividida: ${result.error}`)
    } else {
      console.log(`[Demo] SplitView creado con ID: ${result.data}`)
      // Activar automáticamente el splitview recién creado
      activateTab(result.data)
    }
  }, [normalTabs, createSplitView, activateTab])

  const handleCreateSplit3 = useCallback(() => {
    if (normalTabs.length < 3) {
      alert('Se necesitan al menos 3 tabs normales para crear una vista dividida')
      return
    }

    const options: CreateSplitViewOptions = {
      tabIds: [normalTabs[0].id, normalTabs[1].id, normalTabs[2].id],
      orientation: 'vertical',
    }

    const result = createSplitView(options)
    if (!result.success) {
      alert(`Error al crear vista dividida: ${result.error}`)
    } else {
      console.log(`[Demo] SplitView creado con ID: ${result.data}`)
      // Activar automáticamente el splitview recién creado
      activateTab(result.data)
    }
  }, [normalTabs, createSplitView, activateTab])

  const handleCloseSplit = useCallback(
    (splitViewId: string) => {
      closeSplitView(splitViewId)
    },
    [closeSplitView]
  )

  const handleActivateSplit = useCallback(
    (splitViewId: string) => {
      activateTab(splitViewId)
    },
    [activateTab]
  )

  const handleTogglePin = useCallback(
    (splitViewId: string) => {
      const tab = tabs.find((t) => t.id === splitViewId)
      if (tab?.pinned) {
        unpinTab(splitViewId)
      } else {
        pinTab(splitViewId)
      }
    },
    [tabs, pinTab, unpinTab]
  )

  return (
    <div className="panel-content">
      {/* Stats */}
      <div className="panel-stats">
        <div className="panel-stat">
          <span className="panel-stat__label">SplitViews Activas:</span>
          <span className="panel-stat__value">{splitViewTabs.length}</span>
        </div>
        <div className="panel-stat">
          <span className="panel-stat__label">Tabs Normales:</span>
          <span className="panel-stat__value">{normalTabs.length}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="panel-actions">
        <button
          type="button"
          className="panel-button panel-button--primary"
          onClick={handleCreateSplit2}
          disabled={normalTabs.length < 2}
          title="Crear split de 2 paneles con las primeras 2 tabs normales"
        >
          ⬌ Split 2 Paneles
        </button>

        <button
          type="button"
          className="panel-button panel-button--primary"
          onClick={handleCreateSplit3}
          disabled={normalTabs.length < 3}
          title="Crear split de 3 paneles con las primeras 3 tabs normales"
        >
          ⬌ Split 3 Paneles
        </button>
      </div>

      {/* Split Views List */}
      {splitViewTabs.length > 0 && (
        <div className="panel-section">
          <h4 className="panel-section__title">Vistas Divididas Activas</h4>
          <div className="panel-list">
            {splitViewTabs.map((splitTab) => (
              <div
                key={splitTab.id}
                className={`panel-list-item ${activeTabId === splitTab.id ? 'panel-list-item--active' : ''}`}
              >
                <div className="panel-list-item__content">
                  <span className="panel-list-item__icon">
                    {splitTab.pinned ? '📌' : '⬌'}
                  </span>
                  <div className="panel-list-item__info">
                    <span className="panel-list-item__title">
                      {splitTab.splitConfig?.panels.length || 0} Paneles
                      {activeTabId === splitTab.id && ' (Activa)'}
                    </span>
                    <span className="panel-list-item__subtitle">
                      {splitTab.title}
                    </span>
                  </div>
                </div>
                <div className="panel-list-item__actions">
                  <button
                    type="button"
                    className="panel-list-item__action"
                    onClick={() => handleActivateSplit(splitTab.id)}
                    title="Activar"
                    disabled={activeTabId === splitTab.id}
                  >
                    👁️
                  </button>
                  <button
                    type="button"
                    className="panel-list-item__action"
                    onClick={() => handleTogglePin(splitTab.id)}
                    title={splitTab.pinned ? 'Desfijar' : 'Fijar'}
                  >
                    {splitTab.pinned ? '📌' : '📍'}
                  </button>
                  <button
                    type="button"
                    className="panel-list-item__action panel-list-item__action--danger"
                    onClick={() => handleCloseSplit(splitTab.id)}
                    title="Cerrar"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="panel-help">
        <p>
          <strong>Vista Dividida</strong> permite ver varios tabs simultáneamente en paneles
          redimensionables.
        </p>
        <ul>
          <li>Abre 2-3 tabs normales primero</li>
          <li>Click en "Split 2/3 Paneles" para crear vista dividida</li>
          <li>Los tabs se reemplazan por un tab especial "Tab A | Tab B ⬌"</li>
          <li>Hover sobre el tab para ver dropdown con paneles individuales</li>
        </ul>
      </div>
    </div>
  )
}
