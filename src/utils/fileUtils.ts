import { ImageProcessor } from '../services/image/ImageProcessor'

export async function loadImageFile(file: File): Promise<ImageData> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File is not an image')
  }
  return ImageProcessor.loadImageFromFile(file)
}

export async function saveImageData(
  imageData: ImageData,
  filename: string,
  format: 'png' | 'jpeg' = 'png'
): Promise<void> {
  const blob = await ImageProcessor.imageDataToBlob(imageData, format)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

