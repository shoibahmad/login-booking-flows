/** Sizes of the crop pop-up, in pixels. */
export const viewSize = 376
export const circleSize = 280

/** 1 is the smallest size that still fills the circle. The photo starts out filling the whole view. */
export const zoomRange = { min: 1, max: 2.35, start: viewSize / circleSize }

export type Crop = { zoom: number; x: number; y: number }
type Size = { width: number; height: number }

/** Size of the photo on screen at a given zoom. */
export function shownSize(photo: Size, zoom: number): Size {
  const scale = (circleSize * zoom) / Math.min(photo.width, photo.height)
  return { width: photo.width * scale, height: photo.height * scale }
}

/** Stops the photo from being dragged or shrunk until the circle shows an empty corner. */
export function keepInCircle(photo: Size, { zoom, x, y }: Crop): Crop {
  const { width, height } = shownSize(photo, zoom)
  const limit = (value: number, side: number) => {
    const room = Math.max(0, (side - circleSize) / 2)
    return Math.max(-room, Math.min(room, value))
  }
  return { zoom, x: limit(x, width), y: limit(y, height) }
}

export function loadPhoto(source: string): Promise<HTMLImageElement> {
  const photo = new Image()
  photo.src = source
  return photo.decode().then(() => photo)
}

/** Cuts out the square around the circle and gives it back as a small JPEG. */
export function cutOut(photo: HTMLImageElement, { zoom, x, y }: Crop, outputSize = 320): string {
  const natural = { width: photo.naturalWidth, height: photo.naturalHeight }
  const scale = natural.width / shownSize(natural, zoom).width
  const side = circleSize * scale
  const canvas = document.createElement('canvas')
  canvas.width = outputSize
  canvas.height = outputSize
  canvas
    .getContext('2d')!
    .drawImage(
      photo,
      natural.width / 2 - x * scale - side / 2,
      natural.height / 2 - y * scale - side / 2,
      side,
      side,
      0,
      0,
      outputSize,
      outputSize,
    )
  return canvas.toDataURL('image/jpeg', 0.9)
}
