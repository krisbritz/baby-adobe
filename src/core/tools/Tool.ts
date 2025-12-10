import { ToolType } from '../../types/tool.types'

export interface ToolEvent {
  type: 'mousedown' | 'mousemove' | 'mouseup' | 'click'
  x: number
  y: number
  button: number
  shiftKey: boolean
  ctrlKey: boolean
  altKey: boolean
}

export abstract class Tool {
  protected type: ToolType

  constructor(type: ToolType) {
    this.type = type
  }

  getType(): ToolType {
    return this.type
  }

  abstract onMouseDown(event: ToolEvent, ctx: CanvasRenderingContext2D): void
  abstract onMouseMove(event: ToolEvent, ctx: CanvasRenderingContext2D): void
  abstract onMouseUp(event: ToolEvent, ctx: CanvasRenderingContext2D): void
  abstract onActivate(): void
  abstract onDeactivate(): void
}

