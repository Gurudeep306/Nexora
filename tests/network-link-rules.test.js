// Computer Networks, one link: the engines behind the figures against brute force, the formulas and the Python twin.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import * as C from '../client/src/motion/network/rules/errors.ts'
import * as A from '../client/src/motion/network/rules/window.ts'

let seed = 7
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n
const bits = (n) => Array.from({ length: n }, () => rnd(2)).join('')
const twin = (code) => JSON.parse(execFileSync('python3', ['-B', '-c', `import json,sys\nsys.path.insert(0,'content/gate-notes/_checks/cn')\nfrom _lib_link import *\nd=json.load(sys.stdin)\nprint(json.dumps(${code.py}))`], { cwd: new URL('..', import.meta.url).pathname, input: JSON.stringify(code.data) }).toString())

test('bit stuffing: no flag inside, and the receiver gets the data back', () => {
  for (const flag of ['01111110', '0111', '01110', '011111']) {
    for (let i = 0; i < 300; i++) {
      const data = Array.from({ length: 1 + rnd(30) }, () => (rnd(4) ? '1' : '0')).join('')
      const sent = C.lastOut(C.stuff(data, flag))
      assert.ok(!sent.includes(flag), `${data} ${flag}`)
      assert.equal(C.lastOut(C.unstuff(sent, flag)), data)
      assert.ok(sent.length - data.length <= Math.floor(data.length / C.runLimit(flag)))
    }
  }
  assert.throws(() => C.unstuff('0111111'), /ones in a row/)
})

test('the codes agree with the Python twin', () => {
  const data = Array.from({ length: 200 }, () => ({ m: bits(1 + rnd(16)), g: '1' + bits(1 + rnd(6)), w: Array.from({ length: 1 + rnd(6) }, () => rnd(65536)) }))
  const got = twin({ data, py: '[[crc(x["m"],x["g"]), stuff(x["m"]), hamming_encode(x["m"]), checksum(x["w"])] for x in d]' })
  data.forEach((x, i) => assert.deepEqual([C.crc(x.m, x.g).rest, C.lastOut(C.stuff(x.m)), C.hammingEncode(x.m).word, C.checksum(x.w).check], got[i], JSON.stringify(x)))
})

test('CRC: only the error pattern decides, and short bursts never pass', () => {
  for (let i = 0; i < 200; i++) {
    const g = '1' + bits(1 + rnd(5)) + '1'
    const { frame } = C.crc(bits(8), g)
    assert.ok(C.crcPasses(frame, g))
    const e = bits(frame.length)
    assert.equal(C.crcPasses(C.flip(frame, [...e].flatMap((b, k) => (b === '1' ? [k] : []))), g), C.crcPasses(e, g))
    const r = g.length - 1
    const len = 1 + rnd(r)
    const burst = len === 1 ? '1' : '1' + (len > 2 ? bits(len - 2) : '') + '1'
    const at = rnd(frame.length - len + 1)
    assert.ok(!C.crcPasses(burst.padStart(at + len, '0').padEnd(frame.length, '0'), g))
  }
  // Bursts of r + 1 pass once in 2^(r-1); longer ones once in 2^r.
  const [g, r] = ['1011', 3]
  const missed = (len) => Array.from({ length: 2 ** (len - 2) }, (_, k) => '1' + k.toString(2).padStart(len - 2, '0') + '1').filter((e) => C.crcPasses(e, g)).length / 2 ** (len - 2)
  assert.equal(missed(r + 1), 1 / 2 ** (r - 1))
  for (const len of [r + 2, r + 3, r + 6]) assert.equal(missed(len), 1 / 2 ** r)
})

test('Hamming: every single error is found, and two errors name another place', () => {
  for (let m = 1; m <= 12; m++) {
    const { word } = C.hammingEncode(bits(m))
    assert.equal(word.length, m + C.checkBits(m))
    assert.equal(C.hammingCheck(word).place, 0)
    for (let p = 1; p <= word.length; p++) {
      assert.deepEqual([C.hammingCheck(C.flip(word, [p - 1])).place, C.hammingCheck(C.flip(word, [p - 1])).repaired], [p, word])
      for (let q = 1; q < p; q++) assert.ok(![0, p, q].includes(C.hammingCheck(C.flip(word, [p - 1, q - 1])).place))
    }
  }
})

