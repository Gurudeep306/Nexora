// Admin → Moderation under Nexora Ink (docs/redesign/06 §F5): the filters in
// the address, chips, the author's record as plain lines and what shows next.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const m = await import(path.join(root, 'client/src/components/admin/console/ink/moderation.ts'))

test('filters come from the address; Open is the default and stays out of it', () => {
  assert.deepEqual(m.modFiltersFrom(new URLSearchParams('')), { status: 'open', type: '', reason: '', r: null })
  const f = m.modFiltersFrom(new URLSearchParams('status=resolved&type=chat_message&reason=spam&r=12'))
  assert.deepEqual(f, { status: 'resolved', type: 'chat_message', reason: 'spam', r: 12 })
  assert.equal(m.modParams(f).toString(), 'status=resolved&type=chat_message&reason=spam&r=12')
  assert.equal(m.modParams({ ...f, status: 'open', r: null }).toString(), 'type=chat_message&reason=spam')
  assert.deepEqual(m.modFiltersFrom(new URLSearchParams('status=evil&type=Bad!&reason=1%3D1&r=-3')), { status: 'open', type: '', reason: '', r: null })
})

test('chips and row words', () => {
  const f = m.modFiltersFrom(new URLSearchParams('type=chat_message&reason=hate_speech'))
  assert.deepEqual(m.modChips(f, () => 'Message').map((c) => c.label), ['Kind is Message', 'Reason is Hate speech'])
  assert.equal(m.reportedBy(1), 'Reported once')
  assert.equal(m.reportedBy(3), 'Reported by 3')
})

test("the author's record reads as plain lines", () => {
  assert.deepEqual(m.insightLines(null, 1), ['This was reported once'])
  const lines = m.insightLines({ username: 'dev', joined_at: '2026-03-14 09:00:00', prior_reports: 2, prior_removals: 1, warnings: 1, ban: { kind: 'suspend', until: Date.parse('2026-12-24T00:00:00Z') } }, 3)
  assert.deepEqual(lines, [
    'This was reported 3 times',
    '@dev joined 14 Mar 2026',
    '2 earlier reports about other content',
    '1 post or message removed before',
    'Warned once',
    'Suspended until 24 Dec 2026',
  ])
  assert.ok(m.insightLines({ username: 'a', joined_at: null, prior_reports: 0, prior_removals: 0, warnings: 0, ban: { kind: 'ban', until: null } }, 1).includes('Banned now'))
})

test('after a report leaves, the one below shows, else the one above', () => {
  assert.equal(m.nextAfter([5, 4, 3], 4), 3)
  assert.equal(m.nextAfter([5, 4, 3], 3), 4)
  assert.equal(m.nextAfter([5], 5), null)
})

test('the Ink page is chosen and acts through the existing endpoints with Undo', () => {
  const page = fs.readFileSync(path.join(root, 'client/src/pages/AdminPage.tsx'), 'utf8')
  assert.match(page, /current\?\.id === 'moderation' && <ModerationInk/)
  const src = fs.readFileSync(path.join(root, 'client/src/components/admin/console/ink/ModerationInk.tsx'), 'utf8')
  assert.match(src, /toastUndo\(/)
  assert.match(src, /\/resolve`, \{ action: what \}/)
  assert.match(src, /Keep content \(dismiss report\)/)
  assert.doesNotMatch(src, /from 'lucide-react'/)
})
