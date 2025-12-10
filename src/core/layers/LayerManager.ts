import { Layer } from './Layer'
import { Layer as LayerType, BlendMode } from '../../types/layer.types'

export class LayerManager {
  private layers: Layer[] = []

  addLayer(options?: { name?: string; imageData?: ImageData }): Layer {
    const newLayer = new Layer({
      id: `layer-${Date.now()}-${Math.random()}`,
      name: options?.name || `Layer ${this.layers.length + 1}`,
      opacity: 1,
      blendMode: 'normal',
      visible: true,
      locked: false,
      imageData: options?.imageData || null,
      canvas: null,
    })
    this.layers.push(newLayer)
    return newLayer
  }

  removeLayer(id: string): boolean {
    const index = this.layers.findIndex((layer) => layer.getId() === id)
    if (index !== -1) {
      this.layers.splice(index, 1)
      return true
    }
    return false
  }

  getLayer(id: string): Layer | null {
    return this.layers.find((layer) => layer.getId() === id) || null
  }

  getAllLayers(): Layer[] {
    return [...this.layers]
  }

  getVisibleLayers(): Layer[] {
    return this.layers.filter((layer) => layer.isVisible())
  }

  reorderLayer(fromIndex: number, toIndex: number): void {
    if (fromIndex < 0 || fromIndex >= this.layers.length) return
    if (toIndex < 0 || toIndex >= this.layers.length) return

    const [moved] = this.layers.splice(fromIndex, 1)
    this.layers.splice(toIndex, 0, moved)
  }

  moveLayerUp(id: string): void {
    const index = this.layers.findIndex((layer) => layer.getId() === id)
    if (index < this.layers.length - 1) {
      this.reorderLayer(index, index + 1)
    }
  }

  moveLayerDown(id: string): void {
    const index = this.layers.findIndex((layer) => layer.getId() === id)
    if (index > 0) {
      this.reorderLayer(index, index - 1)
    }
  }

  duplicateLayer(id: string): Layer | null {
    const layer = this.getLayer(id)
    if (!layer) return null

    const layerData = layer.toData()
    const newLayer = new Layer({
      ...layerData,
      id: `layer-${Date.now()}-${Math.random()}`,
      name: `${layerData.name} copy`,
    })
    this.layers.push(newLayer)
    return newLayer
  }
}

