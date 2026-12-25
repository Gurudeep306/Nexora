// Every run of two TCP hosts (client/src/motion/network/rules/connection.ts) obeys the state table and keeps its numbers straight,
// whatever is lost and however it ends.
import test from 'node:test'
import assert from 'node:assert/strict'
import { talk } from '../client/src/motion/network/rules/connection.ts'
import { STATES } from '../client/src/motion/network/rules/tcp.ts'

const open = [{ at: 0, who: 'server', do: 'listen' }, { at: 0, who: 'client', do: 'connect' }]
const ends = {
  none: {},
  data: { deeds: [{ at: 200, who: 'client', do: 'send', bytes: 300 }] },
  client: { deeds: [{ at: 700, who: 'client', do: 'close' }, { at: 900, who: 'server', do: 'close' }] },
  server: { deeds: [{ at: 700, who: 'server', do: 'close' }, { at: 900, who: 'client', do: 'close' }] },
  merged: { deeds: [{ at: 700, who: 'client', do: 'close' }], together: 'server' },
  both: { deeds: [{ at: 700, who: 'client', do: 'close' }, { at: 700, who: 'server', do: 'close' }] },
}
const run = (name, lose = []) => talk({ ...ends[name], deeds: [...open, ...(ends[name].deeds ?? [])], lose })
const last = (r, who) => r.moments.filter((m) => m.who === who).at(-1).state

test('every change of state is in the table, and each side begins where it stopped', () => {
  for (const name of Object.keys(ends))
    for (let lost = 0; lost <= 9; lost++) {
      const r = run(name, lost ? [lost] : [])
      const at = { client: 'CLOSED', server: 'CLOSED' }
      for (const m of r.moments) {
        assert.equal(m.before, at[m.who], `${name}, segment ${lost} lost, at ${m.at}`)
        const to = (a, b) => Object.values(STATES[a]).some((x) => x[1] === b)
        // A program that closes at the very moment the FIN comes passes CLOSE-WAIT without a stop.
        if (m.state !== m.before) assert.ok(to(m.before, m.state) || (name === 'merged' && m.before === 'ESTABLISHED' && to('CLOSE-WAIT', m.state)), `${name}, ${lost} lost: ${m.before} to ${m.state}`)
        at[m.who] = m.state
      }
    }
})

test('one lost segment never changes how it ends', () => {
  for (const name of Object.keys(ends))
    for (let lost = 0; lost <= 9; lost++) {
      const r = run(name, lost ? [lost] : [])
      const end = name === 'none' || name === 'data' ? 'ESTABLISHED' : 'CLOSED'
      if (name === 'none' && lost === 3) continue // the server's timer repairs it, checked below
      assert.deepEqual([last(r, 'client'), last(r, 'server')], [end, end], `${name}, segment ${lost} lost`)
    }
  assert.equal(last(run('none', [3]), 'server'), 'ESTABLISHED')
})

test('an ACK names the next number: data, SYN and FIN are counted once each', () => {
  for (const name of Object.keys(ends))
    for (let lost = 0; lost <= 9; lost++) {
      const r = run(name, lost ? [lost] : [])
      for (const s of r.segments) {
        if (s.ack === undefined) continue
        const you = s.from === 'client' ? 'server' : 'client'
        const heard = r.segments.filter((o) => o.from === you && o.arrives !== undefined && o.arrives <= s.leaves)
        const next = Math.max(...heard.map((o) => o.seq + o.bytes + (o.flags.includes('SYN') || o.flags.includes('FIN') ? 1 : 0)))
        assert.equal(s.ack, next, `${name}, ${lost} lost, segment ${s.id}`)
      }
    }
})

test('three segments open, three or four close, and only the first to close waits', () => {
  assert.equal(run('none').segments.length, 3)
  const closing = (n) => run(n).segments.filter((s) => s.leaves >= 700)
  assert.deepEqual([closing('client').length, closing('merged').length, closing('both').length], [4, 3, 4])
  const waits = (n) => [...new Set(run(n).moments.filter((m) => m.state === 'TIME-WAIT').map((m) => m.who))].sort()
  assert.deepEqual([waits('client'), waits('server'), waits('merged'), waits('both')], [['client'], ['server'], ['client'], ['client', 'server']])
})

test('an old SYN and a crash both end in RST', () => {
  const old = talk({ deeds: [open[0], { at: 0, who: 'client', do: 'old', seq: 700 }] })
  assert.deepEqual(old.segments.map((s) => s.flags.join('+')), ['SYN', 'SYN+ACK', 'RST'])
  assert.equal(old.segments[2].seq, 701)
  assert.equal(last(old, 'server'), 'LISTEN')
  const crash = talk({ deeds: [...open, { at: 200, who: 'server', do: 'crash' }, { at: 300, who: 'client', do: 'send', bytes: 10 }] })
  assert.deepEqual(crash.segments.at(-1).flags, ['RST'])
  assert.equal(last(crash, 'client'), 'CLOSED')
})
