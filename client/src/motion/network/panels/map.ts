/*
  The network map: machines at their column and row, links between them, packets
  on the links. A map too wide for the stage turns: columns become rows.
*/
import { textWidth } from '../../layout.ts'
import type { Layer, MapLink, MapNode, MapPacket, MapPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from './item.ts'

export const ART = { w: 52, h: 40 }
const NAME = 16
const NOTE = 15
const PKT = 22
const nameW = (t: string) => textWidth(t, 12.5, false)
const noteW = (t: string) => textWidth(t, 11, true, 500)
const labelW = (t: string) => textWidth(t, 11.5, false, 500)

interface Spot { x: number; y: number; w: number; h: number; name: string; part: MapNode['part'] }

/** Column widths, row heights and the centre of every machine, for all steps at once. */
function plan(steps: MapPanel[], width: number, turned: boolean) {
  const nodes = new Map<string, { at: Pt; name: string; note: string; part: MapNode['part'] }>()
  for (const s of steps) for (const n of s.nodes) {
    const old = nodes.get(n.id)
    const note = [old?.note ?? '', n.note ?? ''].reduce((a, b) => (noteW(b) > noteW(a) ? b : a))
    nodes.set(n.id, { at: turned ? [n.at[1], n.at[0]] : [...n.at], name: n.name, note, part: n.part })
  }
  const all = [...nodes.values()]
  const cols = Math.max(...all.map((n) => n.at[0])) + 1
  const rows = Math.max(...all.map((n) => n.at[1])) + 1
  const wide = Array.from({ length: Math.ceil(cols) }, (_, c) => Math.max(ART.w, ...all.filter((n) => Math.round(n.at[0]) === c).map((n) => Math.max(nameW(n.name), noteW(n.note)) + 6)))
  const labels = steps.flatMap((s) => s.links)
  const label = Math.max(0, ...labels.map((l) => (l.label ? labelW(l.label) : 0)))
  const ports = labels.some((l) => l.ports?.some((p) => p !== undefined)) ? 26 : 0
  const gap = turned ? 8 : Math.max(26, label + 14, 14 + ports * 1.6)
  const need = wide.reduce((a, b) => a + b, 0) + gap * (cols - 1)
  const more = cols > 1 ? Math.max(0, Math.min(turned ? 70 : 90, (width - need) / (cols - 1))) : 0
  const used = need + more * (cols - 1)
  const text = NAME + (all.some((n) => n.note) ? NOTE : 0)
  // Packets waiting at one machine stand on each other.
  const pile = Math.max(1, ...steps.map((s) => Math.max(0, ...s.nodes.map((n) => (s.packets ?? []).filter((p) => p.at === n.id).length)))) - 1
  const between = (turned ? (label ? 40 : 32) + ports * 0.6 : 34) + (rows > 1 ? pile * (PKT + 3) : 0)
  const pitch = ART.h + text + between
  const left = Math.max(0, (width - used) / 2)
  const xs = wide.map((w, c) => left + wide.slice(0, c).reduce((a, b) => a + b, 0) + c * (gap + more) + w / 2)
  const mid = (v: number) => {
    const [a, b] = [Math.floor(v), Math.ceil(v)]
    return xs[a] + (xs[Math.min(b, xs.length - 1)] - xs[a]) * (v - a)
  }
  const top = PKT + 6 + pile * (PKT + 3)
  const spots = new Map<string, Spot>([...nodes].map(([id, n]) => [id, { x: mid(n.at[0]), y: top + ART.h / 2 + n.at[1] * pitch, w: Math.max(nameW(n.name), n.note ? noteW(n.note) : 0), h: NAME + (n.note ? NOTE : 0), name: n.name, part: n.part }]))
  return { spots, need, h: top + rows * pitch - between + 4 }
}

/** Where the straight line from one machine to another leaves its picture (or the words under it). */
function edge(s: Spot, to: Pt): Pt {
  const [dx, dy] = [to[0] - s.x, to[1] - s.y]
  const down = dy > 0 && Math.abs(dy) * (s.w / 2 + 4) > Math.abs(dx) * (ART.h / 2 + s.h)
  const [hw, hh] = down ? [Math.max(ART.w, s.w) / 2 + 4, ART.h / 2 + s.h + 3] : [ART.w / 2 + 3, ART.h / 2 + 3]
  const k = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity, 0.48)
  return [s.x + dx * k, s.y + dy * k]
}
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

