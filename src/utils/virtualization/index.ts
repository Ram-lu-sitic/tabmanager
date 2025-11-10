/**
 * Virtualization Module
 * Exports utilities for tab virtualization management
 */

export {
  DEFAULT_VIRTUALIZATION_CONFIG,
  determineVirtualization,
  getTabsToVirtualize,
  shouldVirtualizeTab,
} from './virtualizationManager'

export {
  calculateTabPriority,
  calculateTabPriorities,
  getVirtualizationCandidates,
} from './priorityCalculator'

export type {
  PriorityFactors,
  TabWithPriority,
  VirtualizationConfig,
  VirtualizationDecision,
  VirtualizationReason,
} from './types'
