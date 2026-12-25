/*
  Nexora Motion: the space-time picture (Structure kind `space`).

  Distance runs across, time runs down, both to scale. A sent frame is a
  slanted band: its height is the time the sender needs to push it out (Tt),
  its slope is the time the signal needs to travel (Tp). Two bands that cover
  the same place at the same time on a shared cable are a collision, and the
  picture works that area out by itself.

  A step moves the clock; everything above the clock line has happened and is
  drawn, everything below it has not. So a frame leaves, travels and arrives
  by moving one number, never by placing a shape.

  Used for medium access (collisions, minimum frame size), delays, sliding
  windows and TCP. How to use it: docs/ui/space-and-ring.md.
  Pure and free of React.
*/
import type { Frame, SpaceData, SpaceSignal, Structure, Tone } from './model.ts'

export type P2 = [number, number]

/* ------------------------------------------------------- the rules of travel */

export const placeAt = (s: SpaceData, name: string): number => {
  const p = s.places.find((x) => x.name === name)
  if (!p) throw new Error(`The picture has no place "${name}"`)
  return p.at
}

/** Time a signal needs between two places: its share of the end-to-end delay. */
export function travel(s: SpaceData, a: string, b: string): number {
  const all = s.places.map((p) => p.at)
  const range = Math.max(...all) - Math.min(...all) || 1
  return (Math.abs(placeAt(s, a) - placeAt(s, b)) / range) * s.tp
}

/** When a signal is heard at a place: [first bit, last bit], or null when it never passes there. */
export function heard(s: SpaceData, g: SpaceSignal, place: string): [number, number] | null {
  const [a, b, x] = [placeAt(s, g.from), placeAt(s, g.to), placeAt(s, place)]
  const k = b === a ? 0 : (x - a) / (b - a)
  if (k < 0 || k > (g.lost ?? 1)) return null
  return [g.t0 + k * g.tp, g.t0 + k * g.tp + g.tt]
}

/** When the picture is complete. */
export const lastMoment = (s: SpaceData) =>
  Math.max(1e-9, s.now ?? 0, ...s.signals.map((g) => g.t0 + g.tt + g.tp * (g.lost ?? 1)), ...s.spans.map((x) => x.t1), ...s.moments.map((x) => x.t), ...s.dots.map((x) => x.t), ...s.states.map((x) => x.t))

/* --------------------------------------------------------- convex polygons */

const area2 = (p: P2[]) => p.reduce((n, [x, y], i) => n + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)
export const polyArea = (p: P2[]) => Math.abs(area2(p)) / 2

/** The common part of two convex polygons ([] when they do not meet). Sutherland–Hodgman. */
export function meet(a: P2[], b: P2[]): P2[] {
  let out = a
  const by = area2(b) < 0 ? [...b].reverse() : b
  for (let i = 0; i < by.length && out.length; i++) {
    const [p, q] = [by[i], by[(i + 1) % by.length]]
    const side = (z: P2) => (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0])
    const next: P2[] = []
    out.forEach((z, k) => {
      const w = out[(k + 1) % out.length]
      const [dz, dw] = [side(z), side(w)]
      if (dz >= 0) next.push(z)
      if (dz >= 0 !== dw >= 0) {
        const t = dz / (dz - dw)
        next.push([z[0] + (w[0] - z[0]) * t, z[1] + (w[1] - z[1]) * t])
      }
    })
    out = next
  }
  return polyArea(out) > 1e-6 ? out : []
}

/** What lies above the clock line. */
export const above = (p: P2[], y: number): P2[] => meet(p, [[-1e5, -1e5], [1e5, -1e5], [1e5, y], [-1e5, y]])

/* ------------------------------------------------------------------ layout */

