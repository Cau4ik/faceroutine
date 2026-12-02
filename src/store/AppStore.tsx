import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { db, type StoreName } from '../database/db'
import { useToday } from '../hooks/useToday'
import type { AppData, Habit, HabitCompletion, Photo, SleepEntry, UserSettings, WaterEntry } from '../types'
import { dayKey, shiftTime, sleepMinutes, toMinutes } from '../utils/date'
import { resizeImage } from '../utils/image'
import { DEFAULT_HABITS, DEFAULT_SETTINGS, PHOTO_HABIT_ID, ROUTINE_VERSION } from './defaults'
import { migrateRoutine } from './migrate'

const uid = () => crypto.randomUUID()
const save = (p: Promise<unknown>) => p.catch((e) => alert('Не удалось сохранить данные: ' + e))

async function load(): Promise<AppData> {
  const [settings, water, sleep, habits, completions, photos] = await Promise.all([
    db.getAll<UserSettings>('settings'),
    db.getAll<WaterEntry>('water'),
    db.getAll<SleepEntry>('sleep'),
    db.getAll<Habit>('habits'),
    db.getAll<HabitCompletion>('completions'),
    db.getAll<Photo>('photos'),
  ])
  if (!settings[0]) {
    // first launch: seed settings and the default routine
    await db.put('settings', DEFAULT_SETTINGS)
    await Promise.all(DEFAULT_HABITS.map((h) => db.put('habits', h)))
    return { settings: DEFAULT_SETTINGS, water, sleep, habits: DEFAULT_HABITS, completions, photos }
  }
  const s = { ...DEFAULT_SETTINGS, ...settings[0] }
  // check the stored value, not the merged one: DEFAULT_SETTINGS already carries the new version
  const m = migrateRoutine(habits, settings[0].routineVersion, s)
  if (!m) return { settings: s, water, sleep, habits, completions, photos }
  s.routineVersion = ROUTINE_VERSION
  await Promise.all([...m.removed.map((id) => db.remove('habits', id)), ...m.habits.map((h) => db.put('habits', h)), db.put('settings', s)])
  return { settings: s, water, sleep, habits: m.habits, completions, photos }
}

function useAppState() {
  const today = useToday()
  const [data, setData] = useState<AppData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    load().then(setData, (e) => setError(String(e)))
    navigator.storage?.persist?.() // ask the browser not to evict IndexedDB
  }, [])

  type ListKey = 'water' | 'sleep' | 'habits' | 'completions' | 'photos'
  const upsert = <K extends ListKey>(key: K, item: AppData[K][number]) => {
    setData((d) => d && { ...d, [key]: [...(d[key] as { id: string }[]).filter((x) => x.id !== item.id), item] })
    save(db.put(key as StoreName, item))
  }
  const remove = (key: ListKey, id: string) => {
    setData((d) => d && { ...d, [key]: (d[key] as { id: string }[]).filter((x) => x.id !== id) })
    save(db.remove(key, id))
  }

  const actions = {
    addWater: (amount: number) => upsert('water', { id: uid(), amount, timestamp: Date.now(), date: dayKey() }),
    updateWater: (e: WaterEntry) => upsert('water', e),
    removeWater: (id: string) => remove('water', id),

    logSleep: (bedtime: string, wakeTime: string, date = dayKey()) => {
      const id = data?.sleep.find((s) => s.date === date)?.id ?? uid()
      upsert('sleep', { id, bedtime, wakeTime, duration: sleepMinutes(bedtime, wakeTime), date })
    },
    removeSleep: (id: string) => remove('sleep', id),

    toggleHabit: (habitId: string, date = dayKey()) => {
      const c = data?.completions.find((x) => x.habitId === habitId && x.date === date)
      if (c) remove('completions', c.id)
      else upsert('completions', { id: uid(), habitId, date, completedAt: Date.now() })
    },
    updateHabit: (h: Habit) => upsert('habits', h),
    addHabit: (h: Omit<Habit, 'id'>) => upsert('habits', { ...h, id: uid() }),
    removeHabit: (id: string) => {
      remove('habits', id)
      data?.completions.filter((c) => c.habitId === id).forEach((c) => remove('completions', c.id))
    },

    updateSettings: (patch: Partial<UserSettings>) => {
      if (!data) return
      const settings = { ...data.settings, ...patch }
      // routine follows the sleep schedule: wake shifts morning/day, bedtime shifts evening/sleep
      const wakeDelta = toMinutes(settings.wakeTime) - toMinutes(data.settings.wakeTime)
      const bedDelta = toMinutes(settings.bedtime) - toMinutes(data.settings.bedtime)
      const habits = data.habits.map((h) => {
        const delta = h.category === 'morning' || h.category === 'day' ? wakeDelta : bedDelta
        return delta ? { ...h, scheduledTime: shiftTime(h.scheduledTime, delta) } : h
      })
      setData({ ...data, settings, habits })
      save(db.put('settings', settings))
      habits.forEach((h, i) => h !== data.habits[i] && save(db.put('habits', h)))
    },

    /** today's photo (retaking replaces it); also ticks the "Фото прогресса" task */
    addPhoto: async (file: File) => {
      const date = dayKey()
      const [image, thumb] = await Promise.all([resizeImage(file, 1280), resizeImage(file, 320)])
      const id = data?.photos.find((p) => p.date === date)?.id ?? uid()
      upsert('photos', { id, date, takenAt: Date.now(), image, thumb })
      const habit = data?.habits.find((h) => h.id === PHOTO_HABIT_ID)
      if (habit && !data?.completions.some((c) => c.habitId === habit.id && c.date === date))
        upsert('completions', { id: uid(), habitId: habit.id, date, completedAt: Date.now() })
    },
    removePhoto: (id: string) => remove('photos', id),

    resetStats: async () => {
      setData((d) => d && { ...d, water: [], sleep: [], completions: [] })
      await save(Promise.all([db.clear('water'), db.clear('sleep'), db.clear('completions')]))
    },
  }

  return { data, error, today, ...actions }
}

type Store = ReturnType<typeof useAppState> & { data: AppData }
const Ctx = createContext<Store | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const s = useAppState()
  if (s.error) return <p className="p-8 text-center text-sub">Ошибка базы данных: {s.error}</p>
  if (!s.data) return null
  return <Ctx.Provider value={s as Store}>{children}</Ctx.Provider>
}

export const useApp = () => useContext(Ctx)!
