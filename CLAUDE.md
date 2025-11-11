# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**TabManager** is a React library for managing distributed web applications through tabs with iframes and advanced split view functionality. This library is designed for SITIC's main enterprise system, which integrates multiple independent modules (invoicing, inventory, clients, reports, etc.) running on different ports but within the same infrastructure.

### Key Concept

Each module is a separate distributed application with its own URL, loaded into an iframe within tabs managed by TabManager. Users can have up to 20 tabs open simultaneously, organize them via drag & drop, and create split views.

The library features an intelligent **three-state system** for tab lifecycle management:
- **Active**: Tab is visible and fully functional
- **Sleeping**: Tab is hidden but iframe remains in DOM (instant restore)
- **Virtualized**: Tab is destroyed from DOM after configurable inactivity timeout, with state captured for restoration

## Technology Stack

- **React 19.1.1** - UI library with Hooks and Context API
- **TypeScript** - Strict mode for type safety
- **Vite 7.1.7** - Build tool (library mode + demo mode)
- **Bun** - Package manager and runtime (NOT npm/node)
- **Biome** - Linter and formatter (NOT ESLint)
- **SiticTheme** - Design system (included locally in `src/utils/libs/theme/`)
- **Pragmatic Drag & Drop** - Atlassian's drag and drop library
- **Vitest** - Testing framework
- **React Testing Library** - Component testing
- **Docusaurus** - Documentation
- **Storybook** - Component documentation

## Development Commands

**IMPORTANT: Use `bun` for all commands, NOT `npm`**

```bash
# Install dependencies
bun install

# Development (runs demo app)
bun run dev

# Build library for distribution
bun run build

# Build demo app for static hosting
bun run build:demo

# Run tests
bun run test

# Run tests with UI
bun run test:ui

# Test coverage
bun run test:coverage

# Format and lint code with Biome
bun run format
bun run lint
bun run check      # Runs both format and lint

# Type checking
bun run typecheck

# Run Storybook
bun run storybook

# Run Docusaurus
bun run docs:start
bun run docs:build

# Version management
bun run release           # Patch version
bun run release:minor     # Minor version
bun run release:major     # Major version
```

## Coding Principles and Standards

### Core Philosophy

This project follows **strict functional and declarative programming paradigms** with emphasis on:

1. **Functional Programming First**
   - Pure functions whenever possible
   - Immutable data structures
   - Function composition
   - No side effects in business logic
   - Declarative over imperative code

2. **Strong Separation of Concerns**
   - Each file has ONE clear responsibility
   - **Maximum 200 lines per file** (target: closer to 100-150)
   - If approaching 200 lines, split into smaller modules
   - UI components separate from logic
   - Business logic in hooks, not components
   - Utilities in dedicated pure functions

3. **File Organization Patterns**
   ```
   ❌ BAD: Single 500-line component with mixed concerns

   ✅ GOOD: Split into:
   - Component.tsx (50-80 lines) - Pure UI, no logic
   - useComponentLogic.ts (80-120 lines) - State & effects
   - componentUtils.ts (40-80 lines) - Pure functions
   - types.ts (30-50 lines) - Type definitions
   ```

### Code Structure Rules

#### Components (Max 150 lines)
```tsx
// Component.tsx - ONLY UI rendering
import type { ComponentProps } from './types'
import { useComponentLogic } from './useComponentLogic'
import styles from './Component.module.css'

export function Component(props: ComponentProps) {
  const { state, handlers } = useComponentLogic(props)

  return (
    <div className={styles.container}>
      {/* Pure declarative JSX */}
    </div>
  )
}
```

#### Hooks (Max 200 lines, split if needed)
```typescript
// useComponentLogic.ts - State management & side effects
import type { ComponentProps } from './types'
import { computeSomething } from './utils'

export function useComponentLogic(props: ComponentProps) {
  // Only hook logic, no JSX
  const [state, setState] = useState()

  const handler = useCallback(() => {
    // Use pure functions from utils
    const result = computeSomething(state)
    setState(result)
  }, [state])

  return { state, handlers: { handler } }
}
```

#### Utils (Max 100 lines per file)
```typescript
// utils.ts - Pure functions only
export const computeSomething = (input: Input): Output => {
  // Pure function - no side effects
  // Same input always produces same output
  return transformedOutput
}

export const validateData = (data: Data): boolean => {
  // Another pure function
  return isValid
}
```

#### Types (Max 150 lines per file)
```typescript
// types.ts - Type definitions only
export interface ComponentProps {
  // Props interface
}

export interface ComponentState {
  // State interface
}

export type Handler = (value: string) => void
```

### Forbidden Patterns

❌ **DON'T:**
- Mix UI and logic in same file
- Create files over 200 lines
- Use imperative code when declarative is possible
- Put business logic inside components
- Use class components
- Use `any` type
- Mutate state directly
- Have side effects in pure functions

✅ **DO:**
- Split large files into smaller modules
- Keep components pure and declarative
- Put all logic in hooks
- Extract utilities as pure functions
- Use TypeScript strict mode
- Use immutable data patterns
- Compose small functions
- Document complex business logic

### Example: Good Separation

```
TabHeader/
├── TabHeader.tsx                    # 80 lines - Pure UI
├── useTabHeaderLogic.ts            # 120 lines - State & effects
├── useTabHeaderDragDrop.ts         # 150 lines - DnD logic (separate!)
├── tabHeaderUtils.ts               # 90 lines - Pure functions
├── tabHeaderAnimations.ts          # 60 lines - Animation helpers
├── types.ts                        # 40 lines - Types
├── TabHeader.module.css            # Styles
└── index.ts                        # Exports
```

## Project Architecture

### Dual Build Configuration

This project is configured as both a **library** and has a **demo application**:

1. **Library Mode** (`bun run build`):
   - Entry: `src/index.ts`
   - Output: `dist/index.js`, `dist/index.d.ts`
   - Externals: React, ReactDOM, SiticTheme
   - Format: ESM

