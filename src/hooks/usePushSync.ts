import { useEffect } from 'react'
import { syncPush } from '../services/push'
import type { AppData } from '../types'

/** keeps the server's reminder list in step with the routine (times, on/off, done today) */
export function usePushSync(data: AppData) {
  useEffect(() => {
    if (!data.settings.notificationsEnabled) return
    const t = setTimeout(() => syncPush(data).catch(() => {}), 1500) // offline: next change or launch retries
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.habits, data.completions, data.settings.notificationsEnabled])
}
