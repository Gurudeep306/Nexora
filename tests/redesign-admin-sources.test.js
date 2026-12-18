// Admin → Problem sources under Nexora Ink (06 §F6): the page's words and the Sync all queue.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/sources.ts')
const NOW = Date.parse('2026-12-17T12:00:00Z')

test('status: syncing with its phase, failing, synced when, never synced', async () => {
  const { sourceStatus } = await load()
  assert.deepEqual(sourceStatus({ running: { startedAt: 1, phase: 'saving 1,240 problems' }, lastError: 'x', lastSync: null }, NOW), { tone: 'warn', text: 'Syncing · saving 1,240 problems' })
  assert.deepEqual(sourceStatus({ running: null, lastError: 'timeout', lastSync: '2026-12-17T10:00:00Z' }, NOW), { tone: 'err', text: 'Failing' })
  assert.deepEqual(sourceStatus({ running: null, lastError: null, lastSync: '2026-12-17T10:00:00Z' }, NOW), { tone: 'ok', text: 'Synced 2 h ago' })
  assert.deepEqual(sourceStatus({ running: null, lastError: null, lastSync: null }, NOW), { tone: 'off', text: 'Never synced' })
})

test('times in words', async () => {
  const { agoText } = await load()
  assert.equal(agoText(NOW - 20e3, NOW), 'just now')
  assert.equal(agoText(NOW - 5 * 60e3, NOW), '5 min ago')
  assert.equal(agoText(NOW - 86400e3, NOW), '1 day ago')
  assert.equal(agoText(NOW - 3 * 86400e3, NOW), '3 days ago')
  assert.equal(agoText(null, NOW), '')
})

test('the strip counts only sources that are on', async () => {
  const { stripText, lastSyncText } = await load()
  const list = [
    { enabled: true, problems: 9800, statements: 1200 },
    { enabled: false, problems: 500, statements: 50 },
    { enabled: true, problems: 2600, statements: 1900 },
  ]
  assert.equal(stripText(list), '2 of 3 on · 12,400 problems shown · 3,100 statements saved')
  assert.equal(stripText([]), '0 of 0 on · 0 problems shown · 0 statements saved')
  assert.equal(lastSyncText({ lastSync: 'x', lastAdded: 12, lastUpdated: 3400, running: null }), '12 new, 3,400 updated')
  assert.equal(lastSyncText({ lastSync: null, lastAdded: 12, lastUpdated: 0, running: null }), '')
})

test('a live test in words', async () => {
  const { testLines } = await load()
  const ok = testLines({
    at: 'x',
    ok: true,
    list: { ok: true, count: 9800, rated: 9000, tagged: 9700, ms: 2400 },
    statement: { ok: true, problem: { problem_id: '1A', title: 'Theatre Square' }, timeLimit: '1 second', memLimit: '256 megabytes', sampleCount: 1, ms: 300 },
  })
  assert.equal(ok.list, '9,800 problems, 9,000 rated, 9,700 tagged, 2.4 s')
  assert.equal(ok.statement, '1 second · 256 megabytes · 1 sample')
  const bad = testLines({ at: 'x', ok: false, list: { ok: false, ms: 0, error: 'timeout' }, statement: { ok: false, problem: { problem_id: '1A', title: '' }, ms: 0 } })
  assert.equal(bad.list, "Couldn't read the list: timeout")
  assert.equal(bad.statement, "Couldn't read the statement: it came back empty")
})

test('Sync all starts one source at a time, only sources that are on', async () => {
  const { nextToSync, tabOf, dirty } = await load()
  const list = [
    { id: 'cf', running: null, enabled: true },
    { id: 'cc', running: null, enabled: false },
    { id: 'ac', running: null, enabled: true },
  ]
  assert.equal(nextToSync(['cc', 'ac', 'cf'], list), 'ac')
  assert.equal(nextToSync(['cf'], [{ ...list[0], running: { startedAt: 1, phase: 'x' } }, list[2]]), null)
  assert.equal(nextToSync([], list), null)
  assert.equal(tabOf('topics'), 'topics')
  assert.equal(tabOf('nope'), 'sources')
  assert.equal(dirty({ label: 'Codeforces', note: '' }, ' Codeforces ', ''), false)
  assert.equal(dirty({ label: 'Codeforces', note: '' }, 'CF', ''), true)
})
