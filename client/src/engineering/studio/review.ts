/*
  The design review (P43 step 6; FEATURES.md B18). Each rule has an id, what
  it checks, why (the lesson that explains it and a cited source from
  content/engineering/studio/blocks.json) and how to fix it; the words are
  messages eng.ui.design.rule.<id>.{title,why,fix}. A rule reads the design,
  and the one about headroom also reads the run (it needs measured
  utilisation). Every rule is tested with a design that breaks it and one
  that doesn't (tests/engineering-studio-review.test.js).
*/
import { flag, num, value, type Block, type Catalog, type StudioDesign } from './design.ts'
import type { StudioRun } from './run.ts'

export interface Rule {
  id: string
  /** the lesson that explains it (CURRICULUM.md) */
  lesson: string
  /** a source id in blocks.json */
  source: string
  severity: 'risk' | 'warning'
}

export interface Finding {
  rule: string
  /** the blocks it is about (ids) */
  blocks: string[]
  /** values for the rule's messages */
  values: Record<string, string | number>
}

export const RULES: Rule[] = [
  { id: 'single-point', lesson: '07-03', source: 'aws-wa-rel', severity: 'risk' },
  { id: 'no-timeout', lesson: '07-07', source: 'aws-retry', severity: 'risk' },
  { id: 'retry-no-backoff', lesson: '07-07', source: 'aws-retry', severity: 'risk' },
  { id: 'cache-no-eviction', lesson: '07-02', source: 'redis-eviction', severity: 'warning' },
  { id: 'hot-key', lesson: '07-06', source: 'ddb-hot', severity: 'warning' },
  { id: 'db-writes', lesson: '07-05', source: 'sre-overload', severity: 'risk' },
  { id: 'payment-idempotency', lesson: '03-05', source: 'stripe-idem', severity: 'risk' },
  { id: 'deep-chain', lesson: '07-07', source: 'sre-cascade', severity: 'warning' },
  { id: 'slow-no-queue', lesson: '07-04', source: 'aws-backlog', severity: 'warning' },
  { id: 'no-rate-limit', lesson: '03-04', source: 'rate-limit', severity: 'warning' },
  { id: 'no-backup', lesson: '06-05', source: 'rds-backup', severity: 'risk' },
  { id: 'stale-read', lesson: '07-05', source: 'pg-standby', severity: 'warning' },
  { id: 'unbounded-queue', lesson: '07-04', source: 'aws-backlog', severity: 'warning' },
  { id: 'no-health-checks', lesson: '09-09', source: 'elb-health', severity: 'risk' },
  { id: 'no-headroom', lesson: '09-10', source: 'sre-practices', severity: 'warning' },
]

/** Work that takes this long is slow enough to belong behind a queue (07-04). */
export const SLOW_MS = 1000
/** Synchronous calls deeper than this many servers in a row (07-07). */
export const CHAIN_LIMIT = 3
/** Busier than this share of capacity at the peak leaves no room for a lost machine (09-10). */
export const HEADROOM = 0.7
/** A Zipf exponent this high puts most requests on a few keys (07-06). */
export const HOT_SKEW = 1

