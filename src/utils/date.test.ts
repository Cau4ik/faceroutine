import assert from 'node:assert/strict'
import { addDays, dayKey, fmtDuration, lastDays, sleepMinutes } from './date.ts'

assert.equal(sleepMinutes('23:30', '07:15'), 465) // across midnight
assert.equal(sleepMinutes('01:00', '09:00'), 480) // after midnight
assert.equal(sleepMinutes('22:00', '22:00'), 0)
assert.equal(dayKey(new Date(2026, 0, 5)), '2026-01-05')
assert.equal(addDays('2026-03-01', -1), '2026-02-28')
assert.equal(addDays('2026-12-31', 1), '2027-01-01')
assert.deepEqual(lastDays(3, '2026-01-01'), ['2025-12-30', '2025-12-31', '2026-01-01'])
assert.equal(fmtDuration(465), '7 ч 45 мин')
console.log('date utils ok')
