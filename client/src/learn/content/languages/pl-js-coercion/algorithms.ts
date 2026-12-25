import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed, whole } from '../own'
import { stories } from './stories'

/*
 * Conversions nobody asked for: a + that glues, an == that converts, values
 * that count as false, and an object that has to become a number or a text.
 */

type Plain = number | string | boolean | null | undefined

/** A value as it is written in a program. */
const src = (v: Plain) => (typeof v === 'string' ? `"${v}"` : String(v))
/** A value as console.log prints it. */
const out = (v: Plain) => String(v)

/* ───────────── + from left to right ───────────── */

const TOKEN = /^(\d{1,2}|"[A-Za-z0-9]{0,2}"|true|null)$/

export const plus: Algorithm = {
  id: 'pl-js-coe-plus',
  title: 'Add, or glue?',
  blurb: '+ takes two values at a time, from the left. One text is enough to make it glue.',
  legend: { active: 'so far', compare: 'next' },
  inputs: [{ name: 'e', label: 'Sum', type: 'string', default: '1 + 2 + "3" + 4', hint: '2 to 4 values: 7, "7", true or null' }],
  random: () => ({ e: ['"1" + 2 + 3', '1 + true + "a"', '4 + 5 + "6"', '"a" + null + 1', '1 + 2 + 3 + "4"'][rint(0, 4)] }),
  code: {},
  run: (inp) => {
    const text = typed(inp.e, /^\S+( \+ \S+){1,3}$/, 'Type 2 to 4 values with + between them: 1 + 2 + "3".')
    const parts = text.split(' + ')
    if (parts.some((p) => !TOKEN.test(p) || /^0\d/.test(p))) throw new Error('Use whole numbers up to 99, short texts such as "7", true or null.')
    const vals = parts.map((p) => JSON.parse(p) as number | string | boolean | null)
    const add = (a: Plain, b: Plain) => (typeof a === 'string' || typeof b === 'string' ? out(a) + out(b) : Number(a) + Number(b))
    let now: Plain = vals[0]
    const end = vals.slice(1).reduce<Plain>((a, b) => add(a, b), vals[0])
    return trace((t) => {
      const A = t.array('a', parts, { label: 'the values', index: false })
      const G = t.grid('g', [[parts[0], typeof (now === null ? 0 : now)]], { colLabels: ['so far', 'kind'], dense: true })
      G.set(0, 1, now === null ? 'null' : typeof now)
      A.role(0, 'compare')
      t.step('go', 'We begin on the left, always with two values.')
      const glued = `"${vals.map(out).join('')}"`
      const sum = String(vals.reduce<number>((a, b) => a + (Number(b) || 0), 0))
      t.ask({ q: 'What comes out in the end?', answer: src(end), wrong: [...new Set([glued, sum, `"${sum}"`])].filter((x) => x !== src(end)).slice(0, 2), why: typeof end === 'string' ? 'From the first text on, everything is glued.' : 'There is no text, so all of it is added.' })
      for (let i = 1; i < vals.length; i++) {
        const a = now
        const b = vals[i]
        now = add(a, b)
        A.clear()
        G.clear()
        A.role(i, 'compare')
        G.set(0, 0, src(now))
        G.set(0, 1, typeof now)
        G.role(0, 0, 'active')
        const odd = [a, b].find((x) => typeof x === 'boolean' || x === null)
        t.step('go', typeof now === 'string' ? `${src(a)} + ${src(b)}: one of them is a text. So the other becomes a text, too.` : odd !== undefined ? `${src(a)} + ${src(b)}: ${src(odd)} counts as ${Number(odd)}. No text, so they are added.` : `${src(a)} + ${src(b)}: two numbers are added.`)
      }
      A.clear()
      G.clear()
      t.print(`${out(now)} ${typeof now}`)
      t.step('after', 'It is the order that decides. Convert first, then calculate.')
    })
  },
}

/* ───────────── == step by step ───────────── */

