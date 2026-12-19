// Admin → Live under Nexora Ink (docs/redesign/06 §F11): the order, statuses in
// words, the "new rooms use" line, months, meters and limit fields.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const l = await import(path.join(root, 'client/src/components/admin/console/ink/live.ts'))
const base = {
  provider: 'auto', active: 'mesh', cloudflare: null, livekit: null, overLimit: false, lkOver: false, maxPeople: 50,
  limits: { cloudflare: { freeGb: 1000, pricePerGb: 0.05, note: '' }, livekit: { freeMinutes: 5000, concurrent: 100, note: '' }, direct: { devices: 5, note: '' } },
}

test('the order follows the Rules choice, and each service has its place', () => {
  assert.deepEqual(l.serviceOrder('auto'), ['cf', 'sfu', 'mesh'])
  assert.deepEqual(l.serviceOrder('livekit'), ['sfu', 'mesh'])
  assert.deepEqual(l.serviceOrder('direct'), ['mesh'])
  assert.equal(l.placeOf('auto', 'sfu'), '2nd')
  assert.equal(l.placeOf('cloudflare', 'sfu'), 'Not used')
  assert.equal(l.placeOf('cloudflare', 'mesh'), '2nd')
})

test('a service reads as words', () => {
  assert.deepEqual(l.statusOf(null), { tone: 'off', label: 'Not set up' })
  assert.deepEqual(l.statusOf({ test: null }), { tone: 'off', label: 'Not checked yet' })
  assert.deepEqual(l.statusOf({ test: { ok: true, at: 1, ms: 900 } }), { tone: 'ok', label: 'Working' })
  assert.deepEqual(l.statusOf({ test: { ok: false, at: 1, ms: 0, error: 'x' } }), { tone: 'err', label: 'Not working' })
  assert.deepEqual(l.statusOf({ test: null, fromEnv: true }), { tone: 'ok', label: 'Set on the server' })
})

test('the "new rooms use" line says which and why', () => {
  const none = l.nowLine(base)
  assert.equal(none.text, "New rooms use Direct (Cloudflare and LiveKit aren't set up). Direct holds 5 devices a room.")
  assert.equal(none.setUp, true)
  const cfOver = l.nowLine({ ...base, cloudflare: { appId: 'a', last4: '1234', test: null }, livekit: { url: 'u', key: 'k', last4: '9', test: null }, overLimit: true, active: 'sfu' })
  assert.equal(cfOver.text, "New rooms use LiveKit (Cloudflare's monthly limit is reached). A room holds 50 devices.")
  assert.equal(cfOver.setUp, false)
  const chosen = l.nowLine({ ...base, provider: 'direct' })
  assert.equal(chosen.text, 'New rooms use Direct. Direct holds 5 devices a room.', 'direct by choice needs no reason')
  assert.equal(chosen.setUp, false, 'no setting-up offer when Direct is the choice')
  const working = l.nowLine({ ...base, active: 'cf', cloudflare: { appId: 'a', last4: '1', test: null } })
  assert.equal(working.text, 'New rooms use Cloudflare. A room holds 50 devices.')
})

test('months: newest first, twelve at most, every service', () => {
  const history = Array.from({ length: 14 }, (_, i) => ({ month: `2026-${String((i % 12) + 1).padStart(2, '0')}`.replace('2026-', i >= 12 ? '2027-' : '2026-'), bytes: (i + 1) * 1e9 }))
  const rows = l.monthRows({ usage: { history }, minutesHistory: [{ month: '2027-02', kind: 'sfu', minutes: 42 }] })
  assert.equal(rows.length, 12)
  assert.equal(rows[0].month, '2027-02')
  assert.equal(rows[0].sfu, 42)
  assert.equal(rows[0].gb, 14)
  assert.equal(l.monthName('2026-12'), 'December 2026')
})

test('meters, room lines, numbers and limit fields', () => {
  assert.equal(l.share(250, 1000), 25)
  assert.equal(l.share(2000, 1000), 100)
  assert.equal(l.share(5, 0), 0, 'no limit: an empty meter')
  assert.equal(l.roomPeople({ people: 1, devices: 2 }), '1 person on 2 devices')
  assert.equal(l.gb(1.234e9), '1.23')
  assert.equal(l.gb(12_345e9), '12,345')
  assert.deepEqual(l.parseLimit(' 1000 ', 0, 100000), { value: 1000 })
  assert.deepEqual(l.parseLimit('2.5', 0, 10), { error: 'Use a whole number.' })
  assert.deepEqual(l.parseLimit('300', 2, 200), { error: 'Use 2 to 200.' })
  assert.equal(l.tabFrom('rooms'), 'rooms')
  assert.equal(l.tabFrom('nope'), 'overview')
})
