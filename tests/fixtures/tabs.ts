/**
 * Tab Fixtures
 * Predefined tab data for testing
 */

import type { Tab } from '@/types/tab'

/**
 * Common URLs for testing
 */
export const TEST_URLS = {
  EXAMPLE: 'https://example.com',
  FACTURACION: 'http://localhost:3001/facturacion',
  INVENTARIO: 'http://localhost:3002/inventario',
  CLIENTES: 'http://localhost:3003/clientes',
  INVALID: 'not-a-url',
} as const

/**
 * Base timestamp for consistent fixtures
 */
const BASE_TIME = 1700000000000

/**
 * Example active tab
 */
export const ACTIVE_TAB: Tab = {
  id: 'tab-active',
  url: TEST_URLS.EXAMPLE,
  title: 'Active Tab',
  icon: '📄',
  pinned: false,
  sleeping: false,
  virtualized: false,
  lastActiveTime: BASE_TIME,
  loading: false,
  error: false,
  timestamp: BASE_TIME,
}

/**
 * Example pinned tab
 */
export const PINNED_TAB: Tab = {
  id: 'tab-pinned',
  url: TEST_URLS.FACTURACION,
  title: 'Facturación',
  icon: '📊',
  pinned: true,
  sleeping: false,
  virtualized: false,
  lastActiveTime: BASE_TIME,
  loading: false,
  error: false,
  timestamp: BASE_TIME,
}

/**
 * Example sleeping tab
 */
export const SLEEPING_TAB: Tab = {
  id: 'tab-sleeping',
  url: TEST_URLS.INVENTARIO,
  title: 'Inventario',
  icon: '📦',
  pinned: false,
  sleeping: true,
  virtualized: false,
  lastActiveTime: BASE_TIME - 5 * 60 * 1000, // 5 minutes ago
  loading: false,
  error: false,
  timestamp: BASE_TIME,
}

/**
 * Example virtualized tab
 */
export const VIRTUALIZED_TAB: Tab = {
  id: 'tab-virtualized',
  url: TEST_URLS.CLIENTES,
  title: 'Clientes',
  icon: '👥',
  pinned: false,
  sleeping: false,
  virtualized: true,
  lastActiveTime: BASE_TIME - 10 * 60 * 1000, // 10 minutes ago
  loading: false,
  error: false,
  timestamp: BASE_TIME,
  savedState: {
    url: TEST_URLS.CLIENTES,
    title: 'Clientes',
    timestamp: BASE_TIME,
    scrollPosition: { x: 0, y: 200 },
    screenshot: 'data:image/png;base64,mock-screenshot',
  },
}

/**
 * Collection of common tab fixtures
 */
export const COMMON_TABS = {
  ACTIVE: ACTIVE_TAB,
  PINNED: PINNED_TAB,
  SLEEPING: SLEEPING_TAB,
  VIRTUALIZED: VIRTUALIZED_TAB,
} as const
