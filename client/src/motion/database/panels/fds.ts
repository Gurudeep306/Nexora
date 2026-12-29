/*
  The dependency diagram: attributes in a row, and under them one line for each dependency, with a dot under each attribute of its left
  side and an arrow up to each of its right side. Brackets over the row name sets: a key, a part of a decomposition.
  Where the row does not fit, on a phone, the drawing lies on its side: attributes below each other, the lines beside them.
*/
import type { FdsPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { head, missing, sans, union } from './shape.ts'

const H = 28
const LANE = 24
const OVER = 24

export const layout: Layout<FdsPanel> = (steps, width) => {
  const attrs = union(steps.map((s) => s.attrs), (a) => a.id)
  const names = new Map(steps.flatMap((s) => s.attrs.map((a) => [a.id, a.name ?? a.id])))
  const fds = union(steps.map((s) => s.fds), (f) => f.id)
  const groups = union(steps.map((s) => s.groups ?? []), (g) => g.id)
  const least = attrs.map((a) => Math.max(28, sans(names.get(a)!, 12.5) + 12))
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const need = sum(least) + 6 * (attrs.length - 1)
  if (need > width) return beside(steps, width, attrs, names, fds, groups, Math.max(...least))
  const more = Math.max(0, Math.min(18, (width - need) / attrs.length))
  const gap = 6 + more / 2
  const ws = least.map((w) => w + more / 2)
  const left = Math.max(0, (width - sum(ws) - gap * (attrs.length - 1)) / 2)
  const x0 = new Map(attrs.map((a, i) => [a, left + sum(ws.slice(0, i)) + gap * i]))
  const w = new Map(attrs.map((a, i) => [a, ws[i]]))
  const top = groups.length * OVER
  const lane = (f: string) => top + H + 14 + fds.indexOf(f) * LANE + 8
  // Where one attribute has several lines, each gets its own place under it.
  const uses = new Map(attrs.map((a) => [a, fds.filter((id) => steps.some((s) => s.fds.some((f) => f.id === id && (f.left.includes(a) || f.right.includes(a)))))]))
  const x = (a: string, f: string) => {
    const u = uses.get(a)!
    const n = u.length
    return x0.get(a)! + w.get(a)! / 2 + (u.indexOf(f) - (n - 1) / 2) * Math.min(9, (w.get(a)! - 8) / Math.max(1, n))
  }
  return {
    need, h: top + H + (fds.length ? 14 + fds.length * LANE : 0) + 4,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const g of s.groups ?? []) {
        const y = groups.indexOf(g.id) * OVER + 17
        const mine = attrs.filter((a) => g.attrs.includes(a))
        if (!mine.length) continue
        // One stretch for each run of neighbours, so that a gap in the set is seen.
        const runs = mine.reduce<string[][]>((r, a) => {
          const last = r.at(-1)
          if (last && attrs.indexOf(a) === attrs.indexOf(last.at(-1)!) + 1) last.push(a)
          else r.push([a])
          return r
        }, [])
        runs.forEach((r, k) => out.push({ k: 'path', id: `g.${g.id}.${k}`, cls: 'nt-brace', tone: g.tone, d: line([x0.get(r[0])! + 2, y + 4], [x0.get(r[0])! + 2, y], [x0.get(r.at(-1)!)! + w.get(r.at(-1)!)! - 2, y], [x0.get(r.at(-1)!)! + w.get(r.at(-1)!)! - 2, y + 4]) }))
        const wide = sans(g.name, 11.5)
        out.push({ k: 'text', id: `g.${g.id}.name`, cls: 'nt-brace-t', tone: g.tone, x: Math.min(width - wide, x0.get(mine[0])! + 2), y: y - 8, t: g.name })
      }
      for (const f of s.fds) {
        const y = lane(f.id)
        const ends = [...f.left, ...f.right].map((a) => x(a, f.id))
        const id = `f.${f.id}`
        out.push({ k: 'path', id, cls: 'db-fd', tone: f.tone, d: line([Math.min(...ends), y], [Math.max(...ends), y]) })
        for (const a of f.left) out.push({ k: 'path', id: `${id}.${a}.l`, cls: 'db-fd', tone: f.tone, d: line([x(a, f.id), top + H + 2], [x(a, f.id), y]) }, { k: 'rect', id: `${id}.${a}.dot`, cls: 'db-dot', tone: f.tone, x: x(a, f.id) - 3, y: y - 3, w: 6, h: 6, r: 3 })
        for (const a of f.right) {
          const [p, q]: Pt[] = [[x(a, f.id), y], [x(a, f.id), top + H + 2]]
          out.push({ k: 'path', id: `${id}.${a}.r`, cls: 'db-fd', tone: f.tone, d: line(p, q) }, { k: 'path', id: `${id}.${a}.head`, cls: 'db-head', tone: f.tone, d: head(p, q) })
        }
      }
      for (const a of s.attrs) {
        out.push({ k: 'rect', id: `at.${a.id}`, cls: 'db-attr', x: x0.get(a.id)!, y: top, w: w.get(a.id)!, h: H, r: 5, tone: a.tone })
        out.push({ k: 'text', id: `at.${a.id}.t`, cls: 'db-attr-t', x: x0.get(a.id)! + w.get(a.id)! / 2, y: top + H / 2, t: a.name ?? a.id, anchor: 'middle', tone: a.tone })
      }
      return out
    }),
  }
}

