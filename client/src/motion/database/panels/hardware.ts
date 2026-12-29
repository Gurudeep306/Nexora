/*
  Real hardware, rendered from code, with a drawing on it: the arm swings, the platter turns, a page lights up. Places are
  those of the model (../storage/hardware.ts), so a mark stays on the thing it means at every width.
*/
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { HardwareMark, HardwarePanel } from '../picture.ts'
import { angle, CHIPS, FLASH, FLAT, HUB, pages, PIVOT, radius, SEEN, seen, swing, TRACKS, type Place } from '../storage/hardware.ts'
import { sans } from './shape.ts'

type Of = HardwarePanel['of']
const PLATE = 20
/** Sectors of one track in the drawing. */
const SECTORS = 12
const n1 = (v: number) => Math.round(v * 10) / 10

/** A piece of a ring on the platter, from one angle to another (against the clock), as the camera sees it. */
function piece(c: Pt, k: number, r0: number, r1: number, from: number, to: number): string {
  const n = Math.max(1, Math.ceil((to - from) / 45))
  const step = (((to - from) / n) * Math.PI) / 180
  const at = (r: number, a: number, off = 0): string => `${n1(c[0] + k * (r * Math.cos(a) - off * Math.sin(a)))} ${n1(c[1] - k * FLAT * (r * Math.sin(a) + off * Math.cos(a)))}`
  const arc = (r: number, a: number, s: number) => {
    const pull = (4 / 3) * Math.tan((s * step) / 4) * r
    let d = ''
    for (let i = 0; i < n; i++) d += `C${at(r, a + i * s * step, pull)} ${at(r, a + (i + 1) * s * step, -pull)} ${at(r, a + (i + 1) * s * step)}`
    return d
  }
  const [a, b] = [(from * Math.PI) / 180, (to * Math.PI) / 180]
  if (to - from >= 360) return `M${at(r1, a)}${arc(r1, a, 1)}ZM${at(r0, a)}${arc(r0, a, -1)}Z`
  return `M${at(r1, a)}${arc(r1, a, 1)}L${at(r0, b)}${arc(r0, b, -1)}Z`
}

export const layout: Layout<HardwarePanel> = (steps, width) => {
  const scale = (of: Of) => { const [l, r, lo, hi] = SEEN[of]; const k = Math.min(width / (r - l), 400 / (hi - lo)); return { k, w: (r - l) * k, h: (hi - lo) * k } }
  // One panel may show the board first and the inside of a chip next: the higher picture gives the room.
  const tall = Math.max(...steps.map((s) => scale(s.of).h))
  const cut = new Set<string>()
  const drawn = steps.map((s) => draw(s, { ...scale(s.of), width, tall, cut }))
  return { need: 230, h: tall, cut: [...cut], steps: drawn }
}

