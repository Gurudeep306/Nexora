/*
  Chapter 3: the pieces its pictures share: a grammar as lines, a row of tokens,
  and a parse tree, whole or folded (one node per rule, so it fits a phone).
*/
import type { Motion, ArrayApi } from '../../record.ts'
import type { Tone } from '../../model.ts'
import { cut, EPS, ruleText, type Grammar } from '../grammar.ts'
import { parseTree } from '../draw.ts'
import type { Tree } from './trees.ts'

export const clip = (s: string, n = 260) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`)
export const list = (xs: string[], and = 'and') => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`)
export const said = (word: string[] | string) => (Array.isArray(word) ? word.join(' ') : word) || EPS

/** The reader's string cut into this grammar's tokens. */
export function readWord(g: Grammar, text: string, most = 9): string[] {
  const word = /\s/.test(text.trim()) ? cut(text, g.terminals) : cut(text, [...g.vars, ...g.terminals])
  const odd = word.find((t) => !g.terminals.includes(t))
  if (odd) throw new Error(`${odd} is not a token here. Use ${g.terminals.join(' ')}.`)
  if (word.length > most) throw new Error(`Use at most ${most} tokens.`)
  return word
}

/** Lines of text that change in place: a line keeps its box by its key. */
export class Lines {
  private readonly m: Motion
  readonly s
  private readonly id: string
  constructor(m: Motion, id: string, title: string) {
    this.m = m
    this.id = id
    this.s = m.grid(id, [], { title }).s
    this.s.textMode = 'wrap'
    this.s.wrapMax = 200
  }
  at = (key: string) => `${this.id}:${key}`
  show(lines: [key: string, text: string][], hot: string[] = [], tone: Tone = 'active') {
    const ids = lines.map(([k]) => this.at(k))
    for (const old of (this.s.cells ?? []).flat()) if (old && !ids.includes(old)) this.m.removeBlock(old)
    for (const [k, text] of lines) {
      if (this.m.blocks[this.at(k)]) this.m.block(this.at(k)).fields[0].value = text
      else this.m.addBlock({ id: this.at(k), of: this.id, shape: 'cell', fields: [{ key: 'v', value: text }] })
      this.m.mark(this.at(k), hot.includes(k) ? tone : null)
    }
    this.s.cells = ids.map((x) => [x])
    return this
  }
  mark(key: string, tone: Tone | null) {
    if (this.m.blocks[this.at(key)]) this.m.mark(this.at(key), tone)
    return this
  }
}
export const grammarLines = (g: Grammar): [string, string][] => g.vars.map((v) => [v, `${v} → ${g.rules.filter((r) => r.lhs === v).map((r) => r.rhs.join(' ') || EPS).join(' | ')}`])

export function tokenRow(m: Motion, word: string[], title = 'The string'): ArrayApi {
  const a = m.array('word', word.length ? word : [EPS], { title, index: false })
  a.s.fitted = true
  return a
}

/** One node of a drawing: a whole tree has a node per symbol, a folded one a node per rule. */
export interface Node {
  label: string
  kids: Node[]
  of: Tree
  depth: number
}
/** Whole tree. */
export function whole(t: Tree, depth = 0): Node {
  const kids = t.kids.map((k) => whole(k, depth + 1))
  if (t.rule && !t.kids.length) kids.push({ label: EPS, kids: [], of: t, depth: depth + 1 })
  return { label: t.sym, kids, of: t, depth }
}
/** Folded: a node is a rule, written by the tokens it adds; its children are its variables. Rules that only pass on (E → T) are left out. */
export function folded(t: Tree, depth = 0): Node {
  if (!t.rule) return { label: t.sym, kids: [], of: t, depth }
  const vars = t.kids.filter((k) => k.rule)
  const own = t.kids.filter((k) => !k.rule).map((k) => k.sym)
  if (vars.length === 1 && !own.length) return folded(vars[0], depth)
  // A long rule is written by its first token, and by its last if there is room.
  const all = own.join(' ')
  const ends = `${own[0]} … ${own[own.length - 1]}`
  const label = all.length < 10 || own.length < 3 ? all : ends.length < 10 ? ends : `${own[0]} …`
  return { label: label || (vars.length ? vars.map((k) => k.sym).join('') : EPS), kids: vars.map((k) => folded(k, depth + 1)), of: t, depth }
}
export const nodesOf = (n: Node): Node[] => [n, ...n.kids.flatMap(nodesOf)]
export const heightOf = (n: Node): number => Math.max(...nodesOf(n).map((x) => x.depth))

/** A tree that grows level by level; `ids` finds the box of a node. */
export class Growing {
  private readonly api
  readonly root: Node
  readonly ids = new Map<Node, string>()
  constructor(m: Motion, id: string, title: string, root: Node) {
    this.api = parseTree(m, id, title)
    this.root = root
  }
  /** Draw every node down to this depth; returns the new ones. */
  to(depth: number): string[] {
    const made: string[] = []
    const walk = (n: Node, parent: string | null, side: number) => {
      if (n.depth > depth) return
      let id = this.ids.get(n)
      if (!id) {
        id = this.api.node(n.label)
        this.ids.set(n, id)
        made.push(id)
        if (parent) this.api.attach(parent, id, side)
        else this.api.setRoot(id)
      }
      n.kids.forEach((k, i) => walk(k, id!, i))
    }
    walk(this.root, null, 0)
    return made
  }
}

export const yieldOf = (t: Tree): string[] => (t.rule ? t.kids.flatMap(yieldOf) : [t.sym])
/** Where two trees of one string first go different ways. */
export function split(a: Tree, b: Tree): [Tree, Tree] | null {
  if (!a.rule) return null
  if (a.rule !== b.rule || a.kids.some((k, i) => yieldOf(k).length !== yieldOf(b.kids[i]).length)) return [a, b]
  for (let i = 0; i < a.kids.length; i++) {
    const d = split(a.kids[i], b.kids[i])
    if (d) return d
  }
  return null
}
export function splitText(g: Grammar, [a, b]: [Tree, Tree]): string {
  if (a.rule !== b.rule) return `One uses ${ruleText(g.rules[a.rule! - 1])}, the other ${ruleText(g.rules[b.rule! - 1])}, for the same piece ${said(yieldOf(a))}.`
  const cutAt = (t: Tree) => t.kids.map((k) => said(yieldOf(k))).join(' · ')
  return `Both use ${ruleText(g.rules[a.rule! - 1])}, but they cut the string at another place: ${cutAt(a)} against ${cutAt(b)}.`
}
