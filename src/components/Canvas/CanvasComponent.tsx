import { useEffect, useRef } from 'react'
import { useCanvasStore } from '../../stores/canvasStore'
import { useLayerStore } from '../../stores/layerStore'
import { CanvasEngine } from '../../core/canvas/CanvasEngine'
import { BrushTool } from '../../core/tools/BrushTool'
import { FillTool } from '../../core/tools/FillTool'
import { ShapeTool } from '../../core/tools/ShapeTool'
import { MoveTool } from '../../core/tools/MoveTool'
import { ToolEvent } from '../../core/tools/Tool'

export default function CanvasComponent() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<CanvasEngine | null>(null)
  const toolRef = useRef<BrushTool | FillTool | ShapeTool | MoveTool | null>(null)
  const { initializeCanvas, currentTool } = useCanvasStore()

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return

    const canvas = canvasRef.current
    const container = containerRef.current

    // Initialize canvas engine
    const engine = new CanvasEngine(canvas)
    engineRef.current = engine

    // Set canvas size to container size
    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
      engine.setSize(rect.width, rect.height)
      engine.render()
    }

    resizeCanvas()
    initializeCanvas(engine)

    // Initialize default layer
    const { layers, addLayer, setActiveLayer } = useLayerStore.getState()
    if (layers.length === 0) {
      addLayer({ name: 'Background' })
      const newLayers = useLayerStore.getState().layers
      if (newLayers.length > 0) {
        setActiveLayer(newLayers[0].id)
      }
    }

    // Handle window resize
    window.addEventListener('resize', resizeCanvas)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      engine.destroy()
    }
  }, [initializeCanvas])

  // Update tool when currentTool changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !engineRef.current) return

    const ctx = engineRef.current.getContext()

    // Cleanup previous tool
    if (toolRef.current) {
      toolRef.current.onDeactivate()
    }

    // Create new tool
    switch (currentTool) {
      case 'brush':
        toolRef.current = new BrushTool()
        break
      case 'fill':
        toolRef.current = new FillTool()
        break
      case 'shape':
        toolRef.current = new ShapeTool()
        break
      case 'move':
        toolRef.current = new MoveTool()
        break
      default:
        toolRef.current = null
    }

    if (toolRef.current) {
      toolRef.current.onActivate()
    }
  }, [currentTool])

  const getMousePos = (e: MouseEvent): { x: number; y: number } => {
    if (!canvasRef.current) return { x: 0, y: 0 }
    const rect = canvasRef.current.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const createToolEvent = (e: MouseEvent, type: 'mousedown' | 'mousemove' | 'mouseup'): ToolEvent => {
    const pos = getMousePos(e)
    return {
      type,
      x: pos.x,
      y: pos.y,
      button: e.button,
      shiftKey: e.shiftKey,
      ctrlKey: e.ctrlKey,
      altKey: e.altKey,
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!toolRef.current || !engineRef.current) return
    const ctx = engineRef.current.getContext()
    const event = createToolEvent(e.nativeEvent, 'mousedown')
    toolRef.current.onMouseDown(event, ctx)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!toolRef.current || !engineRef.current) return
    const ctx = engineRef.current.getContext()
    const event = createToolEvent(e.nativeEvent, 'mousemove')
    toolRef.current.onMouseMove(event, ctx)
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!toolRef.current || !engineRef.current) return
    const ctx = engineRef.current.getContext()
    const event = createToolEvent(e.nativeEvent, 'mouseup')
    toolRef.current.onMouseUp(event, ctx)
  }

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 ${currentTool === 'move' ? 'cursor-move' : 'cursor-crosshair'}`}
        style={{ imageRendering: 'pixelated' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />
    </div>
  )
}

