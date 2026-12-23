import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Records, enums and sealed types: values compared part by part, a list that
 * leaks into a record, a light that knows what comes next, and a switch that
 * is checked for gaps.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Compared by value ───────────── */

export const value: Algorithm = {
  id: 'pl-java-re-value',
  title: 'A record is its values',
  blurb: 'One line gives you a constructor, x(), y(), equals, hashCode and toString.',
  legend: { active: 'set now', compare: 'being compared' },
  inputs: [
    { name: 'x', label: 'p: x', type: 'number', default: '3', min: -99, max: 99 },
    { name: 'y', label: 'p: y', type: 'number', default: '4', min: -99, max: 99 },
    { name: 'z', label: 'q: y', type: 'number', default: '4', min: -99, max: 99 },
  ],
  random: () => {
    const y = rint(1, 9)
    return { x: String(rint(1, 9)), y: String(y), z: String(rint(0, 1) ? y : rint(1, 9)) }
  },
  code: {},
  run: (inp: Inputs) => {
    const x = num(inp.x, 3, -99, 99)
    const y = num(inp.y, 4, -99, 99)
    const z = num(inp.z, 4, -99, 99)
    return trace((t) => {
      const G = t.grid('g', [['', ''], ['', '']], { rowLabels: ['p', 'q'], colLabels: ['x()', 'y()'] })
      G.set(0, 0, x)
      G.set(0, 1, y)
      t.step('p', 'You never wrote a constructor. The record has one, and it sets both fields.')
      G.set(1, 0, x)
      G.set(1, 1, z)
      t.step('q', 'A second object. The fields are final: they can never change.')
      t.ask({ q: 'What does p.equals(q) say?', answer: String(y === z), wrong: [String(y !== z)], why: y === z ? 'All parts are equal, and that is all that counts.' : 'One part is different.' })
      G.role(0, 0, 'compare').role(1, 0, 'compare')
      t.step('equals', `equals compares part by part. x: ${x} and ${x}. Equal.`)
      G.clear().role(0, 1, 'compare').role(1, 1, 'compare')
      t.print(String(y === z))
      t.step('equals', `y: ${y} and ${z}. ${y === z ? 'Equal, so the records are equal.' : 'Different, so the records are too.'}`)
      G.clear()
      t.print(`Point[x=${x}, y=${y}]`)
      t.step('print', 'toString shows the name and every part.')
    })
  },
}

/* ───────────── Final, but not frozen ───────────── */

export const leak: Algorithm = {
  id: 'pl-java-re-leak',
  title: 'The field is final. The list is not.',
  blurb: 'A record keeps its arrows for good. What they point to can still change, unless you copy it.',
  legend: { active: 'changed now' },
  inputs: [
    { name: 's', label: 'List.copyOf inside?', type: 'string', default: 'no', hint: 'yes or no' },
    { name: 'n', label: 'xs.add', type: 'number', default: '9', min: 0, max: 99 },
  ],
  random: () => ({ s: rint(0, 1) ? 'yes' : 'no', n: String(rint(1, 99)) }),
  code: {},
  run: (inp: Inputs) => {
    const copy = /^y/i.test(String(inp.s ?? '').trim())
    const n = num(inp.n, 9, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.object('l', 'xs, a list', [4, 7]).far('l')
      t.step('list', 'An ordinary list, and xs points to it.')
      S.object('r', 'a Marks record', { all: '' })
      if (copy) S.object('c', 'its own copy', [4, 7]).far('c')
      S.aim('r', 'all', copy ? 'c' : 'l', 'active')
      t.step('record', copy ? 'The record makes a copy and keeps that.' : 'The record keeps the arrow it was given.')
      t.ask({ q: `xs.add(${n}). How many marks has the record now?`, answer: copy ? '2' : '3', wrong: [copy ? '3' : '2', 'An error'], why: copy ? 'Its copy does not know about xs.' : 'It looks at the same list.' })
      S.clear().append('l', n, 'active')
      t.step('add', copy ? 'xs gets longer. The copy stays as it is.' : 'xs gets longer, and with it the “unchangeable” record.')
      S.clear()
      t.step('after', copy ? 'Now it is really fixed.' : 'final fixes the arrow, not what it leads to.')
    })
  },
}