export interface SpaceText {
  text: string
  x: number
  y: number
  /** degrees */
  turn: number
  size: number
}
export interface SpaceBand {
  id: string
  pts: P2[]
  tone: Tone
  /** Too thin to have an inside (an acknowledgement): drawn as an arrow. */
  thin: boolean
  /** The way its first bit went. */
  edge: [P2, P2]
  lost?: P2
  label?: SpaceText
}
/** Everything one step of the picture draws, in px from the structure's corner. */
export interface SpacePlot {
  kind: 'space'
  id: string
  w: number
  h: number
  /** Left end and right end of the cable. */
  x0: number
  x1: number
  top: number
  bottom: number
  /** px for one unit of time */
  u: number
  /** The clock line, or `bottom` when everything has happened. */
  line: number
  /** The time stands under the picture, not beside the clock line (a phone, with states on the left). */
  foot: boolean
  now: number | null
  unit: string
  scale: number
  lives: number[]
  bands: SpaceBand[]
  clashes: { id: string; pts: P2[] }[]
  spans: { id: string; x: number; y0: number; y1: number; side: -1 | 1; tone: Tone; label: SpaceText }[]
  moments: { id: string; y: number; at: number; text: string; tone: Tone }[]
  dots: { id: string; x: number; y: number; tone: Tone }[]
  /** `until`: where its next state begins (px); `at`: where its text stands. */
  states: { id: string; x: number; y: number; at: number; until: number; side: -1 | 1; text: string; event?: Tone }[]
}

export type Measure = (text: string, size: number) => number
/** What every step of a run shares, so that nothing moves when more is added. */
export interface SpaceMetrics {
  all: SpaceData
  /** Columns of spans at the left and at the right end. */
  col: Record<string, number>
}

export const TEXT = 12
const SPAN_FLAT = 46
const NAME_GAP = 10
const same = (a: object, b: object) => JSON.stringify(a) === JSON.stringify(b)
const number = (n: number) => String(Math.round(n * 1000) / 1000)
export const clockText = (p: { scale: number; unit: string }, t: number) => `${number(t * p.scale)}${p.unit ? ` ${p.unit}` : ''}`

const outer = (s: SpaceData, place: string, side?: 'left' | 'right'): -1 | 0 | 1 => {
  const at = s.places.map((p) => p.at)
  const x = placeAt(s, place)
  if (x === Math.min(...at) && side !== 'right') return -1
  if (x === Math.max(...at) && side !== 'left') return 1
  return 0
}

/** Joins every step of a run into one picture: the room it needs, and the place of each label. */
export function measureSpace(frames: Frame[]): Record<string, SpaceMetrics> {
  const out: Record<string, SpaceMetrics> = {}
  const together = new Set<string>()
  for (const f of frames)
    for (const s of f.structures) {
      if (s.kind !== 'space' || !s.space) continue
      const d = s.space
      const m = (out[s.id] ??= { all: { ...structuredClone(d), now: null, signals: [], spans: [], moments: [], dots: [], states: [] }, col: {} })
      const add = <T extends object>(to: T[], xs: T[]) => xs.forEach((x) => to.some((y) => same({ ...y, tone: 0 }, { ...x, tone: 0 })) || to.push(x))
      add(m.all.signals, d.signals)
      add(m.all.spans, d.spans)
      for (const x of d.spans) for (const y of d.spans) if (x !== y) together.add(`${s.id}|${spanKey(x)}|${spanKey(y)}`)
      add(m.all.moments, d.moments)
      add(m.all.dots, d.dots)
      add(m.all.states, d.states)
      m.all.now = Math.max(m.all.now ?? 0, d.now ?? 0)
    }
  // Spans beside the same end that overlap in time stand in columns, the shortest nearest to the cable.
  // Two spans that no step shows at once may share a column.
  for (const [id, m] of Object.entries(out)) {
    const taken: Record<string, { place: string; label: string; t0: number; t1: number; c: number }[]> = {}
    for (const x of [...m.all.spans].sort((a, b) => a.t1 - a.t0 - (b.t1 - b.t0))) {
      const side = outer(m.all, x.place, x.side)
      const near = (taken[side || x.place] ??= [])
      const apart = (o: (typeof near)[number]) => !together.has(`${id}|${spanKey(o)}|${spanKey(x)}`)
      let c = 0
      while (near.some((o) => o.c === c && o.t0 < x.t1 && x.t0 < o.t1 && !apart(o))) c++
      near.push({ ...x, c })
      m.col[spanKey(x)] = c
    }
  }
  return out
}
const spanKey = (x: { place: string; t0: number; t1: number; label: string }) => [x.place, x.t0, x.t1, x.label].join('|')

