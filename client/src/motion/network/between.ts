/*
  From one step's picture to the next, on one clock: what leaves fades, what stays
  glides, packets follow their wires at one speed, and what they cause appears
  when they arrive. Pure: at(ms) gives every item's pose, so the stage can stop
  anywhere and the tests can look at every moment.
*/
import type { Item, Pt } from './panels/item.ts'

export interface Pose {
  x: number
  y: number
  w?: number
  h?: number
  d?: string
  /** Opacity. */
  o: number
  /** The share of a growing curve that is drawn. */
  drawn?: number
  /** Turned about a point. */
  spin?: [degrees: number, x: number, y: number, flat?: number]
}
export interface Change {
  ms: number
  /** The items to draw during the change: those that leave first, with "~" after their id. */
  items: Item[]
  /** From this moment on an item wears its new tone. */
  land: number
  at: (ms: number) => Map<string, Pose>
}

const LEAVE = 180
const GLIDE = 520
const ENTER = 280
const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** Slow, fast, slow: for things that are only put elsewhere. */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
/** One speed, with a soft start and stop: for things that travel. */
const travel = (t: number) => {
  const s = 0.12
  const v = 1 / (1 - s)
  return t < s ? (v * t * t) / (2 * s) : t > 1 - s ? 1 - (v * (1 - t) ** 2) / (2 * s) : v * (t - s / 2)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const NUM = /-?\d+(?:\.\d+)?/g
const shape = (d: string) => d.replace(NUM, '#')
const pathMix = (a: string, b: string, t: number) => {
  if (a === b) return b
  const from = a.match(NUM)!.map(Number)
  let i = 0
  return b.replace(NUM, (n) => String(Math.round(mix(from[i++], Number(n), t) * 10) / 10))
}
const lengthOf = (d: string) => {
  const n = d.match(NUM)?.map(Number) ?? []
  let l = 0
  for (let i = 2; i < n.length; i += 2) l += Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1])
  return l
}

/** Is it the same thing in the next picture, or another one in its place? */
const same = (a: Item, b: Item): boolean => {
  if (a.k !== b.k) return false
  if (a.k === 'text' && b.k === 'text') return a.t === b.t && a.anchor === b.anchor
  if (a.k === 'tex' && b.k === 'tex') return a.tex === b.tex && a.w === b.w
  if (a.k === 'img' && b.k === 'img') return a.href === b.href
  if (a.k === 'part' && b.k === 'part') return a.part === b.part
  if (a.k === 'path' && b.k === 'path') return a.d === b.d || shape(a.d) === shape(b.d) || b.d.startsWith(a.d)
  return true
}
const place = (it: Item): Pt => (it.k === 'path' ? [0, 0] : [it.x, it.y])
const pose = (it: Item, o = 1): Pose => (it.spin ? { ...bare(it, o), spin: it.spin } : bare(it, o))
const bare = (it: Item, o: number): Pose => (it.k === 'path' ? { x: 0, y: 0, d: it.d, o } : it.k === 'rect' || it.k === 'window' || it.k === 'img' ? { x: it.x, y: it.y, w: it.w, h: it.h, o } : { x: it.x, y: it.y, o })

function along(pts: Pt[]) {
  const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  const total = ls.reduce((a, b) => a + b, 0)
  return {
    total,
    at(t: number): Pt {
      let left = clamp(t) * total
      for (let i = 0; i < ls.length; i++) {
        if (left <= ls[i] || i === ls.length - 1) {
          const k = ls[i] ? Math.min(1, left / ls[i]) : 1
          return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)]
        }
        left -= ls[i]
      }
      return pts[pts.length - 1]
    },
  }
}

export const still = (items: Item[]): Map<string, Pose> => new Map(items.map((it) => [it.id, pose(it)]))

