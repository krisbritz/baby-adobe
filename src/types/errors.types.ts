/**
 * Error types for Generative Fill feature
 * Based on PRD requirements for clear and actionable error messages
 */

export enum GenerativeFillErrorType {
  NO_SELECTION = 'NO_SELECTION',
  SELECTION_TOO_LARGE = 'SELECTION_TOO_LARGE',
  IMAGE_QUALITY_INSUFFICIENT = 'IMAGE_QUALITY_INSUFFICIENT',
  CONTENT_POLICY_VIOLATION = 'CONTENT_POLICY_VIOLATION',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  GENERATION_FAILED = 'GENERATION_FAILED',
  NO_SUBJECT_DETECTED = 'NO_SUBJECT_DETECTED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
}

export interface GenerativeFillError {
  type: GenerativeFillErrorType
  message: string
  recoveryActions?: RecoveryAction[]
  canRetry?: boolean
  canQueue?: boolean
}

export interface RecoveryAction {
  label: string
  action: () => void | Promise<void>
  primary?: boolean
}

/**
 * Error messages and recovery actions as specified in PRD
 */
export const ERROR_MESSAGES: Record<GenerativeFillErrorType, { message: string; canRetry: boolean; canQueue: boolean }> = {
  [GenerativeFillErrorType.NO_SELECTION]: {
    message: 'Please create a selection first',
    canRetry: false,
    canQueue: false,
  },
  [GenerativeFillErrorType.SELECTION_TOO_LARGE]: {
    message: 'Selection too large - Mask exceeds 50% of image area. Try a smaller selection.',
    canRetry: true,
    canQueue: false,
  },
  [GenerativeFillErrorType.IMAGE_QUALITY_INSUFFICIENT]: {
    message: 'Image quality insufficient - Source image too low resolution. Please use a higher quality image.',
    canRetry: false,
    canQueue: false,
  },
  [GenerativeFillErrorType.CONTENT_POLICY_VIOLATION]: {
    message: 'Content policy violation - Prompt contains restricted terms. Please modify your prompt.',
    canRetry: true,
    canQueue: false,
  },
  [GenerativeFillErrorType.SERVICE_UNAVAILABLE]: {
    message: 'Service temporarily unavailable - Firefly API is currently down. Your request can be queued for later processing.',
    canRetry: true,
    canQueue: true,
  },
  [GenerativeFillErrorType.GENERATION_FAILED]: {
    message: 'Generation failed - An error occurred while generating content. Please try again.',
    canRetry: true,
    canQueue: false,
  },
  [GenerativeFillErrorType.NO_SUBJECT_DETECTED]: {
    message: 'No subject detected in selection - AI cannot identify content to replace. Try adjusting your selection.',
    canRetry: true,
    canQueue: false,
  },
  [GenerativeFillErrorType.NETWORK_ERROR]: {
    message: 'Network error - Unable to connect to the service. Please check your internet connection.',
    canRetry: true,
    canQueue: true,
  },
  [GenerativeFillErrorType.TIMEOUT]: {
    message: 'Request timeout - Generation took too long. Please try again with a smaller selection.',
    canRetry: true,
    canQueue: false,
  },
}
