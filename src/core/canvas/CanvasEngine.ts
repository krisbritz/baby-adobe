import { Layer } from '../../types/layer.types'
import { useLayerStore } from '../../stores/layerStore'

export class CanvasEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private animationFrameId: number | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) {
      throw new Error('Failed to get 2D context from canvas')
    }
    this.ctx = context
  }

  setSize(width: number, height: number) {
    this.canvas.width = width
    this.canvas.height = height
  }

  render() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
    }

    this.animationFrameId = requestAnimationFrame(() => {
      this.clear()
      this.renderLayers()
      this.animationFrameId = null
    })
  }

  private clear() {
    this.ctx.fillStyle = '#2D2D2D'
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private renderLayers() {
    const layers = useLayerStore.getState().layers.filter((layer) => layer.visible)

    for (const layer of layers) {
      if (!layer.canvas && !layer.imageData) continue

      this.ctx.save()
      this.ctx.translate(layer.x ?? 0, layer.y ?? 0)
      this.ctx.globalAlpha = layer.opacity
      this.ctx.globalCompositeOperation = this.getBlendMode(layer.blendMode)

      if (layer.canvas) {
        this.ctx.drawImage(layer.canvas, 0, 0)
      } else if (layer.imageData) {
        this.ctx.putImageData(layer.imageData, 0, 0)
      }

      this.ctx.restore()
    }
  }

  private getBlendMode(mode: string): GlobalCompositeOperation {
    const blendModeMap: Record<string, GlobalCompositeOperation> = {
      normal: 'source-over',
      multiply: 'multiply',
      screen: 'screen',
      overlay: 'overlay',
      'soft-light': 'soft-light',
      'hard-light': 'hard-light',
      'color-dodge': 'color-dodge',
      'color-burn': 'color-burn',
      darken: 'darken',
      lighten: 'lighten',
      difference: 'difference',
      exclusion: 'exclusion',
    }
    return blendModeMap[mode] || 'source-over'
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas
  }

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
    }
  }
}

