import type { Habit, UserSettings } from '../types/index.ts'
import { shiftTime, toMinutes } from '../utils/date.ts'
import { DEFAULT_HABITS, DEFAULT_SETTINGS, ROUTINE_VERSION } from './defaults.ts'

const V1_DEFAULT_IDS = ['m1', 'm2', 'm3', 'm4', 'm5', 'd1', 'd2', 'd3', 'e1', 'e2', 'e3', 's1']

/**
 * Swap an older default routine for the current one, shifted to the user's wake/bed times.
 * Tasks the user added themselves are kept. Returns null when already up to date.
 */
export function migrateRoutine(habits: Habit[], storedVersion: number | undefined, s: UserSettings) {
  if ((storedVersion ?? 1) >= ROUTINE_VERSION) return null
  const wakeDelta = toMinutes(s.wakeTime) - toMinutes(DEFAULT_SETTINGS.wakeTime)
  const bedDelta = toMinutes(s.bedtime) - toMinutes(DEFAULT_SETTINGS.bedtime)
  const fresh = DEFAULT_HABITS.map((h) => {
    const d = h.category === 'morning' || h.category === 'day' ? wakeDelta : bedDelta
    return d ? { ...h, scheduledTime: shiftTime(h.scheduledTime, d) } : h
  })
  const isDefault = (id: string) => V1_DEFAULT_IDS.includes(id) || DEFAULT_HABITS.some((h) => h.id === id)
  const custom = habits.filter((h) => !isDefault(h.id))
  return { habits: [...fresh, ...custom], removed: habits.filter((h) => isDefault(h.id)).map((h) => h.id) }
}
