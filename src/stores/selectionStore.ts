import { create } from 'zustand'

interface RectSelection {
  x: number
  y: number
  width: number
  height: number
}

interface SelectionState {
  rectSelection: RectSelection | null
  selectionType: 'rect' | 'ellipse' | null
  mask: ImageData | null
  isActive: boolean
  setRectSelection: (rect: RectSelection, type?: 'rect' | 'ellipse') => void
  clearSelection: () => void
  finalizeSelection: () => void
  setMask: (mask: ImageData) => void
  getSelectionBounds: () => RectSelection | null
}

export const useSelectionStore = create<SelectionState>((set, get) => ({
  rectSelection: null,
  selectionType: null,
  mask: null,
  isActive: false,
  setRectSelection: (rect, type = 'rect') => set({ rectSelection: rect, selectionType: type, isActive: true }),
  clearSelection: () => set({ rectSelection: null, selectionType: null, mask: null, isActive: false }),
  finalizeSelection: () => {
    const { rectSelection, selectionType } = get()
    if (rectSelection) {
      // Convert selection to mask
      const canvas = document.createElement('canvas')
      canvas.width = rectSelection.width
      canvas.height = rectSelection.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.fillStyle = 'white'
        if (selectionType === 'ellipse') {
          ctx.beginPath()
          ctx.ellipse(
            rectSelection.width / 2,
            rectSelection.height / 2,
            rectSelection.width / 2,
            rectSelection.height / 2,
            0,
            0,
            Math.PI * 2
          )
          ctx.fill()
        } else {
          ctx.fillRect(0, 0, canvas.width, canvas.height)
        }
        const mask = ctx.getImageData(0, 0, canvas.width, canvas.height)
        set({ mask, isActive: true })
      }
    }
  },
  setMask: (mask) => set({ mask, isActive: true }),
  getSelectionBounds: () => get().rectSelection,
}))

