import type { AppData } from '../types'
import { sleepMinutes } from './date'

export interface DayStats {
  date: string
  water: number
  waterPct: number
  done: number
  total: number
  habitPct: number
  sleep: number | null
  sleepPct: number
  score: number
}

export function dayStats(d: AppData, date: string): DayStats {
  const water = d.water.reduce((a, w) => (w.date === date ? a + w.amount : a), 0)
  const enabled = new Set(d.habits.filter((h) => h.enabled).map((h) => h.id))
  const done = d.completions.filter((c) => c.date === date && enabled.has(c.habitId)).length
  const sleep = d.sleep.find((s) => s.date === date)?.duration ?? null
  const target = sleepMinutes(d.settings.bedtime, d.settings.wakeTime) || 480
  const waterPct = Math.min(1, water / (d.settings.waterGoal || 1))
  const habitPct = enabled.size ? done / enabled.size : 0
  const sleepPct = sleep == null ? 0 : Math.min(1, sleep / target)
  const score = Math.round(((waterPct + habitPct + sleepPct) / 3) * 100)
  return { date, water, waterPct, done, total: enabled.size, habitPct, sleep, sleepPct, score }
}

/** first day with any record, so averages skip days before the app was used */
export function firstDay(d: AppData) {
  const all = [...d.water, ...d.sleep, ...d.completions].map((x) => x.date)
  return all.length ? all.reduce((a, b) => (a < b ? a : b)) : null
}
