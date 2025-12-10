export type ToolType = 'brush' | 'fill' | 'generative-fill' | 'shape' | 'move'

export type ShapeType = 'rectangle' | 'circle' | 'line' | 'ellipse' | 'triangle'

export interface ToolState {
  type: ToolType
  isActive: boolean
}

