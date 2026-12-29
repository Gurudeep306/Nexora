/*
  What one moment of the run looks like at each stop of the zoom: which parts work, the numbers written on them, and
  the ways the signals take. Places are those of ../beyond/zoom/stops.ts (x, and z towards the reader). No drawing here.
*/
import { DOOR_BIT, inside, wires } from '../beyond/zoom/logic.ts'
import { cellAt } from '../beyond/zoom/stops.ts'
import { columnsOf, type Moment } from './program.ts'

export interface Route {
  points: [x: number, z: number][]
  /** Height above the plate, and how thick the light is, in the units of the stop. */
  y: number
  size: number
  /** Wires side by side, and the gap between them. */
  lanes?: number
  gap?: number
  /** Current in a wire that is drawn already: only the moving lights. */
  bare?: boolean
}
export interface Signals {
  /** Parts that work now. */
  hot: Set<string>
  value: Record<string, string>
  routes: Route[]
}
const none = (): Signals => ({ hot: new Set(), value: {}, routes: [] })
const back = (r: Route): Route => ({ ...r, points: [...r.points].reverse() })

const BOARD = {
  load: { points: [[2.05, -0.4], [0.65, -0.4]], y: 0.13, size: 0.028, lanes: 6, gap: 0.09 },
  screen: { points: [[-1.2, 1.24], [-1.6, 1.44], [-1.6, 1.62]], y: 0.13, size: 0.026, lanes: 4, gap: 0.08 },
} satisfies Record<string, Route>
const PACK: Route = { points: [[1.12, -1.2], [0.1, -1.2]], y: 0.47, size: 0.045, lanes: 9, gap: 0.14 }
const CHIP = {
  near: { points: [[4.55, -4.2], [0.15, -4.2], [0.15, -3.4]], y: 0.3, size: 0.045, lanes: 3, gap: 0.09 },
  core: { points: [[0.15, -1], [-2.8, -1], [-2.8, -3.3], [-3.745, -3.3], [-3.745, -3.9]], y: 0.3, size: 0.045, lanes: 3, gap: 0.09 },
  screen: { points: [[-3.745, -3.9], [-3.745, -3.3], [-2.8, -3.3], [-2.8, -1], [0.15, -1], [0.15, 3.75], [1.9, 3.75]], y: 0.3, size: 0.045, lanes: 3, gap: 0.09 },
} satisfies Record<string, Route>
const CORE = {
  come: { points: [[-5, -2.7], [-3.9, -2.7]], y: 0.3, size: 0.05, lanes: 4, gap: 0.12 },
  fetch: { points: [[-2.7, -3.35], [1.1, -3.35]], y: 0.3, size: 0.05, lanes: 3, gap: 0.12 },
  decode: { points: [[1.6, -2.7], [3.2, -2.7]], y: 0.3, size: 0.05, lanes: 3, gap: 0.12 },
  issue: { points: [[3.0, -0.9], [1.9, -0.9]], y: 0.3, size: 0.05 },
  read: { points: [[1.0, -0.75], [-0.2, -0.75]], y: 0.3, size: 0.05, lanes: 2, gap: 0.3 },
  result: { points: [[-0.45, -0.5], [-0.45, 0.4], [1.45, 0.4], [1.45, -0.1]], y: 0.3, size: 0.05 },
  address: { points: [[-0.45, -0.5], [-0.45, 0.4], [1, 0.4], [1, 1.6]], y: 0.3, size: 0.05 },
  data: { points: [[3.1, 2.4], [1.6, 2.4], [1.6, -0.1]], y: 0.3, size: 0.05 },
  miss: { points: [[5, 2.9], [4.1, 2.9]], y: 0.3, size: 0.05, lanes: 4, gap: 0.12 },
} satisfies Record<string, Route>

