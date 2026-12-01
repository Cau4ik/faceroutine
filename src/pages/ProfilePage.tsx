import { Download, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Field, inputCls, PageHeader, SectionTitle, Segmented, Sheet, Toggle } from '../components/ui'
import { exportData } from '../services/export'
import { disablePush, enablePush, isStandalone, pushSupported, testPush } from '../services/push'
import { useApp } from '../store/AppStore'
import { CATEGORIES } from '../store/defaults'
import type { Habit, HabitCategory, Theme } from '../types'
import { fmtDuration, sinceWake, sleepMinutes } from '../utils/date'

/** number input that only commits valid values within [min, max] */
function NumInput({ value, min, max, onCommit, label }: { value: number; min: number; max: number; onCommit: (n: number) => void; label: string }) {
  const [v, setV] = useState(String(value))
  const commit = () => {
    const n = Math.round(Number(v))
    if (n >= min && n <= max) onCommit(n)
    else setV(String(value))
  }
  return (
    <input
      inputMode="numeric"
      aria-label={label}
      value={v}
      onChange={(e) => setV(e.target.value.replace(/\D/g, ''))}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      className={`${inputCls} w-20`}
    />
  )
}

function AddHabitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addHabit } = useApp()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<HabitCategory>('morning')
  const [time, setTime] = useState('08:00')
  const [duration, setDuration] = useState(0)
  const submit = () => {
    if (!title.trim()) return
    addHabit({ title: title.trim(), category, scheduledTime: time, duration, enabled: true })
    setTitle('')
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Новая процедура">
      <div className="rounded-[18px] bg-card px-4">
        <Field label="Название">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например, патчи" className={`${inputCls} w-44 text-left`} />
        </Field>
        <Field label="Раздел">
          <select value={category} onChange={(e) => setCategory(e.target.value as HabitCategory)} className={inputCls}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Время">
          <input type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Таймер, мин">
          <NumInput label="Таймер, мин" value={duration} min={0} max={180} onCommit={setDuration} />
        </Field>
      </div>
      <Button className="mt-3 w-full" onClick={submit}>Добавить</Button>
    </Sheet>
  )
}

function HabitSettingsRow({ h }: { h: Habit }) {
  const { updateHabit, removeHabit } = useApp()
  return (
    <div className="flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-0">
      <div className="min-w-0 flex-1">
        <div className={`truncate ${h.enabled ? '' : 'text-sub'}`}>{h.title}</div>
        <div className="text-sm text-sub tabular-nums">
          {h.scheduledTime}
          {h.duration ? ` · ${h.duration} мин` : ''}
        </div>
      </div>
      <button
        aria-label={`Удалить: ${h.title}`}
        onClick={() => confirm(`Удалить «${h.title}» и её историю?`) && removeHabit(h.id)}
        className="grid size-9 place-items-center text-sub"
      >
        <Trash2 size={18} />
      </button>
      <Toggle label={h.title} checked={h.enabled} onChange={(enabled) => updateHabit({ ...h, enabled })} />
    </div>
  )
}

function NotificationsCard() {
  const { data, updateSettings } = useApp()
  const [busy, setBusy] = useState(false)
  const on = data.settings.notificationsEnabled
  const run = (fn: () => Promise<unknown>) => {
    setBusy(true)
    fn()
      .catch((e: Error) => alert(e.message))
      .finally(() => setBusy(false))
  }

  if (!pushSupported() || !isStandalone())
    return (
      <Card>
        <p className="text-sm text-sub">
          Уведомления работают только в приложении, установленном на экран «Домой» (iOS 16.4 и новее). Откройте FaceRoutine с иконки и включите их здесь.
        </p>
      </Card>
    )

  return (
    <Card className="py-1">
      <Field label="Напоминания о процедурах">
        <Toggle
          label="Напоминания о процедурах"
          checked={on}
          onChange={(v) =>
            !busy &&
            run(async () => {
              if (v) await enablePush(data)
              else await disablePush()
              updateSettings({ notificationsEnabled: v })
            })
          }
        />
      </Field>
      <p className="py-2 text-sm text-sub">Придут во время, указанное в расписании. Если процедура уже отмечена — напоминания не будет.</p>
      {on && (
        <button disabled={busy} onClick={() => run(testPush)} className="min-h-11 w-full text-left text-accent disabled:opacity-50">
          Отправить тестовое уведомление
        </button>
      )}
    </Card>
  )
}

