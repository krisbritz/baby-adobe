import { StylePreservation, ResolutionMode } from '../../types/ai.types'

export interface AdvancedControlsProps {
  creativity: number
  numVariations: number
  resolutionMode: ResolutionMode
  stylePreservation: StylePreservation
  lightingConsistency: boolean
  perspectivePreservation: boolean
  randomSeed: number | undefined
  onCreativityChange: (value: number) => void
  onNumVariationsChange: (value: number) => void
  onResolutionModeChange: (value: ResolutionMode) => void
  onStylePreservationChange: (value: StylePreservation) => void
  onLightingConsistencyChange: (value: boolean) => void
  onPerspectivePreservationChange: (value: boolean) => void
  onRandomSeedChange: (value: number | undefined) => void
}

export default function AdvancedControls({
  creativity,
  numVariations,
  resolutionMode,
  stylePreservation,
  lightingConsistency,
  perspectivePreservation,
  randomSeed,
  onCreativityChange,
  onNumVariationsChange,
  onResolutionModeChange,
  onStylePreservationChange,
  onLightingConsistencyChange,
  onPerspectivePreservationChange,
  onRandomSeedChange,
}: AdvancedControlsProps) {
  return (
    <div className="mt-4 space-y-4">
      {/* Creativity Slider */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm text-gray-300">Creativity</label>
          <span className="text-sm text-gray-400">{creativity}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={creativity}
          onChange={(e) => onCreativityChange(Number(e.target.value))}
          className="w-full h-2 bg-adobe-dark rounded-lg appearance-none cursor-pointer accent-adobe-blue"
        />
        <p className="text-xs text-gray-500 mt-1">
          Controls how much AI deviates from original style
        </p>
      </div>

      {/* Number of Variations */}
      <div>
        <label className="text-sm text-gray-300 mb-2 block">Number of Variations</label>
        <select
          value={numVariations}
          onChange={(e) => onNumVariationsChange(Number(e.target.value))}
          className="w-full px-3 py-2 bg-adobe-dark border border-adobe-light-gray rounded text-white text-sm focus:outline-none focus:border-adobe-blue"
        >
          <option value={1}>1 variation</option>
          <option value={2}>2 variations</option>
          <option value={3}>3 variations</option>
          <option value={4}>4 variations</option>
        </select>
      </div>

      {/* Resolution Mode */}
      <div>
        <label className="text-sm text-gray-300 mb-2 block">Resolution Mode</label>
        <select
          value={resolutionMode}
          onChange={(e) => onResolutionModeChange(e.target.value as ResolutionMode)}
          className="w-full px-3 py-2 bg-adobe-dark border border-adobe-light-gray rounded text-white text-sm focus:outline-none focus:border-adobe-blue"
        >
          <option value="standard">Standard</option>
          <option value="high">High</option>
          <option value="ultra-high">Ultra-High</option>
        </select>
      </div>

      {/* Style Preservation */}
      <div>
        <label className="text-sm text-gray-300 mb-2 block">Style Preservation</label>
        <select
          value={stylePreservation}
          onChange={(e) => onStylePreservationChange(e.target.value as StylePreservation)}
          className="w-full px-3 py-2 bg-adobe-dark border border-adobe-light-gray rounded text-white text-sm focus:outline-none focus:border-adobe-blue"
        >
          <option value="match">Match Original</option>
          <option value="enhance">Enhance</option>
          <option value="creative">Creative Freedom</option>
        </select>
      </div>

      {/* Lighting Consistency Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <label className="text-sm text-gray-300">Lighting Consistency</label>
          <p className="text-xs text-gray-500 mt-1">
            Match lighting direction and intensity
          </p>
        </div>
        <button
          onClick={() => onLightingConsistencyChange(!lightingConsistency)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            lightingConsistency ? 'bg-adobe-blue' : 'bg-adobe-light-gray'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              lightingConsistency ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Perspective Preservation Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <label className="text-sm text-gray-300">Perspective Preservation</label>
          <p className="text-xs text-gray-500 mt-1">
            Maintain original perspective
          </p>
        </div>
        <button
          onClick={() => onPerspectivePreservationChange(!perspectivePreservation)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            perspectivePreservation ? 'bg-adobe-blue' : 'bg-adobe-light-gray'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              perspectivePreservation ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Random Seed Input */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm text-gray-300">Random Seed</label>
          <button
            onClick={() => onRandomSeedChange(undefined)}
            className="text-xs text-adobe-blue hover:text-blue-400"
          >
            Auto
          </button>
        </div>
        <input
          type="number"
          min="0"
          max="999999"
          value={randomSeed ?? ''}
          onChange={(e) => {
            const value = e.target.value
            onRandomSeedChange(value === '' ? undefined : Number(value))
          }}
          placeholder="Auto"
          className="w-full px-3 py-2 bg-adobe-dark border border-adobe-light-gray rounded text-white text-sm focus:outline-none focus:border-adobe-blue"
        />
        <p className="text-xs text-gray-500 mt-1">
          Set seed for reproducible results (leave empty for random)
        </p>
      </div>
    </div>
  )
}
