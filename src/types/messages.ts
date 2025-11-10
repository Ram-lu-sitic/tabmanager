/**
 * PostMessage Type Definitions for TabManager
 */

// Direction of message flow
export type MessageDirection = 'to_iframe' | 'from_iframe'

// All available message types
export type MessageType =
  | 'INIT' // Layout → Iframe: Initialization with config
  | 'READY' // Iframe → Layout: Iframe is ready
  | 'UPDATE_TOKEN' // Layout → Iframe: Update auth token
  | 'REQUEST_DATA' // Iframe → Layout: Request data from layout
  | 'SEND_DATA' // Layout → Iframe: Send data to app
  | 'STATE_CHANGED' // Iframe → Layout: App state changed
  | 'NAVIGATION' // Iframe → Layout: Internal navigation occurred
  | 'ERROR' // Both: Report error
  | 'LOCK_TAB' // Iframe → Layout: Lock tab from sleeping/virtualizing
  | 'UNLOCK_TAB' // Iframe → Layout: Unlock tab
  | 'CAPTURE_STATE' // Layout → Iframe: Request metadata before virtualizing
  | 'RESTORE_STATE' // Layout → Iframe: Restore metadata after devirtualizing
  | 'PING' // Layout → Iframe: Check connection
  | 'PONG' // Iframe → Layout: Response to ping

// Base message interface
export interface TabMessage<T = unknown> {
  type: MessageType
  tabId: string
  payload?: T
  timestamp: number
  messageId: string // UUID for tracking
  requiresResponse?: boolean // If expects response
  correlationId?: string // For linking request/response
}

// Specific message types with typed payloads

export interface InitMessage
  extends TabMessage<{
    config?: Record<string, unknown>
    token?: string
  }> {
  type: 'INIT'
}

export interface ReadyMessage
  extends TabMessage<{
    appName: string
    version: string
  }> {
  type: 'READY'
}

export interface UpdateTokenMessage
  extends TabMessage<{
    token: string
  }> {
  type: 'UPDATE_TOKEN'
}

export interface RequestDataMessage
  extends TabMessage<{
    dataType: string
    params?: Record<string, unknown>
  }> {
  type: 'REQUEST_DATA'
}

export interface SendDataMessage
  extends TabMessage<{
    dataType: string
    data: unknown
  }> {
  type: 'SEND_DATA'
}

export interface StateChangedMessage
  extends TabMessage<{
    state: Record<string, unknown>
  }> {
  type: 'STATE_CHANGED'
}

export interface NavigationMessage
  extends TabMessage<{
    url: string
    title?: string
  }> {
  type: 'NAVIGATION'
}

export interface ErrorMessage
  extends TabMessage<{
    message: string
    code?: string
    stack?: string
  }> {
  type: 'ERROR'
}

export interface LockTabMessage
  extends TabMessage<{
    reason: string
    until?: number // Timestamp
  }> {
  type: 'LOCK_TAB'
}

export interface UnlockTabMessage extends TabMessage {
  type: 'UNLOCK_TAB'
}

export interface CaptureStateMessage extends TabMessage {
  type: 'CAPTURE_STATE'
}

export interface RestoreStateMessage
  extends TabMessage<{
    state: Record<string, unknown>
  }> {
  type: 'RESTORE_STATE'
}

export interface PingMessage extends TabMessage {
  type: 'PING'
}

export interface PongMessage extends TabMessage {
  type: 'PONG'
}

// Union type of all specific messages
export type AnyTabMessage =
  | InitMessage
  | ReadyMessage
  | UpdateTokenMessage
  | RequestDataMessage
  | SendDataMessage
  | StateChangedMessage
  | NavigationMessage
  | ErrorMessage
  | LockTabMessage
  | UnlockTabMessage
  | CaptureStateMessage
  | RestoreStateMessage
  | PingMessage
  | PongMessage

// Messaging configuration
export interface MessagingConfig {
  allowedOrigins: string[] // Whitelist of origins
  timeout: number // Default: 5000ms
  maxRetries: number // Default: 3
  enableQueue: boolean // Default: true
  enableAutoRestore: boolean // Default: true for virtualized tabs
  debug: boolean // Default: false
}

// Result of sending a message
export interface MessageResult {
  success: boolean
  messageId: string
  error?: string
  queued?: boolean // If queued due to virtualized tab
  restored?: boolean // If tab was auto-restored
}

// Callback types
export type MessageHandler<T = unknown> = (message: TabMessage<T>) => void | Promise<void>

export interface MessageSubscription {
  unsubscribe: () => void
}