2. **Demo Mode** (`bun run dev`):
   - Entry: `demo/main.tsx`
   - Runs development server with HMR
   - For testing features during development

### Directory Structure

```
TabManager/
├── src/                          # Library source code
│   ├── components/               # React components (UI only)
│   │   ├── TabManager/
│   │   │   ├── TabManager.tsx              # 80 lines max
│   │   │   ├── useTabManagerLogic.ts       # 150 lines max
│   │   │   ├── types.ts
│   │   │   ├── TabManager.module.css
│   │   │   └── index.ts
│   │   ├── TabHeader/
│   │   │   ├── TabHeader.tsx               # 70 lines
│   │   │   ├── useTabHeaderLogic.ts        # 120 lines
│   │   │   ├── useTabHeaderScroll.ts       # 80 lines (separate!)
│   │   │   ├── TabHeaderControls.tsx       # 50 lines
│   │   │   ├── NewTabButton.tsx            # 40 lines
│   │   │   ├── tabHeaderUtils.ts           # 60 lines
│   │   │   ├── types.ts
│   │   │   ├── TabHeader.module.css
│   │   │   └── index.ts
│   │   ├── Tab/
│   │   │   ├── Tab.tsx                     # 60 lines
│   │   │   ├── useTabStates.ts             # 80 lines
│   │   │   ├── TabIcon.tsx                 # 50 lines (NEW - state icons)
│   │   │   ├── types.ts
│   │   │   ├── Tab.module.css
│   │   │   └── index.ts
│   │   ├── TabPanel/
│   │   │   ├── TabPanel.tsx                # 50 lines
│   │   │   ├── useTabPanelLogic.ts         # 90 lines
│   │   │   ├── types.ts
│   │   │   ├── TabPanel.module.css
│   │   │   └── index.ts
│   │   ├── IFrameWrapper/
│   │   │   ├── IFrameWrapper.tsx           # 90 lines
│   │   │   ├── useIFrameLifecycle.ts       # 150 lines
│   │   │   ├── useStateCapture.ts          # 120 lines (NEW - state capture)
│   │   │   ├── iframeUtils.ts              # 100 lines
│   │   │   ├── types.ts
│   │   │   ├── IFrameWrapper.module.css
│   │   │   └── index.ts
│   │   ├── SplitView/
│   │   │   ├── SplitView.tsx               # 90 lines
│   │   │   ├── SplitViewResizer.tsx        # 60 lines
│   │   │   ├── useSplitViewLogic.ts        # 140 lines
│   │   │   ├── useSplitViewResize.ts       # 100 lines (separate!)
│   │   │   ├── splitViewUtils.ts           # 70 lines
│   │   │   ├── types.ts
│   │   │   ├── SplitView.module.css
│   │   │   └── index.ts
│   │   ├── TabManagerModal/
│   │   │   ├── TabManagerModal.tsx         # 100 lines
│   │   │   ├── TabCard.tsx                 # 80 lines
│   │   │   ├── SplitViewCard.tsx           # 70 lines
│   │   │   ├── TabRenameModal.tsx          # 60 lines
│   │   │   ├── useTabManagerModalLogic.ts  # 150 lines
│   │   │   ├── useTabCardActions.ts        # 90 lines (separate!)
│   │   │   ├── tabCardUtils.ts             # 50 lines
│   │   │   ├── types.ts
│   │   │   ├── TabManagerModal.module.css
│   │   │   └── index.ts
│   │   ├── DropZoneOverlay/
│   │   │   ├── DropZoneOverlay.tsx         # 70 lines
│   │   │   ├── useDropZoneDetection.ts     # 120 lines
│   │   │   ├── dropZoneUtils.ts            # 60 lines
│   │   │   ├── types.ts
│   │   │   ├── DropZoneOverlay.module.css
│   │   │   └── index.ts
│   │   ├── TabLimitToast/
│   │   │   ├── TabLimitToast.tsx           # 40 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   └── TabLimitModal/
│   │       ├── TabLimitModal.tsx           # 50 lines
│   │       ├── types.ts
│   │       └── index.ts
│   │
│   ├── store/
│   │   ├── tabStore.ts                     # 90 lines - Main store (combines slices)
│   │   ├── types.ts                        # 60 lines - Store interfaces
│   │   ├── tabOperations.ts                # 180 lines - CRUD operations
│   │   ├── tabStateOperations.ts           # 70 lines - State operations (pin/sleep)
│   │   ├── tabUtilities.ts                 # 100 lines - Utilities & selectors
│   │   └── index.ts                        # 25 lines - Public exports
│   │
│   ├── hooks/
│   │   ├── useTabManager/                  # Complex hook split into module
│   │   │   ├── useTabManager.ts            # 100 lines - Main hook
│   │   │   ├── useTabOperations.ts         # 150 lines - CRUD operations
│   │   │   ├── useTabLimits.ts             # 100 lines - Limit logic
│   │   │   ├── useTabVirtualization.ts     # 150 lines - Virtualization logic (NEW)
│   │   │   ├── useInactivityTracker.ts     # 120 lines - Inactivity tracking (NEW)
│   │   │   ├── tabManagerUtils.ts          # 120 lines - Pure functions
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── useTabDragDrop/
│   │   │   ├── useTabDragDrop.ts           # 90 lines
│   │   │   ├── useDragHandlers.ts          # 110 lines
│   │   │   ├── useDropZones.ts             # 100 lines
│   │   │   ├── dragDropUtils.ts            # 80 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── useKeyboardShortcuts/
│   │   │   ├── useKeyboardShortcuts.ts     # 120 lines
│   │   │   ├── shortcutParser.ts           # 60 lines
│   │   │   ├── shortcutUtils.ts            # 50 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── useBreakpoint.ts                # 60 lines - Simple, standalone
│   │   ├── useSwipeGesture.ts              # 80 lines - Simple, standalone
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── libs/                           # Third-party libraries (NEW)
│   │   │   └── theme/                      # SiticTheme (NEW)
│   │   │       ├── theme.min.css
│   │   │       ├── theme.min.js
│   │   │       └── sitic-theme.d.ts
│   │   ├── persistence/                    # Split by concern
│   │   │   ├── sessionStorage.ts           # 80 lines
│   │   │   ├── localStorage.ts             # 80 lines
│   │   │   ├── storageUtils.ts             # 50 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── validators/
│   │   │   ├── urlValidator.ts             # 60 lines
│   │   │   ├── originValidator.ts          # 50 lines
│   │   │   ├── dataValidator.ts            # 70 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── stateCapture/                   # State capture & restore (NEW)
│   │   │   ├── captureTabState.ts          # 80 lines
│   │   │   ├── restoreTabState.ts          # 80 lines
│   │   │   ├── screenshotCapture.ts        # 100 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── virtualization/                 # Virtualization manager (NEW)
│   │   │   ├── virtualizationManager.ts    # 120 lines
│   │   │   ├── priorityCalculator.ts       # 80 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── thumbnailGenerator/
│   │   │   ├── canvasCapture.ts            # 100 lines
│   │   │   ├── fallbackGenerator.ts        # 60 lines
│   │   │   ├── thumbnailCache.ts           # 80 lines
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── types/
│   │   ├── tab.ts                          # 60 lines
│   │   ├── splitView.ts                    # 50 lines
│   │   ├── config.ts                       # 70 lines
│   │   └── index.ts                        # Re-exports
│   │
│   └── index.ts                            # Main library export
│
├── demo/                                    # Demo application
│   ├── main.tsx
│   ├── DemoApp.tsx
│   ├── components/
│   │   ├── FeatureShowcase.tsx
│   │   ├── UseCaseExamples.tsx
│   │   └── ConfigPanel.tsx
│   ├── mockApps/
│   │   ├── facturacion.html
│   │   ├── inventario.html
│   │   └── clientes.html
│   └── config.ts
│
├── docs/                                    # Docusaurus
├── stories/                                 # Storybook
├── tests/                                   # Tests mirror src structure
│   ├── unit/
│   │   ├── hooks/
│   │   └── utils/
│   └── components/
└── dist/                                    # Build output (gitignored)
```

