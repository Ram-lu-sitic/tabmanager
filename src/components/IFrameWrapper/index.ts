/**
 * IFrameWrapper Exports
 */

export { IFrameWrapper } from './IFrameWrapper'
export { useIFrameLifecycle } from './useIFrameLifecycle'
export type { IFrameWrapperProps } from './types'
export type { IFrameLifecycleReturn } from './useIFrameLifecycle'
export {
  getSandboxAttributes,
  isValidIFrameUrl,
  getDomainFromUrl,
  canLoadUrl,
  DEFAULT_SANDBOX_ATTRIBUTES,
  STRICT_SANDBOX_ATTRIBUTES,
} from './iframeUtils'
