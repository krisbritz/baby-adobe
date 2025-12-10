export type StylePreservation = 'match' | 'enhance' | 'creative'
export type ResolutionMode = 'standard' | 'high' | 'ultra-high'

export interface GenerativeFillRequest {
  imageData: ImageData
  mask: ImageData
  prompt: string
  negativePrompt?: string
  creativity?: number // 0-100
  stylePreservation?: StylePreservation
  numVariations?: number // 1-4
  resolutionMode?: ResolutionMode
  lightingConsistency?: boolean
  perspectivePreservation?: boolean
  randomSeed?: number
}

export interface GenerativeFillResponse {
  variations: ImageData[]
  processingTime: number
  confidence: number[]
  fromCache?: boolean // Indicates if result came from cache
}

export interface ContextAnalysis {
  lighting: {
    direction: number // degrees
    intensity: number // 0-1
    colorTemperature: number // Kelvin
    shadowType: 'hard' | 'soft'
  }
  scene: {
    type: 'portrait' | 'landscape' | 'product' | 'architecture' | 'other'
    objects: string[]
    depth: number[][] // depth map
  }
  style: {
    embedding: number[] // 512-dimensional vector
    colorPalette: string[] // dominant colors
    texture: 'smooth' | 'grainy' | 'textured'
    artisticStyle: 'photographic' | 'painted' | 'illustrated'
  }
}

export interface PromptSuggestion {
  text: string
  confidence: number
}

