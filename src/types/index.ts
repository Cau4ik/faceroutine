export type HabitCategory = 'morning' | 'day' | 'evening' | 'sleep'
export type Theme = 'light' | 'dark' | 'system'

export interface WaterEntry { id: string; amount: number; timestamp: number; date: string }
/** duration in minutes; date = day of waking up (YYYY-MM-DD, local) */
export interface SleepEntry { id: string; bedtime: string; wakeTime: string; duration: number; date: string }
/** duration in minutes, used by the procedure timer (0 = no timer) */
export interface Habit { id: string; title: string; category: HabitCategory; scheduledTime: string; enabled: boolean; duration: number }
export interface HabitCompletion { id: string; habitId: string; date: string; completedAt: number }
export interface UserSettings {
  id: 'user'
  height: number
  weight: number
  waterGoal: number
  bedtime: string
  wakeTime: string
  theme: Theme
  notificationsEnabled: boolean
}

export interface AppData {
  settings: UserSettings
  water: WaterEntry[]
  sleep: SleepEntry[]
  habits: Habit[]
  completions: HabitCompletion[]
}
