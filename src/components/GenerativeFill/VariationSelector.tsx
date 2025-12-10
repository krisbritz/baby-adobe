import { useState } from 'react'

interface VariationSelectorProps {
  variations: ImageData[]
  selectedIndex: number | null
  onSelect: (index: number) => void
}

export default function VariationSelector({
  variations,
  selectedIndex,
  onSelect,
}: VariationSelectorProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const imageDataToUrl = (imageData: ImageData): string => {
    const canvas = document.createElement('canvas')
    canvas.width = imageData.width
    canvas.height = imageData.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    ctx.putImageData(imageData, 0, 0)
    return canvas.toDataURL()
  }

  return (
    <div>
      <p className="text-sm text-gray-300 mb-3">Select a variation:</p>
      <div className="grid grid-cols-2 gap-4">
        {variations.map((variation, index) => {
          const imageUrl = imageDataToUrl(variation)
          const isSelected = selectedIndex === index
          const isHovered = hoveredIndex === index

          return (
            <div
              key={index}
              onClick={() => onSelect(index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`relative cursor-pointer rounded border-2 transition-all ${
                isSelected
                  ? 'border-adobe-blue shadow-lg shadow-adobe-blue'
                  : 'border-adobe-light-gray hover:border-gray-500'
              }`}
            >
              <img
                src={imageUrl}
                alt={`Variation ${index + 1}`}
                className="w-full h-auto rounded"
              />
              {(isSelected || isHovered) && (
                <div className="absolute inset-0 bg-adobe-blue bg-opacity-20 flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {isSelected ? 'Selected' : 'Click to select'}
                  </span>
                </div>
              )}
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded text-xs text-white">
                Variation {index + 1}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

