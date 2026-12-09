/*
  The diagram kinds the first modules need (VISUALS.md §7.3), each recorded
  with Nexora Motion so layout, arrows and movement come from the library and
  every frame passes the same geometry checks as any animation on the site:

  - sequence: the Wire view itself (wire/wire.ts, m.wire);
  - state machine: states as nodes, the current one lit, the event that
    moved it lit on its arrow;
  - timeline: a waterfall, to scale, the slow part named;
  - lanes: things in parallel on one time axis;
  - stack: layers, the current one lit, the data wrapped as it goes down;
  - system map: the parts drawn with their insides (motion/parts.tsx), each
    in its state, traffic lit along the links.

  Each builder takes its content as plain data (names already translated) and
  returns the frames and one title per step. The gallery's samples are at the
  bottom: real ideas from the first modules, every word a message id.
*/
import type { Frame, Tone } from '../../../motion/model.ts'
import { motion } from '../../../motion/record.ts'
import type { PartKind, PartLoad } from '../../../motion/parts.tsx'
import type { Translator } from '../../i18n/t.ts'
import { STATES } from '../grammar.ts'

/** The one visual grammar's tones (grammar.ts): the current item, a finished one, a resting one. */
const NOW = STATES.current.tone
const DONE = STATES.done.tone

export interface Diagram {
  frames: Frame[]
  /** One title per frame, for the step bar, the step list and the live region. */
  titles: string[]
}

export const DIAGRAM_KINDS = ['sequence', 'state', 'timeline', 'lanes', 'stack', 'system'] as const
export type DiagramKind = (typeof DIAGRAM_KINDS)[number]

/* ----------------------------------------------------------- state machine */

export interface StateSpec {
  states: { id: string; name: string; at: [number, number]; final?: boolean }[]
  moves: { from: string; to: string; event: string }[]
  start: string
  /** The run: the moves taken, in order (index into `moves`), each step's title. */
  run: { move: number; title: string }[]
  startTitle: string
  /** Narrow screens: turn the picture on its side (columns become rows), so it reflows instead of shrinking (VISUALS.md §7.4 rule 7). */
  turn?: boolean
}

const turned = (at: [number, number], turn?: boolean): [number, number] => (turn ? [at[1], at[0]] : at)

export function stateMachine(spec: StateSpec): Diagram {
  const m = motion({ id: 'eng-state', eyebrow: '', title: '' })
  const g = m.graph('sm', {}, [], { directed: true })
  g.s.textMode = 'wrap'
  for (const st of spec.states) {
    m.addBlock({ id: st.id, of: 'sm', shape: 'circle', fields: [{ key: 'v', value: st.name }] })
    g.s.at![st.id] = turned(st.at, spec.turn)
    if (st.final) m.block(st.id).ring = true
  }
  const edge = (i: number) => `sm:${spec.moves[i].from}>${spec.moves[i].to}`
  spec.moves.forEach((mv, i) => m.link(edge(i), mv.from, mv.to, { directed: true, label: mv.event }))
  g.startAt(spec.start)
  const titles: string[] = []
  m.mark(spec.start, NOW)
  m.step(spec.startTitle)
  titles.push(spec.startTitle)
  let last: number | null = null
  for (const r of spec.run) {
    const mv = spec.moves[r.move]
    if (last !== null) m.links[edge(last)].tone = 'muted'
    m.mark(mv.from, null)
    m.mark(mv.to, NOW)
    m.links[edge(r.move)].tone = NOW
    last = r.move
    m.step(r.title)
    titles.push(r.title)
  }
  return { frames: m.done().frames, titles }
}

/* -------------------------------------------------------- timeline / lanes */

export interface TimelineSpec {
  lanes: string[]
  /** Bars in the order they happen; a step reveals each. */
  bars: { lane: number; start: number; end: number; label: string; title: string; slow?: boolean }[]
  /** What one unit on the axis stands for (see Structure.scale). */
  scale?: number
  /** A last step that names the slow part. */
  slowTitle?: string
}

export function timeline(spec: TimelineSpec): Diagram {
  const m = motion({ id: 'eng-timeline', eyebrow: '', title: '' })
  const tl = m.timeline('tl', { lanes: spec.lanes, scale: spec.scale })
  tl.s.textMode = 'wrap'
  const titles: string[] = []
  const ids: string[] = []
  for (const b of spec.bars) {
    for (const id of ids) m.mark(id, DONE)
    const id = tl.bar(b.label, b.start, b.end, { lane: b.lane, tone: NOW })
    ids.push(id)
    tl.clock(b.end)
    m.step(b.title)
    titles.push(b.title)
  }
  if (spec.slowTitle) {
    spec.bars.forEach((b, i) => m.mark(ids[i], b.slow ? 'warn' : 'muted'))
    tl.clock(null)
    m.step(spec.slowTitle)
    titles.push(spec.slowTitle)
  }
  return { frames: m.done().frames, titles }
}

/** Lanes: the same picture with one lane per thing running in parallel and no slow-part step. */
export const lanes = (spec: Omit<TimelineSpec, 'slowTitle'>) => timeline(spec)

/* ------------------------------------------------------------------- stack */

