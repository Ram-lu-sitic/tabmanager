/**
 * Messaging Panel Component
 * Demo panel for testing PostMessage functionality
 */

import { useCallback, useEffect, useState } from 'react'
import { useTabStore } from '../src/store'
import { useIFrameMessaging } from '../src/hooks/useIFrameMessaging'
import type { TabMessage } from '../src/types/messages'
import './MessagingPanel.css'

export function MessagingPanel() {
  const tabs = useTabStore((state) => state.tabs)
  const activeTabId = useTabStore((state) => state.activeTabId)
  const lockedTabs = useTabStore((state) => state.lockedTabs)

  const [selectedTabId, setSelectedTabId] = useState<string>('')
  const [messageType, setMessageType] = useState<TabMessage['type']>('PING')
  const [messagePayload, setMessagePayload] = useState('')
  const [receivedMessages, setReceivedMessages] = useState<TabMessage[]>([])
  const [sendResult, setSendResult] = useState<string>('')

  // Initialize messaging
  const messaging = useIFrameMessaging({
    config: {
      allowedOrigins: ['*'],
      debug: true,
    },
    onMessage: (message: TabMessage) => {
      setReceivedMessages((prev) => [message, ...prev].slice(0, 10))
    },
  })

  // Auto-select active tab
  useEffect(() => {
    if (activeTabId && !selectedTabId) {
      setSelectedTabId(activeTabId)
    }
  }, [activeTabId, selectedTabId])

  const parseMessagePayload = (payloadString: string): unknown => {
    if (!payloadString.trim()) return undefined

    try {
      return JSON.parse(payloadString)
    } catch {
      return { data: payloadString }
    }
  }

  const handleSendResult = (result: any, tabId: string) => {
    if (result.success) {
      setSendResult(
        `✅ Sent to ${tabId} ${result.queued ? '(queued)' : ''} ${result.restored ? '(tab restored)' : ''}`
      )
    } else {
      setSendResult(`❌ Error: ${result.error}`)
    }
    setTimeout(() => setSendResult(''), 3000)
  }

  const handleSendMessage = useCallback(async () => {
    if (!selectedTabId) {
      setSendResult('❌ No tab selected')
      return
    }

    const payload = parseMessagePayload(messagePayload)
    const result = await messaging.sendMessage(selectedTabId, {
      type: messageType,
      payload,
    })

    handleSendResult(result, selectedTabId)
  }, [selectedTabId, messageType, messagePayload, messaging])

  const handleQuickMessage = useCallback((type: TabMessage['type'], payload?: unknown) => {
    setMessageType(type)
    setMessagePayload(payload ? JSON.stringify(payload, null, 2) : '')
  }, [])

  const clearMessages = useCallback(() => {
    setReceivedMessages([])
  }, [])

  return (
    <div className="messaging-panel">
      <div className="messaging-panel__header">
        <h3 className="messaging-panel__title">📡 PostMessage Testing</h3>
      </div>

      <div className="messaging-panel__section">
        <h4 className="messaging-panel__section-title">Send Message</h4>

        <div className="messaging-panel__field">
          <label htmlFor="target-tab-select" className="messaging-panel__label">
            Target Tab:
          </label>
          <select
            id="target-tab-select"
            className="messaging-panel__select"
            value={selectedTabId}
            onChange={(e) => setSelectedTabId(e.target.value)}
          >
            <option value="">Select a tab...</option>
            {tabs.map((tab) => (
              <option key={tab.id} value={tab.id}>
                {tab.title} {tab.virtualized ? '(virtualized)' : ''}{' '}
                {lockedTabs.has(tab.id) ? '🔒' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="messaging-panel__field">
          <label htmlFor="messageTypeSelect" className="messaging-panel__label">
            Message Type:
          </label>
          <select
            id="messageTypeSelect"
            className="messaging-panel__select"
            value={messageType}
            onChange={(e) => setMessageType(e.target.value as TabMessage['type'])}
          >
            <option value="PING">PING</option>
            <option value="UPDATE_TOKEN">UPDATE_TOKEN</option>
            <option value="SEND_DATA">SEND_DATA</option>
            <option value="REQUEST_DATA">REQUEST_DATA</option>
            <option value="CAPTURE_STATE">CAPTURE_STATE</option>
            <option value="RESTORE_STATE">RESTORE_STATE</option>
          </select>
        </div>

        <div className="messaging-panel__field">
          <label htmlFor="messagePayloadTextarea" className="messaging-panel__label">
            Payload (JSON):
          </label>
          <textarea
            id="messagePayloadTextarea"
            className="messaging-panel__textarea"
            value={messagePayload}
            onChange={(e) => setMessagePayload(e.target.value)}
            placeholder='{"key": "value"}'
            rows={3}
          />
        </div>

        <div className="messaging-panel__actions">
          <button
            type="button"
            className="messaging-panel__button messaging-panel__button--primary"
            onClick={handleSendMessage}
            disabled={!selectedTabId}
          >
            Send Message
          </button>
        </div>

        {sendResult && <div className="messaging-panel__result">{sendResult}</div>}

        <div className="messaging-panel__quick-actions">
          <h5 className="messaging-panel__quick-title">Quick Messages:</h5>
          <div className="messaging-panel__quick-buttons">
            <button
              type="button"
              className="messaging-panel__quick-button"
              onClick={() => handleQuickMessage('PING')}
            >
              Ping
            </button>
            <button
              type="button"
              className="messaging-panel__quick-button"
              onClick={() => handleQuickMessage('UPDATE_TOKEN', { token: 'new-token-123' })}
            >
              Update Token
            </button>
            <button
              type="button"
              className="messaging-panel__quick-button"
              onClick={() =>
                handleQuickMessage('SEND_DATA', { type: 'user', data: { name: 'John' } })
              }
            >
              Send Data
            </button>
          </div>
        </div>
      </div>

      <div className="messaging-panel__section">
        <div className="messaging-panel__section-header">
          <h4 className="messaging-panel__section-title">Received Messages</h4>
          <button type="button" className="messaging-panel__clear-button" onClick={clearMessages}>
            Clear
          </button>
        </div>

        <div className="messaging-panel__messages">
          {receivedMessages.length === 0 ? (
            <div className="messaging-panel__empty">No messages received yet</div>
          ) : (
            receivedMessages.map((msg, idx) => (
              <div key={idx} className="messaging-panel__message">
                <div className="messaging-panel__message-header">
                  <span className="messaging-panel__message-type">{msg.type}</span>
                  <span className="messaging-panel__message-tab">Tab: {msg.tabId}</span>
                  <span className="messaging-panel__message-time">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                {msg.payload != null && (
                  <pre className="messaging-panel__message-payload">
                    {typeof msg.payload === 'object' && msg.payload !== null
                      ? JSON.stringify(msg.payload, null, 2)
                      : String(msg.payload)}
                  </pre>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="messaging-panel__section">
        <h4 className="messaging-panel__section-title">Connection Status</h4>
        <div className="messaging-panel__connections">
          {tabs.map((tab) => (
            <div key={tab.id} className="messaging-panel__connection">
              <span className="messaging-panel__connection-icon">
                {messaging.isConnected(tab.id) ? '🟢' : '🔴'}
              </span>
              <span className="messaging-panel__connection-name">{tab.title}</span>
              {lockedTabs.has(tab.id) && (
                <span className="messaging-panel__connection-badge">🔒 Locked</span>
              )}
              {messaging.getQueueSize(tab.id) > 0 && (
                <span className="messaging-panel__connection-badge">
                  📬 {messaging.getQueueSize(tab.id)} queued
                </span>
              )}
            </div>
          ))}
          {tabs.length === 0 && <div className="messaging-panel__empty">No tabs open</div>}
        </div>
      </div>
    </div>
  )
}