**Key Structure Principles:**
- Complex hooks become directories with sub-modules
- Each utility concern gets its own file
- Components split UI from logic
- Types defined separately
- Maximum file size enforced through organization

## Core Concepts

### 1. Tab Management

**Key Features:**
- CRUD operations for tabs (create, read, update, delete)
- Maximum configurable limit (default: 20 tabs)
- Pinned tabs for frequently used modules
- Closed tabs history during session
- Visual states: loading, error, sleeping, active
- Tab sleeping for resource optimization

**Implementation:**
- State managed via `TabManagerContext`
- Logic in `useTabManager` hook (split into sub-hooks)
- Persistence in sessionStorage (history) and localStorage (pinned tabs)

### 2. Split View System

**Responsive Behavior:**
- Mobile (xs-sm): Split view disabled, swipe gestures enabled
- Tablet/Desktop (md-xl): Maximum 2 panels
- Ultra-wide (2xl): Maximum 3 panels

**Features:**
- Vertical split only
- Resizable panels via draggable dividers
- Pinned split view configurations
- Each panel contains an independent TabPanel

### 3. Drag & Drop

**Supported Operations:**
- Reorder tabs in TabHeader (horizontal list)
- Drag tab to screen edges to create split view
- Drag from Tab Manager modal to reorganize
- Drag to bottom in modal to close tab
- Remove tab from split view by dragging out
- Full touch device support

**Implementation:**
- Uses Pragmatic Drag & Drop from Atlassian
- Visual overlays during drag operations
- Drop zone detection for split creation

### 4. Tab Manager Modal

Visual administration interface showing:
- Grid of thumbnail cards for all tabs
- Screenshot capture of iframe content (with fallback to icon)
- Actions per tab: close, pin/unpin, rename, reload
- Split view tabs shown as divided cards
- Drag & drop for reorganization
- "Close all except this" by dragging down

### 5. Tab States & Virtualization System

**Three-State Lifecycle:**

```
┌─────────────────────────────────────────────────────┐
│                     ACTIVE                          │
│  - Iframe rendered & visible                        │
│  - Fully functional                                 │
│  - User can interact                                │
└──────────────┬──────────────────────────────────────┘
               │ User switches to another tab
               ↓
┌─────────────────────────────────────────────────────┐
│                    SLEEPING                         │
│  - Iframe in DOM (display: none)                    │
│  - JavaScript paused (browser-dependent)            │
│  - Instant restore on activation                    │
│  - Visual indicator: Clock icon + opacity           │
└──────────────┬──────────────────────────────────────┘
               │ Inactivity timeout (configurable, default 10 min)
               ↓
┌─────────────────────────────────────────────────────┐
│                  VIRTUALIZED                        │
│  - Iframe destroyed from DOM                        │
│  - State captured & saved:                          │
│    • URL, scroll position                           │
│    • Screenshot for thumbnail                       │
│  - Visual indicator: Cloud icon + opacity           │
│  - Re-creates when reactivated                      │
└──────────────┬──────────────────────────────────────┘
               │ User activates tab
               ↓
            [Restore process]
               │
               └──→ Back to ACTIVE
```

**Virtualization Triggers:**
- After configurable inactivity timeout (default: 10 minutes)
- When `maxActiveTabs` limit is exceeded
- Never for: active tab, tabs in visible split view, pinned tabs (if configured)

**State Capture (before virtualization):**
- Current iframe URL
- Scroll position (if accessible via CORS)
- Screenshot/thumbnail for Tab Manager modal
- Timestamp of last activity

**State Restoration (when reactivated):**
1. Create new iframe with saved URL
2. Show loading indicator
3. Wait for iframe load event
4. Restore scroll position (if available)
5. Mark tab as Active

