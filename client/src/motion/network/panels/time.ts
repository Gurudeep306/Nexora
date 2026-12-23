/*
  Nexora Motion, network: places the `time` panel (distance across, time down,
  both to scale). The geometry, the collisions and the places of the labels
  are the library's space-time picture (../../spacetime.ts); this file gives it
  the panel's data and one scale for the whole run. TimeView.tsx draws it.
  No React here: the notes build loads it in Node.
*/
import { textWidth } from '../../layout.ts'
import type { Frame, SpaceData, Structure, Tone as InkTone } from '../../model.ts'
import { measureSpace, spaceLayout, type SpacePlot } from '../../spacetime.ts'
import type { TimePanel, Tone } from '../picture.ts'

const TONE: Record<Tone, InkTone> = { now: 'named', seen: 'base', done: 'done', bad: 'error', gone: 'muted' }
const ink = (t: Tone | undefined): InkTone => (t ? TONE[t] : 'base')
const NAME = 13
const NAME_H = 30

export interface TimeName {
  id: string
  text: string
  x: number
  y: number
  w: number
  h: number
  tone: InkTone
}
export interface TimeStep {
  plot: SpacePlot
  names: TimeName[]
}
export interface PlacedTime {
  w: number
  h: number
  /** The narrowest stage the panel fits on. */
  need: number
  steps: TimeStep[]
}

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
  }
}

/** Places every step of a run at one scale. */
export function layout(steps: TimePanel[], width: number): PlacedTime {
  const all = steps.map((_, i) => data(steps, i))
  const frames: Frame[] = all.map((space, i) => ({ structures: [{ id: steps[i].id, kind: 'space', space } as Structure], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: '' } }))
  const run = measureSpace(frames)[steps[0].id]
  run.all.now = Math.max(run.all.now ?? 0, ...steps.map((s) => s.span))
  const measure = (t: string, size: number) => textWidth(t, size, false, 500)
  const out = steps.map((p, i): TimeStep => {
    const lanes = [...p.lanes].sort((a, b) => a.x - b.x)
    const sizes = lanes.map((l) => ({ w: Math.ceil(measure(l.name, NAME)) + 20, h: NAME_H }))
    const { plot, names } = spaceLayout(frames[i].structures[0], run, width, sizes, measure)
    return { plot, names: lanes.map((l, k) => ({ id: l.id, text: l.name, ...names[k], ...sizes[k], tone: ink(l.tone) })) }
  })
  const w = Math.ceil(Math.max(...out.map((s) => s.plot.w)))
  return { w, h: Math.ceil(Math.max(...out.map((s) => s.plot.h))), need: w, steps: out }
}
