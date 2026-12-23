/*
  Nexora Motion, grammars: one picture as plain data. A scene is a list of
  pieces with a place and a list of lines between them; GrammarStage glides
  every piece from its old place to its new one, so a view only says where
  things are, never how they move. Places are worked out from the width, for
  the whole run at once, so nothing jumps while it plays.
*/
import { EPS, isVar, leaves, type Tree } from './grammar.ts'

export type Tone = 'now' | 'hot' | 'named' | 'quiet' | 'good' | 'bad' | 'gone' | 'read'

export interface Piece {
  id: string
  /** var: a variable (circle) · term: a terminal (filled tile) · chip: a right side · cell: a box of a table · dot: a point · text */
  kind: 'var' | 'term' | 'chip' | 'cell' | 'dot' | 'text'
  /** Centre. */
  x: number
  y: number
  w: number
  h: number
  text: string
  tone?: Tone
  /** The piece it comes out of when it is new. */
  from?: string
  size?: number
  mono?: boolean
  bold?: boolean
  /** Text: which end sits at x. */
  anchor?: 'start' | 'end'
}
export interface Line {
  id: string
  /** Ends: a piece, or a fixed point. */
  a: string | [number, number]
  b: string | [number, number]
  /** line: straight, trimmed at the pieces · arc: over the pieces, `lift` high · bracket: a flat bracket from a to b, open to the bottom (lift > 0) or the top · loop: from a piece back to itself, `lift` is the side in degrees. */
  kind?: 'line' | 'arc' | 'bracket' | 'loop'
  /** line: an arrow head at b; `lift` moves the line aside, for a pair of arrows. */
  head?: boolean
  lift?: number
  tone?: Tone
  /** Drawn dashed. */
  dashed?: boolean
}
export interface Scene {
  w: number
  h: number
  pieces: Piece[]
  lines: Line[]
  /** The places a tree will fill: links as [x1, y1, x2, y2], drawn very faintly so no step shows an empty stage. */
  plan?: [number, number, number, number][]
}
export interface RuleRow {
  lhs: string
  alts: { text: string; tone?: Tone }[]
}
export interface GrammarFrame {
  title: string
  text?: string
  result?: string
  verdict?: 'accept' | 'reject'
  /** The rules beside the drawing, the one in use marked. */
  rules?: RuleRow[]
  scene: (width: number) => Scene
}

/** Width of mono text at a size. */
export const monoW = (s: string, size = 13) => [...s].length * size * 0.602
/** Width of interface text at a size (a safe upper estimate). */
export const sansW = (s: string, size = 13) => [...s].length * size * 0.54


/* ── trees ───────────────────────────────────────────────────────────── */

export interface TreePlace {
  at: Record<string, [number, number]>
  /** Room for one leaf. */
  slot: number
  r: number
  h: number
}

/** Places every node of a finished tree in a band [x0, x0 + width]: a slot per leaf, parents over their children. */
export function placeTree(t: Tree, x0: number, width: number, y0 = 0): TreePlace {
  const n = leaves(t).length
  const slot = Math.min(46, width / n)
  const r = Math.max(9, Math.min(15, slot * 0.42))
  const left = x0 + (width - slot * n) / 2
  const at: Record<string, [number, number]> = {}
  let k = 0
  let deep = 0
  const depthOf = (x: Tree): number => (x.kids ? 1 + Math.max(...x.kids.map(depthOf)) : 0)
  const levels = depthOf(t)
  const row = Math.max(2 * r + 9, Math.min(50, 300 / Math.max(1, levels)))
  const go = (x: Tree, d: number): number => {
    deep = Math.max(deep, d)
    const cx = x.kids ? mid(x.kids.map((c) => go(c, d + 1))) : left + slot * (k++ + 0.5)
    at[x.id] = [cx, y0 + r + 1 + d * row]
    return cx
  }
  const mid = (xs: number[]) => (xs[0] + xs[xs.length - 1]) / 2
  go(t, 0)
  return { at, slot, r, h: 2 * r + 2 + deep * row }
}

