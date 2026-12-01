import { Pause, Play, Timer as TimerIcon, X } from 'lucide-react'
import { Card } from '../../components/ui'
import { Ring } from '../../components/Ring'
import { useTimer } from './TimerContext'

const PRESETS = [1, 2, 3, 5, 10, 15]
const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function TimerCard() {
  const { timer, left, start, pause, resume, stop } = useTimer()

  if (!timer)
    return (
      <Card>
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <TimerIcon size={18} className="text-violet" /> Таймер процедур
        </div>
        <div className="grid grid-cols-6 gap-2">
          {PRESETS.map((m) => (
            <button key={m} onClick={() => start(m, `Таймер ${m} мин`)} className="rounded-xl bg-violet/10 py-2 text-sm font-semibold text-violet active:scale-95">
              {m}′
            </button>
          ))}
        </div>
      </Card>
    )

  const finished = left === 0
  return (
    <Card className="flex items-center gap-4">
      <Ring value={timer.total ? left / timer.total : 0} size={84} stroke={8} color="var(--color-violet)">
        <span className="text-lg font-semibold tabular-nums">{fmt(left)}</span>
      </Ring>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{timer.label}</div>
        <div className="text-sm text-sub">{finished ? 'Готово ✓' : timer.endAt ? 'Идёт…' : 'Пауза'}</div>
      </div>
      {!finished && (
        <button
          aria-label={timer.endAt ? 'Пауза' : 'Продолжить'}
          onClick={timer.endAt ? pause : resume}
          className="grid size-11 place-items-center rounded-full bg-violet text-white active:scale-95"
        >
          {timer.endAt ? <Pause size={20} /> : <Play size={20} />}
        </button>
      )}
      <button aria-label="Закрыть таймер" onClick={stop} className="grid size-11 place-items-center rounded-full bg-line text-sub active:scale-95">
        <X size={20} />
      </button>
    </Card>
  )
}
