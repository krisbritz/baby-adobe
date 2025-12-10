export interface SelectionBounds {
  x: number
  y: number
  width: number
  height: number
}

export class Selection {
  private bounds: SelectionBounds | null = null
  private mask: ImageData | null = null

  setBounds(bounds: SelectionBounds): void {
    this.bounds = bounds
  }

  getBounds(): SelectionBounds | null {
    return this.bounds
  }

  setMask(mask: ImageData): void {
    this.mask = mask
  }

  getMask(): ImageData | null {
    return this.mask
  }

  isEmpty(): boolean {
    return this.bounds === null
  }

  clear(): void {
    this.bounds = null
    this.mask = null
  }
}

