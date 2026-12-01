import assert from 'node:assert/strict'
import { addDays, dayKey, fmtDuration, lastDays, shiftTime, sinceWake, sleepMinutes } from './date.ts'

assert.equal(shiftTime('07:10', 200), '10:30')
assert.equal(shiftTime('23:00', 180), '02:00') // wraps forward
assert.equal(shiftTime('00:30', -60), '23:30') // wraps back
assert.ok(sinceWake('00:30', '10:30') > sinceWake('21:00', '10:30')) // after-midnight task is later in the day
assert.equal(sinceWake('10:30', '10:30'), 0)

assert.equal(sleepMinutes('23:30', '07:15'), 465) // across midnight
assert.equal(sleepMinutes('01:00', '09:00'), 480) // after midnight
assert.equal(sleepMinutes('22:00', '22:00'), 0)
assert.equal(dayKey(new Date(2026, 0, 5)), '2026-01-05')
assert.equal(addDays('2026-03-01', -1), '2026-02-28')
assert.equal(addDays('2026-12-31', 1), '2027-01-01')
assert.deepEqual(lastDays(3, '2026-01-01'), ['2025-12-30', '2025-12-31', '2026-01-01'])
assert.equal(fmtDuration(465), '7 ч 45 мин')
console.log('date utils ok')
