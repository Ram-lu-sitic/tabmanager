/**
 * Messaging Utilities
 * Helper functions for creating and managing messages
 */

import type { TabMessage } from '@/types/messages'

/**
 * Generates a unique ID for a message
 */
export const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Creates a basic message
 */
export const createMessage = <T = unknown>(
  type: TabMessage['type'],
  tabId: string,
  payload?: T
): TabMessage<T> => {
  return {
    type,
    tabId,
    payload,
    timestamp: Date.now(),
    messageId: generateMessageId(),
  }
}

/**
 * Checks if a message requires a response
 */
export const requiresResponse = (message: TabMessage): boolean => {
  return message.requiresResponse === true
}

/**
 * Creates a response message
 */
export const createResponse = <T = unknown>(
  originalMessage: TabMessage,
  payload?: T
): TabMessage<T> => {
  return {
    type: originalMessage.type,
    tabId: originalMessage.tabId,
    payload,
    timestamp: Date.now(),
    messageId: generateMessageId(),
    correlationId: originalMessage.messageId,
  }
}

/**
 * Checks if a message is a response to another
 */
export const isResponseTo = (message: TabMessage, originalMessageId: string): boolean => {
  return message.correlationId === originalMessageId
}
