// Computer Networks, one link: the scenes of chapter 4 say what the rules say, and keep the limits of a scene.
import test from 'node:test'
import assert from 'node:assert/strict'
import { views } from '../client/src/motion/network/link/scenes.ts'
import * as W from '../client/src/motion/network/rules/window.ts'

let seed = 5
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n
const result = (l) => l.frames.at(-1).note.result

/** Titles, reasons, steps, one `now` in a panel, panels that keep their id, kind and place, packets on links that exist. */
function sound(l, most = 9) {
  assert.ok(l.frames.length >= 3 && l.frames.length <= most, `${l.frames.length} steps`)
  assert.equal(l.frames.length, l.panels.length)
  l.frames.forEach(({ note }, i) => {
    assert.ok(note.title.length <= 60 && note.text && note.text.length <= 260, note.title)
    assert.ok(!/undefined|NaN|Infinity|a a /.test(note.title + note.text + JSON.stringify(l.panels[i])), note.text)
    assert.ok(l.panels[i].length <= 3)
    for (const p of l.panels[i]) {
      const things = [p.nodes, p.packets, p.sends, p.braces, p.points, p.kind === 'table' ? p.rows : undefined, p.kind === 'bits' ? p.rows.flatMap((r) => r.cells) : undefined].flatMap((x) => x ?? [])
      assert.ok(p.kind === 'bits' || things.filter((x) => x.tone === 'now').length <= 2, `${note.title}: ${p.id}`)
      if (p.kind === 'time') for (const x of p.sends) assert.ok(x.at >= 0 && x.at <= p.span && x.at <= (p.now ?? Infinity) + 1e-9)
      if (p.kind === 'map') for (const x of p.packets ?? []) if (Array.isArray(x.at)) assert.ok(x.at[2] >= 0 && x.at[2] <= 1)
    }
    assert.deepEqual(l.panels[i].slice(0, l.panels[0].length).map((p) => p.kind), l.panels[0].map((p) => p.kind))
  })
  return l
}

test('the cycle and the pipe give the efficiency that a run measures', () => {
  for (const bits of [2000, 10000, 40000]) for (const tp of [1, 10, 30]) {
    const l = sound(views.one.make({}, { bits, tp }))
    const got = l.frames.map((f) => f.note.result).find(Boolean)
    assert.ok(Math.abs(Number(got.slice(4)) - W.measured({ protocol: 'gbn', window: 1, numbers: 2, tt: bits / 2000, tp })) < 6e-4)
  }
  for (let w = 1; w <= 8; w++) for (const bits of [8000, 10000, 24000]) {
    const got = sound(views.fill.make({}, { w, bits })).frames.map((f) => f.note.result).find(Boolean)
    assert.ok(Math.abs(Number(got.slice(4)) - W.measured({ protocol: 'sr', window: w, numbers: 32, tt: bits / 2000, tp: 10 })) < 6e-4)
  }
})

test('runs: any losses end in order when the numbers suffice', () => {
  for (let i = 0; i < 150; i++) {
    const [protocol, window] = [rnd(2) ? 'gbn' : 'sr', 1 + rnd(4)]
    const some = () => [...new Set(Array.from({ length: rnd(4) }, () => 1 + rnd(9)))].join(', ')
    const l = sound(views.scene.make({ protocol, window, bits: 3, frames: 3 + rnd(6) }, { frames: some(), answers: some() }))
    assert.match(result(l), /sending/)
  }
  assert.equal(result(sound(views.scene.make({ protocol: 'gbn', window: 1, bits: 0, frames: 3 }, { answers: '1' }))), 'wrong data')
  assert.equal(result(sound(views.scene.make({ protocol: 'gbn', window: 4, bits: 2, frames: 8 }, { answers: '1, 2, 3, 4' }))), 'wrong data')
  assert.equal(result(sound(views.scene.make({ protocol: 'sr', window: 3, bits: 2, frames: 7 }, { answers: '1, 2, 3' }))), 'wrong data')
  assert.equal(result(sound(views.scene.make({ protocol: 'gbn', window: 3, bits: 4, frames: 9 }, { frames: '5, 10, 15' }))), '16 sendings')
})

test('numbers: safe exactly when both windows fit', () => {
  for (const k of [1, 2, 3]) for (let s = 1; s <= 2 ** k; s++) for (let r = 1; r <= 2 ** k; r++)
    assert.equal(result(sound(views.numbers.make({}, { k, s, r }))), s + r <= 2 ** k ? 'safe' : 'goes wrong')
})

test('design: the keys of the past questions', () => {
  const q = (protocol, bits, rate, tp, use) => result(sound(views.design.make({ protocol }, { q: `Frame bits: ${bits}\nBits per second: ${rate}\nOne way, ms: ${tp}\nUse of the link, %: ${use}` })))
  assert.equal(q('sr', 8192, 128000, 150, 100), '4 bits') // cse-2016-2-cs-55
  assert.equal(q('sr', 8192, 1500000, 50, 60), '5 bits') // cse-2014-1-cs-28
  assert.equal(q('gbn', 1e7, 5e8, 2000, 100), '8 bits') // cse-2015-3-cs-28
})

test('size, curve and the three protocols', () => {
  assert.equal(result(sound(views.size.make({}, { e: 50, R: 64, tp: 20 }))), '2560 bits') // cse-2015-1-cs-53: 320 bytes
  assert.equal(result(sound(views.size.make({}, { e: 50, R: 4, tp: 20 }))), '160 bits') // it-2005-cs-72
  sound(views.curve.make({}, { L: 10000, R: 2, tp: 10 }))
  for (const lost of ['', '2', '2, 5']) sound(views.three.make({ frames: 6, window: 4 }, { lost }))
})
