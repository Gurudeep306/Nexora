/*
  Nexora Motion, compiler, chapter 6: one state at a time. Which token does each
  item act on, where do lookaheads come from, and what happens when two sets
  with the same items are united?
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { actionsOf, afterDot, automaton, closure, coreKey, cut, goto, itemKey, ruleOf, starts, vanishes, type Item } from '../grammar.ts'
import { and, build, clearStage, core, done, gathered, grammars, inOrder, kernel, linesOf, list, NAMES, needGrammars, rule, set, Sheet, type Built, type Named } from './words.ts'
import { view } from '../view.ts'

/* ------------------------------------------------ SLR(1) or not? */

/** The LR(0) states with two actions somewhere: the only ones where SLR(1) can fail. */
const contested = (b: Built) => [...new Set(b.bad.lr0.map((c) => c.state))]

function doubt(b: Built): Lesson {
  const { g } = b
  const M = motion({ id: 'lr-state', eyebrow: 'SLR(1)', title: 'Open the doubtful states' })
  const doubts = contested(b)
  if (!doubts.length) {
    M.array('states', [b.auto.lr0.states.length], { title: 'States, all clear', index: false })
    M.step('No doubtful state', `None of the ${b.auto.lr0.states.length} states mixes a finished item with another one. The grammar is LR(0), so it is SLR(1) as well.`)
    return M.done()
  }
  const bad: string[] = []
  doubts.slice(0, 4).forEach((s, k) => {
    clearStage(M)
    const items = gathered(b.auto.lr0.states[s]).filter((i) => done(g, i) || !g.vars.includes(afterDot(g, i)!))
    const T = new Sheet(M, `s${s}`, ['acts on'], { title: `State ${s}`, wrap: 78 })
    const rows = items.map((i) => T.add(core(g, i), ['']))
    const ends = items.filter((i) => done(g, i)).length
    const wish = ends < items.length ? `${items.length - ends > 1 ? 'Some want' : 'One wants'} to shift, ${ends > 1 ? 'others want' : 'one wants'} to reduce.` : `${ends === 2 ? 'Two' : 'Several'} of them want to reduce.`
    M.step(`State ${s}: ${k ? 'the next doubt' : 'who wants to act?'}`, `Only items with the dot before a token, or at the end, act. ${wish} LR(0) cannot choose.`)
    const on: Record<string, number[]> = {}
    items.forEach((it, r) => {
      M.calm(false)
      const { lhs } = ruleOf(g, it.n)
      const on1 = done(g, it) ? (it.n ? inOrder(g.follow[lhs]) : ['$']) : [afterDot(g, it)!]
      T.set(rows[r], 0, `${done(g, it) ? (it.n ? 'reduce' : 'accept') : 'shift'} ${list(on1)}`).mark(rows[r], 'active')
      for (const t of on1) (on[t] ??= []).push(r)
      M.step(`${core(g, it)}`, done(g, it) ? (it.n ? `The dot is at the end. SLR(1) reduces on FOLLOW(${lhs}) = ${set(on1)}.` : 'The whole start symbol is read: accept on $.') : `The dot stands before the token ${on1[0]}: shift on ${on1[0]}.`)
    })
    M.calm(false)
    const two = Object.entries(on).filter(([, r]) => r.length > 1)
    for (const r of new Set(two.flatMap(([, x]) => x))) T.mark(rows[r], 'error', 0)
    if (!two.length) {
      for (const r of rows) T.mark(r, 'done', 0)
      M.step(`State ${s} is settled`, 'The sets share no token, so the next token always decides.')
      return
    }
    bad.push(String(s))
    const reduces = [...new Set(two.flatMap(([, x]) => x))].filter((r) => done(g, items[r]) && items[r].n)
    // What LALR(1) says in the state with the same items: is the clash real, or only a wide FOLLOW?
    const twin = b.auto.lalr.states.findIndex((x) => coreKey(x) === coreKey(b.auto.lr0.states[s]))
    const real = reduces.map((r) => ({ r, looks: gathered(b.auto.lalr.states[twin]).find((x) => x.n === items[r].n && x.dot === items[r].dot)!.looks }))
    M.step(`Both act on ${and(two.map(([t]) => t))}`, `Two actions for one token: a ${reduces.length > 1 && !two.some(([, x]) => x.some((r) => !done(g, items[r]))) ? 'reduce-reduce' : 'shift-reduce'} conflict. The grammar is not SLR(1).`)
    const clears = !b.bad.lalr.some((c) => c.state === twin)
    M.calm(false)
    for (const x of real) T.set(rows[x.r], 0, `reduce ${list(x.looks)}`).mark(rows[x.r], clears ? 'done' : 'error', 0)
    M.step(clears ? 'FOLLOW was too wide' : 'The clash is real', `In this state only ${and(real.map((x) => `${and(x.looks)} can come after ${ruleOf(g, items[x.r].n).lhs}`))}. ${clears ? 'FOLLOW counted tokens that come after it elsewhere. LALR(1) has no clash here.' : 'Looking at this state alone does not help either.'}`)
  })
  M.calm(false)
  const more = doubts.length > 4 ? ` ${doubts.length - 4} more doubtful states are not shown.` : ''
  if (b.bad.slr.length) M.step('Verdict: not SLR(1)', `One bad state is enough${bad.length ? `, and state ${bad[0]} is one` : ''}.${more}`)
  else M.step('Verdict: SLR(1)', `Every doubtful state was settled by FOLLOW, and the other states never had a choice.${more}`)
  return M.done()
}
export const state = view<{ grammars: Named[] }>({ problems: needGrammars, controls: grammars, make: (_, i) => doubt(build(linesOf(i))) })

