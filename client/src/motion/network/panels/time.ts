/*
  Nexora Motion, network: places the `time` panel (distance across, time down,
  both to scale). The geometry, the collisions and the places of the labels
  are the library's space-time picture (../../spacetime.ts); this file gives it
  the panel's data and one scale for the whole run, and gives the stage items.
  The clock is a window: what has not happened is not seen, and a frame leaves,
  travels and arrives because the window grows. No React here: the notes build
  loads it in Node.
*/
import { textWidth } from '../../layout.ts'
import type { Frame, SpaceData, Structure, Tone as InkTone } from '../../model.ts'
import { clockText, lowest, measureSpace, spaceLayout, type P2 } from '../../spacetime.ts'
import type { TimePanel, Tone } from '../picture.ts'
import { line, type Item, type Layout } from './item.ts'

const TONE: Record<Tone, InkTone> = { now: 'named', seen: 'base', done: 'done', bad: 'error', gone: 'muted' }
const ink = (t: Tone | undefined): InkTone => (t ? TONE[t] : 'base')
const NAME = 13
const NAME_H = 30

/** The panel of step `i` as space-time data. Plain notes of the steps before it stay, as the host's earlier states. */
function data(steps: TimePanel[], i: number): SpaceData {
  const p = steps[i]
  const xs = p.lanes.map((l) => l.x)
  const states: SpaceData['states'] = []
  for (const lane of p.lanes) {
    if (Array.isArray(lane.note)) lane.note.forEach((n) => states.push({ id: `${lane.id}@${n.at}`, place: lane.id, t: n.at, text: n.text }))
    else
      steps.slice(0, i + 1).forEach((q) => {
        const note = q.lanes.find((l) => l.id === lane.id)?.note
        const t = q.now ?? 0
        const last = states.filter((s) => s.place === lane.id).at(-1)
        if (typeof note !== 'string' || last?.text === note) return
        if (last?.t === t) last.text = note
        else states.push({ id: `${lane.id}@${t}`, place: lane.id, t, text: note })
      })
  }
  for (const m of p.moments ?? []) states.push({ id: m.id, place: m.lane, t: m.at, text: m.label, side: m.side, event: ink(m.tone) })
  return {
    places: p.lanes.map((l) => ({ name: l.id, at: l.x })).sort((a, b) => a.at - b.at),
    tp: Math.max(...xs) - Math.min(...xs),
    shared: p.shared,
    signals: p.sends.map((s) => ({ id: s.id, from: s.from, to: s.to, t0: s.at, tt: s.tt, tp: s.tp, tone: ink(s.tone), label: s.name, lost: s.lost })),
    spans: (p.braces ?? []).map((b) => ({ id: b.id, place: b.lane, t0: b.from, t1: b.to, label: b.label, tone: ink(b.tone), side: b.side })),
    moments: [],
    dots: (p.moments ?? []).map((m) => ({ id: `${m.id}.dot`, place: m.lane, t: m.at, tone: ink(m.tone) })),
    states,
    now: p.now ?? null,
    unit: p.unit,
    zero: p.zero,
  }
}

const closed = (p: P2[]) => `${line(...p)}Z`
/** The two barbs of an arrow head at `tip`, on a line that comes from `from`. */
const head = (from: P2, tip: P2) => {
  const way = Math.atan2(tip[1] - from[1], tip[0] - from[0])
  const barb = (turn: number): P2 => [tip[0] - 9 * Math.cos(way + turn), tip[1] - 9 * Math.sin(way + turn)]
  return closed([tip, barb(0.42), barb(-0.42)])
}

