/**
 * Demo App
 * Showcase of TabManager functionality
 */

import { TabManager } from './components/TabManager'
import { useTabStore } from './store'
import type { TabManagerConfig } from './types/config'
import './App.css'

function App() {
  const openTab = useTabStore((state) => state.openTab)
  const tabs = useTabStore((state) => state.tabs)

  const config: TabManagerConfig = {
    maxTabs: 20,
    defaultAllowSleep: true,
  }

  const handleOpenTab = () => {
    openTab('https://tailwindcss.com/', `Tab ${tabs.length + 1}`)
  }

  return (
    <div className="demo-app">
      <header className="demo-header">
        <h1>TabManager Demo</h1>
        <p>React library for managing distributed web applications through tabs</p>
        <button type="button" onClick={handleOpenTab} className="demo-button">
          Open New Tab
        </button>
      </header>

      <div className="demo-content">
        <TabManager config={config} />
      </div>
    </div>
  )
}

export default App
