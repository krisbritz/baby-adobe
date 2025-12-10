import { useState, useEffect, useRef } from 'react'
import { useSelectionStore } from '../../stores/selectionStore'
import { useCanvasStore } from '../../stores/canvasStore'
import { useLayerStore } from '../../stores/layerStore'
import { MockAIService } from '../../services/ai/MockAIService'
import { PostProcessor } from '../../core/generative-fill/PostProcessor'
import { GenerativeFillCache } from '../../services/ai/GenerativeFillCache'
import { validateGenerativeFillRequest } from '../../utils/validationUtils'
import { GenerativeFillError, GenerativeFillErrorType } from '../../types/errors.types'
import PromptInput from './PromptInput'
import VariationSelector from './VariationSelector'
import ErrorDisplay from './ErrorDisplay'
import AdvancedControls from './AdvancedControls'
import { StylePreservation, ResolutionMode } from '../../types/ai.types'

interface GenerativeFillDialogProps {
  isOpen: boolean
  onClose: () => void
  onApply: (imageData: ImageData) => void
}

export default function GenerativeFillDialog({
  isOpen,
  onClose,
  onApply,
}: GenerativeFillDialogProps) {
  const { mask, isActive } = useSelectionStore()
  const { engine } = useCanvasStore()
  const { getActiveLayer } = useLayerStore()
  const [prompt, setPrompt] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [variations, setVariations] = useState<ImageData[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [selectedVariation, setSelectedVariation] = useState<number | null>(null)
  const [isCached, setIsCached] = useState(false)
  const [error, setError] = useState<GenerativeFillError | null>(null)
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  
  // Advanced controls state
  const [creativity, setCreativity] = useState(70)
  const [numVariations, setNumVariations] = useState(4)
  const [resolutionMode, setResolutionMode] = useState<ResolutionMode>('standard')
  const [stylePreservation, setStylePreservation] = useState<StylePreservation>('match')
  const [lightingConsistency, setLightingConsistency] = useState(true)
  const [perspectivePreservation, setPerspectivePreservation] = useState(true)
  const [randomSeed, setRandomSeed] = useState<number | undefined>(undefined)

  const aiServiceRef = useRef(new MockAIService())
  const cacheRef = useRef(new GenerativeFillCache())
  const postProcessor = new PostProcessor()
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isOpen && isActive && mask) {
      analyzeContext()
    }
    
    // Cleanup on unmount or close
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }
      if (abortController) {
        abortController.abort()
      }
    }
  }, [isOpen, isActive, mask])

  const analyzeContext = async () => {
    if (!mask || !engine) return

    const activeLayer = getActiveLayer()
    if (!activeLayer || !activeLayer.imageData) return

    try {
      const context = await aiServiceRef.current.analyzeContext(activeLayer.imageData, mask)
      const promptSuggestions = await aiServiceRef.current.suggestPrompts(context)
      setSuggestions(promptSuggestions.map((s) => s.text))
    } catch (error) {
      console.error('Context analysis failed:', error)
    }
  }

  const handleCancel = () => {
    if (abortController) {
      abortController.abort()
      setAbortController(null)
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
      progressIntervalRef.current = null
    }
    setIsGenerating(false)
    setProgress(0)
    setStatusMessage('')
  }

  const handleGenerate = async () => {
    if (!mask || !engine || !prompt.trim()) return

    // Clear previous error
    setError(null)

    // Validate request
    const activeLayer = getActiveLayer()
    if (!activeLayer || !activeLayer.imageData) return

    const validation = validateGenerativeFillRequest(activeLayer.imageData, mask, prompt)
    if (!validation.valid && validation.error) {
      setError(validation.error)
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setStatusMessage('Analyzing context...')

    // Create abort controller for cancellation
    const controller = new AbortController()
    setAbortController(controller)

    try {
      // Simulate progress with status messages
      progressIntervalRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 30) {
            setStatusMessage('Analyzing context...')
          } else if (prev < 70) {
            setStatusMessage('Generating variations...')
          } else {
            setStatusMessage('Refining results...')
          }
          return Math.min(prev + 10, 90)
        })
      }, 200)

      const request = {
        imageData: activeLayer.imageData,
        mask,
        prompt,
        creativity: creativity / 100, // Convert 0-100 to 0-1
        stylePreservation,
        numVariations,
        resolutionMode,
        lightingConsistency,
        perspectivePreservation,
        randomSeed,
      }

      setIsCached(false)

      // Check cache first
      let response = await cacheRef.current.get(request)
      
      if (!response) {
        // Not in cache, generate new
        setStatusMessage('Generating...')
        response = await aiServiceRef.current.generate(request, controller.signal)
        
        // Cache the result
        if (response && !controller.signal.aborted) {
          await cacheRef.current.set(request, response)
        }
      } else {
        // Cache hit
        setIsCached(true)
        setStatusMessage('Loaded from cache')
        setProgress(100)
      }

      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }
      setProgress(100)
      setStatusMessage('Complete')

      // Check if result came from cache
      setIsCached(response.fromCache === true)

      // Post-process variations
      const processedVariations = response.variations.map((variation) => {
        const harmonized = postProcessor.harmonizeColors(
          variation,
          activeLayer.imageData!,
          mask,
          0.5
        )
        return postProcessor.blendSeamlessly(harmonized, activeLayer.imageData!, mask, 5)
      })

      setVariations(processedVariations)
      setSelectedVariation(0)
      setError(null)
    } catch (error) {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
        progressIntervalRef.current = null
      }

      if (error instanceof Error) {
        if (error.message === 'Generation cancelled') {
          setStatusMessage('Cancelled')
          setError(null)
          return
        }

        // Map error to GenerativeFillError
        setError({
          type: GenerativeFillErrorType.GENERATION_FAILED,
          message: error.message || 'Generation failed. Please try again.',
          canRetry: true,
        })
      } else {
        setError({
          type: GenerativeFillErrorType.GENERATION_FAILED,
          message: 'An unexpected error occurred. Please try again.',
          canRetry: true,
        })
      }
    } finally {
      setIsGenerating(false)
      setProgress(0)
      setStatusMessage('')
      setAbortController(null)
    }
  }

  const handleRetry = () => {
    setError(null)
    handleGenerate()
  }

  const handleApply = () => {
    if (selectedVariation !== null && variations[selectedVariation]) {
      onApply(variations[selectedVariation])
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-adobe-gray rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white">AI Generate</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {!isActive && (
          <div className="mb-4 p-3 bg-yellow-900 bg-opacity-50 rounded text-yellow-200 text-sm">
            Please create a selection first
          </div>
        )}

        <PromptInput
          prompt={prompt}
          suggestions={suggestions}
          onPromptChange={setPrompt}
          onSuggestionClick={(suggestion) => setPrompt(suggestion)}
        />

        {/* Advanced Controls Toggle */}
        <div className="mt-4">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between w-full px-3 py-2 bg-adobe-dark hover:bg-adobe-light-gray rounded text-sm text-gray-300 transition-colors"
          >
            <span>Advanced Options</span>
            <svg
              className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {showAdvanced && (
            <div className="mt-2 p-4 bg-adobe-dark rounded border border-adobe-light-gray">
              <AdvancedControls
                creativity={creativity}
                numVariations={numVariations}
                resolutionMode={resolutionMode}
                stylePreservation={stylePreservation}
                lightingConsistency={lightingConsistency}
                perspectivePreservation={perspectivePreservation}
                randomSeed={randomSeed}
                onCreativityChange={setCreativity}
                onNumVariationsChange={setNumVariations}
                onResolutionModeChange={setResolutionMode}
                onStylePreservationChange={setStylePreservation}
                onLightingConsistencyChange={setLightingConsistency}
                onPerspectivePreservationChange={setPerspectivePreservation}
                onRandomSeedChange={setRandomSeed}
              />
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={handleGenerate}
            disabled={!isActive || !prompt.trim() || isGenerating}
            className="flex-1 py-2 px-4 bg-adobe-blue hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-white font-semibold"
          >
            {isGenerating ? `Generating... ${progress}%` : 'Generate'}
          </button>
          {isGenerating && (
            <button
              onClick={handleCancel}
              className="py-2 px-4 bg-red-600 hover:bg-red-700 rounded text-white font-semibold"
            >
              Cancel
            </button>
          )}
        </div>

        {isGenerating && (
          <div className="mt-4">
            {statusMessage && (
              <div className="mb-2 text-sm text-gray-400">{statusMessage}</div>
            )}
            <div className="w-full bg-adobe-dark rounded-full h-2">
              <div
                className="bg-adobe-blue h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <ErrorDisplay
            error={error}
            onRetry={handleRetry}
            onDismiss={() => setError(null)}
          />
        )}

        {isCached && !isGenerating && (
          <div className="mt-2 text-sm text-green-400 flex items-center gap-2">
            <span>✓</span>
            <span>Loaded from cache (instant result)</span>
          </div>
        )}

        {variations.length > 0 && (
          <div className="mt-6">
            <VariationSelector
              variations={variations}
              selectedIndex={selectedVariation}
              onSelect={setSelectedVariation}
            />
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleApply}
                className="flex-1 py-2 px-4 bg-adobe-blue hover:bg-blue-600 rounded text-white font-semibold"
              >
                Apply
              </button>
              <button
                onClick={handleGenerate}
                className="flex-1 py-2 px-4 bg-adobe-light-gray hover:bg-adobe-gray rounded text-white"
              >
                Regenerate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