export function signals(stop: string, m: Moment | null): Signals {
  const s = none()
  if (!m) return s
  const cols = columnsOf(m.sum)
  const { a, b, carry: c } = cols[DOOR_BIT]
  const on = (...ids: string[]) => ids.forEach((i) => s.hot.add(i))
  const { phase } = m
  const shown = m.name ? `${m.name} = ${m.value}` : m.value === undefined ? '' : String(m.value)
  if (stop === 'laptop') {
    if (phase !== 'end') on('board')
    if (phase === 'show') { on('screen'); s.value.screen = shown }
  } else if (stop === 'board') {
    if (phase !== 'end') on('package')
    if (phase === 'start') { on('ssd'); s.routes.push(BOARD.load) }
    if (phase === 'show') { s.routes.push(BOARD.screen); s.value.package = `${shown} goes to the screen` }
  } else if (stop === 'package') {
    if (phase !== 'end' && phase !== 'start') on('chip')
    if (phase === 'start') on('ram1')
    if (m.far && phase !== 'start') {
      on('ram1')
      s.routes.push(PACK)
      s.value.ram1 = phase === 'fetch' ? 'next instructions' : shown
    }
  } else if (stop === 'chip') {
    if (phase !== 'end' && phase !== 'start') on('core')
    if (phase === 'calculate') s.value.core = String(show(m.sum.out))
    if (phase === 'start') on('ram')
    else if (m.far) { on('ram', 'slc', 'l2'); s.routes.push(CHIP.near, CHIP.core) }
    if (phase === 'show') { on('media'); s.value.media = shown; s.routes.push(CHIP.screen) }
  } else if (stop === 'core') {
    if (phase === 'fetch') { on('icache', 'guess'); s.routes.push(CORE.fetch); if (m.far) s.routes.push(CORE.come); s.value.icache = m.instr }
    if (phase === 'decode') { on('decode', 'window'); s.routes.push(CORE.decode); s.value.decode = m.instr }
    if (phase === 'read') { on('window', 'regs'); s.routes.push(CORE.issue, CORE.read); s.value.regs = shown }
    if (phase === 'calculate') { on('adder'); s.value.adder = `${show(m.sum.a)} ${m.sum.sub ? '−' : '+'} ${show(m.sum.b)} = ${show(m.sum.out)}` }
    if (phase === 'memory') {
      on('load', 'dcache')
      s.value.dcache = shown
      const write = m.instr.startsWith('STORE')
      if (write) on('regs')
      s.routes.push(write ? back(CORE.data) : CORE.data, CORE.address)
      if (m.far) s.routes.push(CORE.miss)
    }
    if (phase === 'write') {
      on('regs')
      s.value.regs = shown
      s.routes.push(m.instr.startsWith('LOAD') ? CORE.data : CORE.result)
    }
    if (phase === 'show') { on('load', 'regs'); s.value.load = shown }
  } else if (stop === 'adder') {
    cols.forEach((k, i) => { if (k.sum) on(`bit${i}`) })
    cols.forEach((k, i) => { if (i < 15 && k.out) s.routes.push({ points: [cellAt(i), cellAt(i + 1)], y: 0.42, size: 0.05 }) })
    s.value[`bit${DOOR_BIT}`] = String(cols[DOOR_BIT].sum)
  } else if (stop === 'bit') {
    for (const [id, v] of Object.entries(wires(a, b, c))) { s.value[id] = String(v); if (v) on(id) }
  } else if (stop === 'gate') {
    const g = inside(a, b)
    s.value = { a: String(a), b: String(b), out: String(g.out) }
    if (a) on('a')
    if (b) on('b')
    if (g.out) on('out')
    on('vdd')
    for (const id of ['pa', 'pb', 'na', 'nb'] as const) { s.value[id] = g[id] ? 'closed' : 'open'; if (g[id]) on(id) }
    if (g.out && g.na) on('mid')
    s.routes = g.out
      ? (['pa', 'pb'] as const).filter((p) => g[p]).map((p) => { const x = p === 'pa' ? -2.2 : 2.2; return { points: [[x, -3.9], [x, -0.2]], y: 1.2, size: 0.07, bare: true } })
      : [{ points: [[-2.2, -0.2], [-2.2, 1.7], [2.2, 1.7], [2.2, 3.9]], y: 1.2, size: 0.07, bare: true }]
  } else if (stop === 'transistor') {
    s.value.gate = a ? '1, current passes' : '0, no current'
    if (a) {
      on('gate', 'fin1', 'fin2')
      s.routes = [-1.3, 1.3].map((z) => ({ points: [[-5.4, z], [5.4, z]], y: 2.45, size: 0.09, bare: true }))
    }
  }
  return s
}
const show = (v: number) => (v > 32767 ? v - 65536 : v)
