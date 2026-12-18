// Admin → Live under Nexora Ink (docs/redesign/06 §F11): tabs, the order
// new rooms try, connection status words, the top note, the month list,
// limits and key forms, and how the page is wired.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/admin/console/ink/live.ts'))
const read = (p) => fs.readFileSync(src(p), 'utf8')

test('tabs come from the address; anything else is Overview', async () => {
  const { tabFrom, LIVE_TABS } = await load()
  assert.deepEqual(LIVE_TABS.map((t) => t.label), ['Overview', 'Connections', 'Rules', 'Rooms', 'Test'])
  assert.equal(tabFrom('rooms'), 'rooms')
  assert.equal(tabFrom('nope'), 'overview')
  assert.equal(tabFrom(null), 'overview')
})

test('the order new rooms try, and each service\u2019s place', async () => {
  const { order, orderLine, place } = await load()
  assert.deepEqual(order('auto'), ['cf', 'sfu', 'mesh'])
  assert.deepEqual(order('livekit'), ['sfu', 'mesh'])
  assert.deepEqual(order('direct'), ['mesh'])
  assert.equal(orderLine('auto'), 'Cloudflare, then LiveKit, then Direct')
  assert.equal(orderLine('cloudflare'), 'Cloudflare, then Direct')
  assert.equal(place('auto', 'sfu'), '2nd')
  assert.equal(place('cloudflare', 'sfu'), 'Not used')
  assert.equal(place('direct', 'mesh'), '1st')
})

test('connection status in words', async () => {
  const { connStatus } = await load()
  assert.deepEqual(connStatus(null), { tone: 'off', text: 'Not set up' })
  assert.deepEqual(connStatus({ test: null }), { tone: 'warn', text: 'Not tested' })
  assert.deepEqual(connStatus({ test: null, fromEnv: true }), { tone: 'ok', text: 'Set on the server' })
  assert.deepEqual(connStatus({ test: { ok: true, at: 1, ms: 300 } }), { tone: 'ok', text: 'Working' })
  assert.deepEqual(connStatus({ test: { ok: false, at: 1, ms: 0, error: 'x' } }), { tone: 'err', text: 'Not working' })
})

test('the top note: only Direct, or a limit reached, else none', async () => {
  const { overviewNote } = await load()
  const base = { cloudflare: null, livekit: null, overLimit: false, lkOver: false, active: 'mesh', limits: { direct: { devices: 5 } } }
  const only = overviewNote(base)
  assert.equal(only.setup, true)
  assert.match(only.text, /Direct holds 5 devices a room/)
  assert.equal(overviewNote({ ...base, cloudflare: {}, active: 'cf' }), null)
  const over = overviewNote({ ...base, cloudflare: {}, livekit: {}, overLimit: true, active: 'sfu' })
  assert.equal(over.setup, false)
  assert.match(over.text, /^Cloudflare has reached this month\u2019s limit, so new rooms use LiveKit\.$/)
  assert.match(overviewNote({ ...base, cloudflare: {}, livekit: {}, overLimit: true, lkOver: true }).text, /Cloudflare and LiveKit have/)
})

test('numbers: meter share, GB, minutes, people, kinds', async () => {
  const { pct, gbText, minsText, peopleLine, roomKind } = await load()
  assert.equal(pct(50, 200), 25)
  assert.equal(pct(500, 200), 100)
  assert.equal(pct(5, 0), 0)
  assert.equal(gbText(1.234e9), '1.23')
  assert.equal(gbText(1234e9), '1,234')
  assert.equal(minsText(5000.4), '5,000')
  assert.equal(peopleLine({ people: 1, devices: 2 }), '1 person on 2 devices')
  assert.equal(roomKind({ call: true, mode: 'video' }), 'Call')
  assert.equal(roomKind({ call: false, mode: 'voice' }), 'Voice room')
})

test('month by month: oldest first, last 12, minutes summed per service', async () => {
  const { months, monthLabel } = await load()
  const usage = Array.from({ length: 14 }, (_, i) => ({ month: `${2026 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`, bytes: 2e9 }))
  const list = months(usage, [{ month: '2027-02', kind: 'cf', minutes: 30 }, { month: '2027-02', kind: 'cf', minutes: 12 }])
  assert.equal(list.length, 12)
  assert.equal(list[0].month, '2026-03')
  assert.equal(list.at(-1).month, '2027-02')
  assert.equal(list.at(-1).cf, 42)
  assert.equal(list.at(-1).gb, 2)
  assert.equal(monthLabel('2026-12'), 'Dec 26')
})

test('limits and key forms', async () => {
  const { limitText, wholeIn, canSaveCf, canSaveLk } = await load()
  assert.equal(limitText(0, 'GB', 'x'), 'None')
  assert.equal(limitText(1000, 'GB', 'the next service'), '1,000 GB, then the next service')
  assert.equal(wholeIn('12', 2, 200), 12)
  assert.equal(wholeIn('1', 2, 200), null)
  assert.equal(wholeIn('2.5', 0, 9), null)
  assert.equal(wholeIn('', 0, 9), null)
  assert.equal(canSaveCf({ appId: 'a', secret: '' }, false), false)
  assert.equal(canSaveCf({ appId: 'a', secret: '' }, true), true)
  assert.equal(canSaveLk({ url: 'https://x', key: 'k', secret: 's' }, false), false)
  assert.equal(canSaveLk({ url: 'wss://x.livekit.cloud', key: 'k', secret: 's' }, false), true)
})

test('wired under the switch, existing API only, no native confirm, solid free line', () => {
  const page = read('pages/AdminPage.tsx')
  assert.match(page, /current\?\.id === 'live' && \(ink \? <LiveInk \/> : <LiveSection \/>\)/)
  const ui = read('components/admin/console/ink/LiveInk.tsx')
  assert.doesNotMatch(ui, /window\.confirm|window\.prompt/)
  assert.doesNotMatch(ui, /from 'lucide-react'/)
  assert.doesNotMatch(ui, /strokeDasharray/)
  for (const url of ['/api/admin/live', '/api/admin/live/test', '/api/admin/live/cloudflare', '/api/admin/live/livekit', '/api/admin/live/rooms/']) assert.ok(ui.includes(url), url)
  assert.match(ui, /ReferenceLine y=\{free\} stroke="var\(--warn\)"/)
  const css = read('components/admin/console/ink/liv-ink.css')
  for (const rule of css.split('}').filter((r) => r.includes('{'))) assert.match(rule.trim(), /^(\/\*[\s\S]*?\*\/\s*)?:root\[data-ui='ink'\]/)
})
