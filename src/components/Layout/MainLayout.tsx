import { useState, useEffect, useRef } from 'react'
import Sidebar from './Sidebar'
import CanvasComponent from '../Canvas/CanvasComponent'
import Toolbar from '../Toolbar/Toolbar'
import LayersPanel from '../LayersPanel/LayersPanel'
import PropertiesPanel from '../PropertiesPanel/PropertiesPanel'
import GenerativeFillDialog from '../GenerativeFill/GenerativeFillDialog'
import { useCanvasStore } from '../../stores/canvasStore'
import { useLayerStore } from '../../stores/layerStore'
import { useHistoryStore } from '../../stores/historyStore'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { loadImageFile, saveImageData } from '../../utils/fileUtils'
import { ImageProcessor } from '../../services/image/ImageProcessor'

export default function MainLayout() {
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true)
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true)
  const [isGenerativeFillOpen, setIsGenerativeFillOpen] = useState(false)
  const { currentTool, setTool, engine } = useCanvasStore()
  const { updateLayer, getActiveLayer, clearAll, layers, addLayer, setActiveLayer } = useLayerStore()
  const { undo, redo } = useHistoryStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Check if there's any content drawn on the page
  const hasContent = layers.some(
    (layer) => layer.imageData !== null || layer.canvas !== null
  )

  // Open generative fill dialog when tool is selected
  useEffect(() => {
    if (currentTool === 'generative-fill') {
      setIsGenerativeFillOpen(true)
    } else {
      setIsGenerativeFillOpen(false)
    }
  }, [currentTool])

  // Enable keyboard shortcuts
  useKeyboardShortcuts()

  const handleGenerativeFillApply = (imageData: ImageData) => {
    const activeLayer = getActiveLayer()
    if (activeLayer) {
      updateLayer(activeLayer.id, { imageData })
      if (engine) {
        engine.render()
      }
    }
    setTool('brush') // Switch back to brush tool
  }

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all layers? This cannot be undone.')) {
      clearAll()
      if (engine) {
        engine.render()
      }
    }
  }

  const handleUndo = () => {
    undo()
    if (engine) {
      engine.render()
    }
  }

  const handleRedo = () => {
    redo()
    if (engine) {
      engine.render()
    }
  }

  const handleImportImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      let imageData = await loadImageFile(file)
      
      // Scale image to fit within canvas if canvas is available
      if (engine) {
        const canvas = engine.getCanvas()
        const canvasWidth = canvas.width
        const canvasHeight = canvas.height
        const imageWidth = imageData.width
        const imageHeight = imageData.height

        // Calculate scale factor to fit image within canvas (maintaining aspect ratio)
        if (imageWidth > canvasWidth || imageHeight > canvasHeight) {
          const scaleX = canvasWidth / imageWidth
          const scaleY = canvasHeight / imageHeight
          const scale = Math.min(scaleX, scaleY)
          
          const newWidth = Math.floor(imageWidth * scale)
          const newHeight = Math.floor(imageHeight * scale)
          
          imageData = ImageProcessor.resizeImageData(imageData, newWidth, newHeight)
        }
      }
      
      const newLayer = addLayer({ name: file.name, imageData })
      if (engine) {
        engine.render()
      }
    } catch (error) {
      alert('Failed to load image: ' + (error instanceof Error ? error.message : 'Unknown error'))
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleExportImage = async () => {
    if (!engine) return

    const canvas = engine.getCanvas()
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Create a temporary canvas to composite all visible layers
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = canvas.width
    tempCanvas.height = canvas.height
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return

    // Draw background
    tempCtx.fillStyle = '#2D2D2D'
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height)

    // Draw all visible layers
    const visibleLayers = layers.filter((layer) => layer.visible)
    for (const layer of visibleLayers) {
      tempCtx.save()
      tempCtx.globalAlpha = layer.opacity
      tempCtx.globalCompositeOperation = layer.blendMode === 'normal' ? 'source-over' : layer.blendMode

      if (layer.canvas) {
        tempCtx.drawImage(layer.canvas, 0, 0)
      } else if (layer.imageData) {
        tempCtx.putImageData(layer.imageData, 0, 0)
      }

      tempCtx.restore()
    }

    // Get final image data and save
    const finalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height)
    await saveImageData(finalImageData, 'baby-adobe-export.png', 'png')
  }

  return (
    <div className="flex flex-col h-screen bg-adobe-dark">
      {/* Top Toolbar */}
      <div className="h-12 bg-adobe-gray border-b border-adobe-light-gray flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-white">Baby Adobe</h1>
          <div className="w-px h-6 bg-adobe-light-gray" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 bg-adobe-light-gray hover:bg-adobe-gray rounded text-sm text-white transition-colors"
            title="Import Image"
          >
            📁 Import
          </button>
          <button
            onClick={handleExportImage}
            disabled={!hasContent}
            className="px-3 py-1.5 bg-adobe-light-gray hover:bg-adobe-gray disabled:bg-adobe-dark disabled:text-gray-600 disabled:cursor-not-allowed rounded text-sm text-white transition-colors"
            title="Export Image"
          >
            💾 Save
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImportImage}
            className="hidden"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            className="px-3 py-1.5 bg-adobe-light-gray hover:bg-adobe-gray rounded text-sm text-white transition-colors"
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            onClick={handleRedo}
            className="px-3 py-1.5 bg-adobe-light-gray hover:bg-adobe-gray rounded text-sm text-white transition-colors"
            title="Redo (Ctrl+Shift+Z)"
          >
            ↷ Redo
          </button>
          <div className="w-px h-6 bg-adobe-light-gray mx-1" />
          <button
            onClick={handleClear}
            disabled={!hasContent}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-adobe-dark disabled:text-gray-600 disabled:cursor-not-allowed rounded text-sm text-white transition-colors"
            title="Clear all layers"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          isOpen={leftSidebarOpen}
          onToggle={() => setLeftSidebarOpen(!leftSidebarOpen)}
          position="left"
        >
          <Toolbar />
        </Sidebar>

        {/* Main Canvas Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 relative bg-adobe-gray">
            <CanvasComponent />
          </div>
        </div>

        {/* Right Sidebar */}
        <Sidebar
          isOpen={rightSidebarOpen}
          onToggle={() => setRightSidebarOpen(!rightSidebarOpen)}
          position="right"
        >
          <div className="flex flex-col h-full">
            <LayersPanel />
            <PropertiesPanel />
          </div>
        </Sidebar>
      </div>
      <GenerativeFillDialog
        isOpen={isGenerativeFillOpen}
        onClose={() => {
          setIsGenerativeFillOpen(false)
          setTool('brush')
        }}
        onApply={handleGenerativeFillApply}
      />
    </div>
  )
}

