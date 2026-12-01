import { Check, Droplet, Pencil, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { BarsChart } from '../components/BarsChart'
import { Ring } from '../components/Ring'
import { Card, inputCls, PageHeader, SectionTitle } from '../components/ui'
import { useApp } from '../store/AppStore'
import type { WaterEntry } from '../types'
import { fmtTime, lastDays, parseDay } from '../utils/date'

function EntryRow({ e }: { e: WaterEntry }) {
  const { updateWater, removeWater } = useApp()
  const [edit, setEdit] = useState<string | null>(null)
  const save = () => {
    const n = Math.round(Number(edit))
    if (n > 0 && n <= 5000) updateWater({ ...e, amount: n })
    setEdit(null)
  }
  return (
    <div className="flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-0">
      <Droplet size={18} className="text-accent" fill="currentColor" />
      <span className="w-14 text-sub tabular-nums">{fmtTime(e.timestamp)}</span>
      {edit == null ? (
        <>
          <span className="flex-1 font-semibold tabular-nums">{e.amount} мл</span>
          <button aria-label="Изменить" onClick={() => setEdit(String(e.amount))} className="grid size-9 place-items-center text-sub">
            <Pencil size={18} />
          </button>
          <button aria-label="Удалить" onClick={() => removeWater(e.id)} className="grid size-9 place-items-center text-red-500">
            <Trash2 size={18} />
          </button>
        </>
      ) : (
        <>
          <input
            autoFocus
            inputMode="numeric"
            aria-label="Количество, мл"
            value={edit}
            onChange={(ev) => setEdit(ev.target.value.replace(/\D/g, ''))}
            onKeyDown={(ev) => ev.key === 'Enter' && save()}
            className={`${inputCls} w-24 flex-1 text-left`}
          />
          <button aria-label="Сохранить" onClick={save} className="grid size-9 place-items-center text-ok">
            <Check size={20} />
          </button>
          <button aria-label="Отмена" onClick={() => setEdit(null)} className="grid size-9 place-items-center text-sub">
            <X size={20} />
          </button>
        </>
      )}
    </div>
  )
}

export function WaterPage() {
  const { data, today, addWater } = useApp()
  const goal = data.settings.waterGoal
  const entries = data.water.filter((w) => w.date === today).sort((a, b) => b.timestamp - a.timestamp)
  const total = entries.reduce((a, w) => a + w.amount, 0)
  const week = lastDays(7, today).map((d) => ({
    label: parseDay(d).toLocaleDateString('ru-RU', { weekday: 'short' }),
    value: data.water.reduce((a, w) => (w.date === d ? a + w.amount : a), 0),
  }))

  return (
    <div className="space-y-3">
      <PageHeader title="Вода" />
      <Card className="flex flex-col items-center py-6">
        <Ring value={total / goal} size={200} stroke={18}>
          <div>
            <div className="text-4xl font-bold tabular-nums">{total}</div>
            <div className="text-sub">из {goal} мл</div>
            <div className="mt-1 text-sm font-semibold text-accent">{Math.round((total / goal) * 100)}%</div>
          </div>
        </Ring>
        <div className="mt-2 text-sm text-sub">{total >= goal ? 'Цель выполнена 🎉' : `Осталось ${goal - total} мл`}</div>
        <div className="mt-5 grid w-full grid-cols-4 gap-2">
          {[100, 150, 200, 250].map((ml) => (
            <button key={ml} onClick={() => addWater(ml)} className="rounded-2xl bg-accent py-3 text-sm font-semibold text-white active:scale-95 transition-transform">
              +{ml}
            </button>
          ))}
        </div>
      </Card>

      <SectionTitle>За неделю</SectionTitle>
      <Card>
        <BarsChart data={week} goal={goal} unit=" мл" />
      </Card>

      <SectionTitle>История за сегодня</SectionTitle>
      <Card className="py-1">
        {entries.length ? entries.map((e) => <EntryRow key={e.id} e={e} />) : <p className="py-3 text-sub">Пока ничего не выпито.</p>}
      </Card>
    </div>
  )
}
