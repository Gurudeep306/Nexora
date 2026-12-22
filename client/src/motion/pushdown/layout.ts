/*
  Nexora Motion, pushdown: where the states, arrows and labels go. A stack
  machine is a chain of phases (push, then match, then finish), so the states
  stand in one row and turn into a column when the row does not fit. Each
  arrow carries whole moves such as "a, X/XX", one per line. Loops and their
  labels sit on one side; arrows that go back or skip a state bow out on the
  other side, so a label always has clear ground.

  Deterministic and pure: the tests measure the same picture the reader sees.
*/
import type { Pt } from '../automata/layout.ts'
import type { Move, Pda } from './pda.ts'

export const R = 24
const CHAR = 7.3
export const LINE = 16
const LEAD = 26

export interface PlacedArc {
  id: string
  from: string
  to: string
  ctrl: Pt[]
  /** The moves on it, in order, by index in the machine. */
  moves: number[]
  /** The label block: its anchor and top line. */
  label: { x: number; y: number; w: number; anchor: 'start' | 'middle' | 'end' }
}
export interface PdaLayout {
  w: number
  h: number
  upright: boolean
  states: { id: string; x: number; y: number }[]
  arcs: PlacedArc[]
  start: [Pt, Pt]
}

/** A move as GATE writes it: "a, X/XX". */
export const moveLabel = ([, a, x, , y]: Move) => `${a || 'ε'}, ${x || 'ε'}/${y || 'ε'}`

export function layoutPda(m: Pda, width: number, force?: 'row' | 'column'): PdaLayout {
  const place = new Map(m.states.map((s, i) => [s.id, i]))
  const groups = new Map<string, { from: number; to: number; moves: number[] }>()
  m.moves.forEach(([p, , , q], k) => {
    const id = `${p}>${q}`
    const g = groups.get(id) ?? { from: place.get(p)!, to: place.get(q)!, moves: [] }
    g.moves.push(k)
    groups.set(id, g)
  })
  const wide = (ks: number[]) => Math.max(...ks.map((k) => moveLabel(m.moves[k]).length)) * CHAR
  const n = m.states.length
  const all = [...groups].map(([id, g]) => ({ id, ...g, w: wide(g.moves), lines: g.moves.length }))
  const loops = all.filter((g) => g.from === g.to)
  const ahead = all.filter((g) => g.to === g.from + 1)
  const bows = all.filter((g) => g.from !== g.to && g.to !== g.from + 1).sort((a, b) => Math.abs(a.to - a.from) - Math.abs(b.to - b.from))
  const gapOf = (i: number) => ahead.find((g) => g.from === i)
  const loopOf = (i: number) => loops.find((g) => g.from === i)

  const row = (): PdaLayout => {
    const x = [0]
    for (let i = 0; i + 1 < n; i++) {
      const label = (gapOf(i)?.w ?? 0) + 26
      const heads = ((loopOf(i)?.w ?? 0) + (loopOf(i + 1)?.w ?? 0)) / 2 + 14
      x.push(x[i] + Math.max(2 * R + label, heads, 2 * R + 44))
    }
    const y = 0
    const arcs: PlacedArc[] = []
    for (const g of loops) {
      const c = x[g.from]
      arcs.push({ id: g.id, from: m.states[g.from].id, to: m.states[g.to].id, moves: g.moves, ctrl: [[c - 11, y - R + 3], [c - 22, y - R - 40], [c + 22, y - R - 40], [c + 11, y - R + 1]], label: { x: c, y: y - R - 40 - (g.lines - 1) * LINE, w: g.w, anchor: 'middle' } })
    }
    for (const g of ahead) {
      const [a, b] = [x[g.from] + R, x[g.to] - R - 1.5]
      arcs.push({ id: g.id, from: m.states[g.from].id, to: m.states[g.to].id, moves: g.moves, ctrl: [[a, y], [(a + b) / 2, y], [b, y]], label: { x: (a + b) / 2, y: y - 12 - (g.lines - 1) * LINE, w: g.w, anchor: 'middle' } })
    }
    let depth = R + 6
    for (const g of bows) {
      const [a, b] = [x[g.from], x[g.to]]
      const s = Math.sign(b - a)
      depth += 24
      const low = y + depth
      const ctrl: Pt[] = [[a + s * 9, y + R - 2], [a + s * 22, y + 2 * low - R], [b - s * 22, y + 2 * low - R], [b - s * 9, y + R]].map((p, i) => (i === 1 || i === 2 ? [p[0], y + R + (low - R) / 0.75] : p) as Pt)
      arcs.push({ id: g.id, from: m.states[g.from].id, to: m.states[g.to].id, moves: g.moves, ctrl, label: { x: (a + b) / 2, y: low + 13, w: g.w, anchor: 'middle' } })
      depth += g.lines * LINE
    }
    return trim({ upright: false, states: m.states.map((s, i) => ({ id: s.id, x: x[i], y })), arcs, start: [[-R - LEAD, 0], [-R - 2, 0]] })
  }

  const column = (): PdaLayout => {
    const y = [0]
    const half = (k: number) => Math.max(R, ((loopOf(k)?.lines ?? 0) * LINE) / 2 + 2)
    for (let i = 0; i + 1 < n; i++) {
      y.push(y[i] + half(i) + half(i + 1) + Math.max(26, (gapOf(i)?.lines ?? 0) * LINE + 12))
    }
    const arcs: PlacedArc[] = []
    for (const g of loops) {
      const c = y[g.from]
      arcs.push({ id: g.id, from: m.states[g.from].id, to: m.states[g.to].id, moves: g.moves, ctrl: [[R - 3, c - 11], [R + 34, c - 20], [R + 34, c + 20], [R - 1, c + 11]], label: { x: R + 32, y: c - ((g.lines - 1) * LINE) / 2, w: g.w, anchor: 'start' } })
    }
    for (const g of ahead) {
      const [a, b] = [y[g.from] + R, y[g.to] - R - 1.5]
      const clear = (y[g.from] + half(g.from) + y[g.to] - half(g.to)) / 2 // between the two loop labels
      arcs.push({ id: g.id, from: m.states[g.from].id, to: m.states[g.to].id, moves: g.moves, ctrl: [[0, a], [0, (a + b) / 2], [0, b]], label: { x: 9, y: clear - ((g.lines - 1) * LINE) / 2, w: g.w, anchor: 'start' } })
    }
    let depth = R + 2
    for (const g of bows) {
      const [a, b] = [y[g.from], y[g.to]]
      const s = Math.sign(b - a)
      depth += 16
      const far = -R - (depth - R) / 0.75
      arcs.push({ id: g.id, from: m.states[g.from].id, to: m.states[g.to].id, moves: g.moves, ctrl: [[-R + 2, a + s * 9], [far, a + s * 20], [far, b - s * 20], [-R, b - s * 9]], label: { x: -depth - 5, y: (a + b) / 2 - ((g.lines - 1) * LINE) / 2, w: g.w, anchor: 'end' } })
      depth += g.w + 4
    }
    return trim({ upright: true, states: m.states.map((s, i) => ({ id: s.id, x: 0, y: y[i] })), arcs, start: [[0, -R - LEAD], [0, -R - 2]] })
  }

  if (force) return force === 'row' ? row() : column()
  const r = row()
  return r.w <= width ? r : column()
}