/* ------------------------------------------------ lookaheads */

function carry(b: Built, path: string[]): Lesson {
  const { g } = b
  const M = motion({ id: 'lr-closure', eyebrow: 'LR(1) items', title: 'Carry the lookahead' })
  let at = closure(g, [{ n: 0, dot: 0, look: '$' }])
  let read: string[] = []
  for (const x of path) {
    const to = goto(g, at, x)
    if (!to.length) break
    ;[at, read] = [to, [...read, x]]
  }
  const start = kernel(at)
  if (gathered(at).length > 9) throw new Error('This state has more than 9 items. Try a smaller grammar or another state.')
  const T = new Sheet(M, 'items', ['lookahead'], { title: read.length ? `After reading ${read.join(' ')}` : 'State 0', wrap: 78 })
  const rows = new Map(start.map((i) => [`${i.n}.${i.dot}`, T.add(core(g, i), [list(i.looks)])]))
  for (const r of rows.values()) T.mark(r, 'active')
  const lost = read.length < path.length ? ` No item has its dot before ${path[read.length]}, so the walk stops here.` : ''
  M.step(read.length ? 'The dot moved, the lookahead did not' : 'Start with $', `${read.length ? `goto copies every lookahead unchanged over ${read[read.length - 1]}.` : 'After the whole start symbol comes the end of the input.'}${lost}`)
  // Items join with their lookaheads; one that gains a lookahead later passes it on again.
  const have = new Map(start.map((i) => [`${i.n}.${i.dot}`, new Set(i.looks)]))
  const todo = start.map((i) => ({ n: i.n, dot: i.dot, looks: i.looks }))
  while (todo.length) {
    const it = todo.shift()!
    // Take later news about the same item together.
    for (let k = todo.length - 1; k >= 0; k--) if (todo[k].n === it.n && todo[k].dot === it.dot) it.looks = inOrder([...it.looks, ...todo.splice(k, 1)[0].looks])
    const x = afterDot(g, it)
    if (!x || !g.vars.includes(x)) continue
    const rest = ruleOf(g, it.n).rhs.slice(it.dot + 1)
    const born = inOrder(starts(g, rest))
    const passed = vanishes(g, rest) ? it.looks : []
    const looks = inOrder([...born, ...passed])
    let news = 0
    M.calm(false)
    T.mark(rows.get(`${it.n}.${it.dot}`)!, 'focus')
    g.rules.forEach((r, k) => {
      if (r.lhs !== x) return
      const key = `${k + 1}.0`
      const old = have.get(key) ?? new Set<string>()
      const add = looks.filter((t) => !old.has(t))
      if (!add.length) return
      news++
      have.set(key, new Set([...old, ...add]))
      if (!rows.has(key)) rows.set(key, T.add(core(g, { n: k + 1, dot: 0 }), ['']))
      T.set(rows.get(key)!, 0, list(have.get(key)!)).mark(rows.get(key)!, 'active')
      todo.push({ n: k + 1, dot: 0, looks: add })
    })
    if (!news) continue
    const why = !rest.length
      ? `Nothing stands after ${x}, so the item's own lookahead ${set(it.looks)} is passed on.`
      : passed.length
        ? `After ${x} comes ${rest.join(' ')}, which can vanish: FIRST gives ${born.length ? set(born) : 'nothing'}, and ${set(passed)} is passed on too.`
        : g.vars.includes(rest[0])
          ? `After ${x} comes ${rest.join(' ')}, which starts with ${and(born)}. That is the lookahead of every rule of ${x}.`
          : `Right after ${x} stands the token ${rest[0]}. That is the lookahead of every rule of ${x}.`
    M.step(`What comes after ${x}?`, why)
  }
  M.calm(false)
  const n = gathered(at).reduce((k, i) => k + i.looks.length, 0)
  M.step('Nothing new', `${gathered(at).length} items with their lookaheads gathered. Written one lookahead at a time they are ${n} LR(1) items.`)
  return M.done()
}
interface Closure {
  grammars: Named[]
  /** The symbols read before the state is opened, with spaces; "" is state 0. */
  after: string[]
}
export const lookaheads = view<Closure>({
  problems: (d) => [...needGrammars(d), ...(d.after?.length ? [] : ['data.after needs at least one list of symbols; "" is state 0'])],
  controls: (d) => [...grammars(d), { kind: 'text', key: 'after', label: 'Symbols already read', tries: d.after, max: 12, empty: 'State 0' }],
  make: (_, i) => {
    const b = build(linesOf(i))
    return carry(b, cut(i.after, b.g.vars))
  },
})

