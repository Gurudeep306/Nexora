/*
  Run a Studio design end to end (P43 step 5): the design becomes the
  simulator's design (design.ts), runs through the sim engine's own
  interface (a RunRecord, C2/C3), and comes back as what the views show:
  frames of the canvas (each block's state and the links carrying traffic,
  sampled through the run), the report (p50/p95/p99, errors, goodput, what
  broke first), Little's law checked (RISKS.md R43: a run that breaks it is
  a bug, never a result) and an estimated monthly cost from the cited price
  list. Everything is labelled Model.
*/
import type { EngineEvent, RunRecord } from '../contracts.ts'
import { simEngine, SIM_VERSION } from '../engines/sim/core/engine.ts'
import type { Report } from '../engines/sim/core/sim.ts'
import { num, toSim, type Catalog, type StudioDesign } from './design.ts'

/** A block's state in one frame (the illustrations' loads, motion/parts.tsx). */
export type BlockLoad = 'idle' | 'busy' | 'overloaded' | 'failed'

export interface Frame {
  /** seconds into the run */
  t: number
  loads: Record<string, BlockLoad>
  /** links (index into design.links) carrying traffic in this frame; 'error' where the receiving block refuses */
  flows: { link: number; tone: 'ok' | 'error'; rate: 1 | 2 | 3 }[]
  /** per block: waiting requests, busy workers, utilisation 0..1, hits, misses, done and errors since the last frame */
  parts: Record<string, { queue: number; busy: number; utilization: number; hits: number; misses: number; done: number; errors: number }>
}

export interface Cost {
  /** machines counted (servers, databases, caches, queues, balancers you run yourself) */
  instances: number
  instanceUsd: number
  storageUsd: number
  monthlyUsd: number
  checked: string
  sources: string[]
}

export interface StudioRun {
  record: RunRecord
  events: readonly EngineEvent[]
  frames: Frame[]
  report: Omit<Report, 'paused'>
  /** Little's law held (L = λW within 2%): only then is the report a result */
  littleOk: boolean
  cost: Cost
}

/** Frames per run: enough to watch the traffic move, few enough to step through. */
export const FRAMES = 24
/** Full spans kept for the tracing views. */
const SPANS = 400
/** Little's law tolerance (ENGINES.md §6: within 2% on every run). */
export const LITTLE_TOLERANCE = 0.02

/** The RunRecord of a design: what replays it exactly and what the Proof page keeps (P27, P36). */
export function studioRecord(cat: Catalog, d: StudioDesign): RunRecord {
  const { design, failures, until } = toSim(cat, d)
  const sampleEveryUs = Math.max(1, Math.floor(until / FRAMES))
  return {
    engine: 'sim',
    engineVersion: SIM_VERSION,
    seed: d.seed,
    inputs: { kind: 'system', design, spanLimit: SPANS },
    knobs: {},
    actions: [...failures.map((failure) => ({ type: 'inject', failure })), { type: 'run', until, sampleEveryUs }],
  } as RunRecord
}

const S = 1_000_000

/** A month of a machine and a month of storage, from the catalog's cited prices. */
export function estimateCost(cat: Catalog, d: StudioDesign): Cost {
  let instances = 0
  let gb = 0
  for (const b of d.blocks) {
    if (b.type === 'server' || b.type === 'database' || b.type === 'replica' || b.type === 'cache' || b.type === 'queue') instances++
    else if (b.type === 'balancer' && !(b.settings.managed ?? cat.blocks.balancer.settings.managed.default)) instances++
    else if (b.type === 'storage') gb += num(cat, b, 'sizeGb')
  }
  const hours = 730
  const instanceUsd = round2(instances * cat.prices.instanceHour.usd * hours)
  const storageUsd = round2(gb * cat.prices.storageGbMonth.usd)
  return { instances, instanceUsd, storageUsd, monthlyUsd: round2(instanceUsd + storageUsd), checked: cat.checked, sources: [cat.prices.instanceHour.source, cat.prices.storageGbMonth.source, ...cat.prices.free] }
}
const round2 = (x: number) => Math.round(x * 100) / 100

