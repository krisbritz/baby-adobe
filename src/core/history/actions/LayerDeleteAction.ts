import { Action } from '../Action'
import { useLayerStore } from '../../../stores/layerStore'
import { Layer } from '../../../types/layer.types'
import { useCanvasStore } from '../../../stores/canvasStore'

interface LayerDeleteData {
  layer: Layer
  previousActiveLayerId: string | null
}

export class LayerDeleteAction extends Action {
  constructor(data: LayerDeleteData) {
    super('layer-delete', data)
  }

  execute(): void {
    const data = this.getData() as LayerDeleteData
    const { deleteLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    deleteLayer(data.layer.id, true) // Skip history to avoid double action creation

    if (engine) {
      engine.render()
    }
  }

  undo(): void {
    const data = this.getData() as LayerDeleteData
    const { layers, addLayer, setActiveLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    // Restore the layer
    const exists = layers.some((l) => l.id === data.layer.id)
    if (!exists) {
      addLayer({ 
        name: data.layer.name, 
        imageData: data.layer.imageData || undefined,
        x: data.layer.x ?? 0,
        y: data.layer.y ?? 0,
        skipHistory: true // Skip history to avoid double action creation
      })
      setActiveLayer(data.previousActiveLayerId || data.layer.id)
    }

    if (engine) {
      engine.render()
    }
  }

  redo(): void {
    this.execute()
  }
}

