import { GenerativeFillService } from './GenerativeFillService'
import { GenerativeFillRequest, GenerativeFillResponse, ContextAnalysis, PromptSuggestion } from '../../types/ai.types'
import { GenerativeFillCache } from './GenerativeFillCache'
import { GenerativeFillErrorType, GenerativeFillError } from '../../types/errors.types'

export class MockAIService extends GenerativeFillService {
  private cache: GenerativeFillCache
  private abortController: AbortController | null = null

  constructor() {
    super()
    this.cache = new GenerativeFillCache(50, 2 * 1024 * 1024 * 1024) // 50 entries, 2GB max
  }

  /**
   * Cancel the current generation request
   */
  cancel(): void {
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
  }

  async generate(request: GenerativeFillRequest, signal?: AbortSignal): Promise<GenerativeFillResponse> {
    // Check cache first
    const cached = await this.cache.get(request)
    if (cached) {
      console.log('Cache hit! Returning cached result.')
      return {
        ...cached,
        fromCache: true,
      }
    }

    console.log('Cache miss. Generating new result...')
    
    // Create abort controller if not provided
    this.abortController = signal ? null : new AbortController()
    const abortSignal = signal || this.abortController.signal
    
    // Simulate API delay with cancellation support
    try {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => resolve(), 2000)
        
        abortSignal.addEventListener('abort', () => {
          clearTimeout(timeout)
          reject(new Error('Generation cancelled'))
        })
      })
    } catch (error) {
      if (error instanceof Error && error.message === 'Generation cancelled') {
        throw error
      }
    }
    
    // Check if cancelled after delay
    if (abortSignal.aborted) {
      throw new Error('Generation cancelled')
    }

    // Generate variations based on numVariations parameter
    const numVariations = request.numVariations || 4
    const variations: ImageData[] = []
    
    // Generate color variations based on creativity level
    const baseColors = [
      { r: 200, g: 200, b: 200 },
      { r: 180, g: 220, b: 200 },
      { r: 200, g: 180, b: 220 },
      { r: 220, g: 200, b: 180 },
    ]
    
    // Adjust colors based on creativity (higher creativity = more variation)
    const creativity = request.creativity || 0.7
    const colorVariation = Math.floor(creativity * 40) // 0-40 pixel variation

    for (let i = 0; i < numVariations; i++) {
      const baseColor = baseColors[i % baseColors.length]
      const color = {
        r: Math.max(0, Math.min(255, baseColor.r + (Math.random() - 0.5) * colorVariation)),
        g: Math.max(0, Math.min(255, baseColor.g + (Math.random() - 0.5) * colorVariation)),
        b: Math.max(0, Math.min(255, baseColor.b + (Math.random() - 0.5) * colorVariation)),
      }
      const canvas = document.createElement('canvas')
      canvas.width = request.mask.width
      canvas.height = request.mask.height
      const ctx = canvas.getContext('2d')
      if (!ctx) continue

      const imageData = ctx.createImageData(canvas.width, canvas.height)
      const data = imageData.data

      // Fill with color based on mask
      for (let i = 0; i < data.length; i += 4) {
        const maskIndex = i
        const maskAlpha = request.mask.data[maskIndex + 3] || 0

        if (maskAlpha > 0) {
          data[i] = color.r // R
          data[i + 1] = color.g // G
          data[i + 2] = color.b // B
          data[i + 3] = maskAlpha // A
        }
      }

      ctx.putImageData(imageData, 0, 0)
      variations.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
    }

    // Adjust processing time based on resolution mode
    let processingTime = 2000
    if (request.resolutionMode === 'high') {
      processingTime = 3000
    } else if (request.resolutionMode === 'ultra-high') {
      processingTime = 5000
    }

    // Generate confidence scores for variations
    const confidence = variations.map((_, i) => 0.85 - i * 0.05)

    const response: GenerativeFillResponse = {
      variations,
      processingTime,
      confidence,
      fromCache: false,
    }

    // Store in cache
    await this.cache.set(request, response)

    return response
  }

  async analyzeContext(imageData: ImageData, mask: ImageData): Promise<ContextAnalysis> {
    // Mock context analysis
    return {
      lighting: {
        direction: 45,
        intensity: 0.7,
        colorTemperature: 5500,
        shadowType: 'soft',
      },
      scene: {
        type: 'other',
        objects: [],
        depth: [],
      },
      style: {
        embedding: new Array(512).fill(0).map(() => Math.random()),
        colorPalette: ['#FFFFFF', '#CCCCCC', '#999999'],
        texture: 'smooth',
        artisticStyle: 'photographic',
      },
    }
  }

  async suggestPrompts(context: ContextAnalysis): Promise<PromptSuggestion[]> {
    return [
      { text: 'Remove object', confidence: 0.9 },
      { text: 'Add background', confidence: 0.8 },
      { text: 'Extend image', confidence: 0.7 },
    ]
  }
}

