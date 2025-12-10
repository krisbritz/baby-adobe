export interface HistoryAction {
  id: string
  type: string
  timestamp: number
  data: unknown
}

export interface HistoryState {
  past: HistoryAction[]
  present: HistoryAction | null
  future: HistoryAction[]
}