/* ------------------------------------------------ how many states? */

function slide(b: Built): Lesson {
  const { g } = b
  const full = b.auto.lr1.states
  if (full.length > 14) throw new Error(`CLR(1) needs ${full.length} states here. Use a grammar with at most 14.`)
  const M = motion({ id: 'lr-count', eyebrow: 'Counting states', title: 'Twins slide together' })
  const { parts } = b.auto.lalr
  const order = parts!.flat()
  const first = (i: number) => {
    const k = kernel(full[i])
    return { items: core(g, k[0]) + (k.length > 1 ? ' …' : ''), looks: list(k.flatMap((x) => x.looks)) }
  }
  const T = new Sheet(M, 'states', ['state', 'ahead'], { title: 'Starts from', wrap: 48 })
  const row = new Map(order.map((i) => [i, T.add(first(i).items, [String(i), first(i).looks])]))
  const twins = parts!.filter((p) => p.length > 1)
  M.set({ 'CLR(1)': full.length })
  M.step(`CLR(1): ${full.length} states`, 'One row for each set of LR(1) items, shown by the items it starts from. Rows with the same items stand together.')
  let left = full.length
  for (const p of twins) {
    M.calm(false)
    for (const i of p) T.mark(row.get(i)!, 'focus')
    M.step(`States ${and(p.map(String))} are twins`, `The same items, but the lookaheads are ${and(p.map((i) => set(first(i).looks.split(' '))))}. CLR(1) keeps them apart.`)
    for (const i of p.slice(1)) T.remove(row.get(i)!)
    left -= p.length - 1
    M.calm(false)
    T.set(row.get(p[0])!, 0, p.join('+')).set(row.get(p[0])!, 1, list(p.flatMap((i) => first(i).looks.split(' ')))).mark(row.get(p[0])!, 'active')
    M.set({ 'LALR(1)': left })
    M.step(`${p.join(' and ')} become one`, 'LALR(1) puts them in one state and unites the lookaheads.')
  }
  M.calm(false)
  M.set({ 'LALR(1)': left, 'SLR(1)': b.auto.lr0.states.length })
  M.step(twins.length ? `${left} states are left` : 'No twins at all', twins.length ? `Without lookaheads these are exactly the LR(0) sets. So SLR(1) and LALR(1) have ${left} states and CLR(1) has ${full.length}.` : `No two states share their items, so all three methods have ${left} states.`)
  return M.done()
}
export const count = view<{ grammars: Named[] }>({ problems: needGrammars, controls: grammars, make: (_, i) => slide(build(linesOf(i))) })

