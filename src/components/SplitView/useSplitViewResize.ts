/**
 * useSplitViewResize Hook
 * Handles panel resizing logic (separated from main split view logic)
 */

import { useCallback, useRef, useState } from 'react'
import type { ResizeState, SplitOrientation, SplitPanel } from './types'
import { calculateResizedSizes, getRelevantDimension, pixelToPercentage } from './splitViewUtils'

/**
 * Hook for managing split view panel resizing
 *
 * @param containerRef - Reference to split view container
 * @param panels - Current panels configuration
 * @param orientation - Split orientation
 * @param onResize - Callback when resize completes
 * @param minPanelSize - Minimum panel size percentage (default: 20)
 * @param maxPanelSize - Maximum panel size percentage (default: 80)
 * @returns Resize handlers and state
 */
export const useSplitViewResize = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  panels: SplitPanel[],
  orientation: SplitOrientation,
  onResize?: (sizes: number[]) => void,
  minPanelSize: number = 20,
  maxPanelSize: number = 80
) => {
  // Resize state
  const [resizeState, setResizeState] = useState<ResizeState>({
    isResizing: false,
    panelIndex: null,
    startPosition: 0,
    startSizes: [],
  })

  // Store resize data in ref to avoid re-renders during drag
  const resizeDataRef = useRef<{
    startPosition: number
    startSizes: number[]
    containerSize: number
  } | null>(null)

  /**
   * Start resizing a panel
   */
  const handleResizeStart = useCallback(
    (panelIndex: number, startPosition: number) => {
      if (!containerRef.current) return

      const containerSize = getRelevantDimension(containerRef.current, orientation)
      const currentSizes = panels.map((p) => p.size)

      // Store initial state
      resizeDataRef.current = {
        startPosition,
        startSizes: currentSizes,
        containerSize,
      }

      setResizeState({
        isResizing: true,
        panelIndex,
        startPosition,
        startSizes: currentSizes,
      })
    },
    [containerRef, orientation, panels]
  )

  /**
   * Handle resize movement
   */
  const handleResizeMove = useCallback(
    (currentPosition: number) => {
      if (!resizeState.isResizing || resizeState.panelIndex === null || !resizeDataRef.current) {
        return null
      }

      const { startPosition, containerSize } = resizeDataRef.current

      // Calculate pixel delta
      const pixelDelta = currentPosition - startPosition

      // Convert to percentage
      const percentageDelta = pixelToPercentage(pixelDelta, containerSize)

      // Calculate new sizes
      const newSizes = calculateResizedSizes(panels, resizeState.panelIndex, percentageDelta, minPanelSize, maxPanelSize)

      return newSizes
    },
    [resizeState, panels, minPanelSize, maxPanelSize]
  )

  /**
   * End resizing
   */
  const handleResizeEnd = useCallback(() => {
    if (!resizeState.isResizing || resizeState.panelIndex === null || !resizeDataRef.current) {
      return
    }

    // Calculate final sizes based on last position
    const finalSizes = panels.map((p) => p.size)

    // Notify parent
    onResize?.(finalSizes)

    // Reset state
    setResizeState({
      isResizing: false,
      panelIndex: null,
      startPosition: 0,
      startSizes: [],
    })

    resizeDataRef.current = null
  }, [resizeState, panels, onResize])

  /**
   * Cancel resize (on escape key)
   */
  const handleResizeCancel = useCallback(() => {
    if (!resizeState.isResizing || !resizeDataRef.current) return

    // Restore original sizes
    const originalSizes = resizeDataRef.current.startSizes
    onResize?.(originalSizes)

    // Reset state
    setResizeState({
      isResizing: false,
      panelIndex: null,
      startPosition: 0,
      startSizes: [],
    })

    resizeDataRef.current = null
  }, [resizeState, onResize])

  return {
    resizeState,
    handleResizeStart,
    handleResizeMove,
    handleResizeEnd,
    handleResizeCancel,
  }
}
