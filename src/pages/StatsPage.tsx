import { CheckCircle2, Droplet, Moon, Target } from 'lucide-react'
import { useState } from 'react'
import { BarsChart } from '../components/BarsChart'
import { PhotoGallery } from '../features/photos/Photos'
import { Card, PageHeader, SectionTitle, Segmented } from '../components/ui'
import { useApp } from '../store/AppStore'
import { fmtDuration, lastDays, parseDay } from '../utils/date'
import { dayStats, firstDay } from '../utils/stats'

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

function Stat({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <Card>
      <div className={`flex items-center gap-1.5 text-sm font-semibold ${color}`}>
        {icon} {label}
      </div>
      <div className="mt-2 text-xl font-bold tabular-nums">{value}</div>
    </Card>
  )
}

export function StatsPage() {
  const { data, today } = useApp()
  const [range, setRange] = useState<'7' | '30'>('7')
  const start = firstDay(data) ?? today
  const days = lastDays(Number(range), today).map((d) => dayStats(data, d))
  const active = days.filter((d) => d.date >= start) // ignore days before first use

  const avgWater = avg(active.map((d) => d.water))
  const slept = active.filter((d) => d.sleep != null).map((d) => d.sleep!)
  const avgSleep = avg(slept)
  const done = active.reduce((a, d) => a + d.done, 0)
  const total = active.reduce((a, d) => a + d.total, 0)
  const avgScore = avg(active.map((d) => d.score))
  const label = (d: string) =>
    range === '7' ? parseDay(d).toLocaleDateString('ru-RU', { weekday: 'short' }) : String(parseDay(d).getDate())

  return (
    <div className="space-y-3">
      <PageHeader title="Статистика" />
      <Segmented value={range} onChange={setRange} options={[{ id: '7', label: '7 дней' }, { id: '30', label: '30 дней' }]} />

      <Card>
        <div className="mb-1 text-sm text-sub">Средний прогресс</div>
        <div className="mb-2 text-3xl font-bold tabular-nums">{avgScore == null ? '—' : `${Math.round(avgScore)}%`}</div>
        <BarsChart data={days.map((d) => ({ label: label(d.date), value: d.score }))} unit="%" />
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={<Droplet size={16} fill="currentColor" />} color="text-accent" label="Вода в день" value={avgWater == null ? '—' : `${Math.round(avgWater)} мл`} />
        <Stat icon={<Moon size={16} fill="currentColor" />} color="text-violet" label="Сон в среднем" value={avgSleep == null ? '—' : fmtDuration(avgSleep)} />
        <Stat icon={<CheckCircle2 size={16} />} color="text-ok" label="Привычки" value={total ? `${Math.round((done / total) * 100)}%` : '—'} />
        <Stat icon={<Target size={16} />} color="text-orange-400" label="Цель по воде" value={`${active.filter((d) => d.waterPct >= 1).length} из ${active.length} дн.`} />
      </div>

      <SectionTitle>Вода</SectionTitle>
      <Card>
        <BarsChart data={days.map((d) => ({ label: label(d.date), value: d.water }))} goal={data.settings.waterGoal} unit=" мл" />
      </Card>

      <SectionTitle>Сон, часы</SectionTitle>
      <Card>
        <BarsChart color="var(--color-violet)" data={days.map((d) => ({ label: label(d.date), value: d.sleep == null ? 0 : Math.round(d.sleep / 6) / 10 }))} unit=" ч" />
      </Card>

      <SectionTitle>Фото прогресса</SectionTitle>
      <PhotoGallery />

      <SectionTitle>История по дням</SectionTitle>
      <Card className="py-1">
        {[...active].reverse().map((d) => (
          <div key={d.date} className="flex min-h-14 items-center gap-3 border-b border-line py-2 last:border-0">
            <div className="min-w-0 flex-1">
              <div className="font-medium first-letter:uppercase">
                {d.date === today ? 'Сегодня' : parseDay(d.date).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })}
              </div>
              <div className="text-sm text-sub tabular-nums">
                {d.water} мл · {d.sleep == null ? 'сон —' : fmtDuration(d.sleep)} · {d.done}/{d.total}
              </div>
            </div>
            <div className={`text-lg font-bold tabular-nums ${d.score >= 80 ? 'text-ok' : d.score >= 50 ? 'text-accent' : 'text-sub'}`}>{d.score}%</div>
          </div>
        ))}
      </Card>
    </div>
  )
}
