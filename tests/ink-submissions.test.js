// Submissions under Nexora Ink (docs/redesign/04-practice-gate.md §2.4): the
// filters round-trip through the address, verdict words, the summary line,
// date quick picks, group by problem, and the styles stay under the switch.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const dir = path.join(__dirname, '..', 'client', 'src', 'pages', 'submissions')
const load = () => import(pathToFileURL(path.join(dir, 'submissionsLogic.ts')).href)
const now = new Date(2026, 11, 18, 12, 0, 0)

test('filters round-trip through the address; bad values drop', async () => {
  const { fromParams, toParams, apiQuery } = await load()
  const f = fromParams(new URLSearchParams('verdict=WA,AC,bad&lang=cpp&source=Codeforces&from=2026-12-01&to=nope&group=problem&q=two'))
  assert.deepEqual(f, { q: 'two', verdict: ['WA', 'AC'], lang: ['cpp'], source: ['Codeforces'], from: '2026-12-01', to: '', group: true })
  assert.equal(toParams(f).toString(), 'q=two&verdict=WA%2CAC&lang=cpp&source=Codeforces&from=2026-12-01&group=problem')
  const q = new URLSearchParams(apiQuery(f, 50, 50))
  assert.equal(q.get('group'), null, 'grouping is only how the list is shown')
  assert.deepEqual([q.get('offset'), q.get('limit')], ['50', '50'])
})

test('verdict words: on test N, compile errors and judge errors', async () => {
  const { verdictLine, verdictStatus } = await load()
  assert.equal(verdictLine({ verdict: 'WA', failedTest: 7 }), 'Wrong answer on test 7')
  assert.equal(verdictLine({ verdict: 'AC', failedTest: null }), 'Accepted')
  assert.equal(verdictLine({ verdict: 'CE', failedTest: 1 }), 'Compilation error')
  assert.equal(verdictLine({ verdict: 'JE', failedTest: 2 }), 'Judge error, not your fault')
  assert.equal(verdictStatus('AC'), 'solved')
  assert.equal(verdictStatus('TLE'), 'tried')
})

test('summary line, never a percentile, and nothing for no runs', async () => {
  const { summaryLine } = await load()
  assert.equal(summaryLine({ count: 214, acceptedShare: 0.61, topLanguage: 'cpp' }), '214 submissions · 61% accepted · most used C++')
  assert.equal(summaryLine({ count: 1, acceptedShare: 1, topLanguage: null }), '1 submission · 100% accepted')
  assert.equal(summaryLine({ count: 0, acceptedShare: 0, topLanguage: null }), '')
})

test('date quick picks, their chips, and removing chips', async () => {
  const { quickRanges, tokens, withoutToken, fromParams } = await load()
  const r = quickRanges(now)
  assert.deepEqual(r.map((x) => x.label), ['Last 7 days', 'Last 30 days', 'This month', '2026'])
  assert.deepEqual([r[0].from, r[0].to], ['2026-12-12', '2026-12-18'])
  assert.equal(r[2].from, '2026-12-01')
  const f = { ...fromParams(new URLSearchParams('verdict=WA&lang=python')), from: r[1].from, to: r[1].to }
  const t = tokens(f, now)
  assert.deepEqual(t.map((x) => x.label), ['Wrong answer', 'Python', 'Last 30 days'])
  assert.deepEqual(withoutToken(f, 'verdict:WA').verdict, [])
  assert.deepEqual([withoutToken(f, 'date').from, withoutToken(f, 'date').to], ['', ''])
})

test('relative time and sizes', async () => {
  const { relativeTime, timeText, memoryText } = await load()
  const ago = (s) => new Date(now.getTime() - s * 1000).toISOString()
  assert.equal(relativeTime(ago(10), now), 'Now')
  assert.equal(relativeTime(ago(300), now), '5 min ago')
  assert.equal(relativeTime(ago(7200), now), '2 h ago')
  assert.equal(relativeTime(ago(86400 * 1.5), now), 'Yesterday')
  assert.equal(relativeTime(ago(86400 * 3), now), '3 days ago')
  assert.equal(timeText(46), '46 ms')
  assert.equal(timeText(2500), '2.5 s')
  assert.equal(memoryText(3174), '3.1 MB')
  assert.equal(memoryText(0), '—')
})

test('group by problem keeps the newest run first and notes a solve', async () => {
  const { groupByProblem } = await load()
  const s = (id, problemId, verdict) => ({ id, problemId, title: `P${problemId}`, verdict })
  const g = groupByProblem([s(5, 1, 'WA'), s(4, 2, 'AC'), s(3, 1, 'AC'), s(2, 1, 'TLE')])
  assert.deepEqual(g.map((x) => [x.problemId, x.latest.id, x.attempts.length, x.solved]), [[1, 5, 3, true], [2, 4, 1, true]])
})

test('submissions styles live under the switch and use tokens only', () => {
  const css = fs.readFileSync(path.join(dir, 'submissions-ink.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const rule of css.split('}')) {
    const sel = rule.split('{')[0].trim()
    if (!sel || sel.startsWith('@media')) continue
    for (const x of sel.replace(/^@media[^{]*\{/, '').split(',')) assert.match(x.trim(), /^:root\[data-ui='ink'\]/, x)
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|gradient|blur\(|letter-spacing|uppercase|background:/i)
})
