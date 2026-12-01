import { useEffect } from 'react'
import type { Theme } from '../types'

export function useTheme(theme: Theme) {
  useEffect(() => {
    try {
      localStorage.setItem('fr-theme', theme) // read by index.html before first paint
    } catch {}
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#000000' : '#F5F6F8'))
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}
