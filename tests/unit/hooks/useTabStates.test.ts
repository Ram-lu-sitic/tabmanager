/**
 * useTabStates Hook Tests
 */

import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useTabStates } from '../../../src/components/Tab/useTabStates'
import type { Tab } from '../../../src/types'

const createMockTab = (overrides?: Partial<Tab>): Tab => ({
  id: 'tab-1',
  url: 'https://example.com',
  title: 'Example Tab',
  pinned: false,
  sleeping: false,
  virtualized: false,
  lastActiveTime: Date.now(),
  loading: false,
  error: false,
  timestamp: Date.now(),
  ...overrides,
})

describe('useTabStates', () => {
  it('should return idle state for inactive tab', () => {
    const tab = createMockTab()
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('idle')
    expect(result.current.isActive).toBe(false)
  })

  it('should return active state for active tab', () => {
    const tab = createMockTab()
    const { result } = renderHook(() => useTabStates(tab, true))

    expect(result.current.state).toBe('active')
    expect(result.current.isActive).toBe(true)
  })

  it('should return loading state when tab is loading', () => {
    const tab = createMockTab({ loading: true })
    const { result } = renderHook(() => useTabStates(tab, true))

    expect(result.current.state).toBe('loading')
    expect(result.current.isLoading).toBe(true)
  })

  it('should return error state when tab has error', () => {
    const tab = createMockTab({ error: true })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('error')
    expect(result.current.hasError).toBe(true)
  })

  it('should return sleeping state when tab is sleeping', () => {
    const tab = createMockTab({ sleeping: true })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('sleeping')
    expect(result.current.isSleeping).toBe(true)
  })

  it('should return virtualized state when tab is virtualized', () => {
    const tab = createMockTab({ virtualized: true })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('virtualized')
    expect(result.current.isVirtualized).toBe(true)
  })

  it('should return isPinned correctly', () => {
    const tab = createMockTab({ pinned: true })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.isPinned).toBe(true)
  })

  it('should prioritize loading over other states', () => {
    const tab = createMockTab({
      loading: true,
      error: true,
      sleeping: true,
    })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('loading')
  })

  it('should prioritize error over sleeping and virtualized', () => {
    const tab = createMockTab({
      error: true,
      sleeping: true,
      virtualized: true,
    })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('error')
  })

  it('should prioritize virtualized over sleeping', () => {
    const tab = createMockTab({
      virtualized: true,
      sleeping: true,
    })
    const { result } = renderHook(() => useTabStates(tab, false))

    expect(result.current.state).toBe('virtualized')
  })
})
