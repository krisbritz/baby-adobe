import { create } from 'zustand'
import { ShapeType } from '../types/tool.types'

interface ToolState {
  brushSize: number
  brushOpacity: number
  brushColor: string
  shapeType: ShapeType
  setBrushSize: (size: number) => void
  setBrushOpacity: (opacity: number) => void
  setBrushColor: (color: string) => void
  setShapeType: (shapeType: ShapeType) => void
}

export const useToolStore = create<ToolState>((set) => ({
  brushSize: 20,
  brushOpacity: 1,
  brushColor: '#FFFFFF', // Default to white
  shapeType: 'rectangle',
  setBrushSize: (size) => set({ brushSize: size }),
  setBrushOpacity: (opacity) => set({ brushOpacity: opacity }),
  setBrushColor: (color) => set({ brushColor: color }),
  setShapeType: (shapeType) => set({ shapeType }),
}))

