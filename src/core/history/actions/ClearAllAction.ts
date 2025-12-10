import { Action } from '../Action'
import { useLayerStore } from '../../../stores/layerStore'
import { Layer } from '../../../types/layer.types'
import { useCanvasStore } from '../../../stores/canvasStore'

interface ClearAllData {
  previousLayers: Layer[]
  previousActiveLayerId: string | null
}

export class ClearAllAction extends Action {
  constructor(data: ClearAllData) {
    super('clear-all', data)
  }

  execute(): void {
    const { clearAll } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    clearAll(true) // Skip history to avoid double action creation

    if (engine) {
      engine.render()
    }
  }

  undo(): void {
    const data = this.getData() as ClearAllData
    const { layers, setActiveLayer } = useLayerStore.getState()
    const engine = useCanvasStore.getState().engine

    // Restore all layers
    data.previousLayers.forEach((layer) => {
      const exists = layers.some((l) => l.id === layer.id)
      if (!exists) {
        useLayerStore.getState().addLayer({
          name: layer.name,
          imageData: layer.imageData || undefined,
          x: layer.x ?? 0,
          y: layer.y ?? 0,
          skipHistory: true, // Skip history to avoid double action creation
        })
      }
    })

    if (data.previousActiveLayerId) {
      setActiveLayer(data.previousActiveLayerId)
    }

    if (engine) {
      engine.render()
    }
  }

  redo(): void {
    this.execute()
  }
}

