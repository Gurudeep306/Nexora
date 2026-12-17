// Admin → Code runners under Nexora Ink (06 §F12): the page's words and numbers.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/runners.ts')
const T = (o) => ({ ok: true, at: 1, ms: 120, error: null, languages: ['c', 'cpp'], runtimes: 34, ...o })

test('our runner: off, untested, failing, resting, working with its speed', async () => {
  const { runnerStatus, languageCount } = await load()
  const base = { enabled: true, test: T(), resting: false, restingFor: 0 }
  assert.deepEqual(runnerStatus({ ...base, enabled: false }), { tone: 'off', text: 'Off' })
  assert.deepEqual(runnerStatus({ ...base, test: null }), { tone: 'warn', text: 'Not tested' })
  assert.deepEqual(runnerStatus({ ...base, test: T({ ok: false, error: 'key refused' }) }), { tone: 'err', text: 'Error: key refused' })
  assert.deepEqual(runnerStatus({ ...base, resting: true, restingFor: 4200 }), { tone: 'warn', text: 'Resting 5 s after failures' })
  assert.deepEqual(runnerStatus(base), { tone: 'ok', text: 'Working · 120 ms' })
  assert.equal(runnerStatus({ ...base, test: T({ ms: 1840 }) }).text, 'Working · 1.8 s')
  assert.equal(languageCount({ test: T() }), '34 languages')
  assert.equal(languageCount({ test: T({ runtimes: 0, languages: ['c'] }) }), '1 language')
  assert.equal(languageCount({ test: null }), '')
})

test('public runner status', async () => {
  const { serviceStatus } = await load()
  assert.equal(serviceStatus({ on: false, restingFor: 0, catalog: null }).text, 'Off')
  assert.equal(serviceStatus({ on: true, restingFor: 0, catalog: { ok: false, at: 1, error: 'x', count: 0 } }).text, 'Working · list not read')
  assert.deepEqual(serviceStatus({ on: true, restingFor: 0, catalog: null }), { tone: 'ok', text: 'Working' })
})

test('the 24-hour tracker in words, and each bar', async () => {
  const { trackerSummary, hourCell } = await load()
  const hours = [{ hour: 0, ok: null, ms: null }, ...Array.from({ length: 22 }, (_, i) => ({ hour: i + 1, ok: true, ms: 200 })), { hour: 23, ok: false, ms: null }]
  assert.equal(trackerSummary(hours), '22 of 23 hours working')
  assert.equal(trackerSummary([{ hour: 0, ok: null, ms: null }]), 'No checks yet')
  const f = (t) => `h${t}`
  assert.deepEqual(hourCell({ hour: 3, ok: null, ms: null }, f), { tone: 'off', label: 'h3: not checked' })
  assert.deepEqual(hourCell({ hour: 3, ok: false, ms: null }, f), { tone: 'err', label: 'h3: not working' })
  assert.deepEqual(hourCell({ hour: 3, ok: true, ms: 6200 }, f), { tone: 'warn', label: 'h3: working, 6.2 s (slow)' })
  assert.deepEqual(hourCell({ hour: 3, ok: true, ms: 300 }, f), { tone: 'ok', label: 'h3: working, 300 ms' })
})

test('sync summary, language names and order, search, the add form', async () => {
  const { syncSummary, langLabel, chainText, matchLanguages, canAdd } = await load()
  assert.equal(syncSummary([]), 'Everything was already up to date.')
  const r = (ok, held) => ({ engine: 'w', lang: 'c', from: '1', to: '2', ok, held, detail: '' })
  assert.equal(syncSummary([r(true), r(false, true), r(false)]), '1 updated, 1 waiting for a check by hand, 1 failed the test.')
  assert.equal(langLabel('cpp'), 'C++')
  assert.equal(langLabel('brainfuck'), 'Brainfuck')
  const names = new Map([['wandbox', 'Wandbox']])
  assert.equal(chainText(['own', 'wandbox'], names), 'Our runner, then Wandbox')
  assert.equal(chainText([], names), 'No runner is on for it')
  assert.deepEqual(matchLanguages([{ lang: 'cpp' }, { lang: 'python' }], 'c+').map((l) => l.lang), ['cpp'])
  assert.equal(canAdd({ kind: 'piston', url: 'https://a.sslip.io', token: '' }), false)
  assert.equal(canAdd({ kind: 'piston', url: 'https://a.sslip.io', token: 't' }), true)
  assert.equal(canAdd({ kind: 'judge0', url: 'https://judge0.example', token: '' }), true)
  assert.equal(canAdd({ kind: 'judge0', url: 'http://judge0.example', token: '' }), false)
})
