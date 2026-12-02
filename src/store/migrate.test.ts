import assert from 'node:assert/strict'
import type { Habit } from '../types/index.ts'
import { DEFAULT_HABITS, DEFAULT_SETTINGS } from './defaults.ts'
import { migrateRoutine } from './migrate.ts'

const old: Habit[] = [
  { id: 'd2', title: 'Обновить SPF', category: 'day', scheduledTime: '17:00', enabled: true, duration: 1 },
  { id: 'my', title: 'Моя процедура', category: 'evening', scheduledTime: '22:00', enabled: true, duration: 0 },
]

// same wake/bed as defaults: old defaults replaced, custom kept, times unchanged
const r = migrateRoutine(old, undefined, DEFAULT_SETTINGS)!
assert.ok(!r.habits.some((h) => h.id === 'd2'))
assert.ok(r.habits.some((h) => h.id === 'my'))
assert.deepEqual(r.removed, ['d2'])
assert.equal(r.habits.length, DEFAULT_HABITS.length + 1)
assert.equal(r.habits.find((h) => h.id === 'r2-m2')!.scheduledTime, '10:40')

// waking at 11:30 shifts the morning by +60; bedtime 03:00 shifts the evening by +60
const late = migrateRoutine(old, 1, { ...DEFAULT_SETTINGS, wakeTime: '11:30', bedtime: '03:00' })!
assert.equal(late.habits.find((h) => h.id === 'r2-m2')!.scheduledTime, '11:40')
assert.equal(late.habits.find((h) => h.id === 'r2-e2')!.scheduledTime, '01:30')

// already current: nothing to do
assert.equal(migrateRoutine(old, 2, DEFAULT_SETTINGS), null)
console.log('migrate ok')
