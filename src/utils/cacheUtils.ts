/**
 * Utility functions for generating cache keys and hashing image data
 */

/**
 * Generates a simple hash from image data
 * In production, this would use a more robust hashing algorithm like SHA-256
 */
export async function hashImageData(imageData: ImageData): Promise<string> {
  // Use a simple hash based on image dimensions and a sample of pixels
  // For a more robust implementation, use Web Crypto API with SHA-256
  const sampleSize = Math.min(100, imageData.width * imageData.height)
  const step = Math.floor((imageData.width * imageData.height) / sampleSize)
  
  let hash = 0
  const data = imageData.data
  
  for (let i = 0; i < data.length; i += step * 4) {
    const r = data[i] || 0
    const g = data[i + 1] || 0
    const b = data[i + 2] || 0
    const a = data[i + 3] || 0
    
    hash = ((hash << 5) - hash) + r
    hash = ((hash << 5) - hash) + g
    hash = ((hash << 5) - hash) + b
    hash = ((hash << 5) - hash) + a
    hash = hash & hash // Convert to 32-bit integer
  }
  
  return `${imageData.width}x${imageData.height}_${Math.abs(hash).toString(36)}`
}

/**
 * Generates a cache key from a Generative Fill request
 */
export async function generateCacheKey(
  imageData: ImageData,
  mask: ImageData,
  prompt: string,
  creativity?: number,
  stylePreservation?: string,
  numVariations?: number,
  resolutionMode?: string,
  lightingConsistency?: boolean,
  perspectivePreservation?: boolean,
  randomSeed?: number
): Promise<string> {
  const imageHash = await hashImageData(imageData)
  const maskHash = await hashImageData(mask)
  const params = [
    prompt.toLowerCase().trim(),
    creativity?.toFixed(2) || '0.70',
    stylePreservation || 'match',
    numVariations?.toString() || '4',
    resolutionMode || 'standard',
    lightingConsistency !== undefined ? lightingConsistency.toString() : 'true',
    perspectivePreservation !== undefined ? perspectivePreservation.toString() : 'true',
    randomSeed?.toString() || '',
  ].join('|')
  
  return `${imageHash}_${maskHash}_${params}`
}

/**
 * Converts ImageData to a format suitable for storage
 */
export function imageDataToBlob(imageData: ImageData): Promise<Blob> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    canvas.width = imageData.width
    canvas.height = imageData.height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      resolve(new Blob())
      return
    }
    
    ctx.putImageData(imageData, 0, 0)
    canvas.toBlob((blob) => {
      resolve(blob || new Blob())
    }, 'image/png')
  })
}

/**
 * Converts a Blob back to ImageData
 */
export function blobToImageData(blob: Blob, width: number, height: number): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(blob)
    
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Failed to get canvas context'))
        return
      }
      
      ctx.drawImage(img, 0, 0, width, height)
      const imageData = ctx.getImageData(0, 0, width, height)
      URL.revokeObjectURL(url)
      resolve(imageData)
    }
    
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image from blob'))
    }
    
    img.src = url
  })
}
