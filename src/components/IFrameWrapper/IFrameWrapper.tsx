/**
 * IFrameWrapper Component
 * Renders iframe with sandbox attributes and lifecycle management
 */

import type { IFrameWrapperProps } from './types'
import { useIFrameLifecycle } from './useIFrameLifecycle'
import './IFrameWrapper.css'

export function IFrameWrapper({ tabId, url, title, sandbox, className = '' }: IFrameWrapperProps) {
  const { iframeRef, isLoading, hasError, errorMessage } = useIFrameLifecycle(tabId, url)

  return (
    <div className={`iframe-wrapper ${className}`}>
      {/* Loading overlay */}
      {isLoading && (
        <div className="iframe-wrapper__loading">
          <div className="iframe-wrapper__spinner" />
          <p className="iframe-wrapper__loading-text">Loading {title}...</p>
        </div>
      )}

      {/* Error state */}
      {hasError && (
        <div className="iframe-wrapper__error">
          <div className="iframe-wrapper__error-icon">⚠️</div>
          <h3 className="iframe-wrapper__error-title">Failed to load</h3>
          <p className="iframe-wrapper__error-message">
            {errorMessage || 'Unable to load the application'}
          </p>
          <p className="iframe-wrapper__error-url">{url}</p>
        </div>
      )}

      {/* IFrame */}
      <iframe
        ref={iframeRef}
        src={url}
        title={title}
        sandbox={sandbox}
        className="iframe-wrapper__frame"
        style={{ display: isLoading || hasError ? 'none' : 'block' }}
      />
    </div>
  )
}
