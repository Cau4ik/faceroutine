import { Timer } from 'lucide-react'
import { useTimer } from '../features/timer/TimerContext'
import { useApp } from '../store/AppStore'
import type { Habit } from '../types'
import { Checkbox, inputCls } from './ui'

export function HabitRow({ habit, editableTime = false }: { habit: Habit; editableTime?: boolean }) {
  const { data, today, toggleHabit, updateHabit } = useApp()
  const { start } = useTimer()
  const done = data.completions.some((c) => c.habitId === habit.id && c.date === today)

  return (
    <div className="flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-0">
      <Checkbox checked={done} onChange={() => toggleHabit(habit.id)} label={habit.title} />
      <div className="min-w-0 flex-1">
        <div className={`truncate transition-colors ${done ? 'text-sub line-through' : ''}`}>{habit.title}</div>
        {!editableTime && <div className="text-sm text-sub tabular-nums">{habit.scheduledTime}</div>}
      </div>
      {editableTime && (
        <input
          type="time"
          aria-label={`Время: ${habit.title}`}
          value={habit.scheduledTime}
          onChange={(e) => e.target.value && updateHabit({ ...habit, scheduledTime: e.target.value })}
          className={inputCls}
        />
      )}
      {habit.duration > 0 && (
        <button
          aria-label={`Таймер ${habit.duration} мин: ${habit.title}`}
          onClick={() => start(habit.duration, habit.title, habit.id)}
          className="grid size-9 place-items-center rounded-full bg-violet/10 text-violet active:scale-95"
        >
          <Timer size={18} />
        </button>
      )}
    </div>
  )
}
