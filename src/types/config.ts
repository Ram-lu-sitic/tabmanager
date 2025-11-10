/**
 * Configuration Type Definitions
 */

export interface TabManagerConfig {
  maxTabs?: number
  defaultAllowSleep?: boolean
  breakpoints?: Breakpoints
  shortcuts?: Shortcuts
  splitView?: SplitViewConfig
  persistence?: PersistenceConfig
  virtualization?: VirtualizationConfig
}

export interface Breakpoints {
  xs: number
  sm: number
  md: number
  lg: number
  xl: number
  '2xl': number
}

export interface Shortcuts {
  newTab?: string
  closeTab?: string
  nextTab?: string
  prevTab?: string
  openTabManager?: string
  splitViewRight?: string
  splitViewLeft?: string
}

export interface SplitViewConfig {
  maxPanels: {
    mobile: number
    tablet: number
    desktop: number
    ultrawide: number
  }
}

export interface PersistenceConfig {
  enableSessionStorage?: boolean
  enableLocalStorage?: boolean
  maxClosedHistory?: number
}

export interface VirtualizationConfig {
  enabled?: boolean
  inactivityTimeout?: number
  maxActiveTabs?: number
  excludePinned?: boolean
  captureScreenshot?: boolean
}
