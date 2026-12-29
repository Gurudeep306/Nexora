/*
  A B-tree or B+ tree. Keys are things of their own: when a node splits they glide into the new nodes, and a key that is copied up
  starts from the one it was copied from. On a narrow stage the tree lies on its side, root at the left, and where even that is too
  wide the keys of a node stand on each other.
*/
import type { KeysPanel, TreeNode } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { curve, head, missing, mono, sans } from './shape.ts'

const H = 26
const LEVEL = 66
const keyId = (k: TreeNode['keys'][number]) => k.id ?? String(k.v)
type Way = 'down' | 'side' | 'stack'

interface Spot { x: number; y: number; w: number; h: number; level: number }

/** The nodes that hang on the root, with their depth, parents before children and left before right. */
function walk(p: KeysPanel) {
  const by = new Map(p.nodes.map((n) => [n.id, n]))
  const out: { n: TreeNode; level: number }[] = []
  const go = (id: string, level: number) => {
    const n = by.get(id)
    if (!n || out.some((o) => o.n === n)) return
    out.push({ n, level })
    n.children?.forEach((c) => go(c, level + 1))
  }
  go(p.root, 0)
  return { by, order: out }
}

function place(p: KeysPanel, way: Way, cell: number, note: boolean) {
  const { by, order } = walk(p)
  // A node that holds one key too many shows it outside its box, until it splits.
  const more = order.some((o) => o.n.keys.length > p.slots)
  const node = way === 'stack' ? { w: cell, h: p.slots * 21 } : { w: p.slots * cell, h: H }
  const depth = Math.max(...order.map((o) => o.level))
  const spots = new Map<string, Spot>()
  // Across the tree: leaves one after another, a parent over the middle of its children.
  const size = (way === 'down' ? node.w : node.h) + (way !== 'down' && note ? 14 : 0)
  const gap = way === 'down' ? 16 : 12
  let next = 0
  const go = (id: string, level: number): number => {
    const kids = (by.get(id)?.children ?? []).filter((c) => by.has(c))
    let at: number
    if (kids.length) {
      const mids = kids.map((c) => go(c, level + 1))
      at = (mids[0] + mids[mids.length - 1]) / 2
    } else {
      at = next + size / 2
      next += size + gap
    }
    const along = way === 'down' ? { x: at - node.w / 2, y: level * LEVEL } : { x: level * (node.w + 26), y: at - size / 2 }
    spots.set(id, { ...along, w: node.w, h: node.h, level })
    return at
  }
  go(p.root, 0)
  if (more && way !== 'stack') for (const s of spots.values()) s.x += cell
  const w = way === 'down' ? Math.max(next - gap, node.w) + (more ? 2 * cell : 0) : (depth + 1) * node.w + depth * 26 + (more && way === 'side' ? 2 * cell : 0)
  const h = way === 'down' ? depth * LEVEL + H + (note ? 16 : 0) + 4 : next - gap + (more && way === 'stack' ? 21 : 2)
  return { spots, w, h, order, by }
}

