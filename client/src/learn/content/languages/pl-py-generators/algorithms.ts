import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Generators: a call that stops halfway and goes on later, a tap that runs dry,
 * a chain in which one value travels at a time, and one that hands on to another.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], n: number) => {
  const a = (Array.isArray(v) ? (v as number[]) : []).map((x) => num(x, 0, -99, 99)).slice(0, n)
  return a.length ? a : d
}

/* ───────────── A call that waits ───────────── */

export const pause: Algorithm = {
  id: 'pl-py-gen-pause',
  title: 'A call that waits for you',
  blurb: 'At yield, the function hands out a value and goes to sleep, with all its variables.',
  legend: { active: 'running', dim: 'asleep', done: 'handed out' },
  inputs: [{ name: 'n', label: 'Start at', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const n0 = num(inp.n, 3, 1, 4)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { g: '·', x: '–' })
      S.object('g', 'the generator', { n: n0, state: 'not started' }).far('g')
      S.ref('g', 'g')
      t.step('make', `down(${n0}) runs nothing at all. It only makes a generator.`)
      let n = n0
      while (n > 0) {
        S.clear()
        S.put('g', 'state', 'running', 'active')
        t.step(n === n0 ? 'first' : 'wake', n === n0 ? 'next(g) starts it. It runs up to the first yield.' : `next(g) wakes it up. It goes on behind the yield: n becomes ${n}.`)
        S.clear()
        S.put('g', 'state', 'asleep', 'dim').set('x', n, 'done')
        t.print(String(n))
        t.step('yield', `yield hands out ${n}, and the function falls asleep right there. n is kept.`)
        n--
        if (n === Math.max(n0 - 1, 0)) t.ask({ q: 'next(g) again. Where does it go on?', answer: 'Behind the yield', wrong: ['At the top of the function', 'At the while'], why: 'It was only asleep. It goes on where it stopped.' })
        S.put('g', 'n', n, 'dim')
      }
      S.clear()
      S.put('g', 'state', 'finished', 'dim')
      t.print('StopIteration')
      t.step('end', 'The loop is over, and so is the function: StopIteration. A for loop ends there quietly.')
    })
  },
}

/* ───────────── Only once ───────────── */

export const dry: Algorithm = {
  id: 'pl-py-gen-once',
  title: 'A tap, not a bucket',
  blurb: 'A generator keeps nothing. What has come out is gone.',
  legend: { active: 'comes out now', dim: 'gone', done: 'added up' },
  inputs: [{ name: 'a', label: 'Numbers', type: 'array', default: '2 3 4', maxLen: 4 }],
  random: () => ({ a: [rint(1, 9), rint(1, 9), rint(1, 9)].join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [2, 3, 4], 4)
    const sq = a.map((x) => x * x)
    const sum = sq.reduce((p, c) => p + c, 0)
    return trace((t) => {
      const A = t.array('a', a, { label: 'a, a list', index: false })
      const G = t.array('g', sq, { label: 'what g will give', index: false })
      sq.forEach((_, i) => G.set(i, '?'))
      G.clear()
      t.step('make', 'Round brackets make a generator. No square has been worked out yet.')
      sq.forEach((v, i) => {
        A.clear().role(i, 'active')
        G.clear()
        for (let k = 0; k < i; k++) G.role(k, 'dim')
        G.set(i, v)
        G.role(i, 'done')
        t.step('one', `sum asks for the next one: ${a[i]} · ${a[i]} = ${v}. It is added and forgotten.`)
      })
      A.clear()
      G.clear()
      sq.forEach((_, k) => G.role(k, 'dim'))
      t.print(String(sum))
      t.step('sum', `The sum is ${sum}. The generator has come to its end.`)
      t.ask({ q: 'sum(g) once more. What comes now?', answer: '0', wrong: sum === 0 ? ['An error'] : [String(sum), 'An error'], why: 'Nothing comes out any more, and the sum of nothing is 0. No error warns you.' })
      t.print('0')
      t.step('again', 'The same g again: nothing is left, so 0. And no error.')
      t.step('after', 'If you need the values twice, make a list. Or make a new generator.')
    })
  },
}

/* ───────────── One at a time through the chain ───────────── */

