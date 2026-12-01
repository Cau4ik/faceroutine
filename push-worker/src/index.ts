import { buildPushPayload, type PushSubscription } from '@block65/webcrypto-web-push'

interface Env {
  KV: KVNamespace
  VAPID_PUBLIC: string
  VAPID_PRIVATE: string
  ALLOWED_ORIGIN: string
}
/** doneOn: local date the task was already completed, so no reminder that day */
interface Reminder { time: string; title: string; doneOn?: string }
interface Sub { subscription: PushSubscription; tz: string; reminders: Reminder[]; updatedAt: number }

const KEY = 'subs'
const MAX_SUBS = 10 // personal app: a few devices at most
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

const getSubs = async (env: Env) => (await env.KV.get<Sub[]>(KEY, 'json')) ?? []
const putSubs = (env: Env, subs: Sub[]) => env.KV.put(KEY, JSON.stringify(subs))

export function localNow(tz: string, at: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  )
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` }
}

async function send(env: Env, sub: PushSubscription, data: { title: string; body: string }) {
  const payload = await buildPushPayload(
    { data, options: { ttl: 600, urgency: 'high' } },
    sub,
    { subject: 'https://cau4ik.github.io/faceroutine/', publicKey: env.VAPID_PUBLIC, privateKey: env.VAPID_PRIVATE },
  )
  return fetch(sub.endpoint, payload)
}

/** trust boundary: everything from the request is checked before it is stored */
export function parseSync(b: unknown): Omit<Sub, 'updatedAt'> | null {
  const o = b as Partial<Sub> | null
  const s = o?.subscription
  if (!s || typeof s.endpoint !== 'string' || !s.endpoint.startsWith('https://') || s.endpoint.length > 1000) return null
  if (typeof s.keys?.p256dh !== 'string' || typeof s.keys?.auth !== 'string') return null
  if (typeof o.tz !== 'string') return null
  try {
    new Intl.DateTimeFormat('en', { timeZone: o.tz })
  } catch {
    return null
  }
  if (!Array.isArray(o.reminders) || o.reminders.length > 100) return null
  const reminders = o.reminders
    .filter((r) => r && typeof r.time === 'string' && TIME.test(r.time) && typeof r.title === 'string')
    .map((r) => ({ time: r.time, title: r.title.slice(0, 80), doneOn: typeof r.doneOn === 'string' ? r.doneOn.slice(0, 10) : undefined }))
  return { subscription: { endpoint: s.endpoint, expirationTime: null, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, tz: o.tz, reminders }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const cors = {
      'access-control-allow-origin': env.ALLOWED_ORIGIN,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    }
    const json = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (req.method !== 'POST') return json({ error: 'not found' }, 404)

    const path = new URL(req.url).pathname
    const body = await req.json().catch(() => null)

    if (path === '/sync') {
      const sub = parseSync(body)
      if (!sub) return json({ error: 'bad request' }, 400)
      const subs = (await getSubs(env)).filter((x) => x.subscription.endpoint !== sub.subscription.endpoint)
      subs.push({ ...sub, updatedAt: Date.now() })
      await putSubs(env, subs.slice(-MAX_SUBS))
      return json({ ok: true })
    }

    const endpoint = (body as { endpoint?: unknown } | null)?.endpoint
    if (typeof endpoint !== 'string') return json({ error: 'bad request' }, 400)

    if (path === '/unsubscribe') {
      await putSubs(env, (await getSubs(env)).filter((x) => x.subscription.endpoint !== endpoint))
      return json({ ok: true })
    }
    if (path === '/test') {
      const sub = (await getSubs(env)).find((x) => x.subscription.endpoint === endpoint)
      if (!sub) return json({ error: 'not subscribed' }, 404)
      const r = await send(env, sub.subscription, { title: 'FaceRoutine', body: 'Уведомления работают ✓' })
      return json({ ok: r.ok, status: r.status }, r.ok ? 200 : 502)
    }
    return json({ error: 'not found' }, 404)
  },

  async scheduled(event: ScheduledController, env: Env) {
    const at = new Date(event.scheduledTime) // the minute this run was meant for, even if it starts late
    const subs = await getSubs(env)
    const gone = new Set<string>()
    await Promise.all(
      subs.map(async (s) => {
        const now = localNow(s.tz, at)
        const due = s.reminders.filter((r) => r.time === now.time && r.doneOn !== now.date)
        if (!due.length) return
        const r = await send(env, s.subscription, {
          title: due.length === 1 ? due[0].title : `${due.length} процедуры`,
          body: due.length === 1 ? `Пора: ${due[0].title}` : due.map((d) => d.title).join(', '),
        })
        if (r.status === 404 || r.status === 410) gone.add(s.subscription.endpoint) // subscription expired
      }),
    )
    if (gone.size) await putSubs(env, subs.filter((s) => !gone.has(s.subscription.endpoint)))
  },
}
