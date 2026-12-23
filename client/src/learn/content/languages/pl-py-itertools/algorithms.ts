import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * itertools and functools: numbers made on demand, every pair once, runs of
 * equal items, and calls that are answered from memory.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const letters = (v: unknown, d: string, max: number) => String(v ?? '').replace(/[^a-z0-9]/gi, '').slice(0, max) || d

/* ───────────── On demand ───────────── */

export const demand: Algorithm = {
  id: 'pl-py-itt-lazy',
  title: 'An endless supply, and three taken',
  blurb: 'count never ends. islice asks it only as often as it needs to.',
  legend: { active: 'made just now', done: 'handed on' },
  inputs: [
    { name: 'a', label: 'Start', type: 'number', default: '5', min: 0, max: 50 },
    { name: 's', label: 'Step', type: 'number', default: '5', min: 1, max: 20 },
    { name: 'n', label: 'Take', type: 'number', default: '3', min: 1, max: 4 },
  ],
  random: () => ({ a: String(rint(0, 20)), s: String(rint(1, 10)), n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, 5, 0, 50)
    const s = num(inp.s, 5, 1, 20)
    const n = num(inp.n, 3, 1, 4)
    return trace((t) => {
      const S = t.calls('s')
      S.object('c', 'count', { next: a }).object('i', 'islice', { left: n })
      const O = t.array('o', [], { label: 'the list', index: false, dense: true, capacity: n })
      t.step('start', `Two small objects. count knows its next number, islice how many it may still take.`)
      for (let k = 0; k < n; k++) {
        const x = a + k * s
        if (k === 1 || n === 1) t.ask({ q: 'How many numbers has count made by the end?', answer: String(n), wrong: [String(n + 1), String(n * 2), 'Endlessly many'], why: 'It makes one each time someone asks, and islice asks no more often than it needs to.' })
        S.clear()
        S.put('c', 'next', x + s).put('i', 'left', n - k - 1)
        S.clear()
        S.put('c', 'next', x + s, 'active')
        O.clear()
        for (let j = 0; j < k; j++) O.role(j, 'done')
        O.push(x)
        t.step('ask', `list asks islice, and islice asks count: ${x}. count gets ready for ${x + s}.`)
      }
      S.clear()
      O.clear()
      t.print(`[${O.values().join(', ')}]`)
      t.step('after', `islice has none left and says stop. count waits at ${a + n * s}, and nobody asks.`)
    })
  },
}

/* ───────────── Every pair once ───────────── */

export const pairs: Algorithm = {
  id: 'pl-py-itt-pairs',
  title: 'Every pair, once',
  blurb: 'combinations takes the first of a pair, then only partners that stand further right.',
  legend: { compare: 'this pair', dim: 'has met everyone' },
  inputs: [{ name: 'w', label: 'Players', type: 'string', default: 'ABCD', hint: '2 to 4 letters' }],
  random: () => ({ w: 'ABCD'.slice(0, rint(3, 4)) }),
  code: {},
  run: (inp) => {
    let w = [...new Set(letters(inp.w, 'ABCD', 4))]
    if (w.length < 2) w = ['A', 'B', 'C', 'D']
    const n = w.length
    const total = (n * (n - 1)) / 2
    return trace((t) => {
      const A = t.array('a', w, { label: 'players', index: false })
      const O = t.array('o', [], { label: 'matches', index: false, capacity: total })
      t.step('start', `${n} players. Each should play each other once.`)
      let k = 0
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          A.clear()
          for (let d = 0; d < i; d++) A.role(d, 'dim')
          A.role(i, 'compare').role(j, 'compare')
          O.push(w[i] + w[j])
          k++
          t.step('pair', j === i + 1 && i ? `${w[i - 1]} has met everyone. Now ${w[i]}, with ${w[j]}.` : `${w[i]} with ${w[j]}.`)
          if (i === 0 && j === n - 1 && n > 2) t.ask({ q: `${w[0]} is through. How many pairs start with ${w[1]}?`, answer: String(n - 2), wrong: [String(n - 1), String(n)], why: `${w[1]}${w[0]} would be the match ${w[0]}${w[1]} again, so only partners to the right count.` })
          else if (n === 2) t.ask({ q: `Does ${w[1]}${w[0]} come, too?`, answer: 'No', wrong: ['Yes'], why: 'It is the same match.' })
        }
      A.clear()
      t.step('after', `${total} match${total === 1 ? '' : 'es'}: ${n} · ${n - 1} / 2.`)
    })
  },
}

/* ───────────── Runs ───────────── */