/** Left edge of a label. */
export const labelLeft = (l: PlacedArc['label']) => (l.anchor === 'middle' ? l.x - l.w / 2 : l.anchor === 'end' ? l.x - l.w : l.x)

function trim(l: Omit<PdaLayout, 'w' | 'h'>): PdaLayout {
  const xs = l.start.map((p) => p[0])
  const ys = l.start.map((p) => p[1])
  for (const s of l.states) {
    xs.push(s.x - R, s.x + R)
    ys.push(s.y - R, s.y + R)
  }
  for (const a of l.arcs) {
    for (let t = 0; t <= 1; t += 0.1) {
      const p = at(a.ctrl, t)
      xs.push(p[0])
      ys.push(p[1])
    }
    xs.push(labelLeft(a.label), labelLeft(a.label) + a.label.w)
    ys.push(a.label.y - 9, a.label.y + (a.moves.length - 1) * LINE + 9)
  }
  const pad = 4
  const dx = pad - Math.min(...xs)
  const dy = pad - Math.min(...ys)
  const mv = (p: Pt): Pt => [p[0] + dx, p[1] + dy]
  return {
    upright: l.upright,
    w: Math.ceil(Math.max(...xs) + dx + pad),
    h: Math.ceil(Math.max(...ys) + dy + pad),
    states: l.states.map((s) => ({ ...s, x: s.x + dx, y: s.y + dy })),
    arcs: l.arcs.map((a) => ({ ...a, ctrl: a.ctrl.map(mv), label: { ...a.label, x: a.label.x + dx, y: a.label.y + dy } })),
    start: [mv(l.start[0]), mv(l.start[1])],
  }
}

function at(c: Pt[], t: number): Pt {
  let p = c
  while (p.length > 1) p = p.slice(1).map((q, i) => [p[i][0] + (q[0] - p[i][0]) * t, p[i][1] + (q[1] - p[i][1]) * t] as Pt)
  return p[0]
}

/** What a reader would see go wrong ([] for a clean picture). */
export function pdaLayoutProblems(l: PdaLayout, width: number): string[] {
  const out: string[] = []
  if (l.w > width) out.push(`${l.w} wide in ${width}`)
  const boxes = l.arcs.map((a) => ({ id: a.id, x0: labelLeft(a.label), x1: labelLeft(a.label) + a.label.w, y0: a.label.y - 7, y1: a.label.y + (a.moves.length - 1) * LINE + 7 }))
  boxes.forEach((b, i) => {
    for (const s of l.states) if (Math.hypot(Math.max(b.x0 - s.x, 0, s.x - b.x1), Math.max(b.y0 - s.y, 0, s.y - b.y1)) < R + 1) out.push(`the label of ${b.id} is on ${s.id}`)
    for (const c of boxes.slice(i + 1)) if (b.x0 < c.x1 + 4 && c.x0 < b.x1 + 4 && b.y0 < c.y1 && c.y0 < b.y1) out.push(`the labels of ${b.id} and ${c.id} overlap`)
    for (const a of l.arcs)
      for (let t = 0.04; t < 1; t += 0.04) {
        const [x, y] = at(a.ctrl, t)
        if (x > b.x0 && x < b.x1 && y > b.y0 + 1 && y < b.y1 - 1) {
          out.push(`the label of ${b.id} is on the arrow ${a.id}`)
          break
        }
      }
  })
  for (const a of l.arcs)
    for (const s of l.states)
      if (s.id !== a.from && s.id !== a.to) for (let t = 0; t <= 1; t += 0.05) if (Math.hypot(at(a.ctrl, t)[0] - s.x, at(a.ctrl, t)[1] - s.y) < R + 2) return [...out, `the arrow ${a.id} runs over ${s.id}`]
  return out
}