const VALUE = /^(\d{1,2}|"[A-Za-z0-9 ]{0,3}"|true|false|null|undefined)$/
const value = (v: unknown): Plain => {
  const s = typed(v, VALUE, 'Type a number up to 99, a short text such as "1", true, false, null or undefined.')
  if (/^0\d/.test(s)) throw new Error('Type the number without a 0 in front.')
  return s === 'undefined' ? undefined : (JSON.parse(s) as Plain)
}

export const loose: Algorithm = {
  id: 'pl-js-coe-loose',
  title: 'What == does before it compares',
  blurb: 'If the kinds differ, it converts. Mostly to numbers.',
  legend: { active: 'converted now' },
  inputs: [
    { name: 'a', label: 'a', type: 'string', default: 'true', hint: '1, "1", true, null …' },
    { name: 'b', label: 'b', type: 'string', default: '"1"', hint: '1, "1", true, null …' },
  ],
  random: () => {
    const all = ['0', '1', '"1"', '""', '"0"', 'true', 'false', 'null', 'undefined', '"om"', '7', '"7"']
    return { a: all[rint(0, all.length - 1)], b: all[rint(0, all.length - 1)] }
  },
  code: {},
  run: (inp) => {
    let a = value(inp.a)
    let b = value(inp.b)
    const nothing = (x: Plain) => x === null || x === undefined
    const strict = a === b
    // eslint-disable-next-line eqeqeq
    const same = a == b
    return trace((t) => {
      const G = t.grid('g', [[src(a), src(b)], ['', ''], ['', '']], { rowLabels: ['written', 'then', 'then'], colLabels: ['a', 'b'], dense: true })
      let row = 0
      t.step('start', 'Two values. Are they equal?')
      t.ask({ q: 'What does a == b give?', answer: String(same), wrong: [String(!same)], why: strict ? 'Same kind and same value: nothing to convert.' : nothing(a) || nothing(b) ? 'null and undefined equal each other, and nothing else.' : typeof a === typeof b ? 'Same kind, other value.' : 'Different kinds are turned into numbers first.' })
      const put = (na: Plain, nb: Plain, which: number, note: string) => {
        a = na
        b = nb
        row++
        G.clear()
        G.set(row, 0, src(a))
        G.set(row, 1, src(b))
        G.role(row, which, 'active')
        t.step('loose', note)
      }
      if (nothing(a) || nothing(b)) t.step('loose', nothing(a) && nothing(b) ? 'null and undefined count as equal. A rule of its own.' : 'null and undefined are never converted here. They equal only each other.')
      else {
        while (typeof a !== typeof b) {
          if (typeof a === 'boolean') put(Number(a), b, 0, `${a} becomes a number: ${Number(a)}.`)
          else if (typeof b === 'boolean') put(a, Number(b), 1, `${b} becomes a number: ${Number(b)}.`)
          else if (typeof a === 'string') put(Number(a), b, 0, `A text meets a number. ${src(a)} becomes ${Number(a)}.`)
          else put(a, Number(b), 1, `A number meets a text. ${src(b)} becomes ${Number(b)}.`)
        }
        G.clear()
        t.step('loose', Number.isNaN(a) || Number.isNaN(b) ? 'NaN equals nothing, not even itself: false.' : `Now both are of the same kind. ${src(a)} and ${src(b)}: ${same ? 'equal' : 'not equal'}.`)
      }
      G.clear()
      t.print(String(same))
      t.print(String(strict))
      t.step('strict', strict === same ? `=== converts nothing. Here it says the same: ${strict}.` : '=== converts nothing. Other kind, so false at once.')
    })
  },
}

/* ───────────── || and ?? ───────────── */

const EMPTY = ['0', '""', 'false', 'null', 'undefined', '"0"', '7'] as const