/* ───────────── An enum with a next ───────────── */

const LIGHTS = ['RED', 'GREEN', 'YELLOW']

export const light: Algorithm = {
  id: 'pl-java-re-light',
  title: 'Three objects, and never a fourth',
  blurb: 'The values of an enum are objects, made once. They have a place, and may have methods.',
  legend: { found: 'the light now' },
  inputs: [
    { name: 's', label: 'Start', type: 'string', default: 'GREEN', hint: 'RED, GREEN or YELLOW' },
    { name: 'k', label: 'next(), times', type: 'number', default: '3', min: 1, max: 5 },
  ],
  random: () => ({ s: LIGHTS[rint(0, 2)], k: String(rint(2, 4)) }),
  code: {},
  run: (inp: Inputs) => {
    let at = Math.max(0, LIGHTS.indexOf(String(inp.s ?? 'GREEN').trim().toUpperCase()))
    const k = num(inp.k, 3, 1, 5)
    return trace((t) => {
      const A = t.array('v', LIGHTS, { label: 'values()' })
      A.role(at, 'found')
      t.step('start', `The light is ${LIGHTS[at]}. Its ordinal, the place in the list, is ${at}.`)
      const turn = Math.min(k, 3 - at)
      for (let i = 1; i <= k; i++) {
        const from = at
        at = (at + 1) % 3
        if (i === turn) t.ask({ q: `What does next() of ${LIGHTS[from]} give?`, answer: LIGHTS[at], wrong: LIGHTS.filter((_, j) => j !== at), why: from === 2 ? '(2 + 1) % 3 is 0: back to the first.' : 'The one after it in the list.' })
        A.clear().role(at, 'found')
        t.step('next', from === 2 ? `(2 + 1) % 3 is 0: from YELLOW back to RED.` : `(${from} + 1) % 3 is ${at}: ${LIGHTS[at]}.`)
      }
      t.print(LIGHTS[at])
      t.step('after', 'light = "GREN" can’t happen. With a String it could.')
    })
  },
}

/* ───────────── sealed: no gap in the switch ───────────── */

export const sealed: Algorithm = {
  id: 'pl-java-re-sealed',
  title: 'The compiler knows the whole family',
  blurb: 'sealed lists every kind of Shape. So the compiler can check that the switch has a case for each.',
  legend: { found: 'has a case', removed: 'has none' },
  inputs: [{ name: 's', label: 'permits', type: 'string', default: 'Circle Square Line', hint: 'the switch has Circle and Square' }],
  random: () => ({ s: ['Circle Square', 'Circle Square Line', 'Circle Line', 'Square'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    let w = [...new Set(String(inp.s ?? '').split(/[\s,]+/).filter(Boolean).map((x) => x.slice(0, 7)))].slice(0, 4)
    if (!w.length) w = ['Circle', 'Square', 'Line']
    const cases = ['circle', 'square']
    const gap = w.filter((x) => !cases.includes(x.toLowerCase()))
    return trace((t) => {
      const G = t.grid('g', w.map((x) => [x, '']), { colLabels: ['permitted', 'case?'] })
      t.step('start', `There ${w.length === 1 ? 'is 1 kind' : `are ${w.length} kinds`} of Shape, and no others can ever be added elsewhere.`)
      t.ask({ q: 'Does the switch compile?', answer: gap.length ? 'No' : 'Yes', wrong: [gap.length ? 'Yes' : 'No'], why: gap.length ? `Nobody says what to do with a ${gap[0]}.` : 'Every permitted kind has a case. No default is needed.' })
      w.forEach((x, i) => {
        const ok = cases.includes(x.toLowerCase())
        G.clear().set(i, 1, ok ? 'yes' : 'none')
        G.role(i, 1, ok ? 'found' : 'removed')
        t.step('case', ok ? `${x}: there is a case for it.` : `${x}: no case. Here the compiler stops.`)
      })
      G.clear()
      t.step('after', gap.length ? 'Good: you learn about the gap now, not from an angry user.' : 'Add a new kind, and the compiler shows you every switch to mend.')
    })
  },
}

export const algorithms: Algorithm[] = [value, leak, light, sealed]
