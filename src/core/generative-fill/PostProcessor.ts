// ImageData is a built-in browser type, no import needed

export class PostProcessor {
  harmonizeColors(
    generated: ImageData,
    original: ImageData,
    mask: ImageData,
    strength: number = 0.5
  ): ImageData {
    const canvas = document.createElement('canvas')
    canvas.width = generated.width
    canvas.height = generated.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return generated

    const result = ctx.createImageData(canvas.width, canvas.height)
    const resultData = result.data

    // Calculate color statistics from original image (outside mask)
    const originalStats = this.calculateColorStats(original, mask, false)
    const generatedStats = this.calculateColorStats(generated, mask, true)

    // Harmonize colors
    for (let i = 0; i < resultData.length; i += 4) {
      const maskAlpha = mask.data[i + 3] || 0

      if (maskAlpha > 0) {
        // Inside mask - harmonize generated content
        const r = generated.data[i]
        const g = generated.data[i + 1]
        const b = generated.data[i + 2]

        // Adjust to match original color distribution
        const adjustedR = this.adjustChannel(r, generatedStats.r, originalStats.r, strength)
        const adjustedG = this.adjustChannel(g, generatedStats.g, originalStats.g, strength)
        const adjustedB = this.adjustChannel(b, generatedStats.b, originalStats.b, strength)

        resultData[i] = adjustedR
        resultData[i + 1] = adjustedG
        resultData[i + 2] = adjustedB
        resultData[i + 3] = maskAlpha
      } else {
        // Outside mask - keep original
        resultData[i] = original.data[i]
        resultData[i + 1] = original.data[i + 1]
        resultData[i + 2] = original.data[i + 2]
        resultData[i + 3] = original.data[i + 3]
      }
    }

    return result
  }

  private calculateColorStats(imageData: ImageData, mask: ImageData, insideMask: boolean) {
    let sumR = 0
    let sumG = 0
    let sumB = 0
    let count = 0

    for (let i = 0; i < imageData.data.length; i += 4) {
      const maskAlpha = mask.data[i + 3] || 0
      const isInside = maskAlpha > 0

      if (isInside === insideMask) {
        sumR += imageData.data[i]
        sumG += imageData.data[i + 1]
        sumB += imageData.data[i + 2]
        count++
      }
    }

    return {
      r: count > 0 ? sumR / count : 128,
      g: count > 0 ? sumG / count : 128,
      b: count > 0 ? sumB / count : 128,
    }
  }

  private adjustChannel(
    value: number,
    sourceMean: number,
    targetMean: number,
    strength: number
  ): number {
    const diff = targetMean - sourceMean
    return Math.max(0, Math.min(255, value + diff * strength))
  }

  blendSeamlessly(
    generated: ImageData,
    original: ImageData,
    mask: ImageData,
    featherRadius: number = 5
  ): ImageData {
    const canvas = document.createElement('canvas')
    canvas.width = generated.width
    canvas.height = generated.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return generated

    const result = ctx.createImageData(canvas.width, canvas.height)
    const resultData = result.data

    // Simple feathering using distance from mask edge
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const index = (y * canvas.width + x) * 4
        const maskAlpha = mask.data[index + 3] || 0

        if (maskAlpha > 0) {
          // Calculate distance to mask edge
          const edgeDistance = this.distanceToEdge(x, y, mask, canvas.width, canvas.height)
          const blendFactor = Math.min(1, edgeDistance / featherRadius)

          // Blend generated and original
          const genR = generated.data[index]
          const genG = generated.data[index + 1]
          const genB = generated.data[index + 2]

          const origR = original.data[index]
          const origG = original.data[index + 1]
          const origB = original.data[index + 2]

          resultData[index] = genR * blendFactor + origR * (1 - blendFactor)
          resultData[index + 1] = genG * blendFactor + origG * (1 - blendFactor)
          resultData[index + 2] = genB * blendFactor + origB * (1 - blendFactor)
          resultData[index + 3] = 255
        } else {
          // Keep original outside mask
          resultData[index] = original.data[index]
          resultData[index + 1] = original.data[index + 1]
          resultData[index + 2] = original.data[index + 2]
          resultData[index + 3] = original.data[index + 3]
        }
      }
    }

    return result
  }

  private distanceToEdge(
    x: number,
    y: number,
    mask: ImageData,
    width: number,
    height: number
  ): number {
    const centerIndex = (y * width + x) * 4
    const centerAlpha = mask.data[centerIndex + 3] || 0

    let minDistance = Infinity

    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const nx = x + dx
        const ny = y + dy

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const index = (ny * width + nx) * 4
          const alpha = mask.data[index + 3] || 0

          if ((centerAlpha > 0 && alpha === 0) || (centerAlpha === 0 && alpha > 0)) {
            const distance = Math.sqrt(dx * dx + dy * dy)
            minDistance = Math.min(minDistance, distance)
          }
        }
      }
    }

    return minDistance === Infinity ? 0 : minDistance
  }
}

