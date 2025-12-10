import { Tool, ToolEvent } from './Tool'
import { useToolStore } from '../../stores/toolStore'
import { useLayerStore } from '../../stores/layerStore'
import { useCanvasStore } from '../../stores/canvasStore'
import { useHistoryStore } from '../../stores/historyStore'
import { LayerUpdateAction } from '../history/actions/LayerUpdateAction'
import { ShapeType } from '../../types/tool.types'

export class ShapeTool extends Tool {
  private isDrawing = false
  private startX = 0
  private startY = 0
  private lastPreviewEndX = 0
  private lastPreviewEndY = 0

  constructor() {
    super('shape')
  }

  onActivate(): void {
    // Tool activated
  }

  onDeactivate(): void {
    // Tool deactivated
  }

  onMouseDown(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    this.isDrawing = true
    this.startX = event.x
    this.startY = event.y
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
    if (!this.isDrawing) return

    const { brushOpacity, brushColor, shapeType, brushSize } = useToolStore.getState()
    const engine = useCanvasStore.getState().engine
    if (!engine) return

    // Clear previous preview by re-rendering all layers
    engine.render()

    // Draw new preview on main canvas
    // Note: This will be cleared on next render, but that's fine for preview
    ctx.save()
    ctx.strokeStyle = this.hexToRgba(brushColor, brushOpacity)
    ctx.fillStyle = this.hexToRgba(brushColor, brushOpacity)
    ctx.lineWidth = brushSize
    this.drawShape(ctx, this.startX, this.startY, event.x, event.y, shapeType)
    ctx.restore()
    
    this.lastPreviewEndX = event.x
    this.lastPreviewEndY = event.y
  }

  onMouseUp(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    if (this.isDrawing) {
      this.isDrawing = false
      
      // Finalize the shape
      const { brushOpacity, brushColor, shapeType, brushSize } = useToolStore.getState()
      
      // Calculate shape bounds
      const minX = Math.min(this.startX, event.x)
      const minY = Math.min(this.startY, event.y)
      const maxX = Math.max(this.startX, event.x)
      const maxY = Math.max(this.startY, event.y)
      const width = maxX - minX
      const height = maxY - minY
      
      // Skip if shape is too small
      if (width < 1 && height < 1) return
      
      // Create a new layer for this shape
      const engine = useCanvasStore.getState().engine
      if (!engine) return
      
      const mainCanvas = engine.getCanvas()
      const shapeCanvas = document.createElement('canvas')
      shapeCanvas.width = mainCanvas.width
      shapeCanvas.height = mainCanvas.height
      const shapeCtx = shapeCanvas.getContext('2d')
      if (!shapeCtx) return
      
      // Draw the shape on the new canvas
      shapeCtx.strokeStyle = this.hexToRgba(brushColor, brushOpacity)
      shapeCtx.fillStyle = this.hexToRgba(brushColor, brushOpacity)
      shapeCtx.lineWidth = brushSize
      
      // Adjust coordinates to be relative to canvas origin
      this.drawShape(shapeCtx, this.startX, this.startY, event.x, event.y, shapeType)
      
      // Create new layer with the shape
      const { addLayer, setActiveLayer } = useLayerStore.getState()
      const shapeName = `${shapeType.charAt(0).toUpperCase() + shapeType.slice(1)} ${Date.now()}`
      addLayer({ 
        name: shapeName,
        x: 0,
        y: 0,
      })
      
      const newLayer = useLayerStore.getState().getActiveLayer()
      if (newLayer) {
        // Update the layer with the canvas
        useLayerStore.getState().updateLayer(newLayer.id, { canvas: shapeCanvas })
        
        // Create undo action
        const action = new LayerUpdateAction({
          layerId: newLayer.id,
          previousImageData: null,
          previousCanvas: null,
          newImageData: null,
          newCanvas: shapeCanvas,
        })
        
        useHistoryStore.getState().execute(action)
      }
      
      // Trigger re-render
      if (engine) {
        engine.render()
      }
    }
  }

  private drawShape(
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    shapeType: ShapeType
  ): void {
    const width = endX - startX
    const height = endY - startY

    switch (shapeType) {
      case 'rectangle': {
        ctx.strokeRect(startX, startY, width, height)
        break
      }

      case 'circle': {
        const centerX = startX + width / 2
        const centerY = startY + height / 2
        const radius = Math.min(Math.abs(width), Math.abs(height)) / 2
        ctx.beginPath()
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
        ctx.stroke()
        break
      }

      case 'line': {
        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(endX, endY)
        ctx.stroke()
        break
      }

      case 'ellipse': {
        const centerX = startX + width / 2
        const centerY = startY + height / 2
        const radiusX = Math.abs(width) / 2
        const radiusY = Math.abs(height) / 2
        ctx.beginPath()
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2)
        ctx.stroke()
        break
      }

      case 'triangle': {
        ctx.beginPath()
        ctx.moveTo(startX + width / 2, startY)
        ctx.lineTo(endX, endY)
        ctx.lineTo(startX, endY)
        ctx.closePath()
        ctx.stroke()
        break
      }
    }
  }
}
