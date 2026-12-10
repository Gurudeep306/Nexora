/*
  The Design Studio's design file (P43, docs/engineering/phases/
  P43-design-studio.md; FEATURES.md B18). A design is plain data: blocks,
  links, the traffic, the failures to inject, the method's eight answers and
  the decisions with their reasons. Its canonical JSON (C2, RFC 8785) is the
  same on every machine, so a design and its seed replay exactly, and a run
  of it is a RunRecord like any other (inputs: the design).

  `toSim` turns it into the simulator's design (ENGINES.md §6): every number
  comes from the block's settings, whose defaults and allowed ranges are in
  content/engineering/studio/blocks.json with their sources (RISKS.md R43).
*/
import { canonical } from '../engines/core/canonical.ts'
import type { Design, Failure, LinkSpec, Load, PartSpec } from '../engines/sim/core/sim.ts'

export const DESIGN_FORMAT = 1

/** At most this many requests in one run (peak rate × seconds), so a run takes seconds in a browser. */
export const MAX_REQUESTS = 200_000

export const BLOCK_TYPES = ['users', 'dns', 'cdn', 'balancer', 'server', 'cache', 'database', 'replica', 'queue', 'storage'] as const
export type BlockType = (typeof BLOCK_TYPES)[number]

export type SettingValue = number | string | boolean

export interface NumberSetting {
  kind: 'number'
  unit: string
  default: number
  min: number
  max: number
  step?: number
  /** what 0 means, when 0 turns the setting off ("none") */
  zero?: 'none'
  source: string
  also?: string
  /** false: the simulator does not run this setting; only the review reads it (the panel says so) */
  model?: false
}
export interface ChoiceSetting {
  kind: 'choice'
  options: string[]
  default: string
  source: string
  model?: false
}
export interface FlagSetting {
  kind: 'flag'
  default: boolean
  source: string
  model?: false
}
export type Setting = NumberSetting | ChoiceSetting | FlagSetting

export interface Source {
  title: string
  url: string
  says: string
}

/** content/engineering/studio/blocks.json */
export interface Catalog {
  checked: string
  sources: Record<string, Source>
  blocks: Record<BlockType, { art: string; sim: PartSpec['kind']; settings: Record<string, Setting> }>
  links: { insideMs: NumberSetting; internetMs: NumberSetting }
  /** failed checks in a row before a balancer takes a server out */
  healthChecksToFail: number
  prices: { instanceHour: { usd: number; source: string }; storageGbMonth: { usd: number; source: string }; free: string[] }
}

export interface Block {
  id: string
  type: BlockType
  name: string
  /** only the settings changed from the block's defaults */
  settings: Record<string, SettingValue>
  /** A service's own code (Module 14), files by path: the code design view (P44) draws its classes. Servers only. */
  code?: Record<string, string>
}

/** A service's code stays small enough to read in a browser in a moment. */
export const MAX_CODE_FILES = 40
export const MAX_CODE_BYTES = 200_000

/** A request goes from `from` to `to`. `ms` is one way; without it, the catalog's default for where the link runs. */
export interface Link {
  from: string
  to: string
  ms?: number
}

export const PATTERNS = ['steady', 'daily', 'spike'] as const
export type Pattern = (typeof PATTERNS)[number]

export interface Traffic {
  pattern: Pattern
  /** how long the run is, in seconds */
  seconds: number
}

export const FAILURE_KINDS = ['kill', 'slow', 'partition', 'flush'] as const
export type StudioFailure =
  | { atS: number; kind: 'kill'; block: string; untilS?: number }
  | { atS: number; kind: 'slow'; block: string; factor: number; untilS?: number }
  | { atS: number; kind: 'partition'; block: string; other: string; untilS?: number }
  | { atS: number; kind: 'flush'; block: string }

export const METHOD_STEPS = ['goals', 'numbers', 'api', 'data', 'architecture', 'deep-dives', 'failures', 'trade-offs'] as const
export type MethodStep = (typeof METHOD_STEPS)[number]

export interface Decision {
  choice: string
  reason: string
  rejected: string[]
}

export interface StudioDesign {
  format: typeof DESIGN_FORMAT
  title: string
  seed: number
  blocks: Block[]
  links: Link[]
  traffic: Traffic
  failures: StudioFailure[]
  method: Partial<Record<MethodStep, string>>
  decisions: Decision[]
}

