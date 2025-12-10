export class Mask {
  private imageData: ImageData
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D

  constructor(width: number, height: number) {
    this.canvas = document.createElement('canvas')
    this.canvas.width = width
    this.canvas.height = height
    const ctx = this.canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Failed to create canvas context for mask')
    }
    this.ctx = ctx
    this.imageData = ctx.createImageData(width, height)
  }

  getImageData(): ImageData {
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)
  }

  setImageData(imageData: ImageData): void {
    this.ctx.putImageData(imageData, 0, 0)
    this.imageData = imageData
  }

  getPixel(x: number, y: number): number {
    const index = (y * this.canvas.width + x) * 4
    return this.imageData.data[index + 3] // Alpha channel
  }

  setPixel(x: number, y: number, value: number): void {
    const index = (y * this.canvas.width + x) * 4
    this.imageData.data[index] = value // R
    this.imageData.data[index + 1] = value // G
    this.imageData.data[index + 2] = value // B
    this.imageData.data[index + 3] = value // A
  }

  getWidth(): number {
    return this.canvas.width
  }

  getHeight(): number {
    return this.canvas.height
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.imageData = this.ctx.createImageData(this.canvas.width, this.canvas.height)
  }
}

