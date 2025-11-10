/**
 * useIFrameMessaging Hook
 * PostMessage communication between TabManager and iframes
 */

import { useEffect, useRef, useCallback } from 'react'
import { useTabStore } from '@/store'
import type {
  TabMessage,
  MessageType,
  MessageHandler,
  MessageSubscription,
  MessagingConfig,
  MessageResult,
} from '@/types/messages'
import { validateMessage } from '@/utils/messaging/messageValidator'
import { validateMessageOrigin } from '@/utils/messaging/originValidator'
import { MessageQueue } from '@/utils/messaging/messageQueue'
import { RetryHandler } from '@/utils/messaging/retryHandler'

const DEFAULT_CONFIG: MessagingConfig = {
  allowedOrigins: ['*'], // In production should be specific
  timeout: 5000,
  maxRetries: 3,
  enableQueue: true,
  enableAutoRestore: true,
  debug: false,
}

export interface UseIFrameMessagingOptions {
  config?: Partial<MessagingConfig>
  onMessage?: MessageHandler
}

export interface UseIFrameMessagingReturn {
  sendMessage: (
    tabId: string,
    message: Omit<TabMessage, 'tabId' | 'messageId' | 'timestamp'>
  ) => Promise<MessageResult>
  subscribe: (type: MessageType, handler: MessageHandler) => MessageSubscription
  unsubscribeAll: () => void
  isConnected: (tabId: string) => boolean
  getQueueSize: (tabId: string) => number
  registerIframe: (tabId: string, iframe: HTMLIFrameElement | null) => void
  unregisterIframe: (tabId: string) => void
}

/**
 * Generate unique message ID
 */
