// Admin → Voice recognition under Nexora Ink (docs/redesign/06 §F14): the
// status words, the meter's tightest limit, results, the real order, new
// services, the other-person key rules and the limit fields.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/admin/console/ink/voice.ts'))
const use = (s) => ({ requests: 1, seconds: s })
const base = { id: 'g', kind: 'google', label: 'Google', enabled: true, model: 'x', region: '', url: '', limits: {}, hasKey: true, cooling: null, usage: null }

test('status words: off, no key, resting, limit reached, ready', async () => {
  const { sttStatus } = await load()
  assert.deepEqual(sttStatus({ ...base, enabled: false }), { tone: 'off', label: 'Off' })
  assert.deepEqual(sttStatus({ ...base, hasKey: false }), { tone: 'warn', label: 'No key' })
  assert.equal(sttStatus({ ...base, hasKey: false, extraKeys: [{ id: 'a', owner: 'Ravi', hasKey: true }] }).label, 'Ready')
  assert.equal(sttStatus({ ...base, kind: 'openai_compatible', hasKey: false }).label, 'Ready')
  assert.equal(sttStatus({ ...base, cooling: 'key refused' }).label, 'Resting: key refused')
  const full = { ...base, limits: { perMonthSeconds: 3600 }, usage: { minute: use(0), hour: use(0), day: use(0), month: use(3100), ever: use(3100) } }
  assert.deepEqual(sttStatus(full), { tone: 'warn', label: 'Free limit reached this month' })
})

test('the meter shows the tightest allowance', async () => {
  const { tightest, mins } = await load()
  assert.equal(tightest(base), null)
  const p = { limits: { perDaySeconds: 600, perMonthSeconds: 3600, creditSeconds: 108000 }, usage: { minute: use(0), hour: use(0), day: use(60), month: use(3000), ever: use(3000) } }
  assert.deepEqual(tightest(p), { used: 3000, max: 3600, what: 'this month' })
  assert.equal(mins(90), '1.5')
  assert.equal(mins(108000), '1,800')
})

test('results line: answers, failures, confidence, speed, score only when automatic', async () => {
  const { resultsLine } = await load()
  assert.equal(resultsLine(base, true), '')
  const p = { ...base, stats: { answers: 1, failures: 2, avgMs: 620, confidence: 0.92 }, score: 97 }
  assert.equal(resultsLine(p, false), '1 answer · 2 failures · 92% sure · 0.62 s')
  assert.equal(resultsLine(p, true), '1 answer · 2 failures · 92% sure · 0.62 s · score 97')
})

test('the order: the effective one when automatic, else as saved; moving stays in range', async () => {
  const { inOrder, moved } = await load()
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  assert.deepEqual(inOrder(list, ['c', 'a'], true).map((x) => x.id), ['c', 'a', 'b'])
  assert.deepEqual(inOrder(list, ['c', 'a'], false).map((x) => x.id), ['a', 'b', 'c'])
  assert.deepEqual(moved(list, 1, -1).map((x) => x.id), ['b', 'a', 'c'])
  assert.equal(moved(list, 0, -1), list)
  assert.equal(moved(list, 2, 1), list)
})

test('new services: a free id, one entry per service except Whisper-compatible servers', async () => {
  const { newService, addableKinds } = await load()
  const k = { label: 'Server', why: '', models: [], defaultModel: 'whisper-1', limits: { perMinute: 5 }, needsRegion: false, needsUrl: true, signup: null }
  const p = newService('openai_compatible', k, [{ id: 'openai_compatible' }])
  assert.equal(p.id, 'openai_compatible-2')
  assert.equal(p.model, 'whisper-1')
  assert.deepEqual(p.limits, { perMinute: 5 })
  assert.equal(newService('azure', { ...k, needsRegion: true }, []).region, 'centralindia')
  const kinds = { sarvam: { label: 'Sarvam' }, google: { label: 'Google' }, openai_compatible: { label: 'Server' } }
  assert.deepEqual(addableKinds(kinds, [{ kind: 'sarvam' }, { kind: 'openai_compatible' }]).map((x) => x.id), ['google', 'openai_compatible'])
})

test("another person's key: a name, not taken (any case), a key, and their agreement", async () => {
  const { extraKeyProblem } = await load()
  const keys = [{ owner: 'Ravi' }]
  assert.equal(extraKeyProblem('', 'k', true, keys), 'Write whose account it is.')
  assert.match(extraKeyProblem(' ravi ', 'k', true, keys), /already has a key here/)
  assert.equal(extraKeyProblem('Asha', ' ', true, keys), 'Paste their key.')
  assert.equal(extraKeyProblem('Asha', 'k', false, keys), 'Confirm it is their own account and they agreed.')
  assert.equal(extraKeyProblem('Asha', 'k', true, keys), null)
})

test('limit fields: minutes shown for audio, seconds stored; empty means no limit', async () => {
  const { LIMIT_FIELDS, limitShown, limitsFrom } = await load()
  const audio = LIMIT_FIELDS.find((f) => f.k === 'perMonthSeconds')
  assert.equal(limitShown({ perMonthSeconds: 3600 }, audio), '60')
  assert.equal(limitShown({}, audio), '')
  assert.deepEqual(limitsFrom({ perMinute: '60', perMonthSeconds: '60', perDay: '', creditSeconds: '-1', perHourSeconds: 'abc' }), { perMinute: 60, perMonthSeconds: 3600 })
})

test('the page: Ink under the switch, the consent sentence and the terms note where keys are added', () => {
  const page = fs.readFileSync(src('components/admin/console/ink/VoiceInk.tsx'), 'utf8')
  assert.match(page, /own account, and they agreed to share it/)
  assert.match(page, /Several accounts of the same person break the provider&rsquo;s terms/)
  assert.match(page, /This device&rsquo;s own recognition/)
  assert.ok(!/<select/.test(page), 'no native select')
  const admin = fs.readFileSync(src('pages/AdminPage.tsx'), 'utf8')
  assert.match(admin, /current\?\.id === 'voice' && \(ink \? <VoiceInk \/> : <VoiceSttSection \/>\)/)
  const kit = fs.readFileSync(src('styles/ink-kit.css'), 'utf8')
  assert.match(kit, /\[data-slot='switch-thumb'\]\[data-slot\] \{ translate: none; \}/, 'the switch thumb stays inside its track')
})
