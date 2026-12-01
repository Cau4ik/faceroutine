import type { AppData } from '../types'
import { dayKey } from '../utils/date'

// Cloudflare Worker from push-worker/ (sends reminders on schedule)
export const PUSH_URL = 'https://faceroutine-push.school-face-telegram-bridge.workers.dev'
const VAPID_PUBLIC = 'BLPoMzhOMLlOw0RcEDVmTwnRZ5arYqNkIGM8nkNQNfsNG5ybkRC-_N9UpSKiz2PS1Eec9vvCsmKzKVhvlCCspcA'

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

const b64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function post(path: string, body: unknown) {
  const r = await fetch(PUSH_URL + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  if (!r.ok) throw new Error(`Сервер уведомлений ответил ${r.status}`)
}

const currentSubscription = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription()

export async function syncPush(data: AppData, sub?: PushSubscription | null) {
  sub ??= await currentSubscription()
  if (!sub) return
  const today = dayKey()
  await post('/sync', {
    subscription: sub.toJSON(),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    reminders: data.habits
      .filter((h) => h.enabled)
      .map((h) => ({
        time: h.scheduledTime,
        title: h.title,
        doneOn: data.completions.some((c) => c.habitId === h.id && c.date === today) ? today : undefined,
      })),
  })
}

/** must be called from a tap: iOS only shows the permission prompt on a user gesture */
export async function enablePush(data: AppData) {
  if ((await Notification.requestPermission()) !== 'granted')
    throw new Error('Уведомления запрещены. Разрешите их: Настройки iPhone → Уведомления → FaceRoutine.')
  const reg = await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLIC) }))
  await syncPush(data, sub)
}

export async function disablePush() {
  const sub = await currentSubscription()
  if (!sub) return
  await post('/unsubscribe', { endpoint: sub.endpoint }).catch(() => {}) // server also drops dead subscriptions itself
  await sub.unsubscribe()
}

export async function testPush() {
  const sub = await currentSubscription()
  if (!sub) throw new Error('Уведомления не включены на этом устройстве')
  await post('/test', { endpoint: sub.endpoint })
}
