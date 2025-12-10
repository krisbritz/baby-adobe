import { create } from 'zustand'
import { ToolType } from '../types/tool.types'
import { CanvasEngine } from '../core/canvas/CanvasEngine'

interface CanvasState {
  engine: CanvasEngine | null
  currentTool: ToolType
  setTool: (tool: ToolType) => void
  initializeCanvas: (engine: CanvasEngine) => void
}

export const useCanvasStore = create<CanvasState>((set) => ({
  engine: null,
  currentTool: 'brush',
  setTool: (tool) => set({ currentTool: tool }),
  initializeCanvas: (engine) => set({ engine }),
}))

