# TabManager Test Suite

## Overview

This directory contains the test suite for the TabManager library. Tests are organized by type and follow strict conventions for maintainability and readability.

## Running Tests

### Quick Commands

```bash
# Run all tests
bun run test

# Run tests in watch mode
bun run test:watch

# Run with UI
bun run test:ui

# Generate coverage report
bun run test:coverage
```

### Optimized Test Configs

The project uses separate Vitest configs for optimal performance:

#### Unit Tests (Fast - No jsdom)

```bash
# Run unit tests (store, utils)
bun run test:unit

# Watch mode
bun run test:unit:watch
```

**What runs:** Pure logic tests (store operations, utility functions)
**Environment:** Node (no DOM)
**Performance:** ~3x faster than jsdom tests
**Files:** `tests/unit/**`, `tests/store/**`, `tests/utils/**`

#### Component Tests (With jsdom)

```bash
# Run component tests (React components + hooks)
bun run test:components

# Watch mode
bun run test:components:watch
```

**What runs:** React components and hooks requiring DOM
**Environment:** jsdom
**Files:** `tests/components/**`, `tests/hooks/**`

#### CI/CD

```bash
# Run all tests with coverage for CI
bun run test:ci
```

### Configuration Files

- `vitest.config.ts` - Default config (all tests)
- `vitest.config.unit.ts` - Unit tests only (no jsdom)
- `vitest.config.component.ts` - Component & hook tests (with jsdom)
- `vitest.config.base.ts` - Shared base configuration

## Directory Structure

```
tests/
├── factories/          # Factory functions for creating test data
├── helpers/            # Helper functions and utilities
├── fixtures/           # Predefined test data
├── matchers/           # Custom assertions (future)
├── setup.ts            # Global test configuration
├── unit/               # Unit tests (pure logic, no jsdom)
│   ├── hooks/
│   ├── store/
│   └── utils/
└── components/         # Component tests (with jsdom)
```

## Test Utilities

### Factories

Use factory functions to create test data instead of manual objects:

```typescript
import { createMockTab, createMockConfig } from '../factories'

// ❌ Bad - Manual object creation
const tab = {
  id: 'test-id',
  url: 'https://example.com',
  title: 'Test',
  pinned: false,
  sleeping: false,
  // ... 15+ more fields
}

// ✅ Good - Use factory
const tab = createMockTab({
  url: 'https://example.com',
  title: 'Test'
})
```

**Available Factories:**
- `createMockTab(overrides?)` - Create a tab
- `createMockTabList(count, overrides?)` - Create multiple tabs
- `createVirtualizedTab(overrides?)` - Create virtualized tab
- `createSleepingTab(overrides?)` - Create sleeping tab
- `createPinnedTab(overrides?)` - Create pinned tab
- `createActiveTab(overrides?)` - Create recently active tab
- `createInactiveTab(minutes?, overrides?)` - Create inactive tab
- `createMockConfig(overrides?)` - Create config
- `createVirtualizationConfig(overrides?)` - Create virtualization config
- `createMockStoreState(overrides?)` - Create store state

### Helpers

#### Timer Helpers

For tests involving timers, use the helper utilities:

```typescript
import { setupFakeTimers, advanceTime, TIME } from '../helpers'

describe('My Test Suite', () => {
  // ✅ Automatic setup/cleanup of fake timers
  setupFakeTimers()

  it('should handle timeout', () => {
    // ✅ Clean API for advancing time
    advanceTime(TIME.FIVE_MINUTES)

    // ✅ Use time constants
    advanceTime(TIME.TEN_MINUTES)
  })
})
```

**Available Timer Helpers:**
- `setupFakeTimers()` - Automatic beforeEach/afterEach setup
- `advanceTime(ms)` - Advance timers (auto-wrapped in act())
- `setMockTime(time)` - Set specific time
- `runAllTimers()` - Run all pending timers
- `TIME.*` - Time constants (SECOND, MINUTE, FIVE_MINUTES, etc.)

#### Store Helpers

For tests involving Zustand stores:

```typescript
import { setupStoreTest, getTabStoreState } from '../helpers'

describe('Store Test', () => {
  // ✅ Automatic store reset before/after each test
  setupStoreTest()

  it('should have clean state', () => {
    const { tabs } = getTabStoreState()
    expect(tabs).toHaveLength(0)
  })
})
```

**Available Store Helpers:**
- `setupStoreTest()` - Automatic reset before/after
- `resetAllStores()` - Manual reset of all stores
- `getTabStoreState()` - Get current tab store state
- `getActivityStoreState()` - Get current activity store
- `setTabStoreState(state)` - Set state for test setup

#### Async Helpers

For async operations:

```typescript
import { waitForNextTick, flushPromises } from '../helpers'

it('should handle async updates', async () => {
  doSomethingAsync()

  // ✅ Wait for promise resolution
  await waitForNextTick()

  // ✅ Or flush all promises
  await flushPromises()
})
```

**Available Async Helpers:**
- `waitForNextTick()` - Wait for next event loop tick
- `waitForTicks(n)` - Wait for N ticks
- `flushPromises()` - Flush all pending promises
- `waitForCondition(fn, timeout?)` - Wait for condition
- `createDeferred<T>()` - Create manual promise

### Fixtures

Use predefined test data for common scenarios:

```typescript
import { COMMON_TABS, TEST_URLS, DEFAULT_CONFIG } from '../fixtures'

it('should handle active tab', () => {
  const tab = COMMON_TABS.ACTIVE
  // Use predefined tab with all fields
})

it('should use test URLs', () => {
  openTab(TEST_URLS.FACTURACION)
})
```

