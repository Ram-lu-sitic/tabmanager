/**
 * TabLimitToast Types
 */

export interface TabLimitToastProps {
  count: number
  max: number
  onClose?: () => void
  className?: string
}
