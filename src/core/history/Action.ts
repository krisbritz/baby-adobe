import { HistoryAction } from '../../types/history.types'

export abstract class Action {
  protected id: string
  protected type: string
  protected timestamp: number
  protected data: unknown

  constructor(type: string, data: unknown) {
    this.id = `action-${Date.now()}-${Math.random()}`
    this.type = type
    this.timestamp = Date.now()
    this.data = data
  }

  getId(): string {
    return this.id
  }

  getType(): string {
    return this.type
  }

  getTimestamp(): number {
    return this.timestamp
  }

  getData(): unknown {
    return this.data
  }

  abstract execute(): void
  abstract undo(): void
  abstract redo(): void

  toHistoryAction(): HistoryAction {
    return {
      id: this.id,
      type: this.type,
      timestamp: this.timestamp,
      data: this.data,
    }
  }
}

