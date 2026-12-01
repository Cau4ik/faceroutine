import assert from 'node:assert/strict'
import { localNow, parseSync } from './index.ts'

const at = new Date('2026-12-01T21:40:30Z')
assert.deepEqual(localNow('Asia/Almaty', at), { date: '2026-12-02', time: '02:40' })
assert.deepEqual(localNow('UTC', at), { date: '2026-12-01', time: '21:40' })

const sub = { endpoint: 'https://web.push.apple.com/x', keys: { p256dh: 'a', auth: 'b' } }
const ok = parseSync({ subscription: sub, tz: 'Europe/Moscow', reminders: [{ time: '10:40', title: 'Умывание' }, { time: '25:00', title: 'bad' }] })
assert.equal(ok?.reminders.length, 1) // invalid time dropped
assert.equal(parseSync({ subscription: { ...sub, endpoint: 'http://x' }, tz: 'UTC', reminders: [] }), null)
assert.equal(parseSync({ subscription: sub, tz: 'Not/AZone', reminders: [] }), null)
assert.equal(parseSync(null), null)
console.log('worker ok')
