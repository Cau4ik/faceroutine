import type { AppData } from '../types'
import { dayKey } from '../utils/date'

export async function exportData(data: AppData) {
  const name = `faceroutine-${dayKey()}.json`
  const { photos: _photos, ...rest } = data // photos are image files, not JSON; they stay in the app
  const file = new File([JSON.stringify({ app: 'FaceRoutine', version: 1, exportedAt: new Date().toISOString(), ...rest }, null, 2)], name, {
    type: 'application/json',
  })
  // iOS standalone PWAs can't download blobs reliably; the share sheet lets you save to Files
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(file)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
