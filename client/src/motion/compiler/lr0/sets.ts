/* Nexora Motion, compiler, chapter 5: sets of items. Closure and goto, who can share a set, the whole automaton, and the stacks it allows. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { afterDot, closure, goto, itemKey, itemText, readGrammar, ruleOf, type Grammar, type Item } from '../grammar.ts'
import type { Task } from '../view.ts'
import { clip, fullCard, list, plural, pulls, readItem, setCard, stateGraph, stateId, states, type Grammars } from './kit.ts'

export interface Goto extends Grammars {
  /** The symbols the dot steps over, one after another; the first is shown first. */
  paths: string[]
  /** Start from these items in place of the start item. */
  from?: string[]
}

/** closure(I0), then goto over each symbol of the path. */
export function gotoPath(g: Grammar, path: string[], from?: string[]): Lesson {
  const m = motion({ id: 'lr0-goto', eyebrow: 'LR(0)', title: 'Closure and goto' })
  let set = from ? from.map((t) => readItem(g, t)) : [{ n: 0, dot: 0 }]
  let name = 'I0'
  const build = (id: string, kernel: Item[], title: string, first: [string, string]) => {
    const c = setCard(m, id, title)
    let n = kernel.length
    for (const i of kernel) c.row('f', itemText(g, i))
    m.set({ items: n })
    m.step(...first)
    const ps = pulls(g, kernel)
    for (const { by, variable, added } of ps) {
      c.rest()
      for (const i of added) c.row('m', itemText(g, i))
      n += added.length
      m.set({ items: n })
      m.step(`The dot stands before ${variable}`, clip(`In ${itemText(g, by)} the parser waits for ${variable}, so ${added.length === 1 ? `the rule of ${variable} joins` : `${added.length === 2 ? 'both' : `all ${added.length}`} rules of ${variable} join`} with the dot in front.`))
    }
    c.rest()
    return n
  }
  let count = build('s0', set, name, ['Start', from ? 'These items are given. The dot marks how much of each right side is already on the stack.' : `The extra rule ${g.start}′ → ${g.start} starts everything. The dot marks how much is already on the stack.`])
  let last = 's0'
  if (!path.length) m.step(plural(count, 'item'), 'No variable behind a dot is new, so the closure is complete.', { result: plural(count, 'item') })
  for (const [k, x] of path.entries()) {
    const full = closure(g, set)
    const kernel = full.filter((i) => afterDot(g, i) === x).map((i) => ({ ...i, dot: i.dot + 1 }))
    if (!kernel.length) {
      m.step(`goto on ${x} is empty`, clip(`No item of this set has the dot before ${x}. After a dot stand only ${list([...new Set(full.map((i) => afterDot(g, i)).filter((y): y is string => !!y))]) || 'no symbols at all'}.`), { result: '0 items' })
      break
    }
    // The set that is left behind stays beside the new one, with the items that move lit.
    for (const s of m.structures.filter((y) => y.kind === 'classes')) {
      m.removeBlock(`${s.id}-c`)
      m.structures.splice(m.structures.indexOf(s), 1)
    }
    fullCard(m, g, `${last}b`, name, full, (i) => afterDot(g, i) === x)
    last = `s${k + 1}`
    name = `goto on ${path.slice(0, k + 1).join(' ')}`
    count = build(last, kernel, name, [`Step over ${x}`, `${kernel.length === 1 ? 'One item has' : `${kernel.length} items have`} the dot before ${x}. ${kernel.length === 1 ? 'It moves' : 'They move'} into the new set with the dot after ${x}. The others stay behind.`])
    set = kernel
    m.step(plural(count, 'item'), `No variable behind a dot is new, so the set is complete: ${kernel.length} moved, ${count - kernel.length} added.`, { result: plural(count, 'item') })
  }
  return m.done()
}
export const pathOf = (text: string) => {
  const w = text.trim() ? text.trim().split(/\s+/) : []
  if (w.length > 4) throw new Error('Use at most 4 symbols.')
  return w
}

/* --------------------------------------------------------- one set for two items */

export interface Share {
  rules: string[]
  items: string[]
}
export const pairs = (d: Share): [number, number][] => d.items.flatMap((_, i) => d.items.slice(i + 1).map((_, j) => [i, i + 1 + j] as [number, number]))