const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useIFrameMessaging = (
  options: UseIFrameMessagingOptions = {}
): UseIFrameMessagingReturn => {
  const config = { ...DEFAULT_CONFIG, ...options.config }

  const messageQueue = useRef(new MessageQueue())
  const retryHandler = useRef(new RetryHandler())
  const subscribers = useRef<Map<MessageType, Set<MessageHandler>>>(new Map())
  const iframeRefs = useRef<Map<string, HTMLIFrameElement>>(new Map())
  const connectedTabs = useRef<Set<string>>(new Set())

  const tabs = useTabStore((state) => state.tabs)
  const devirtualizeTab = useTabStore((state) => state.devirtualizeTab)

  /**
   * Handles incoming message from iframe
   */
  const handleIncomingMessage = useCallback(
    (event: MessageEvent) => {
      // Validate origin
      const originValidation = validateMessageOrigin(event, config)
      if (!originValidation.valid) {
        if (config.debug) {
          console.warn('[IFrameMessaging] Invalid origin:', originValidation.error)
        }
        return
      }

      // Validate structure
      const validation = validateMessage(event.data)
      if (!validation.valid || !validation.message) {
        if (config.debug) {
          console.warn('[IFrameMessaging] Invalid message:', validation.error)
        }
        return
      }

      const message = validation.message

      // Mark tab as connected
      if (message.type === 'READY') {
        connectedTabs.current.add(message.tabId)
      }

      // Call global handler
      options.onMessage?.(message)

      // Call type-specific subscribers
      const handlers = subscribers.current.get(message.type)
      if (handlers) {
        handlers.forEach((handler) => {
          try {
            handler(message)
          } catch (error) {
            console.error('[IFrameMessaging] Handler error:', error)
          }
        })
      }

      if (config.debug) {
        console.log('[IFrameMessaging] Received:', message)
      }
    },
    [config, options]
  )

  /**
   * Sends message to iframe
   */
  const sendMessage = useCallback(
    async (
      tabId: string,
      message: Omit<TabMessage, 'tabId' | 'messageId' | 'timestamp'>
    ): Promise<MessageResult> => {
      const tab = tabs.find((t) => t.id === tabId)

      if (!tab) {
        return {
          success: false,
          messageId: '',
          error: `Tab ${tabId} not found`,
        }
      }

      // Build complete message
      const fullMessage: TabMessage = {
        ...message,
        tabId,
        messageId: generateMessageId(),
        timestamp: Date.now(),
      }

      // If tab is virtualized and auto-restore is enabled
      if (tab.virtualized && config.enableAutoRestore) {
        // Devirtualize the tab
        devirtualizeTab(tabId)

        // Queue message if enabled
        if (config.enableQueue) {
          return new Promise((resolve) => {
            messageQueue.current.enqueue(tabId, fullMessage, resolve, (error) =>
              resolve({
                success: false,
                messageId: fullMessage.messageId,
                error: error.message,
              })
            )

            // Return immediate result indicating queued
            resolve({
              success: true,
              messageId: fullMessage.messageId,
              queued: true,
              restored: true,
            })
          })
        }
      }

      // Send message
      const iframe = iframeRefs.current.get(tabId)

      if (!iframe || !iframe.contentWindow) {
        return {
          success: false,
          messageId: fullMessage.messageId,
          error: 'Iframe not available',
        }
      }

      const sendFn = async (): Promise<MessageResult> => {
        try {
          iframe.contentWindow!.postMessage(fullMessage, '*')

          return {
            success: true,
            messageId: fullMessage.messageId,
          }
        } catch (error) {
          return {
            success: false,
            messageId: fullMessage.messageId,
            error: (error as Error).message,
          }
        }
      }

      // Send with retries
      const result = await retryHandler.current.sendWithRetry(sendFn, {
        maxRetries: config.maxRetries,
        timeout: config.timeout,
        backoff: true,
      })

      if (config.debug) {
        console.log('[IFrameMessaging] Sent:', fullMessage, 'Result:', result)
      }

      return result
    },
    [tabs, config, devirtualizeTab]
  )

  /**
   * Subscribe to message type
   */
  const subscribe = useCallback(
    (type: MessageType, handler: MessageHandler): MessageSubscription => {
      const handlers = subscribers.current.get(type) || new Set()
      handlers.add(handler)
      subscribers.current.set(type, handlers)

      return {
        unsubscribe: () => {
          const handlers = subscribers.current.get(type)
          if (handlers) {
            handlers.delete(handler)
            if (handlers.size === 0) {
              subscribers.current.delete(type)
            }
          }
        },
      }
    },
    []
  )

  /**
   * Unsubscribe all
   */
  const unsubscribeAll = useCallback(() => {
    subscribers.current.clear()
  }, [])

  /**
   * Check if tab is connected
   */
  const isConnected = useCallback((tabId: string): boolean => {
    return connectedTabs.current.has(tabId)
  }, [])

  /**
   * Get queue size
   */
  const getQueueSize = useCallback((tabId: string): number => {
    return messageQueue.current.getQueueSize(tabId)
  }, [])

  /**
   * Register iframe reference
   */
  const registerIframe = useCallback((tabId: string, iframe: HTMLIFrameElement | null) => {
    if (iframe) {
      iframeRefs.current.set(tabId, iframe)
      if (config.debug) {
        console.log(`[IFrameMessaging] Registered iframe for tab: ${tabId}`)
      }
    }
  }, [config.debug])

  /**
   * Unregister iframe reference
   */
  const unregisterIframe = useCallback((tabId: string) => {
    iframeRefs.current.delete(tabId)
    connectedTabs.current.delete(tabId)
    if (config.debug) {
      console.log(`[IFrameMessaging] Unregistered iframe for tab: ${tabId}`)
    }
  }, [config.debug])

  /**
   * Process queue after devirtualization
   */
  useEffect(() => {
    tabs.forEach((tab) => {
      // If tab went from virtualized to active, process queue
      if (!tab.virtualized && messageQueue.current.hasMessages(tab.id)) {
        const queued = messageQueue.current.dequeue(tab.id)

        queued.forEach(async ({ message, resolve }) => {
          const result = await sendMessage(tab.id, message)
          resolve(result)
        })
      }
    })
  }, [tabs, sendMessage])

  /**
   * Message listener
   */
  useEffect(() => {
    window.addEventListener('message', handleIncomingMessage)

    return () => {
      window.removeEventListener('message', handleIncomingMessage)
      messageQueue.current.clearAll()
      unsubscribeAll()
    }
  }, [handleIncomingMessage, unsubscribeAll])

  return {
    sendMessage,
    subscribe,
    unsubscribeAll,
    isConnected,
    getQueueSize,
    registerIframe,
    unregisterIframe,
  }
}