**Configuration:**
```typescript
virtualization: {
  enabled: false,                  // Default: disabled
  inactivityTimeout: 600000,       // 10 minutes in ms
  maxActiveTabs: 10,               // Max iframes in DOM
  excludePinned: true,             // Pinned tabs immune
  captureScreenshot: true          // Screenshot before virtualize
}
```

**Immunity from Virtualization:**
- Currently active tab (obviously)
- All tabs in currently visible split view
- Pinned tabs (if `excludePinned: true`)

**Performance Impact:**
- Reduces memory usage significantly (10-20 tabs → only 5-10 in DOM)
- Slight delay on reactivation (iframe reload time)
- Screenshot capture can be expensive (optional)

### 6. Keyboard Shortcuts

**Default Shortcuts (configurable):**
- `Ctrl+Alt+T` - New tab
- `Ctrl+Alt+W` - Close current tab
- `Ctrl+Arrow` - Navigate between tabs
- `Ctrl+Alt+Y` - Open Tab Manager
- `Ctrl+Alt+ArrowRight` - Create split view right
- `Ctrl+Alt+ArrowLeft` - Create split view left

Consumer can override all shortcuts via config.

### 7. Tab Limits & Notifications

**Warning System:**
- 75% of max tabs: Show warning toast (SiticTheme component)
- 100% of max tabs: Block action, show modal

**Configurable:**
- Set `maxTabs` in TabManager config
- Consumer controls the limit per use case

## SiticTheme Integration

SiticTheme is **included locally** in the library at `src/utils/libs/theme/` (no npm installation required).

### Files Included

```
src/utils/libs/theme/
├── theme.min.css        # Complete theme (105 KB)
├── theme.min.js         # JavaScript utilities (19 KB)
└── sitic-theme.d.ts     # TypeScript definitions
```

### Import Configuration

Use path alias `@sitic-theme` for clean imports:

```typescript
// tsconfig.json & vite.config.ts
{
  "paths": {
    "@sitic-theme/*": ["./src/utils/libs/theme/*"]
  }
}
```

### Usage in Library Components

```typescript
// Import in main library file or component
import '@sitic-theme/theme.min.css'

// Or use alias
import '@/utils/libs/theme/theme.min.css'

// Use CSS custom properties in styles
.tab {
  background: var(--sitic-color-background-primary);
  color: var(--sitic-color-foreground-primary);
  padding: var(--sitic-spacing-4);
  border-radius: var(--sitic-border-radius-base);
  box-shadow: var(--sitic-shadow-base);
  transition: all var(--sitic-animation-duration-base) var(--sitic-animation-easing-default);
}

.tab--sleeping {
  opacity: 0.4;
  filter: grayscale(0.5);
}

.tab--virtualized {
  opacity: 0.3;
  background: var(--sitic-color-background-secondary);
}
```

### Available Tokens

**Colors:**
- `--sitic-color-primary-{50-950}` - Primary brand colors
- `--sitic-color-background-{primary|secondary|tertiary}`
- `--sitic-color-foreground-{primary|secondary|tertiary|disabled}`
- `--sitic-color-border-{default|strong|subtle}`
- `--sitic-color-semantic-{success|error|warning|info}-base`

**Typography:**
- `--sitic-typography-font-family-{primary|secondary|mono}`
- `--sitic-typography-font-size-{xs|sm|base|lg|xl|2xl|3xl...}`
- `--sitic-typography-font-weight-{light|regular|medium|semibold|bold}`
- `--sitic-text-{display-1|headline|title|body-1|body-2|caption}`

**Spacing:**
- `--sitic-spacing-{0|1|2|3|4|5|6|8|10|12|16|20|24}` (0px to 96px)

**Border Radius:**
- `--sitic-border-radius-{none|sm|base|md|lg|xl|full}`

**Shadows:**
- `--sitic-shadow-{none|xs|sm|base|md|lg|xl}`
- `--sitic-shadow-{bottom|top|left|right}-{sm|md|lg}`

**Animations:**
- `--sitic-animation-duration-{instant|fast|base|slow|slower}`
- `--sitic-animation-easing-{default|linear|in|out|inOut}`

**Components:**
- `--sitic-component-button-{paddingX|paddingY|borderRadius|fontSize|minHeight}`
- `--sitic-component-card-{padding|borderRadius|shadow}`
- `--sitic-component-input-{paddingX|paddingY|height|borderRadius}`
- `--sitic-component-icon-{xs|sm|md|lg|xl}`
- `--sitic-component-avatar-{sm|md|lg|xl}`

**Z-Index:**
- `--sitic-z-index-{dropdown|sticky|fixed|modal|popover|tooltip}`

### Breakpoints

**IMPORTANT:** TabManager uses SiticTheme breakpoints:

```css
--sitic-breakpoint-sm: 600px      /* Mobile landscape */
--sitic-breakpoint-md: 960px      /* Tablets */
--sitic-breakpoint-lg: 1280px     /* Desktops */
--sitic-breakpoint-xl: 1920px     /* Large desktops */
--sitic-breakpoint-2xl: 2560px    /* 4K displays */
```

Use `useBreakpoint()` hook to detect current breakpoint:

```typescript
const breakpoint = useBreakpoint()
// Returns: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

// In component logic
if (breakpoint === 'xs' || breakpoint === 'sm') {
  // Mobile behavior
} else if (breakpoint === 'md') {
  // Tablet behavior
} else {
  // Desktop behavior
}
```

### Dark Mode Support

SiticTheme includes automatic dark mode support. Consumer controls theme via state:

```typescript
// Consumer's layout
const [isDark, setIsDark] = useState(false)

useEffect(() => {
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
}, [isDark])

<TabManager
  config={{ /* ... */ }}
  // TabManager automatically responds to data-theme changes
/>
```

All color tokens automatically invert for dark mode. No additional configuration needed.

### JavaScript Utilities

