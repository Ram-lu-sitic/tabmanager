/**
 * SplitViewResizer Component
 * Draggable divider for resizing split view panels
 * Pure UI component - no business logic
 */

import { useCallback, useEffect, useRef } from 'react'
import type { SplitViewResizerProps } from './types'
import { getResizerCursor } from './splitViewUtils'
import styles from './SplitView.module.css'

/**
 * SplitViewResizer component
 * Renders a draggable divider between panels
 */
export const SplitViewResizer = ({
  id,
  orientation,
  panelIndex,
  onResizeStart,
  onResize,
  onResizeEnd,
  className,
}: SplitViewResizerProps) => {
  const resizerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)

  /**
   * Handle mouse down - start resize
   */
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      isDraggingRef.current = true

      const startPosition = orientation === 'vertical' ? e.clientX : e.clientY
      onResizeStart?.(panelIndex)

      // Store start position for mousemove handler
      if (resizerRef.current) {
        resizerRef.current.dataset['startPosition'] = startPosition.toString()
      }
    },
    [orientation, panelIndex, onResizeStart]
  )

  /**
   * Handle mouse move - resize panels
   */
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDraggingRef.current || !resizerRef.current) return

      const currentPosition = orientation === 'vertical' ? e.clientX : e.clientY
      const delta = currentPosition - Number(resizerRef.current.dataset['startPosition'] || 0)

      onResize?.(panelIndex, delta)
    },
    [orientation, panelIndex, onResize]
  )

  /**
   * Handle mouse up - end resize
   */
  const handleMouseUp = useCallback(() => {
    if (!isDraggingRef.current) return

    isDraggingRef.current = false
    onResizeEnd?.(panelIndex)

    if (resizerRef.current) {
      delete resizerRef.current.dataset['startPosition']
    }
  }, [panelIndex, onResizeEnd])

  /**
   * Setup global mouse event listeners
   */
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        handleMouseMove(e)
      }
    }

    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        handleMouseUp()
      }
    }

    // Add global listeners
    document.addEventListener('mousemove', handleGlobalMouseMove)
    document.addEventListener('mouseup', handleGlobalMouseUp)

    // Cleanup
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove)
      document.removeEventListener('mouseup', handleGlobalMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  const cursor = getResizerCursor(orientation)
  const orientationClass = orientation === 'vertical' ? styles['resizerVertical'] : styles['resizerHorizontal']

  return (
    <div
      ref={resizerRef}
      id={id}
      className={`${styles['resizer']} ${orientationClass} ${className || ''}`}
      style={{ cursor }}
      onMouseDown={handleMouseDown}
      role="separator"
      aria-orientation={orientation === 'vertical' ? 'vertical' : 'horizontal'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Resize ${orientation} split panels`}
    />
  )
}
