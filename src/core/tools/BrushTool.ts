import { Tool, ToolEvent } from './Tool'
import { useToolStore } from '../../stores/toolStore'
import { useLayerStore } from '../../stores/layerStore'
import { useCanvasStore } from '../../stores/canvasStore'
import { useHistoryStore } from '../../stores/historyStore'
import { LayerUpdateAction } from '../history/actions/LayerUpdateAction'

export class BrushTool extends Tool {
  private isDrawing = false
  private lastX = 0
  private lastY = 0
  private layerCanvas: HTMLCanvasElement | null = null
  private layerCtx: CanvasRenderingContext2D | null = null
  private previousImageData: ImageData | null = null
  private previousCanvas: HTMLCanvasElement | null = null

  constructor() {
    super('brush')
  }

  onActivate(): void {
    this.setupLayerCanvas()
  }

  onDeactivate(): void {
    // Cleanup if needed
  }

  private setupLayerCanvas(): void {
    const activeLayer = useLayerStore.getState().getActiveLayer()
    if (!activeLayer) {
      const { addLayer, setActiveLayer } = useLayerStore.getState()
      addLayer()
      const newActiveLayer = useLayerStore.getState().getActiveLayer()
      if (newActiveLayer) {
        this.createLayerCanvas(newActiveLayer.id)
      }
      return
    }
    this.createLayerCanvas(activeLayer.id)
  }

  private createLayerCanvas(layerId: string): void {
    const layer = useLayerStore.getState().layers.find((l) => l.id === layerId)
    if (!layer) return

    const canvas = document.createElement('canvas')
    const engine = useCanvasStore.getState().engine
    if (engine) {
      const mainCanvas = engine.getCanvas()
      canvas.width = mainCanvas.width
      canvas.height = mainCanvas.height
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // If layer has existing imageData, draw it
    if (layer.imageData) {
      ctx.putImageData(layer.imageData, 0, 0)
    }

    this.layerCanvas = canvas
    this.layerCtx = ctx

    useLayerStore.getState().updateLayer(layerId, { canvas })
  }

  onMouseDown(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    // Save previous state BEFORE setting up canvas (capture current state)
    const activeLayer = useLayerStore.getState().getActiveLayer()
    if (activeLayer) {
      // Clone imageData if it exists
      if (activeLayer.imageData) {
        const canvas = document.createElement('canvas')
        canvas.width = activeLayer.imageData.width
        canvas.height = activeLayer.imageData.height
        const tempCtx = canvas.getContext('2d')
        if (tempCtx) {
          tempCtx.putImageData(activeLayer.imageData, 0, 0)
          this.previousImageData = tempCtx.getImageData(0, 0, canvas.width, canvas.height)
        }
      } else {
        this.previousImageData = null
      }
      
      // Clone canvas if it exists
      if (activeLayer.canvas) {
        const canvas = document.createElement('canvas')
        canvas.width = activeLayer.canvas.width
        canvas.height = activeLayer.canvas.height
        const tempCtx = canvas.getContext('2d')
        if (tempCtx) {
          tempCtx.drawImage(activeLayer.canvas, 0, 0)
          this.previousCanvas = canvas
        }
      } else {
        this.previousCanvas = null
      }
    } else {
      this.previousImageData = null
      this.previousCanvas = null
    }
    
    this.isDrawing = true
    this.lastX = event.x
    this.lastY = event.y
    this.setupLayerCanvas()
    this.drawPoint(event.x, event.y)
  }

  private hexToRgba(hex: string, opacity: number): string {
    // Remove # if present
    hex = hex.replace('#', '')
    
    // Parse hex to RGB
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    
    return `rgba(${r}, ${g}, ${b}, ${opacity})`
  }

  onMouseMove(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    if (!this.isDrawing || !this.layerCtx) return

    const { brushSize, brushOpacity, brushColor } = useToolStore.getState()

    this.layerCtx.strokeStyle = this.hexToRgba(brushColor, brushOpacity)
    this.layerCtx.lineWidth = brushSize
    this.layerCtx.lineCap = 'round'
    this.layerCtx.lineJoin = 'round'

    this.layerCtx.beginPath()
    this.layerCtx.moveTo(this.lastX, this.lastY)
    this.layerCtx.lineTo(event.x, event.y)
    this.layerCtx.stroke()

    this.lastX = event.x
    this.lastY = event.y

    // Trigger re-render
    const engine = useCanvasStore.getState().engine
    if (engine) {
      engine.render()
    }
  }

  onMouseUp(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    if (this.isDrawing) {
      this.isDrawing = false
      // Save layer state and create undo action
      if (this.layerCanvas && this.layerCtx) {
        const activeLayer = useLayerStore.getState().getActiveLayer()
        if (activeLayer) {
          const imageData = this.layerCtx.getImageData(
            0,
            0,
            this.layerCanvas.width,
            this.layerCanvas.height)
          
          // Clone the canvas for the action (so we have an independent copy)
          const newCanvas = document.createElement('canvas')
          newCanvas.width = this.layerCanvas.width
          newCanvas.height = this.layerCanvas.height
          const newCtx = newCanvas.getContext('2d')
          if (newCtx) {
            newCtx.drawImage(this.layerCanvas, 0, 0)
          }
          
          // Clone the imageData for the action
          const newImageData = this.layerCtx.getImageData(
            0,
            0,
            this.layerCanvas.width,
            this.layerCanvas.height
          )
          
          // Create undo action and execute it (which will update the layer and add to history)
          const action = new LayerUpdateAction({
            layerId: activeLayer.id,
            previousImageData: this.previousImageData,
            previousCanvas: this.previousCanvas,
            newImageData: newImageData,
            newCanvas: newCanvas,
          })
          
          // Execute the action (which will update the layer and add to history)
          useHistoryStore.getState().execute(action)
        }
      }
    }
  }

  private drawPoint(x: number, y: number): void {
    if (!this.layerCtx) return

    const { brushSize, brushOpacity, brushColor } = useToolStore.getState()

    this.layerCtx.fillStyle = this.hexToRgba(brushColor, brushOpacity)
    this.layerCtx.beginPath()
    this.layerCtx.arc(x, y, brushSize / 2, 0, Math.PI * 2)
    this.layerCtx.fill()

    const engine = useCanvasStore.getState().engine
    if (engine) {
      engine.render()
    }
  }
}

