/**
 * TabPanel Types
 */

export interface TabPanelProps {
  /**
   * Specific tab ID to render (for SplitView)
   * If not provided, renders the active tab
   */
  tabId?: string

  /**
   * Additional CSS class names
   */
  className?: string
}
