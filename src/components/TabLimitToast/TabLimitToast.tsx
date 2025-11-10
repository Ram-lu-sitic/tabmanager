/**
 * TabLimitToast Component
 * Warning toast shown when approaching tab limit (75%)
 */

import { type FC, memo, useCallback } from 'react'
import type { TabLimitToastProps } from './types'
import './TabLimitToast.css'

export const TabLimitToast: FC<TabLimitToastProps> = memo(
  ({ count, max, onClose, className = '' }) => {
    const handleClose = useCallback(() => {
      onClose?.()
    }, [onClose])

    return (
      <div className={`tab-limit-toast ${className}`} role="alert" aria-live="polite">
        <div className="tab-limit-toast__icon">⚠️</div>
        <div className="tab-limit-toast__content">
          <p className="tab-limit-toast__title">Acercándose al límite de pestañas</p>
          <p className="tab-limit-toast__message">
            Tienes {count} de {max} pestañas abiertas. Considera cerrar algunas para mejor
            rendimiento.
          </p>
        </div>
        <button
          type="button"
          className="tab-limit-toast__close"
          onClick={handleClose}
          aria-label="Cerrar notificación"
        >
          ✕
        </button>
      </div>
    )
  }
)

TabLimitToast.displayName = 'TabLimitToast'
