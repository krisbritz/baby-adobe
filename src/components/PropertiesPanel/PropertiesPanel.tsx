import { useCanvasStore } from '../../stores/canvasStore'
import { useToolStore } from '../../stores/toolStore'
import { ShapeType } from '../../types/tool.types'

const BRUSH_COLORS = [
  { name: 'Red', hex: '#FF0000' },
  { name: 'Orange', hex: '#FF9500' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Green', hex: '#008000' },
  { name: 'Blue', hex: '#0000FF' },
  { name: 'Purple', hex: '#800080' },
  { name: 'Pink', hex: '#E33796' },
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Grey', hex: '#808080' },
  { name: 'Brown', hex: '#6B4423' },
]

const SHAPES: { type: ShapeType; icon: string; label: string }[] = [
  { type: 'rectangle', icon: '▭', label: 'Rectangle' },
  { type: 'circle', icon: '○', label: 'Circle' },
  { type: 'line', icon: '─', label: 'Line' },
  { type: 'ellipse', icon: '◯', label: 'Ellipse' },
  { type: 'triangle', icon: '△', label: 'Triangle' },
]

export default function PropertiesPanel() {
  const { currentTool } = useCanvasStore()
  const {
    brushSize,
    setBrushSize,
    brushOpacity,
    setBrushOpacity,
    brushColor,
    setBrushColor,
    shapeType,
    setShapeType,
  } = useToolStore()

  if (currentTool === 'brush') {
    return (
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Brush Properties</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-2">Color</label>
            <div className="grid grid-cols-4 gap-2">
              {BRUSH_COLORS.map((color) => (
                <button
                  key={color.hex}
                  onClick={() => setBrushColor(color.hex)}
                  className={`w-full h-8 rounded border-2 transition-all ${
                    brushColor === color.hex
                      ? 'border-white ring-2 ring-blue-500'
                      : 'border-gray-600 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Size: {brushSize}px</label>
            <input
              type="range"
              min="1"
              max="200"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Opacity: {Math.round(brushOpacity * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={brushOpacity * 100}
              onChange={(e) => setBrushOpacity(Number(e.target.value) / 100)}
              className="w-full"
            />
          </div>
        </div>
      </div>
    )
  }

  if (currentTool === 'fill') {
    return (
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Fill Properties</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-2">Fill Color</label>
            <div className="grid grid-cols-4 gap-2">
              {BRUSH_COLORS.map((color) => (
                <button
                  key={color.hex}
                  onClick={() => setBrushColor(color.hex)}
                  className={`w-full h-8 rounded border-2 transition-all ${
                    brushColor === color.hex
                      ? 'border-white ring-2 ring-blue-500'
                      : 'border-gray-600 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Opacity: {Math.round(brushOpacity * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={brushOpacity * 100}
              onChange={(e) => setBrushOpacity(Number(e.target.value) / 100)}
              className="w-full"
            />
          </div>
          <div className="text-xs text-gray-500 mt-4">
            <p>Click inside a closed shape to fill it with the selected color.</p>
          </div>
        </div>
      </div>
    )
  }

  if (currentTool === 'shape') {
    return (
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-300 mb-3">Shape Properties</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-2">Shape Type</label>
            <div className="grid grid-cols-2 gap-2">
              {SHAPES.map((shape) => (
                <button
                  key={shape.type}
                  onClick={() => setShapeType(shape.type)}
                  className={`p-3 rounded border transition-all ${
                    shapeType === shape.type
                      ? 'bg-adobe-blue border-adobe-blue text-white'
                      : 'bg-adobe-light-gray border-adobe-gray text-gray-300 hover:bg-adobe-gray'
                  }`}
                  title={shape.label}
                >
                  <div className="text-xl mb-1">{shape.icon}</div>
                  <div className="text-xs">{shape.label}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Brush Width: {brushSize}px</label>
            <input
              type="range"
              min="1"
              max="200"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-2">Color</label>
            <div className="grid grid-cols-4 gap-2">
              {BRUSH_COLORS.map((color) => (
                <button
                  key={color.hex}
                  onClick={() => setBrushColor(color.hex)}
                  className={`w-full h-8 rounded border-2 transition-all ${
                    brushColor === color.hex
                      ? 'border-white ring-2 ring-blue-500'
                      : 'border-gray-600 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Opacity: {Math.round(brushOpacity * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={brushOpacity * 100}
              onChange={(e) => setBrushOpacity(Number(e.target.value) / 100)}
              className="w-full"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Properties</h2>
      <p className="text-xs text-gray-500">Select a tool to see its properties</p>
    </div>
  )
}

