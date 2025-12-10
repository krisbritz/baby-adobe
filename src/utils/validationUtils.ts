/**
 * Validation utilities for Generative Fill requests
 * Implements validation rules from PRD
 */

import { GenerativeFillErrorType, GenerativeFillError } from '../types/errors.types'

export interface ValidationResult {
  valid: boolean
  error?: GenerativeFillError
}

/**
 * Validates a Generative Fill request before processing
 */
export function validateGenerativeFillRequest(
  imageData: ImageData | null,
  mask: ImageData | null,
  prompt: string
): ValidationResult {
  // Check if selection exists
  if (!mask || !imageData) {
    return {
      valid: false,
      error: {
        type: GenerativeFillErrorType.NO_SELECTION,
        message: 'Please create a selection first',
        canRetry: false,
      },
    }
  }

  // Check selection size (must be less than 50% of image area)
  const imageArea = imageData.width * imageData.height
  const maskArea = calculateMaskArea(mask)
  const maskPercentage = (maskArea / imageArea) * 100

  if (maskPercentage > 50) {
    return {
      valid: false,
      error: {
        type: GenerativeFillErrorType.SELECTION_TOO_LARGE,
        message: `Selection too large - Mask covers ${maskPercentage.toFixed(1)}% of image area. Try a smaller selection (max 50%).`,
        canRetry: true,
        recoveryActions: [
          {
            label: 'Reduce selection size',
            action: () => {
              // This would be handled by the UI
            },
          },
        ],
      },
    }
  }

  // Check image quality (minimum resolution)
  const minResolution = 100 * 100 // 100x100 pixels minimum
  if (imageArea < minResolution) {
    return {
      valid: false,
      error: {
        type: GenerativeFillErrorType.IMAGE_QUALITY_INSUFFICIENT,
        message: 'Image quality insufficient - Source image too low resolution. Please use a higher quality image (minimum 100x100 pixels).',
        canRetry: false,
      },
    }
  }

  // Check prompt validity
  if (!prompt || prompt.trim().length === 0) {
    return {
      valid: false,
      error: {
        type: GenerativeFillErrorType.NO_SELECTION,
        message: 'Please enter a prompt',
        canRetry: false,
      },
    }
  }

  // Check for content policy violations (basic check)
  const restrictedTerms = ['violence', 'explicit', 'illegal'] // Simplified list
  const lowerPrompt = prompt.toLowerCase()
  const hasRestrictedTerm = restrictedTerms.some((term) => lowerPrompt.includes(term))

  if (hasRestrictedTerm) {
    return {
      valid: false,
      error: {
        type: GenerativeFillErrorType.CONTENT_POLICY_VIOLATION,
        message: 'Content policy violation - Prompt contains restricted terms. Please modify your prompt.',
        canRetry: true,
        recoveryActions: [
          {
            label: 'Edit prompt',
            action: () => {
              // This would be handled by the UI
            },
          },
        ],
      },
    }
  }

  return { valid: true }
}

/**
 * Calculate the area covered by a mask
 */
function calculateMaskArea(mask: ImageData): number {
  let area = 0
  const data = mask.data

  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 0) {
      // Pixel is part of the mask
      area++
    }
  }

  return area
}

/**
 * Check if mask has any content (not empty)
 */
export function hasMaskContent(mask: ImageData): boolean {
  const data = mask.data
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 128) {
      // At least 50% opacity
      return true
    }
  }
  return false
}