function draw(s: HardwarePanel, { k, w: W, h: H, width, tall, cut }: { k: number; w: number; h: number; width: number; tall: number; cut: Set<string> }): Item[] {
  const of = s.of
  const [left, top] = [(width - W) / 2, (tall - H) / 2]
  const P = (p: Place): Pt => { const [x, y] = seen(of, p); return [left + x * k, top + y * k] }
  const hub = P(HUB)
  const pivot = P(PIVOT)

  const shape = (m: HardwareMark): Item[] => {
    const cls = `db-lit${m.quiet ? ' is-quiet' : ''}`
    if (m.track !== undefined) {
      const [r0, r1] = [radius(m.track) - 0.17, radius(m.track) + 0.17]
      const own = angle(m.track)
      const half = 180 / SECTORS
      // The picture is drawn with the sector under the head, and turned away from there.
      const spin: Item['spin'] = [s.away ?? 0, ...hub, FLAT]
      const ring: Item = { k: 'path', id: `${m.id}.ring`, cls: 'db-track', d: Array.from({ length: SECTORS }, (_, i) => piece(hub, k, r0, r1, own + (2 * i - 1) * half + 2, own + (2 * i + 1) * half - 2)).slice(m.sector ? 1 : 0).join(''), spin }
      return m.sector ? [ring, { k: 'path', id: m.id, cls, tone: m.tone, d: piece(hub, k, r0 - 0.05, r1 + 0.05, own - half + 1, own + half - 1), spin }] : [ring]
    }
    if (m.pages) return [{ k: 'path', id: m.id, cls, tone: m.tone, d: `${line(...pages(...m.pages).map(P))}Z` }]
    if (m.chip) {
      const [x, y, w, d] = CHIPS[m.chip]
      return [{ k: 'path', id: m.id, cls, tone: m.tone, d: `${line(...([[x, y], [x + w, y], [x + w, y + d], [x, y + d]] as const).map(([a, b]) => P([a, b, 0.37])))}Z` }]
    }
    return []
  }
  const words = (m: HardwareMark): Item[] => {
    if (!m.name || !m.at) return []
    const w = sans(m.name, 12, 600) + 14
    if (w > W) cut.add(m.name)
    const [cx, cy] = P(m.at)
    const x = Math.max(left + 2, Math.min(left + W - w - 2, cx - w / 2))
    const y = Math.max(top + 2, Math.min(top + H - PLATE - 2, cy - PLATE / 2))
    const out: Item[] = []
    if (m.to) {
      const [tx, ty] = P(m.to)
      const way = line([x + w / 2, y + PLATE / 2], [tx, ty])
      // A dark edge under the white line, so that it shows on bright metal as well.
      out.push({ k: 'path', id: `${m.id}.edge`, cls: 'db-lead-edge', d: way }, { k: 'path', id: `${m.id}.way`, cls: 'db-lead', d: way }, { k: 'path', id: `${m.id}.dot`, cls: 'db-lead-dot', d: dot(tx, ty) })
    }
    return [...out, { k: 'rect', id: `${m.id}.plate`, cls: 'db-plate', x, y, w, h: PLATE, r: 5, tone: m.tone }, { k: 'text', id: `${m.id}.t`, cls: 'db-plate-t', x: x + w / 2, y: y + PLATE / 2, t: m.name, anchor: 'middle', tone: m.tone }]
  }
  const image = (id: string, src: string, spin?: Item['spin']): Item => ({ k: 'img', id, cls: 'db-shot', x: left, y: top, w: W, h: H, href: `/dbms/${src}.webp`, spin })
  const marks = s.marks ?? []
  const plate = (it: Item) => Number(/plate|\.t$/.test(it.id))
  return [
    image(`shot-${of}`, of),
    ...marks.flatMap(shape),
    ...(of === 'disk' ? [image('arm', 'arm', [swing(s.head ?? 0), ...pivot, FLAT])] : []),
    ...marks.flatMap(words).sort((a, b) => plate(a) - plate(b)),
  ]
}
const dot = (x: number, y: number, r = 2.6) => { const c = r * 0.5523; return `M${n1(x + r)} ${n1(y)}C${n1(x + r)} ${n1(y + c)} ${n1(x + c)} ${n1(y + r)} ${n1(x)} ${n1(y + r)}C${n1(x - c)} ${n1(y + r)} ${n1(x - r)} ${n1(y + c)} ${n1(x - r)} ${n1(y)}C${n1(x - r)} ${n1(y - c)} ${n1(x - c)} ${n1(y - r)} ${n1(x)} ${n1(y - r)}C${n1(x + c)} ${n1(y - r)} ${n1(x + r)} ${n1(y - c)} ${n1(x + r)} ${n1(y)}Z` }

export function hardwareProblems(p: HardwarePanel): string[] {
  const out: string[] = []
  if (p.head !== undefined && (p.head < 0 || p.head > TRACKS - 1)) out.push(`${p.id}: there are only ${TRACKS} tracks`)
  for (const m of p.marks ?? []) {
    if (m.track !== undefined && (p.of !== 'disk' || m.track < 0 || m.track > TRACKS - 1)) out.push(`${p.id}: no track ${m.track}`)
    if (m.pages && (p.of !== 'flash' || m.pages[0] >= FLASH.blocks || m.pages[2] >= FLASH.pages || m.pages[1] > m.pages[2])) out.push(`${p.id}: no such pages`)
    if (m.name && !m.at) out.push(`${p.id}: “${m.name}” has no place`)
    for (const q of [m.at, m.to]) if (q) {
      const [x, y] = seen(p.of, q)
      const [l, r, lo, hi] = SEEN[p.of]
      if (x < 0 || y < 0 || x > r - l || y > hi - lo) out.push(`${p.id}: “${m.name}” lies outside the picture`)
    }
  }
  return out
}