export const pipe: Algorithm = {
  id: 'pl-py-gen-pipe',
  title: 'One value travels at a time',
  blurb: 'In a chain of generators, the last one pulls. Each value goes all the way before the next one starts.',
  legend: { active: 'on its way', removed: 'dropped', done: 'arrived' },
  inputs: [
    { name: 'a', label: 'Lines', type: 'array', default: '4 -1 7 9 5', maxLen: 6 },
    { name: 'k', label: 'How many are wanted', type: 'number', default: '2', min: 1, max: 4 },
  ],
  random: () => ({ a: Array.from({ length: 5 }, () => rint(-4, 9) || 3).join(' '), k: String(rint(1, 3)) }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [4, -1, 7, 9, 5], 6)
    const k = num(inp.k, 2, 1, 4)
    return trace((t) => {
      const A = t.array('a', a, { label: 'numbers', index: false })
      const O = t.array('o', [], { label: `taken, at most ${k}`, index: false, capacity: k })
      t.step('build', 'Three steps are put together. Nothing has run yet.')
      let used = 0
      let asked = false
      for (let i = 0; i < a.length && O.length < k; i++) {
        A.clear()
        O.clear()
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        used++
        const good = a[i] > 0
        A.role(i, good ? 'active' : 'removed')
        if (good) {
          O.push(a[i] * 10)
          O.role(O.length - 1, 'done')
        }
        t.step(good ? 'pass' : 'drop', good ? `${a[i]} is pulled through all the steps: positive, times 10, taken.` : `${a[i]} is not positive, so it falls out. The next one is pulled.`)
        if (!asked && O.length === k) {
          asked = true
          const rest = a.length - used
          t.ask({ q: 'Enough were taken. How many numbers are never looked at?', answer: String(rest), wrong: [String(rest + 1), rest === 0 ? '2' : '0'], why: 'Nobody pulls any more, so nothing further is done.' })
        }
      }
      A.clear()
      O.clear()
      for (let j = 0; j < used; j++) A.role(j, 'dim')
      t.print(O.values().join(' ') || 'nothing')
      t.step('after', `${used} of ${a.length} were looked at. With lists, every step would have gone through all of them.`)
    })
  },
}

/* ───────────── yield from ───────────── */

export const from: Algorithm = {
  id: 'pl-py-gen-from',
  title: 'Hand on to another one',
  blurb: 'yield from gives out all that another one gives. With it, a generator can call itself.',
  legend: { active: 'here now', done: 'given out' },
  inputs: [{ name: 'a', label: 'Numbers of the tree', type: 'array', default: '5 3 8', maxLen: 5 }],
  random: () => ({ a: [rint(4, 6), rint(1, 3), rint(7, 9)].join(' ') }),
  code: {},
  run: (inp) => {
    const a = [...new Set(list(inp.a, [5, 3, 8], 5))]
    return trace((t) => {
      const T = t.tree('t', { binary: true, label: 'the tree' })
      const id: Record<number, string> = {}
      const kids: Record<number, { l?: number; r?: number }> = {}
      a.forEach((v, i) => {
        kids[v] = {}
        id[v] = T.node(v)
        if (!i) {
          T.setRoot(id[v])
          return
        }
        let p = a[0]
        for (;;) {
          const side = v < p ? 'l' : 'r'
          const next = kids[p][side]
          if (next === undefined) {
            kids[p][side] = v
            T.setChild(id[p], side === 'l' ? 0 : 1, id[v])
            break
          }
          p = next
        }
      })
      const out: number[] = []
      const O = t.array('o', [], { label: 'given out', index: false, capacity: a.length })
      t.step('start', `walk(${a[0]}) starts at the top. Smaller numbers are on the left.`)
      let asked = false
      const paint = (v: number) => {
        T.clear()
        out.forEach((x) => T.role(id[x], 'done'))
        T.role(id[v], 'active')
      }
      const walk = (v: number) => {
        const { l, r } = kids[v]
        O.clear()
        if (l !== undefined) {
          paint(v)
          if (!asked) {
            asked = true
            t.ask({ q: 'Which number is given out first?', answer: String(Math.min(...a)), wrong: [...new Set([a[0], Math.max(...a)])].filter((x) => x !== Math.min(...a)).map(String), why: 'First everything on the left, and there again first the left.' })
          }
          t.step('left', `At ${v}: first yield from everything on the left.`)
          walk(l)
          O.clear()
        }
        paint(v)
        out.push(v)
        O.push(v)
        O.role(out.length - 1, 'done')
        t.step('self', `Now ${v} itself is given out.`)
        if (r !== undefined) walk(r)
      }
      if (kids[a[0]].l === undefined) {
        asked = true
        t.ask({ q: 'Which number is given out first?', answer: String(a[0]), wrong: a.length > 1 ? [String(Math.max(...a))] : ['None'], why: 'There is nothing on its left.' })
      }
      walk(a[0])
      T.clear()
      O.clear()
      t.print(out.join(' '))
      t.step('after', 'Sorted, out of a tree, with one short function.')
    })
  },
}

export const algorithms: Algorithm[] = [pause, dry, pipe, from]