export interface StackSpec {
  /** Top to bottom (HTTP first). */
  layers: { name: string; wrap: string; title: string }[]
  wireTitle: string
  layersTitle: string
  packetTitle: string
}

export function layers(spec: StackSpec): Diagram {
  const m = motion({ id: 'eng-stack', eyebrow: '', title: '' })
  // A stack draws its last item on top: push the bottom layer first.
  const col = m.stack('layers', [], { title: spec.layersTitle })
  col.s.textMode = 'wrap'
  const ids = [...spec.layers].reverse().map((l) => col.push(l.name)).reverse()
  const packet = m.stack('packet', [], { title: spec.packetTitle })
  packet.s.textMode = 'wrap'
  const titles: string[] = []
  spec.layers.forEach((l, i) => {
    if (i) m.mark(ids[i - 1], DONE)
    m.mark(ids[i], NOW)
    packet.push(l.wrap)
    m.step(l.title)
    titles.push(l.title)
  })
  m.mark(ids[spec.layers.length - 1], DONE)
  m.step(spec.wireTitle)
  titles.push(spec.wireTitle)
  return { frames: m.done().frames, titles }
}

/* -------------------------------------------------------------- system map */

export interface SystemSpec {
  parts: { id: string; kind: PartKind; name: string; at: [number, number] }[]
  links: [string, string][]
  /** Each step: the parts' states (others idle) and the links carrying traffic. */
  steps: { title: string; loads?: Record<string, PartLoad>; flows?: [string, string, Tone?][] }[]
  /** Narrow screens: columns become rows (see StateSpec.turn). */
  turn?: boolean
}

export function systemMap(spec: SystemSpec): Diagram {
  const m = motion({ id: 'eng-system', eyebrow: '', title: '' })
  const sys = m.system('sys')
  for (const p of spec.parts) sys.part(p.id, p.kind, p.name, turned(p.at, spec.turn))
  for (const [a, b] of spec.links) sys.connect(a, b)
  const titles: string[] = []
  for (const st of spec.steps) {
    for (const p of spec.parts) sys.load(p.id, st.loads?.[p.id] ?? 'idle')
    for (const [a, b] of spec.links) sys.flow(a, b, null)
    for (const [a, b, tone] of st.flows ?? []) sys.flow(a, b, tone ?? NOW)
    m.step(st.title)
    titles.push(st.title)
  }
  return { frames: m.done().frames, titles }
}

/* ----------------------------------------------------------------- samples */

/** An order's life (module 02's double payment): cart → paying → paid → shipped, or a failed payment and a retry. */
export function sampleState(t: Translator, narrow = false): Diagram {
  const s = (k: string) => t(`eng.ui.diagram.state.${k}`)
  const states = [
    { id: 'cart', name: s('cart'), at: [0, 0] as [number, number] },
    { id: 'paying', name: s('paying'), at: [1, 0] as [number, number] },
    { id: 'paid', name: s('paid'), at: [2, 0] as [number, number] },
    { id: 'shipped', name: s('shipped'), at: [3, 0] as [number, number], final: true },
    { id: 'failed', name: s('failed'), at: [1, 1] as [number, number] },
  ]
  const moves = [
    { from: 'cart', to: 'paying', event: s('pay') },
    { from: 'paying', to: 'failed', event: s('no') },
    { from: 'failed', to: 'paying', event: s('retry') },
    { from: 'paying', to: 'paid', event: s('yes') },
    { from: 'paid', to: 'shipped', event: s('ship') },
  ]
  const name = (id: string) => states.find((x) => x.id === id)!.name
  const step = (i: number) => ({ move: i, title: t('eng.ui.diagram.state.step', { event: moves[i].event, state: name(moves[i].to) }) })
  return stateMachine({ turn: narrow, states, moves, start: 'cart', startTitle: t('eng.ui.diagram.state.start', { state: name('cart') }), run: [0, 1, 2, 3, 4].map(step) })
}

/** Where a page's first byte waits (module 01): a waterfall to scale, the server's wait named as the slow part. */
export function sampleTimeline(t: Translator): Diagram {
  const phases: [string, number][] = [
    ['dns', 24],
    ['connect', 32],
    ['tls', 40],
    ['wait', 180],
    ['download', 28],
  ]
  let at = 0
  const bars = phases.map(([k, ms], i) => {
    // Ten milliseconds to a unit keeps the axis about thirty units long (to scale, readable at phone width).
    const start = at / 10
    at += ms
    const phase = t(`eng.ui.diagram.timeline.${k}`)
    return { lane: i, start, end: at / 10, label: t('eng.ui.diagram.ms', { ms }), title: t('eng.ui.diagram.timeline.step', { phase, ms }), slow: k === 'wait' }
  })
  return timeline({ lanes: phases.map(([k]) => t(`eng.ui.diagram.timeline.${k}`)), bars, scale: 10, slowTitle: t('eng.ui.diagram.timeline.slow', { phase: t('eng.ui.diagram.timeline.wait') }) })
}

