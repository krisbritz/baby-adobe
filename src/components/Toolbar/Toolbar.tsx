import { useCanvasStore } from '../../stores/canvasStore'
import { ToolType } from '../../types/tool.types'

const tools: { type: ToolType; icon: string; label: string }[] = [
  { type: 'move', icon: '↔️', label: 'Move' },
  { type: 'brush', icon: '🖌', label: 'Brush' },
  { type: 'fill', icon: '🪣', label: 'Fill' },
  { type: 'shape', icon: '○△', label: 'Shape' },
  { type: 'generative-fill', icon: '✨', label: 'AI Generate' },
]

function ShapeIcon() {
  return (
    <div className="relative w-6 h-6 mx-auto">
      <svg width="24" height="24" viewBox="0 0 24 24" className="absolute inset-0">
        {/* Red Circle */}
        <circle cx="8" cy="8" r="7.5" fill="none" stroke="#FF0000" strokeWidth="2.25" />
        {/* Blue Triangle */}
        <polygon points="16,19.5 22,10.5 10,10.5" fill="none" stroke="#4D9EFF" strokeWidth="2.25" />
      </svg>
    </div>
  )
}

export default function Toolbar() {
  const { currentTool, setTool } = useCanvasStore()

  return (
    <div className="p-4">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Tools</h2>
      <div className="grid grid-cols-2 gap-2">
        {tools.map((tool) => (
          <button
            key={tool.type}
            onClick={() => setTool(tool.type)}
            className={`p-3 rounded border transition-colors ${
              currentTool === tool.type
                ? 'bg-adobe-blue border-adobe-blue text-white'
                : 'bg-adobe-light-gray border-adobe-gray text-gray-300 hover:bg-adobe-gray'
            }`}
            title={tool.label}
          >
            <div className="text-2xl mb-1">
              {tool.type === 'shape' ? <ShapeIcon /> : tool.icon}
            </div>
            <div className="text-xs">{tool.label}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
