import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Generics: a mistake found early or late, a type that must be able to
 * compare, which lists fit through a wildcard, and what is left at run time.
 */

const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)

/* ───────────── Early or late ───────────── */

export const early: Algorithm = {
  id: 'pl-java-ge-early',
  title: 'When is the mistake found?',
  blurb: 'A text gets into a list of prices. With a type in the list, that is caught before the program even starts.',
  legend: { active: 'now', removed: 'the mistake shows here' },
  inputs: [{ name: 's', label: 'The list is a', type: 'string', default: 'List', hint: 'List, or List<Integer>' }],
  random: () => ({ s: rint(0, 1) ? 'List<Integer>' : 'List' }),
  code: {},
  run: (inp: Inputs) => {
    const typed = /int/i.test(String(inp.s ?? ''))
    return trace((t) => {
      const A = t.array('p', [40, 25], { label: 'prices', index: false })
      t.step('start', `Two numbers are in. The list is a ${typed ? 'List<Integer>' : 'plain List, without a type'}.`)
      t.ask({ q: 'prices.add("free"): what happens?', answer: typed ? 'It does not compile' : 'It goes in', wrong: [typed ? 'It goes in' : 'It does not compile', 'An exception right there'], why: typed ? 'The compiler knows that only Integers belong in here.' : 'Without a type, a List takes any object.' })
      if (typed) {
        A.push('free')
        A.role(2, 'removed')
        t.step('add', 'A String is no Integer. The compiler stops here, and shows you the line.')
        A.remove(2)
        A.clear()
        t.step('after', 'Nobody ever ran this program. That is the cheapest time to find a mistake.')
        return
      }
      A.push('free')
      A.role(2, 'active')
      t.step('add', 'It goes in. There is a warning from the compiler, but who reads those?')
      for (let i = 0; i < 2; i++) {
        A.clear().role(i, 'active')
        t.step('get', `Much later, somewhere else: (Integer) ${A.get(i)}. Fine.`)
      }
      A.clear().role(2, 'removed')
      t.step('get', '(Integer) "free": ClassCastException. The line that crashes is not the line that is wrong.')
      A.clear()
      t.step('after', 'So never leave out the type.')
    })
  },
}

/* ───────────── A bound ───────────── */