export function ProfilePage() {
  const { data, updateSettings, resetStats } = useApp()
  const st = data.settings
  const [addOpen, setAddOpen] = useState(false)
  const recommended = Math.round((st.weight * 33) / 50) * 50

  return (
    <div className="space-y-3">
      <PageHeader title="Профиль" />

      <Card className="py-1">
        <Field label="Рост, см">
          <NumInput key={'h' + st.height} label="Рост, см" value={st.height} min={100} max={250} onCommit={(height) => updateSettings({ height })} />
        </Field>
        <Field label="Вес, кг">
          <NumInput key={'w' + st.weight} label="Вес, кг" value={st.weight} min={30} max={250} onCommit={(weight) => updateSettings({ weight })} />
        </Field>
      </Card>

      <SectionTitle>Вода</SectionTitle>
      <Card className="py-1">
        <Field label="Дневная норма, мл">
          <NumInput key={'g' + st.waterGoal} label="Дневная норма, мл" value={st.waterGoal} min={500} max={6000} onCommit={(waterGoal) => updateSettings({ waterGoal })} />
        </Field>
        {recommended !== st.waterGoal && (
          <button onClick={() => updateSettings({ waterGoal: recommended })} className="min-h-11 w-full text-left text-sm text-accent">
            Рекомендуемая для {st.weight} кг: {recommended} мл — применить
          </button>
        )}
      </Card>

      <SectionTitle>Сон</SectionTitle>
      <Card className="py-1">
        <Field label="Отбой">
          <input type="time" value={st.bedtime} onChange={(e) => e.target.value && updateSettings({ bedtime: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Подъём">
          <input type="time" value={st.wakeTime} onChange={(e) => e.target.value && updateSettings({ wakeTime: e.target.value })} className={inputCls} />
        </Field>
        <div className="py-2 text-sm text-sub">Цель сна: {fmtDuration(sleepMinutes(st.bedtime, st.wakeTime))}</div>
      </Card>

      <SectionTitle>Расписание</SectionTitle>
      {CATEGORIES.map((c) => {
        const list = data.habits.filter((h) => h.category === c.id).sort((a, b) => sinceWake(a.scheduledTime, data.settings.wakeTime) - sinceWake(b.scheduledTime, data.settings.wakeTime))
        return list.length ? (
          <Card key={c.id} className="pb-1">
            <div className="text-sm font-semibold text-sub">{c.label}</div>
            {list.map((h) => <HabitSettingsRow key={h.id} h={h} />)}
          </Card>
        ) : null
      })}
      <Button variant="soft" className="w-full" onClick={() => setAddOpen(true)}>
        <Plus size={18} /> Добавить процедуру
      </Button>

      <SectionTitle>Уведомления</SectionTitle>
      <NotificationsCard />

      <SectionTitle>Оформление</SectionTitle>
      <Segmented<Theme>
        value={st.theme}
        onChange={(theme) => updateSettings({ theme })}
        options={[{ id: 'light', label: 'Светлая' }, { id: 'dark', label: 'Тёмная' }, { id: 'system', label: 'Авто' }]}
      />

      <SectionTitle>Данные</SectionTitle>
      <div className="space-y-2">
        <Button variant="soft" className="w-full" onClick={() => exportData(data)}>
          <Download size={18} /> Экспорт данных (JSON)
        </Button>
        <Button
          variant="danger"
          className="w-full"
          onClick={() => confirm('Удалить всю историю воды, сна и выполнения? Настройки и расписание останутся. Это нельзя отменить.') && resetStats()}
        >
          <RotateCcw size={18} /> Сбросить статистику
        </Button>
      </div>
      <p className="pb-2 pt-4 text-center text-xs text-sub">FaceRoutine 1.0 · данные хранятся только на этом устройстве</p>
      {/* temporary: viewport numbers to diagnose the iOS home-screen strip under the menu */}
      <p className="pb-2 text-center text-[11px] text-sub tabular-nums">
        {innerWidth}×{innerHeight} · экран {screen.width}×{screen.height} · ↑{getComputedStyle(document.documentElement).getPropertyValue('--sat')} ↓
        {getComputedStyle(document.documentElement).getPropertyValue('--sab')}
      </p>

      <AddHabitSheet open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