/** Two requests at once and one database (module 02's lost update starts here). */
export function sampleLanes(t: Translator): Diagram {
  const L = (k: string, v?: Record<string, number>) => t(`eng.ui.diagram.lanes.${k}`, v)
  return lanes({
    lanes: [L('request', { n: 1 }), L('request', { n: 2 }), L('db')],
    bars: [
      { lane: 0, start: 0, end: 10, label: L('read'), title: L('step1') },
      { lane: 1, start: 2, end: 12, label: L('read'), title: L('step1') },
      { lane: 2, start: 10, end: 30, label: L('query', { n: 1 }), title: L('step2') },
      { lane: 2, start: 30, end: 50, label: L('query', { n: 2 }), title: L('step3') },
      { lane: 0, start: 30, end: 36, label: L('answer'), title: L('step4') },
      { lane: 1, start: 50, end: 56, label: L('answer'), title: L('step4') },
    ],
  })
}

/** The network stack (module 03): the request wrapped layer by layer on its way out. */
export function sampleStack(t: Translator): Diagram {
  const keys = ['http', 'tls', 'tcp', 'ip', 'link']
  return layers({
    layers: keys.map((k) => ({ name: t(`eng.ui.diagram.stack.${k}`), wrap: t(`eng.ui.diagram.stack.${k}-wrap`), title: t('eng.ui.diagram.stack.step', { layer: t(`eng.ui.diagram.stack.${k}`) }) })),
    wireTitle: t('eng.ui.diagram.stack.wire'),
    layersTitle: t('eng.ui.diagram.stack.layers'),
    packetTitle: t('eng.ui.diagram.stack.packet'),
  })
}

/** The shop as a system (module 10's capstone picture): every part, in every state across the steps. */
export function sampleSystem(t: Translator, narrow = false): Diagram {
  const n = (k: string) => t(`eng.ui.diagram.system.${k}`)
  const parts: SystemSpec['parts'] = [
    { id: 'browser', kind: 'browser', name: n('browser'), at: [0, 0] },
    { id: 'phone', kind: 'phone', name: n('phone'), at: [0, 1] },
    { id: 'dns', kind: 'dns', name: n('dns'), at: [1, 0] },
    { id: 'cdn', kind: 'cdn', name: n('cdn'), at: [1, 1] },
    { id: 'link', kind: 'link', name: n('link'), at: [1, 2] },
    { id: 'lb', kind: 'balancer', name: n('lb'), at: [2, 1] },
    { id: 's1', kind: 'server', name: n('s1'), at: [3, 0] },
    { id: 's2', kind: 'server', name: n('s2'), at: [3, 2] },
    { id: 'cache', kind: 'cache', name: n('cache'), at: [4, 0] },
    { id: 'db', kind: 'database', name: n('db'), at: [4, 1] },
    { id: 'queue', kind: 'queue', name: n('queue'), at: [4, 2] },
    { id: 'files', kind: 'storage', name: n('files'), at: [2, 2] },
  ]
  const links: [string, string][] = [
    ['browser', 'dns'],
    ['browser', 'cdn'],
    ['phone', 'cdn'],
    ['phone', 'link'],
    ['cdn', 'lb'],
    ['link', 'lb'],
    ['cdn', 'files'],
    ['lb', 's1'],
    ['lb', 's2'],
    ['s1', 'cache'],
    ['s1', 'db'],
    ['s2', 'db'],
    ['s2', 'queue'],
  ]
  return systemMap({
    turn: narrow,
    parts,
    links,
    steps: [
      { title: n('quiet') },
      { title: n('request'), loads: { browser: 'busy', cdn: 'busy', lb: 'busy', s1: 'busy', cache: 'busy' }, flows: [['browser', 'cdn'], ['cdn', 'lb'], ['lb', 's1'], ['s1', 'cache', 'done']] },
      {
        title: n('rush'),
        loads: { browser: 'busy', phone: 'busy', dns: 'busy', cdn: 'busy', link: 'busy', lb: 'busy', s1: 'busy', s2: 'busy', cache: 'busy', db: 'busy', queue: 'busy', files: 'busy' },
        flows: links.map(([a, b]) => [a, b] as [string, string]),
      },
      {
        title: n('overload'),
        loads: { phone: 'busy', browser: 'busy', cdn: 'busy', link: 'overloaded', lb: 'busy', s1: 'overloaded', s2: 'busy', db: 'busy', queue: 'overloaded', cache: 'busy' },
        flows: [['lb', 's1', 'warn'], ['s2', 'queue', 'warn'], ['phone', 'link', 'warn']],
      },
      {
        title: n('fail'),
        loads: { browser: 'busy', cdn: 'busy', lb: 'busy', s1: 'overloaded', s2: 'failed', db: 'busy', cache: 'busy' },
        flows: [['lb', 's1', 'warn'], ['lb', 's2', 'error']],
      },
    ],
  })
}

/** Each sample built for a width: `narrow` turns the wide pictures on their side. */
export const SAMPLES: Record<Exclude<DiagramKind, 'sequence'>, (t: Translator, narrow?: boolean) => Diagram> = {
  state: sampleState,
  timeline: sampleTimeline,
  lanes: sampleLanes,
  stack: sampleStack,
  system: sampleSystem,
}
