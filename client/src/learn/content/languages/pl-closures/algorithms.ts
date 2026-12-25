import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Functions as values: handing one over, writing one in place, a function that
 * leaves home with a backpack of variables, whether it carries the value or the
 * variable, and filter, map, reduce. The code is in in/<language>.ts.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const nums = (v: unknown, d: number[], most: number) => {
  const xs = (Array.isArray(v) ? v : []).filter((x) => typeof x === 'number' && Number.isFinite(x)).slice(0, most).map((x) => num(x, 0, -99, 99))
  return xs.length ? xs : d
}
const home = (lang: PlLang) => (lang === 'python' || lang === 'js' ? 'program' : 'main')
/** A name the way the language writes it: add_three or addThree. */
const named = (lang: PlLang, s: string) => (['java', 'js', 'go'].includes(lang) ? s.replace(/_(\w)/g, (_, c: string) => c.toUpperCase()) : s)

/* ───────────── A function handed to a function ───────────── */

export const value: Algorithm = {
  id: 'pl-fn-value',
  title: 'Handing over a function',
  legend: { active: 'new or changed' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '4', min: -99, max: 99 },
    { name: 'step', label: 'the function adds', type: 'number', default: '3', min: 1, max: 20 },
  ],
  random: () => ({ x: String(rint(-9, 20)), step: String(rint(1, 9)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const x = num(inp.x, 4, -99, 99)
    const step = num(inp.step, 3, 1, 20)
    const add = named(lang, 'add_step')
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang), { x }).object('f', 'a function', [add])
      t.step('start', `${add} is a function. It can be handed over like a number.`)
      S.push('twice', { x }).ref('f', 'f').copy('x', 'x')
      t.step('call', `No brackets, so nothing runs yet. f is now ${add}.`)
      let v = x
      const go = (first: boolean) => {
        S.clear().push(add, { n: v })
        S.gives(v + step)
        t.step(first ? 'run1' : 'run2', first ? `f(x) calls it: ${v} + ${step} = ${v + step}.` : `Once more, with what came back: ${v} + ${step} = ${v + step}.`)
        v += step
      }
      go(true)
      S.pop('once')
      t.ask({ q: `Now f(${v}). What comes back?`, answer: String(v + step), wrong: [String(v), String(v + step * 2)] })
      go(false)
      S.passOn()
      S.pop()
      t.print(String(v))
      t.step('done', `${v}. twice never knew what f does.`)
    })
  },
}

/* ───────────── A function written in place ───────────── */

export const lambda: Algorithm = {
  id: 'pl-fn-lambda',
  title: 'A small test',
  legend: { active: 'yes', removed: 'no' },
  inputs: [{ name: 'xs', label: 'the numbers', type: 'array', default: '3, 8, 5, 2', hint: 'One to five numbers' }],
  random: () => ({ xs: rarr(rint(3, 5), 1, 20).join(', ') }),
  code: {},
  run: (inp, lang = 'python') => {
    const xs = nums(inp.xs, [3, 8, 5, 2], 5)
    return trace((t) => {
      const G = t.grid('xs', [[...xs], xs.map(() => '')], { rowLabels: ['xs', 'odd?'] })
      const C = t.array('count', [0], { label: 'count', index: false })
      t.step('start', lang === 'c' ? 'count_if gets the numbers and a function: is_odd.' : 'It gets the numbers and a small function without a name.')
      let n = 0
      xs.forEach((x, i) => {
        G.clear()
        const yes = Math.abs(x) % 2 === 1
        if (i === xs.length - 1) t.ask({ q: `${x} is next. What is count then?`, answer: String(yes ? n + 1 : n), wrong: [String(yes ? n : n + 1), String(n + 2)] })
        G.set(1, i, yes ? 'yes' : 'no')
        G.role(1, i, yes ? 'active' : 'removed')
        if (yes) C.set(0, ++n)
        t.step('test', yes ? `Is ${x} odd? Yes. count is ${n}.` : `Is ${x} odd? No. count stays ${n}.`)
      })
      G.clear()
      t.print(String(n))
      t.step('done', `${n} of ${xs.length}. Another question needs only another small function.`)
    })
  },
}

/* ───────────── The backpack ───────────── */

export const closure: Algorithm = {
  id: 'pl-fn-closure',
  title: 'Two counters',
  legend: { active: 'changed now' },
  inputs: [{ name: 'start', label: 'count starts at', type: 'number', default: '0', min: 0, max: 90 }],
  random: () => ({ start: String(rint(0, 20)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const from = num(inp.start, 0, 0, 90)
    const make = named(lang, 'make_counter')
    const c = lang === 'c'
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      const pack = (name: 'a' | 'b') => (c ? `struct ${name}` : `carried by ${name}`)
      S.push(home(lang)).push(make, { count: from })
      t.step('make', `${make} has its own variable: count is ${from}.`)
      S.pop().object('one', pack('a'), { count: from }).ref('a', 'one')
      t.step('back', c ? 'The call is over. count travels in the struct it gave back.' : 'The call is over, but count is not gone: a carries it.')
      const call = (name: 'a' | 'b', id: string, v: number, note: string, step: string) => {
        S.clear().push(c ? `next(&${name})` : `${name}()`).put(id, 0, v, 'active').gives(v, 'done')
        t.print(String(v))
        t.step(step, note)
        S.clear().pop()
      }
      call('a', 'one', from + 1, `a adds 1 to its count: ${from + 1}.`, 'call1')
      call('a', 'one', from + 2, `It finds what the last call left: ${from + 2}.`, 'call2')
      S.object('two', pack('b'), { count: from }).ref('b', 'two')
      t.step('second', `A second counter has a count of its own: ${from}.`)
      t.ask({ q: 'Now b runs. What does it give?', answer: String(from + 1), wrong: [String(from + 3), String(from)] })
      call('b', 'two', from + 1, `b counts for itself: ${from + 1}. a still has ${from + 2}.`, 'call3')
      t.step('done', 'Same code, two functions, two memories.')
    })
  },
}

