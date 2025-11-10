/**
 * Message Queue Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { MessageQueue } from '@/utils/messaging/messageQueue'
import type { TabMessage, MessageResult } from '@/types/messages'

describe('MessageQueue', () => {
  let queue: MessageQueue
  const mockResolve = vi.fn<[MessageResult], void>()
  const mockReject = vi.fn<[Error], void>()

  beforeEach(() => {
    queue = new MessageQueue()
    mockResolve.mockClear()
    mockReject.mockClear()
  })

  describe('enqueue', () => {
    it('should enqueue message for a tab', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      queue.enqueue('tab1', message, mockResolve, mockReject)

      expect(queue.hasMessages('tab1')).toBe(true)
      expect(queue.getQueueSize('tab1')).toBe(1)
    })

    it('should enqueue multiple messages', () => {
      const message1: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      const message2: TabMessage = {
        type: 'UPDATE_TOKEN',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg2',
      }

      queue.enqueue('tab1', message1, mockResolve, mockReject)
      queue.enqueue('tab1', message2, mockResolve, mockReject)

      expect(queue.getQueueSize('tab1')).toBe(2)
    })

    it('should handle multiple tabs independently', () => {
      const message1: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      const message2: TabMessage = {
        type: 'INIT',
        tabId: 'tab2',
        timestamp: Date.now(),
        messageId: 'msg2',
      }

      queue.enqueue('tab1', message1, mockResolve, mockReject)
      queue.enqueue('tab2', message2, mockResolve, mockReject)

      expect(queue.getQueueSize('tab1')).toBe(1)
      expect(queue.getQueueSize('tab2')).toBe(1)
    })
  })

  describe('dequeue', () => {
    it('should dequeue all messages for a tab', () => {
      const message1: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      const message2: TabMessage = {
        type: 'UPDATE_TOKEN',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg2',
      }

      queue.enqueue('tab1', message1, mockResolve, mockReject)
      queue.enqueue('tab1', message2, mockResolve, mockReject)

      const messages = queue.dequeue('tab1')

      expect(messages).toHaveLength(2)
      expect(messages[0].message).toEqual(message1)
      expect(messages[1].message).toEqual(message2)
      expect(queue.hasMessages('tab1')).toBe(false)
    })

    it('should return empty array for tab with no messages', () => {
      const messages = queue.dequeue('tab1')
      expect(messages).toHaveLength(0)
    })

    it('should clear queue after dequeue', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      queue.enqueue('tab1', message, mockResolve, mockReject)
      queue.dequeue('tab1')

      expect(queue.hasMessages('tab1')).toBe(false)
      expect(queue.getQueueSize('tab1')).toBe(0)
    })
  })

  describe('hasMessages', () => {
    it('should return true when messages exist', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      queue.enqueue('tab1', message, mockResolve, mockReject)
      expect(queue.hasMessages('tab1')).toBe(true)
    })

    it('should return false when no messages exist', () => {
      expect(queue.hasMessages('tab1')).toBe(false)
    })

    it('should return false after dequeue', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      queue.enqueue('tab1', message, mockResolve, mockReject)
      queue.dequeue('tab1')

      expect(queue.hasMessages('tab1')).toBe(false)
    })
  })

  describe('getQueueSize', () => {
    it('should return 0 for empty queue', () => {
      expect(queue.getQueueSize('tab1')).toBe(0)
    })

    it('should return correct size for queue with messages', () => {
      const createMessage = (id: string): TabMessage => ({
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: id,
      })

      queue.enqueue('tab1', createMessage('msg1'), mockResolve, mockReject)
      expect(queue.getQueueSize('tab1')).toBe(1)

      queue.enqueue('tab1', createMessage('msg2'), mockResolve, mockReject)
      expect(queue.getQueueSize('tab1')).toBe(2)

      queue.enqueue('tab1', createMessage('msg3'), mockResolve, mockReject)
      expect(queue.getQueueSize('tab1')).toBe(3)
    })
  })

  describe('clear', () => {
    it('should clear queue for specific tab', () => {
      const message: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      queue.enqueue('tab1', message, mockResolve, mockReject)
      queue.clear('tab1')

      expect(queue.hasMessages('tab1')).toBe(false)
      expect(mockReject).toHaveBeenCalledWith(new Error('Queue cleared'))
    })

    it('should not affect other tabs', () => {
      const message1: TabMessage = {
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: 'msg1',
      }

      const message2: TabMessage = {
        type: 'INIT',
        tabId: 'tab2',
        timestamp: Date.now(),
        messageId: 'msg2',
      }

      queue.enqueue('tab1', message1, mockResolve, mockReject)
      queue.enqueue('tab2', message2, mockResolve, mockReject)

      queue.clear('tab1')

      expect(queue.hasMessages('tab1')).toBe(false)
      expect(queue.hasMessages('tab2')).toBe(true)
    })
  })

  describe('clearAll', () => {
    it('should clear all queues', () => {
      const createMessage = (tabId: string, msgId: string): TabMessage => ({
        type: 'INIT',
        tabId,
        timestamp: Date.now(),
        messageId: msgId,
      })

      queue.enqueue('tab1', createMessage('tab1', 'msg1'), mockResolve, mockReject)
      queue.enqueue('tab2', createMessage('tab2', 'msg2'), mockResolve, mockReject)
      queue.enqueue('tab3', createMessage('tab3', 'msg3'), mockResolve, mockReject)

      queue.clearAll()

      expect(queue.hasMessages('tab1')).toBe(false)
      expect(queue.hasMessages('tab2')).toBe(false)
      expect(queue.hasMessages('tab3')).toBe(false)
      expect(mockReject).toHaveBeenCalledTimes(3)
    })

    it('should call reject for all queued messages', () => {
      const createMessage = (id: string): TabMessage => ({
        type: 'INIT',
        tabId: 'tab1',
        timestamp: Date.now(),
        messageId: id,
      })

      queue.enqueue('tab1', createMessage('msg1'), mockResolve, mockReject)
      queue.enqueue('tab1', createMessage('msg2'), mockResolve, mockReject)

      queue.clearAll()

      expect(mockReject).toHaveBeenCalledTimes(2)
      expect(mockReject).toHaveBeenCalledWith(new Error('All queues cleared'))
    })
  })
})
