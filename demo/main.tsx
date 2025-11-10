/**
 * TabManager Demo Application
 * Demonstrates the TabManager library with SITIC mock modules
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DemoApp } from './DemoApp'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Root element not found')
}

createRoot(root).render(
  <StrictMode>
    <DemoApp />
  </StrictMode>
)
