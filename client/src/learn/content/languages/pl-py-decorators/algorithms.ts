import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Decorators: a name that points to a wrapper, arguments that travel through it,
 * the extra call with parameters, and two of them on one function.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const word = (v: unknown, d: string) => String(v ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || d

/* ───────────── The name moves ───────────── */

export const wrap: Algorithm = {
  id: 'pl-py-dec-wrap',
  title: 'The name moves to the wrapper',
  blurb: '@loud replaces the function by a new one, and the new one remembers the old one.',
  legend: { active: 'now', write: 'new' },
  inputs: [{ name: 'w', label: 'hello gives', type: 'string', default: 'hi', hint: 'up to 6 letters' }],
  random: () => ({ w: ['hi', 'namo', 'hey'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const w = word(inp.w, 'hi')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('h', 'def hello', { gives: `'${w}'` }).ref('hello', 'h')
      t.step('def', 'First, def makes the function as always. The name hello points to it.')
      S.clear()
      S.push('loud').ref('f', 'h').role('f', 'active')
      t.step('call', '@loud then calls loud(hello). In there, the function is called f.')
      S.clear()
      S.object('w', 'def wrapper', { f: '·' }).aim('w', 'f', 'h')
      S.clear()
      S.givesRef('w')
      t.step('make', 'loud makes a new function, wrapper, which remembers f, and gives it back.')
      S.pop().clear()
      S.ref('hello', 'w').role('hello', 'active')
      t.step('name', 'The result gets the old name. Now hello points to wrapper.')
      t.ask({ q: 'What runs first when you write hello()?', answer: 'wrapper', wrong: ['The old hello', 'loud'], why: 'The name points to wrapper now. loud was done long ago.' })
      S.clear()
      S.push('wrapper')
      S.push('hello (old)').gives(`'${w}'`, 'done')
      t.step('inner', `hello() runs wrapper, and wrapper calls f, the old one: '${w}'.`)
      S.pop()
      S.gives(`'${w.toUpperCase()}!'`, 'done')
      t.print(`${w.toUpperCase()}!`)
      t.step('after', `wrapper makes ${w.toUpperCase()}! out of it. Nobody who calls hello had to change anything.`)
    })
  },
}

/* ───────────── Arguments go through ───────────── */

export const args: Algorithm = {
  id: 'pl-py-dec-args',
  title: 'Whatever comes in goes on',
  blurb: '*args and **kwargs collect all arguments, and hand them on unchanged.',
  legend: { active: 'travelling', done: 'arrived' },
  inputs: [
    { name: 'a', label: 'Price', type: 'number', default: '20', min: 0, max: 999 },
    { name: 'n', label: 'Count', type: 'number', default: '3', min: 0, max: 99 },
  ],
  random: () => ({ a: String(rint(1, 20) * 5), n: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, 20, 0, 999)
    const n = num(inp.n, 3, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      t.step('start', 'The wrapper does not know which function it will get, nor which arguments.')
      S.push('wrapper', { args: `(${a},)`, kwargs: `{'n': ${n}}` })
      S.role('args', 'active')
      t.step('pack', `total(${a}, n=${n}): what has no name goes into args, the rest into kwargs.`)
      S.clear()
      t.print('total')
      t.step('before', 'Now the wrapper can do its own part: it writes down who is called.')
      t.ask({ q: 'It calls f(*args, **kwargs). What does total get?', answer: `${a} and n=${n}`, wrong: ['A tuple and a dict', `Only ${a}`], why: 'The stars unpack them again, exactly as they came.' })
      S.push('total', { price: a, n })
      S.role('price', 'done')
      t.step('unpack', `The stars take both apart again. total gets ${a} and ${n}, as if nobody stood between.`)
      S.clear()
      S.gives(a * n, 'done')
      t.step('result', `total gives ${a} · ${n} = ${a * n}.`)
      S.pop()
      S.gives(a * n, 'done')
      t.step('back', 'The wrapper must hand it on with return. Forget it, and None comes out.')
      S.pop()
      S.clear()
      t.print(String(a * n))
      t.step('after', 'This pattern fits every function there is.')
    })
  },
}