export function change(prev: Item[], next: Item[]): Change {
  const before = new Map(prev.map((it) => [it.id, it]))
  const after = new Map(next.map((it) => [it.id, it]))
  const gone = prev.filter((it) => { const b = after.get(it.id); return !b || !same(it, b) })
  // Everything that travels in this step does so together, in the time the longest way takes.
  const ways = new Map<string, ReturnType<typeof along>>()
  for (const it of next) {
    const a = before.get(it.id) ?? (it.from ? before.get(it.from) : undefined)
    const packet = it.id.includes('.p.')
    if (!packet && !it.from) continue
    if (!a && !it.route?.length) continue
    // The first way point is the machine it already stands at: go through it only when it lies ahead.
    const pts = [...(a ? [place(a)] : []), ...(it.route ?? []), place(it)]
    const way = along(pts.length > 1 ? pts : [place(it), place(it)])
    if (way.total > 1) ways.set(it.id, way)
  }
  const far = Math.max(0, ...[...ways.values()].map((w) => w.total))
  // A clock runs at the same time as what travels on the map, and exactly as long. A window named "spot" is light on a part, not a clock.
  const clock = next.some((it) => { const a = before.get(it.id); return a && same(a, it) && it.k === 'window' && !it.id.endsWith('.spot') && a.k === 'window' && a.h !== it.h })
  const go = far || clock ? Math.max(clock ? 1000 : 520, Math.min(1700, 460 + far * 2.1)) : 0
  const start = gone.some((it) => !after.has(it.id)) && (far || clock) ? 100 : 0
  const land = go ? start + go * 0.86 : 0
  // What glides a long way takes a little longer, all together.
  const hop = Math.max(0, ...next.map((it) => { const a = before.get(it.id); return a && !ways.has(it.id) && same(a, it) && it.k !== 'path' ? Math.hypot(pose(a).x - pose(it).x, pose(a).y - pose(it).y) : 0 }))
  // Something that turns takes its time by the angle, at one speed, and everything else keeps step with it.
  const turn = Math.max(0, ...next.map((it) => { const a = before.get(it.id); return a?.spin && it.spin ? Math.abs(it.spin[0] - a.spin[0]) : 0 }))
  const glide = turn > 1 ? Math.min(1900, 620 + turn * 3.4) : Math.min(GLIDE * 1.8, GLIDE + Math.max(0, hop - 250) * 1.1)
  const glides = next.some((it) => { const a = before.get(it.id); return a && !ways.has(it.id) && same(a, it) && JSON.stringify(pose(a)) !== JSON.stringify(pose(it)) })
  const enter = go ? land : glides ? glide * 0.55 : gone.length ? 90 : 0
  const news = next.some((it) => { const a = before.get(it.id); return !a || !same(a, it) })
  const ms = Math.max(news ? enter + ENTER : 0, go ? start + go : 0, glides ? glide : 0, gone.length ? LEAVE : 0, go ? land + 160 : 0)

  // Worked out once, not in every frame.
  const stays = new Set(next.filter((it) => { const a = before.get(it.id); return a && same(a, it) }).map((it) => it.id))

  return {
    ms, land,
    items: [...gone.map((it) => ({ ...it, id: `${it.id}~` })), ...next],
    at(now) {
      const out = new Map<string, Pose>()
      for (const it of gone) {
        const swap = after.has(it.id) && !ways.has(it.id)
        out.set(`${it.id}~`, pose(it, 1 - clamp((now - (swap ? enter : 0)) / LEAVE)))
      }
      for (const it of next) {
        const a = before.get(it.id)
        const end = pose(it)
        const way = ways.get(it.id)
        if (way) {
          const t = clamp((now - start) / go)
          const [x, y] = way.at(travel(t))
          const w = it.k === 'rect' && a?.k === 'rect' ? mix(a.w, it.w, ease(t)) : end.w
          // A copy is there at once; something quite new shows itself as it sets out.
          out.set(it.id, { ...end, x, y, w, o: a ? 1 : clamp(now / 140) })
          continue
        }
        if (a && stays.has(it.id)) {
          // The line of the clock goes with the window it uncovers.
          const t = (it.k === 'window' || (it.k === 'path' && it.cls === 'nt-now')) && go ? clamp((now - start) / go) : turn > 1 ? travel(clamp(now / glide)) : ease(clamp(now / glide))
          const spin: Pose['spin'] = end.spin && [...[0, 1, 2].map((i) => mix(a.spin?.[i] ?? end.spin![i]!, end.spin![i]!, t)), end.spin[3]] as unknown as Pose['spin']
          if (it.k === 'path' && a.k === 'path') {
            if (a.d === it.d || shape(a.d) === shape(it.d)) out.set(it.id, { ...end, d: pathMix(a.d, it.d, t), spin })
            else out.set(it.id, { ...end, drawn: mix(lengthOf(a.d) / (lengthOf(it.d) || 1), 1, t) })
          } else {
            const s = pose(a)
            out.set(it.id, { x: mix(s.x, end.x, t), y: mix(s.y, end.y, t), w: end.w === undefined ? undefined : mix(s.w!, end.w, t), h: end.h === undefined ? undefined : mix(s.h!, end.h, t), o: 1, spin })
          }
          continue
        }
        // What stands behind a window is uncovered by it.
        if (it.clip && clock) {
          out.set(it.id, end)
          continue
        }
        // A machine or a wire is there before anything moves on it.
        const t = clamp((now - (/\.[nl]\.[^.]+/.test(it.id) && !it.id.includes('.p.') && go ? 0 : enter)) / ENTER)
        // A new curve is drawn, not faded in.
        if (it.k === 'path' && it.cls.startsWith('nt-curve')) out.set(it.id, { ...end, o: t > 0 ? 1 : 0, drawn: ease(t) })
        else out.set(it.id, { ...end, o: t })
      }
      return out
    },
  }
}
