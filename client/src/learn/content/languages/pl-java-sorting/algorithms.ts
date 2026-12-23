import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Comparable and Comparator: the sign that decides, a second question for
 * ties, equal items that keep their order, and a subtraction that runs over.
 */

const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)

/* ───────────── The sign decides ───────────── */

export const sign: Algorithm = {
  id: 'pl-java-so-sign',
  title: 'Sorting asks one question again and again',
  blurb: 'Which of two goes first? compareTo answers with a sign: minus for this one, plus for the other.',
  legend: { compare: 'being compared', done: 'in order so far' },
  inputs: [{ name: 'a', label: 'Marks', type: 'array', default: '7 3 9 5', maxLen: 5 }],
  random: () => ({ a: rarr(4, 1, 20).join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [7, 3, 9, 5], 5)
    return trace((t) => {
      const A = t.array('a', a, { label: 'marks', index: false })
      let asked = false
      t.step('start', 'sort knows nothing about marks. It has to ask, two at a time.')
      for (let i = 1; i < a.length; i++) {
        for (let j = i; j > 0; j--) {
          const x = A.get(j) as number
          const y = A.get(j - 1) as number
          A.clear()
          A.role(j, 'compare').role(j - 1, 'compare')
          const s = Math.sign(x - y)
          if (!asked) t.ask({ q: `${x} is asked about ${y}. Which sign comes back?`, answer: s < 0 ? 'Minus' : s > 0 ? 'Plus' : 'Zero', wrong: ['Minus', 'Plus', 'Zero'].filter((w) => w !== (s < 0 ? 'Minus' : s > 0 ? 'Plus' : 'Zero')), why: 'Minus: this one goes first. Plus: the other one. Zero: a tie.' })
          asked = true
          t.step('ask', `${x} against ${y}: ${s < 0 ? `minus. ${x} goes first, so they swap` : s ? 'plus. They stay' : 'zero. They stay'}.`)
          if (s >= 0) break
          A.swap(j, j - 1)
        }
      }
      A.clear()
      a.forEach((_, i) => A.role(i, 'done'))
      t.step('after', 'All in order. (The real sort asks the same question, but fewer times.)')
    })
  },
}

/* ───────────── Then compare the name ───────────── */

const NAMES = ['Zoya', 'Asha', 'Ravi']

export const then: Algorithm = {
  id: 'pl-java-so-then',
  title: 'The second question is for ties only',
  blurb: 'comparingInt looks at the marks. thenComparing is asked only if they are the same.',
  legend: { compare: 'being compared', done: 'in order' },
  inputs: [{ name: 'a', label: 'Marks of Zoya, Asha, Ravi', type: 'array', default: '7 7 4', maxLen: 3 }],
  random: () => {
    const x = rint(1, 9)
    return { a: [x, rint(0, 1) ? x : rint(1, 9), rint(0, 1) ? x : rint(1, 9)].join(' ') }
  },
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [7, 7, 4], 3)
    const rows = NAMES.map((n, i) => [n, a[i] ?? 0] as [string, number])
    return trace((t) => {
      const G = t.grid('g', rows.map(([n, m]) => [m, n]), { colLabels: ['marks', 'name'] })
      const cur = [...rows]
      let asked = false
      t.step('start', 'Three students. The marks come first, then the name.')
      for (let i = 1; i < cur.length; i++) {
        for (let j = i; j > 0; j--) {
          const [n1, m1] = cur[j]
          const [n2, m2] = cur[j - 1]
          G.clear().role(j, 0, 'compare')
          G.role(j - 1, 0, 'compare')
          const tie = m1 === m2
          if (!asked) t.ask({ q: `${m1} against ${m2}. Will the names be looked at?`, answer: tie ? 'Yes' : 'No', wrong: [tie ? 'No' : 'Yes'], why: tie ? 'It is a tie, so the next question is asked.' : 'The marks have decided. The rest is skipped.' })
          asked = true
          let first = m1 < m2
          t.step('marks', tie ? `${m1} and ${m2}: a tie. Next question.` : `${m1} and ${m2}: decided. ${first ? 'They swap.' : 'They stay.'}`)
          if (tie) {
            G.clear().role(j, 1, 'compare')
            G.role(j - 1, 1, 'compare')
            first = n1 < n2
            t.step('name', `${n1} and ${n2}: ${first ? `${n1} goes first, so they swap.` : 'they stay.'}`)
          }
          if (!first) break
          ;[cur[j], cur[j - 1]] = [cur[j - 1], cur[j]]
          cur.forEach(([n, m], r) => {
            G.set(r, 0, m)
            G.set(r, 1, n)
          })
        }
      }
      G.clear()
      cur.forEach((_, r) => G.role(r, 0, 'done').role(r, 1, 'done'))
      t.step('after', 'By marks, and within the same marks by name.')
    })
  },
}

