export class ColorUtils {
  static rgbToLab(r: number, g: number, b: number): { l: number; a: number; b: number } {
    // Convert RGB to XYZ
    let rNorm = r / 255
    let gNorm = g / 255
    let bNorm = b / 255

    rNorm = rNorm > 0.04045 ? Math.pow((rNorm + 0.055) / 1.055, 2.4) : rNorm / 12.92
    gNorm = gNorm > 0.04045 ? Math.pow((gNorm + 0.055) / 1.055, 2.4) : gNorm / 12.92
    bNorm = bNorm > 0.04045 ? Math.pow((bNorm + 0.055) / 1.055, 2.4) : bNorm / 12.92

    rNorm *= 100
    gNorm *= 100
    bNorm *= 100

    const x = rNorm * 0.4124 + gNorm * 0.3576 + bNorm * 0.1805
    const y = rNorm * 0.2126 + gNorm * 0.7152 + bNorm * 0.0722
    const z = rNorm * 0.0193 + gNorm * 0.1192 + bNorm * 0.9505

    // Convert XYZ to LAB
    const xNorm = x / 95.047
    const yNorm = y / 100.0
    const zNorm = z / 108.883

    const fx = xNorm > 0.008856 ? Math.pow(xNorm, 1 / 3) : 7.787 * xNorm + 16 / 116
    const fy = yNorm > 0.008856 ? Math.pow(yNorm, 1 / 3) : 7.787 * yNorm + 16 / 116
    const fz = zNorm > 0.008856 ? Math.pow(zNorm, 1 / 3) : 7.787 * zNorm + 16 / 116

    const l = 116 * fy - 16
    const a = 500 * (fx - fy)
    const labB = 200 * (fy - fz)

    return { l, a, b: labB }
  }

  static deltaE(
    lab1: { l: number; a: number; b: number },
    lab2: { l: number; a: number; b: number }
  ): number {
    const dl = lab1.l - lab2.l
    const da = lab1.a - lab2.a
    const db = lab1.b - lab2.b
    return Math.sqrt(dl * dl + da * da + db * db)
  }
}

