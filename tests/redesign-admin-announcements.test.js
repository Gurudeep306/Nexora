// Admin → Announcements under Nexora Ink (06 §F8): ends, links, the draft's problems, the request, the question and states.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/announcements.ts')
const NOW = Date.parse('2026-12-17T12:00:00Z')

test('ends become hours; links the server takes', async () => {
  const { hoursFor, linkOk } = await load()
  assert.equal(hoursFor('never', ''), null)
  assert.equal(hoursFor('1d', ''), 24)
  assert.equal(hoursFor('1w', ''), 168)
  assert.equal(hoursFor('custom', '3'), 72)
  assert.equal(hoursFor('custom', '0'), 'bad')
  assert.equal(hoursFor('custom', '2.5'), 'bad')
  assert.equal(hoursFor('custom', '400'), 'bad')
  for (const ok of ['', '/contests', 'https://gate2027.iitm.ac.in', 'http://x.example']) assert.equal(linkOk(ok), true, ok)
  for (const bad of ['//evil.example', 'javascript:alert(1)', 'contests']) assert.equal(linkOk(bad), false, bad)
})

test('the draft: problems by field, then the request', async () => {
  const { problems, toRequest, BLANK } = await load()
  assert.deepEqual(Object.keys(problems(BLANK)), ['body'])
  assert.match(problems({ ...BLANK, body: 'x'.repeat(201) }).body, /200 characters/)
  assert.deepEqual(problems({ ...BLANK, body: 'Mocks are live', link: 'mocks' }), { link: 'Use a path like /contests or an address starting with https://.' })
  assert.deepEqual(problems({ ...BLANK, body: 'Hi there', ends: 'custom', customDays: 'x' }), { customDays: 'Between 1 and 365 whole days.' })
  assert.deepEqual(problems({ ...BLANK, body: 'Hi there' }), {})
  assert.deepEqual(toRequest({ ...BLANK, body: ' Mocks are live ', link: ' /gate/tests ', tone: 'success', ends: '1w', pinned: true }), {
    kind: 'banner', title: '', body: 'Mocks are live', link: '/gate/tests', tone: 'success', hours: 168, pinned: true,
  })
  // A broadcast is never pinned.
  assert.equal(toRequest({ ...BLANK, kind: 'broadcast', body: 'Hi', pinned: true }).pinned, false)
})

test('the question before sending, and each state', async () => {
  const { sendQuestion, stateOf } = await load()
  assert.equal(sendQuestion(4210), "Send to 4,210 members? This can't be unsent.")
  assert.equal(sendQuestion(1), "Send to 1 member? This can't be unsent.")
  assert.equal(sendQuestion(null), "Send to every member? This can't be unsent.")
  assert.deepEqual(stateOf({ kind: 'broadcast', active: 1, expires_at: null }, NOW), { live: false, text: 'Sent' })
  assert.deepEqual(stateOf({ kind: 'banner', active: 0, expires_at: null }, NOW), { live: false, text: 'Turned off' })
  assert.deepEqual(stateOf({ kind: 'banner', active: 1, expires_at: NOW - 1 }, NOW), { live: false, text: 'Ended' })
  assert.deepEqual(stateOf({ kind: 'banner', active: 1, expires_at: null }, NOW), { live: true, text: 'Live' })
  assert.equal(stateOf({ kind: 'banner', active: 1, expires_at: NOW + 5 * 3600e3 }, NOW).text, 'Live · ends in 5 h')
  assert.equal(stateOf({ kind: 'banner', active: 1, expires_at: NOW + 3 * 86400e3 }, NOW).text, 'Live · ends in 3 d')
})
