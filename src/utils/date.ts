const pad = (n: number) => String(n).padStart(2, '0')

/** local-timezone day key YYYY-MM-DD */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const parseDay = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (key: string, n: number) => {
  const d = parseDay(key)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

/** n day keys ending at `end`, oldest first */
export const lastDays = (n: number, end = dayKey()) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1))

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** sleep length in minutes; wake earlier than bedtime means it crossed midnight */
export const sleepMinutes = (bedtime: string, wakeTime: string) =>
  (toMinutes(wakeTime) - toMinutes(bedtime) + 1440) % 1440

/** move HH:MM by delta minutes, wrapping around midnight */
export const shiftTime = (hhmm: string, delta: number) => {
  const m = (((toMinutes(hhmm) + delta) % 1440) + 1440) % 1440
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}

/** minutes since wake-up: orders the day as lived (00:30 after 23:00 for a night owl) */
export const sinceWake = (hhmm: string, wakeTime: string) => (toMinutes(hhmm) - toMinutes(wakeTime) + 1440) % 1440

export const fmtDuration = (min: number) => {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return h ? (m ? `${h} ч ${m} мин` : `${h} ч`) : `${m} мин`
}

export const fmtTime = (ts: number) =>
  new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

export const nowHHMM = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