const turned = (x: number, y: number, w: number, h: number, deg: number): P2[] => {
  const a = (deg * Math.PI) / 180
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as P2[]).map(([p, q]) => [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)])
}
/** The corners of a text, for the layout and for the tests. */
export const textBox = (t: SpaceText, width: Measure): P2[] => turned(t.x, t.y, width(t.text, t.size), t.size + 2, t.turn)

/** The lowest point of a text: it is shown once the clock line has passed it, so the line never cuts a word. */
export const lowest = (t: SpaceText, width: Measure) => Math.max(...textBox(t, width).map(([, y]) => y))

/** Places the picture for a stage `width` px wide. `names` are the sizes of the boxes over the places. */
export function spaceLayout(s: Structure, metrics: SpaceMetrics | undefined, width: number, names: { w: number; h: number }[], measure: Measure): { plot: SpacePlot; names: { x: number; y: number }[] } {
  const d = s.space!
  const run = metrics ?? measureSpace([{ structures: [s], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: '' } }])[s.id]
  const all = run.all
  const tmax = lastMoment(all)
  const scale = d.scale ?? 1
  const unit = d.unit ?? ''

  // Room beside the cable: the times, then the columns of spans.
  const flat = (label: string) => measure(label, TEXT) <= SPAN_FLAT
  const room = (side: -1 | 1) => {
    const here = all.spans.filter((x) => outer(all, x.place, x.side) === side)
    // Each column is as wide as its widest label; `at` is where it starts.
    const cols: number[] = []
    for (const x of here) {
      const c = run.col[spanKey(x)]
      cols[c] = Math.max(cols[c] ?? 0, 16 + (flat(x.label) ? measure(x.label, TEXT) : TEXT + 2))
    }
    const at = [0]
    for (let c = 0; c < cols.length; c++) at.push(at[c] + (cols[c] ?? 0))
    // States stand next to the cable, the spans outside them.
    const st = Math.max(0, ...all.states.filter((x) => outer(all, x.place, x.side) === side).map((x) => measure(x.text, TEXT) + 14))
    return { st, at, w: at.at(-1)! }
  }
  const [L, R] = [room(-1), room(1)]
  const foot = width < 520 && L.st + L.w > 0
  const times = Math.max(0, ...all.moments.map((x) => measure(x.label ?? clockText({ scale, unit }, x.t), TEXT)), all.now && !foot ? measure(clockText({ scale, unit }, (d.zero ?? 0) + Math.round(all.now * scale * 10) / 10 / scale), TEXT) + 6 : 0) + (foot && !all.moments.length ? 0 : 8)
  const x0 = Math.max(times + L.st + L.w + 6, (names[0]?.w ?? 0) / 2)
  const right = Math.max(R.st + R.w + 6, (names.at(-1)?.w ?? 0) / 2)
  const cable = Math.max(96, d.places.length === 2 ? (names[0].w + names[1].w) / 2 + NAME_GAP + 1 : 0, Math.min(460, width - x0 - right))
  const at = all.places.map((p) => p.at)
  const [lo, hi] = [Math.min(...at), Math.max(...at)]
  const X = (name: string) => x0 + ((placeAt(all, name) - lo) / (hi - lo || 1)) * cable

  // Names that would touch stand in two or more rows.
  const ends: number[] = []
  const rowH = Math.max(0, ...names.map((n) => n.h)) + 6
  const rowOf = d.places.map((p, i) => {
    const left = X(p.name) - names[i].w / 2
    let r = 0
    while ((ends[r] ?? -Infinity) + NAME_GAP > left) r++
    ends[r] = left + names[i].w
    return r
  })
  const top = ends.length * rowH + 8
  const H = Math.min(420, Math.max(width < 520 ? 270 : 300, Math.min(420, all.signals.length * 34)))
  const u = H / tmax
  const Y = (t: number) => top + t * u
  const bottom = Y(tmax)

  const bandOf = (g: SpaceSignal): SpaceBand => {
    const k = g.lost ?? 1
    const xa = X(g.from)
    const xb = xa + (X(g.to) - xa) * k
    const [ya, yb] = [Y(g.t0), Y(g.t0 + g.tp * k)]
    const thick = g.tt * u
    return { id: g.id, tone: g.tone, thin: thick < 5, edge: [[xa, ya], [xb, yb]], pts: [[xa, ya], [xb, yb], [xb, yb + thick], [xa, ya + thick]], lost: k < 1 ? [xb, yb + thick / 2] : undefined }
  }
  const clashesOf = (signals: SpaceSignal[]) => {
    const out: SpacePlot['clashes'] = []
    if (!d.shared) return out
    signals.forEach((a, i) =>
      signals.slice(i + 1).forEach((b) => {
        if (a.from === b.from) return
        const pts = meet(bandOf(a).pts, bandOf(b).pts)
        if (pts.length) out.push({ id: `${a.id}×${b.id}`, pts })
      }),
    )
    return out
  }

  // Labels: every label of the run finds its place once, clear of the collisions, the other bands and the labels before it.
  const spots = new Map<string, SpaceText>()
  const geometry = (g: SpaceSignal) => [g.id, g.from, g.to, g.t0, g.tt, g.tp, g.lost, g.label].join('|')
  const bands = all.signals.map(bandOf)
  const clashes = clashesOf(all.signals)
  const placed: P2[][] = []
  all.signals.forEach((g, i) => {
    if (!g.label) return
    const [[ax, ay], [bx, by]] = bands[i].edge
    const len = Math.hypot(bx - ax, by - ay)
    let turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI
    if (turn > 90) turn -= 180
    const slope = Math.abs(Math.cos((turn * Math.PI) / 180))
    const thick = g.tt * u
    const size = measure(g.label, TEXT) + 8 > len ? 11 : TEXT
    let best: { t: SpaceText; cost: number } | null = null
    for (const [place, off] of [['in', thick / 2], ['over', -(size / 2 + 4) / slope], ['under', thick + (size / 2 + 4) / slope]] as const)
      for (const k of [0.5, 0.38, 0.62, 0.26, 0.74, 0.16, 0.84]) {
        const t: SpaceText = { text: g.label, x: ax + (bx - ax) * k, y: ay + (by - ay) * k + off, turn, size }
        const box = textBox(t, measure)
        let cost = [...clashes.map((c) => c.pts), ...placed].reduce((n, p) => n + polyArea(meet(box, p)), 0) * 3
        cost += Math.max(0, polyArea(box) - polyArea(meet(box, [[x0 - 2, top], [x0 + cable + 2, top], [x0 + cable + 2, bottom + 14], [x0 - 2, bottom + 14]]))) * 2
        if (place === 'in' && (thick * slope < size + 4 || bands[i].thin)) cost += 400
        bands.forEach((o, j) => {
          if (j !== i || place !== 'in') cost += polyArea(meet(box, o.pts))
        })
        cost += place === 'in' ? 0 : 8
        cost += Math.abs(k - 0.5) * 4
        if (!best || cost < best.cost - 1e-6) best = { t, cost }
      }
    // In a steep band there is more room for a flat name than for a turned one.
    if (Math.abs(turn) > 20) {
      const t: SpaceText = { text: g.label, x: (ax + bx) / 2, y: (ay + by) / 2 + thick / 2, turn: 0, size: TEXT }
      const box = textBox(t, measure)
      let cost = 9 + (polyArea(box) - polyArea(meet(box, bands[i].pts))) * 3 + [...clashes.map((c) => c.pts), ...placed].reduce((n, p) => n + polyArea(meet(box, p)), 0) * 3
      bands.forEach((o, j) => {
        if (j !== i) cost += polyArea(meet(box, o.pts))
      })
      if (cost < best!.cost - 1e-6) best = { t, cost }
    }
    // A band with no clear inside (a collision covers it) is named beside its sender, where there is room outside the cable.
    const side = outer(all, g.from)
    const free = side < 0 ? (L.w || L.st ? 0 : x0 - times) : side > 0 ? (R.w || R.st ? 0 : right) : 0
    const w = measure(g.label, TEXT)
    if (w + 10 <= free && best!.cost > 30) best = { t: { text: g.label, x: ax + side * (8 + w / 2), y: ay + Math.max(thick / 2, TEXT / 2), turn: 0, size: TEXT }, cost: 30 }
    placed.push(textBox(best!.t, measure))
    spots.set(geometry(g), best!.t)
  })

  const spans = d.spans.map((x) => {
    const side = outer(all, x.place, x.side)
    const c = run.col[spanKey(x)] ?? 0
    const way: -1 | 1 = side || (x.side === 'left' ? -1 : 1)
    const px = X(x.place) + way * (8 + (side < 0 ? L.st : side > 0 ? R.st : 0) + (side < 0 ? L.at[c] : side > 0 ? R.at[c] : c * 30))
    const f = flat(x.label)
    const lw = f ? measure(x.label, TEXT) : TEXT + 2
    return { id: x.id, x: px, y0: Y(x.t0), y1: Y(x.t1), side: way, tone: x.tone, label: { text: x.label, x: px + way * (5 + lw / 2), y: (Y(x.t0) + Y(x.t1)) / 2, turn: f ? 0 : -90, size: TEXT } }
  })
  // Times closer than a line of text move down a little; the guide line stays at the true time.
  let last = -Infinity
  const moments = [...all.moments]
    .sort((a, b) => a.t - b.t)
    .map((x) => {
      last = Math.max(Y(x.t), last + TEXT + 2)
      return { key: `${x.id}|${x.t}`, at: last }
    })
  const states = d.places.flatMap((p) => {
    const low = { [-1]: -Infinity, 1: -Infinity }
    const mine = d.states.filter((x) => x.place === p.name).sort((a, b) => a.t - b.t)
    return mine.map((x, i) => {
      const side: -1 | 1 = outer(all, p.name, x.side) || (x.side === 'left' ? -1 : 1)
      low[side] = Math.max(Y(x.t), low[side] + TEXT + 2)
      const next = mine.slice(i + 1).find((y) => !y.event)
      return { id: x.id, x: X(p.name), y: Y(x.t), at: low[side], until: next && !x.event ? Y(next.t) : Infinity, side, text: x.text, event: x.event }
    })
  })
  return {
    names: d.places.map((p, i) => ({ x: X(p.name) - names[i].w / 2, y: (ends.length - 1 - rowOf[i]) * rowH })),
    plot: {
      kind: 'space',
      id: s.id,
      w: x0 + cable + right,
      h: bottom + (foot ? 32 : 16),
      x0,
      x1: x0 + cable,
      top,
      bottom,
      u,
      now: d.now,
      line: d.now === null ? bottom : Y(d.now),
      foot,
      unit,
      scale,
      lives: d.places.map((p) => X(p.name)),
      bands: d.signals.map((g) => ({ ...bandOf(g), label: spots.get(geometry(g)) })),
      clashes: clashesOf(d.signals),
      spans,
      moments: d.moments.map((x) => ({ id: x.id, y: Y(x.t), at: moments.find((o) => o.key === `${x.id}|${x.t}`)?.at ?? Y(x.t), text: x.label ?? clockText({ scale, unit }, x.t), tone: x.tone })),
      states,
      dots: d.dots.map((x) => ({ id: x.id, x: X(x.place), y: Y(x.t), tone: x.tone })),
    },
  }
}
