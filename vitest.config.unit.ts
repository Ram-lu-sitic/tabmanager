/**
 * Vitest Configuration - Unit Tests
 * For pure logic tests (store, hooks, utils) without DOM
 * Faster execution without jsdom overhead
 */

import { mergeConfig } from 'vitest/config'
import { baseConfig } from './vitest.config.base'

export default mergeConfig(baseConfig, {
  test: {
    name: 'unit',
    environment: 'node', // No jsdom = faster
    include: [
      'tests/unit/**/*.test.ts',
      'tests/unit/**/*.test.tsx',
      'tests/store/**/*.test.ts',
      'tests/utils/**/*.test.ts',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/*.component.test.*',
      'tests/hooks/**', // Hooks need React, use component config
      'tests/components/**', // Components need jsdom, use component config
      'tests/utils/stateCapture/screenshotCapture.test.ts', // Needs canvas/DOM
    ],
  },
})
