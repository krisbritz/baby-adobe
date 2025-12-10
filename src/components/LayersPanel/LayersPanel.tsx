import { useState } from 'react'
import { useLayerStore } from '../../stores/layerStore'
import { BlendMode } from '../../types/layer.types'
import { useCanvasStore } from '../../stores/canvasStore'

const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'soft-light', label: 'Soft Light' },
  { value: 'hard-light', label: 'Hard Light' },
  { value: 'color-dodge', label: 'Color Dodge' },
  { value: 'color-burn', label: 'Color Burn' },
  { value: 'darken', label: 'Darken' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'difference', label: 'Difference' },
  { value: 'exclusion', label: 'Exclusion' },
]

export default function LayersPanel() {
  const { layers, activeLayerId, setActiveLayer, addLayer, deleteLayer, updateLayer, reorderLayer } = useLayerStore()
  const { engine } = useCanvasStore()
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [expandedLayer, setExpandedLayer] = useState<string | null>(null)

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newLayers = [...layers]
    const dragged = newLayers[draggedIndex]
    newLayers.splice(draggedIndex, 1)
    newLayers.splice(index, 0, dragged)

    reorderLayer(draggedIndex, index)
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const handleOpacityChange = (layerId: string, opacity: number) => {
    updateLayer(layerId, { opacity })
    if (engine) {
      engine.render()
    }
  }

  const handleBlendModeChange = (layerId: string, blendMode: BlendMode) => {
    updateLayer(layerId, { blendMode })
    if (engine) {
      engine.render()
    }
  }

  const handleVisibilityToggle = (layerId: string, visible: boolean) => {
    updateLayer(layerId, { visible })
    if (engine) {
      engine.render()
    }
  }

  return (
    <div className="p-4 border-b border-adobe-light-gray">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-sm font-semibold text-gray-300">Layers</h2>
        <button
          onClick={() => addLayer({ name: `Layer ${layers.length + 1}` })}
          className="px-2 py-1 text-xs bg-adobe-blue hover:bg-blue-600 rounded text-white"
        >
          +
        </button>
      </div>
      <div className="space-y-1 max-h-96 overflow-y-auto">
        {layers.map((layer, index) => (
          <div
            key={layer.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`p-2 rounded cursor-pointer border-2 ${
              activeLayerId === layer.id
                ? 'bg-adobe-blue text-white border-adobe-blue'
                : 'bg-adobe-light-gray text-gray-300 hover:bg-adobe-gray border-transparent'
            } ${draggedIndex === index ? 'opacity-50' : ''}`}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 flex-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleVisibilityToggle(layer.id, !layer.visible)
                  }}
                  className="text-sm"
                  title={layer.visible ? 'Hide layer' : 'Show layer'}
                >
                  {layer.visible ? '👁️' : '👁️‍🗨️'}
                </button>
                <span
                  className="text-sm flex-1 cursor-pointer"
                  onClick={() => setActiveLayer(layer.id)}
                >
                  {layer.name}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setExpandedLayer(expandedLayer === layer.id ? null : layer.id)
                }}
                className="text-xs px-1"
              >
                {expandedLayer === layer.id ? '▼' : '▶'}
              </button>
              {layers.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteLayer(layer.id)
                  }}
                  className="text-xs hover:text-red-400 ml-1"
                >
                  ×
                </button>
              )}
            </div>

            {expandedLayer === layer.id && (
              <div className="mt-2 space-y-2 pt-2 border-t border-adobe-gray">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Opacity: {Math.round(layer.opacity * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={layer.opacity * 100}
                    onChange={(e) => handleOpacityChange(layer.id, Number(e.target.value) / 100)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Blend Mode</label>
                  <select
                    value={layer.blendMode}
                    onChange={(e) => handleBlendModeChange(layer.id, e.target.value as BlendMode)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full p-1 bg-adobe-dark border border-adobe-light-gray rounded text-xs text-white"
                  >
                    {BLEND_MODES.map((mode) => (
                      <option key={mode.value} value={mode.value}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