test('two-way parity catches every 1, 2 and 3 errors, and misses only rectangles of 4', () => {
  const block = C.twoWay(['0101', '1100', '0111'])
  const cells = block.flatMap((r, i) => [...r].map((_, j) => [i, j]))
  const quiet = (some) => { const b = C.badLines(block.map((r, i) => C.flip(r, some.filter((c) => c[0] === i).map((c) => c[1])))); return !b.rows.length && !b.cols.length }
  const pick = (n, from = 0) => (n ? cells.slice(from).flatMap((c, k) => pick(n - 1, from + k + 1).map((r) => [c, ...r])) : [[]])
  for (const n of [1, 2, 3]) assert.ok(pick(n).every((s) => !quiet(s)))
  const missed = pick(4).filter(quiet)
  assert.ok(missed.length && missed.every((s) => new Set(s.map((c) => c[0])).size === 2 && new Set(s.map((c) => c[1])).size === 2))
})

test('waveforms: a move in the middle of every Manchester bit; GATE 2007 IT', () => {
  const start = (w) => w.map((c, i) => (i ? w[i - 1][1] !== c[0] : false))
  for (const code of ['manchester', 'thomas', 'differential']) assert.ok(C.waveform(bits(40), code).every(([a, b]) => a === -b))
  const b = '10000101111'
  assert.deepEqual(C.waveform(b, 'thomas').map((c) => (c[0] === 1 ? 'fall' : 'rise')).flatMap((x, i) => (x === 'fall' ? [i + 1] : [])), [1, 6, 8, 9, 10, 11])
  assert.deepEqual(start(C.waveform(b, 'differential')).flatMap((x, i) => (x ? [i + 1] : [])), [2, 3, 4, 5, 7])
})

test('without losses the measured efficiency is min(1, W / (1 + 2a)), for every protocol', () => {
  for (const protocol of ['gbn', 'sr'])
    for (let window = 1; window <= 9; window++)
      for (const [tt, tp, ack, work] of [[1, 0, 0, 0], [1, 1, 0, 0], [2, 3, 0, 0], [1, 3.5, 0.5, 0], [4, 3, 1, 0.25], [2, 9, 0, 0]]) {
        const s = { protocol, window, numbers: 64, tt, tp, ack, work }
        assert.ok(Math.abs(A.measured(s) - A.efficiency(window, A.cycle(s))) < 1e-6, JSON.stringify(s))
      }
})

test('with W_S + W_R numbers any losses are survived; with one fewer the worst case goes wrong', () => {
  for (const protocol of ['gbn', 'sr'])
    for (let window = 1; window <= 5; window++) {
      const numbers = window + (protocol === 'sr' ? window : 1)
      const s = { protocol, window, tt: 1, tp: 2, frames: 3 * window + 4 }
      for (let i = 0; i < 150; i++) {
        const some = () => Array.from({ length: 40 }, (_, k) => k + 1).filter(() => rnd(3) === 0)
        const r = A.run({ ...s, numbers, loseFrames: some(), loseAnswers: some() })
        assert.ok(r.right, `${protocol} ${window}: ${r.delivered}`)
        assert.ok(!r.notes.some((n) => n.what === 'wrong'))
      }
      // The first window arrives and all of its answers are lost.
      const all = Array.from({ length: window }, (_, k) => k + 1)
      assert.ok(A.run({ ...s, numbers, loseAnswers: all }).right)
      assert.ok(A.run({ ...s, numbers: numbers - 1, loseAnswers: all }).notes.some((n) => n.what === 'wrong'), `${protocol} ${window}`)
    }
})

test('an answer without a number breaks Stop-and-Wait when it is late', () => {
  const s = { protocol: 'gbn', window: 1, numbers: 2, tt: 1, tp: 2, frames: 4, timeout: 1, loseFrames: [3] }
  assert.ok(A.run(s).right)
  assert.ok(!A.run({ ...s, namedAnswers: false }).right)
})

test('GATE 2006: 9 packets, window 3, every 5th lost: 16 sendings, and the Python twin sends the same', () => {
  const fifth = Array.from({ length: 40 }, (_, k) => 5 * (k + 1))
  const go = (o) => A.run({ protocol: 'gbn', numbers: 64, tt: 1, tp: 1, ...o }).sendings.filter((x) => x.kind === 'frame')
  assert.equal(go({ frames: 9, window: 3, loseFrames: fifth }).length, 16)
  const data = Array.from({ length: 200 }, () => ({ frames: 1 + rnd(14), window: 1 + rnd(6), tp: rnd(5), lose: Array.from({ length: 12 }, (_, k) => k + 1).filter(() => rnd(4) === 0) }))
  const got = twin({ data, py: '[[a[0] for a in go_back_n(x["frames"], x["window"], lambda k: k in x["lose"], 1, x["tp"])] for x in d]' })
  data.forEach((x, i) => assert.deepEqual(go({ frames: x.frames, window: x.window, tp: x.tp, loseFrames: x.lose }).map((f) => f.index), got[i], JSON.stringify(x)))
})
