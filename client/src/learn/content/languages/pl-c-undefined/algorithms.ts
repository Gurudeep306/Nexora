import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Undefined behaviour: a sum the compiler may assume never overflows, asking
 * for room before adding, two orders for one line, and a check that is
 * removed because of the line above it.
 */

const MAX = 2147483647
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]

/* ───────────── What the compiler may assume ───────────── */

export const assume: Algorithm = {
  id: 'pl-c-und-assume',
  title: 'Is x + 1 larger than x?',
  blurb: `An int ends at ${MAX}. What comes after it, the C standard does not say.`,
  legend: { active: 'happens now' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: String(MAX), min: 0, max: MAX }],
  random: () => ({ x: String(pick([MAX, 5, 100])) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, MAX, 0, MAX)
    const end = x === MAX
    return trace((t) => {
      const A = t.array('a', ['y > x'], { index: false })
      t.step('start', `next hands back 1 if y is larger than x. x is ${x}.`)
      A.set(0, 'x + 1 > x')
      A.role(0, 'active')
      t.step('y', 'y is x + 1. So this is the question.')
      t.ask({ q: 'A clever compiler looks at x + 1 > x. What may it write instead?', answer: 'always 1', wrong: ['always 0', 'nothing else'], why: 'It may assume that no sum of ints ever goes past the end.' })
      A.set(0, '1')
      t.step('compare', 'Always true, it says, so there is nothing to work out. That is allowed.')
      A.clear().set(0, end ? '0 or 1' : '1')
      A.role(0, 'active')
      t.step('run', end ? `But ${x} + 1 does not fit. Without optimising it became ${-MAX - 1}, and the answer 0. With it, the answer is 1.` : `${x} + 1 is ${x + 1}. Both ways give 1.`)
      A.clear()
      t.step('after', end ? 'Two builds, two answers, and both are right. The program is not.' : 'Below the end, all is well. That is why tests do not find it.')
    }, { snug: true })
  },
}

/* ───────────── Ask for room first ───────────── */

export const room: Algorithm = {
  id: 'pl-c-und-room',
  title: 'Is there room for b?',
  blurb: 'The sum must not be tried out. So ask first how much room is left.',
  legend: { active: 'worked out now', removed: 'too large' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '2147483640', min: 0, max: MAX },
    { name: 'b', label: 'b', type: 'number', default: '10', min: 0, max: MAX },
  ],
  random: () => ({ a: String(MAX - rint(0, 20)), b: String(rint(0, 20)) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, MAX - 7, 0, MAX)
    const b = num(inp.b, 10, 0, MAX)
    const left = MAX - b
    const fits = a <= left
    return trace((t) => {
      const A = t.array('v', [a, left], { index: false })
      A.set(1, '')
      A.ptr('a', 0)
      t.step('start', `a is ${a}, and b is ${b}. Does a + b still fit into an int?`)
      A.set(1, left)
      A.role(1, 'active').ptr('INT_MAX - b', 1)
      t.step('left', `Turn it round: a may be at most INT_MAX - b. That is ${left}, and it always fits.`)
      t.ask({ q: `a is ${a}. May we add?`, answer: fits ? 'yes' : 'no', wrong: [fits ? 'no' : 'yes'], why: fits ? 'a is not larger than that.' : 'a is larger than that.' })
      A.clear().role(0, fits ? 'active' : 'removed')
      t.step('ask', fits ? `${a} is not above ${left}: there is room.` : `${a} is above ${left}: too much by ${a - left}.`)
      t.print(fits ? String(a + b) : 'too large')
      A.clear()
      t.step('after', fits ? `Only now do we add: ${a + b}.` : 'Nothing was added, so nothing went wrong.')
    }, { snug: true })
  },
}

/* ───────────── Two orders for one line ───────────── */

