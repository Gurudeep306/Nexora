// Admin → Audit log under Nexora Ink (06 §F16): filters in the address, sentences, and the diff with secrets sealed.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/audit.ts')
const NOW = Date.parse('2026-12-17T12:00:00Z')

test('filters: from the address, back to it, and to the server', async () => {
  const { filtersFrom, toParams, toQuery } = await load()
  const f = filtersFrom(new URLSearchParams('q= ravi &actor=owner&action=user&range=7d&junk=1'))
  assert.deepEqual(f, { q: 'ravi', actor: 'owner', action: 'user', range: '7d' })
  assert.deepEqual(toParams(f), { q: 'ravi', actor: 'owner', action: 'user', range: '7d' })
  assert.deepEqual(toQuery(f, NOW), { target: 'ravi', actor: 'owner', action: 'user', from: '2026-12-11' })
  assert.deepEqual(toQuery({ ...f, range: 'today' }, NOW).from, '2026-12-17')
  assert.deepEqual(filtersFrom(new URLSearchParams('range=year')).range, '')
  assert.deepEqual(toParams(filtersFrom(new URLSearchParams(''))), {})
})

test('chips and sentences', async () => {
  const { chipsOf, sentence, relative } = await load()
  assert.deepEqual(chipsOf({ q: 'x', actor: 'owner', action: 'user', range: '30d' }).map((c) => c.text), ['Actor is @owner', 'Action is Members', 'Date is last 30 days'])
  assert.deepEqual(chipsOf({ q: '', actor: '', action: 'site.maintenance', range: '' }).map((c) => c.text), ['Action is Maintenance'])
  assert.equal(sentence({ action: 'user.role', target_type: 'user', target: 'ravi' }), 'Changed a role · @ravi')
  assert.equal(sentence({ action: 'site.maintenance', target_type: 'site', target: null }), 'Maintenance')
  assert.equal(sentence({ action: 'brand.new_thing', target_type: null, target: 'x' }), 'Brand · new thing · x')
  assert.equal(relative(NOW - 30e3, NOW), 'just now')
  assert.equal(relative(NOW - 3 * 3600e3, NOW), '3 h ago')
  assert.equal(relative(NOW - 2 * 86400e3, NOW), '2 days ago')
})

test('the diff: every key, changed ones marked, objects as JSON, secrets sealed', async () => {
  const { diffRows, sealed, isLong } = await load()
  const rows = diffRows(
    { role: 'member', apiKey: 'sk-live-123', last4: 'a1b2', flags: { a: 1 } },
    { role: 'admin', apiKey: 'sk-live-456', last4: '9f3c', flags: { a: 1 }, note: null },
  )
  assert.deepEqual(rows, [
    { key: 'role', before: 'member', after: 'admin', changed: true },
    { key: 'apiKey', before: 'sealed', after: 'sealed', changed: false },
    { key: 'last4', before: 'a1b2', after: '9f3c', changed: true },
    { key: 'flags', before: '{"a":1}', after: '{"a":1}', changed: false },
    { key: 'note', before: '—', after: 'none', changed: true },
  ])
  assert.deepEqual(diffRows(true, false), [{ key: 'value', before: 'true', after: 'false', changed: true }])
  assert.deepEqual(diffRows(null, null), [])
  assert.equal(sealed('password', ''), '')
  assert.equal(sealed('token', 'x'), 'sealed')
  assert.equal(isLong('x'.repeat(161)), true)
})
