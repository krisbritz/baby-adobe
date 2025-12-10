import { useEffect, useRef } from 'react'
import { useSelectionStore } from '../../stores/selectionStore'

export default function SelectionOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  const { rectSelection, selectionType, isActive } = useSelectionStore()

  useEffect(() => {
    if (!canvasRef.current || !isActive || !rectSelection) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      return
    }

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Get parent canvas size
    const parent = canvas.parentElement
    if (!parent) return

    canvas.width = parent.clientWidth
    canvas.height = parent.clientHeight

    let offset = 0

    const animate = () => {
      if (!isActive || !rectSelection) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }
        return
      }

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw selection with marching ants effect
      ctx.strokeStyle = '#00A4E4'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 4])
      ctx.lineDashOffset = offset
      
      if (selectionType === 'ellipse') {
        ctx.beginPath()
        ctx.ellipse(
          rectSelection.x + rectSelection.width / 2,
          rectSelection.y + rectSelection.height / 2,
          rectSelection.width / 2,
          rectSelection.height / 2,
          0,
          0,
          Math.PI * 2
        )
        ctx.stroke()
      } else {
        ctx.strokeRect(rectSelection.x, rectSelection.y, rectSelection.width, rectSelection.height)
      }

      offset += 0.5
      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
    }
  }, [rectSelection, isActive])

  if (!isActive) return null

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10"
      style={{ imageRendering: 'pixelated' }}
    />
  )
}