export function share(d: Share, [i, j]: [number, number]): Lesson {
  const g = readGrammar(d.rules)
  const a = states(g, 40)
  const its = [d.items[i], d.items[j]].map((t) => readItem(g, t))
  const where = its.map((it) => a.states.flatMap((s, k) => (s.some((x) => itemKey(x) === itemKey(it)) ? [k] : [])))
  const back = its.map((it) => (it.dot ? ruleOf(g, it.n).rhs[it.dot - 1] : null))
  const both = where[0].filter((k) => where[1].includes(k))
  const m = motion({ id: 'lr0-share', eyebrow: 'LR(0)', title: 'Can they share a set?' })
  const cards = its.map((it, k) => {
    const c = setCard(m, `item${k}`, `Item ${[i, j][k] + 1}`)
    c.row('f', itemText(g, it), false)
    return c
  })
  m.step('Two items', 'Ask of each item: how can the parser have come here? Look at the symbol just before the dot.')
  its.forEach((it, k) => {
    cards.forEach((c) => c.rest())
    const x = back[k]
    const v = ruleOf(g, it.n).lhs
    cards[k].row('m', x ? `entered on ${x}` : `added for ${v}`)
    cards[k].row('m', `in ${list(where[k].map(stateId)) || 'no set'}`, false)
    m.step(x ? `Item ${[i, j][k] + 1}: ${x} is before the dot` : `Item ${[i, j][k] + 1}: nothing is before the dot`, x ? `The dot has just stepped over ${x}. So this item is only in sets that are entered on ${x}.` : `The closure added it, because some item of the set has its dot before ${v}. That can happen in sets entered on any symbol.`)
  })
  cards.forEach((c) => c.rest())
  if (both.length) {
    const s = a.states[both[0]]
    fullCard(m, g, 'both', stateId(both[0]), s, (x) => its.some((it) => itemKey(it) === itemKey(x)))
    m.step('They share a set', `Both are in ${stateId(both[0])}${both.length > 1 ? ` (and in ${list(both.slice(1).map(stateId))})` : ''}.`, { result: 'yes' })
  } else {
    m.mark(cards.map((c) => c.id), 'error')
    m.step('They never meet', back[0] && back[1] && back[0] !== back[1] ? `One set is entered on one symbol only. ${back[0]} and ${back[1]} are different, so no set holds both.` : 'The symbols do not forbid it, but no set of this grammar holds both. Only building the sets shows that.', { result: 'no' })
  }
  return m.done()
}

/* ------------------------------------------------------------ the automaton */

/** Every state in the order it is met: what is behind each dot decides the arrows. */
export function whole(g: Grammar): Lesson {
  const a = states(g, 13)
  const m = motion({ id: 'lr0-all', eyebrow: 'LR(0)', title: 'All sets of items' })
  const G = stateGraph(m, a, 'Sets and gotos', false)
  const known = new Set([0])
  G.node(0)
  let c = fullCard(m, g, 'now', 'I0', a.states[0], () => false, 'The set in hand')
  m.set({ sets: 1 })
  m.mark('I0', 'active')
  m.step('Start with I0', `The closure of ${g.start}′ → • ${g.start} is the first set. Each symbol that stands after a dot in it gives one arrow.`)
  const finals: number[] = []
  a.states.forEach((s, i) => {
    const out = a.edges.filter((e) => e.from === i)
    if (!out.length) return void finals.push(i)
    G.calm()
    m.calm(false)
    c.drop()
    c = fullCard(m, g, 'now', stateId(i), s, (x) => !!afterDot(g, x), 'The set in hand')
    m.mark(stateId(i), 'active')
    const fresh = out.filter((e) => !known.has(e.to))
    const old = out.filter((e) => known.has(e.to))
    for (const e of out) {
      known.add(e.to)
      G.node(e.to)
      G.edge(e)
      G.light(e.from, e.to)
    }
    m.set({ sets: known.size })
    const says = [fresh.length ? `${list(fresh.map((e) => `${e.on} leads to the new ${stateId(e.to)}`))}.` : '', old.length ? `${list(old.map((e) => `${e.on} gives the items of ${stateId(e.to)}`))}, which ${old.length === 1 ? 'is' : 'are'} known, so the arrow goes there.` : '']
    m.step(`${stateId(i)}: ${plural(out.length, 'symbol')} after a dot`, clip(says.filter(Boolean).join(' ')))
  })
  G.calm()
  m.calm(false)
  if (finals.length) {
    m.mark(finals.map(stateId), 'visited')
    m.step('Sets with no arrow out', clip(`In ${list(finals.map(stateId))} every dot is at the end, so nothing leaves. ${finals.length === 1 ? 'It is' : 'They are'} pure reduce or accept sets.`))
  }
  c.drop()
  m.step(`${a.states.length} sets, ${a.edges.length} gotos`, 'Every set is done and no new one appeared, so the automaton is complete.', { result: `${a.states.length} states` })
  return m.done()
}

