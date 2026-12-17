// The exam console's change log and its state on the server (04 §3.5.9, §3.6).
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/gate/cbt/cbtCore.ts')

test('a change is logged only when the answer changed, and the log is capped', async () => {
  const { logChange, MAX_LOG } = await load()
  let log = logChange([], 'q1', undefined, 'B', 12.4)
  assert.deepEqual(log, [{ q: 'q1', from: null, to: 'B', t: 12 }])
  assert.equal(logChange(log, 'q1', 'B', 'B', 20), log, 'same answer: nothing new')
  assert.equal(logChange(log, 'q2', ['A', 'C'], ['A', 'C'], 20), log, 'same MSQ answer: nothing new')
  log = logChange(log, 'q1', 'B', undefined, 30)
  assert.deepEqual(log[1], { q: 'q1', from: 'B', to: null, t: 30 }, 'a cleared answer')
  let big = []
  for (let i = 0; i < MAX_LOG + 10; i++) big = logChange(big, `q${i}`, null, 'A', i)
  assert.equal(big.length, MAX_LOG)
  assert.equal(big[0].q, 'q10', 'the oldest go first')
})

test('the state goes to the server and comes back as a resume point', async () => {
  const { toServerState, fromServerState } = await load()
  const saved = { responses: { q1: 'B', q2: ['A', 'C'] }, statusMap: { q1: 'answered', q2: 'answered-marked' }, timeSpent: { q1: 40, q2: 75 }, currentIndex: 1, log: [{ q: 'q1', from: null, to: 'B', t: 40 }] }
  const server = toServerState(saved)
  assert.deepEqual(server, { responses: saved.responses, statuses: saved.statusMap, timeSpent: saved.timeSpent, current: 1, log: saved.log })
  const back = fromServerState(JSON.parse(JSON.stringify(server)), 3599.6)
  assert.deepEqual(back, { v: 1, ...saved, timeRemaining: 3599 })
  assert.equal(fromServerState(server, 0), null, 'time is up: nothing to resume')
  assert.equal(fromServerState(null, 100), null)
  assert.deepEqual(fromServerState({}, 100).log, [], 'an empty state resumes empty')
})

test('answers the console cannot show are dropped on resume; a number becomes text', async () => {
  const { fromServerState } = await load()
  const back = fromServerState({ responses: { a: 'B', b: 42.5, c: null, d: ['A'], e: { x: 1 } } }, 60)
  assert.deepEqual(back.responses, { a: 'B', b: '42.5', d: ['A'] })
})
