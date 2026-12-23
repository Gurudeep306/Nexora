/*
  Nexora Motion, compiler, chapter 6: what the reader makes. Every check is
  exact, and a wrong answer is shown the steps that settle it.
*/
import { afterDot, cut, goto, type Method } from '../grammar.ts'
import { view, type Input } from '../view.ts'
import { showCarry, showCount } from './items.ts'
import { settle, takes } from './power.ts'
import { actsOn, and, build, clash, core, done, gathered, inOrder, list, NAMES, rule, set } from './words.ts'

/** The state of a method's automaton after reading these symbols. */
function walk(rules: string[], method: Method, read: string) {
  const b = build(rules)
  const at = cut(read, b.g.vars).reduce((s, x) => {
    const e = b.auto[method].edges.find((y) => y.from === s && y.on === x)
    if (!e) throw new Error(`no move on ${x}`)
    return e.to
  }, 0)
  return { b, at }
}

interface Cell {
  rules: string[]
  method: Method
  read: string
  on: string
}
const EMPTY = 'empty (an error)'
const BOTH = 'two actions'
export const cell = view<Cell>({
  task: (d) => {
    const { b, at } = walk(d.rules, d.method, d.read)
    const { g } = b
    const items = gathered(b.auto[d.method].states[at])
    const acts = actsOn(b, d.method, at, d.on)
    const name = (a: (typeof acts)[number]) => (a === 'shift' ? 'shift' : a === 'accept' ? 'accept' : `reduce by ${rule(g, g.rules[a - 1])}`)
    const right = !acts.length ? EMPTY : acts.length > 1 ? BOTH : name(acts[0])
    const ends = items.filter((i) => i.n && done(g, i))
    const options = [...new Set(['shift', ...ends.map((i) => name(i.n)), ...(right === 'accept' ? ['accept'] : []), BOTH, EMPTY])]
    return {
      ask: `The parser has read ${d.read}. Its state holds ${and(items.map((i) => core(g, i)))}. What is in its ${NAMES[d.method]} row under ${d.on}?`,
      clue: `Is there a dot before ${d.on}? Then: is ${d.on} in FOLLOW of the finished item's left side?`,
      gaps: [{ key: 'cell', label: `ACTION under ${d.on}`, options }],
      answer: { cell: right },
      check: ({ cell }) => {
        const shift = items.some((i) => afterDot(g, i) === d.on)
        const why = [shift ? `A dot stands before ${d.on}, so shift is there.` : `No dot stands before ${d.on}, so no shift.`, ...ends.map((i) => `FOLLOW(${g.rules[i.n - 1].lhs}) = ${set(g.follow[g.rules[i.n - 1].lhs])}${g.follow[g.rules[i.n - 1].lhs].has(d.on) ? ` holds ${d.on}, so the reduce is there` : ` does not hold ${d.on}, so no reduce`}.`)].join(' ')
        return { ok: cell === right, say: `${cell === right ? 'Right. ' : ''}${why}` }
      },
    }
  },
})

interface Looks {
  rules: string[]
  read: string
}
const tokens = (s: string) => inOrder(s.split(/[\s,/]+/).filter(Boolean)).join(' ')
export const looks = view<Looks>({
  task: (d) => {
    const b = build(d.rules)
    const path = cut(d.read, b.g.vars)
    const state = path.reduce((s, x) => goto(b.g, s, x), b.auto.lr1.states[0])
    const items = gathered(state).filter((i) => i.n)
    const answer = Object.fromEntries(items.map((i, k) => [`i${k}`, list(i.looks)]))
    return {
      ask: `${d.rules.join(', ')}. Write the lookaheads of each item ${path.length ? `after reading ${path.join(' ')}` : 'of state 0'}, with spaces between them.`,
      clue: 'For each variable behind a dot ask: what comes right after it in that item? If nothing does, copy the lookahead of that item.',
      gaps: items.map((i, k) => ({ key: `i${k}`, label: core(b.g, i), max: 16 })),
      answer,
      check: (given: Input) => {
        const wrong = items.findIndex((_, k) => tokens(given[`i${k}`] ?? '') !== answer[`i${k}`])
        if (wrong < 0) return { ok: true, say: 'Right, every one of them.' }
        return { ok: false, say: `Not yet: look at ${core(b.g, items[wrong])} again. Here is how the lookaheads travel.`, show: showCarry(b, path) }
      },
    }
  },
})

export const states = view<{ rules: string[] }>({
  task: (d) => {
    const b = build(d.rules)
    const n = { slr: b.auto.lr0.states.length, lalr: b.auto.lalr.states.length, lr1: b.auto.lr1.states.length }
    return {
      ask: `${d.rules.join(', ')}. How many states has each parser?`,
      clue: 'Build the LR(0) sets first. Then look for a state that can be entered with two different lookaheads.',
      gaps: (['slr', 'lalr', 'lr1'] as const).map((m) => ({ key: m, label: NAMES[m], max: 3 })),
      answer: { slr: String(n.slr), lalr: String(n.lalr), lr1: String(n.lr1) },
      check: (x: Input) => {
        const bad = (['slr', 'lalr', 'lr1'] as const).filter((m) => Number(x[m]) !== n[m])
        if (!bad.length) return { ok: true, say: `Right: ${n.slr}, ${n.lalr} and ${n.lr1}.` }
        const say = x.slr.trim() !== x.lalr.trim() ? 'SLR(1) and LALR(1) can never differ in this number.' : `${and(bad.map((m) => NAMES[m]))}: not yet.`
        return { ok: false, say: `${say} Watch the states.`, show: showCount(b) }
      },
    }
  },
})

const ALL = ['ll1', 'lr0', 'slr', 'lalr', 'lr1'] as const
export const powers = view<{ rules: string[] }>({
  task: (d) => {
    const b = build(d.rules)
    return {
      ask: `${d.rules.join(', ')}. Which methods take this grammar?`,
      clue: 'Find the states with a finished item and another item. Compare FOLLOW first, then the real lookaheads.',
      gaps: ALL.map((m) => ({ key: m, label: NAMES[m], options: ['yes', 'no'] })),
      answer: Object.fromEntries(ALL.map((m) => [m, takes(b, m) ? 'yes' : 'no'])),
      check: (x: Input) => {
        const wrong = ALL.find((m) => (x[m] === 'yes') !== takes(b, m))
        if (!wrong) return { ok: true, say: 'Right, all five.' }
        const c = wrong === 'll1' ? null : b.bad[wrong][0]
        return { ok: false, say: `${NAMES[wrong]}: ${takes(b, wrong) ? 'it does take the grammar.' : c ? `state ${c.state} on ${c.on} holds ${clash(b.g, c)}.` : 'a cell of its table holds two rules.'} Watch the tests.`, show: settle(b) }
      },
    }
  },
})