SiticTheme provides helper utilities accessible via `window.SiticTheme`:

```typescript
// Import types
import type { SiticThemeAPI } from '@sitic-theme/sitic-theme.d.ts'

// Usage
window.SiticTheme.dropdown.init(element)
window.SiticTheme.tabs.switchTo(container, tabItem)
window.SiticTheme.password.calculateStrength(password)
```

**Available APIs:**
- `dropdown`: Dropdown menu utilities
- `tabs`: Tab component helpers (can be used for building TabManager components)
- `password`: Password strength validation
- `textarea`: Textarea counter
- `checkbox`: Indeterminate checkbox
- `floatingLabel`: Floating label inputs
- `utils`: General utilities

### Component Usage

TabManager uses SiticTheme components as building blocks:

```typescript
// Example: Using SiticTheme tab helpers
import { useEffect, useRef } from 'react'

function TabHeader() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current && window.SiticTheme) {
      window.SiticTheme.tabs.init(containerRef.current)
    }
  }, [])

  return <div ref={containerRef} className="sitic-tabs">...</div>
}
```

### Distribution

When publishing TabManager:
- SiticTheme files are **bundled** with the library
- Consumers get theme automatically (no separate install)
- Library exports SiticTheme utilities for convenience:

```typescript
// Re-exported from TabManager
export { SiticTheme } from '@/utils/libs/theme'
```

### Synchronization

SiticTheme files are copied **manually** from the main SiticTheme repository:

**Source:** `C:\Users\Admin\Desktop\projects\SiticTheme\dist\`
**Target:** `C:\Users\Admin\Desktop\projects\libs\TabManager\src\utils\libs\theme\`

**Files to sync:**
- `theme.min.css`
- `theme.min.js`
- `sitic-theme.d.ts`

Update when SiticTheme releases new versions.

## TypeScript Conventions

### Strict Mode Enabled

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true
  }
}
```

### Key Interfaces

```typescript
// Core tab interface
interface Tab {
  id: string
  url: string
  title: string
  icon?: string
  pinned: boolean
  sleeping: boolean
  virtualized: boolean           // NEW: Tab is virtualized
  lastActiveTime: number          // NEW: Timestamp of last activity
  loading: boolean
  error: boolean
  timestamp: number
  config?: TabConfig
  savedState?: TabState           // NEW: Captured state when virtualized
}

// Tab state for virtualization
interface TabState {
  url: string
  title: string
  scrollPosition?: { x: number; y: number }
  screenshot?: string             // Base64 encoded screenshot
  timestamp: number
  metadata?: Record<string, unknown>  // App-provided metadata
}

// Split view tab (composite)
interface SplitViewTab {
  id: string
  type: 'splitview'
  name?: string
  pinned: boolean
  orientation: 'vertical'
  tabs: string[]  // Tab IDs
  sizes: number[] // Panel sizes in percentages
  timestamp: number
}

// Virtualization configuration
interface VirtualizationConfig {
  enabled?: boolean               // Default: false
  inactivityTimeout?: number      // Default: 600000 (10 min)
  maxActiveTabs?: number          // Default: 10
  excludePinned?: boolean         // Default: true
  captureScreenshot?: boolean     // Default: true
}

// Configuration
interface TabManagerConfig {
  maxTabs: number
  defaultAllowSleep: boolean
  breakpoints: Breakpoints
  shortcuts: Shortcuts
  splitView: SplitViewConfig
  persistence: PersistenceConfig
  virtualization?: VirtualizationConfig  // NEW
}
```

All props must have explicit types. No `any` types allowed.

## Biome Configuration

This project uses **Biome** for linting and formatting (NOT ESLint/Prettier).

### Biome Commands

```bash
# Format code
bun run format

# Lint code
bun run lint

# Check both format and lint
bun run check

# Fix issues automatically
bun run format --write
bun run lint --write
```

### Configuration

Located in `biome.json`:

```json
{
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "complexity": {
        "noExcessiveCognitiveComplexity": "error",
        "noForEach": "warn"
      },
      "style": {
        "useConst": "error",
        "noVar": "error"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "trailingComma": "es5"
    }
  }
}
```

**Important Rules:**
- Maximum complexity enforced
- `const` over `let` when possible
- No `var` allowed
- Functional patterns preferred
- Import order automatic

## Testing Strategy

### Coverage Requirements

- **Minimum 80%** overall coverage
- **100%** for critical hooks (useTabManager)
- Each file should have corresponding test file

### Test Types

1. **Unit Tests** - Hooks and utilities (pure functions)
2. **Component Tests** - React Testing Library
3. **E2E Tests** - Handled by QA team (not in library)

### Running Tests

```bash
bun run test                # Run all tests
bun run test:ui             # Tests with UI
bun run test:coverage       # Coverage report
```

### Test File Organization

Tests mirror the `src/` structure:

```
tests/
├── unit/
│   ├── hooks/
│   │   └── useTabManager/
│   │       ├── useTabOperations.test.ts
│   │       ├── useTabLimits.test.ts
│   │       └── useTabSleeping.test.ts
│   └── utils/
│       ├── persistence/
│       │   ├── sessionStorage.test.ts
│       │   └── localStorage.test.ts
│       └── validators/
│           └── urlValidator.test.ts
└── components/
    ├── Tab.test.tsx
    ├── TabHeader.test.tsx
    ├── SplitView.test.tsx
    └── TabManagerModal.test.tsx
```

### Testing Pure Functions

```typescript
// Good: Test pure functions in isolation
describe('computeTabState', () => {
  it('returns sleeping when inactive for 5 minutes', () => {
    const tab = { lastActive: Date.now() - 5 * 60 * 1000 }
    expect(computeTabState(tab)).toBe('sleeping')
  })
})
```

### Testing Hooks

```typescript
// Good: Test hook logic separately from UI
import { renderHook } from '@testing-library/react'

describe('useTabManager', () => {
  it('limits tabs to configured maximum', () => {
    const { result } = renderHook(() => useTabManager({ maxTabs: 5 }))
    // Test logic
  })
})
```