/* ------------------------------------------------------------ viable prefixes */

/** Reads a stack from its bottom through the automaton. */
export function viable(g: Grammar, stack: string[]): Lesson {
  const a = states(g, 13)
  const m = motion({ id: 'lr0-viable', eyebrow: 'LR(0)', title: 'Can this stack occur?' })
  const line = m.array('stack', stack.length ? stack : ['empty'], { title: 'Stack, bottom first', index: false })
  line.s.dense = true
  const G = stateGraph(m, a, 'The automaton')
  let c = fullCard(m, g, 'now', 'I0', a.states[0], () => false, 'Items here')
  let s = 0
  m.mark('I0', 'active')
  m.step('Start at I0', 'Read the stack from its bottom and follow the arrows. As long as there is an arrow, a parser can have this stack.')
  for (const [k, x] of stack.entries()) {
    const e = a.edges.find((y) => y.from === s && y.on === x)
    G.calm()
    m.calm(false)
    if (!e) {
      m.mark(stateId(s), 'visited')
      m.mark(line.at(k), 'error')
      const over = a.states[s].filter((i) => !afterDot(g, i) && i.n)
      const may = [...new Set(a.edges.filter((y) => y.from === s).map((y) => y.on))]
      m.step(`No arrow for ${x}`, clip(over.length && !may.length ? `${stateId(s)} holds only the finished ${itemText(g, over[0])}. The parser must reduce there, and ${x} on top would bury that handle.` : `From ${stateId(s)} only ${list(may)} can come. No right side goes on with ${x}.`), { result: 'not a viable prefix' })
      return m.done()
    }
    c.drop()
    c = fullCard(m, g, 'now', stateId(e.to), a.states[e.to], (i) => i.dot > 0, 'Items here')
    m.mark(line.at(k), 'done')
    m.mark(stateId(e.to), 'active')
    G.light(s, e.to)
    s = e.to
    const done = a.states[s].filter((i) => !afterDot(g, i) && i.n)
    m.step(`${x} leads to ${stateId(s)}`, clip(done.length ? `${itemText(g, done[0])} is finished: its handle is on top now.` : `The dot has moved over ${x}: that much of a right side is on the stack.`))
  }
  G.calm()
  const f = a.states[s].find((i) => !afterDot(g, i) && i.n)
  m.step('This stack can occur', clip(f ? `Every symbol had an arrow. The parser may reduce by ${itemText(g, f).replace(' •', '')} now.` : 'Every symbol had an arrow. No handle is complete yet, so the parser reads on.'), { result: 'a viable prefix' })
  return m.done()
}

/* ---------------------------------------------------------------- the tasks */

export interface PickItems {
  rules: string[]
  path: string
  /** Items offered; each is in the set or not. */
  items: string[]
}
export function pickItems(d: PickItems): Task {
  const g = readGrammar(d.rules)
  const path = pathOf(d.path)
  let set = closure(g, [{ n: 0, dot: 0 }])
  for (const x of path) set = goto(g, set, x)
  const inSet = (t: string) => set.some((x) => itemKey(x) === itemKey(readItem(g, t)))
  const [yes, no] = ['in the set', 'not in it']
  return {
    ask: `Start at I0 and take goto on ${path.join(', then on ')}. Which items are in the set you reach?`,
    clue: 'First move the dot. Then look at what stands behind it, and at what stands behind the dots you add.',
    gaps: d.items.map((t, k) => ({ key: String(k), label: t, options: [yes, no] })),
    answer: Object.fromEntries(d.items.map((t, k) => [String(k), inSet(t) ? yes : no])),
    check(given) {
      const k = d.items.findIndex((t, i) => (given[i] === yes) !== inSet(t))
      if (k < 0) return { ok: true, say: `Right. The set has ${plural(set.length, 'item')} in all.` }
      const it = readItem(g, d.items[k])
      const last = path[path.length - 1]
      const before = ruleOf(g, it.n).rhs[it.dot - 1]
      const v = ruleOf(g, it.n).lhs
      const why = inSet(d.items[k]) ? (it.dot ? `the dot has just stepped over ${last}` : `a dot stands before ${v}`) : it.dot ? (before === last ? 'its item was not in the set before' : `its dot stands after ${before}, not after ${last}`) : it.n ? `no dot stands before ${v}` : 'the start item is only in I0'
      return { ok: false, say: `Look again at ${d.items[k]}: ${why}. Watch the set being built.`, show: gotoPath(g, path) }
    },
  }
}
