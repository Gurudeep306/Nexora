import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Templates: the compiler writes a function per type, a class whose size is
 * part of its type, a concept checked one line at a time, and a function the
 * compiler runs itself.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const words = (v: unknown, known: string[], d: string[], max: number) => {
  const got = String(v ?? '').split(/[\s,]+/).map((x) => known.find((k) => k.toLowerCase() === x.toLowerCase())).filter((x): x is string => !!x).slice(0, max)
  return got.length ? got : d
}

/* ───────────── One text, many functions ───────────── */

const TYPES = ['int', 'double', 'char']

export const make: Algorithm = {
  id: 'pl-cpp-tem-make',
  title: 'The compiler writes the functions',
  blurb: 'A template is a pattern. For each new type, the compiler fills it in once.',
  legend: { active: 'this call', new: 'written now', found: 'there already' },
  inputs: [{ name: 's', label: 'Called with', type: 'string', default: 'int double int', hint: 'int, double, char' }],
  random: () => ({ s: Array.from({ length: 3 }, () => TYPES[rint(0, 2)]).join(' ') }),
  code: {},
  run: (inp) => {
    const s = words(inp.s, TYPES, ['int', 'double', 'int'], 4)
    const hit = s.findIndex((k, i) => s.indexOf(k) < i)
    return trace((t) => {
      const F = t.files('f', [{ id: 'main', name: 'larger(…) is called with' }, { id: 'made', name: 'written' }])
      s.forEach((k, i) => F.put(`c${i}`, k, 'main'))
      t.step('start', `${s.length} call${s.length === 1 ? '' : 's'}, and so far no function at all.`)
      s.forEach((k, i) => {
        const again = s.indexOf(k) < i
        F.clear().role(`c${i}`, 'active')
        if (i === (hit > 0 ? hit : s.length - 1) && i > 0)
          t.ask({ q: `Now a call with ${k}. Is a new function written?`, answer: again ? 'No' : 'Yes', wrong: [again ? 'Yes' : 'No'], why: again ? `larger<${k}> is there already.` : `There is none for ${k} yet.` })
        if (again) {
          F.role(k, 'found').link(`c${i}`, k)
          t.step('again', `larger<${k}> exists. The call uses it.`)
        } else {
          F.role(`c${i}`, null).put(k, `T = ${k}`, 'made', 'new').link(`c${i}`, k)
          t.step('new', `T is ${k}. The compiler writes larger<${k}>, with ${k} in place of every T.`)
        }
      })
      F.clear()
      const n = new Set(s).size
      t.step('after', `${n} type${n === 1 ? '' : 's'}, ${n} function${n === 1 ? '' : 's'}. Each is as fast as one written by hand.`)
    }, { snug: true })
  },
}

/* ───────────── The size is part of the type ───────────── */