/* ───────────── The variable, or its value ───────────── */

export const binding: Algorithm = {
  id: 'pl-fn-binding',
  title: 'What does it remember?',
  legend: { active: 'changed now' },
  inputs: [
    { name: 'n', label: 'n first', type: 'number', default: '10', min: -99, max: 99 },
    { name: 'm', label: 'n later', type: 'number', default: '20', min: -99, max: 99 },
  ],
  random: () => ({ n: String(rint(1, 9)), m: String(rint(10, 99)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 10, -99, 99)
    const m = num(inp.m, 20, -99, 99)
    const shares = ['python', 'js', 'go'].includes(lang)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang), { n })
      t.step('start', `n is ${n}. show will be a function that gives n.`)
      if (shares) {
        S.refTo('show', 'n', 0)
        t.step('make', 'show does not note the number. It keeps the variable n.')
      } else {
        S.object('pack', 'carried by show', { n }).ref('show', 'pack')
        t.step('make', { c: 'C has no closures. A struct takes a copy along.', cpp: '[n] puts a copy of the number into the backpack.', java: 'Java copies the value of a variable that never changes.', rust: 'move puts a copy of the number into the backpack.' }[lang as string] ?? 'A copy goes into the backpack.')
      }
      S.clear().set('n', m).role('n', 'active')
      t.step('change', `Now n becomes ${m}. ${shares ? 'There is only one n.' : 'The copy knows nothing of it.'}`)
      const out = shares ? m : n
      t.ask({ q: 'show runs now. What does it give?', answer: String(out), wrong: [String(shares ? n : m), 'nothing'] })
      S.clear().push(lang === 'c' ? 'show(s)' : 'show()').gives(out)
      t.print(String(out))
      t.step('call', shares ? `show looks now, not then: ${out}.` : `show looks into its backpack: ${out}.`)
      S.pop().clear()
      t.step('done', shares ? 'It keeps the variable, so later changes count.' : lang === 'cpp' ? 'With [&n] it would use the variable itself.' : lang === 'rust' ? 'Without move it borrows n, and n could not change.' : 'It keeps the value from when it was made.')
    })
  },
}

/* ───────────── Filter, map, reduce ───────────── */

export const pipeline: Algorithm = {
  id: 'pl-fn-pipeline',
  title: 'Filter, map, reduce',
  legend: { active: 'in work now', removed: 'left out' },
  inputs: [{ name: 'xs', label: 'the numbers', type: 'array', default: '1, 2, 3, 4', hint: 'One to five numbers' }],
  random: () => ({ xs: rarr(rint(3, 5), 1, 9).join(', ') }),
  code: {},
  run: (inp) => {
    const xs = nums(inp.xs, [1, 2, 3, 4], 5)
    return trace((t) => {
      // One column for each number, so it can be followed from step to step.
      const G = t.grid('steps', [[...xs], xs.map(() => ''), xs.map(() => '')], { rowLabels: ['xs', 'filter', 'map'] })
      t.step('start', 'Wanted: the even numbers, squared and added up.')
      const kept: number[] = []
      xs.forEach((x, i) => {
        G.clear()
        if (x % 2 === 0) {
          kept.push(i)
          G.set(1, i, x)
          G.role(1, i, 'active')
        } else G.role(0, i, 'removed')
        t.step('filter', x % 2 === 0 ? `${x} is even: it goes on.` : `${x} is odd: it stays behind.`)
      })
      G.clear()
      t.ask({ q: 'Which numbers go on from here?', answer: kept.map((i) => xs[i]).join(', ') || 'none', wrong: [xs.join(', '), xs.filter((x) => x % 2 !== 0).join(', ') || 'none'] })
      const squares: number[] = []
      kept.forEach((i) => {
        G.clear()
        const x = xs[i]
        squares.push(x * x)
        G.set(2, i, x * x)
        G.role(2, i, 'active')
        t.step('map', `${x} becomes ${x * x}. One in, one out.`)
      })
      G.clear()
      const T = t.array('total', [0], { label: 'reduce', inline: true })
      let sum = 0
      if (!squares.length) t.step('reduce', 'Nothing got through, so the start value stays: 0.')
      squares.forEach((x) => {
        T.clear()
        const was = sum
        sum += x
        T.set(0, sum)
        T.role(0, 'active')
        t.step('reduce', `${was} + ${x} = ${sum}. Many become one.`)
      })
      T.clear()
      t.print(String(sum))
      t.step('done', 'Three small steps, each with one job.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, value, lambda, closure, binding, pipeline]
