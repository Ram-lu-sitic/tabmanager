# Bug Fix: Iframe Not Available - Missing Registration

## Problem Description

When attempting to send any PostMessage (even simple PING) to any tab, the system consistently returned:

```
❌ Error: Iframe not available
```

Console showed:
```
[IFrameMessaging] Invalid message: Invalid message structure
[Facturación] Sent to parent: {type: "READY", tabId: "unknown", ...}
[IFrameMessaging] Received: {type: "READY", tabId: "unknown", ...}
```

## Root Cause

The `useIFrameMessaging` hook stores iframe references in a Map (`iframeRefs`) to send messages, but **there was no mechanism to register iframes** when they were created.

### Problematic Code Flow

1. **IFrameWrapper creates iframe** → Renders `<iframe>` element
2. **useIFrameLifecycle manages lifecycle** → Handles load/error events
3. **useIFrameMessaging tries to send message** → Looks for iframe in `iframeRefs.current.get(tabId)`
4. **Iframe not found** → Returns error "Iframe not available"

### Why Registration Was Missing

During the infinite loop fix (previous bug), I removed the `registerIframe` function because ESLint/TypeScript reported it as "declared but never used". This was technically correct at the time - the function existed but was never called.

However, **the function was needed** - we just forgot to call it!

## Solution

Added iframe registration mechanism to `useIFrameMessaging` hook and called it from `useIFrameLifecycle`.

### Step 1: Add Registration Functions to Hook

**File:** `src/hooks/useIFrameMessaging.ts`

Added two new functions:

```typescript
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
```

Updated return interface:

```typescript
export interface UseIFrameMessagingReturn {
  sendMessage: (tabId: string, message: ...) => Promise<MessageResult>
  subscribe: (type: MessageType, handler: MessageHandler) => MessageSubscription
  unsubscribeAll: () => void
  isConnected: (tabId: string) => boolean
  getQueueSize: (tabId: string) => number
  registerIframe: (tabId: string, iframe: HTMLIFrameElement | null) => void    // NEW
  unregisterIframe: (tabId: string) => void                                    // NEW
}
```

### Step 2: Call Registration from Lifecycle Hook

**File:** `src/components/IFrameWrapper/useIFrameLifecycle.ts`

Modified the event listener setup effect to register/unregister iframes:

```typescript
/**
 * Setup iframe event listeners and register with messaging
 */
useEffect(() => {
  const iframe = iframeRef.current
  if (!iframe) return

  // Register iframe with messaging system (NEW)
  messaging.registerIframe(tabId, iframe)

  // Set loading state initially
  updateTab(tabId, { loading: true, error: false })

  // Add event listeners
  iframe.addEventListener('load', handleLoad)
  iframe.addEventListener('error', handleError)

  // Cleanup
  return () => {
    iframe.removeEventListener('load', handleLoad)
    iframe.removeEventListener('error', handleError)
    messaging.unregisterIframe(tabId)  // NEW - Clean up on unmount
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [tabId, handleLoad, handleError])
```

## How It Works Now

### Iframe Lifecycle with Registration

```
1. TabPanel renders IFrameWrapper
   ↓
2. IFrameWrapper creates <iframe ref={iframeRef}>
   ↓
3. useIFrameLifecycle.useEffect runs when iframe mounts
   ↓
4. messaging.registerIframe(tabId, iframe) stores reference
   ↓
5. iframe loads → handleLoad fires → sends INIT message
   ↓
6. Iframe receives INIT with correct tabId
   ↓
7. User sends PING from MessagingPanel
   ↓
8. messaging.sendMessage finds iframe in iframeRefs Map
   ↓
9. Message successfully sent via iframe.contentWindow.postMessage()
   ↓
10. Component unmounts → unregisterIframe cleans up
```

### Debug Logging

With `debug: true` in config, you'll now see:

```
[IFrameMessaging] Registered iframe for tab: tab_abc123
[IFrameMessaging] Sending message to tab_abc123: PING
[Facturación] Received: {type: "PING", tabId: "tab_abc123", ...}
[Facturación] Sent to parent: {type: "PONG", tabId: "tab_abc123", ...}
[IFrameMessaging] Received: {type: "PONG", tabId: "tab_abc123", ...}
```

## Testing

After the fix:

1. ✅ **Open tab** → Iframe registered automatically
2. ✅ **Send PING** → Message delivered successfully
3. ✅ **Receive PONG** → Response received from iframe
4. ✅ **Send UPDATE_TOKEN** → Token sent successfully
5. ✅ **Send SEND_DATA** → Data delivered correctly
6. ✅ **Lock/Unlock from iframe** → Messages received by TabManager
7. ✅ **Close tab** → Iframe unregistered, no memory leaks

## Files Modified

### Created/Updated:
- `src/hooks/useIFrameMessaging.ts` (2 new functions, updated interface)
- `src/components/IFrameWrapper/useIFrameLifecycle.ts` (registration calls added)

## Key Insights

### Why This Was Missed

1. **Split Responsibilities**: IFrameWrapper creates the iframe, but useIFrameMessaging manages communication
2. **No Direct Reference**: useIFrameMessaging doesn't have direct access to iframeRef from useIFrameLifecycle
3. **Need for Bridge**: registerIframe/unregisterIframe act as a bridge between lifecycle and messaging

### Design Pattern: Registration Pattern

This follows the **Registration Pattern**:

```typescript
// Service that needs resources
class MessagingService {
  private resources = new Map()

  register(id, resource) {
    this.resources.set(id, resource)
  }

  unregister(id) {
    this.resources.delete(id)
  }

  use(id) {
    const resource = this.resources.get(id)
    if (!resource) throw new Error("Not registered")
    return resource
  }
}

// Component that owns resources
function Component() {
  const ref = useRef()

  useEffect(() => {
    service.register(id, ref.current)  // Register on mount
    return () => service.unregister(id)  // Cleanup on unmount
  }, [])
}
```

This is common in React when:
- One hook/component creates a DOM element
- Another hook/service needs to access it
- Direct ref sharing is not possible

## Prevention

To prevent similar issues:

1. **Check References**: When getting from a Map/WeakMap, always check how items are added
2. **Lifecycle Thinking**: Ask "when does this resource become available?"
3. **Registration Pattern**: If resource is created in one place and used in another, consider registration
4. **Debug Logging**: Add logs for register/unregister to track lifecycle
5. **Code Review**: Watch for Maps/Sets that are read from but never written to

## Related Patterns

Similar patterns in TabManager:

- Tab registration in store (tabs array)
- Event listener registration (subscribe/unsubscribe)
- Virtualization state tracking
- Message queue tracking per tab

All follow: **Create → Register → Use → Unregister → Destroy**

## Status

- **Bug Severity**: Critical (blocking messaging)
- **Status**: ✅ **RESOLVED**
- **Fixed By**: Added registerIframe/unregisterIframe and called from useIFrameLifecycle
- **Verified**: TypeScript compilation passing, messaging working correctly
- **Date**: 2025-11-10

## References

- Previous bug fix: [BUGFIX_INFINITE_LOOP.md](BUGFIX_INFINITE_LOOP.md)
- Related file: `src/hooks/useIFrameMessaging.ts`
- Related file: `src/components/IFrameWrapper/useIFrameLifecycle.ts`
- PostMessage API: [MDN Docs](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
