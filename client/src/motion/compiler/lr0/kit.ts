/*
  Nexora Motion, compiler, chapter 5: what its pictures share. A set of items is
  a card, as books draw it: the moved items over the rule, the closure under it.
*/
import type { Motion } from '../../record.ts'
import { layeredLayout } from '../../graphLayout.ts'
import { afterDot, automaton, cut, EPS, itemKey, itemText, readGrammar, type Automaton, type Grammar, type Item } from '../grammar.ts'
import type { Control, Input } from '../view.ts'

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
/** "a", "a and b", "a, b and c". */
export const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
/** Keeps a sentence made from the reader's own grammar inside a step. */
export const clip = (s: string, n = 260) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s)
export const symbols = (xs: string[]) => xs.join(' ') || EPS

/** A grammar small enough to draw. */
export function small(lines: string[], rules = 10): Grammar {
  const g = readGrammar(lines)
  if (g.rules.length > rules) throw new Error(`Use at most ${rules} rules, so that the picture stays readable.`)
  if (g.rules.some((r) => r.rhs.length > 6)) throw new Error('Use at most 6 symbols in one right side.')
  return g
}
export function states(g: Grammar, most = 14): Automaton {
  try {
    return automaton(g, 'lr0', most)
  } catch {
    throw new Error(`This grammar needs more than ${most} sets of items. Try a smaller one.`)
  }
}
/** The reader's tokens, each checked against what may stand there. */
export function word(text: string, g: Grammar, most: number, may = g.terminals): string[] {
  const w = cut(text, g.vars)
  const odd = w.find((t) => !may.includes(t))
  if (odd) throw new Error(`${odd} cannot stand here. Use ${may.join(' ')}.`)
  if (w.length > most) throw new Error(`Use at most ${most} symbols.`)
  return w
}

export interface Grammars {
  rules?: string[]
  /** Named grammars; the reader may then write one as well. */
  grammars?: { name: string; rules: string[] }[]
}
export const grammarControl = (d: Grammars): Control[] => (d.grammars ? [{ kind: 'lines', key: 'rules', label: 'Your own grammar, the start symbol first', tries: d.grammars.map((x) => ({ name: x.name, lines: x.rules })), max: 260 }] : [])
export const rulesOf = (d: Grammars, i: Input) => (d.grammars ? i.rules.split('\n') : d.rules!)

/** "S → a • S b" read back as an item of g. */
export function readItem(g: Grammar, text: string): Item {
  const [l, r] = text.split(/→|->/).map((x) => x.trim())
  const [a, b] = r.split(/•|\.(?=\s|$)/).map((x) => cut(x, g.vars))
  const rhs = [...a, ...(b ?? [])].join(' ')
  const n = /['′]$/.test(l) && !g.vars.includes(l) ? 0 : g.rules.findIndex((x) => x.lhs === l && x.rhs.join(' ') === rhs) + 1
  if (!n && rhs !== g.start) throw new Error(`${text} is not an item of this grammar.`)
  return { n, dot: a.length }
}

/** One set of items: a card on its own, so that several flow with the width of the page. */
export function setCard(m: Motion, id: string, name: string, title?: string) {
  const c = m.classes(id, { title })
  const card = c.card(`${id}-c`, name, [], [0, 0])
  let n = 0
  return {
    id: card,
    /** 'f': over the rule (the items the set starts with) · 'm': under it (the closure). */
    row(part: 'f' | 'm', text: string, lit = true) {
      const key = String(n++)
      c.row(card, part, key, { text, tone: lit ? 'active' : undefined })
      return [part, key] as const
    },
    light(key: readonly ['f' | 'm', string]) {
      c.row(card, key[0], key[1], { tone: 'active' })
    },
    rest: () => c.rest(),
    drop() {
      m.structures.splice(m.structures.indexOf(c.s), 1)
      m.removeBlock(card)
    },
  }
}
/** A finished set, its closure under the rule; `lit` names the rows to light. */
export function fullCard(m: Motion, g: Grammar, id: string, name: string, set: Item[], lit: (i: Item) => boolean = () => false, title?: string) {
  const c = setCard(m, id, name, title)
  const first = (i: Item) => i.dot > 0 || i.n === 0
  for (const i of set.filter(first)) c.row('f', itemText(g, i), lit(i))
  for (const i of set.filter((x) => !first(x))) c.row('m', itemText(g, i), lit(i))
  return c
}

/** The closure one variable at a time: the item that asks, the variable, and the items that are new. */
export function pulls(g: Grammar, kernel: Item[]): { by: Item; variable: string; added: Item[] }[] {
  const out: { by: Item; variable: string; added: Item[] }[] = []
  const all = [...kernel]
  const done = new Set<string>()
  for (let k = 0; k < all.length; k++) {
    const x = afterDot(g, all[k])
    if (!x || !g.vars.includes(x) || done.has(x)) continue
    done.add(x)
    const added = g.rules.flatMap((r, i) => (r.lhs === x ? [{ n: i + 1, dot: 0 }] : [])).filter((i) => !all.some((y) => itemKey(y) === itemKey(i)))
    all.push(...added)
    out.push({ by: all[k], variable: x, added })
  }
  return out
}

/* ------------------------------------------------- the automaton as a graph */

type Pt = [number, number]
const far = (p: Pt, a: Pt, b: Pt) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1])
}
const turn = (a: Pt, b: Pt, c: Pt) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
const cross = (a: Pt, b: Pt, c: Pt, d: Pt) => turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0