export function emptyDesign(title: string): StudioDesign {
  return { format: DESIGN_FORMAT, title, seed: 1, blocks: [], links: [], traffic: { pattern: 'steady', seconds: 60 }, failures: [], method: {}, decisions: [] }
}

/** The canonical text of a design: what is saved, shared and hashed. */
export const designJson = (d: StudioDesign) => canonical(d)

/** The message id of a setting's name (ids are kebab-case; setting keys are camelCase). */
export const settingMessage = (key: string) => `eng.ui.design.setting.${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`

/** A setting's value: the design's, else the block's default. */
export function value(cat: Catalog, b: Block, key: string): SettingValue {
  const s = cat.blocks[b.type].settings[key]
  if (!s) throw new Error(`block type ${b.type} has no setting ${key}`)
  return b.settings[key] ?? s.default
}
export const num = (cat: Catalog, b: Block, key: string) => value(cat, b, key) as number
export const flag = (cat: Catalog, b: Block, key: string) => value(cat, b, key) as boolean

/** What is wrong with a design's shape (message ids under eng.ui.design.problem.*, with their values). */
export interface Problem {
  id: string
  values: Record<string, string | number>
}

/** Checks the design can run: ids, links, settings in range, each block's links making sense. */
export function problems(cat: Catalog, d: StudioDesign): Problem[] {
  const out: Problem[] = []
  const ids = new Map<string, Block>()
  for (const b of d.blocks) {
    if (ids.has(b.id)) out.push({ id: 'same-id', values: { block: b.name } })
    ids.set(b.id, b)
    const spec = cat.blocks[b.type]
    if (!spec) {
      out.push({ id: 'unknown-type', values: { block: b.name } })
      continue
    }
    if (b.code !== undefined) {
      if (b.type !== 'server') out.push({ id: 'code-not-service', values: { block: b.name } })
      const files = Object.entries(b.code)
      if (files.length > MAX_CODE_FILES || files.reduce((n, [k, v]) => n + k.length + (typeof v === 'string' ? v.length : MAX_CODE_BYTES), 0) > MAX_CODE_BYTES) out.push({ id: 'code-too-big', values: { block: b.name, files: MAX_CODE_FILES, kb: MAX_CODE_BYTES / 1000 } })
    }
    for (const [k, v] of Object.entries(b.settings)) {
      const s = spec.settings[k]
      if (!s) out.push({ id: 'unknown-setting', values: { block: b.name, setting: k } })
      else if (s.kind === 'number' && (typeof v !== 'number' || !Number.isFinite(v) || v < s.min || v > s.max)) out.push({ id: 'out-of-range', values: { block: b.name, setting: k, min: s.min, max: s.max } })
      else if (s.kind === 'choice' && !s.options.includes(String(v))) out.push({ id: 'bad-choice', values: { block: b.name, setting: k } })
      else if (s.kind === 'flag' && typeof v !== 'boolean') out.push({ id: 'bad-flag', values: { block: b.name, setting: k } })
    }
  }
  for (const l of d.links) {
    if (!ids.has(l.from) || !ids.has(l.to)) out.push({ id: 'dangling-link', values: { from: l.from, to: l.to } })
    if (l.from === l.to) out.push({ id: 'self-link', values: { block: ids.get(l.from)?.name ?? l.from } })
  }
  if (out.length) return out
  const outs = (id: string) => d.links.filter((l) => l.from === id).map((l) => ids.get(l.to)!)
  const users = d.blocks.filter((b) => b.type === 'users')
  if (!users.length) out.push({ id: 'no-users', values: {} })
  for (const b of d.blocks) {
    const o = outs(b.id)
    const name = b.name
    switch (b.type) {
      case 'users': {
        const targets = o.filter((x) => x.type !== 'dns')
        if (targets.length !== 1) out.push({ id: 'users-one-target', values: { block: name } })
        if (o.filter((x) => x.type === 'dns').length > 1) out.push({ id: 'users-one-dns', values: { block: name } })
        break
      }
      case 'balancer':
        if (!o.length) out.push({ id: 'balancer-targets', values: { block: name } })
        break
      case 'cdn':
      case 'cache':
        if (o.length !== 1) out.push({ id: 'cache-origin', values: { block: name } })
        break
      case 'replica':
        if (o.length !== 1 || o[0].type !== 'database') out.push({ id: 'replica-primary', values: { block: name } })
        break
      case 'queue':
        if (o.length > 1) out.push({ id: 'queue-one-next', values: { block: name } })
        break
      case 'dns':
      case 'database':
      case 'storage':
        if (o.length) out.push({ id: 'no-links-out', values: { block: name } })
        break
      case 'server':
        break
    }
  }
  // a request must never come back round to where it started (the simulator would call for ever)
  const seen = new Set<string>()
  const onPath = new Set<string>()
  const loop = (id: string): boolean => {
    if (onPath.has(id)) return true
    if (seen.has(id)) return false
    seen.add(id)
    onPath.add(id)
    const b = ids.get(id)!
    // a replica's link to its primary carries copies, not requests
    const next = b.type === 'replica' ? [] : d.links.filter((l) => l.from === id).map((l) => l.to)
    const found = next.some(loop)
    onPath.delete(id)
    return found
  }
  for (const b of d.blocks) if (loop(b.id)) {
    out.push({ id: 'loop', values: { block: b.name } })
    break
  }
  for (const f of d.failures) {
    if (!ids.has(f.block) || (f.kind === 'partition' && !ids.has(f.other))) out.push({ id: 'failure-block', values: { block: f.block } })
    else if (f.kind === 'flush' && !['cache', 'cdn'].includes(ids.get(f.block)!.type)) out.push({ id: 'flush-cache', values: { block: ids.get(f.block)!.name } })
    if (!(f.atS >= 0 && f.atS < d.traffic.seconds)) out.push({ id: 'failure-time', values: { seconds: d.traffic.seconds } })
  }
  if (!(d.traffic.seconds >= 1 && d.traffic.seconds <= 3600)) out.push({ id: 'run-length', values: {} })
  if (!(PATTERNS as readonly string[]).includes(d.traffic.pattern)) out.push({ id: 'bad-pattern', values: {} })
  // the run happens in the learner's browser: keep it to a few seconds of work
  const requests = users.reduce((n, u) => n + num(cat, u, 'perSecond') * d.traffic.seconds, 0)
  if (requests > MAX_REQUESTS) out.push({ id: 'too-much', values: { max: MAX_REQUESTS } })
  return out
}

