const MAX_PHOTO_EDGE = 1280

/**
 * Convert an image file to a downscaled JPEG data URL so photos survive
 * page reloads and can be persisted to the database (blob: URLs cannot).
 */
export function fileToDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(null)
        return
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(null)
    }
    img.src = objectUrl
  })
}

/** Read up to `slotsLeft` image files as persistent data URLs. */
export async function readImageFilesAsDataUrls(
  files: File[],
  slotsLeft: number,
): Promise<string[]> {
  if (files.length === 0 || slotsLeft < 1) return []
  const images = files
    .filter((file) => file.type.startsWith('image/'))
    .slice(0, slotsLeft)
  const urls = await Promise.all(images.map(fileToDataUrl))
  return urls.filter((url): url is string => url !== null)
}
