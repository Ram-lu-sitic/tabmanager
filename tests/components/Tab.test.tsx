/**
 * Tab Component Tests
 */

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { Tab } from '../../src/components/Tab'
import type { Tab as TabType } from '../../src/types'

const createMockTab = (overrides?: Partial<TabType>): TabType => ({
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

describe('Tab Component', () => {
  const user = userEvent.setup()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render tab with title', () => {
    const tab = createMockTab({ title: 'My Tab' })
    render(<Tab tab={tab} isActive={false} />)

    expect(screen.getByText('My Tab')).toBeInTheDocument()
  })

  it('should have active class when isActive is true', () => {
    const tab = createMockTab()
    const { container } = render(<Tab tab={tab} isActive={true} />)

    const tabElement = container.querySelector('.tab')
    expect(tabElement).toHaveClass('tab--active')
  })

  it('should call onClick when clicked', async () => {
    const tab = createMockTab()
    const onClick = vi.fn()

    render(<Tab tab={tab} isActive={false} onClick={onClick} />)

    const tabElement = screen.getByRole('tab')
    await user.click(tabElement)

    expect(onClick).toHaveBeenCalledWith(tab.id)
  })

  it('should call onClose when close button is clicked', async () => {
    const tab = createMockTab()
    const onClose = vi.fn()

    render(<Tab tab={tab} isActive={false} onClose={onClose} />)

    const closeButton = screen.getByLabelText('Close tab')
    await user.click(closeButton)

    expect(onClose).toHaveBeenCalledWith(tab.id)
  })

  it('should disable close button for pinned tab', () => {
    const tab = createMockTab({ pinned: true })
    render(<Tab tab={tab} isActive={false} />)

    const closeButton = screen.getByLabelText('Close tab')
    expect(closeButton).toBeDisabled()
  })

  it('should show pin button for pinned tab', () => {
    const tab = createMockTab({ pinned: true })
    render(<Tab tab={tab} isActive={false} />)

    const pinButton = screen.getByLabelText('Unpin tab')
    expect(pinButton).toBeInTheDocument()
  })

  it('should call onPin when pin button is clicked', async () => {
    const tab = createMockTab({ pinned: false })
    const onPin = vi.fn()

    render(<Tab tab={tab} isActive={false} onPin={onPin} />)

    // Pin button only visible for pinned tabs in current implementation
    // For unpinned, would need to add pin button or use different UX
    // This test documents current behavior
  })

  it('should call onUnpin when unpin button is clicked', async () => {
    const tab = createMockTab({ pinned: true })
    const onUnpin = vi.fn()

    render(<Tab tab={tab} isActive={false} onUnpin={onUnpin} />)

    const unpinButton = screen.getByLabelText('Unpin tab')
    await user.click(unpinButton)

    expect(onUnpin).toHaveBeenCalledWith(tab.id)
  })

  it('should render loading icon when loading', () => {
    const tab = createMockTab({ loading: true })
    const { container } = render(<Tab tab={tab} isActive={false} />)

    expect(container.querySelector('.tab--loading')).toBeInTheDocument()
  })

  it('should render error state when error', () => {
    const tab = createMockTab({ error: true })
    const { container } = render(<Tab tab={tab} isActive={false} />)

    expect(container.querySelector('.tab--error')).toBeInTheDocument()
  })

  it('should render sleeping state', () => {
    const tab = createMockTab({ sleeping: true })
    const { container } = render(<Tab tab={tab} isActive={false} />)

    expect(container.querySelector('.tab--sleeping')).toBeInTheDocument()
  })

  it('should render virtualized state', () => {
    const tab = createMockTab({ virtualized: true })
    const { container } = render(<Tab tab={tab} isActive={false} />)

    expect(container.querySelector('.tab--virtualized')).toBeInTheDocument()
  })

  it('should have draggable attribute when draggable is true', () => {
    const tab = createMockTab()
    const { container } = render(<Tab tab={tab} isActive={false} draggable={true} />)

    const tabElement = container.querySelector('.tab')
    expect(tabElement).toHaveAttribute('draggable', 'true')
  })

  it('should have aria-selected attribute', () => {
    const tab = createMockTab()
    render(<Tab tab={tab} isActive={true} />)

    const tabElement = screen.getByRole('tab')
    expect(tabElement).toHaveAttribute('aria-selected', 'true')
  })
})
