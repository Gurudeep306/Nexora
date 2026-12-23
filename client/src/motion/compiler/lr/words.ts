/*
  Nexora Motion, compiler, chapter 6: how the LR figures write items, lookaheads
  and actions, and the controls they share.
*/
import type { Automaton, Conflict, Grammar, Item, Method, Rule } from '../grammar.ts'
import { actionsOf, automaton, conflicts, END, EPS, readGrammar, ruleOf } from '../grammar.ts'
import type { Control, Input } from '../view.ts'
import type { Structure, Tone } from '../../model.ts'
import type { Motion } from '../../record.ts'

export interface Named {
  name: string
  rules: string[]
}
export const NAMES: Record<Method | 'll1', string> = { ll1: 'LL(1)', lr0: 'LR(0)', slr: 'SLR(1)', lalr: 'LALR(1)', lr1: 'CLR(1)' }

/** One-letter grammars are written as papers print them (S → aAd), the others with spaces (E → E + T). */
const tight = (g: Grammar) => [...g.vars, ...g.terminals].every((s) => [...s].length === 1)
const join = (g: Grammar, s: string[]) => s.join(tight(g) ? '' : ' ')
export const rule = (g: Grammar, r: Rule) => `${r.lhs} → ${join(g, r.rhs) || EPS}`
export function core(g: Grammar, i: Item): string {
  const { lhs, rhs } = ruleOf(g, i.n)
  return `${lhs} → ${join(g, [...rhs.slice(0, i.dot), '•', ...rhs.slice(i.dot)])}`
}
/** Tokens in a fixed order, the end of the input last. */
export const inOrder = (ts: Iterable<string>) => [...new Set(ts)].sort((a, b) => (a === END ? 1 : b === END ? -1 : a < b ? -1 : 1))
export const list = (ts: Iterable<string>) => inOrder(ts).join(' ')
/** In a sentence: {=, $}. */
export const set = (ts: Iterable<string>) => `{${inOrder(ts).join(', ')}}`
export const and = (ts: string[]) => (ts.length < 2 ? ts.join('') : `${ts.slice(0, -1).join(', ')} and ${ts[ts.length - 1]}`)

/** The items of a state with their lookaheads gathered: one entry for each core item, in order. */
export function gathered(state: Item[]): { n: number; dot: number; looks: string[] }[] {
  const out: { n: number; dot: number; looks: string[] }[] = []
  for (const i of state) {
    let at = out.find((x) => x.n === i.n && x.dot === i.dot)
    if (!at) out.push((at = { n: i.n, dot: i.dot, looks: [] }))
    if (i.look) at.looks.push(i.look)
  }
  return out.map((x) => ({ ...x, looks: inOrder(x.looks) }))
}
export const done = (g: Grammar, i: { n: number; dot: number }) => i.dot === ruleOf(g, i.n).rhs.length
/** The items a state starts from: what goto put there, before the closure. */
export const kernel = (state: Item[]) => gathered(state).filter((i) => i.dot || !i.n)

export interface Built {
  g: Grammar
  auto: Record<Method, Automaton>
  bad: Record<Method, Conflict[]>
}
/** A variable that makes no string, if there is one: its LR(1) sets stay without lookaheads. */
function endless(g: Grammar): string | undefined {
  const ends = new Set(g.terminals)
  for (let n = -1; n < ends.size; ) {
    n = ends.size
    for (const r of g.rules) if (r.rhs.every((s) => ends.has(s))) ends.add(r.lhs)
  }
  return g.vars.find((v) => !ends.has(v))
}
/** Every table of one grammar. */
export function build(lines: string[]): Built {
  const g = readGrammar(lines)
  if (g.rules.length > 12) throw new Error('Use at most 12 rules.')
  const idle = endless(g)
  if (idle) throw new Error(`${idle} never becomes a string of tokens. Give it a rule that ends.`)
  const auto = Object.fromEntries((['lr0', 'slr', 'lalr', 'lr1'] as Method[]).map((m) => [m, automaton(g, m, 60)])) as Built['auto']
  return { g, auto, bad: Object.fromEntries(Object.entries(auto).map(([m, a]) => [m, conflicts(g, a)])) as Built['bad'] }
}
export const actsOn = (b: Built, m: Method, state: number, t: string) => actionsOf(b.g, b.auto[m].states[state], m).get(t) ?? []

/** The grammar control: the figure's grammars, and the reader's own. */
export const grammars = (d: { grammars: Named[] }): Control[] => [{ kind: 'lines', key: 'rules', label: 'Your own grammar', tries: d.grammars.map((x) => ({ name: x.name, lines: x.rules })), max: 220 }]
export const linesOf = (i: Input) => i.rules.split('\n')
export const needGrammars = (d: { grammars?: Named[] }) => (d.grammars?.length ? [] : ['data.grammars needs at least one { name, rules }'])

/** "shift and r3" → words for one conflict. */
export function clash(g: Grammar, c: Conflict): string {
  const reduces = c.actions.filter((a): a is number => typeof a === 'number').map((n) => rule(g, g.rules[n - 1]))
  const all = [...(c.actions.includes('shift') ? ['shift'] : []), ...(c.actions.includes('accept') ? ['accept'] : []), ...reduces.map((r) => `reduce by ${r}`)]
  return and(all)
}

/**
 * Rows with a name and one or two cells: the items of a state, the states of a
 * parser, the tests a grammar takes. A grid and not a table, because a table
 * keeps room for tags beside its rows and would not fit a phone.
 */
export class Sheet {
  private n = 0
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, id: string, heads: string[], o: { title?: string; wrap?: number } = {}) {
    this.m = m
    this.s = m.grid(id, [], { title: o.title, rowHeads: [], colHeads: heads }).s
    if (o.wrap) [this.s.textMode, this.s.wrapMax] = ['wrap', o.wrap]
  }
  /** Returns the row's id. */
  add(head: string, values: (string | number)[]): string {
    const row = `${this.s.id}:${this.n++}`
    this.s.rows!.push(head)
    this.s.cells!.push(values.map((v, c) => this.m.addBlock({ id: `${row}:${c}`, of: this.s.id, shape: 'cell', fields: [{ key: 'v', value: v }] }).id))
    return row
  }
  private at(row: string) {
    return this.s.cells!.findIndex((r) => r[0] === `${row}:0`)
  }
  remove(row: string) {
    const k = this.at(row)
    for (const id of this.s.cells!.splice(k, 1)[0]) this.m.removeBlock(id!)
    this.s.rows!.splice(k, 1)
  }
  head(row: string, text: string) {
    this.s.rows![this.at(row)] = text
  }
  set(row: string, col: number, v: string | number) {
    this.m.block(`${row}:${col}`).fields[0].value = v
    return this
  }
  mark(row: string, tone: Tone | null, col?: number) {
    for (const id of this.s.cells![this.at(row)]) if (col === undefined || id === `${row}:${col}`) this.m.mark(id!, tone)
    return this
  }
}
/** Take every drawing off the stage: the next one takes its place. */
export function clearStage(m: Motion) {
  for (const old of m.structures.splice(0)) for (const b of Object.values(m.blocks)) if (b.of === old.id) m.removeBlock(b.id)
}