export const layout: Layout<MapPanel> = (steps, width) => {
  const flat = plan(steps, width, false)
  const turned = flat.need > width && steps[0].turn !== false
  const { spots, need, h } = turned ? plan(steps, width, true) : flat
  /** Links on which a packet stops somewhere in the run, with its width: their labels stand clear of it. */
  const busy = new Map<string, number>()
  for (const p of steps.flatMap((s) => s.packets ?? [])) if (typeof p.at !== 'string') for (const k of [`${p.at[0]}.${p.at[1]}`, `${p.at[1]}.${p.at[0]}`]) busy.set(k, Math.max(busy.get(k) ?? 0, pieces(p).reduce((a, g) => a + g.w, 0)))
  /** The widest packet that stands at a machine: it covers the end of a wire that comes from above. */
  const standing = new Map<string, number>()
  for (const p of steps.flatMap((s) => s.packets ?? [])) if (typeof p.at === 'string') standing.set(p.at, Math.max(standing.get(p.at) ?? 0, pieces(p).reduce((a, g) => a + g.w, 0)))
  /** The camera: how a point of the whole map stands in this step's view. */
  const camera = (focus?: string[]) => {
    const seen = (focus ?? []).map((f) => spots.get(f)).filter((s) => s !== undefined)
    if (!seen.length || seen.length === spots.size) return { see: (p: Pt) => p, inside: () => true }
    const [x0, x1] = [Math.min(...seen.map((s) => s.x - Math.max(ART.w, s.w) / 2)), Math.max(...seen.map((s) => s.x + Math.max(ART.w, s.w) / 2))]
    const [y0, y1] = [Math.min(...seen.map((s) => s.y - ART.h / 2 - PKT)), Math.max(...seen.map((s) => s.y + ART.h / 2 + s.h))]
    const spread = (lo: number, hi: number, size: number, pad: number) => (hi - lo > pad * 2 ? Math.max(1, (size - pad * 2) / (hi - lo)) : 1)
    const k = Math.min(1.9, spread(x0, x1, width, 34), Math.max(1, spread(y0, y1, h, 6)))
    const see = ([x, y]: Pt): Pt => [width / 2 + (x - (x0 + x1) / 2) * k, h / 2 + (y - (y0 + y1) / 2) * k]
    const inside = (id: string) => {
      const s = spots.get(id)!
      const [x, y] = see([s.x, s.y])
      const half = Math.max(ART.w, s.w) / 2
      return x - half >= -2 && x + half <= width + 2 && y - ART.h / 2 >= -2 && y + ART.h / 2 + s.h <= h + 4
    }
    return { see, inside }
  }

  return {
    need, h,
    steps: steps.map((s) => {
      const { see, inside } = camera(s.focus)
      const out: Item[] = []
      const here = new Set(s.nodes.map((n) => n.id).filter(inside))
      const moved = (id: string): Spot => {
        const p = spots.get(id)!
        const [x, y] = see([p.x, p.y])
        return { ...p, x, y }
      }
      const ends = (a: string, b: string): [Pt, Pt] => {
        const [p, q] = [moved(a), moved(b)]
        return [edge(p, [q.x, q.y]), edge(q, [p.x, p.y])]
      }
      for (const l of s.links) out.push(...linkItems(l, ends(l.a, l.b), here, busy.get(`${l.a}.${l.b}`) ?? 0, [standing.get(l.a) ?? 0, standing.get(l.b) ?? 0], width))
      for (const n of s.nodes) {
        if (!here.has(n.id)) continue
        const p = moved(n.id)
        out.push({ k: 'part', id: `n.${n.id}`, x: p.x, y: p.y, part: n.part, tone: n.tone })
        out.push({ k: 'text', id: `n.${n.id}.name`, cls: 'nt-name', x: p.x, y: p.y + ART.h / 2 + 10, t: n.name, anchor: 'middle', tone: n.tone })
        if (n.note) out.push({ k: 'text', id: `n.${n.id}.note`, cls: 'nt-note', x: p.x, y: p.y + ART.h / 2 + 10 + NOTE, t: n.note, anchor: 'middle', tone: n.tone })
      }
      const taken: { x: number; y: number; w: number }[] = []
      for (const p of s.packets ?? []) {
        const on = typeof p.at === 'string' ? [p.at] : [p.at[0], p.at[1]]
        if (!on.some((id) => here.has(id))) continue
        out.push(...packetItems(p, taken, moved, ends, width))
      }
      return out
    }),
  }
}