/* ───────────── With parameters ───────────── */

export const params: Algorithm = {
  id: 'pl-py-dec-params',
  title: 'One more floor',
  blurb: '@repeat(3) is a call. It gives back the real decorator, which then gets the function.',
  legend: { active: 'running now', done: 'finished', write: 'new' },
  inputs: [{ name: 'k', label: 'Times', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ k: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const k = num(inp.k, 3, 1, 4)
    return trace((t) => {
      const G = t.grid('g', [[`n = ${k}`, ''], ['f = knock', ''], ['no arguments', '']], { rowLabels: ['repeat', 'deco', 'wrapper'], colLabels: ['gets', 'gives'] })
      const O = t.array('o', [], { label: 'printed', index: false, capacity: k })
      G.role(0, 0, 'active')
      t.step('one', `@repeat(${k}) is a normal call first. repeat gets the number, not the function.`)
      G.clear()
      G.set(0, 1, 'deco')
      G.role(0, 1, 'write')
      t.step('two', 'It gives back deco. That is the real decorator.')
      G.clear()
      G.role(1, 0, 'active')
      t.ask({ q: 'What does deco give back?', answer: 'wrapper', wrong: ['knock', `${k}`], why: 'As every decorator: a new function that takes the place of the old one.' })
      G.set(1, 1, 'wrapper')
      t.step('three', 'deco gets the function knock, and gives back wrapper. The name knock points to it.')
      for (let i = 0; i < k; i++) {
        G.clear()
        O.clear()
        G.role(2, 0, 'dim')
        O.push('knock')
        O.role(i, 'active')
        t.print('knock')
        t.step('run', i ? `Time ${i + 1} of ${k}.` : `knock() runs wrapper. It knows f and n, and calls f. Time 1 of ${k}.`)
      }
      G.clear()
      O.clear()
      t.step('after', 'Three functions inside each other: the setting, the function, the call.')
    })
  },
}

/* ───────────── Two on one ───────────── */

export const stack: Algorithm = {
  id: 'pl-py-dec-stack',
  title: 'From the inside out',
  blurb: 'The decorator closest to the function goes on first. The top one ends up outside.',
  legend: { window: 'wrapped so far', write: 'put on now' },
  inputs: [
    { name: 'o', label: 'Order, top first', type: 'text', default: 'bold star', hint: 'bold star or star bold' },
    { name: 'w', label: 'Word', type: 'string', default: 'tea', hint: 'up to 6 letters' },
  ],
  random: () => ({ o: ['bold star', 'star bold'][rint(0, 1)], w: ['tea', 'bus', 'moon'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const top = /^\s*star/i.test(String(inp.o ?? '')) ? 'star' : 'bold'
    const low = top === 'star' ? 'bold' : 'star'
    const w = word(inp.w, 'tea')
    const f: Record<string, (s: string[]) => string[]> = { bold: (s) => ['<b>', ...s, '</b>'], star: (s) => ['*', ...s, '*'] }
    const one = f[low]([w])
    const two = f[top](one)
    return trace((t) => {
      const A = t.array('a', [' ', ' ', w, ' ', ' '], { label: 'what word() gives', index: false })
      t.step('start', `Without decorators, word() gives ${w}.`)
      A.set(1, one[0])
      A.set(3, one[2])
      A.clear()
      A.range([{ from: 1, to: 3, role: 'window', label: low }])
      t.step('low', `First the lower one, @${low}, wraps the function: ${one.join('')}.`)
      t.ask({ q: `Now @${top} on top. What comes out?`, answer: two.join(''), wrong: [f[low](f[top]([w])).join('')], why: 'The top one wraps what is already wrapped.' })
      A.set(0, two[0])
      A.set(4, two[4])
      A.clear()
      A.range([{ from: 0, to: 4, role: 'window', label: top }])
      t.step('top', `Then @${top} goes around all of it.`)
      A.clear()
      A.range([])
      t.print(two.join(''))
      t.step('after', `The same as ${top}(${low}(word)). Read it from the inside.`)
    })
  },
}

export const algorithms: Algorithm[] = [wrap, args, params, stack]
