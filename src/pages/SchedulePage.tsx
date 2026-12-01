import { Activity, BedDouble, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { HabitRow } from '../components/HabitRow'
import { Button, Card, PageHeader } from '../components/ui'
import { SleepSheet } from '../features/sleep/SleepSheet'
import { TimerCard } from '../features/timer/TimerCard'
import { useApp } from '../store/AppStore'
import { CATEGORIES } from '../store/defaults'
import { fmtDuration, sinceWake } from '../utils/date'

const ICONS = { morning: Sun, day: Activity, evening: Moon, sleep: BedDouble }
const COLORS = { morning: 'text-orange-400', day: 'text-ok', evening: 'text-accent', sleep: 'text-violet' }

export function SchedulePage() {
  const { data, today } = useApp()
  const [sleepOpen, setSleepOpen] = useState(false)
  const sleep = data.sleep.find((s) => s.date === today)

  return (
    <div className="space-y-3">
      <PageHeader title="Расписание" />
      <TimerCard />
      {CATEGORIES.map(({ id, label }) => {
        const Icon = ICONS[id]
        const list = data.habits.filter((h) => h.enabled && h.category === id).sort((a, b) => sinceWake(a.scheduledTime, data.settings.wakeTime) - sinceWake(b.scheduledTime, data.settings.wakeTime))
        return (
          <Card key={id} className="pb-1">
            <div className="flex items-center gap-2 font-semibold">
              <Icon size={18} className={COLORS[id]} /> {label}
            </div>
            {list.map((h) => <HabitRow key={h.id} habit={h} editableTime />)}
            {id === 'sleep' && (
              <div className="py-3">
                <div className="mb-2 text-sm text-sub">
                  План: {data.settings.bedtime} → {data.settings.wakeTime} · Прошлая ночь: <b className="text-ink">{sleep ? fmtDuration(sleep.duration) : 'не записано'}</b>
                </div>
                <Button variant="soft" className="w-full" onClick={() => setSleepOpen(true)}>
                  {sleep ? 'Изменить запись сна' : 'Записать сон'}
                </Button>
              </div>
            )}
            {!list.length && id !== 'sleep' && <p className="py-3 text-sm text-sub">Нет активных процедур.</p>}
          </Card>
        )
      })}
      <SleepSheet open={sleepOpen} onClose={() => setSleepOpen(false)} />
    </div>
  )
}