/* ------------------------------------------------ merging */

const plus = (p: number[]) => p.join('+')
/** The tokens on which a state does two things, with the core items behind them. */
function clashes(b: Built, items: Item[]) {
  return [...actionsOf(b.g, items, 'lr1')].filter(([, a]) => a.length > 1).map(([t, a]) => ({ t, shift: a.includes('shift'), reduces: a.filter((x): x is number => typeof x === 'number') }))
}
const words = (c: { shift: boolean }) => (c.shift ? 'shift-reduce' : 'reduce-reduce')

/** The grid of one group of twins: a row per item, a column per set, the last one for the united set. */
function laid(M: ReturnType<typeof motion>, b: Built, p: number[], filled: boolean) {
  const { g } = b
  if (p.length > 3) throw new Error(`Here ${p.length} sets become one. Try a grammar where at most 3 do.`)
  clearStage(M)
  const sets = p.map((i) => gathered(b.auto.lr1.states[i]))
  const rows = sets[0]
  const looksOf = (k: number, r: number) => sets[k].find((x) => x.n === rows[r].n && x.dot === rows[r].dot)!.looks
  const G = M.grid(`g${p[0]}`, rows.map((_, r) => [...p.map((_, k) => list(looksOf(k, r))), filled ? list(p.flatMap((_, k) => looksOf(k, r))) : '']), { title: 'Lookaheads', rowHeads: rows.map((x) => core(g, x)), colHeads: [...p.map(String), plus(p)] })
  G.s.textMode = 'wrap'
  G.s.wrapMax = 32
  return { G, rows, looksOf }
}

/** Two small CLR(1) sets with a finished item in common that are not twins. */
function almost(b: Built): [number, number] | undefined {
  const sets = b.auto.lr1.states.map((s) => gathered(s))
  for (let i = 0; i < sets.length; i++)
    for (let j = i + 1; j < sets.length; j++)
      if (sets[i].length < 6 && sets[j].length < 6 && coreKey(b.auto.lr1.states[i]) !== coreKey(b.auto.lr1.states[j]) && sets[i].some((x) => x.n && done(b.g, x) && sets[j].some((y) => y.n === x.n && y.dot === x.dot))) return [i, j]
}

