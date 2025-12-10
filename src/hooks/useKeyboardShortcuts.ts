import { useEffect } from 'react'
import { useHistoryStore } from '../stores/historyStore'
import { useLayerStore } from '../stores/layerStore'
import { useCanvasStore } from '../stores/canvasStore'

export function useKeyboardShortcuts() {
  const { undo, redo } = useHistoryStore()
  const { getSelectedLayer, updateLayer } = useLayerStore()
  const { engine } = useCanvasStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo/Redo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault()
        redo()
      }
      // Arrow keys for moving selected layer
      else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const selectedLayer = getSelectedLayer()
        if (selectedLayer && !selectedLayer.locked) {
          e.preventDefault()
          const step = e.shiftKey ? 10 : 1 // Shift + arrow = 10px, arrow = 1px
          let deltaX = 0
          let deltaY = 0

          switch (e.key) {
            case 'ArrowUp':
              deltaY = -step
              break
            case 'ArrowDown':
              deltaY = step
              break
            case 'ArrowLeft':
              deltaX = -step
              break
            case 'ArrowRight':
              deltaX = step
              break
          }

          const newX = (selectedLayer.x ?? 0) + deltaX
          const newY = (selectedLayer.y ?? 0) + deltaY

          updateLayer(selectedLayer.id, {
            x: newX,
            y: newY,
          })

          if (engine) {
            engine.render()
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [undo, redo, getSelectedLayer, updateLayer, engine])
}

