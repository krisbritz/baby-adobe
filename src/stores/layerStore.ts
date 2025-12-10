import { create } from 'zustand'
import { Layer, BlendMode } from '../types/layer.types'
import { useHistoryStore } from './historyStore'
import { LayerAddAction } from '../core/history/actions/LayerAddAction'
import { LayerDeleteAction } from '../core/history/actions/LayerDeleteAction'
import { ClearAllAction } from '../core/history/actions/ClearAllAction'

interface LayerState {
  layers: Layer[]
  activeLayerId: string | null
  selectedLayerId: string | null
  setActiveLayer: (id: string) => void
  setSelectedLayer: (id: string | null) => void
  addLayer: (options?: { name?: string; imageData?: ImageData; skipHistory?: boolean; x?: number; y?: number }) => void
  deleteLayer: (id: string, skipHistory?: boolean) => void
  updateLayer: (id: string, updates: Partial<Layer>) => void
  reorderLayer: (fromIndex: number, toIndex: number) => void
  getActiveLayer: () => Layer | null
  getSelectedLayer: () => Layer | null
  clearAll: (skipHistory?: boolean) => void
}

export const useLayerStore = create<LayerState>((set, get) => ({
  layers: [],
  activeLayerId: null,
  selectedLayerId: null,
  setActiveLayer: (id) => set({ activeLayerId: id }),
  setSelectedLayer: (id) => set({ selectedLayerId: id }),
  addLayer: (options = {}) => {
    const newLayer: Layer = {
      id: `layer-${Date.now()}`,
      name: options.name || `Layer ${get().layers.length + 1}`,
      opacity: 1,
      blendMode: 'normal',
      visible: true,
      locked: false,
      imageData: options.imageData || null,
      canvas: null,
      x: options.x ?? 0,
      y: options.y ?? 0,
    }
    set((state) => ({
      layers: [...state.layers, newLayer],
      activeLayerId: newLayer.id,
    }))
    
    // Create undo action only if not skipping history
    if (!options.skipHistory) {
      const action = new LayerAddAction({ layer: { ...newLayer } })
      useHistoryStore.getState().execute(action)
    }
  },
  deleteLayer: (id, skipHistory = false) => {
    const state = get()
    const layer = state.layers.find((l) => l.id === id)
    if (!layer) return
    
    const previousActiveLayerId = state.activeLayerId
    
    set((state) => {
      const newLayers = state.layers.filter((layer) => layer.id !== id)
      return {
        layers: newLayers,
        activeLayerId:
          state.activeLayerId === id
            ? newLayers.length > 0
              ? newLayers[newLayers.length - 1].id
              : null
            : state.activeLayerId,
      }
    })
    
    // Create undo action only if not skipping history
    if (!skipHistory) {
      const action = new LayerDeleteAction({
        layer: { ...layer },
        previousActiveLayerId,
      })
      useHistoryStore.getState().execute(action)
    }
  },
  updateLayer: (id, updates) => {
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, ...updates } : layer
      ),
    }))
  },
  reorderLayer: (fromIndex, toIndex) => {
    set((state) => {
      const newLayers = [...state.layers]
      const [moved] = newLayers.splice(fromIndex, 1)
      newLayers.splice(toIndex, 0, moved)
      return { layers: newLayers }
    })
  },
  getActiveLayer: () => {
    const state = get()
    return state.layers.find((layer) => layer.id === state.activeLayerId) || null
  },
  getSelectedLayer: () => {
    const state = get()
    return state.layers.find((layer) => layer.id === state.selectedLayerId) || null
  },
  clearAll: (skipHistory = false) => {
    const state = get()
    const previousLayers = [...state.layers]
    const previousActiveLayerId = state.activeLayerId
    
    set({ layers: [], activeLayerId: null })
    
    // Create undo action only if not skipping history
    if (!skipHistory) {
      const action = new ClearAllAction({
        previousLayers: previousLayers.map((l) => ({ ...l })),
        previousActiveLayerId,
      })
      useHistoryStore.getState().execute(action)
    }
  },
}))