/** Run a design (it must have no problems, design.ts). */
export async function runDesign(cat: Catalog, d: StudioDesign): Promise<StudioRun> {
  const record = studioRecord(cat, d)
  const events = await simEngine().replay(record)
  const reportEv = events.find((e) => e.kind === 'sim.report')
  if (!reportEv) throw new Error('the run ended without a report')
  const report = reportEv.data as unknown as Omit<Report, 'paused'>
  return { record, events, frames: framesOf(d, events), report, littleOk: report.requests === 0 || report.little.relativeError <= LITTLE_TOLERANCE, cost: estimateCost(cat, d) }
}

/** The canvas's frames from the run's samples and failures. */
export function framesOf(d: StudioDesign, events: readonly EngineEvent[]): Frame[] {
  const byT = new Map<number, Frame['parts']>()
  for (const e of events) {
    if (e.kind !== 'sim.sample') continue
    const x = e.data as Record<string, number> & { part: string }
    const t = e.t
    const parts = byT.get(t) ?? {}
    parts[x.part] = { queue: x.queue, busy: x.busy, utilization: x.utilization, hits: x.hits, misses: x.misses, done: x.done, errors: x.errors }
    byT.set(t, parts)
  }
  // when each block is down (killed and not yet restored)
  const fails = events.filter((e) => e.kind === 'sim.failure').map((e) => e.data as { at: number; kind: string; part?: string })
  const downAt = (id: string, t: number) => {
    let down = false
    for (const f of fails) {
      if (f.at > t) break
      if (f.part === id && f.kind === 'kill') down = true
      if (f.part === id && f.kind === 'restore') down = false
    }
    return down
  }
  const capacity = (id: string) => {
    const b = d.blocks.find((x) => x.id === id)
    return b?.type === 'users' || b?.type === 'dns' || b?.type === 'balancer' || b?.type === 'cdn' || b?.type === 'cache' ? 0 : 1
  }
  // how much each block handled in a frame, against its busiest frame: the density of the dots on the links into it
  const work = (p: Frame['parts'][string] | undefined) => (p ? p.done + p.errors + p.hits + p.misses : 0)
  const most = new Map<string, number>()
  for (const parts of byT.values()) for (const [id, p] of Object.entries(parts)) most.set(id, Math.max(most.get(id) ?? 0, work(p)))
  const rateOf = (id: string, parts: Frame['parts']): 1 | 2 | 3 => {
    // a part that only passes requests on counts no work of its own: show it as steady traffic
    if (!most.get(id)) return 2
    const share = work(parts[id]) / most.get(id)!
    return share > 2 / 3 ? 3 : share > 1 / 3 ? 2 : 1
  }
  const frames: Frame[] = []
  for (const [t, parts] of [...byT.entries()].sort((a, b) => a[0] - b[0])) {
    const loads: Record<string, BlockLoad> = {}
    for (const b of d.blocks) {
      const p = parts[b.id]
      if (downAt(b.id, t)) loads[b.id] = 'failed'
      else if (!p) loads[b.id] = 'idle'
      else if (p.errors > 0 && p.done === 0) loads[b.id] = 'failed'
      else if ((capacity(b.id) && p.utilization >= 0.9) || p.queue > 0 && p.queue >= Math.max(1, p.busy)) loads[b.id] = 'overloaded'
      else if (p.utilization > 0.02 || p.done > 0 || p.hits + p.misses > 0) loads[b.id] = 'busy'
      else loads[b.id] = 'idle'
    }
    // a part that only passes requests on (a balancer, DNS, a CDN or cache on a miss) is busy while what it sends to is
    for (let pass = 0; pass < 3; pass++)
      for (const b of d.blocks)
        if (loads[b.id] === 'idle' && (b.type === 'balancer' || b.type === 'cdn' || b.type === 'cache') && d.links.some((l) => l.from === b.id && loads[l.to] !== 'idle')) loads[b.id] = 'busy'
    // users are busy whenever anything downstream is
    for (const b of d.blocks) if (b.type === 'users' && Object.values(loads).some((l) => l !== 'idle')) loads[b.id] = loads[b.id] === 'failed' ? 'failed' : 'busy'
    const flows = d.links
      .map((l, i) => ({ l, i }))
      .filter(({ l }) => d.blocks.find((b) => b.id === l.from)?.type !== 'replica' && loads[l.from] !== 'idle' && loads[l.to] !== 'idle')
      .map(({ l, i }) => ({ link: i, tone: loads[l.to] === 'failed' ? ('error' as const) : ('ok' as const), rate: rateOf(l.to, parts) }))
    frames.push({ t: t / S, loads, flows, parts })
  }
  return frames
}
