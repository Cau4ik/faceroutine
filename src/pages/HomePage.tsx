import { ChevronRight, Droplet, Moon, Sparkles, Sunrise } from 'lucide-react'
import { useState } from 'react'
import { HabitRow } from '../components/HabitRow'
import { Ring } from '../components/Ring'
import { Card, SectionTitle } from '../components/ui'
import { SleepSheet } from '../features/sleep/SleepSheet'
import { PhotoCard } from '../features/photos/Photos'
import { TimerCard } from '../features/timer/TimerCard'
import { useTimer } from '../features/timer/TimerContext'
import { useApp } from '../store/AppStore'
import type { Tab } from '../App'
import { fmtDuration, nowHHMM, sinceWake } from '../utils/date'
import { dayStats } from '../utils/stats'

const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'
}

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-sub">{label}</span>
        <span className="font-semibold tabular-nums">{Math.round(value * 100)}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${value * 100}%`, background: color }} />
      </div>
    </div>
  )
}

export function HomePage({ go }: { go: (t: Tab) => void }) {
  const { data, today, addWater, logSleep, updateSettings } = useApp()
  const { timer } = useTimer()
  const [sleepOpen, setSleepOpen] = useState(false)
  const s = dayStats(data, today)
  const habits = data.habits.filter((h) => h.enabled).sort((a, b) => sinceWake(a.scheduledTime, data.settings.wakeTime) - sinceWake(b.scheduledTime, data.settings.wakeTime))
  const isDone = (id: string) => data.completions.some((c) => c.habitId === id && c.date === today)
  const pending = habits.filter((h) => !isDone(h.id))
  const now = nowHHMM()
  const next = pending.find((h) => sinceWake(h.scheduledTime, data.settings.wakeTime) >= sinceWake(now, data.settings.wakeTime)) ?? pending[0]
  // only offer the button within 4 h of the usual wake-up, so a tap at night can't move the morning to 02:00
  const fromWake = sinceWake(now, data.settings.wakeTime)
  const nearWake = Math.min(fromWake, 1440 - fromWake) <= 240
  const wakeUp = () => {
    // settings first: updateSettings replaces state, logSleep then applies on top of it
    updateSettings({ wakeTime: now })
    logSleep(data.settings.bedtime, now)
  }
  const date = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="space-y-3">
      <header className="px-1 pb-1 pt-3">
        <div className="text-[13px] font-semibold uppercase tracking-wide text-sub">{date}</div>
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">{greeting()}</h1>
      </header>

      {s.sleep == null && nearWake && (
        <Card onClick={wakeUp} className="flex items-center gap-3 bg-gradient-to-r from-orange-400 to-amber-300 text-white">
          <Sunrise size={28} />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-semibold">Я проснулся</div>
            <div className="text-sm opacity-90">Запишет сон и сдвинет утро на {now}</div>
          </div>
        </Card>
      )}

      <Card className="flex items-center gap-5">
        <Ring value={s.score / 100} size={112} stroke={12}>
          <div>
            <div className="text-2xl font-bold tabular-nums">{s.score}%</div>
            <div className="text-xs text-sub">за день</div>
          </div>
        </Ring>
        <div className="flex-1 space-y-2.5">
          <Bar label="Вода" value={s.waterPct} color="var(--color-accent)" />
          <Bar label="Уход" value={s.habitPct} color="var(--color-ok)" />
          <Bar label="Сон" value={s.sleepPct} color="var(--color-violet)" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card onClick={() => go('water')}>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-accent">
            <Droplet size={16} fill="currentColor" /> Вода
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            {(s.water / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 2 })}
            <span className="text-base font-medium text-sub"> / {(data.settings.waterGoal / 1000).toLocaleString('ru-RU')} л</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${s.waterPct * 100}%` }} />
          </div>
        </Card>
        <Card onClick={() => setSleepOpen(true)}>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-violet">
            <Moon size={16} fill="currentColor" /> Сон
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">{s.sleep == null ? '—' : fmtDuration(s.sleep)}</div>
          <div className="mt-1 text-sm text-sub">{s.sleep == null ? 'Нажмите, чтобы записать' : 'прошлой ночью'}</div>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[150, 200, 250, 500].map((ml) => (
          <button key={ml} onClick={() => addWater(ml)} className="rounded-2xl bg-accent/10 py-3 text-sm font-semibold text-accent active:scale-95 transition-transform">
            +{ml} мл
          </button>
        ))}
      </div>

      <PhotoCard />

      {timer && <TimerCard />}

      {next && (
        <Card onClick={() => go('schedule')} className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-ok/15 text-ok">
            <Sparkles size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm text-sub">Следующая процедура · {next.scheduledTime}</div>
            <div className="truncate font-semibold">{next.title}</div>
          </div>
          <ChevronRight className="text-sub" size={20} />
        </Card>
      )}

      <SectionTitle>
        Сегодня <span className="text-base font-medium text-sub">{s.done} из {s.total}</span>
      </SectionTitle>
      <Card className="py-1">
        {habits.length ? habits.map((h) => <HabitRow key={h.id} habit={h} />) : <p className="py-3 text-sub">Нет задач — добавьте их в профиле.</p>}
      </Card>

      <SleepSheet open={sleepOpen} onClose={() => setSleepOpen(false)} />
    </div>
  )
}
