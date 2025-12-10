import { Tool, ToolEvent } from './Tool'
import { useLayerStore } from '../../stores/layerStore'
import { useCanvasStore } from '../../stores/canvasStore'
import { useHistoryStore } from '../../stores/historyStore'
import { LayerUpdateAction } from '../history/actions/LayerUpdateAction'

export class MoveTool extends Tool {
  private isDragging = false
  private dragStartX = 0
  private dragStartY = 0
  private layerStartX = 0
  private layerStartY = 0
  private selectedLayerId: string | null = null

  constructor() {
    super('move')
  }

  onActivate(): void {
    // Tool activated
  }

  onDeactivate(): void {
    // Tool deactivated
  }

  private getLayerAtPoint(x: number, y: number): { layer: any; hit: boolean } | null {
    const layers = useLayerStore.getState().layers.filter((layer) => layer.visible)
    const engine = useCanvasStore.getState().engine
    if (!engine) return null

    // Check layers from top to bottom (reverse order)
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i]
      if (layer.locked) continue

      const layerX = layer.x ?? 0
      const layerY = layer.y ?? 0

      // Adjust coordinates relative to layer position
      const relativeX = x - layerX
      const relativeY = y - layerY

      // Check if point is within layer bounds
      let hit = false

      if (layer.canvas) {
        const width = layer.canvas.width
        const height = layer.canvas.height
        if (relativeX >= 0 && relativeX < width && relativeY >= 0 && relativeY < height) {
          const ctx = layer.canvas.getContext('2d')
          if (ctx) {
            // For canvas layers (brush strokes, shapes), check for non-transparent pixels
            const imageData = ctx.getImageData(relativeX, relativeY, 1, 1)
            const alpha = imageData.data[3]
            hit = alpha > 0
          }
        }
      } else if (layer.imageData) {
        // For imageData layers (imported images), allow selection anywhere within bounds
        const width = layer.imageData.width
        const height = layer.imageData.height
        if (relativeX >= 0 && relativeX < width && relativeY >= 0 && relativeY < height) {
          // Allow selection if within bounds (even if pixel is transparent)
          hit = true
        }
      }

      if (hit) {
        return { layer, hit: true }
      }
    }

    return null
  }

  onMouseDown(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    const result = this.getLayerAtPoint(event.x, event.y)
    
    if (result && result.hit) {
      this.selectedLayerId = result.layer.id
      useLayerStore.getState().setSelectedLayer(result.layer.id)
      this.isDragging = true
      this.dragStartX = event.x
      this.dragStartY = event.y
      this.layerStartX = result.layer.x ?? 0
      this.layerStartY = result.layer.y ?? 0
    } else {
      useLayerStore.getState().setSelectedLayer(null)
      this.selectedLayerId = null
    }

    const engine = useCanvasStore.getState().engine
    if (engine) {
      engine.render()
    }
  }

  onMouseMove(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    if (!this.isDragging || !this.selectedLayerId) return

    const deltaX = event.x - this.dragStartX
    const deltaY = event.y - this.dragStartY

    const newX = this.layerStartX + deltaX
    const newY = this.layerStartY + deltaY

    useLayerStore.getState().updateLayer(this.selectedLayerId, {
      x: newX,
      y: newY,
    })

    const engine = useCanvasStore.getState().engine
    if (engine) {
      engine.render()
    }
  }

  onMouseUp(event: ToolEvent, ctx: CanvasRenderingContext2D): void {
    if (this.isDragging && this.selectedLayerId) {
      const layer = useLayerStore.getState().layers.find((l) => l.id === this.selectedLayerId)
      if (layer) {
        // Save previous position
        const previousX = this.layerStartX
        const previousY = this.layerStartY
        const newX = layer.x ?? 0
        const newY = layer.y ?? 0

        // Only create history action if position actually changed
        if (previousX !== newX || previousY !== newY) {
          // Get current layer state
          const previousImageData = layer.imageData
          const previousCanvas = layer.canvas
          const newImageData = layer.imageData
          const newCanvas = layer.canvas

          const action = new LayerUpdateAction({
            layerId: this.selectedLayerId,
            previousImageData,
            previousCanvas,
            newImageData,
            newCanvas,
            previousX,
            previousY,
            newX,
            newY,
          })

          useHistoryStore.getState().execute(action)
        }
      }
    }

    this.isDragging = false
  }

  moveSelectedLayer(deltaX: number, deltaY: number): void {
    const selectedLayer = useLayerStore.getState().getSelectedLayer()
    if (!selectedLayer) return

    const newX = (selectedLayer.x ?? 0) + deltaX
    const newY = (selectedLayer.y ?? 0) + deltaY

    useLayerStore.getState().updateLayer(selectedLayer.id, {
      x: newX,
      y: newY,
    })

    const engine = useCanvasStore.getState().engine
    if (engine) {
      engine.render()
    }
  }
}
