import { Tool, ToolEvent } from './Tool'
import { useToolStore } from '../../stores/toolStore'
import { useLayerStore } from '../../stores/layerStore'
import { useCanvasStore } from '../../stores/canvasStore'
import { useHistoryStore } from '../../stores/historyStore'
import { LayerUpdateAction } from '../history/actions/LayerUpdateAction'

export class FillTool extends Tool {
  private previousImageData: ImageData | null = null
  private previousCanvas: HTMLCanvasElement | null = null

  constructor() {
    super('fill')
  }

  onActivate(): void {
    // No setup needed
  }

  onDeactivate(): void {
    // No cleanup needed
  }

  onMouseDown(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    const activeLayer = useLayerStore.getState().getActiveLayer()
    if (!activeLayer) return

    // Save previous state for undo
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

    // Get or create layer canvas
    let layerCanvas = activeLayer.canvas
    let layerCtx: CanvasRenderingContext2D | null = null

    if (!layerCanvas) {
      // Create a new canvas for the layer
      const engine = useCanvasStore.getState().engine
      if (!engine) return

      const mainCanvas = engine.getCanvas()
      layerCanvas = document.createElement('canvas')
      layerCanvas.width = mainCanvas.width
      layerCanvas.height = mainCanvas.height
      layerCtx = layerCanvas.getContext('2d')

      if (!layerCtx) return

      // If layer has existing imageData, draw it
      if (activeLayer.imageData) {
        layerCtx.putImageData(activeLayer.imageData, 0, 0)
      }

      useLayerStore.getState().updateLayer(activeLayer.id, { canvas: layerCanvas })
    } else {
      layerCtx = layerCanvas.getContext('2d')
    }

    if (!layerCtx) return

    // Perform flood fill
    this.performFloodFill(layerCtx, Math.floor(event.x), Math.floor(event.y), activeLayer.id)

    // Save state immediately after fill (since fill is an instant operation)
    const updatedLayer = useLayerStore.getState().getActiveLayer()
    if (!updatedLayer || !updatedLayer.canvas) return

    // Get the updated image data
    const newImageData = layerCtx.getImageData(
      0,
      0,
      updatedLayer.canvas.width,
      updatedLayer.canvas.height
    )

    // Clone the canvas for the action
    const newCanvas = document.createElement('canvas')
    newCanvas.width = updatedLayer.canvas.width
    newCanvas.height = updatedLayer.canvas.height
    const newCtx = newCanvas.getContext('2d')
    if (newCtx) {
      newCtx.drawImage(updatedLayer.canvas, 0, 0)
    }

    // Create undo action
    const action = new LayerUpdateAction({
      layerId: updatedLayer.id,
      previousImageData: this.previousImageData,
      previousCanvas: this.previousCanvas,
      newImageData: newImageData,
      newCanvas: newCanvas,
    })

    useHistoryStore.getState().execute(action)
  }

  onMouseMove(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    // Fill tool doesn't need mouse move
  }

  onMouseUp(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    // Fill is completed on mouse down, nothing to do here
  }

  private hexToRgba(hex: string, opacity: number = 1): { r: number; g: number; b: number; a: number } {
    hex = hex.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    return { r, g, b, a: opacity }
  }

  private getPixelColor(imageData: ImageData, x: number, y: number): { r: number; g: number; b: number; a: number } | null {
    if (x < 0 || x >= imageData.width || y < 0 || y >= imageData.height) {
      return null
    }

    const index = (y * imageData.width + x) * 4
    return {
      r: imageData.data[index],
      g: imageData.data[index + 1],
      b: imageData.data[index + 2],
      a: imageData.data[index + 3],
    }
  }

  private setPixelColor(imageData: ImageData, x: number, y: number, color: { r: number; g: number; b: number; a: number }): void {
    if (x < 0 || x >= imageData.width || y < 0 || y >= imageData.height) {
      return
    }

    const index = (y * imageData.width + x) * 4
    imageData.data[index] = color.r
    imageData.data[index + 1] = color.g
    imageData.data[index + 2] = color.b
    imageData.data[index + 3] = Math.round(color.a * 255)
  }

  private colorsMatch(
    color1: { r: number; g: number; b: number; a: number },
    color2: { r: number; g: number; b: number; a: number },
    tolerance: number = 0
  ): boolean {
    return (
      Math.abs(color1.r - color2.r) <= tolerance &&
      Math.abs(color1.g - color2.g) <= tolerance &&
      Math.abs(color1.b - color2.b) <= tolerance &&
      Math.abs(color1.a - color2.a) <= tolerance
    )
  }

  private performFloodFill(ctx: CanvasRenderingContext2D, startX: number, startY: number, layerId: string): void {
    const { brushColor, brushOpacity } = useToolStore.getState()
    const fillColor = this.hexToRgba(brushColor, brushOpacity)

    // Get current image data
    const canvas = ctx.canvas
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

    // Get the color at the start position
    const targetColor = this.getPixelColor(imageData, startX, startY)
    if (!targetColor) return

    // If the target color matches the fill color, no need to fill
    if (this.colorsMatch(targetColor, fillColor)) {
      return
    }

    // Queue-based flood fill algorithm
    const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }]
    const visited = new Set<string>()

    while (queue.length > 0) {
      const { x, y } = queue.shift()!
      const key = `${x},${y}`

      if (visited.has(key)) continue
      visited.add(key)

      const pixelColor = this.getPixelColor(imageData, x, y)
      if (!pixelColor) continue

      // Check if this pixel matches the target color
      if (!this.colorsMatch(pixelColor, targetColor)) continue

      // Fill this pixel
      this.setPixelColor(imageData, x, y, fillColor)

      // Add neighbors to queue
      const neighbors = [
        { x: x + 1, y },
        { x: x - 1, y },
        { x, y: y + 1 },
        { x, y: y - 1 },
      ]

      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.x},${neighbor.y}`
        if (!visited.has(neighborKey)) {
          queue.push(neighbor)
        }
      }
    }

    // Put the modified image data back
    ctx.putImageData(imageData, 0, 0)

    // Trigger re-render
    const engine = useCanvasStore.getState().engine
    if (engine) {
      engine.render()
    }
  }
}
