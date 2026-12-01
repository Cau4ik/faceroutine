import type { Habit, UserSettings } from '../types'

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'user',
  height: 180,
  weight: 60,
  waterGoal: 2000,
  bedtime: '02:00',
  wakeTime: '10:30',
  theme: 'system',
  notificationsEnabled: false,
}

const h = (id: string, title: string, category: Habit['category'], scheduledTime: string, duration: number): Habit => ({
  id,
  title,
  category,
  scheduledTime,
  duration,
  enabled: true,
})

export const DEFAULT_HABITS: Habit[] = [
  h('m1', 'Умывание', 'morning', '10:40', 2),
  h('m2', 'Тоник', 'morning', '10:45', 1),
  h('m3', 'Сыворотка', 'morning', '10:47', 1),
  h('m4', 'Увлажняющий крем', 'morning', '10:50', 1),
  h('m5', 'SPF-защита', 'morning', '10:55', 1),
  h('d1', 'Прогулка / активность', 'day', '16:00', 30),
  h('d2', 'Обновить SPF', 'day', '17:00', 1),
  h('d3', 'Массаж лица', 'day', '21:00', 5),
  h('e1', 'Демакияж', 'evening', '00:30', 2),
  h('e2', 'Очищение', 'evening', '00:35', 2),
  h('e3', 'Ночной крем', 'evening', '00:40', 1),
  h('s1', 'Без телефона перед сном', 'sleep', '01:30', 0),
]

export const CATEGORIES: { id: Habit['category']; label: string }[] = [
  { id: 'morning', label: 'Утренняя рутина' },
  { id: 'day', label: 'Дневная активность' },
  { id: 'evening', label: 'Вечерний уход' },
  { id: 'sleep', label: 'Сон' },
]
