// Computer Networks, one link: every bit-level picture fits a phone, gives a reason for each step, and ends on the engine's answer.
import test from 'node:test'
import assert from 'node:assert/strict'
import { views } from '../client/src/motion/network/link/pictures.ts'
import * as C from '../client/src/motion/network/rules/errors.ts'
import { lessonProblems, PHONE } from '../client/src/motion/compiler/spec.ts'
import * as L from '../client/src/motion/layout.ts'
import * as Ch from '../client/src/motion/choreo.ts'
import * as R from '../client/src/motion/route.ts'
import { midframes, rest } from './helpers/motion-check.js'

const mods = { L, C: Ch, R }

let seed = 11
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n
const bits = (n) => Array.from({ length: n }, () => rnd(2)).join('')
const some = (n, most) => Array.from({ length: rnd(4) }, () => 1 + rnd(most)).slice(0, n)
const last = (l) => l.frames.at(-1).note

const CASES = {
  stuffing: () => {
    const flag = ['01111110', '0111', '01110'][rnd(3)]
    const data = Array.from({ length: 1 + rnd(18) }, () => (rnd(4) ? '1' : '0')).join('')
    const sent = C.lastOut(C.stuff(data, flag))
    return rnd(2) && sent.length <= 24 ? [{ receive: true }, { bits: sent, flag }, data] : [{}, { bits: data, flag }, sent]
  },
  distance: () => {
    const [n, a, b] = [1 + rnd(6), bits(6), bits(6)]
    return [{}, { a: a.slice(0, n), b: b.slice(0, n) }, `d = ${C.distance(a.slice(0, n), b.slice(0, n))}`]
  },
  twoWay: () => {
    const wrong = [...new Set(some(4, 20))]
    return [{ rows: [bits(4), bits(4), bits(4)] }, { wrong: wrong.join(', ') }, { 0: 'accepted', 1: 'found and repaired' }[wrong.length]]
  },
  checksum: () => {
    const words = Array.from({ length: 2 + rnd(5) }, () => rnd(65536))
    return [{}, { words: words.map((w) => w.toString(16)).join(' ') }, C.checksum(words).check.toString(16).toUpperCase().padStart(4, '0')]
  },
  crc: () => {
    const [message, g] = [bits(1 + rnd(10)), '1' + bits(1 + rnd(5))]
    const { frame } = C.crc(message, g)
    if (rnd(2)) return [{}, { message, g }, frame]
    const wrong = [...new Set(some(4, frame.length))]
    return [{ wrong: [''] }, { message, g, wrong: wrong.join(', ') }, !wrong.length ? 'accepted' : C.crcPasses(C.flip(frame, wrong.map((p) => p - 1)), g) ? 'missed' : 'refused']
  },
  hamming: () => {
    const data = bits(1 + rnd(11))
    const n = data.length + C.checkBits(data.length)
    if (rnd(2)) return [{}, { data }, C.hammingEncode(data).word]
    const wrong = [...new Set(some(4, n))]
    return [{ wrong: [''] }, { data, wrong: wrong.join(', ') }, { 0: 'accepted', 1: `place ${wrong[0]} repaired` }[wrong.length]]
  },
}

for (const [name, make] of Object.entries(CASES))
  test(`${name}: 60 invented inputs`, () => {
    for (let i = 0; i < 60; i++) {
      const [data, input, want] = make()
      const l = views[name].make(data, input)
      assert.deepEqual(lessonProblems(l), [], JSON.stringify(input))
      if (i < 15) for (const w of [PHONE, 640]) assert.deepEqual([...rest(mods, l.frames, w, name, { foresight: true }), ...midframes(mods, l.frames, w, name, { foresight: true, ink: true })].slice(0, 3), [], JSON.stringify(input))
      if (want) assert.equal(last(l).result, want, JSON.stringify(input))
    }
  })

test('wrong input gets a plain sentence', () => {
  for (const [name, data, input] of [
    ['stuffing', {}, { bits: '012' }],
    ['distance', {}, { a: '01', b: '011' }],
    ['crc', {}, { message: '1101', g: '011' }],
    ['hamming', { wrong: [''] }, { data: '1011', wrong: '9' }],
    ['checksum', {}, { words: '12345 1' }],
  ]) assert.throws(() => views[name].make(data, input), /^Error: [A-Z].*\.$/)
})