export const orElse: Algorithm = {
  id: 'pl-js-coe-or',
  title: 'When does the 5 jump in?',
  blurb: '|| asks whether the left side counts as true. ?? asks whether there is anything at all.',
  legend: { active: 'asked now' },
  inputs: [{ name: 'v', label: 'v', type: 'string', default: '0', hint: '0, "", false, null, undefined, "0" or 7' }],
  random: () => ({ v: EMPTY[rint(0, EMPTY.length - 1)] }),
  code: {},
  run: (inp) => {
    const s = oneOf(inp.v, EMPTY)
    const v: Plain = s === 'undefined' ? undefined : (JSON.parse(s) as Plain)
    const a = v || 5
    const b = v ?? 5
    return trace((t) => {
      const G = t.grid('g', [[s, '', ''], [s, '', '']], { rowLabels: ['a: ||', 'b: ??'], colLabels: ['v', 'enough?', 'result'], dense: true })
      t.step('start', `v is ${s}. Both lines have a 5 in reserve.`)
      t.ask({ q: `v is ${v === undefined ? 'not set' : s}. What will a and b be?`, answer: `${src(a)} and ${src(b)}`, wrong: ['5 and 5', `${src(v ?? 0)} and ${src(v ?? 0)}`, `${src(v ?? 0)} and 5`].filter((x) => x !== `${src(a)} and ${src(b)}`).slice(0, 2), why: v === null || v === undefined ? 'There is nothing, so both take the 5.' : v ? 'It counts as true, and it is there. So the 5 is not needed.' : 'It counts as false, but it is there.' })
      G.set(0, 1, v ? 'yes' : 'no')
      G.set(0, 2, src(a))
      G.role(0, 1, 'active')
      t.step('or', v ? `${s} counts as true, so || keeps it.${s === '"0"' ? ' It is a text, and not empty.' : ''}` : `${s} counts as false, so || takes the right side.`)
      G.clear()
      G.set(1, 1, v === null || v === undefined ? 'no' : 'yes')
      G.set(1, 2, src(b))
      G.role(1, 1, 'active')
      t.step('nullish', v === null || v === undefined ? `${s} means: nothing there. So ?? takes the right side.` : `${s} is a value, not nothing. ?? keeps it.`)
      G.clear()
      t.print(`${out(a)} ${out(b)}`)
      t.step('after', a === b ? 'Here both agree. Try 0, or an empty text.' : 'For a reserve value, ?? is nearly always what you mean.')
    })
  },
}

/* ───────────── Objects ───────────── */

const EXPR = ['price * 2', 'price + "!"', 'String(price)'] as const

export const objects: Algorithm = {
  id: 'pl-js-coe-object',
  title: 'An object has to become something',
  blurb: 'JavaScript asks the object itself: valueOf or toString.',
  legend: { active: 'asked now' },
  inputs: [
    { name: 'e', label: 'Then', type: 'string', default: 'price + "!"', hint: 'price * 2, price + "!" or String(price)' },
    { name: 'n', label: 'Value', type: 'number', default: '20', min: 1, max: 99 },
  ],
  random: () => ({ e: EXPR[rint(0, 2)], n: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const e = oneOf(inp.e, EXPR)
    const n = whole(inp.n, 1, 99)
    const k = EXPR.indexOf(e)
    const result = [String(2 * n), `${n}!`, 'cheap'][k]
    return trace((t) => {
      const G = t.grid('g', [[''], [''], ['']], { rowLabels: ['valueOf()', 'toString()', 'result'], colLabels: ['gives'], dense: true })
      t.step('start', 'An object with two methods that JavaScript knows by name.')
      t.ask({ q: `${e}: what comes out?`, answer: result, wrong: [k === 1 ? 'cheap!' : k === 2 ? String(n) : 'An error', '[object Object]'], why: k === 2 ? 'String() asks toString first.' : `${k ? '+' : '*'} asks valueOf first.` })
      if (k === 2) {
        G.set(1, 0, '"cheap"')
        G.role(1, 0, 'active')
        t.step('text', 'String() wants a text, so it calls toString.')
      } else {
        G.set(0, 0, n)
        G.role(0, 0, 'active')
        t.step('value', k ? `+ does not say what it wants. Then valueOf is asked first: ${n}.` : `* wants a number, so valueOf is asked: ${n}.`)
      }
      G.clear()
      G.set(2, 0, k === 0 ? 2 * n : `"${result}"`)
      G.role(2, 0, 'active')
      t.print(result)
      t.step('after', ['A number came back, and * goes on with it.', 'Only now does + see a text on the right, and glue. toString was never asked.', 'valueOf was never asked.'][k])
    })
  },
}

export const algorithms: Algorithm[] = [...stories, plus, loose, orElse, objects]
