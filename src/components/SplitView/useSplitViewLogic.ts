/**
 * useSplitViewLogic Hook
 * Main business logic for SplitView component
 * Manages state, effects, and panel operations
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import type { SplitViewConfig, SplitPanel } from './types'
import { useSplitViewResize } from './useSplitViewResize'
import { normalizePanelSizes, validatePanelSizes } from './splitViewUtils'

/**
 * Props for useSplitViewLogic hook
 */
interface UseSplitViewLogicProps {
  config: SplitViewConfig
  onPanelResize?: (panelId: string, newSize: number) => void
  onClose?: (splitViewId: string) => void
  resizable?: boolean
  minPanelSize?: number
  maxPanelSize?: number
}

/**
 * Hook for managing split view logic
 */
export const useSplitViewLogic = ({
  config,
  onPanelResize,
  onClose,
  resizable = true,
  minPanelSize = 20,
  maxPanelSize = 80,
}: UseSplitViewLogicProps) => {
  // Container ref for resize calculations
  const containerRef = useRef<HTMLDivElement>(null)

  // Local panel state (for optimistic updates during resize)
  const [panels, setPanels] = useState<SplitPanel[]>(config.panels)

  // Sync with config changes
  useEffect(() => {
    setPanels(config.panels)
  }, [config.panels])

  /**
   * Handle panel resize completion
   */
  const handlePanelResize = useCallback(
    (newSizes: number[]) => {
      // Validate sizes
      if (!validatePanelSizes(newSizes, minPanelSize, maxPanelSize)) {
        console.warn('Invalid panel sizes:', newSizes)
        return
      }

      // Normalize sizes
      const normalizedSizes = normalizePanelSizes(newSizes)

      // Update local state
      setPanels((prevPanels) =>
        prevPanels.map((panel, index) => ({
          ...panel,
          size: normalizedSizes[index] || panel.size,
        }))
      )

      // Notify parent for each panel
      panels.forEach((panel, index) => {
        if (normalizedSizes[index] !== undefined && normalizedSizes[index] !== panel.size) {
          onPanelResize?.(panel.id, normalizedSizes[index])
        }
      })
    },
    [panels, minPanelSize, maxPanelSize, onPanelResize]
  )

  /**
   * Handle optimistic resize updates during drag
   */
  const handleResizeMove = useCallback((newSizes: number[] | null) => {
    if (newSizes === null) return

    // Optimistically update UI
    setPanels((prevPanels) =>
      prevPanels.map((panel, index) => ({
        ...panel,
        size: newSizes[index] || panel.size,
      }))
    )
  }, [])

  // Resize hook
  const { resizeState, handleResizeStart, handleResizeMove: calculateResize, handleResizeEnd, handleResizeCancel } = useSplitViewResize(
    containerRef,
    panels,
    config.orientation,
    handlePanelResize,
    minPanelSize,
    maxPanelSize
  )

  /**
   * Handle resize movement with optimistic updates
   */
  const onResizeMove = useCallback(
    (_panelIndex: number, delta: number) => {
      const newSizes = calculateResize(delta)
      handleResizeMove(newSizes)
    },
    [calculateResize, handleResizeMove]
  )

  /**
   * Handle close button click
   */
  const handleClose = useCallback(() => {
    onClose?.(config.id)
  }, [config.id, onClose])

  /**
   * Handle keyboard shortcuts during resize
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (resizeState.isResizing && e.key === 'Escape') {
        handleResizeCancel()
      }
    }

    if (resizeState.isResizing) {
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [resizeState.isResizing, handleResizeCancel])

  /**
   * Prevent text selection during resize
   */
  useEffect(() => {
    if (resizeState.isResizing) {
      document.body.style.userSelect = 'none'
      document.body.style.cursor = config.orientation === 'vertical' ? 'col-resize' : 'row-resize'
    } else {
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }

    return () => {
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }
  }, [resizeState.isResizing, config.orientation])

  return {
    containerRef,
    panels,
    resizeState,
    resizable,
    handlers: {
      onResizeStart: handleResizeStart,
      onResizeMove,
      onResizeEnd: handleResizeEnd,
      onClose: handleClose,
    },
  }
}
