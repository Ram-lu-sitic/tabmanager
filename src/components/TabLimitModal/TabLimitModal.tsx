/**
 * TabLimitModal Component
 * Blocking modal shown when tab limit is reached (100%)
 */

import { type FC, memo, useCallback, useEffect } from 'react'
import type { TabLimitModalProps } from './types'
import './TabLimitModal.css'

export const TabLimitModal: FC<TabLimitModalProps> = memo(({ max, onClose, className = '' }) => {
  const handleClose = useCallback(() => {
    onClose()
  }, [onClose])

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleClose])

  return (
    // biome-ignore lint/a11y/useSemanticElements: <dialog> has limited browser support and styling issues
    <div className={`tab-limit-modal ${className}`} role="dialog" aria-modal="true">
      <div
        className="tab-limit-modal__backdrop"
        onClick={handleClose}
        onKeyDown={(e) => e.key === 'Enter' && handleClose()}
        role="button"
        tabIndex={-1}
        aria-label="Cerrar modal"
      />
      <div className="tab-limit-modal__content">
        <div className="tab-limit-modal__icon">🚫</div>
        <h2 className="tab-limit-modal__title">Límite de pestañas alcanzado</h2>
        <p className="tab-limit-modal__message">
          Has alcanzado el límite de <strong>{max} pestañas abiertas</strong>. Para abrir una nueva
          pestaña, debes cerrar algunas de las existentes.
        </p>
        <div className="tab-limit-modal__actions">
          <button type="button" className="tab-limit-modal__button" onClick={handleClose}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
})

TabLimitModal.displayName = 'TabLimitModal'
