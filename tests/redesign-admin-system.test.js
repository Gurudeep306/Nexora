// Admin → Server health under Nexora Ink (06 §F15): the strip, services, budget and web vitals in words.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/system.ts')
const SYS = {
  node: 'v22', platform: 'linux x64', env: 'production', commit: 'abc1234', uptimeSec: 8 * 60 + 5, startedAt: '2026-12-17T21:16:00Z', cpus: 4,
  load: [1.23, 0.8, 0.5], memory: { rssMb: 312, heapUsedMb: 120, heapTotalMb: 200, freeMb: 7000, totalMb: 8000 }, sessions: 6, users: 40, online: 1,
}

test('uptime and the strip', async () => {
  const { uptimeText, stripFacts } = await load()
  assert.equal(uptimeText(8 * 60 + 5), '8 min')
  assert.equal(uptimeText(3 * 3600 + 12 * 60), '3 h 12 min')
  assert.equal(uptimeText(2 * 86400 + 4 * 3600), '2 d 4 h')
  const f = stripFacts(SYS, () => '21:16')
  assert.deepEqual(f.map((x) => `${x.label}: ${x.value} (${x.note})`), ['Up for: 8 min (since 21:16)', 'Memory: 312 MB (machine 13%)', 'Load 1 min: 1.23 (on 4 CPUs)', 'Sessions: 6 (1 online)'])
  const off = stripFacts({ ...SYS, sessions: null, online: null, cpus: 1 }, () => 'x')
  assert.equal(off[2].note, 'on 1 CPU')
  assert.deepEqual([off[3].value, off[3].note], ['Unknown', 'presence off'])
})

test('services: tones, the 24-hour summary, each bar, latency', async () => {
  const { toneOf, serviceSummary, serviceHourLabel, latency } = await load()
  assert.deepEqual(['ok', 'warn', 'err', 'off', null].map(toneOf), ['ok', 'warn', 'err', 'off', 'off'])
  const hours = [{ hour: 0, state: null, ms: null }, { hour: 1, state: 'ok', ms: 4 }, { hour: 2, state: 'off', ms: 0 }, { hour: 3, state: 'err', ms: 900 }]
  assert.equal(serviceSummary(hours), '2 of 3 hours working')
  assert.equal(serviceSummary([{ hour: 0, state: null, ms: null }]), 'No hourly checks yet')
  const f = (t) => `h${t}`
  assert.equal(serviceHourLabel(hours[0], f), 'h0: not checked')
  assert.equal(serviceHourLabel(hours[1], f), 'h1: working, 4 ms')
  assert.equal(serviceHourLabel(hours[2], f), 'h2: not set up')
  assert.equal(serviceHourLabel(hours[3], f), 'h3: failing, 900 ms')
  assert.equal(latency(12.4), '12 ms')
  assert.equal(latency(1400), '1.4 s')
  assert.equal(latency(null), '')
})

test('budget states and compact counts', async () => {
  const { budgetState, compact } = await load()
  assert.equal(budgetState(0.2, 0.6), 'ok')
  assert.equal(budgetState(0.65, 0.6), 'near')
  assert.equal(budgetState(0.8, 0.6), 'over')
  assert.deepEqual([compact(950), compact(830_000), compact(12_400_000), compact(1_000_000_000)], ['950', '830K', '12.4M', '1B'])
})

test('web vitals in words', async () => {
  const { vitalText, ratingWord, SIGNOUT_TYPED, SIGNOUT_SERVER } = await load()
  assert.equal(vitalText('INP', { p75: 180, n: 20, rating: 'good' }), '180 ms')
  assert.equal(vitalText('LCP', { p75: 2900, n: 20, rating: 'needs-improvement' }), '2.9 s')
  assert.equal(vitalText('CLS', { p75: 0.0432, n: 20, rating: 'good' }), '0.04')
  assert.equal(vitalText('INP', { p75: null, n: 0, rating: null }), '–')
  assert.deepEqual(ratingWord({ p75: 1, n: 1, rating: 'poor' }), { tone: 'err', word: 'Poor' })
  assert.deepEqual(ratingWord({ p75: null, n: 0, rating: null }), { tone: 'off', word: 'No data' })
  assert.equal(SIGNOUT_SERVER, SIGNOUT_TYPED.toUpperCase())
})
