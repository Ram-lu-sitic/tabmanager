/**
 * IFrameWrapper Types
 */

export interface IFrameWrapperProps {
  /**
   * Unique tab ID
   */
  tabId: string

  /**
   * URL to load in iframe
   */
  url: string

  /**
   * Tab title (for accessibility)
   */
  title: string

  /**
   * Custom sandbox attributes
   * @default "allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-downloads"
   */
  sandbox?: string

  /**
   * Additional CSS class names
   */
  className?: string
}
