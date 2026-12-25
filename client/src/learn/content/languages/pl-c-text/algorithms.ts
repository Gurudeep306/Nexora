import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Text in C: strlen walks to the end mark, strcpy brings the mark along,
 * strcmp stops at the first difference, ctype asks about one character, and
 * strtok writes end marks into the text.
 */

const word = (v: unknown, d: string, max: number) => String(v ?? '').replace(/["\\\s]/g, '').slice(0, max) || d
const cells = (s: string, room = s.length + 1) => Array.from({ length: room }, (_, i) => s[i] ?? '\\0')
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]

/* ───────────── strlen ───────────── */

export const len: Algorithm = {
  id: 'pl-c-txt-len',
  title: 'What strlen does',
  blurb: 'It walks along the letters until it meets the end mark.',
  legend: { active: 'looking here', done: 'counted', found: 'the end' },
  inputs: [{ name: 'w', label: 'Word', type: 'string', default: 'chai', hint: 'at most 7 letters' }],
  random: () => ({ w: pick(['tea', 'Pune', 'mango', 'a', 'cricket']) }),
  code: {},
  run: (inp) => {
    const w = word(inp.w, 'chai', 7)
    return trace((t) => {
      const S = t.array('s', cells(w, 8), { label: 's, room for 8', dense: true })
      t.step('start', `${w.length} letter${w.length === 1 ? '' : 's'}. The places that are left are filled with \\0.`, { n: 0 })
      t.ask({ q: 's has 8 places. What will n be?', answer: String(w.length), wrong: ['8', String(w.length + 1)], why: 'The end mark stops the count, and is not counted itself.' })
      for (let i = 0; i < w.length; i++) {
        S.clear()
        for (let k = 0; k < i; k++) S.role(k, 'done')
        S.role(i, 'active').ptr('n', i)
        t.step('walk', `'${w[i]}' is not the end mark. Go on.`, { n: i + 1 })
      }
      S.clear()
      for (let k = 0; k < w.length; k++) S.role(k, 'done')
      S.role(w.length, 'found').ptr('n', w.length)
      t.step('stop', 'Here is the \\0. Stop.', { n: w.length })
      t.print(String(w.length))
      t.step('after', `strlen gives ${w.length}. The size of the array plays no part.`, { n: w.length })
    }, { snug: true })
  },
}

/* ───────────── strcpy ───────────── */

export const copy: Algorithm = {
  id: 'pl-c-txt-copy',
  title: 'A short word over a long one',
  blurb: 'strcpy copies letter by letter, and the end mark last.',
  legend: { active: 'copied now', done: 'copied', dim: 'left over' },
  inputs: [{ name: 'w', label: 'Copy this', type: 'string', default: 'cat', hint: 'at most 7 letters' }],
  random: () => ({ w: pick(['cat', 'ant', 'bee', 'crow', 'zebra', 'ox']) }),
  code: {},
  run: (inp) => {
    const w = word(inp.w, 'cat', 7)
    const old = 'horse'
    return trace((t) => {
      const F = t.array('from', cells(w), { label: 'from', dense: true, index: false })
      const T = t.array('to', cells(old, 8), { label: 'to, room for 8', dense: true })
      t.step('start', `to holds ${old}. ${w} will go over it.`)
      for (let i = 0; i <= w.length; i++) {
        F.clear().role(i, 'active')
        T.clear()
        for (let k = 0; k < i; k++) T.role(k, 'done')
        T.set(i, i < w.length ? w[i] : '\\0')
        T.role(i, 'active')
        t.step(i < w.length ? 'copy' : 'end', i < w.length ? `Copy '${w[i]}' into place ${i}.` : `The end mark goes into place ${i}, and the copying stops.`)
      }
      t.ask({ q: 'What does printf print for to?', answer: w, wrong: [w + old.slice(w.length), 'nothing'], why: 'It stops at the first end mark.' })
      F.clear()
      T.clear()
      for (let k = 0; k < w.length; k++) T.role(k, 'done')
      const rest = old.slice(w.length + 1)
      for (let k = w.length + 1; k < old.length; k++) T.role(k, 'dim')
      t.print(w)
      t.step('after', rest ? `${w}. ${rest === rest[0] ? `The ${rest} is` : `${rest} is`} still there, behind the end mark, where nobody looks.` : `${w}. Nothing of the old word is left.`)
    }, { snug: true })
  },
}

/* ───────────── strcmp ───────────── */

export const cmp: Algorithm = {
  id: 'pl-c-txt-cmp',
  title: 'What strcmp does',
  blurb: 'Two words side by side, until two characters differ.',
  legend: { compare: 'compared now', done: 'the same', found: 'the first difference' },
  inputs: [
    { name: 'a', label: 'a', type: 'string', default: 'mango', hint: 'at most 7 letters' },
    { name: 'b', label: 'b', type: 'string', default: 'maths', hint: 'at most 7 letters' },
  ],
  random: () => {
    const [a, b] = pick([['tea', 'teapot'], ['ravi', 'asha'], ['chai', 'chai'], ['pen', 'pin'], ['Zoya', 'asha']])
    return { a, b }
  },
  code: {},
  run: (inp) => {
    const a = word(inp.a, 'mango', 7)
    const b = word(inp.b, 'maths', 7)
    return trace((t) => {
      const A = t.array('a', cells(a), { label: 'a', dense: true, index: false })
      const B = t.array('b', cells(b), { label: 'b', dense: true })
      t.step('start', 'Two texts, in two places. Start with the first letters.')
      let i = 0
      const same = (n: number) => {
        A.clear()
        B.clear()
        for (let k = 0; k < n; k++) {
          A.role(k, 'done')
          B.role(k, 'done')
        }
      }
      while (i < a.length && a[i] === b[i]) {
        same(i)
        A.role(i, 'compare')
        B.role(i, 'compare')
        t.step('same', `'${a[i]}' and '${b[i]}' are the same. Go on.`)
        i++
      }
      const [x, y] = [a[i] ?? '\\0', b[i] ?? '\\0']
      const d = (a.charCodeAt(i) || 0) - (b.charCodeAt(i) || 0)
      t.ask({ q: `Now '${x}' and '${y}'. What does strcmp give?`, answer: d < 0 ? 'below 0' : d > 0 ? 'above 0' : '0', wrong: ['below 0', '0', 'above 0'], why: d ? `Their numbers are ${a.charCodeAt(i) || 0} and ${b.charCodeAt(i) || 0}.` : 'Both texts end here.' })
      same(i)
      A.role(i, 'compare')
      B.role(i, 'compare')
      t.step('diff', d ? `'${x}' is ${a.charCodeAt(i) || 0}, '${y}' is ${b.charCodeAt(i) || 0}. The difference is ${d}.` : 'Both are at their end mark, and nothing was different. The answer is 0.', { d })
      same(i)
      t.step('after', d < 0 ? `Below 0: ${a} comes before ${b}.` : d > 0 ? `Above 0: ${a} comes after ${b}.` : 'Zero means equal. It is easy to read it the wrong way round.', { d })
    }, { snug: true })
  },
}

/* ───────────── ctype ───────────── */

const KINDS = ['isalpha', 'isdigit', 'isspace', 'ispunct'] as const
const kindOf = (c: string) => (/[A-Za-z]/.test(c) ? 0 : /[0-9]/.test(c) ? 1 : /\s/.test(c) ? 2 : 3)

export const kind: Algorithm = {
  id: 'pl-c-txt-kind',
  title: 'One question per character',
  blurb: 'Each character goes to the first test that says yes.',
  legend: { active: 'looking here', done: 'counted', write: 'one more' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'Gate 7!', hint: 'at most 9 characters' }],
  random: () => ({ s: pick(['Gate 7!', 'B 12', 'ok?', 'Row 4, C', 'PIN 90']) }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').replace(/["\\]/g, '').slice(0, 9) || 'Gate 7!'
    return trace((t) => {
      const S = t.array('s', [...s].map((c) => (c === ' ' ? '␣' : c)), { label: 's', dense: true, index: false })
      const n = [0, 0, 0, 0]
      const C = t.grid('n', [[...n]], { label: 'n, one counter for each kind', colLabels: ['letter', 'digit', 'space', 'other'] })
      const steps = ['alpha', 'digit', 'space', 'other']
      t.step('start', 'Four counters, all at 0.')
      const at = Math.max(0, [...s].findIndex((c) => kindOf(c) > 0))
      ;[...s].forEach((c, i) => {
        const k = kindOf(c)
        const name = c === ' ' ? 'the space' : `'${c}'`
        if (i === at) t.ask({ q: `Which test says yes to ${name}?`, answer: KINDS[k], wrong: KINDS.filter((_, m) => m !== k && m !== (k === 3 ? 2 : 3)), why: 'Each test knows one kind of character.' })
        S.clear()
        for (let m = 0; m < i; m++) S.role(m, 'done')
        S.role(i, 'active')
        C.clear().role(0, k, 'write').set(0, k, ++n[k])
        t.step(steps[k], [`${name} is a letter.`, `${name} is a digit.`, 'A space is a character too.', `${name} is none of the three.`][k])
      })
      S.clear()
      C.clear()
      t.step('after', `${s.length} characters, and each was counted once.`)
    }, { snug: true })
  },
}