export const runs: Algorithm = {
  id: 'pl-py-itt-runs',
  title: 'A new group at each change',
  blurb: 'groupby never looks back. It only asks whether the next item is like the one before.',
  legend: { compare: 'compared', window: 'one group' },
  inputs: [{ name: 'w', label: 'Text', type: 'string', default: 'aabba', hint: 'up to 6 letters' }],
  random: () => ({ w: Array.from({ length: rint(5, 6) }, () => 'ab'[rint(0, 1)]).join('') }),
  code: {},
  run: (inp) => {
    const w = [...letters(inp.w, 'aabba', 6)]
    const all: { k: string; from: number; to: number }[] = []
    w.forEach((c, i) => (all.length && all[all.length - 1].k === c ? (all[all.length - 1].to = i) : all.push({ k: c, from: i, to: i })))
    const kinds = new Set(w).size
    return trace((t) => {
      const A = t.array('a', w, { label: 'the text', index: false })
      const O = t.array('o', [], { label: 'groups', index: false, dense: true, capacity: all.length })
      t.step('start', 'groupby reads from left to right.')
      all.forEach((g, n) => {
        A.clear()
        A.role(g.to, 'compare')
        if (g.to + 1 < w.length) A.role(g.to + 1, 'compare')
        O.clear()
        O.push(`${g.k}${g.to - g.from + 1}`)
        O.role(n, 'active')
        t.print(`${g.k} ${g.to - g.from + 1}`)
        const size = g.to - g.from + 1
        t.step('group', `${size === 1 ? `One ${g.k}` : `${size} times ${g.k}`}. ${g.to + 1 < w.length ? `Then comes ${w[g.to + 1]}, so the group ends.` : 'Then the text is over.'}`)
        if (n === 0) t.ask({ q: `How many groups will "${w.join('')}" have?`, answer: String(all.length), wrong: [String(kinds), String(w.length), String(all.length + 1)].filter((x) => x !== String(all.length)), why: 'Each change starts a new group, even for a letter that came before.' })
      })
      A.clear()
      O.clear()
      t.step('after', all.length > kinds ? `${all.length} groups for ${kinds} letters. For one group per letter, sort first.` : 'Equal letters stood together, so each has one group.')
    })
  },
}

/* ───────────── Answered from memory ───────────── */

export const cached: Algorithm = {
  id: 'pl-py-itt-cache',
  title: 'Never work out the same thing twice',
  blurb: 'cache keeps each answer. A second call with the same number does not run the function.',
  legend: { active: 'called now', done: 'worked out', pick: 'from the cache' },
  inputs: [{ name: 'n', label: 'fib of', type: 'number', default: '4', min: 2, max: 5 }],
  random: () => ({ n: String(rint(3, 4)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 4, 2, 5)
    const f = [0, 1, 1, 2, 3, 5]
    const plain = [1, 1, 3, 5, 9, 15]
    return trace((t) => {
      const T = t.tree('t')
      const known = new Set<number>()
      let worked = 0
      let hits = 0
      const root = T.node(`f(${n})`)
      T.setRoot(root)
      T.role(root, 'active')
      t.step('call', `fib(${n}) is not in the cache, so the function runs.`)
      const go = (id: string, k: number) => {
        worked++
        if (k > 1)
          [k - 1, k - 2].forEach((c, side) => {
            const kid = T.node(`f(${c})`)
            T.setChild(id, side, kid)
            if (known.has(c)) {
              if (!hits) t.ask({ q: `fib(${c}) is needed again. Does the function run?`, answer: 'No', wrong: ['Yes'], why: 'Its answer is in the cache since the first time.' })
              hits++
              T.keep('done').role(kid, 'pick').set(kid, f[c])
              t.step('hit', `fib(${c}) was asked before. The cache says ${f[c]}, and nothing runs.`)
              T.role(kid, 'done')
            } else {
              T.keep('done').role(kid, 'active')
              if (c > 1) t.step('call', `fib(${c}) is new, so the function runs.`)
              go(kid, c)
            }
          })
        known.add(k)
        T.keep('done').role(id, 'done').set(id, f[k])
        if (k > 1) t.step('keep', `fib(${k}) is ${f[k]}. The cache keeps it.`)
        else t.step('base', `fib(${k}) is ${f[k]}, and the cache keeps it.`)
      }
      go(root, n)
      t.print(String(f[n]))
      t.step('after', `The function ran ${worked} times. Without the cache it would be ${plain[n]}. For fib(30): 31 and 2,692,537.`)
    })
  },
}

export const algorithms: Algorithm[] = [demand, pairs, runs, cached]
