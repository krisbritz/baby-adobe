import { Action } from '../Action'
import { useLayerStore } from '../../../stores/layerStore'
import { Layer } from '../../../types/layer.types'
import { useCanvasStore } from '../../../stores/canvasStore'

interface LayerAddData {
  layer: Layer
}

export class LayerAddAction extends Action {
  constructor(data: LayerAddData) {
    super('layer-add', data)
  }

  execute(): void {
    const data = this.getData() as LayerAddData
    const { layers, addLayer, setActiveLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    // Check if layer already exists
    const exists = layers.some((l) => l.id === data.layer.id)
    if (!exists) {
      addLayer({ 
        name: data.layer.name, 
        imageData: data.layer.imageData || undefined,
        x: data.layer.x ?? 0,
        y: data.layer.y ?? 0,
        skipHistory: true // Skip history to avoid double action creation
      })
      setActiveLayer(data.layer.id)
    }

    if (engine) {
      engine.render()
    }
  }

  undo(): void {
    const data = this.getData() as LayerAddData
    const { deleteLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    deleteLayer(data.layer.id)

    if (engine) {
      engine.render()
    }
  }

  redo(): void {
    this.execute()
  }
}