/* ───────────── strtok ───────────── */

export const tok: Algorithm = {
  id: 'pl-c-txt-tok',
  title: 'Where do the commas go?',
  blurb: 'strtok writes an end mark over each comma, and points to the piece before it.',
  legend: { active: 'the piece found now', write: 'was a comma', dim: 'handed out before' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'tea,ok', hint: 'at most 7 characters, with commas' }],
  random: () => ({ s: pick(['tea,ok', 'a,b,c', 'red,pen', '10,20,3']) }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').replace(/["\\\s]/g, '').replace(/^,+|,+$/g, '').replace(/,+/g, ',').slice(0, 7).replace(/,$/, '') || 'tea,ok'
    const parts = s.split(',')
    return trace((t) => {
      const S = t.array('s', cells(s), { label: 's', dense: true, index: false })
      t.step('start', `One text, with ${parts.length - 1} comma${parts.length === 2 ? '' : 's'} in it.`)
      let at = 0
      parts.forEach((p, n) => {
        const stop = at + p.length
        S.clear()
        for (let k = 0; k < at; k++) S.role(k, 'dim')
        for (let k = at; k < stop; k++) S.role(k, 'active')
        S.ptr('w', at)
        if (stop < s.length) {
          S.set(stop, '\\0')
          S.role(stop, 'write')
        }
        t.print(p)
        t.step(n ? 'next' : 'first', stop < s.length ? `The comma after ${p} becomes \\0. So w is a text of its own: ${p}.` : `No comma after ${p}. The end mark of s ends this piece.`)
        at = stop + 1
      })
      S.clear().ptr('w', null)
      t.step('end', 'Nothing is left, so strtok gives NULL and the loop ends.')
      t.ask({ q: 'What does printf print for s now?', answer: parts[0], wrong: parts.length > 1 ? [s, parts.at(-1)!] : ['nothing'], why: 'It stops at the first end mark.' })
      for (let k = 0; k < parts[0].length; k++) S.role(k, 'active')
      t.print(`s is ${parts[0]}`)
      t.step('after', parts.length > 1 ? `Only ${parts[0]}. The commas are gone for good.` : 'There was no comma, so nothing was changed.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, len, copy, cmp, kind, tok]