/* ───────────── Stable ───────────── */

export const stable: Algorithm = {
  id: 'pl-java-so-stable',
  title: 'Equal ones stay in their order',
  blurb: 'The list is in order of arrival. Sorting by number leaves equal numbers as they came.',
  legend: { active: 'goes down now', dim: 'has gone' },
  inputs: [{ name: 'a', label: 'Numbers of A, B, C …', type: 'array', default: '2 1 2 1 3', maxLen: 5 }],
  random: () => ({ a: Array.from({ length: 5 }, () => rint(1, 3)).join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [2, 1, 2, 1, 3], 5)
    const card = a.map((x, i) => `${'ABCDE'[i]}${x}`)
    const order = a.map((_, i) => i).sort((p, q) => a[p] - a[q] || p - q)
    return trace((t) => {
      const G = t.grid('g', [card, a.map(() => '')], { rowLabels: ['before', 'after'] })
      t.step('start', `${card.join(', ')}: a letter for who came when, and a number.`)
      const tie = order.findIndex((p, i) => i + 1 < order.length && a[p] === a[order[i + 1]])
      order.forEach((from, to) => {
        G.clear()
        order.slice(0, to).forEach((p) => G.role(0, p, 'dim'))
        if (to === Math.max(0, tie)) t.ask({ q: tie < 0 ? 'Which one comes first?' : `Two or more have a ${a[from]}. Which comes first?`, answer: card[from], wrong: order.filter((p) => p !== from).slice(0, 2).map((p) => card[p]).concat(a.length < 2 ? ['none'] : []), why: 'The one that stood further left before.' })
        G.set(1, to, card[from])
        G.role(1, to, 'active')
        t.step('move', `${card[from]}: ${to && a[order[to - 1]] === a[from] ? `the same number as ${card[order[to - 1]]}, and it stood behind it` : `the first with a ${a[from]}`}.`)
      })
      G.clear()
      t.step('after', 'That is what stable means. So you can sort by name first, then by number.')
    })
  },
}

/* ───────────── a - b runs over ───────────── */

const big = (v: unknown, d: number) => Math.max(-2147483648, Math.min(2147483647, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

export const minus: Algorithm = {
  id: 'pl-java-so-minus',
  title: 'a - b, and the sign is wrong',
  blurb: 'As a quick compare, a - b looks fine. But an int holds only about ±2.1 billion.',
  legend: { active: 'worked out', removed: 'wrong' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '2000000000', min: -2147483648, max: 2147483647 },
    { name: 'b', label: 'b', type: 'number', default: '-2000000000', min: -2147483648, max: 2147483647 },
  ],
  random: () => (rint(0, 2) ? { a: String(rint(11, 21) * 1e8), b: String(-rint(11, 21) * 1e8) } : { a: String(rint(1, 99)), b: String(rint(1, 99)) }),
  code: {},
  run: (inp: Inputs) => {
    const a = big(inp.a, 2e9)
    const b = big(inp.b, -2e9)
    return trace((t) => {
      const G = t.grid('g', [[a], [b], [''], ['']], { rowLabels: ['a', 'b', 'exactly', 'as an int'] })
      const real = a - b
      const got = real | 0
      const bad = Math.sign(real) !== Math.sign(got)
      t.step('start', `Who is larger? ${a > b ? 'a' : a < b ? 'b' : 'Neither'}, as anyone can see.`)
      G.set(2, 0, real)
      G.role(2, 0, 'active')
      t.step('real', `On paper, a - b is ${real}. ${Math.abs(real) > 2147483647 ? 'An int can’t hold that.' : 'That fits into an int.'}`)
      t.ask({ q: 'Which sign will the int have?', answer: got < 0 ? 'Minus' : got > 0 ? 'Plus' : 'It is zero', wrong: ['Minus', 'Plus'].filter((w) => w !== (got < 0 ? 'Minus' : got > 0 ? 'Plus' : '')), why: bad ? 'It runs over the end, and comes back in at the other side.' : 'Nothing runs over, so the sign is right.' })
      G.clear().set(3, 0, got)
      G.role(3, 0, bad ? 'removed' : 'active')
      t.print(String(got))
      t.step('int', bad ? `The int is ${got}. The sign is wrong, so the sort is told a lie.` : `The int is ${got}. Right, this time.`)
      G.clear()
      t.step('after', `Integer.compare(a, b) gives ${Math.sign(real)}. It compares, and never subtracts.`)
    })
  },
}

export const algorithms: Algorithm[] = [sign, then, stable, minus]