/** A place on a grid three states wide for every state: short arrows, few crossings, none through a state. Deterministic. */
export function place(n: number, edges: { from: number; to: number }[]): Pt[] {
  const links = [...new Map(edges.filter((e) => e.from !== e.to).map((e) => [`${Math.min(e.from, e.to)} ${Math.max(e.from, e.to)}`, e])).values()]
  const loops = new Set(edges.filter((e) => e.from === e.to).map((e) => e.from))
  const cost = (at: Pt[]) => {
    let c = 0
    links.forEach((e, i) => {
      const [a, b] = [at[e.from], at[e.to]]
      const d = Math.hypot(a[0] - b[0], a[1] - b[1])
      c += d * d + (b[1] < a[1] ? 1.5 : 0)
      for (let k = 0; k < n; k++) if (k !== e.from && k !== e.to && far(at[k], a, b) < 0.42) c += 30
      // The room over a state with a loop belongs to the loop.
      for (const k of loops) if (k !== e.from && k !== e.to && far([at[k][0], at[k][1] - 0.5], a, b) < 0.2) c += 8
      // An arrow that meets such a state steeply from above would have to bend around its loop.
      for (const [p, q] of [[a, b], [b, a]]) if (loops.has(p === a ? e.from : e.to) && p[1] - q[1] >= Math.abs(p[0] - q[0]) && p[1] > q[1]) c += 7
      for (let j = i + 1; j < links.length; j++) if (cross(a, b, at[links[j].from], at[links[j].to])) c += 12
    })
    return c
  }
  const cols = n < 5 ? 2 : 3
  const spots: Pt[] = Array.from({ length: Math.ceil((n + 2) / cols) * cols }, (_, i) => [i % cols, Math.floor(i / cols)])
  const dag = layeredLayout([...Array(n).keys()].map(String), links.map((e) => [String(e.from), String(e.to)]), true)
  const starts = [[...Array(n).keys()], [...Array(n).keys()].sort((a, b) => dag[a][1] - dag[b][1] || dag[a][0] - dag[b][0])]
  // Only swaps follow, so a few more starting orders keep it from stopping at a poor picture. State 0 stays first.
  let seed = 7
  for (let k = 0; k < 16; k++) {
    const order = [...Array(n).keys()]
    for (let i = n - 1; i > 1; i--) {
      seed = (seed * 48271) % 2147483647
      const j = 1 + (seed % i)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    starts.push(order)
  }
  let best: { at: Pt[]; c: number } = { at: [], c: Infinity }
  for (const order of starts) {
    // slot[i]: the state in spot i, or an empty spot. State 0 keeps the first spot.
    const slot = spots.map((_, i) => order[i] ?? -1)
    const at = () => {
      const out: Pt[] = []
      slot.forEach((s, i) => s >= 0 && (out[s] = spots[i]))
      return out
    }
    let c = cost(at())
    for (let more = true; more; ) {
      more = false
      for (let i = 1; i < slot.length; i++)
        for (let j = i + 1; j < slot.length; j++) {
          if (slot[i] < 0 && slot[j] < 0) continue
          ;[slot[i], slot[j]] = [slot[j], slot[i]]
          const next = cost(at())
          if (next < c - 1e-9) {
            c = next
            more = true
          } else [slot[i], slot[j]] = [slot[j], slot[i]]
        }
    }
    if (c < best.c) best = { at: at(), c }
  }
  // No empty row is left between two used ones.
  const rows = [...new Set(best.at.map((p) => p[1]))].sort((a, b) => a - b)
  return best.at.map(([x, y]) => [x, rows.indexOf(y)])
}

export const stateId = (i: number) => `I${i}`
/** The states as circles; `only` leaves out the ones not found yet. */
export function stateGraph(m: Motion, a: Automaton, title?: string, all = true) {
  const at = place(a.states.length, a.edges)
  const G = m.graph('sets', {}, [], { title, directed: true })
  // Several symbols between the same two states share one arrow.
  const labels = new Map<string, string[]>()
  const api = {
    node(i: number) {
      if (m.blocks[stateId(i)]) return
      G.node(stateId(i), at[i])
      // With I10 and more, the circles hold the number alone, so that three still fit a phone.
      if (a.states.length > 10) m.block(stateId(i)).fields[0].value = String(i)
    },
    edge(e: Automaton['edges'][number]) {
      const k = `${e.from}>${e.to}`
      labels.set(k, [...(labels.get(k) ?? []), e.on])
      m.link(G.edgeId(stateId(e.from), stateId(e.to)), stateId(e.from), stateId(e.to), { directed: true, label: labels.get(k)!.join(', ') })
    },
    light(from: number, to: number, on = true) {
      G.markEdge(stateId(from), stateId(to), on ? 'active' : null)
    },
    calm() {
      for (const l of Object.values(m.links)) l.tone = 'base'
    },
  }
  G.startAt(stateId(0))
  if (all) {
    a.states.forEach((_, i) => api.node(i))
    a.edges.forEach(api.edge)
  }
  return api
}