const US = 1000
const S = 1_000_000

/** The rate over the run for a pattern (the users' setting is the peak; ENGINES.md §6, the "curve" load). */
export function trafficLoad(pattern: Pattern, perSecond: number, seconds: number): Load {
  const T = seconds * S
  switch (pattern) {
    case 'steady':
      return { type: 'poisson', perSecond }
    case 'daily':
      // a day squeezed into the run: quiet at night (a fifth of the peak), up through the day, the peak in the evening, down again
      return {
        type: 'curve',
        points: [
          [0, perSecond * 0.2],
          [Math.round(T * 0.3), perSecond * 0.5],
          [Math.round(T * 0.6), perSecond * 0.8],
          [Math.round(T * 0.8), perSecond],
          [T, perSecond * 0.3],
        ],
      }
    case 'spike':
      // steady at a quarter of the peak, then four times as much for a tenth of the run
      return {
        type: 'curve',
        points: [
          [0, perSecond * 0.25],
          [Math.round(T * 0.4), perSecond * 0.25],
          [Math.round(T * 0.42), perSecond],
          [Math.round(T * 0.5), perSecond],
          [Math.round(T * 0.52), perSecond * 0.25],
          [T, perSecond * 0.25],
        ],
      }
    default:
      throw new Error(`unknown traffic pattern ${String(pattern)}`)
  }
}

