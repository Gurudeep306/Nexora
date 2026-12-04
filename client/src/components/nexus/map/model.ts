/*
 * The Nexus map's model (NexusMap.tsx): every subject placed by field (a row)
 * and by how much it builds on (a column, from Foundations to Specialist),
 * with the real links between subjects taken from the topics' cross-subject
 * prerequisites. Pure functions, so tests/nexus-map.test.js can check them.
 */
import type { WebCluster, WebRoute, WebStream } from '../types'

/** What the page gives the map: the merged web plus where you are and your goal. */
export interface MapData {
  clusters: WebCluster[]
  streams: WebStream[]
  routes: WebRoute[]
  /** concept keys "subject:id" due for review */
  due: Set<string>
  next: string | null
  here: string | null
  goal: string | null
  /** goal plan: concept keys in learning order */
  planOrder: string[] | null
}

export const TIERS = [
  { name: 'Foundations', hint: 'Start anywhere here' },
  { name: 'Core', hint: 'Needs a foundation or two' },
  { name: 'Building on', hint: 'Builds on the core' },
  { name: 'Advanced', hint: 'Several subjects first' },
  { name: 'Specialist', hint: 'The far end of a path' },
] as const

/** How deep a subject's longest prerequisite chain is, folded into a tier. */
export function tierOf(level: number): number {
  return level <= 1 ? 0 : level <= 3 ? 1 : level <= 5 ? 2 : level <= 8 ? 3 : 4
}

export interface Subject {
  c: WebCluster
  field: string
  level: number
  tier: number
  /** subjects it needs first (ids) */
  needs: string[]
  /** subjects it leads to (ids) */
  leads: string[]
  total: number
  learned: number
  due: number
}
export interface Field {
  id: string
  name: string
  hue: string
  subjects: Subject[]
  total: number
  learned: number
}

export function buildMap(clusters: WebCluster[], streams: WebStream[], due: Set<string>): { fields: Field[]; byId: Map<string, Subject> } {
  const ids = new Set(clusters.map((c) => c.id))
  const needs = new Map<string, Set<string>>()
  const leads = new Map<string, Set<string>>()
  for (const c of clusters) {
    needs.set(c.id, new Set())
    if (!leads.has(c.id)) leads.set(c.id, new Set())
  }
  for (const c of clusters)
    for (const n of c.nodes)
      for (const x of n.cx ?? []) {
        const p = x.split(':')[0]
        if (p === c.id || !ids.has(p)) continue
        needs.get(c.id)!.add(p)
        leads.get(p)!.add(c.id)
      }
  // longest chain of prerequisites; a loop counts as no further depth
  const level = new Map<string, number>()
  const walking = new Set<string>()
  const depth = (id: string): number => {
    const hit = level.get(id)
    if (hit !== undefined) return hit
    if (walking.has(id)) return 0
    walking.add(id)
    let m = 0
    for (const p of needs.get(id) ?? []) m = Math.max(m, 1 + depth(p))
    walking.delete(id)
    level.set(id, m)
    return m
  }
  const byId = new Map<string, Subject>()
  for (const c of clusters) {
    const lv = depth(c.id)
    byId.set(c.id, {
      c,
      field: c.stream,
      level: lv,
      tier: tierOf(lv),
      needs: [...needs.get(c.id)!],
      leads: [...leads.get(c.id)!],
      total: c.nodes.length,
      learned: c.nodes.filter((n) => n.s === 2).length,
      due: c.nodes.filter((n) => due.has(`${c.id}:${n.id}`)).length,
    })
  }
  const known = new Set(streams.map((s) => s.id))
  const lanes = [...streams].sort((a, b) => a.order - b.order)
  if (clusters.some((c) => !known.has(c.stream))) lanes.push({ id: '_other', name: 'More subjects', hue: '#888888', order: 999 })
  const fields: Field[] = []
  for (const st of lanes) {
    const subjects = [...byId.values()]
      .filter((s) => (known.has(s.field) ? s.field === st.id : st.id === '_other'))
      .sort((a, b) => a.level - b.level || a.c.order - b.c.order)
    if (!subjects.length) continue
    fields.push({ id: st.id, name: st.name, hue: st.hue, subjects, total: subjects.reduce((n, s) => n + s.total, 0), learned: subjects.reduce((n, s) => n + s.learned, 0) })
  }
  return { fields, byId }
}

/** Everything a subject needs, directly or further back (for a goal). */
export function ancestors(byId: Map<string, Subject>, id: string): Set<string> {
  const out = new Set<string>()
  const stack = [id]
  while (stack.length) {
    const s = byId.get(stack.pop()!)
    for (const p of s?.needs ?? []) {
      if (out.has(p)) continue
      out.add(p)
      stack.push(p)
    }
  }
  return out
}

type R = { x: number; y: number; w: number; h: number }

/** A line through points with rounded corners (radius r). */
function rounded(pts: [number, number][], r = 10): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1]
    const [x, y] = pts[i]
    const [nx, ny] = pts[i + 1]
    const k1 = Math.min(r, Math.hypot(x - px, y - py) / 2)
    const k2 = Math.min(r, Math.hypot(nx - x, ny - y) / 2)
    const ax = x - Math.sign(x - px) * k1
    const ay = y - Math.sign(y - py) * k1
    const bx = x + Math.sign(nx - x) * k2
    const by = y + Math.sign(ny - y) * k2
    d += ` L${ax} ${ay} Q${x} ${y} ${bx} ${by}`
  }
  const [lx, ly] = pts[pts.length - 1]
  return d + ` L${lx} ${ly}`
}

/**
 * A link drawn like a metro line: out of one card, along the gap between
 * columns, into the other. `lane` spreads lines that share a gap.
 */
export function linkPath(a: R, b: R, gap = 24, lane = 0): string {
  const ay = a.y + a.h / 2
  const by = b.y + b.h / 2
  const off = ((lane % 3) - 1) * 4
  if (b.x >= a.x + a.w - 1) {
    // forward: leave on the right, run down the gap left of the target
    const gx = b.x - gap / 2 + off
    if (Math.abs(ay - by) < 2) return `M${a.x + a.w} ${ay} L${b.x} ${by}`
    return rounded([
      [a.x + a.w, ay],
      [gx, ay],
      [gx, by],
      [b.x, by],
    ])
  }
  if (b.x + b.w <= a.x + 1) {
    // backward: leave on the left, run down the gap right of the target
    const gx = b.x + b.w + gap / 2 + off
    return rounded([
      [a.x, ay],
      [gx, ay],
      [gx, by],
      [b.x + b.w, by],
    ])
  }
  // same column: a bracket on the left side
  const gx = a.x - gap / 2 + off
  return rounded([
    [a.x, ay],
    [gx, ay],
    [gx, by],
    [b.x, by],
  ])
}
