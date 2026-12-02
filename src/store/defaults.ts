import type { Habit, UserSettings } from '../types/index.ts'

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'user',
  height: 180,
  weight: 60,
  waterGoal: 2000,
  bedtime: '02:00',
  wakeTime: '10:30',
  theme: 'system',
  notificationsEnabled: false,
  routineVersion: 2,
}

const h = (id: string, title: string, category: Habit['category'], scheduledTime: string, duration: number): Habit => ({
  id,
  title,
  category,
  scheduledTime,
  duration,
  enabled: true,
})

/** times assume wake 10:30 / bed 02:00 (DEFAULT_SETTINGS); ids carry the routine version so old history doesn't map onto new tasks */
export const DEFAULT_HABITS: Habit[] = [
  h('r2-m1', 'Фото прогресса', 'morning', '10:35', 0),
  h('r2-m2', 'Холодное умывание / лёд', 'morning', '10:40', 2),
  h('r2-m3', 'Лимфодренажный массаж (гуаша)', 'morning', '10:45', 5),
  h('r2-m4', 'Увлажняющий крем', 'morning', '10:52', 1),
  h('r2-m5', 'SPF перед выходом', 'morning', '10:55', 1),
  h('r2-d1', 'Прогулка на дневном свету', 'day', '13:30', 30),
  h('r2-d2', 'Домашняя тренировка', 'day', '18:00', 45),
  h('r2-d3', 'Шея и осанка', 'day', '18:50', 5),
  h('r2-d4', 'Ужин без лишней соли', 'day', '19:30', 0),
  h('r2-e1', 'Последняя вода до сна', 'evening', '23:00', 0),
  h('r2-e2', 'Очищение', 'evening', '00:30', 2),
  h('r2-e3', 'Упражнения для скул', 'evening', '00:35', 5),
  h('r2-e4', 'Ночной крем', 'evening', '00:42', 1),
  h('r2-s1', 'Без телефона перед сном', 'sleep', '01:30', 0),
  h('r2-s2', 'Сон на спине, подушка повыше', 'sleep', '01:55', 0),
]

export const PHOTO_HABIT_ID = 'r2-m1'
export const ROUTINE_VERSION = 2

export const CATEGORIES: { id: Habit['category']; label: string }[] = [
  { id: 'morning', label: 'Утренняя рутина' },
  { id: 'day', label: 'Дневная активность' },
  { id: 'evening', label: 'Вечерний уход' },
  { id: 'sleep', label: 'Сон' },
]