export const layout: Layout<KeysPanel> = (steps, width) => {
  const text = Math.max(...steps.flatMap((s) => s.nodes.flatMap((n) => n.keys.map((k) => mono(String(k.v), 12.5)))), 14)
  const note = steps.some((s) => s.nodes.some((n) => n.note))
  const fits = (way: Way, cell: number) => steps.every((s) => place(s, way, cell, note).w <= width)
  const roomy = Math.ceil(text) + 14
  const tight = Math.ceil(text) + 7
  const tries: [Way, number][] = [['down', roomy], ['down', tight], ['side', roomy], ['side', tight], ['stack', roomy]]
  const [way, cell] = tries.find(([w, c]) => fits(w, c)) ?? ['stack', tight]
  const lays = steps.map((s) => place(s, way, cell, note))
  const h = Math.max(...lays.map((l) => l.h))
  return {
    need: Math.max(...lays.map((l) => l.w)), h,
    steps: steps.map((s, i) => {
      const { spots, w, order, by } = lays[i]
      const left = (width - w) / 2
      const out: Item[] = []
      const texts: Item[] = []
      const lit = new Set(s.path)
      for (const { n } of order) {
        const at = spots.get(n.id)!
        const [x, y] = [left + at.x, at.y]
        out.push({ k: 'rect', id: `n.${n.id}`, cls: 'db-node', x, y, w: at.w, h: at.h, r: 5, tone: n.tone })
        const step = way === 'stack' ? 21 : cell
        for (let k = 1; k < s.slots; k++) out.push({ k: 'path', id: `n.${n.id}.s${k}`, cls: 'db-slot', d: way === 'stack' ? line([x + 5, y + k * step], [x + at.w - 5, y + k * step]) : line([x + k * step, y + 5], [x + k * step, y + H - 5]) })
        n.keys.forEach((key, k) => {
          const c: Pt = way === 'stack' ? [x + at.w / 2, y + (k + 0.5) * step] : [x + (k + 0.5) * step, y + H / 2]
          const from = key.from === undefined ? undefined : `${s.id}.k.${key.from}`
          if (key.tone || k >= s.slots) texts.push({ k: 'rect', id: `k.${keyId(key)}.box`, cls: 'db-key', x: c[0] - cell / 2 + 2, y: c[1] - 9, w: cell - 4, h: 18, r: 4, tone: key.tone ?? 'bad' })
          texts.push({ k: 'text', id: `k.${keyId(key)}`, cls: 'db-key-t', x: c[0], y: c[1], t: String(key.v), anchor: 'middle', tone: key.tone ?? (k >= s.slots ? 'bad' : undefined), from })
        })
        // In a stack the extra key hangs under the box, where the note would stand; it says the same.
        if (n.note && !(way === 'stack' && n.keys.length > s.slots)) texts.push({ k: 'text', id: `n.${n.id}.note`, cls: 'db-note', x: way === 'down' ? x + at.w / 2 : x, y: y + at.h + 9, t: n.note, anchor: way === 'down' ? 'middle' : undefined, tone: n.tone })
        const kids = (n.children ?? []).filter((c) => by.has(c))
        kids.forEach((c, k) => {
          const q = spots.get(c)!
          const id = `${n.id}>${c}`
          const tone = lit.has(id) ? 'now' : undefined
          const [a, b]: [Pt, Pt] = way === 'down' ? [[x + Math.min(k, s.slots) * cell, y + H], [left + q.x + q.w / 2, q.y - 1]] : [[x + at.w, way === 'side' ? y + H / 2 : y + Math.min(at.h - 2, Math.max(2, k * step))], [left + q.x - 1, q.y + q.h / 2]]
          out.push({ k: 'path', id: `e.${id}`, cls: 'db-arrow', tone, d: way === 'down' ? curve(a, [a[0], a[1] + 18], [b[0], b[1] - 18], b) : curve(a, [a[0] + 12, a[1]], [b[0] - 12, b[1]], b) })
          out.push({ k: 'path', id: `e.${id}.head`, cls: 'db-head', tone, d: head(way === 'down' ? [b[0], b[1] - 9] : [b[0] - 9, b[1]], b, 6) })
        })
        const next = n.next && spots.get(n.next)
        if (next) {
          const id = `${n.id}>${n.next}`
          const tone = lit.has(id) ? 'now' : undefined
          const [a, b]: [Pt, Pt] = way === 'down' ? [[x + at.w, y + H / 2], [left + next.x - 1, next.y + H / 2]] : [[x + at.w / 2, y + at.h], [left + next.x + next.w / 2, next.y - 1]]
          out.push({ k: 'path', id: `e.${id}`, cls: 'db-arrow db-next', tone, d: line(a, b) }, { k: 'path', id: `e.${id}.head`, cls: 'db-head', tone, d: head(a, b, 6) })
        }
      }
      return [...out, ...texts]
    }),
  }
}

export function keysProblems(p: KeysPanel): string[] {
  const out = missing([p.root, ...p.nodes.flatMap((n) => [...(n.children ?? []), ...(n.next ? [n.next] : [])])], p.nodes.map((n) => n.id)).map((m) => `${p.id}: there is no node ${m}`)
  const { order } = walk(p)
  const ids = order.flatMap((o) => o.n.keys.map(keyId))
  const twice = ids.find((k, i) => ids.indexOf(k) !== i)
  if (twice !== undefined) out.push(`${p.id}: two keys have the id ${twice}; give the copy in the inner node an id of its own`)
  for (const { n } of order) if (n.keys.length > p.slots + 1) out.push(`${p.id}: node ${n.id} holds ${n.keys.length} keys for ${p.slots} places`)
  for (const n of p.nodes) if (sans(n.note ?? '', 11, 500) > 90) out.push(`${p.id}: the note “${n.note}” is too long`)
  return out
}
