export class BlendModes {
  static multiply(base: number, blend: number): number {
    return (base * blend) / 255
  }

  static screen(base: number, blend: number): number {
    return 255 - ((255 - base) * (255 - blend)) / 255
  }

  static overlay(base: number, blend: number): number {
    return base < 128
      ? (2 * this.multiply(base, blend)) / 255
      : 255 - (2 * this.multiply(255 - base, 255 - blend)) / 255
  }

  static softLight(base: number, blend: number): number {
    const a = base / 255
    const b = blend / 255
    return (
      255 *
      (b < 0.5
        ? 2 * a * b + a * a * (1 - 2 * b)
        : Math.sqrt(a) * (2 * b - 1) + 2 * a * (1 - b))
    )
  }

  static hardLight(base: number, blend: number): number {
    return blend < 128
      ? (2 * this.multiply(base, blend)) / 255
      : 255 - (2 * this.multiply(255 - base, 255 - blend)) / 255
  }

  static applyBlendMode(
    baseR: number,
    baseG: number,
    baseB: number,
    blendR: number,
    blendG: number,
    blendB: number,
    mode: string
  ): { r: number; g: number; b: number } {
    let r: number, g: number, b: number

    switch (mode) {
      case 'multiply':
        r = this.multiply(baseR, blendR)
        g = this.multiply(baseG, blendG)
        b = this.multiply(baseB, blendB)
        break
      case 'screen':
        r = this.screen(baseR, blendR)
        g = this.screen(baseG, blendG)
        b = this.screen(baseB, blendB)
        break
      case 'overlay':
        r = this.overlay(baseR, blendR)
        g = this.overlay(baseG, blendG)
        b = this.overlay(baseB, blendB)
        break
      case 'soft-light':
        r = this.softLight(baseR, blendR)
        g = this.softLight(baseG, blendG)
        b = this.softLight(baseB, blendB)
        break
      case 'hard-light':
        r = this.hardLight(baseR, blendR)
        g = this.hardLight(baseG, blendG)
        b = this.hardLight(baseB, blendB)
        break
      default:
        r = blendR
        g = blendG
        b = blendB
    }

    return {
      r: Math.max(0, Math.min(255, Math.round(r))),
      g: Math.max(0, Math.min(255, Math.round(g))),
      b: Math.max(0, Math.min(255, Math.round(b))),
    }
  }
}

