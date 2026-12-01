import { useEffect, useState } from 'react'
import { dayKey } from '../utils/date'

/** current local day; re-renders when midnight passes or the app comes back from background */
export function useToday() {
  const [today, setToday] = useState(dayKey)
  useEffect(() => {
    const check = () => setToday(dayKey())
    const t = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}
