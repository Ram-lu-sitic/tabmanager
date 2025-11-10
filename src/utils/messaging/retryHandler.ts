/**
 * Retry Handler for Message Sending
 * Handles retries with exponential backoff and timeout
 */

import type { MessageResult } from '@/types/messages'

interface RetryOptions {
  maxRetries: number
  timeout: number
  backoff?: boolean // Exponential backoff
}

/**
 * Handles message retries with timeout
 */
export class RetryHandler {
  /**
   * Sends a message with retry logic
   */
  async sendWithRetry(
    sendFn: () => Promise<MessageResult>,
    options: RetryOptions
  ): Promise<MessageResult> {
    let lastError: Error | undefined

    for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
      try {
        const result = await this.sendWithTimeout(sendFn, options.timeout)

        if (result.success) {
          return result
        }

        lastError = new Error(result.error || 'Send failed')
      } catch (error) {
        lastError = error as Error
      }

      // Don't retry if this is the last attempt
      if (attempt < options.maxRetries) {
        await this.delay(this.getBackoffDelay(attempt, options))
      }
    }

    return {
      success: false,
      messageId: '',
      error: lastError?.message || 'Max retries exceeded',
    }
  }

  /**
   * Sends with timeout
   */
  private async sendWithTimeout(
    sendFn: () => Promise<MessageResult>,
    timeout: number
  ): Promise<MessageResult> {
    return Promise.race([sendFn(), this.timeoutPromise(timeout)])
  }

  /**
   * Promise that rejects after timeout
   */
  private timeoutPromise(ms: number): Promise<MessageResult> {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Message timeout')), ms)
    })
  }

  /**
   * Calculates delay with exponential backoff
   */
  private getBackoffDelay(attempt: number, options: RetryOptions): number {
    if (!options.backoff) {
      return 100 // Fixed delay
    }

    return Math.min(1000 * Math.pow(2, attempt), 5000)
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}
