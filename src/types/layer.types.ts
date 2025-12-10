export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'soft-light'
  | 'hard-light'
  | 'color-dodge'
  | 'color-burn'
  | 'darken'
  | 'lighten'
  | 'difference'
  | 'exclusion'

export interface Layer {
  id: string
  name: string
  opacity: number
  blendMode: BlendMode
  visible: boolean
  locked: boolean
  imageData: ImageData | null
  canvas: HTMLCanvasElement | null
  x: number
  y: number
}

