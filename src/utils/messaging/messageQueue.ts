/**
 * Message Queue for Virtualized Tabs
 * Queues messages for tabs that are virtualized until they are restored
 */

import type { TabMessage, MessageResult } from '@/types/messages'

interface QueuedMessage {
  message: TabMessage
  timestamp: number
  retries: number
  resolve: (result: MessageResult) => void
  reject: (error: Error) => void
}

/**
 * Message queue for virtualized tabs
 */
export class MessageQueue {
  private queues: Map<string, QueuedMessage[]> = new Map()
  private maxQueueSize = 50
  private maxAge = 60000 // 1 minute

  /**
   * Enqueues a message for a virtualized tab
   */
  enqueue(
    tabId: string,
    message: TabMessage,
    resolve: (result: MessageResult) => void,
    reject: (error: Error) => void
  ): void {
    const queue = this.queues.get(tabId) || []

    // Clean old messages
    const now = Date.now()
    const filtered = queue.filter((q) => now - q.timestamp < this.maxAge)

    // Limit queue size
    if (filtered.length >= this.maxQueueSize) {
      const oldest = filtered.shift()
      oldest?.reject(new Error('Message queue overflow'))
    }

    filtered.push({
      message,
      timestamp: now,
      retries: 0,
      resolve,
      reject,
    })

    this.queues.set(tabId, filtered)
  }

  /**
   * Dequeues and clears the queue for a tab
   */
  dequeue(tabId: string): QueuedMessage[] {
    const queue = this.queues.get(tabId) || []
    this.queues.delete(tabId)
    return queue
  }

  /**
   * Checks if there are queued messages for a tab
   */
  hasMessages(tabId: string): boolean {
    const queue = this.queues.get(tabId)
    return queue ? queue.length > 0 : false
  }

  /**
   * Gets the number of queued messages for a tab
   */
  getQueueSize(tabId: string): number {
    const queue = this.queues.get(tabId)
    return queue ? queue.length : 0
  }

  /**
   * Clears the queue for a specific tab
   */
  clear(tabId: string): void {
    const queue = this.queues.get(tabId) || []
    queue.forEach((q) => q.reject(new Error('Queue cleared')))
    this.queues.delete(tabId)
  }

  /**
   * Clears all queues
   */
  clearAll(): void {
    this.queues.forEach((queue) => {
      queue.forEach((q) => q.reject(new Error('All queues cleared')))
    })
    this.queues.clear()
  }
}
