/**
 * Result Pattern Types
 * Type-safe error handling without exceptions
 */

/**
 * Generic Result type for operations that can succeed or fail
 */
export type Result<T, E> = Success<T> | Failure<E>

/**
 * Success result containing data
 */
export interface Success<T> {
  success: true
  data: T
}

/**
 * Failure result containing error information
 */
export interface Failure<E> {
  success: false
  error: E
}

/**
 * TabManager-specific error types
 */
export type TabError =
  | { code: 'LIMIT_REACHED'; current: number; max: number }
  | { code: 'TAB_NOT_FOUND'; tabId: string }
  | { code: 'INVALID_URL'; url: string; reason: string }
  | { code: 'INVALID_CONFIG'; field: string; reason: string }

/**
 * Specific Result types for TabManager operations
 */
export type OpenTabResult = Result<string, TabError>
export type CloseTabResult = Result<void, TabError>
export type UpdateTabResult = Result<void, TabError>

/**
 * Helper to create a successful result
 */
export const success = <T>(data: T): Success<T> => ({
  success: true,
  data,
})

/**
 * Helper to create a failed result
 */
export const failure = <E>(error: E): Failure<E> => ({
  success: false,
  error,
})

/**
 * Type guard to check if result is successful
 */
export const isSuccess = <T, E>(result: Result<T, E>): result is Success<T> => {
  return result.success === true
}

/**
 * Type guard to check if result is a failure
 */
export const isFailure = <T, E>(result: Result<T, E>): result is Failure<E> => {
  return result.success === false
}

/**
 * Unwrap result data or throw error
 * Use with caution - prefer explicit success/failure checks
 */
export const unwrap = <T, E>(result: Result<T, E>): T => {
  if (isSuccess(result)) {
    return result.data
  }
  throw new Error(`Cannot unwrap failed result: ${JSON.stringify(result.error)}`)
}

/**
 * Unwrap result data or return default value
 */
export const unwrapOr = <T, E>(result: Result<T, E>, defaultValue: T): T => {
  return isSuccess(result) ? result.data : defaultValue
}

/**
 * Map successful result to new value
 */
export const map = <T, U, E>(result: Result<T, E>, fn: (data: T) => U): Result<U, E> => {
  return isSuccess(result) ? success(fn(result.data)) : result
}

/**
 * Map error to new error type
 */
export const mapError = <T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> => {
  return isFailure(result) ? failure(fn(result.error)) : result
}
