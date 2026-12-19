// Contests under Nexora Ink (docs/redesign/04-practice-gate.md §2.5.1): tabs by
// the clock, times and lengths in words (never "336h"), day groups in the
// member's own zone, the reminder key shared with the server, the join code,
// and the styles stay under the switch with no mono.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const dir = path.join(__dirname, '..', 'client', 'src', 'pages', 'contests')
const load = () => import(pathToFileURL(path.join(dir, 'contestsLogic.ts')).href)
const IST = 'Asia/Kolkata'
const at = (s) => Date.parse(s)
const now = at('2026-12-16T14:30:00Z') // Wed 16 Dec, 8:00 pm IST

test('a contest is live, upcoming or past by the clock', async () => {
  const { bucketAt, tabCounts, pickTab } = await load()
  const live = { platform: 'codeforces', name: 'Round 990', startTime: now - 30 * 60_000, durationSeconds: 7200, phase: 'BEFORE' }
  const soon = { platform: 'atcoder', name: 'ABC 400', startTime: now + 5 * 86_400_000, durationSeconds: 6000, phase: 'BEFORE' }
  const done = { platform: 'codechef', name: 'Starters', startTime: now - 86_400_000, durationSeconds: 7200, phase: 'RUNNING' }
  const tba = { platform: 'codechef', name: 'Long', startTime: null, phase: 'PENDING' }
  assert.deepEqual([live, soon, done, tba].map((c) => bucketAt(c, now)), ['live', 'upcoming', 'past', 'upcoming'])
  const counts = tabCounts([live, soon, done, tba], now, 2)
  assert.deepEqual(counts, { live: 1, upcoming: 2, past: 1, yours: 2 })
  assert.equal(pickTab(null, counts), 'live')
  assert.equal(pickTab('past', counts), 'past')
  assert.equal(pickTab('live', { ...counts, live: 0 }), 'upcoming', 'no Live tab when nothing is live')
  assert.equal(pickTab('nope', { ...counts, live: 0 }), 'upcoming')
})

test('times and lengths are words, never "336h" or "5d13h34m"', async () => {
  const { durationWords, spanWords, whenLine } = await load()
  assert.equal(durationWords(9000), '2 h 30 m')
  assert.equal(durationWords(7200), '2 h')
  assert.equal(durationWords(2700), '45 m')
  assert.equal(durationWords(336 * 3600), '14 d')
  assert.equal(durationWords(0), '')
  assert.equal(spanWords(5 * 86_400_000 + 3_600_000), '5 days')
  assert.equal(spanWords(86_400_000), '1 day')
  assert.equal(spanWords(3 * 3_600_000 + 12 * 60_000 + 59_000), '3 h 12 m')
  assert.equal(spanWords(20_000), 'under a minute')
  assert.equal(whenLine({ platform: 'x', name: 'a', startTime: now + 3 * 3_600_000 + 12 * 60_000, durationSeconds: 60 }, now), 'Starts in 3 h 12 m')
  assert.equal(whenLine({ platform: 'x', name: 'a', startTime: now - 46 * 60_000, durationSeconds: 7200 }, now), 'Live · ends in 1 h 14 m')
  assert.equal(whenLine({ platform: 'x', name: 'a', startTime: now - 3 * 3_600_000, durationSeconds: 7200 }, now), 'Ended')
})

test('clock and tooltip in the member\'s zone', async () => {
  const { clockTime, absoluteTime, dateBlock } = await load()
  const t = at('2026-12-22T12:00:00Z') // Tue 22 Dec, 5:30 pm IST
  assert.equal(clockTime(t, IST), '5:30 pm')
  assert.equal(absoluteTime(t, IST), 'Tue 22 Dec, 5:30 pm IST')
  assert.deepEqual(dateBlock(t, IST), { day: 22, weekday: 'Tue' })
  // The same moment is the 23rd in Tokyo.
  assert.equal(dateBlock(t + 8 * 3_600_000, 'Asia/Tokyo').day, 23)
})

test('days group in the member\'s zone: Today, Tomorrow, then dates', async () => {
  const { groupByDay } = await load()
  const list = [
    { platform: 'a', name: 'late tonight', startTime: at('2026-12-16T18:00:00Z') }, // 11:30 pm IST, still Wed
    { platform: 'a', name: 'tomorrow', startTime: at('2026-12-16T19:00:00Z') }, // 12:30 am IST Thu
    { platform: 'a', name: 'tba', startTime: null },
    { platform: 'a', name: 'next week', startTime: at('2026-12-22T12:00:00Z') },
    { platform: 'a', name: 'now', startTime: now },
  ]
  const g = groupByDay(list, now, IST)
  assert.deepEqual(g.map((x) => x.label), ['Today', 'Tomorrow', 'Tue 22 Dec', 'Date not announced'])
  assert.deepEqual(g[0].items.map((x) => x.name), ['now', 'late tonight'])
  const past = groupByDay([{ platform: 'a', name: 'y', startTime: now - 86_400_000 }, { platform: 'a', name: 'old', startTime: now - 5 * 86_400_000 }], now, IST, true)
  assert.deepEqual(past.map((x) => x.label), ['Yesterday', 'Fri 11 Dec'])
})

test('the reminder key matches the server\'s rule', async () => {
  const { contestKey } = await load()
  const server = require('../src/routes/contest-reminders')
  for (const [p, t] of [['CodeChef', 1766500000000], ['AtCoder', 1766500000000.4], ['codeforces', null], ['', 5]]) {
    assert.equal(contestKey(p, t), server.contestKey(p, t), `${p} ${t}`)
  }
})

test('join codes: paste with or without NX-, spaces and lower case', async () => {
  const { normalizeCode, failedLine, codeFromScan } = await load()
  assert.equal(codeFromScan('https://nexoraguru.in/contests/c/NX-7K2QPA?x=1'), 'NX-7K2QPA')
  assert.equal(codeFromScan('nx-7k2qpa'), 'NX-7K2QPA')
  assert.equal(codeFromScan('https://example.com/%E0%A4%A'), null)
  for (const s of ['NX-7K2QPA', 'nx-7k2qpa', ' NX 7K2 QPA ', '7k2qpa', 'nx7k2qpa']) assert.equal(normalizeCode(s), 'NX-7K2QPA', s)
  for (const s of ['', 'NX-', 'NX-7K2QP', '7K2QPA1', 'NX-7K2Q0A']) assert.equal(normalizeCode(s), null, s)
  assert.equal(failedLine([]), null)
  assert.equal(failedLine(['CodeChef']), "Couldn't reach CodeChef, showing the others.")
  assert.equal(failedLine(['CodeChef', 'AtCoder']), "Couldn't reach CodeChef and AtCoder, showing the others.")
})

test('the page\'s styles live under the switch, use tokens and no mono', () => {
  const css = fs.readFileSync(path.join(dir, 'contests-ink.css'), 'utf8')
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((r) => r.trim()).filter((r) => r.includes('{'))
  for (const r of rules) {
    const sel = r.slice(0, r.indexOf('{')).trim()
    if (sel.startsWith('@media') || sel.startsWith('@container')) continue
    for (const s of sel.split(',')) assert.match(s.trim(), /^:root\[data-ui='ink'\]/, s)
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'no raw colours')
  assert.doesNotMatch(css, /font-code|monospace|letter-spacing|text-transform|gradient|background:/)
  const page = fs.readFileSync(path.join(dir, 'ContestsInk.tsx'), 'utf8')
  assert.doesNotMatch(page, /font-mono/)
})
