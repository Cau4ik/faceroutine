import { useState } from 'react'
import { Button, Field, inputCls, Sheet } from '../../components/ui'
import { useApp } from '../../store/AppStore'
import { fmtDuration, sleepMinutes } from '../../utils/date'

export function SleepSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, today, logSleep, removeSleep } = useApp()
  const entry = data.sleep.find((s) => s.date === today)
  return (
    <Sheet open={open} onClose={onClose} title="Сон прошлой ночью">
      {/* keyed so the form resets to fresh defaults each time it opens */}
      <SleepForm key={String(open)} initialBed={entry?.bedtime ?? data.settings.bedtime} initialWake={entry?.wakeTime ?? data.settings.wakeTime}
        onSave={(b, w) => { logSleep(b, w); onClose() }}
        onDelete={entry ? () => { removeSleep(entry.id); onClose() } : undefined}
      />
    </Sheet>
  )
}

function SleepForm({ initialBed, initialWake, onSave, onDelete }: { initialBed: string; initialWake: string; onSave: (b: string, w: string) => void; onDelete?: () => void }) {
  const [bed, setBed] = useState(initialBed)
  const [wake, setWake] = useState(initialWake)
  return (
    <>
      <div className="rounded-[18px] bg-card px-4">
        <Field label="Лёг(ла) спать">
          <input type="time" value={bed} onChange={(e) => e.target.value && setBed(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Проснулся(ась)">
          <input type="time" value={wake} onChange={(e) => e.target.value && setWake(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <p className="py-3 text-center text-sub">
        Продолжительность: <b className="text-ink">{fmtDuration(sleepMinutes(bed, wake))}</b>
      </p>
      <div className="flex gap-2">
        {onDelete && <Button variant="danger" onClick={onDelete}>Удалить</Button>}
        <Button className="flex-1" onClick={() => onSave(bed, wake)}>Сохранить</Button>
      </div>
    </>
  )
}
