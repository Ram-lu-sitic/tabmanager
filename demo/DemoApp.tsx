/**
 * Demo App Component
 * Shows TabManager functionality with SITIC mock modules
 */

import { useCallback, useState } from 'react'
import { TabManager } from '../src/components/TabManager'
import { useTabStore } from '../src/store'
import type { TabManagerConfig } from '../src/types'
import './DemoApp.css'
import { CollapsiblePanel } from './CollapsiblePanel'
import { MessagingPanel } from './MessagingPanel'
import { VirtualizationPanel } from './VirtualizationPanel'
import './CollapsiblePanel.css'

const config: TabManagerConfig = {
  maxTabs: 20,
  defaultAllowSleep: true,
}

const modules = [
  {
    id: 'facturacion',
    name: 'Facturación',
    url: '/demo/mockApps/facturacion.html',
    icon: '📊',
    description: 'Gestión de facturas y cobros',
  },
  {
    id: 'inventario',
    name: 'Inventario',
    url: '/demo/mockApps/inventario.html',
    icon: '📦',
    description: 'Control de stock y productos',
  },
  {
    id: 'clientes',
    name: 'Clientes',
    url: '/demo/mockApps/clientes.html',
    icon: '👥',
    description: 'Gestión de clientes y contactos',
  },
]

export function DemoApp() {
  const openTab = useTabStore((state) => state.openTab)
  const tabs = useTabStore((state) => state.tabs)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const handleOpenModule = useCallback(
    (moduleId: string) => {
      const module = modules.find((m) => m.id === moduleId)
      if (module) {
        const result = openTab(module.url, module.name)

        // Handle errors (e.g., limit reached)
        if (!result.success) {
          if (result.error.code === 'LIMIT_REACHED') {
            console.warn(`[Demo] Tab limit reached: ${result.error.current}/${result.error.max}`)
            // The TabManager component will show the modal for limit errors
          } else {
            console.error('[Demo] Failed to open module:', result.error)
          }
        }
      }
    },
    [openTab]
  )

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  return (
    <div className="demo-app" data-theme={theme}>
      <div className="demo-sidebar">
        <div className="demo-sidebar__header">
          <h1 className="demo-sidebar__title">🏢 SITIC</h1>
          <p className="demo-sidebar__subtitle">Sistema Integrado</p>
        </div>

        <nav className="demo-sidebar__nav">
          <h3 className="demo-sidebar__section-title">Módulos</h3>
          {modules.map((module) => (
            <button
              key={module.id}
              type="button"
              className="demo-sidebar__module"
              onClick={() => handleOpenModule(module.id)}
              title={module.description}
            >
              <span className="demo-sidebar__module-icon">{module.icon}</span>
              <span className="demo-sidebar__module-name">{module.name}</span>
            </button>
          ))}
        </nav>

        <div className="demo-sidebar__footer">
          <button
            type="button"
            className="demo-sidebar__theme-toggle"
            onClick={toggleTheme}
            title="Cambiar tema"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          <div className="demo-sidebar__stats">
            <div className="demo-sidebar__stat">
              <span className="demo-sidebar__stat-label">Tabs Abiertas:</span>
              <span className="demo-sidebar__stat-value">{tabs.length}</span>
            </div>
            <div className="demo-sidebar__stat">
              <span className="demo-sidebar__stat-label">Máximo:</span>
              <span className="demo-sidebar__stat-value">{config.maxTabs}</span>
            </div>
          </div>
        </div>

        <CollapsiblePanel title="Virtualización" icon="☁️" defaultOpen={false}>
          <VirtualizationPanel />
        </CollapsiblePanel>

        <CollapsiblePanel title="PostMessage Testing" icon="🖥️" defaultOpen={false}>
          <MessagingPanel />
        </CollapsiblePanel>
      </div>
      <div className="demo-content">
        <TabManager config={config} />
      </div>
    </div>
  )
}