export function review(cat: Catalog, d: StudioDesign, run?: StudioRun | null): Finding[] {
  const ids = new Map(d.blocks.map((b) => [b.id, b]))
  const outs = (id: string) => d.links.filter((l) => l.from === id).map((l) => ids.get(l.to)!)
  const ins = (id: string) => d.links.filter((l) => l.to === id).map((l) => ids.get(l.from)!)
  const of = (t: Block['type']) => d.blocks.filter((b) => b.type === t)
  const users = of('users')
  const found: Finding[] = []
  const add = (rule: string, blocks: Block[], values: Record<string, string | number> = {}) => found.push({ rule, blocks: blocks.map((b) => b.id), values: { block: blocks[0]?.name ?? '', ...values } })

  // What a request from each user group reaches (a replica's link to its primary carries copies, not requests).
  const reach = (from: Block) => {
    const seen = new Set<string>()
    const walk = (b: Block) => {
      if (seen.has(b.id)) return
      seen.add(b.id)
      if (b.type !== 'replica') for (const n of outs(b.id)) walk(n)
    }
    walk(from)
    return [...seen].map((x) => ids.get(x)!)
  }

  // single point of failure: a server reached other than through a balancer with two or more servers,
  // a balancer you run yourself, a primary database with no standby
  for (const b of of('server')) {
    const from = ins(b.id)
    const covered = from.length > 0 && from.every((x) => x.type === 'balancer' && outs(x.id).filter((y) => y.type === 'server').length >= 2) || from.length > 0 && from.every((x) => x.type === 'queue')
    if (!covered) add('single-point', [b])
  }
  for (const b of of('balancer')) if (!flag(cat, b, 'managed')) add('single-point', [b])
  for (const b of of('database')) if (!flag(cat, b, 'standby')) add('single-point', [b])

  for (const u of users) {
    if (num(cat, u, 'timeoutMs') === 0) add('no-timeout', [u])
    const retries = num(cat, u, 'retries')
    if (retries > 0 && (num(cat, u, 'backoffMs') === 0 || retries > 3)) add('retry-no-backoff', [u], { retries })
  }

  for (const b of of('cache')) if (value(cat, b, 'eviction') === 'none' || num(cat, b, 'ttlS') === 0) add('cache-no-eviction', [b])

  // hot keys: skewed keys reaching a database with no cache or CDN in between
  for (const u of users) {
    if (num(cat, u, 'skew') < HOT_SKEW) continue
    const shielded = (b: Block, seen = new Set<string>()): boolean => {
      if (b.type === 'cache' || b.type === 'cdn') return true
      if (b.type === 'database' || b.type === 'replica') return false
      if (seen.has(b.id)) return true
      seen.add(b.id)
      return outs(b.id).every((n) => shielded(n, seen))
    }
    if (!shielded(u)) add('hot-key', [u], { skew: num(cat, u, 'skew') })
  }

  // writes beyond what one primary can take: every write ends at a primary
  for (const db of of('database')) {
    const writes = users.filter((u) => reach(u).some((b) => b.id === db.id || (b.type === 'replica' && outs(b.id)[0]?.id === db.id))).reduce((n, u) => n + (num(cat, u, 'perSecond') * num(cat, u, 'writeShare')) / 100, 0)
    const capacity = (num(cat, db, 'workers') * 1000) / num(cat, db, 'serviceMs')
    if (writes > capacity) add('db-writes', [db], { writes: Math.round(writes), capacity: Math.round(capacity) })
  }

  for (const b of of('server')) if (flag(cat, b, 'payments') && !flag(cat, b, 'idempotency')) add('payment-idempotency', [b])

  // synchronous chains: servers calling servers
  const depth = (b: Block, seen: Set<string> = new Set()): number => {
    if (b.type !== 'server' || seen.has(b.id)) return 0
    seen.add(b.id)
    const d0 = Math.max(0, ...outs(b.id).map((n) => depth(n, seen)))
    seen.delete(b.id)
    return 1 + d0
  }
  const deep = of('server').filter((b) => depth(b) > CHAIN_LIMIT)
  if (deep.length) add('deep-chain', [deep[0]], { depth: depth(deep[0]), limit: CHAIN_LIMIT })

  // slow work called while the user waits (not behind a queue)
  for (const u of users)
    for (const b of reach(u))
      if (b.type === 'server' && num(cat, b, 'serviceMs') >= SLOW_MS && !ins(b.id).every((x) => x.type === 'queue')) {
        if (!found.some((f) => f.rule === 'slow-no-queue' && f.blocks[0] === b.id)) add('slow-no-queue', [b], { ms: num(cat, b, 'serviceMs') })
      }

  // a rate limit where traffic comes in: on a balancer or server the users reach first (through DNS and CDNs)
  for (const u of users) {
    const entry: Block[] = []
    const walk = (b: Block) => {
      if (b.type === 'balancer' || b.type === 'server') return void entry.push(b)
      for (const n of outs(b.id)) if (n.type !== 'dns') walk(n)
    }
    walk(u)
    if (entry.length && !entry.some((b) => num(cat, b, 'rateLimit') > 0)) add('no-rate-limit', [entry[0]])
  }

  for (const b of of('database')) if (!flag(cat, b, 'backups')) add('no-backup', [b])

  // reads from a replica by users who also write, from a server that doesn't send their own reads to the primary
  for (const r of of('replica'))
    for (const s of ins(r.id))
      if (s.type === 'server' && !flag(cat, s, 'readYourWrites') && users.some((u) => num(cat, u, 'writeShare') > 0 && reach(u).some((b) => b.id === s.id))) add('stale-read', [s, r], { replica: r.name })

  for (const b of d.blocks) {
    const limit = b.type === 'server' || b.type === 'database' ? 'queueLimit' : b.type === 'queue' ? 'maxLength' : null
    if (limit && num(cat, b, limit) === 0) add('unbounded-queue', [b])
  }

  for (const b of of('balancer')) if (!flag(cat, b, 'healthChecks')) add('no-health-checks', [b])

  // headroom: measured at the peak of the run, before any failure is injected
  if (run) {
    const firstFail = Math.min(...d.failures.map((f) => f.atS), Infinity)
    const peak = new Map<string, number>()
    for (const f of run.frames) {
      if (f.t > firstFail) break
      for (const [id, p] of Object.entries(f.parts)) peak.set(id, Math.max(peak.get(id) ?? 0, p.utilization))
    }
    for (const b of d.blocks) {
      if (!['server', 'database', 'replica', 'queue'].includes(b.type)) continue
      const u = peak.get(b.id) ?? 0
      if (u > HEADROOM) add('no-headroom', [b], { percent: Math.round(u * 100), limit: Math.round(HEADROOM * 100) })
    }
  }
  return found
}

export const ruleOf = (id: string) => RULES.find((r) => r.id === id)!