function linkItems(l: MapLink, [a, b]: [Pt, Pt], here: Set<string>, busy: number, standing: [number, number], width: number): Item[] {
  if (!here.has(l.a) && !here.has(l.b)) return []
  // Only one end in view: the wire runs a little way towards the other.
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const stub = Math.min(1, 26 / len)
  const [p, q] = [here.has(l.a) ? a : mix(b, a, stub), here.has(l.b) ? b : mix(a, b, stub)]
  const id = `l.${l.a}.${l.b}`
  const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len]
  const out: Item[] = []
  const m = mix(p, q, 0.5)
  if (l.state === 'cut') {
    out.push({ k: 'path', id: `${id}.1`, cls: 'nt-wire', tone: 'gone', d: line(p, mix(p, q, 0.4)) }, { k: 'path', id: `${id}.2`, cls: 'nt-wire', tone: 'gone', d: line(mix(p, q, 0.6), q) })
    out.push({ k: 'path', id: `${id}.x`, cls: 'nt-cross', tone: 'bad', d: `${line([m[0] - 5, m[1] - 5], [m[0] + 5, m[1] + 5])}${line([m[0] - 5, m[1] + 5], [m[0] + 5, m[1] - 5])}` })
  } else out.push({ k: 'path', id, cls: l.state === 'wireless' ? 'nt-wire nt-air' : l.state === 'blocked' ? 'nt-wire nt-shut' : 'nt-wire', tone: l.tone, d: line(p, q) })
  if (l.state === 'blocked') {
    // Past the number of the closed port, where there is one.
    const far = Math.min(0.5, (l.ports ? 26 : 10) / (len || 1))
    const c = l.shut ? mix(p, q, l.shut === 'a' ? far : 1 - far) : m
    out.push({ k: 'path', id: `${id}.bar`, cls: 'nt-cross', tone: 'bad', d: line([c[0] - uy * 8, c[1] + ux * 8], [c[0] + uy * 8, c[1] - ux * 8]) })
  }
  const upright = Math.abs(uy) > Math.abs(ux)
  // Beside the packets on an upright wire, at the side that has room; over them on a level one, since a pile grows down.
  const wide = Math.max(busy, ...standing)
  const aside = Math.max(9, wide ? wide / 2 + 6 : 0)
  const need = labelW(l.label ?? '') + aside
  const side = m[0] + need <= width ? { x: m[0] + aside } : m[0] - need >= 0 ? { x: m[0] - aside, anchor: 'end' as const } : { x: m[0] + 9 }
  if (l.label && here.has(l.a) && here.has(l.b)) out.push({ k: 'text', id: `${id}.label`, cls: 'nt-label', tone: l.tone, t: l.label, ...(upright ? { ...side, y: m[1] } : { x: m[0], y: busy ? m[1] - PKT / 2 - 9 : m[1] + 11, anchor: 'middle' as const }) })
  l.ports?.forEach((port, i) => {
    if (port === undefined || !here.has(i ? l.b : l.a)) return
    const c: Pt = i ? [q[0] - ux * 9, q[1] - uy * 9] : [p[0] + ux * 9, p[1] + uy * 9]
    // A packet that stands on the lower machine covers the end of the wire: the number moves beside it.
    const off = standing[i] && (i ? uy : -uy) > 0 ? standing[i] / 2 + 11 : 10
    const at: Pt = upright ? [c[0] - off < 8 && c[0] + off + 8 <= width ? c[0] + off : c[0] - off, c[1]] : [c[0], c[1] - 10]
    out.push({ k: 'rect', id: `${id}.port${i}`, cls: 'nt-port', x: at[0] - 8, y: at[1] - 8, w: 16, h: 16, r: 5, tone: l.tone }, { k: 'text', id: `${id}.port${i}.n`, cls: 'nt-port-n', x: at[0], y: at[1], t: String(port), anchor: 'middle', tone: l.tone })
  })
  return out
}

