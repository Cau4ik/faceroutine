/** downscale a camera photo to a JPEG no larger than `max` px on its long side (keeps storage small) */
export async function resizeImage(file: Blob, max: number): Promise<Blob> {
  const bmp = await createImageBitmap(file) // applies EXIF rotation in current browsers
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) })
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  bmp.close()
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Не удалось обработать фото'))), 'image/jpeg', 0.85))
}