/** Attributes below each other, dependencies as columns, brackets at the right with their names under the drawing. */
function beside(steps: FdsPanel[], width: number, attrs: string[], names: Map<string, string>, fds: string[], groups: string[], w: number): ReturnType<Layout<FdsPanel>> {
  const [BOX, STEP] = [26, 31]
  const wide = 16 + fds.length * LANE + (groups.length ? 6 + groups.length * 18 : 0)
  const x0 = Math.max(0, (width - w - wide) / 2)
  const edge = x0 + w
  const top = groups.length ? 20 : 0
  const y0 = (a: string) => top + attrs.indexOf(a) * STEP
  const lane = (f: string) => edge + 16 + fds.indexOf(f) * LANE + 6
  const brace = (g: string) => edge + 22 + fds.length * LANE + groups.indexOf(g) * 18
  const uses = new Map(attrs.map((a) => [a, fds.filter((id) => steps.some((s) => s.fds.some((f) => f.id === id && (f.left.includes(a) || f.right.includes(a)))))]))
  const y = (a: string, f: string) => {
    const u = uses.get(a)!
    return y0(a) + BOX / 2 + (u.indexOf(f) - (u.length - 1) / 2) * Math.min(7, (BOX - 6) / Math.max(1, u.length))
  }
  const foot = top + attrs.length * STEP
  // R1, R2 need no line of their own: the number over the bracket says it.
  const spoken = steps.some((s) => (s.groups ?? []).some((g) => !/^R\d+$/.test(g.name)))
  return {
    need: w + wide, h: foot + (spoken ? groups.length * 18 : 0) + 4,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const f of s.fds) {
        const x = lane(f.id)
        const ends = [...f.left, ...f.right].map((a) => y(a, f.id))
        const id = `f.${f.id}`
        out.push({ k: 'path', id, cls: 'db-fd', tone: f.tone, d: line([x, Math.min(...ends)], [x, Math.max(...ends)]) })
        for (const a of f.left) out.push({ k: 'path', id: `${id}.${a}.l`, cls: 'db-fd', tone: f.tone, d: line([edge + 2, y(a, f.id)], [x, y(a, f.id)]) }, { k: 'rect', id: `${id}.${a}.dot`, cls: 'db-dot', tone: f.tone, x: x - 3, y: y(a, f.id) - 3, w: 6, h: 6, r: 3 })
        for (const a of f.right) {
          const [p, q]: Pt[] = [[x, y(a, f.id)], [edge + 2, y(a, f.id)]]
          out.push({ k: 'path', id: `${id}.${a}.r`, cls: 'db-fd', tone: f.tone, d: line(p, q) }, { k: 'path', id: `${id}.${a}.head`, cls: 'db-head', tone: f.tone, d: head(p, q) })
        }
      }
      for (const a of s.attrs) {
        out.push({ k: 'rect', id: `at.${a.id}`, cls: 'db-attr', x: x0, y: y0(a.id), w, h: BOX, r: 5, tone: a.tone })
        out.push({ k: 'text', id: `at.${a.id}.t`, cls: 'db-attr-t', x: x0 + w / 2, y: y0(a.id) + BOX / 2, t: a.name ?? names.get(a.id)!, anchor: 'middle', tone: a.tone })
      }
      for (const g of s.groups ?? []) {
        const x = brace(g.id)
        const n = groups.indexOf(g.id)
        const mine = attrs.filter((a) => g.attrs.includes(a))
        if (!mine.length) continue
        const runs = mine.reduce<string[][]>((r, a) => { const l = r.at(-1); if (l && attrs.indexOf(a) === attrs.indexOf(l.at(-1)!) + 1) l.push(a); else r.push([a]); return r }, [])
        runs.forEach((r, k) => { const [p, q] = [y0(r[0]) + 2, y0(r.at(-1)!) + BOX - 2]; out.push({ k: 'path', id: `g.${g.id}.${k}`, cls: 'nt-brace', tone: g.tone, d: line([x - 4, p], [x, p], [x, q], [x - 4, q]) }) })
        out.push({ k: 'text', id: `g.${g.id}.no`, cls: 'nt-brace-t', tone: g.tone, x, y: 9, t: String(n + 1), anchor: 'middle' })
        if (spoken) out.push({ k: 'text', id: `g.${g.id}.name`, cls: 'nt-brace-t', tone: g.tone, x: x0, y: foot + n * 18 + 8, t: `${n + 1}: ${g.name}` })
      }
      return out
    }),
  }
}

export function fdsProblems(p: FdsPanel): string[] {
  const out = missing([...p.fds.flatMap((f) => [...f.left, ...f.right]), ...(p.groups ?? []).flatMap((g) => g.attrs)], p.attrs.map((a) => a.id)).map((m) => `${p.id}: there is no attribute ${m}`)
  for (const f of p.fds) if (!f.left.length || !f.right.length) out.push(`${p.id}: the dependency ${f.id} has an empty side`)
  if (p.fds.length > 7) out.push(`${p.id}: ${p.fds.length} dependencies; at most 7`)
  return out
}
