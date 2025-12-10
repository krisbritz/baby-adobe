import { create } from 'zustand'
import { HistoryManager } from '../core/history/HistoryManager'
import { Action } from '../core/history/Action'

interface HistoryState {
  manager: HistoryManager
  canUndo: boolean
  canRedo: boolean
  execute: (action: Action) => void
  undo: () => void
  redo: () => void
  updateState: () => void
}

const historyManager = new HistoryManager()

export const useHistoryStore = create<HistoryState>((set, get) => ({
  manager: historyManager,
  canUndo: false,
  canRedo: false,
  execute: (action) => {
    historyManager.execute(action)
    get().updateState()
  },
  undo: () => {
    if (historyManager.undo()) {
      get().updateState()
    }
  },
  redo: () => {
    if (historyManager.redo()) {
      get().updateState()
    }
  },
  updateState: () => {
    set({
      canUndo: historyManager.canUndo(),
      canRedo: historyManager.canRedo(),
    })
  },
}))

