/**
 * Vitest Configuration - Component & Hook Tests
 * For React component and hook tests that require DOM/React
 * Uses jsdom environment for rendering
 */

import { mergeConfig } from 'vitest/config'
import { baseConfig } from './vitest.config.base'

export default mergeConfig(baseConfig, {
  test: {
    name: 'component',
    environment: 'jsdom', // Required for React Testing Library
    setupFiles: './tests/setup.ts',
    include: [
      'tests/components/**/*.test.tsx',
      'tests/components/**/*.test.ts',
      'tests/hooks/**/*.test.ts', // Hooks use renderHook from React Testing Library
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
    ],
  },
})
