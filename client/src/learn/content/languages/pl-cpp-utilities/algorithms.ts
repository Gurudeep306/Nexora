import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * The small tools: two values handed back as one, tuples compared part by
 * part, a box that may be empty, and a view that works only when asked.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)

/* ───────────── Two values handed back as one ───────────── */

export const ends: Algorithm = {
  id: 'pl-cpp-uti-pair',
  title: 'One return, two values',
  blurb: 'A function hands back one thing. A pair is one thing with two parts.',
  legend: { active: 'on its way', compare: 'looked at', write: 'changed' },
  inputs: [{ name: 'a', label: 'Vector', type: 'array', default: '7 3 9 5', maxLen: 5 }],
  random: () => ({ a: rarr(rint(3, 5), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [7, 3, 9, 5], 5)
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', index: false })
      const S = t.calls('s')
      S.push('main')
      t.step('start', 'main wants the smallest and the largest item.')
      let lo = a[0]
      let hi = a[0]
      S.push('ends', { lo, hi })
      A.role(0, 'compare')
      t.step('init', `ends starts with ${a[0]} for both.`)
      for (let i = 1; i < a.length; i++) {
        const x = a[i]
        A.clear().role(i, 'compare')
        S.clear()
        if (x < lo) S.set('lo', (lo = x)).role('lo', 'write')
        if (x > hi) S.set('hi', (hi = x)).role('hi', 'write')
        t.step('look', x === lo ? `${x} is the smallest so far.` : x === hi ? `${x} is the largest so far.` : `${x} lies between them.`)
      }
      A.clear()
      S.clear()
      S.gives(`{${lo}, ${hi}}`)
      t.step('return', 'Both go into a pair, and the pair goes back as one value.')
      t.ask({ q: 'main writes auto [a, b] = ends(v). What is b?', answer: String(hi), wrong: [String(lo), `{${lo}, ${hi}}`, String(a[a.length - 1])], why: 'The first name gets the first part, the second name the second.' })
      S.pop()
      S.set('a', lo).set('b', hi).role('a', 'write')
      t.print(`${lo} ${hi}`)
      t.step('unpack', 'The square brackets take the pair apart again: one name for each part.')
      S.clear()
      t.step('after', 'Two plain ints in main, from one call.')
    })
  },
}

/* ───────────── Compared part by part ───────────── */

export const parts: Algorithm = {
  id: 'pl-cpp-uti-tuple',
  title: 'Which date is earlier?',
  blurb: 'Tuples are compared from the left. The first difference decides, and the rest is not even looked at.',
  legend: { compare: 'compared', found: 'decides', dim: 'not looked at' },
  inputs: [
    { name: 'a', label: 'a: year month day', type: 'array', default: '2026 3 14', maxLen: 3 },
    { name: 'b', label: 'b: year month day', type: 'array', default: '2026 5 2', maxLen: 3 },
  ],
  random: () => {
    const y = 2026
    const m = rint(1, 12)
    return { a: `${y} ${m} ${rint(1, 28)}`, b: `${y} ${rint(0, 1) ? m : rint(1, 12)} ${rint(1, 28)}` }
  },
  code: {},
  run: (inp) => {
    const three = (v: unknown, d: number[]) => [...list(v, d, 3), 1, 1].slice(0, 3)
    const a = three(inp.a, [2026, 3, 14])
    const b = three(inp.b, [2026, 5, 2])
    const what = ['years', 'months', 'days']
    return trace((t) => {
      const A = t.array('a', a, { label: 'a' })
      const B = t.array('b', b, { label: 'b' })
      t.step('start', 'Two tuples of three parts each. Is a earlier than b?')
      let less = false
      let k = 0
      for (; k < 3; k++) {
        A.clear().role(k, 'compare')
        B.clear().role(k, 'compare')
        if (k === 0 || a[k] !== b[k]) {
          const d = a.findIndex((x, i) => x !== b[i])
          if (k === 0) t.ask({ q: 'Which part decides here?', answer: d < 0 ? 'None: they are equal' : `The ${what[d]}`, wrong: [...what.map((w) => `The ${w}`), 'All three, added up'].filter((_, i) => i !== d).slice(0, 3), why: 'The first part that differs decides, from the left.' })
        }
        t.step('compare', `The ${what[k]}: ${a[k]} and ${b[k]}. ${a[k] === b[k] ? 'The same, so go on.' : 'They differ.'}`)
        if (a[k] !== b[k]) {
          less = a[k] < b[k]
          break
        }
      }
      A.clear()
      B.clear()
      if (k < 3) {
        A.role(k, 'found')
        for (let i = k + 1; i < 3; i++) (A.role(i, 'dim'), B.role(i, 'dim'))
      }
      t.print(String(less))
      t.step('after', k === 3 ? 'Every part is the same, so a is not earlier.' : `${a[k]} is ${less ? 'less' : 'more'} than ${b[k]}. a < b is ${less}${k < 2 ? ', whatever comes after' : ''}.`)
    })
  },
}

/* ───────────── A box that may be empty ───────────── */

