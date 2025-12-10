import { Layer as LayerType, BlendMode } from '../../types/layer.types'

export class Layer {
  private data: LayerType

  constructor(data: LayerType) {
    this.data = { ...data }
  }

  getId(): string {
    return this.data.id
  }

  getName(): string {
    return this.data.name
  }

  setName(name: string): void {
    this.data.name = name
  }

  getOpacity(): number {
    return this.data.opacity
  }

  setOpacity(opacity: number): void {
    this.data.opacity = Math.max(0, Math.min(1, opacity))
  }

  getBlendMode(): BlendMode {
    return this.data.blendMode
  }

  setBlendMode(blendMode: BlendMode): void {
    this.data.blendMode = blendMode
  }

  isVisible(): boolean {
    return this.data.visible
  }

  setVisible(visible: boolean): void {
    this.data.visible = visible
  }

  isLocked(): boolean {
    return this.data.locked
  }

  setLocked(locked: boolean): void {
    this.data.locked = locked
  }

  getImageData(): ImageData | null {
    return this.data.imageData
  }

  setImageData(imageData: ImageData | null): void {
    this.data.imageData = imageData
  }

  getCanvas(): HTMLCanvasElement | null {
    return this.data.canvas
  }

  setCanvas(canvas: HTMLCanvasElement | null): void {
    this.data.canvas = canvas
  }

  toData(): LayerType {
    return { ...this.data }
  }
}

