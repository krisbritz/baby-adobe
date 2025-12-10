import { Selection, SelectionBounds } from './Selection'

export class SelectionManager {
  private selection: Selection = new Selection()

  setRectSelection(bounds: SelectionBounds): void {
    this.selection.setBounds(bounds)
    this.createMaskFromBounds(bounds)
  }

  private createMaskFromBounds(bounds: SelectionBounds): void {
    const canvas = document.createElement('canvas')
    canvas.width = bounds.width
    canvas.height = bounds.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const mask = ctx.getImageData(0, 0, canvas.width, canvas.height)
    this.selection.setMask(mask)
  }

  getSelection(): Selection {
    return this.selection
  }

  clear(): void {
    this.selection.clear()
  }
}