## State Management

### Zustand Store Architecture

**Current Implementation:** This project uses **Zustand** for global state management.

**Why Zustand instead of Context API:**
- ✅ Better performance (selective subscriptions, no provider hell)
- ✅ Built-in DevTools integration
- ✅ Simpler API for consumers
- ✅ Less boilerplate code
- ✅ Better TypeScript support
- ✅ Automatic re-render optimization

**Store Structure:**
```
src/store/
├── tabStore.ts              # Main store (90 lines) - Combines all slices
├── types.ts                 # Store interfaces (60 lines)
├── tabOperations.ts         # CRUD operations (180 lines)
├── tabStateOperations.ts    # State operations (70 lines)
├── tabUtilities.ts          # Utilities & selectors (100 lines)
└── index.ts                 # Public exports
```

**Usage:**
```typescript
import { useTabStore } from '@/store'

function MyComponent() {
  // Select only what you need (automatic re-render optimization)
  const tabs = useTabStore((state) => state.tabs)
  const openTab = useTabStore((state) => state.openTab)

  const handleOpen = () => {
    const result = openTab('https://example.com', 'Example')
    if (!result.success) {
      console.error(result.error)
    }
  }

  return <button onClick={handleOpen}>Open Tab</button>
}
```

### Controlled vs Uncontrolled

Library supports both patterns:

**Uncontrolled (default):**
```tsx
<TabManager config={{ maxTabs: 20 }} />
```
Library manages all state internally.

**Controlled (optional):**
```tsx
<TabManager
  tabs={externalTabs}
  activeTabId={externalActiveId}
  onTabsChange={handleChange}
/>
```
Consumer controls state externally.

## Persistence Strategy

### SessionStorage (Session-scoped)

- Closed tabs history (max 50 tabs)
- Temporary tab state
- Cleared on browser close

### LocalStorage (Permanent)

- Pinned split view configurations
- User preferences
- Survives browser restarts

### Implementation

```typescript
// utils/persistence/sessionStorage.ts (80 lines max)
export const saveClosedHistory = (tabs: Tab[]): void => {
  // Pure function - save to sessionStorage
}

export const loadClosedHistory = (): Tab[] => {
  // Pure function - load from sessionStorage
}

// utils/persistence/localStorage.ts (80 lines max)
export const savePinnedSplitViews = (splits: SplitViewTab[]): void => {
  // Pure function
}

export const loadPinnedSplitViews = (): SplitViewTab[] => {
  // Pure function
}
```

## Build and Distribution

### Library Build

```bash
bun run build
```

Generates:
- `dist/index.js` - ESM bundle
- `dist/index.d.ts` - TypeScript declarations
- `dist/styles.css` - Component styles (optional)

### Publishing to Gitea

```bash
bun run release           # Creates version tag
git push --follow-tags    # Triggers CI/CD
```

Drone CI automatically publishes to registry on tag push.

### Version Management

Uses **semantic versioning**:
- **Patch** (0.1.0 → 0.1.1): Bug fixes
- **Minor** (0.1.0 → 0.2.0): New features
- **Major** (0.1.0 → 1.0.0): Breaking changes

CHANGELOG.md updated automatically via `standard-version`.

## CI/CD Pipeline

### Drone CI Configuration

Located in `.drone.yml`:

**Steps:**
1. Install dependencies (bun install)
2. Format check (biome format)
3. Lint check (biome lint)
4. Type checking
5. Run tests
6. Build library (on main branch)
7. Publish to registry (on tag push)

**Secrets:**
- `npm_token` - Authentication for Gitea registry

### Triggers

- **Push to main**: Build only
- **Tag push**: Build + Publish
- **Pull Request**: Format + Lint + Test only

## Common Development Tasks

### Adding a New Component

1. Create component directory in `src/components/`
2. Split into files:
   - `Component.tsx` - Pure UI (< 150 lines)
   - `useComponentLogic.ts` - State & effects (< 200 lines)
   - `componentUtils.ts` - Pure functions (< 100 lines)
   - `types.ts` - Interfaces (< 150 lines)
   - `Component.module.css` - Styles
   - `index.ts` - Exports
3. Add to main `src/index.ts` if public API
4. Write tests mirroring structure
5. Create Storybook story

### Adding a New Hook

1. Create hook directory in `src/hooks/`
2. Split complex hooks:
   - Main hook file (< 100 lines)
   - Sub-hooks for specific concerns (< 150 lines each)
   - Utils file for pure functions (< 100 lines)
   - Types file (< 100 lines)
3. Export from `src/hooks/index.ts`
4. Write comprehensive unit tests
5. Document in Docusaurus

### Refactoring Large Files

If a file approaches 200 lines:

1. Identify separate concerns
2. Extract pure functions to utils
3. Extract sub-logic to separate hooks
4. Split UI into smaller components
5. Move types to separate file
6. Update tests accordingly

## Implementation Roadmap

### Phase 0: Initial Setup (Días 1-2) - ✅ COMPLETED
- ✅ Configure TypeScript with strict mode
- ✅ Configure Vite (library + demo mode)
- ✅ Configure Biome (replace ESLint)
- ✅ Update package.json for Bun
- ✅ Configure SiticTheme local files
- ✅ Configure testing (Vitest + React Testing Library)
- ✅ Create stub files for types and exports
- ✅ Update documentation (README + CLAUDE)

### Phase 1: Core Components (Días 3-6) - ✅ COMPLETED
- Day 3: TabManager + Zustand Store + update types with virtualization fields
- Day 4: TabPanel + IFrameWrapper
- Day 5: Tab component + TabIcon (with state indicators) + TabHeader
- Day 6: Testing + integration + Store refactoring