export const order: Algorithm = {
  id: 'pl-c-und-order',
  title: 'a[i] = i++;',
  blurb: 'One line that reads i and changes it. That is undefined: C promises nothing.',
  legend: { write: 'written', active: 'i after the line' },
  inputs: [{ name: 'i', label: 'i', type: 'number', default: '1', min: 0, max: 2 }],
  random: () => ({ i: String(rint(0, 2)) }),
  code: {},
  run: (inp) => {
    const i = num(inp.i, 1, 0, 2)
    return trace((t) => {
      const A = t.array('a', [7, 7, 7, 7], { dense: true })
      A.ptr('i', i)
      t.step('start', `Four 7s, and i is ${i}.`, { i })
      t.ask({ q: `i++ gives ${i}, and i becomes ${i + 1}. In which place is the ${i} stored?`, answer: 'nobody can say', wrong: [`always a[${i}]`, `always a[${i + 1}]`], why: 'One side reads i, the other changes it, and no order is fixed. That is undefined.' })
      A.set(i, i)
      A.role(i, 'write').ptr('i', i + 1)
      t.step('one', `You may see this: a[i] is looked up first, and a[${i}] gets the ${i}.`, { i: i + 1 })
      A.clear().set(i, 7)
      A.set(i + 1, i)
      A.role(i + 1, 'write')
      t.step('two', `Or this: i++ goes first, and a[${i + 1}] gets it. Neither is promised.`, { i: i + 1 })
      A.clear().set(i + 1, 7)
      A.set(i, i)
      A.role(i, 'write')
      t.step('split', `With two lines there is only one way: a[${i}] first, then i goes up.`, { i: i + 1 })
      A.clear()
      t.step('after', 'One change in each line, and nobody has to guess.')
    }, { snug: true })
  },
}

/* ───────────── The check that vanished ───────────── */

export const vanish: Algorithm = {
  id: 'pl-c-und-vanish',
  title: 'The check that vanished',
  blurb: 'Above is what you wrote. Below is what is left after optimising.',
  legend: { active: 'looked at now', removed: 'taken out' },
  inputs: [{ name: 'first', label: 'Check first?', type: 'string', default: 'no', hint: 'yes or no' }],
  random: () => ({ first: pick(['yes', 'no']) }),
  code: {},
  run: (inp) => {
    const good = String(inp.first ?? '').trim().toLowerCase().startsWith('y')
    return trace((t) => {
      const F = t.files('f', [{ id: 'you', name: 'what you wrote' }, { id: 'opt', name: 'what is left' }])
      const parts: [string, string][] = good ? [['c', 'if (!p)'], ['r', 'x = *p']] : [['r', 'x = *p'], ['c', 'if (!p)']]
      parts.forEach(([id, text]) => F.put(id, text, 'you'))
      F.put('e', 'return x', 'you')
      t.step('start', good ? 'First the question, then the reading.' : 'p is read in the first line. The question whether it is null comes after.')
      const show = (id: string, text: string) => F.clear().role(id, 'active').put(`${id}2`, text, 'opt')
      if (good) {
        show('c', 'if (!p)')
        t.step('check', 'p may be null here, so the question must stay.')
        show('r', 'x = *p')
        t.step('read', 'This is reached only when p leads somewhere.')
      } else {
        show('r', 'x = *p')
        t.step('read', 'The compiler notes: p is followed here. With a null pointer that is undefined, so p is not null.')
        t.ask({ q: 'Now it reads if (p == NULL). What does it do?', answer: 'takes it out', wrong: ['warns you', 'moves it up'], why: 'It has just learned that p is not null. So the question is always answered no.' })
        F.clear().role('c', 'removed')
        t.step('check', 'Never true, it thinks, so it takes the check out.')
      }
      if (good) t.ask({ q: 'Is the check still there after optimising?', answer: 'yes', wrong: ['no'], why: 'Nothing before it says that p leads somewhere.' })
      show('e', 'return x')
      t.step('end', good ? 'All three are still there.' : 'Your safety net is gone, without a word.')
      F.clear()
      t.step('after', good ? 'Ask first, then follow.' : 'In 2009 a hole in the Linux kernel looked just like this.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, assume, room, order, vanish]
