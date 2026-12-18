// Admin → AI models under Nexora Ink (docs/redesign/06 §F13): status words,
// the grouped model choices and how a pick is written.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const a = await import(path.join(root, 'client/src/components/admin/console/ink/ai.ts'))
const prov = (over) => ({ id: 'p1', kind: 'groq', name: 'Groq', baseUrl: 'https://x/v1', last4: 'a1b2', hasKey: true, enabled: true, models: ['m1', 'm2'], test: null, ...over })

test('a provider status reads as words', () => {
  assert.deepEqual(a.providerStatus(prov({ enabled: false })), { tone: 'off', label: 'Off' })
  assert.deepEqual(a.providerStatus(prov()), { tone: 'off', label: 'Not tested' })
  assert.deepEqual(a.providerStatus(prov({ test: { ok: true, at: 1, ms: 339.6, error: null } })), { tone: 'ok', label: 'Answering · 340 ms' })
  assert.equal(a.providerStatus(prov({ test: { ok: false, at: 1, ms: 0, error: 'HTTP 401: invalid api key' } })).label, 'Key refused')
  assert.equal(a.providerStatus(prov({ test: { ok: false, at: 1, ms: 0, error: 'HTTP 429 Too Many Requests' } })).label, 'Rate-limited')
  assert.equal(a.providerStatus(prov({ test: { ok: false, at: 1, ms: 0, error: 'fetch failed' } })).label, "Couldn't reach it")
  assert.equal(a.providerStatus(prov({ test: { ok: false, at: 1, ms: 0, error: 'odd' } })).label, 'Not answering: odd')
})

test('picks round-trip, even with "::" in a model id', () => {
  const p = { provider: 'p1', model: 'org/model::v2' }
  assert.equal(a.pickKey(p), 'p1::org/model::v2')
  assert.deepEqual(a.parsePick(a.pickKey(p)), p)
  assert.equal(a.parsePick(''), null)
  assert.equal(a.pickKey(null), '')
})

test('only enabled providers with models are offered, grouped', () => {
  const g = a.modelGroups([prov(), prov({ id: 'p2', name: 'Off one', enabled: false }), prov({ id: 'p3', name: 'Empty', models: [] })])
  assert.deepEqual(g.map((x) => x.name), ['Groq'])
  assert.deepEqual(g[0].items, [{ value: 'p1::m1', label: 'm1' }, { value: 'p1::m2', label: 'm2' }])
  assert.equal(a.pickLabel({ provider: 'p1', model: 'm1' }, [prov()]), 'm1 · Groq')
  assert.equal(a.formatTokens(200000), '200,000')
})

test('the Ink page is chosen and keys are never shown', () => {
  assert.match(fs.readFileSync(path.join(root, 'client/src/pages/AdminPage.tsx'), 'utf8'), /current\?\.id === 'ai' && <AiInk \/>/)
  const src = fs.readFileSync(path.join(root, 'client/src/components/admin/console/ink/AiInk.tsx'), 'utf8')
  assert.match(src, /type="password"/)
  assert.doesNotMatch(src, /window\.(prompt|confirm)\(/)
  assert.doesNotMatch(src, /from 'lucide-react'/)
})
