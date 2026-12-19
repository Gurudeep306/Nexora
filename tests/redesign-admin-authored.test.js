// Admin → Authored problems under Nexora Ink (06 §F7): status, languages passing, tests, order and counts.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/authored.ts')

test('status: Checking beats everything, then Live or Draft', async () => {
  const { statusOf } = await load()
  assert.deepEqual(statusOf({ status: 'draft', checking: true }), { tone: 'warn', text: 'Checking' })
  assert.deepEqual(statusOf({ status: 'published', checking: false }), { tone: 'ok', text: 'Live' })
  assert.deepEqual(statusOf({ status: 'draft' }), { tone: 'off', text: 'Draft' })
})

test('languages passing, in words', async () => {
  const { passText } = await load()
  assert.deepEqual(passText({ passing: 5, languages: 5, checkCurrent: true }), { tone: 'ok', text: '5 of 5 languages pass' })
  assert.deepEqual(passText({ passing: 3, languages: 5, checkCurrent: true }), { tone: 'err', text: '3 of 5 languages pass' })
  assert.deepEqual(passText({ passing: 5, languages: 5, checkCurrent: false }), { tone: 'warn', text: 'Changed since the last check' })
  assert.deepEqual(passText({ passing: null, languages: 5, checkCurrent: false }), { tone: 'off', text: 'Not checked yet' })
  assert.deepEqual(passText({ passing: 2, languages: 5, checkCurrent: true, checking: true }), { tone: 'warn', text: 'Checking…' })
  // An older server without the new fields still reads.
  assert.equal(passText({}).text, 'Not checked yet')
})

test('tests, order and counts', async () => {
  const { testsText, ordered, countsText } = await load()
  assert.deepEqual([testsText(0), testsText(1), testsText(24)], ['No tests', '1 test', '24 tests'])
  const list = [
    { id: 1, status: 'draft', updatedAt: '2026-12-10T00:00:00Z' },
    { id: 2, status: 'published', updatedAt: '2026-12-01T00:00:00Z' },
    { id: 3, status: 'draft', updatedAt: '2026-12-15T00:00:00Z' },
    { id: 4, status: 'published', updatedAt: '2026-12-12T00:00:00Z' },
  ]
  assert.deepEqual(ordered(list).map((p) => p.id), [4, 2, 3, 1])
  assert.equal(countsText(list), '2 live · 2 drafts')
  assert.equal(countsText([{ status: 'draft' }]), '0 live · 1 draft')
})
