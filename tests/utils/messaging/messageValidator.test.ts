/**
 * Message Validator Tests
 */

import { describe, it, expect } from 'vitest'
import {
  isValidMessage,
  isValidMessageType,
  validateMessage,
} from '@/utils/messaging/messageValidator'
import type { TabMessage } from '@/types/messages'

describe('messageValidator', () => {
  describe('isValidMessage', () => {
    it('should validate correct message structure', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      expect(isValidMessage(message)).toBe(true)
    })

    it('should reject null or undefined', () => {
      expect(isValidMessage(null)).toBe(false)
      expect(isValidMessage(undefined)).toBe(false)
    })

    it('should reject non-object values', () => {
      expect(isValidMessage('string')).toBe(false)
      expect(isValidMessage(123)).toBe(false)
      expect(isValidMessage(true)).toBe(false)
    })

    it('should reject messages without required fields', () => {
      expect(isValidMessage({ type: 'INIT' })).toBe(false)
      expect(isValidMessage({ type: 'INIT', tabId: 'tab1' })).toBe(false)
      expect(isValidMessage({ type: 'INIT', tabId: 'tab1', timestamp: Date.now() })).toBe(false)
    })

    it('should reject messages with wrong field types', () => {
      expect(
        isValidMessage({
          type: 123,
          tabId: 'tab1',
          timestamp: Date.now(),
          messageId: 'msg1',
        })
      ).toBe(false)

      expect(
        isValidMessage({
          type: 'INIT',
          tabId: 123,
          timestamp: Date.now(),
          messageId: 'msg1',
        })
      ).toBe(false)

      expect(
        isValidMessage({
          type: 'INIT',
          tabId: 'tab1',
          timestamp: 'not-a-number',
          messageId: 'msg1',
        })
      ).toBe(false)
    })

    it('should accept messages with optional fields', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
        payload: { data: 'test' },
        requiresResponse: true,
        correlationId: 'parent-msg',
      }

      expect(isValidMessage(message)).toBe(true)
    })
  })

  describe('isValidMessageType', () => {
    it('should validate known message types', () => {
      expect(isValidMessageType('INIT')).toBe(true)
      expect(isValidMessageType('READY')).toBe(true)
      expect(isValidMessageType('UPDATE_TOKEN')).toBe(true)
      expect(isValidMessageType('LOCK_TAB')).toBe(true)
      expect(isValidMessageType('UNLOCK_TAB')).toBe(true)
      expect(isValidMessageType('PING')).toBe(true)
      expect(isValidMessageType('PONG')).toBe(true)
    })

    it('should reject unknown message types', () => {
      expect(isValidMessageType('UNKNOWN_TYPE')).toBe(false)
      expect(isValidMessageType('invalid')).toBe(false)
      expect(isValidMessageType('')).toBe(false)
    })
  })

  describe('validateMessage', () => {
    it('should return valid message with all fields correct', () => {
      const message: TabMessage = {
        type: 'READY',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
        payload: { appName: 'Test App', version: '1.0.0' },
      }

      const result = validateMessage(message)
      expect(result.valid).toBe(true)
      expect(result.message).toEqual(message)
      expect(result.error).toBeUndefined()
    })

    it('should reject message with invalid structure', () => {
      const message = {
        type: 'INIT',
        // Missing required fields
      }

      const result = validateMessage(message)
      expect(result.valid).toBe(false)
      expect(result.message).toBeUndefined()
      expect(result.error).toBe('Invalid message structure')
    })

    it('should reject message with unknown type', () => {
      const message = {
        type: 'UNKNOWN_TYPE',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      const result = validateMessage(message)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('Unknown message type')
    })

    it('should reject null or undefined', () => {
      expect(validateMessage(null).valid).toBe(false)
      expect(validateMessage(undefined).valid).toBe(false)
    })

    it('should validate all standard message types', () => {
      const messageTypes = [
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

      messageTypes.forEach((type) => {
        const message = {
          type,
          tabId: 'tab1',
          timestamp: Date.now(),
          messageId: 'msg1',
        }

        const result = validateMessage(message)
        expect(result.valid).toBe(true)
        expect(result.message?.type).toBe(type)
      })
    })
  })
})