/** Places every step of a run at one scale. */
export const layout: Layout<TimePanel> = (steps, width) => {
  const all = steps.map((_, i) => data(steps, i))
  const frames: Frame[] = all.map((space, i) => ({ structures: [{ id: steps[i].id, kind: 'space', space } as Structure], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: '' } }))
  const run = measureSpace(frames)[steps[0].id]
  run.all.now = Math.max(run.all.now ?? 0, ...steps.map((s) => s.span))
  const measure = (t: string, size: number) => textWidth(t, size, false, 500)
  let [w, h] = [0, 0]
  const out = steps.map((p, i): Item[] => {
    const lanes = [...p.lanes].sort((a, b) => a.x - b.x)
    const sizes = lanes.map((l) => ({ w: Math.ceil(measure(l.name, NAME)) + 20, h: NAME_H }))
    const { plot, names } = spaceLayout(frames[i].structures[0], run, width, sizes, measure)
    w = Math.max(w, Math.ceil(plot.w))
    h = Math.max(h, Math.ceil(plot.h))
    const id = (...x: string[]) => [p.id, ...x].join('.')
    const clip = id('clock')
    const items: Item[] = [{ k: 'window', id: clip, x: 0, y: 0, w: plot.w, h: p.now === undefined ? plot.h : plot.line }]
    const seen = (y: number) => p.now === undefined || y <= plot.line + 0.5

    lanes.forEach((l, k) => {
      const [x, y] = [names[k].x, names[k].y]
      items.push({ k: 'path', id: id('life', l.id), cls: 'nt-life', d: line([plot.lives[k], plot.top - 8], [plot.lives[k], plot.bottom + 8]) })
      items.push({ k: 'rect', id: id('lane', l.id), cls: 'nt-lane', x, y, ...sizes[k], r: 2, tone: l.tone })
      items.push({ k: 'text', id: id('name', l.id), cls: 'nt-lane-name', x: x + sizes[k].w / 2, y: y + sizes[k].h / 2, t: l.name, anchor: 'middle', tone: l.tone })
    })
    plot.bands.forEach((b, k) => {
      const { tone, layer } = p.sends[k]
      const [a, z] = b.edge
      if (b.thin) items.push({ k: 'path', id: id('send', b.id), cls: 'nt-arrow', d: line(a, z), tone, layer, clip })
      else items.push({ k: 'path', id: id('send', b.id), cls: 'nt-band', d: closed(b.pts), tone, layer, clip })
      if (b.thin && !b.lost) items.push({ k: 'path', id: id('head', b.id), cls: 'nt-head', d: head(a, z), tone, layer, clip })
      if (b.lost && seen(b.lost[1])) items.push({ k: 'path', id: id('lost', b.id), cls: 'nt-cross', tone: 'bad', d: line([b.lost[0] - 6, b.lost[1] - 6], [b.lost[0] + 6, b.lost[1] + 6]) + line([b.lost[0] + 6, b.lost[1] - 6], [b.lost[0] - 6, b.lost[1] + 6]) })
    })
    for (const c of plot.clashes) items.push({ k: 'path', id: id('clash', c.id), cls: 'nt-hatch', d: closed(c.pts), tone: 'bad', clip })
    plot.spans.forEach((s, k) => {
      const tone = p.braces![k].tone
      items.push({ k: 'path', id: id('brace', s.id), cls: 'nt-brace', d: line([s.x - 4, s.y0], [s.x + 4, s.y0]) + line([s.x, s.y0], [s.x, s.y1]) + line([s.x - 4, s.y1], [s.x + 4, s.y1]), tone, clip })
      if (seen(lowest(s.label, measure))) items.push({ k: 'text', id: id('brace', s.id, 'name'), cls: 'nt-time-name', x: s.label.x, y: s.label.y, t: s.label.text, anchor: 'middle', turn: s.label.turn, tone })
    })
    // A name is seen whole, once the clock is below it.
    plot.bands.forEach((b, k) => {
      if (b.label && seen(lowest(b.label, measure))) items.push({ k: 'text', id: id('send', b.id, 'name'), cls: 'nt-time-name', x: b.label.x, y: b.label.y, t: b.label.text, anchor: 'middle', turn: b.label.turn, tone: p.sends[k].tone })
    })
    for (const s of plot.states) {
      if (!seen(s.y)) continue
      const old = plot.line >= s.until - 0.5 && s.until !== Infinity
      const tone = s.event ? p.moments!.find((m) => m.id === s.id)!.tone : undefined
      if (!s.event) items.push({ k: 'path', id: id('state', s.id, 'tick'), cls: 'nt-life', d: line([s.x - 4, s.y], [s.x + 4, s.y]) })
      items.push({ k: 'text', id: id('state', s.id), cls: old ? 'nt-state-old' : s.event ? 'nt-time-name' : 'nt-state', x: s.x + s.side * 9, y: s.at, t: s.text, anchor: s.side < 0 ? 'end' : undefined, tone })
    }
    for (const o of plot.dots) if (seen(o.y)) items.push({ k: 'point', id: id(o.id), x: o.x, y: o.y, tone: p.moments!.find((m) => `${m.id}.dot` === o.id)!.tone })
    if (p.now !== undefined) {
      items.push({ k: 'path', id: id('now'), cls: 'nt-now', d: line([plot.x0 - 6, plot.line], [plot.x1 + 6, plot.line]) })
      if (p.clock !== false) items.push({ k: 'text', id: id('now', 'time'), cls: 'nt-now-time', x: plot.foot ? (plot.x0 + plot.x1) / 2 : 0, y: plot.foot ? plot.bottom + 24 : plot.line, t: clockText(plot, Math.round(((p.zero ?? 0) + p.now) * 10) / 10), anchor: plot.foot ? 'middle' : undefined })
    }
    return items
  })
  return { h, need: w, steps: out }
}