function unite(b: Built): Lesson {
  const { g } = b
  const M = motion({ id: 'lr-merge', eyebrow: 'CLR(1) to LALR(1)', title: 'Lay the sets over each other' })
  const { parts, states } = b.auto.lalr
  const twins = parts!.map((p, i) => ({ p, i })).filter((x) => x.p.length > 1)
  if (!twins.length) {
    // The nearest miss: two sets that share a finished item and still differ in another one.
    const near = almost(b)
    if (near) {
      const [i, j] = near
      const have = [i, j].map((x) => gathered(b.auto.lr1.states[x]))
      const all = [...have[0], ...have[1].filter((y) => !have[0].some((x) => x.n === y.n && x.dot === y.dot))]
      const G = M.grid('near', all.map((x) => have.map((h) => list(h.find((y) => y.n === x.n && y.dot === x.dot)?.looks ?? []))), { title: 'Lookaheads', rowHeads: all.map((x) => core(g, x)), colHeads: [String(i), String(j)] })
      ;[G.s.textMode, G.s.wrapMax] = ['wrap', 32]
      const share = all.findIndex((x) => have.every((h) => h.some((y) => y.n === x.n && y.dot === x.dot)))
      const lone = all.findIndex((x) => !have.every((h) => h.some((y) => y.n === x.n && y.dot === x.dot)))
      const without = have[0].some((y) => y.n === all[lone].n && y.dot === all[lone].dot) ? j : i
      G.mark(share, 0, 'focus').mark(share, 1, 'focus')
      M.step(`States ${i} and ${j} look alike`, `Both hold ${core(g, all[share])}, with its lookaheads in the cells. Are they twins?`)
      M.calm(false)
      G.mark(lone, without === i ? 0 : 1, 'error')
      M.step('One item is missing', `State ${without} has no ${core(g, all[lone])}. Twins must agree in every item, so these two stay apart.`)
      M.calm(false)
      clearStage(M)
    }
    const none = new Sheet(M, 'none', ['states'])
    for (const [name, n] of [['CLR(1)', full(b)], ['LALR(1)', states.length]] as const) none.add(name, [n])
    M.step('Nothing to merge', 'No two sets have the same items. So the LALR(1) table is the CLR(1) table.')
    return M.done()
  }
  // The pairs that can go wrong first: a finished item in the set, then a clash.
  const rank = (x: { i: number }) => (clashes(b, states[x.i]).length ? 0 : gathered(states[x.i]).filter((y) => done(g, y)).length > 1 ? 1 : 2)
  const shown = [...twins].sort((x, y) => rank(x) - rank(y)).slice(0, 3)
  for (const { p, i } of shown) {
    if (gathered(states[i]).length > 7) throw new Error('One of these sets has more than 7 items. Try a smaller grammar.')
    const { G, rows, looksOf } = laid(M, b, p, false)
    M.step(`States ${and(p.map(String))}`, 'The items are the same, row for row. Only the lookaheads differ, so LALR(1) merges the sets.')
    rows.forEach((_, r) => {
      p.forEach((_, k) => G.mark(r, k, 'focus'))
      G.set(r, p.length, list(p.flatMap((_, k) => looksOf(k, r)))).mark(r, p.length, 'active')
    })
    M.step('Unite each row', 'An item of the merged set may reduce on every lookahead that it had in either set.')
    M.calm(false)
    const bad = clashes(b, states[i])
    const ends = rows.map((x, r) => ({ x, r })).filter(({ x }) => done(g, x))
    if (bad.length) {
      for (const { x, r } of ends) if (bad.some((c) => c.reduces.includes(x.n))) G.mark(r, p.length, 'error')
      M.step(`Conflict on ${and(bad.map((c) => c.t))}`, `${bad[0].shift ? 'A shift and a finished item both want this token.' : `Two finished items now share ${and(bad.map((c) => c.t))}: a reduce-reduce conflict.`} ${p.some((s) => clashes(b, b.auto.lr1.states[s]).length) ? 'It was there before merging.' : 'Neither set had it alone.'}`)
    } else {
      for (const { r } of ends) G.mark(r, p.length, 'done')
      M.step(ends.length ? 'No clash' : 'No finished item, no clash', ends.length ? (ends.length > 1 ? 'The finished items still share no token, so every cell has one action.' : 'Only one item is finished, and no shift wants its lookaheads.') : 'Nothing in this set reduces. Two shifts on one token go to one state, so no conflict can appear.')
    }
  }
  M.calm(false)
  const rest = twins.length - shown.length
  M.step(b.bad.lalr.length ? 'Not LALR(1)' : 'LALR(1)', `${rest ? `${rest} more ${rest > 1 ? 'pairs merge' : 'pair merges'} without a clash. ` : ''}${b.bad.lalr.length ? (b.bad.lr1.length ? 'The CLR(1) table has a conflict already.' : 'The CLR(1) table had no conflict: merging made this one.') : `${full(b)} sets become ${states.length}, and no cell holds two actions.`}`)
  return M.done()
}
const full = (b: Built) => b.auto.lr1.states.length
export const merge = view<{ grammars: Named[] }>({ problems: needGrammars, controls: grammars, make: (_, i) => unite(build(linesOf(i))) })