export const maybe: Algorithm = {
  id: 'pl-cpp-uti-optional',
  title: 'A value, or nothing',
  blurb: 'An optional is a box with room for one value. It also knows whether the value is there.',
  legend: { active: 'on its way', dim: 'looked at', write: 'filled' },
  inputs: [
    { name: 'a', label: 'Vector', type: 'array', default: '12 0 45 7', maxLen: 6 },
    { name: 'x', label: 'First one above', type: 'number', default: '40', min: 0, max: 999 },
  ],
  random: () => ({ a: rarr(rint(3, 6), 0, 60).join(' '), x: String(rint(20, 70)) }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [12, 0, 45, 7], 6)
    const x = num(inp.x, 40, 0, 999)
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', index: false })
      const S = t.calls('s')
      S.push('main', { limit: x })
      t.step('start', `main asks for the first item above ${x}. There may be none.`)
      S.push('first', { above: x })
      let hit = -1
      for (let i = 0; i < a.length && hit < 0; i++) {
        A.clear().role(i, 'active')
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        if (a[i] > x) hit = i
        if (hit < 0) t.step('look', `${a[i]} is not above ${x}.`)
      }
      const full = hit >= 0
      if (full) t.step('look', `${a[hit]} is above ${x}.`)
      t.ask({
        q: full ? `The item is ${a[hit]}. What goes back?` : 'Nothing was found. What goes back?',
        answer: full ? `A box with ${a[hit]} in it` : 'An empty box',
        wrong: full ? ['true', 'An empty box'] : ['0', '-1'],
        why: full ? 'The box says that there is a value, and holds it.' : 'Every int could be a real answer, even 0 or -1. An empty box cannot be mistaken for one.',
      })
      A.clear()
      S.gives(full ? a[hit] : 'nothing')
      t.step(full ? 'some' : 'none', full ? 'The value is put into the box and handed back.' : 'The loop is over. `std::nullopt` makes an empty box.')
      S.pop()
      S.object('box', 'optional<int>', { 'has value': full, value: full ? a[hit] : '—' }).ref('r', 'box')
      S.put('box', 0, full, 'active')
      t.step('test', full ? 'First ask the box: is there a value? Yes.' : 'First ask the box: is there a value? No.')
      S.clear()
      if (full) S.put('box', 1, a[hit], 'active')
      t.print(full ? String(a[hit]) : 'none')
      t.step(full ? 'use' : 'empty', full ? `Now \`*r\` is safe, and gives ${a[hit]}.` : 'So main prints none, and never opens the box.')
    })
  },
}

/* ───────────── A view works only when asked ───────────── */

export const lazy: Algorithm = {
  id: 'pl-cpp-uti-ranges',
  title: 'One item at a time, all the way through',
  blurb: 'The pipe builds nothing at first. The loop asks for an item, and the pipe fetches just enough.',
  legend: { active: 'on its way', removed: 'dropped', done: 'came out', dim: 'fetched' },
  inputs: [
    { name: 'a', label: 'Vector', type: 'array', default: '3 4 7 6 8 5 2', maxLen: 8 },
    { name: 'n', label: 'Stop after', type: 'number', default: '2', min: 1, max: 4 },
  ],
  random: () => ({ a: rarr(rint(6, 8), 1, 9).join(' '), n: String(rint(1, 3)) }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [3, 4, 7, 6, 8, 5, 2], 8)
    const n = num(inp.n, 2, 1, 4)
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', index: false })
      const O = t.array('out', [], { label: 'the loop has seen', capacity: n, index: false })
      const M = t.meter('m', 'items fetched', [{ label: 'all', value: a.length }])
      M.role = 'done'
      t.step('build', 'The pipe is ready: even ones, squared. Nothing has been worked out yet.')
      const even = a.map((x, i) => (x % 2 === 0 ? i : -1)).filter((i) => i >= 0)
      // The loop breaks right after the n-th result.
      const need = even.length >= n ? even[n - 1] + 1 : a.length
      let got = 0
      for (let i = 0; i < need; i++) {
        A.clear()
        O.clear()
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        A.role(i, 'active')
        if (i === 0) t.ask({ q: `The loop wants ${n} result${n === 1 ? '' : 's'}. How many of the ${a.length} items will be fetched?`, answer: String(need), wrong: [String(a.length), String(n), String(Math.max(1, need - 1)), String(need + 1)].filter((w) => w !== String(need)).slice(0, 3), why: 'Nobody asks for more once the loop has what it wanted.' })
        M.add()
        const x = a[i]
        if (x % 2) {
          A.role(i, 'removed')
          t.step('filter', `${x} is odd. It is dropped, and the next one is fetched.`)
          continue
        }
        t.step('filter', `${x} is even. It goes on.`)
        A.role(i, 'dim')
        O.push(x * x)
        O.role(got++, 'active')
        t.print(String(x * x))
        t.step('body', `Squared, it is ${x * x}. The loop gets it at once.`)
      }
      A.clear()
      O.clear()
      for (let k = 0; k < need; k++) A.role(k, 'dim')
      t.step('after', got === n && need < a.length ? `${n} came out, and the loop breaks off. ${a.length - need} item${a.length - need === 1 ? ' was' : 's were'} never touched.` : `The vector is over. ${got} came out.`)
    })
  },
}

export const algorithms: Algorithm[] = [ends, parts, maybe, lazy]