export const last: Algorithm = {
  id: 'pl-cpp-tem-last',
  title: 'Keep the last few',
  blurb: 'A class for any type T and any size N. When it is full, the oldest value makes room.',
  legend: { write: 'written now' },
  inputs: [
    { name: 'a', label: 'Values', type: 'array', default: '4 8 1 6 9', maxLen: 7 },
    { name: 'n', label: 'N', type: 'number', default: '3', min: 2, max: 5 },
  ],
  random: () => ({ a: rarr(rint(4, 6), 1, 99).join(' '), n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const raw = (Array.isArray(inp.a) ? (inp.a as number[]) : []).slice(0, 7)
    const a = raw.length ? raw : [4, 8, 1, 6, 9]
    const n = num(inp.n, 3, 2, 5)
    return trace((t) => {
      const A = t.array('d', Array.from({ length: n }, () => 0), { label: `r.data, ${n} places` })
      const old = (k: number) => a[k - n]
      t.step('start', `N is ${n}, so the object has exactly ${n} places. No heap.`, { next: 0 })
      a.forEach((x, i) => {
        const at = i % n
        A.clear()
        if (i === n)
          t.ask({ q: `All places are full. ${x} comes. Which value goes?`, answer: String(old(i)), wrong: [String(a[i - 1]), 'None'], why: 'The oldest one. next has come round to it again.' })
        A.set(at, x)
        A.role(at, 'write').ptr('next', (i + 1) % n)
        t.step('push', i < n ? `${x} goes to place ${at}.` : `${x} takes the place of ${old(i)}, the oldest one.`, { next: (i + 1) % n })
      })
      A.clear()
      t.step('after', a.length > n ? `The last ${n} values are in there. The place at next is the oldest.` : 'Nothing was overwritten yet.', { next: a.length % n })
    }, { snug: true })
  },
}

/* ───────────── A concept, line by line ───────────── */

const CAN: Record<string, [boolean, boolean]> = { int: [true, true], string: [true, true], vector: [false, true], Point: [false, false] }

export const check: Algorithm = {
  id: 'pl-cpp-tem-check',
  title: 'May this type come in?',
  blurb: 'A concept is a list of lines that have to compile for T.',
  legend: { found: 'compiles', removed: 'does not compile' },
  inputs: [{ name: 's', label: 'Try with', type: 'string', default: 'int vector', hint: 'int, string, vector, Point' }],
  random: () => ({ s: [Object.keys(CAN)[rint(0, 1)], Object.keys(CAN)[rint(2, 3)]].join(' ') }),
  code: {},
  run: (inp) => {
    const s = [...new Set(words(inp.s, Object.keys(CAN), ['int', 'vector'], 3))]
    return trace((t) => {
      const G = t.grid('g', s.map(() => ['', '', '']), { rowLabels: s, colLabels: ['a + b', 'a < b', 'allowed'] })
      t.step('start', 'Before the compiler fills in the template, it checks T against the concept.')
      s.forEach((k, r) => {
        const [plus, less] = CAN[k]
        if (r === s.length - 1) t.ask({ q: `Next T is ${k}. Is it allowed?`, answer: plus && less ? 'Yes' : 'No', wrong: [plus && less ? 'No' : 'Yes'], why: plus && less ? 'It can do both.' : `${k} has no ${plus ? '<' : '+'}.` })
        G.clear().role(r, 0, plus ? 'found' : 'removed')
        G.set(r, 0, plus ? 'yes' : 'no')
        t.step('plus', plus ? `Two ${k}s can be added.` : `${k} has no +, so this line does not compile.`)
        G.clear()
        if (plus) {
          G.role(r, 1, less ? 'found' : 'removed')
          G.set(r, 1, less ? 'yes' : 'no')
          t.step('less', less ? 'They can be compared with < as well.' : `${k} has no <.`)
          G.clear()
        }
        const ok = plus && less
        G.set(r, 2, ok ? 'yes' : 'no')
        G.role(r, 2, ok ? 'found' : 'removed')
        t.step(ok ? 'yes' : 'no', ok ? `${k} is a Summable. The function is made.` : `${k} is refused, right at the call, and the error names the concept.`)
      })
      G.clear()
      t.step('after', 'All of this happens while compiling. The program that runs knows nothing about it.')
    }, { snug: true })
  },
}

/* ───────────── The compiler does the work ───────────── */

export const power: Algorithm = {
  id: 'pl-cpp-tem-power',
  title: 'Worked out by the compiler',
  blurb: 'constexpr lets the compiler run your function, and keep only the result.',
  legend: { active: 'now' },
  inputs: [
    { name: 'b', label: 'b', type: 'number', default: '5', min: 1, max: 9 },
    { name: 'e', label: 'e', type: 'number', default: '2', min: 0, max: 4 },
  ],
  random: () => ({ b: String(rint(2, 9)), e: String(rint(1, 3)) }),
  code: {},
  run: (inp) => {
    const b = num(inp.b, 5, 1, 9)
    const e = num(inp.e, 2, 0, 4)
    return trace((t) => {
      const S = t.calls('s', 'inside the compiler')
      S.push('x = ')
      t.step('start', 'x is constexpr, so its value is needed now. The compiler calls power itself.')
      for (let k = e; k > 0; k--) {
        S.clear().push('power', { e: k }).role('e', 'active')
        t.step('call', `e is ${k}: ${b} times power(${b}, ${k - 1}). That has to be known first.`)
      }
      S.clear().push('power', { e: 0 }).gives(1)
      t.step('base', 'e is 0: the answer is 1.')
      let v = 1
      for (let k = 1; k <= e; k++) {
        v *= b
        S.clear().pop()
        S.gives(v)
        t.step('back', `${b} × ${v / b} is ${v}.`)
      }
      t.ask({ q: 'How many multiplications does the finished program do?', answer: '0', wrong: [String(Math.max(e, 2)), '1'], why: 'They were all done while compiling.' })
      S.clear().pop()
      S.set('x', v)
      t.print(String(v))
      t.step('after', `The program contains the number ${v}, as if you had typed it. It can even be the size of an array.`)
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, make, last, check, power]
