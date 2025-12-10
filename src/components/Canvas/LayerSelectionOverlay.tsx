import { useEffect, useRef } from 'react'
import { useLayerStore } from '../../stores/layerStore'
import { useCanvasStore } from '../../stores/canvasStore'

export default function LayerSelectionOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  const { selectedLayerId, layers } = useLayerStore()
  const { engine } = useCanvasStore()

  useEffect(() => {
    if (!canvasRef.current || !selectedLayerId || !engine) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      return
    }

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const selectedLayer = layers.find((l) => l.id === selectedLayerId)
    if (!selectedLayer) return

    // Get parent canvas size
    const mainCanvas = engine.getCanvas()
    canvas.width = mainCanvas.width
    canvas.height = mainCanvas.height

    let offset = 0

    const animate = () => {
      if (!selectedLayerId || !selectedLayer) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }
        return
      }

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Calculate bounds
      let width = 0
      let height = 0
      let x = selectedLayer.x ?? 0
      let y = selectedLayer.y ?? 0

      if (selectedLayer.canvas) {
        width = selectedLayer.canvas.width
        height = selectedLayer.canvas.height
      } else if (selectedLayer.imageData) {
        width = selectedLayer.imageData.width
        height = selectedLayer.imageData.height
      }

      if (width > 0 && height > 0) {
        // Draw selection with marching ants effect
        ctx.strokeStyle = '#00A4E4'
        ctx.lineWidth = 2
        ctx.setLineDash([4, 4])
        ctx.lineDashOffset = offset
        ctx.strokeRect(x, y, width, height)

        offset += 0.5
        animationFrameRef.current = requestAnimationFrame(animate)
      }
    }

    animate()

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
    }
  }, [selectedLayerId, layers, engine])

  if (!selectedLayerId) return null

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10"
      style={{ imageRendering: 'pixelated' }}
    />
  )
}
