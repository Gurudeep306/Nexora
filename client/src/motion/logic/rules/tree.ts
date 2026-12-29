/*
  A formula as the tree it really is: every connective a node, every letter a leaf. Places are in units of one leaf
  across and one level down. The formulas themselves are read by the Truth Table Lab's parser, which a second engine
  checks (content/gate-notes/_checks/dm/logiclib.py).
*/
import { evaluate, parse, show, variables, type Formula } from '../../../gate/notes/labs/logicLogic.ts'

export type Env = Record<string, boolean>
export interface TreeNode {
  /** The way from the root: "" , "0", "01". */
  id: string
  f: Formula
  /** What stands on it: a letter, T, F or the connective. */
  sign: string
  kids: string[]
  x: number
  y: number
  /** How many levels stand under it: a leaf is 0. A change arrives here after that many steps. */
  up: number
}
export interface Tree { f: Formula; text: string; vars: string[]; nodes: TreeNode[]; wide: number; deep: number }

export const SIGN = { and: '∧', or: '∨', xor: '⊕', imp: '→', iff: '↔', op: '⊙', not: '¬' } as const
export const MAX = { vars: 4, leaves: 8, deep: 6 }

export function treeOf(text: string): Tree {
  const f = parse(text)
  const nodes: TreeNode[] = []
  let leaves = 0
  const walk = (g: Formula, id: string, y: number): TreeNode => {
    const n: TreeNode = { id, f: g, sign: g.k === 'var' ? g.name : g.k === 'const' ? (g.value ? 'T' : 'F') : SIGN[g.k], kids: [], x: 0, y, up: 0 }
    nodes.push(n)
    const kids = g.k === 'not' ? [g.a] : 'b' in g ? [g.a, g.b] : []
    if (!kids.length) { n.x = leaves++ + 0.5; return n }
    const under = kids.map((k, i) => walk(k, id + i, y + 1))
    n.kids = under.map((k) => k.id)
    n.x = under.reduce((s, k) => s + k.x, 0) / under.length
    n.up = 1 + Math.max(...under.map((k) => k.up))
    return n
  }
  const root = walk(f, '', 0)
  const vars = variables(f)
  if (vars.length > MAX.vars) throw new Error(`At most ${MAX.vars} letters, so that every world can be shown.`)
  if (leaves > MAX.leaves || root.up > MAX.deep) throw new Error('That is too large for this drawing. Try a shorter formula.')
  return { f, text: show(f), vars, nodes, wide: leaves, deep: root.up }
}
/** The value on every node. */
export const valuesOf = (t: Tree, env: Env): Map<string, boolean> => new Map(t.nodes.map((n) => [n.id, evaluate(n.f, env)]))

const both = (a: boolean, b: boolean) => (a === b ? 'both sides are' : a ? 'the right side is' : 'the left side is')
/** Why this node has its value, in one sentence. */
export function reason(n: TreeNode, val: (id: string) => boolean): string {
  const v = val(n.id)
  if (n.f.k === 'var') return `${n.sign} is a switch. It stands on ${v ? 'true' : 'false'}.`
  if (n.f.k === 'const') return `This is always ${v ? 'true' : 'false'}.`
  const a = val(n.kids[0])
  if (n.f.k === 'not') return `¬ turns ${a ? 'true into false' : 'false into true'}.`
  const b = val(n.kids[1])
  switch (n.f.k) {
    case 'and': return v ? '∧ is true: both sides are true.' : `∧ is false: ${both(a, b)} false, and one is enough.`
    case 'or': return v ? `∨ is true: ${a && b ? 'both sides are' : a ? 'the left side is' : 'the right side is'} true, and one is enough.` : '∨ is false: neither side is true.'
    case 'xor': return v ? '⊕ is true: the two sides differ.' : '⊕ is false: the two sides are the same.'
    case 'iff': return v ? '↔ is true: the two sides agree.' : '↔ is false: the two sides differ.'
    case 'imp': return !v ? '→ is false: the left side is true and the right side is not. This is the only way to break the promise.' : a ? '→ is true: the left side came true and the right side followed.' : '→ is true: the left side is false, so the promise was never put to the test.'
    default: return `⊙ gives ${v ? 'true' : 'false'} here.`
  }
}
