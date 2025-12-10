import { Action } from '../Action'
import { useLayerStore } from '../../../stores/layerStore'
import { Layer } from '../../../types/layer.types'
import { useCanvasStore } from '../../../stores/canvasStore'

interface LayerUpdateData {
  layerId: string
  previousImageData?: ImageData | null
  previousCanvas?: HTMLCanvasElement | null
  newImageData?: ImageData | null
  newCanvas?: HTMLCanvasElement | null
  previousX?: number
  previousY?: number
  newX?: number
  newY?: number
}

export class LayerUpdateAction extends Action {
  constructor(data: LayerUpdateData) {
    super('layer-update', data)
  }

  execute(): void {
    const data = this.getData() as LayerUpdateData
    const { updateLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    // Clone the new canvas if it exists
    let newCanvasClone: HTMLCanvasElement | null = null
    if (data.newCanvas !== undefined && data.newCanvas !== null) {
      const canvas = document.createElement('canvas')
      canvas.width = data.newCanvas.width
      canvas.height = data.newCanvas.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(data.newCanvas, 0, 0)
        newCanvasClone = canvas
      }
    }

    // Clone the new imageData if it exists
    let newImageDataClone: ImageData | null = null
    if (data.newImageData !== undefined && data.newImageData !== null) {
      const canvas = document.createElement('canvas')
      canvas.width = data.newImageData.width
      canvas.height = data.newImageData.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.putImageData(data.newImageData, 0, 0)
        newImageDataClone = ctx.getImageData(0, 0, canvas.width, canvas.height)
      }
    }

    const updates: any = {}
    if (newImageDataClone !== undefined || data.newImageData !== undefined) {
      updates.imageData = newImageDataClone
    }
    if (newCanvasClone !== undefined || data.newCanvas !== undefined) {
      updates.canvas = newCanvasClone
    }
    if (data.newX !== undefined) {
      updates.x = data.newX
    }
    if (data.newY !== undefined) {
      updates.y = data.newY
    }
    updateLayer(data.layerId, updates)

    if (engine) {
      engine.render()
    }
  }

  undo(): void {
    const data = this.getData() as LayerUpdateData
    const { updateLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    // Clone the previous canvas if it exists
    let previousCanvasClone: HTMLCanvasElement | null = null
    if (data.previousCanvas !== undefined && data.previousCanvas !== null) {
      const canvas = document.createElement('canvas')
      canvas.width = data.previousCanvas.width
      canvas.height = data.previousCanvas.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(data.previousCanvas, 0, 0)
        previousCanvasClone = canvas
      }
    }

    // Clone the previous imageData if it exists
    let previousImageDataClone: ImageData | null = null
    if (data.previousImageData !== undefined && data.previousImageData !== null) {
      const canvas = document.createElement('canvas')
      canvas.width = data.previousImageData.width
      canvas.height = data.previousImageData.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.putImageData(data.previousImageData, 0, 0)
        previousImageDataClone = ctx.getImageData(0, 0, canvas.width, canvas.height)
      }
    }

    const updates: any = {}
    if (previousImageDataClone !== undefined || data.previousImageData !== undefined) {
      updates.imageData = previousImageDataClone
    }
    if (previousCanvasClone !== undefined || data.previousCanvas !== undefined) {
      updates.canvas = previousCanvasClone
    }
    if (data.previousX !== undefined) {
      updates.x = data.previousX
    }
    if (data.previousY !== undefined) {
      updates.y = data.previousY
    }
    updateLayer(data.layerId, updates)

    if (engine) {
      engine.render()
    }
  }

  redo(): void {
    this.execute()
  }
}