export const bound: Algorithm = {
  id: 'pl-java-ge-bound',
  title: 'max works for all that can compare',
  blurb: 'T extends Comparable<T> means: any type, as long as it has compareTo.',
  legend: { active: 'looked at', best: 'the largest so far' },
  inputs: [
    { name: 's', label: 'T is', type: 'string', default: 'String', hint: 'Integer or String' },
    { name: 'a', label: 'Numbers', type: 'array', default: '3 11 7', maxLen: 5 },
  ],
  random: () => ({ s: rint(0, 1) ? 'Integer' : 'String', a: rarr(4, 1, 30).join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const text = /str/i.test(String(inp.s ?? ''))
    const a = list(inp.a, [3, 11, 7], 5)
    const show = (x: number) => (text ? `"${x}"` : String(x))
    const less = (x: number, y: number) => (text ? String(x) < String(y) : x < y)
    return trace((t) => {
      const A = t.array('xs', a.map(show), { label: text ? 'xs: List<String>' : 'xs: List<Integer>', index: false })
      let best = 0
      const right = a.reduce((m, x, i) => (less(a[m], x) ? i : m), 0)
      const other = a.reduce((m, x, i) => ((text ? a[m] < x : String(a[m]) < String(x)) ? i : m), 0)
      A.role(0, 'best')
      t.step('start', `Java works out T from the list: T is ${text ? 'String' : 'Integer'}. It has compareTo, so it is allowed.`)
      t.ask({ q: 'What will max give?', answer: show(a[right]), wrong: [...new Set([show(a[other]), ...a.map(show)])].filter((x) => x !== show(a[right])).slice(0, 2).concat(new Set(a).size < 2 ? ['nothing'] : []), why: text ? 'Texts compare letter by letter, from the left. "3" is after "11".' : 'Numbers compare by their value.' })
      for (let i = 1; i < a.length; i++) {
        const up = less(a[best], a[i])
        A.clear().role(best, 'best')
        A.role(i, 'active')
        t.step('look', `${show(a[i])}.compareTo(${show(a[best])}): ${up ? 'plus. A new largest.' : 'not plus.'}`)
        if (up) best = i
      }
      A.clear().role(best, 'best')
      t.print(String(a[best]))
      t.step('after', `${show(a[best])}. The same code for every T, and each T brings its own compareTo.`)
    })
  },
}

/* ───────────── Which lists fit? ───────────── */

const KINDS = ['Integer', 'Double', 'Number', 'Object']
const FITS: Record<string, string[]> = { 'List<Number>': ['Number'], 'List<? extends Number>': ['Integer', 'Double', 'Number'], 'List<? super Integer>': ['Integer', 'Number', 'Object'] }

export const fits: Algorithm = {
  id: 'pl-java-ge-fits',
  title: 'Which lists may come in?',
  blurb: 'An Integer is a Number. But a List<Integer> is not a List<Number>, or you could put 3.5 into it.',
  legend: { found: 'fits', removed: 'refused' },
  inputs: [{ name: 's', label: 'The method wants', type: 'string', default: 'List<Number>', hint: 'List<Number>, List<? extends Number>, List<? super Integer>' }],
  random: () => ({ s: Object.keys(FITS)[rint(0, 2)] }),
  code: {},
  run: (inp: Inputs) => {
    const s = String(inp.s ?? '')
    const want = /ext/i.test(s) ? 'List<? extends Number>' : /sup/i.test(s) ? 'List<? super Integer>' : 'List<Number>'
    return trace((t) => {
      const G = t.grid('g', KINDS.map((k) => [`List<${k}>`, '']), { colLabels: ['you have', 'fits?'] })
      t.step('start', want === 'List<Number>' ? 'Exactly a list of Number is wanted.' : want.includes('extends') ? 'Number, or anything below it.' : 'Integer, or anything above it.')
      t.ask({ q: 'May a List<Integer> come in?', answer: want === 'List<Number>' ? 'No' : 'Yes', wrong: [want === 'List<Number>' ? 'Yes' : 'No'], why: want === 'List<Number>' ? 'The method could add 3.5, and your list of Integers would be spoilt.' : 'Integer is inside the range.' })
      KINDS.forEach((k, i) => {
        const ok = FITS[want].includes(k)
        G.clear().set(i, 1, ok ? 'yes' : 'no')
        G.role(i, 1, ok ? 'found' : 'removed')
        t.step('try', `List<${k}>: ${ok ? 'yes.' : 'no.'}`)
      })
      G.clear()
      t.step('after', want === 'List<Number>' ? 'Only an exact match. A wildcard opens the door wider.' : want.includes('extends') ? 'You may read Numbers from it, but add nothing: you don’t know which kind it is.' : 'You may add Integers. But what you read is only known to be an Object.')
    })
  },
}

/* ───────────── Erasure ───────────── */

export const erase: Algorithm = {
  id: 'pl-java-ge-erase',
  title: 'After compiling, T is gone',
  blurb: 'The compiler checks the types, then rubs them out. Where a value comes out, it writes in a cast.',
  legend: { active: 'changed now' },
  inputs: [{ name: 's', label: 'Box of', type: 'string', default: 'String', hint: 'String or Integer' }],
  random: () => ({ s: rint(0, 1) ? 'String' : 'Integer' }),
  code: {},
  run: (inp: Inputs) => {
    const s = /int/i.test(String(inp.s ?? '')) ? 'Integer' : 'String'
    return trace((t) => {
      const G = t.grid('g', [['T', 'T'], [`Box<${s}>`, `Box<${s}>`], ['b.get()', 'b.get()']], { colLabels: ['you write', 'JVM sees'] })
      t.step('start', 'On the left, what you write. On the right, what will be left of it.')
      G.role(0, 1, 'active').set(0, 1, 'Object')
      t.step('field', 'Inside the Box, T becomes Object. There is one class file, for every T.')
      G.clear().set(1, 1, 'Box')
      G.role(1, 1, 'active')
      t.step('type', `Box<${s}> becomes plain Box.`)
      t.ask({ q: `How does get() still give you a ${s}?`, answer: 'The compiler adds a cast', wrong: ['The Box remembers it', 'The JVM guesses it'], why: `It has checked all that went in, so (${s}) can’t fail.` })
      G.clear().set(2, 1, `(${s})`)
      G.role(2, 1, 'active')
      t.step('cast', `At b.get(), the compiler writes a cast to ${s} for you.`)
      G.clear()
      t.step('after', `So while it runs, nobody can ask a Box if it is a Box<${s}>.`)
    })
  },
}

export const algorithms: Algorithm[] = [early, bound, fits, erase]
