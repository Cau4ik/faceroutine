import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../../store/AppStore'

interface Timer {
  label: string
  total: number // ms
  endAt: number | null // running when set
  pausedLeft: number // ms left while paused
  habitId?: string
}

function beep() {
  try {
    const ctx = new AudioContext()
    ;[0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = 880
      g.gain.setValueAtTime(0.2, ctx.currentTime + t)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3)
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + t)
      o.stop(ctx.currentTime + t + 0.3)
    })
  } catch {}
  navigator.vibrate?.([200, 100, 200])
}

function useTimerState() {
  const { data, today, toggleHabit } = useApp()
  const [timer, setTimer] = useState<Timer | null>(null)
  const [now, setNow] = useState(Date.now)
  const done = useRef(false)

  useEffect(() => {
    if (!timer?.endAt) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [timer?.endAt])

  const left = timer ? (timer.endAt ? Math.max(0, timer.endAt - now) : timer.pausedLeft) : 0

  useEffect(() => {
    if (!timer?.endAt || left > 0 || done.current) return
    done.current = true
    beep()
    const h = timer.habitId
    if (h && !data.completions.some((c) => c.habitId === h && c.date === today)) toggleHabit(h)
    setTimer({ ...timer, endAt: null, pausedLeft: 0 })
  }, [left, timer, data.completions, today, toggleHabit])

  return {
    timer,
    left,
    start: (minutes: number, label: string, habitId?: string) => {
      done.current = false
      setNow(Date.now())
      setTimer({ label, habitId, total: minutes * 60_000, endAt: Date.now() + minutes * 60_000, pausedLeft: 0 })
    },
    pause: () => timer?.endAt && setTimer({ ...timer, endAt: null, pausedLeft: left }),
    resume: () => {
      if (!timer || left <= 0) return
      setNow(Date.now())
      setTimer({ ...timer, endAt: Date.now() + timer.pausedLeft })
    },
    stop: () => setTimer(null),
  }
}

const Ctx = createContext<ReturnType<typeof useTimerState> | null>(null)
export function TimerProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useTimerState()}>{children}</Ctx.Provider>
}
export const useTimer = () => useContext(Ctx)!