/** The parts of a packet as they are drawn. Of a layer that is there twice (IP inside IP) the inner one keeps the plain id. */
const pieces = (p: MapPacket): { id: string; layer?: Layer; name: string; w: number }[] =>
  (p.segs?.map((g, i, all) => ({ id: all.slice(i + 1).some((o) => o.layer === g.layer) ? `${g.layer}${i}` : g.layer, layer: g.layer, name: g.name })) ?? [{ id: 'body', name: p.name ?? '' }]).map((g) => ({ ...g, w: Math.max(18, textWidth(g.name, 11, false) + 10) }))

export function packetItems(p: MapPacket, taken: { x: number; y: number; w: number }[], moved: (id: string) => { x: number; y: number }, ends: (a: string, b: string) => [Pt, Pt], width: number): Item[] {
  const segs = pieces(p)
  const ws = segs.map((g) => g.w)
  const w = ws.reduce((a, b) => a + b, 0)
  const onto = (at: MapPacket['at']): Pt => {
    if (typeof at === 'string') {
      const s = moved(at)
      return [s.x, s.y - ART.h / 2 - PKT / 2 - 3]
    }
    const [a, b] = ends(at[0], at[1])
    return mix(a, b, at[2])
  }
  const [fx, fy] = onto(p.at)
  const x = Math.max(w / 2, Math.min(width - w / 2, fx))
  let y = fy
  const hit = () => taken.some((t) => Math.abs(t.x - x) < (t.w + w) / 2 + 3 && Math.abs(t.y - y) < PKT + 1)
  // At a machine they pile up; where there is no room above, and on a link, the next one stands lower.
  if (typeof p.at === 'string') while (hit() && y > PKT * 1.5) y -= PKT + 3
  while (hit()) y += PKT + 3
  taken.push({ x, y, w })
  // Along the wires: out of the picture of each machine on the way, and through it.
  const path = p.via ?? []
  const next = (i: number) => path[i + 1] ?? (typeof p.at === 'string' ? p.at : undefined)
  const route: Pt[] = path.flatMap((id, i) => {
    const s = moved(id)
    const to = next(i)
    return [[s.x, s.y] as Pt, ...(to && to !== id ? ends(id, to) : [])]
  })
  if (typeof p.at === 'string' && path.length) route.push([moved(p.at).x, moved(p.at).y])
  let left = x - w / 2
  return segs.flatMap((g, i): Item[] => {
    const rx = left
    left += ws[i]
    const shift = (dx: number, dy: number) => (route.length ? route.map(([a, b]): Pt => [a + dx, b + dy]) : undefined)
    const from = (part: string) => (p.from ? `p.${p.from}.${g.id}${part}` : undefined)
    return [
      { k: 'rect', id: `p.${p.id}.${g.id}`, cls: p.segs ? 'nt-seg' : 'nt-packet', x: rx, y: y - PKT / 2, w: ws[i] - (segs.length > 1 && i < segs.length - 1 ? 1.5 : 0), h: PKT, r: 5, tone: p.tone, layer: g.layer, route: shift(rx - x, -PKT / 2), from: from('') },
      ...(g.name ? [{ k: 'text' as const, id: `p.${p.id}.${g.id}.t`, cls: p.segs ? 'nt-seg-t' : 'nt-packet-t', x: rx + ws[i] / 2, y, t: g.name, anchor: 'middle' as const, tone: p.tone, layer: g.layer, route: shift(rx + ws[i] / 2 - x, 0), from: from('.t') }] : []),
    ]
  })
}

/** What is wrong with one step of a map. */
export function problems(s: MapPanel): string[] {
  const names = new Set(s.nodes.map((n) => n.id))
  const out: string[] = []
  for (const l of s.links) for (const e of [l.a, l.b]) if (!names.has(e)) out.push(`a link goes to “${e}”, which is not on the map`)
  const linked = (a: string, b: string) => s.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))
  for (const p of s.packets ?? []) {
    if (typeof p.at === 'string' ? !names.has(p.at) : !linked(p.at[0], p.at[1])) out.push(`packet “${p.id}” is at ${JSON.stringify(p.at)}, which is not on the map`)
    const way = [...(p.via ?? []), ...(typeof p.at === 'string' ? [p.at] : [])]
    way.slice(1).forEach((b, i) => { if (way[i] !== b && !linked(way[i], b)) out.push(`packet “${p.id}” goes from ${way[i]} to ${b}, where there is no link`) })
  }
  if (s.nodes.filter((n) => n.tone === 'now').length > 1) out.push('two machines are “now” in one map; a step is about one thing')
  return out
}