**Completed:**
- ✅ `TabManager.tsx` - Main orchestrator component
- ✅ `Zustand Store` - Modular store split into 5 files (replaces Context API)
  - `tabStore.ts` (90 lines) - Main store combining slices
  - `types.ts` (60 lines) - Store interfaces
  - `tabOperations.ts` (180 lines) - CRUD operations
  - `tabStateOperations.ts` (70 lines) - Pin/sleep operations
  - `tabUtilities.ts` (100 lines) - Utilities & selectors
- ✅ `TabPanel.tsx` - Tab panel rendering
- ✅ `IFrameWrapper.tsx` - Iframe lifecycle management
- ✅ `Tab.tsx` + `TabIcon.tsx` - Tab component with state indicators
- ✅ `TabHeader.tsx` - Tab header with scrolling
- ✅ All Phase 1 tests passing (83 tests)

**Note:** State capture logic (useStateCapture.ts) deferred to Phase 2 (virtualization)

### Phase 2: Tab Management Logic (Días 7-9) - ✅ COMPLETED
**Status:** ✅ 100% Complete (Implementation without tests)

**Completed Items:**
- ✅ useTabManager hook - Consumer-facing API wrapper
- ✅ State capture utilities (captureTabState, restoreTabState, screenshotCapture)
- ✅ Virtualization utilities (virtualizationManager, priorityCalculator)
- ✅ useTabVirtualization hook - Core virtualization logic
- ✅ useInactivityTracker hook - Track lastActiveTime for virtualization decisions
- ✅ Store virtualization operations (virtualizeTab, devirtualizeTab, updateLastActiveTime)
- ✅ TypeScript compilation passing
- ✅ Build successful
- ✅ Store tests passing (47/47)

**Files Created:**
- `src/hooks/useTabManager.ts` (102 lines)
- `src/hooks/useTabVirtualization/` (3 files, ~300 lines)
- `src/hooks/useInactivityTracker/` (3 files, ~180 lines)
- `src/utils/stateCapture/` (5 files, ~400 lines)
- `src/utils/virtualization/` (4 files, ~350 lines)
- `src/store/tabVirtualizationOperations.ts` (76 lines)

**Note:** Comprehensive unit tests for Phase 2 utilities deferred to dedicated testing sprint

### Phase 3: Split View (Días 10-12)
- SplitView components with virtualization awareness
- Immunity for visible split view tabs

### Phase 4: Drag & Drop (Días 13-15)
- Pragmatic Drag & Drop integration
- Drop zones and visual feedback

### Phase 5: Tab Manager Modal (Días 16-18)
- Modal with thumbnail grid
- Visual indicators for virtualized tabs (cloud icon)
- Drag & drop within modal

### Phase 6: Advanced Features (Días 19-20)
- Keyboard shortcuts
- Swipe gestures (mobile)
- Dark mode support

### Phase 7: Polish (Días 21-22)
- Animations and transitions
- Error boundaries
- Loading states
- Toast notifications

### Phase 8: Demo & Documentation (Días 23-25)
- Demo app with all features
- Storybook stories
- Docusaurus documentation

### Phase 9: Build & CI/CD (Día 26)
- Final build configuration
- Drone CI setup
- Publishing to Gitea registry

### Phase 10: SiticTheme Design Integration (Días 27-33) - ⚠️ NEW PHASE
**Status:** ⏳ Deferred until all components are complete

**Context & Rationale:**
During initial development, custom components were built from scratch (tabs, buttons, modals, toasts) to establish core functionality quickly. However, **SiticTheme already provides pre-built, accessible, and enterprise-ready components** that should be used for visual consistency across SITIC's ecosystem.

This phase migrates custom implementations to native SiticTheme components while maintaining all functionality.

**Day 27-28: Component Migration**
- Replace custom Tab components with SiticTheme tabs
  - Current: Custom `Tab.tsx`, `TabHeader.tsx` with manual CSS
  - Target: Use `window.SiticTheme.tabs` JavaScript API
  - Challenge: Integrate SiticTheme UI with React state management

- Replace custom Buttons with SiticTheme button classes
  - `TabHeaderMenu.tsx` - Use SiticTheme icon buttons
  - `NewTabButton` - Use SiticTheme primary button
  - Modal buttons - Use SiticTheme button variants

**Day 29-30: Modal & Toast Migration**
- Migrate `TabLimitModal.tsx` to SiticTheme modal structure
- Migrate `TabManagerModal.tsx` (Phase 6 component)
- Migrate `TabLimitToast.tsx` to SiticTheme notifications
- Use SiticTheme overlay, focus trap, and animations

**Day 31-32: CSS Token Conversion**
- Audit all `.css` files for hardcoded values
- Replace with SiticTheme tokens:
  - Colors: `#3f3f46` → `var(--sitic-color-background-tertiary)`
  - Spacing: `16px` → `var(--sitic-spacing-4)`
  - Typography: `14px` → `var(--sitic-typography-font-size-sm)`
  - Shadows, borders, border radius, animations
- Test dark mode thoroughly

**Day 33: Testing & Verification**
- Visual regression testing (compare before/after)
- Test all component states (hover, active, disabled, error)
- Verify accessibility (keyboard navigation, screen readers)
- Verify all functionality still works

**Technical Approach:**
1. Progressive migration (simplest to most complex)
2. Create React wrappers around SiticTheme utilities
3. Use `useEffect` to initialize SiticTheme JS components
4. Keep custom logic layers, only replace UI presentation

**Key Challenge:**
SiticTheme is jQuery-based, project is React. Solution: Use hooks to initialize SiticTheme components on mount.

**Success Criteria:**
- ✅ All custom components replaced with SiticTheme equivalents
- ✅ Zero hardcoded CSS values (all tokens)
- ✅ Dark mode works perfectly
- ✅ All functionality preserved (no regressions)
- ✅ Visual consistency with SITIC ecosystem

### Phase 11: Communication Library Integration (Días 34-38) - 📡 NEW PHASE
**Status:** ⏳ To be implemented after all core functionality is complete

