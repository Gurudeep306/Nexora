/* An operator tree: tables at the bottom, rows flowing up to the root. Labels break between words, and a node keeps its id when it moves. */
import type { PlanNode, PlanPanel } from '../picture.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import { curve, missing, sans, wrap } from './shape.ts'

const LINE = 16
const GAP = 12
const BETWEEN = 30
const lines = (n: PlanNode, max: number) => wrap(n.label, max)
const noteW = (n: PlanNode) => sans(n.note ?? '', 11, 500)

function place(p: PlanPanel, max: number) {
  const by = new Map(p.nodes.map((n) => [n.id, n]))
  const spots = new Map<string, { x: number; y: number; w: number; h: number; ls: string[] }>()
  const wide = (n: PlanNode) => Math.max(34, noteW(n) + 4, ...lines(n, max).map((l) => sans(l) + 18))
  const tall = (n: PlanNode) => lines(n, max).length * LINE + 10
  const levels: number[] = []
  const deep = (id: string, l: number) => {
    const n = by.get(id)!
    levels[l] = Math.max(levels[l] ?? 0, tall(n) + (n.note ? 15 : 0))
    n.children?.forEach((c) => deep(c, l + 1))
  }
  deep(p.root, 0)
  const top = levels.map((_, l) => levels.slice(0, l).reduce((a, b) => a + b + BETWEEN, 0))
  /** Places a subtree with its left edge at x; gives its width and the middle of its root. */
  const go = (id: string, x: number, l: number): { w: number; mid: number } => {
    const n = by.get(id)!
    const w = wide(n)
    let inner = 0
    const mids = (n.children ?? []).map((c) => {
      const k = go(c, x + inner, l + 1)
      inner += k.w + GAP
      return k.mid
    })
    inner = Math.max(0, inner - GAP)
    let mid = mids.length ? (mids[0] + mids[mids.length - 1]) / 2 : x + w / 2
    let push = Math.max(0, x + w / 2 - mid)
    if (push && mids.length) shift(n.children!, push)
    else push = 0
    mid += push
    spots.set(id, { x: mid - w / 2, y: top[l] + (n.note ? 15 : 0), w, h: tall(n), ls: lines(n, max) })
    return { w: Math.max(inner + push, mid + w / 2 - x), mid }
  }
  const shift = (ids: string[], dx: number) => ids.forEach((c) => {
    spots.get(c)!.x += dx
    shift(by.get(c)!.children ?? [], dx)
  })
  const { w } = go(p.root, 0, 0)
  return { spots, w, h: top[top.length - 1] + levels[levels.length - 1] + 2 }
}

export const layout: Layout<PlanPanel> = (steps, width) => {
  // The widest labels that still let every step's tree stand on the stage.
  const max = [240, 190, 150, 120, 95, 75, 60].find((m) => steps.every((s) => place(s, m).w <= width)) ?? 50
  const lays = steps.map((s) => place(s, max))
  return {
    need: Math.max(...lays.map((l) => l.w)),
    h: Math.max(...lays.map((l) => l.h)),
    steps: steps.map((s, i) => {
      const { spots, w } = lays[i]
      const left = (width - w) / 2
      const out: Item[] = []
      for (const n of s.nodes) {
        const at = spots.get(n.id)
        if (!at) continue
        for (const c of n.children ?? []) {
          const q = spots.get(c)!
          const up = s.nodes.find((m) => m.id === c)!
          const [x0, y0, x1, y1] = [left + q.x + q.w / 2, q.y - (up.note ? 15 + 1.5 * (up.flow ?? 0) : 0), left + at.x + at.w / 2, at.y + at.h]
          const m = (y0 - y1) / 2
          out.push({ k: 'path', id: `e.${c}`, cls: up.flow ? `db-arrow db-flow${up.flow}` : 'db-arrow', tone: up.tone === 'now' ? 'now' : undefined, d: curve([x0, y0], [x0, y0 - m], [x1, y1 + m], [x1, y1]) })
        }
        out.push({ k: 'rect', id: `n.${n.id}`, cls: n.children?.length ? 'db-op' : 'db-op db-base', x: left + at.x, y: at.y, w: at.w, h: at.h, r: 6, tone: n.tone })
        at.ls.forEach((t, k) => out.push({ k: 'text', id: `n.${n.id}.${k}`, cls: 'db-op-t', x: left + at.x + at.w / 2, y: at.y + 5 + LINE * (k + 0.5), t, anchor: 'middle', tone: n.tone }))
        if (n.note) out.push({ k: 'text', id: `n.${n.id}.note`, cls: 'db-note', x: left + at.x + at.w / 2, y: at.y - 8, t: n.note, anchor: 'middle', tone: n.tone })
      }
      return out
    }),
  }
}

export function planProblems(p: PlanPanel): string[] {
  return missing([p.root, ...p.nodes.flatMap((n) => n.children ?? [])], p.nodes.map((n) => n.id)).map((m) => `${p.id}: there is no operator ${m}`)
}
