import { Action } from './Action'
import { HistoryState } from '../../types/history.types'

export class HistoryManager {
  private maxHistorySize = 50
  private past: Action[] = []
  private present: Action | null = null
  private future: Action[] = []

  execute(action: Action): void {
    // Clear future when new action is executed
    this.future = []

    // Execute the action
    action.execute()

    // Add current present to past if it exists
    if (this.present) {
      this.past.push(this.present)
      // Limit history size
      if (this.past.length > this.maxHistorySize) {
        this.past.shift()
      }
    }

    // Set new action as present
    this.present = action
  }

  undo(): boolean {
    if (!this.present) {
      return false
    }

    // Undo present action
    this.present.undo()

    // Move present to future
    this.future.unshift(this.present)

    // Get last action from past (or null if past is empty)
    const lastAction = this.past.pop()
    this.present = lastAction || null

    return true
  }

  redo(): boolean {
    if (this.future.length === 0) {
      return false
    }

    // Get first action from future
    const nextAction = this.future.shift()
    if (!nextAction) {
      return false
    }

    // Redo the action
    nextAction.redo()

    // Move present to past if it exists
    if (this.present) {
      this.past.push(this.present)
      // Limit history size
      if (this.past.length > this.maxHistorySize) {
        this.past.shift()
      }
    }

    // Set next action as present
    this.present = nextAction

    return true
  }

  canUndo(): boolean {
    return this.present !== null
  }

  canRedo(): boolean {
    return this.future.length > 0
  }

  clear(): void {
    this.past = []
    this.present = null
    this.future = []
  }

  getState(): HistoryState {
    return {
      past: this.past.map((action) => action.toHistoryAction()),
      present: this.present ? this.present.toHistoryAction() : null,
      future: this.future.map((action) => action.toHistoryAction()),
    }
  }
}