**Context & Rationale:**
The communication functionality (postMessage bidirectional communication between TabManager and iframes) has been moved to a separate dedicated library. This phase integrates that external library into TabManager to enable full bidirectional communication capabilities while keeping the communication logic decoupled and reusable across different projects.

**Why Separate Library:**
- ✅ **Reusability**: Communication logic can be used in other SITIC projects
- ✅ **Separation of Concerns**: TabManager focuses on tab lifecycle, external lib handles messaging
- ✅ **Independent Development**: Communication features can evolve independently
- ✅ **Smaller Bundle**: Consumers can optionally include communication if needed
- ✅ **Testing**: Communication logic can be tested in isolation

**Day 34-35: Library Integration & Adapter Layer**
- Install/configure the external communication library (e.g., `@sitic-web/iframe-messaging`)
- Create adapter layer in TabManager:
  - `src/adapters/communicationAdapter.ts` - Bridge between TabManager and messaging lib
  - Map TabManager events to messaging library events
  - Handle iframe registration/unregistration
- Update `useIFrameLifecycle` to initialize communication on iframe mount
- Create React hook wrapper: `useCommunication(tabId)` for consumer API

**Day 36: Virtualization & Communication Integration**
- Implement message queuing for virtualized tabs
  - Queue messages sent to virtualized tabs
  - Auto-restore tab when message is sent
  - Flush queued messages after tab restoration
- Update virtualization logic to capture communication state
- Test virtualization with active communication

**Day 37: Consumer API & Examples**
- Expose communication API through `useTabManager` hook:
  ```typescript
  const { sendMessage, subscribe } = useTabManager()

  // Send message to tab
  sendMessage(tabId, { type: 'UPDATE_TOKEN', token: newToken })

  // Subscribe to messages from tabs
  subscribe('DATA_REQUEST', (message) => {
    console.log('Tab requested data:', message.payload)
  })
  ```
- Update TypeScript types to include messaging interfaces
- Create demo examples showing bidirectional communication

**Day 38: Testing & Documentation**
- Write integration tests for communication scenarios
- Test message security (origin validation, format validation)
- Document communication API in Docusaurus
- Update README with communication examples
- Create Storybook stories showing messaging in action

**Technical Architecture:**
```
TabManager (this library)
  ↓ uses
Communication Library (@sitic-web/iframe-messaging)
  ↓ provides
- Message validation
- Origin whitelisting
- Retry mechanisms
- Message queue
- Event subscriptions
```

**Consumer Usage Example:**
```typescript
import { TabManager, useTabManager } from '@sitic-web/tab-manager'

function App() {
  const { sendMessage, subscribe } = useTabManager()

  useEffect(() => {
    // Listen for auth token requests from iframes
    const unsubscribe = subscribe('REQUEST_AUTH_TOKEN', (message) => {
      const token = getAuthToken()
      sendMessage(message.tabId, {
        type: 'AUTH_TOKEN_RESPONSE',
        payload: { token }
      })
    })

    return unsubscribe
  }, [subscribe, sendMessage])

  return <TabManager config={{ maxTabs: 20 }} />
}
```

**Success Criteria:**
- ✅ Communication library successfully integrated
- ✅ Bidirectional messaging works flawlessly
- ✅ Message queuing for virtualized tabs functional
- ✅ Origin validation and security measures in place
- ✅ Consumer API is intuitive and well-documented
- ✅ All integration tests passing
- ✅ Zero breaking changes to existing TabManager API

**Estimated Total Time:** 38-40 days
- Original phases 0-9: 26 days
- Phase 10 (SiticTheme Design): 7 days
- Phase 11 (Communication Integration): 5 days

## Important Notes

### Package Manager: Bun

**Always use Bun, never npm/yarn/pnpm:**
- `bun install` (NOT npm install)
- `bun add package` (NOT npm install package)
- `bun run command` (NOT npm run command)
- `bun test` (can use directly)

Bun is faster and has better TypeScript support built-in.

### Linter: Biome

**Use Biome for all linting/formatting:**
- `bun run format` - Auto-format code
- `bun run lint` - Check for issues
- `bun run check` - Both format and lint
- Biome replaces ESLint + Prettier
- Configuration in `biome.json`

### Code Review Checklist

Before committing, verify:
- [ ] All files under 200 lines
- [ ] UI separated from logic
- [ ] Pure functions in utils
- [ ] No imperative code where declarative works
- [ ] Types properly defined
- [ ] Tests updated
- [ ] Biome format/lint passing
- [ ] TypeScript strict checks passing
- [ ] No `any` types
- [ ] Proper separation of concerns

### File Size Enforcement

If Biome or TypeScript complain about file size or complexity:
1. Split immediately
2. Don't try to "fit more"
3. Better to have more small files than fewer large files
4. Each file = one clear responsibility

## Troubleshooting

### Build Issues

**Problem:** TypeScript errors during build
- Run `bun run typecheck` to see detailed errors
- Ensure all imports have correct types
- Check tsconfig.json paths

**Problem:** Vite build fails
- Clear `dist/` and `node_modules/.vite`
- Run `bun install` again
- Rebuild with `bun run build`

### Biome Issues

**Problem:** Format/Lint errors
- Run `bun run format --write` to auto-fix
- Run `bun run lint --write` for fixable linting issues
- Check `biome.json` configuration

### Testing Issues

**Problem:** Tests fail with import errors
- Check vitest.config.ts setup
- Ensure test environment is 'jsdom'
- Mock window.postMessage if needed

## Future Enhancements (Post v0.1.0)

- Tab groups/workspaces
- Saved split view layouts
- UMD build for CDN usage
- Advanced animations
- Customizable themes
- Export/import configurations
- Tab duplication
- Tab search/filter

---

**Current Version:** 0.1.0
**Last Updated:** 2025-10-30
**Maintained by:** SITIC Team
**Package Manager:** Bun
**Linter:** Biome
**Coding Style:** Functional & Declarative