**Available Fixtures:**
- `COMMON_TABS.*` - Predefined tab objects
- `TEST_URLS.*` - Common URLs for testing
- `DEFAULT_CONFIG` - Standard config
- `COMMON_CONFIGS.*` - Predefined configs

## Coding Standards

### File Size Limit

**Maximum 200 lines per test file** (target: 100-150 lines)

If a test file exceeds 200 lines, split it:

```
❌ tabStore.test.ts (800 lines)

✅ Split into:
  - tabStore.open.test.ts (150 lines)
  - tabStore.close.test.ts (150 lines)
  - tabStore.activate.test.ts (150 lines)
  - tabStore.limits.test.ts (200 lines)
  - tabStore.update.test.ts (150 lines)
```

### Test Organization

```typescript
describe('Feature Name', () => {
  // Use helpers for setup
  setupStoreTest()
  setupFakeTimers()

  // Group related tests
  describe('Sub-feature', () => {
    it('should do something specific', () => {
      // Arrange
      const tab = createMockTab()

      // Act
      const result = doSomething(tab)

      // Assert
      expect(result.success).toBe(true)
    })
  })
})
```

### Avoid Common Pitfalls

#### ❌ Don't use manual setTimeout

```typescript
// ❌ Bad - Introduces flakiness
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))
await wait(100)
```

```typescript
// ✅ Good - Use fake timers
setupFakeTimers()
advanceTime(100)
```

#### ❌ Don't use excessive waitFor

```typescript
// ❌ Bad - Async wait for sync operation
await waitFor(() => {
  expect(tabs).toHaveLength(1)
})
```

```typescript
// ✅ Good - Direct assertion for sync operations
expect(tabs).toHaveLength(1)
```

#### ❌ Don't recreate mock data

```typescript
// ❌ Bad - Manual recreation in every test
beforeEach(() => {
  mockTab = {
    id: 'test',
    url: 'https://example.com',
    title: 'Test',
    // ... 15 more fields
  }
})
```

```typescript
// ✅ Good - Use factory
beforeEach(() => {
  resetTabIdCounter() // Reset for consistent IDs
})

it('test', () => {
  const tab = createMockTab({ title: 'Test' })
})
```

## Running Tests

```bash
# Run all tests
bun run test

# Watch mode
bun run test:watch

# With UI
bun run test:ui

# Coverage report
bun run test:coverage

# Generate JSON report
bun run test:report

# Unit tests only (no jsdom)
bun run test:unit

# Component tests only (with jsdom)
bun run test:components

# CI mode (coverage + JSON)
bun run test:ci
```

## Test Output

### JSON Report

Running `bun run test:report` generates `test-results.json` with detailed results:

```json
{
  "numTotalTests": 248,
  "numPassedTests": 242,
  "numFailedTests": 6,
  "testResults": [...]
}
```

Use this for:
- Analyzing test failures
- Tracking test performance
- CI/CD integration
- Automated analysis

## Best Practices

### 1. Use Descriptive Test Names

```typescript
// ❌ Bad
it('works', () => {})

// ✅ Good
it('should virtualize tab after 10 minutes of inactivity', () => {})
```

### 2. Follow AAA Pattern

```typescript
it('should update tab title', () => {
  // Arrange - Setup
  const tab = createMockTab({ title: 'Old' })

  // Act - Execute
  const result = updateTab(tab.id, { title: 'New' })

  // Assert - Verify
  expect(result.success).toBe(true)
  expect(result.data.title).toBe('New')
})
```

### 3. Test One Thing

```typescript
// ❌ Bad - Testing multiple concerns
it('should open, close, and pin tabs', () => {
  openTab(url)
  closeTab(id)
  pinTab(id)
})

// ✅ Good - Separate tests
it('should open tab', () => { /* ... */ })
it('should close tab', () => { /* ... */ })
it('should pin tab', () => { /* ... */ })
```

### 4. Avoid Test Interdependence

```typescript
// ❌ Bad - Tests depend on order
it('creates tab', () => {
  openTab(url) // Affects next test
})

it('has one tab', () => {
  expect(tabs).toHaveLength(1) // Depends on previous test
})

// ✅ Good - Each test is independent
it('creates tab', () => {
  const { tabs } = openTab(url)
  expect(tabs).toHaveLength(1)
})
```

### 5. Use Result Pattern

TabManager uses the Result pattern for error handling:

```typescript
it('should fail when limit reached', () => {
  const result = openTab(url)

  if (!result.success) {
    expect(result.error.code).toBe('LIMIT_REACHED')
    expect(result.error.message).toContain('limit')
  }
})
```

## Troubleshooting

### Flaky Tests

If tests are flaky:
1. Check for timing issues - use `setupFakeTimers()`
2. Ensure proper cleanup - use `setupStoreTest()`
3. Avoid `waitFor` for sync operations
4. Reset factories - call `resetTabIdCounter()` in beforeEach

### Tests Hanging

If tests hang:
1. Check for unmocked timers
2. Ensure all async operations complete
3. Verify cleanup in afterEach
4. Use test timeout configuration

### Import Errors

If imports fail:
1. Check path aliases in `tsconfig.json`
2. Verify file exists
3. Check for circular dependencies

## Coverage Requirements

- **Minimum 80%** overall coverage
- **100%** for critical hooks (`useTabManager`)
- Each file should have corresponding test

## Contributing

When adding new tests:
1. ✅ Use factories instead of manual mocks
2. ✅ Use helpers for timers and stores
3. ✅ Keep files under 200 lines
4. ✅ Follow naming conventions
5. ✅ Document complex test scenarios
6. ✅ Run `bun run test:report` to verify

---

**Last Updated:** 2025-01-10
**Test Framework:** Vitest 1.6.0
**Coverage Tool:** v8