/** The pieces of a tree, showing only the nodes whose parent has been replaced. */
export function treePieces(t: Tree, place: TreePlace, open: Set<string>, opts: { key?: string; now?: string; fresh?: string; marks?: Record<string, Tone> } = {}): Pick<Scene, 'pieces' | 'lines'> {
  const { key = '', now, fresh, marks = {} } = opts
  const pieces: Piece[] = []
  const lines: Line[] = []
  const d = place.r * 2
  const go = (x: Tree, up?: Tree) => {
    const [cx, cy] = place.at[x.id]
    const variable = isVar(x.sym)
    const tone: Tone | undefined = marks[x.id] ?? (x.id === now ? 'now' : x.sym === EPS ? 'quiet' : undefined)
    pieces.push({ id: key + x.id, kind: variable ? 'var' : x.sym === EPS ? 'text' : 'term', x: cx, y: cy, w: variable ? d : Math.max(d - 2, monoW(x.sym) + 8), h: d - 2, text: x.sym, tone, from: up && key + up.id, mono: true, size: d < 24 ? 12 : 13 })
    if (up) lines.push({ id: `${key}${up.id}>${x.id}`, a: key + up.id, b: key + x.id, tone: up.id === fresh ? 'hot' : undefined })
    if (x.kids && open.has(x.id)) x.kids.forEach((k) => go(k, x))
  }
  go(t)
  return { pieces, lines }
}

/** The links of the finished tree that are still to come, for the faint plan behind it. */
export const planOf = (t: Tree, place: TreePlace, open: Set<string>): [number, number, number, number][] =>
  (t.kids ?? []).flatMap((k) => [...(open.has(t.id) ? [] : [[...place.at[t.id], ...place.at[k.id]] as [number, number, number, number]]), ...planOf(k, place, open)])

/** The string so far, as a row of tiles that sit straight under their places in the tree. */
export function frontier(t: Tree, place: TreePlace, open: Set<string>, y: number, key = 'f:'): Piece[] {
  const out: Piece[] = []
  const go = (x: Tree, up?: string) => {
    if (x.kids && open.has(x.id)) return x.kids.forEach((k) => go(k, x.id))
    if (x.sym === EPS) return
    const w = Math.max(Math.min(26, place.slot - 2), monoW(x.sym) + 4)
    out.push({ id: key + x.id, kind: isVar(x.sym) ? 'var' : 'term', x: place.at[x.id][0], y, w: isVar(x.sym) ? Math.min(w, 26) : w, h: 26, text: x.sym, from: up && key + up, mono: true })
  }
  go(t)
  return out
}

/** A row of equal tiles around a centre: places and a size that fit. */
export function rowOf(n: number, width: number, max = 34, gap = 3): { x: (i: number) => number; size: number; step: number } {
  const step = Math.min(max + gap, width / Math.max(1, n))
  const x0 = (width - step * n) / 2
  return { x: (i) => x0 + step * (i + 0.5), size: step - gap, step }
}

/** What is wrong with a scene as a picture: pieces on each other, over the edge, or too small to read. */
export function sceneProblems(s: Scene): string[] {
  const out: string[] = []
  const box = (p: Piece) => {
    const w = p.kind === 'text' ? (p.mono ? monoW(p.text, p.size) : sansW(p.text, p.size)) : p.w
    const x = p.anchor === 'start' ? p.x : p.anchor === 'end' ? p.x - w : p.x - w / 2
    const h = p.kind === 'text' ? (p.size ?? 13) : p.h
    return [x, p.y - h / 2, x + w, p.y + h / 2]
  }
  const ids = new Set<string>()
  for (const p of s.pieces) {
    if (ids.has(p.id)) out.push(`two pieces are called ${p.id}`)
    ids.add(p.id)
    const [a, b, c, d] = box(p)
    if (a < -1 || b < -1 || c > s.w + 1 || d > s.h + 1) out.push(`${p.id} “${p.text}” leaves the picture`)
    if ((p.size ?? 13) < 11) out.push(`${p.id} has text under 11 px`)
    if (p.kind !== 'text' && p.kind !== 'dot' && p.kind !== 'cell' && (p.mono ? monoW(p.text, p.size) : sansW(p.text, p.size)) > p.w + 1) out.push(`“${p.text}” does not fit ${p.id}`)
  }
  for (let i = 0; i < s.pieces.length; i++) for (let j = i + 1; j < s.pieces.length; j++) {
    const [p, q] = [s.pieces[i], s.pieces[j]]
    if (p.kind === 'dot' || q.kind === 'dot') continue
    const [a, b, c, d] = box(p)
    const [e, f, g, h] = box(q)
    // A cell may hold text; nothing else may touch.
    const inside = (p.kind === 'cell' && q.kind !== 'cell') || (q.kind === 'cell' && p.kind !== 'cell')
    if (!inside && Math.min(c, g) - Math.max(a, e) > 0.6 && Math.min(d, h) - Math.max(b, f) > 0.6) out.push(`${p.id} “${p.text}” and ${q.id} “${q.text}” overlap`)
  }
  for (const l of s.lines) for (const e of [l.a, l.b]) if (typeof e === 'string' && !ids.has(e)) out.push(`line ${l.id} ends at ${e}, which is not drawn`)
  return out
}
