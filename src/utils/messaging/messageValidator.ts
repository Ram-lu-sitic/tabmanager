/**
 * Message Validation Utilities
 * Validates message structure and type
 */

import type { TabMessage, MessageType } from '@/types/messages'

/**
 * Validates the basic structure of a message
 */
export const isValidMessage = (data: unknown): data is TabMessage => {
  if (!data || typeof data !== 'object') {
    return false
  }

  const msg = data as Partial<TabMessage>

  return (
    typeof msg.type === 'string' &&
    typeof msg.tabId === 'string' &&
    typeof msg.timestamp === 'number' &&
    typeof msg.messageId === 'string'
  )
}

/**
 * All valid message types
 */
const VALID_MESSAGE_TYPES: MessageType[] = [
  'INIT',
  'READY',
  'UPDATE_TOKEN',
  'REQUEST_DATA',
  'SEND_DATA',
  'STATE_CHANGED',
  'NAVIGATION',
  'ERROR',
  'LOCK_TAB',
  'UNLOCK_TAB',
  'CAPTURE_STATE',
  'RESTORE_STATE',
  'PING',
  'PONG',
]

/**
 * Validates that a message type is known
 */
export const isValidMessageType = (type: string): type is MessageType => {
  return VALID_MESSAGE_TYPES.includes(type as MessageType)
}

/**
 * Complete message validation
 */
export const validateMessage = (
  data: unknown
): { valid: boolean; message?: TabMessage; error?: string } => {
  if (!isValidMessage(data)) {
    return { valid: false, error: 'Invalid message structure' }
  }

  if (!isValidMessageType(data.type)) {
    return { valid: false, error: `Unknown message type: ${data.type}` }
  }

  return { valid: true, message: data }
}