/** The design as the simulator's design, and its failures in microseconds. */
export function toSim(cat: Catalog, d: StudioDesign): { design: Design; failures: Failure[]; until: number } {
  const ids = new Map(d.blocks.map((b) => [b.id, b]))
  const outs = (id: string) => d.links.filter((l) => l.from === id).map((l) => ids.get(l.to)!)
  const ms = (x: number) => Math.max(1, Math.round(x * US))
  const exp = (x: number) => ({ exp: ms(x) })
  const parts: PartSpec[] = []
  for (const b of d.blocks) {
    const n = (k: string) => num(cat, b, k)
    const o = outs(b.id)
    switch (b.type) {
      case 'users': {
        const target = o.find((x) => x.type !== 'dns')!
        const dns = o.find((x) => x.type === 'dns')
        const timeout = n('timeoutMs')
        const retries = n('retries')
        const skew = n('skew')
        parts.push({
          id: b.id,
          kind: 'client',
          target: target.id,
          load: trafficLoad(d.traffic.pattern, n('perSecond'), d.traffic.seconds),
          ...(timeout > 0 ? { timeoutUs: ms(timeout) } : {}),
          ...(retries > 0 ? { retries, backoffUs: ms(n('backoffMs')) } : {}),
          ...(dns ? { dns: dns.id } : {}),
          writeRatio: n('writeShare') / 100,
          keys: { count: n('keys'), ...(skew > 0 ? { zipf: skew } : {}) },
        })
        break
      }
      case 'dns':
        parts.push({ id: b.id, kind: 'dns', lookupUs: exp(n('lookupMs')), ttlUs: n('ttlS') * S })
        break
      case 'cdn':
      case 'cache': {
        // A cache with no eviction rule or no TTL still has to stop somewhere in the simulator: it holds everything
        // (a huge capacity) for the whole run, which is what the review warns about.
        const evicts = b.type === 'cdn' || value(cat, b, 'eviction') === 'lru'
        const ttl = n('ttlS')
        parts.push({ id: b.id, kind: b.type, capacity: evicts ? n('capacity') : 1e9, ttlUs: ttl > 0 ? ttl * S : d.traffic.seconds * S + 1, lookupUs: { const: ms(n('lookupMs')) }, origin: o[0].id })
        break
      }
      case 'balancer':
        parts.push({
          id: b.id,
          kind: 'lb',
          targets: o.map((x) => x.id),
          policy: value(cat, b, 'policy') as 'round-robin' | 'least-connections' | 'hash',
          // a server is taken out after this many failed checks in a row (blocks.json, the provider's default)
          ...(flag(cat, b, 'healthChecks') ? { healthCheckUs: Math.round(n('checkEveryS') * cat.healthChecksToFail * S) } : {}),
        })
        break
      case 'server': {
        const limit = n('queueLimit')
        parts.push({ id: b.id, kind: 'server', workers: n('workers'), serviceUs: exp(n('serviceMs')), ...(limit > 0 ? { queueLimit: limit } : {}), ...(o.length ? { calls: o.map((x) => x.id) } : {}) })
        break
      }
      case 'storage':
        parts.push({ id: b.id, kind: 'server', workers: n('parallel'), serviceUs: exp(n('serviceMs')) })
        break
      case 'database': {
        const limit = n('queueLimit')
        parts.push({ id: b.id, kind: 'db', role: 'primary', workers: n('workers'), serviceUs: exp(n('serviceMs')), ...(limit > 0 ? { queueLimit: limit } : {}) })
        break
      }
      case 'replica':
        parts.push({ id: b.id, kind: 'db', role: 'replica', primary: o[0].id, workers: n('workers'), serviceUs: exp(n('serviceMs')), replicationLagUs: exp(n('lagMs')) })
        break
      case 'queue':
        parts.push({ id: b.id, kind: 'queue', enqueueUs: exp(n('enqueueMs')), consumers: n('consumers'), serviceUs: exp(n('serviceMs')), ...(o[0] ? { then: o[0].id } : {}) })
        break
    }
  }
  const links: LinkSpec[] = d.links
    .filter((l) => ids.get(l.from)!.type !== 'replica')
    .map((l) => {
      const fromUsers = ids.get(l.from)!.type === 'users'
      const def = fromUsers ? cat.links.internetMs.default : cat.links.insideMs.default
      return { a: l.from, b: l.to, latencyUs: { const: ms(l.ms ?? def) } }
    })
  const failures: Failure[] = []
  for (const f of d.failures) {
    const at = Math.round(f.atS * S)
    if (f.kind === 'kill') failures.push({ at, kind: 'kill', part: f.block })
    else if (f.kind === 'slow') failures.push({ at, kind: 'slow', part: f.block, factor: f.factor })
    else if (f.kind === 'partition') failures.push({ at, kind: 'partition', a: f.block, b: f.other })
    else failures.push({ at, kind: 'flush', part: f.block })
    if (f.kind !== 'flush' && f.untilS !== undefined) failures.push(f.kind === 'partition' ? { at: Math.round(f.untilS * S), kind: 'restore', a: f.block, b: f.other } : { at: Math.round(f.untilS * S), kind: 'restore', part: f.block })
  }
  return { design: { parts, links }, failures, until: d.traffic.seconds * S }
}
