/**
 * IFrame Lifecycle Hook
 * Manages iframe load/error events, updates tab state, and handles messaging
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTabStore } from '../../store'
import { useIFrameMessaging } from '../../hooks/useIFrameMessaging'

export interface IFrameLifecycleReturn {
  iframeRef: React.RefCallback<HTMLIFrameElement>
  isLoading: boolean
  hasError: boolean
  errorMessage: string | null
}

/**
 * Hook that manages the lifecycle of an iframe
 * Handles load and error events, updates tab state in store
 */
export function useIFrameLifecycle(tabId: string, url: string): IFrameLifecycleReturn {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const iframeElementRef = useRef<HTMLIFrameElement | null>(null)

  // Get store actions
  const updateTab = useTabStore((state) => state.updateTab)
  const lockTab = useTabStore((state) => state.lockTab)
  const unlockTab = useTabStore((state) => state.unlockTab)

  // Get current tab state directly with a specific selector that will trigger re-render
  const currentTab = useTabStore((state) => state.tabs.find((tab) => tab.id === tabId))
  const isLoading = currentTab?.loading ?? true
  const hasError = currentTab?.error ?? false

  // Initialize messaging
  const messaging = useIFrameMessaging({
    config: {
      allowedOrigins: ['*'], // TODO: Configure from tab config
      debug: import.meta.env.DEV,
    },
  })

  /**
   * Handle iframe load success
   */
  const handleLoad = useCallback(async () => {
    updateTab(tabId, {
      loading: false,
      error: false,
    })
    setErrorMessage(null)

    // Send INIT message to iframe
    await messaging.sendMessage(tabId, {
      type: 'INIT',
      payload: {
        config: currentTab?.config,
        // TODO: Get auth token from context
        token: undefined,
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId])

  /**
   * Handle iframe load error
   */
  const handleError = useCallback(() => {
    updateTab(tabId, {
      loading: false,
      error: true,
    })
    setErrorMessage(`Failed to load: ${url}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId, url])

  /**
   * Callback ref to handle iframe mount/unmount
   */
  const setIframeRef = useCallback(
    (element: HTMLIFrameElement | null) => {
      // Store in both refs
      iframeRef.current = element
      iframeElementRef.current = element

      if (element) {
        // Register iframe with messaging system
        messaging.registerIframe(tabId, element)

        // Set loading state initially
        updateTab(tabId, { loading: true, error: false })

        // Add event listeners
        element.addEventListener('load', handleLoad)
        element.addEventListener('error', handleError)
      } else {
        // Cleanup when element is removed
        if (iframeElementRef.current) {
          iframeElementRef.current.removeEventListener('load', handleLoad)
          iframeElementRef.current.removeEventListener('error', handleError)
        }
        messaging.unregisterIframe(tabId)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tabId]
  )

  /**
   * Handle URL changes (re-load iframe)
   */
  useEffect(() => {
    if (iframeElementRef.current && iframeElementRef.current.src !== url) {
      updateTab(tabId, { loading: true, error: false })
      setErrorMessage(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, tabId])

  /**
   * Subscribe to messaging events
   */
  useEffect(() => {
    // Subscribe to LOCK_TAB messages
    const lockSubscription = messaging.subscribe('LOCK_TAB', (message) => {
      if (message.tabId === tabId && message.payload) {
        const { reason } = message.payload as { reason: string }
        lockTab(tabId, reason)
      }
    })

    // Subscribe to UNLOCK_TAB messages
    const unlockSubscription = messaging.subscribe('UNLOCK_TAB', (message) => {
      if (message.tabId === tabId) {
        unlockTab(tabId)
      }
    })

    return () => {
      lockSubscription.unsubscribe()
      unlockSubscription.unsubscribe()
    }
  }, [messaging, tabId, lockTab, unlockTab])

  return {
    iframeRef: setIframeRef,
    isLoading,
    hasError,
    errorMessage,
  }
}