function traceBack(b: Built): Lesson {
  const { g } = b
  const M = motion({ id: 'lr-trace', eyebrow: 'After merging', title: 'Where was the clash before?' })
  const { parts, states } = b.auto.lalr
  const at = states.map((s, i) => ({ i, bad: clashes(b, s) })).filter((x) => x.bad.length)
  const chosen = at.find((x) => parts![x.i].length > 1) ?? at[0]
  if (!chosen) {
    const none = new Sheet(M, 'none', ['conflicts'])
    for (const name of ['CLR(1)', 'LALR(1)']) none.add(name, [0])
    M.step('No clash to trace', 'The merged table has no cell with two actions, so there is nothing to look for.')
    return M.done()
  }
  const p = parts![chosen.i]
  const c = chosen.bad[0]
  if (gathered(states[chosen.i]).length > 7) throw new Error('This set has more than 7 items. Try a smaller grammar.')
  const { G, rows, looksOf } = laid(M, b, p, true)
  const rowsOf = rows.map((x, r) => ({ x, r })).filter(({ x }) => (done(g, x) ? c.reduces.includes(x.n) : afterDot(g, x) === c.t))
  const last = p.length
  M.step(`State ${plus(p)} after merging`, 'Each row is an item with its lookaheads: first in the CLR(1) sets, last in the merged set.')
  for (const { r } of rowsOf) G.mark(r, last, 'error')
  M.step(`A ${words(c)} clash on ${c.t}`, c.shift ? `One item has its dot before ${c.t}. A finished one has ${c.t} as a lookahead.` : `${c.reduces.length === 2 ? 'Two' : 'Several'} finished items have ${c.t} as a lookahead.`)
  const ends = rowsOf.filter(({ x }) => done(g, x))
  const owners = ends.map(({ x, r }) => ({ x, r, from: p.findIndex((_, k) => looksOf(k, r).includes(c.t)) }))
  for (const o of owners) {
    M.calm(false)
    G.mark(o.r, o.from, 'focus')
    M.step(`Where did ${ruleOf(g, o.x.n).lhs} get ${c.t}?`, `${core(g, o.x)} got ${c.t} from state ${p[o.from]}. A lookahead always comes from one of the old sets.`)
  }
  M.calm(false)
  if (c.shift) {
    const from = owners[0].from
    for (const { r } of rowsOf) G.mark(r, from, 'error')
    M.step(`State ${p[from]} had the clash already`, `It holds the same items, so its dot stands before ${c.t} too. A shift never asks for a lookahead: the clash is older than the merge.`)
  } else {
    const alone = p.some((s) => clashes(b, b.auto.lr1.states[s]).some((x) => !x.shift && x.t === c.t))
    for (const o of owners) G.mark(o.r, o.from, alone ? 'error' : 'done')
    M.step(alone ? 'The clash was there before' : 'Each old set was fine', alone ? 'One of the old sets held both lookaheads already, so CLR(1) fails as well.' : `States ${and(owners.map((o) => String(p[o.from])))} each have only one reduce on ${c.t}. Merging put the two side by side, so this clash is new.`)
  }
  return M.done()
}
export const trace = view<{ grammars: Named[] }>({ problems: needGrammars, controls: grammars, make: (_, i) => traceBack(build(linesOf(i))) })

/* ------------------------------------------------ for the tasks */

export const itemsAfter = (lines: string[], path: string[], m: 'lr0' | 'lr1') => {
  const b = build(lines)
  const s = path.reduce((x, y) => goto(b.g, x, y), automaton(b.g, m).states[0])
  return { b, s, keys: s.map(itemKey) }
}
export const showCarry = (b: Built, path: string[]) => carry(b, path)
export const showCount = slide
export { rule, NAMES }
