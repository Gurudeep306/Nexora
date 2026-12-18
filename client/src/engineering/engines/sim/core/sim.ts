/*
  sim: the scale and failure simulator (ENGINES.md §6). A deterministic
  discrete-event simulation of a system design: requests travel from clients
  over network links through load balancers, caches, servers, queues and
  databases; parts can be killed, slowed or cut off; the run reports latency
  percentiles, errors, what broke first, and a check of Little's law.

  Time is whole microseconds; every random draw comes from the seed
  (engines/core/seed.ts) through dist.ts, so the same seed and design always
  give the same report, in every browser.

  No part has built-in numbers. Every rate, duration and size comes from the
  design, which a lesson or the learner writes (RISKS.md R43: numbers shown
  to learners carry their source; the Design Studio's blocks, P43, carry the
  cited defaults).
*/
import { rng, type Rng } from '../../core/seed.ts'
import { eventQueue } from './queue.ts'
import { chance, draw, keyPicker, percentile, type Dist } from './dist.ts'

// ---------------------------------------------------------------- the design

export type Load =
  | { type: 'poisson'; perSecond: number }
  | { type: 'constant'; intervalUs: number }
  | { type: 'closed'; users: number; thinkUs: Dist }
  /**
   * Traffic that changes over the run (a daily curve, a spike): the rate in
   * requests per second at each time point, straight lines between them and
   * the last rate held after. Arrivals are a Poisson process with that rate,
   * drawn by thinning (Lewis and Shedler, 1979).
   */
  | { type: 'curve'; points: [atUs: number, perSecond: number][] }

export type PartSpec =
  | {
      id: string
      kind: 'client'
      /** where requests go first */
      target: string
      load: Load
      /** give up on an attempt after this long (none: wait for ever) */
      timeoutUs?: number
      /** attempts after the first one, each after backoffUs */
      retries?: number
      backoffUs?: number
      /** a DNS part to ask first; its answer is kept for its TTL */
      dns?: string
      /** share of requests that write (the rest read) */
      writeRatio?: number
      /** the keys requests touch: how many, and a Zipf exponent (none: uniform) */
      keys?: { count: number; zipf?: number }
    }
  | {
      id: string
      kind: 'lb'
      targets: string[]
      policy: 'round-robin' | 'least-connections' | 'hash'
      /**
       * Health checks: a target that has been down this long is taken out of
       * the choice until it is back (detection delay: the check interval times
       * the failed checks needed). None: the balancer never notices.
       */
      healthCheckUs?: number
    }
  | {
      id: string
      kind: 'server'
      workers: number
      serviceUs: Dist
      /** requests waiting beyond this are refused (none: no limit) */
      queueLimit?: number
      /** downstream calls made in order while the worker waits (a synchronous request handler) */
      calls?: string[]
    }
  | { id: string; kind: 'cache' | 'cdn'; capacity: number; ttlUs: number; lookupUs: Dist; origin: string }
  | { id: string; kind: 'dns'; lookupUs: Dist; ttlUs: number }
  | { id: string; kind: 'queue'; enqueueUs: Dist; consumers: number; serviceUs: Dist; then?: string }
  | { id: string; kind: 'db'; role: 'primary' | 'replica'; primary?: string; workers: number; serviceUs: Dist; replicationLagUs?: Dist; queueLimit?: number }

export interface LinkSpec {
  a: string
  b: string
  latencyUs: Dist
  /** probability a message is lost */
  loss?: number
}

export interface Design {
  parts: PartSpec[]
  links?: LinkSpec[]
}

export type Failure =
  | { at: number; kind: 'kill'; part: string }
  | { at: number; kind: 'slow'; part: string; factor: number }
  | { at: number; kind: 'partition'; a: string; b: string }
  | { at: number; kind: 'restore'; part?: string; a?: string; b?: string }
  /** a cache or CDN loses everything it holds (a restart, a flush); it keeps serving */
  | { at: number; kind: 'flush'; part: string }

// ---------------------------------------------------------------- what comes out

export interface Hop {
  part: string
  arrive: number
  start: number
  end: number
}

export interface Span {
  id: number
  client: string
  op: 'read' | 'write'
  key: number
  start: number
  end: number
  status: 'ok' | 'error' | 'timeout'
  attempts: number
  hops: Hop[]
}

export interface Sample {
  t: number
  part: string
  queue: number
  busy: number
  /** share of worker time busy since the last sample, 0..1 */
  utilization: number
  hits: number
  misses: number
  done: number
  errors: number
}

export interface Report {
  until: number
  requests: number
  ok: number
  errors: number
  timeouts: number
  /** successful requests per second */
  goodput: number
  latencyUs: { p50: number; p95: number; p99: number; mean: number; max: number }
  /** Little's law over the whole run: L (time-average requests in the system) against λW */
  little: { L: number; lambda: number; W: number; relativeError: number }
  /** the first part to fail a request, and why */
  firstFailure: { at: number; part: string; reason: string } | null
  /** Be the system: the run stopped here, waiting for the learner's choice */
  paused?: Ask
  parts: Record<string, { served: number; refused: number; meanWaitUs: number; waitUs: { p50: number; p95: number; p99: number }; waitedShare: number; hits: number; misses: number; staleReads: number }>
}

/**
 * Be the system (FEATURES.md 15): a played part asks instead of deciding.
 * A balancer asks where each request goes; a DNS server asks how long its
 * answer may be kept (its TTL).
 */
export type Ask =
  | { part: string; role: 'lb'; t: number; request: number; op: 'read' | 'write'; key: number; targets: { id: string; inFlight: number }[] }
  | { part: string; role: 'dns'; t: number; request: number; client: string }
export type Choice = { target: string } | { ttlUs: number }

export interface SimOptions {
  seed: number
  design: Design
  /** keep the full spans (with hops) of at most this many requests */
  spanLimit?: number
  onSpan?: (s: Span) => void
  onSample?: (s: Sample) => void
  onFailure?: (f: Failure) => void
  /** parts the learner plays (a balancer or a DNS server) */
  played?: string[]
  /**
   * The learner's choice for a played part: a choice, 'auto' (the part decides
   * as designed), or undefined, which stops the run there (Report.paused).
   */
  decide?: (ask: Ask) => Choice | 'auto' | undefined
}

// ---------------------------------------------------------------- the simulator

type Status = 'ok' | 'error' | 'timeout'

interface Req {
  id: number
  client: string
  op: 'read' | 'write'
  key: number
  start: number
  attempt: number
  hops: Hop[]
  /** set when the client stopped waiting for this attempt (its work may still go on downstream) */
  abandoned: boolean
}

const err = (msg: string): never => {
  throw new Error(msg)
}

export function simulator(opts: SimOptions) {
  const r: Rng = rng(opts.seed)
  const q = eventQueue<() => void>()
  let now = 0
  const at = (t: number, f: () => void) => q.push(Math.max(t, now), f)

  const specs = new Map(opts.design.parts.map((p) => [p.id, p]))
  if (specs.size !== opts.design.parts.length) err('two parts have the same id')
  for (const p of opts.design.parts) {
    const refs = p.kind === 'client' ? [p.target, p.dns] : p.kind === 'lb' ? p.targets : p.kind === 'server' ? (p.calls ?? []) : p.kind === 'cache' || p.kind === 'cdn' ? [p.origin] : p.kind === 'queue' ? [p.then] : p.kind === 'db' ? [p.primary] : []
    for (const ref of refs) if (ref !== undefined && !specs.has(ref)) throw new Error(`part "${p.id}" refers to "${ref}", which is not in the design`)
  }
  const linkKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)
  const links = new Map((opts.design.links ?? []).map((l) => [linkKey(l.a, l.b), l]))
  const partitioned = new Set<string>()
  const killed = new Set<string>()
  /** when each killed part went down (for health checks) */
  const downSince = new Map<string, number>()
  const slow = new Map<string, number>()

  // statistics per part
  const stats = new Map<string, { served: number; refused: number; waits: number[]; waited: number; hits: number; misses: number; staleReads: number; busyArea: number; lastChange: number; busy: number; queue: Req[]; sHits: number; sMisses: number; sDone: number; sErrors: number }>()
  for (const p of opts.design.parts) stats.set(p.id, { served: 0, refused: 0, waits: [], waited: 0, hits: 0, misses: 0, staleReads: 0, busyArea: 0, lastChange: 0, busy: 0, queue: [], sHits: 0, sMisses: 0, sDone: 0, sErrors: 0 })
  const st = (id: string) => stats.get(id)!
  const setBusy = (id: string, delta: number) => {
    const s = st(id)
    s.busyArea += s.busy * (now - s.lastChange)
    s.lastChange = now
    s.busy += delta
  }

  let firstFailure: Report['firstFailure'] = null
  const failed = (part: string, reason: string) => {
    if (!firstFailure) firstFailure = { at: now, part, reason }
  }

  // ---------------------------------------------------------------- the network

  /** send a request from one part to another; `reply` runs when the answer is back (never, if a message is lost) */
  function send(from: string, to: string, req: Req, reply: (s: Status) => void) {
    const l = links.get(linkKey(from, to))
    const cut = partitioned.has(linkKey(from, to))
    const lost = () => cut || (l?.loss ? chance(l.loss, r) : false)
    if (lost()) return
    at(now + (l ? draw(l.latencyUs, r) : 0), () =>
      handle(to, req, (s) => {
        if (lost()) return
        at(now + (l ? draw(l.latencyUs, r) : 0), () => reply(s))
      }),
    )
  }

  // ---------------------------------------------------------------- parts

  const rr = new Map<string, number>()
  const outstanding = new Map<string, number>()
  const cacheStore = new Map<string, Map<number, { until: number; used: number }>>()
  const dbVersions = new Map<string, Map<number, number>>()
  const dnsCache = new Map<string, number>()
  const played = new Set(opts.played ?? [])
  for (const id of played) if (!['lb', 'dns'].includes(specs.get(id)?.kind ?? '')) throw new Error(`"${id}" cannot be played: only a balancer (lb) or a DNS server can`)
  let paused: Ask | undefined
  /** what a played part decides, or undefined: stop the run here and wait */
  const ask = (q: Ask): Choice | 'auto' | undefined => {
    const c = opts.decide?.(q)
    if (c === undefined) paused = q
    return c
  }
  /** the TTL a played DNS server chose for one lookup */
  const ttlChosen = new WeakMap<Req, number>()

  function handle(id: string, req: Req, reply: (s: Status) => void) {
    const p = specs.get(id)!
    const s = st(id)
    if (killed.has(id)) {
      s.refused++
      s.sErrors++
      failed(id, 'down')
      return reply('error')
    }
    switch (p.kind) {
      case 'lb': {
        let target: string
        const c = played.has(id) ? ask({ part: id, role: 'lb', t: now, request: req.id, op: req.op, key: req.key, targets: p.targets.map((t) => ({ id: t, inFlight: outstanding.get(t) ?? 0 })) }) : 'auto'
        if (c === undefined) return
        if (c !== 'auto' && 'target' in c) {
          if (!p.targets.includes(c.target)) throw new Error(`"${c.target}" is not a target of "${id}"`)
          target = c.target
        } else {
          // health checks take out targets that have been down long enough to notice (all of them down: try them anyway)
          const hc = p.healthCheckUs
          const live = hc === undefined ? p.targets : p.targets.filter((t) => !(downSince.has(t) && now - downSince.get(t)! >= hc))
          const ts = live.length ? live : p.targets
          if (p.policy === 'round-robin') {
            const i = rr.get(id) ?? 0
            rr.set(id, i + 1)
            target = ts[i % ts.length]
          } else if (p.policy === 'least-connections') {
            // the fewest requests in flight; ties go to the first in the list
            target = ts.reduce((best, t) => ((outstanding.get(t) ?? 0) < (outstanding.get(best) ?? 0) ? t : best), ts[0])
          } else target = ts[req.key % ts.length]
        }
        outstanding.set(target, (outstanding.get(target) ?? 0) + 1)
        s.served++
        return send(id, target, req, (res) => {
          outstanding.set(target, outstanding.get(target)! - 1)
          reply(res)
        })
      }
      case 'cache':
      case 'cdn': {
        const store = cacheStore.get(id) ?? new Map<number, { until: number; used: number }>()
        cacheStore.set(id, store)
        const hop: Hop = { part: id, arrive: now, start: now, end: now }
        req.hops.push(hop)
        return at(now + draw(p.lookupUs, r), () => {
          hop.end = now
          const e = store.get(req.key)
          if (req.op === 'read' && e && e.until > now) {
            e.used = now
            s.hits++
            s.sHits++
            s.served++
            return reply('ok')
          }
          if (req.op === 'read') {
            s.misses++
            s.sMisses++
          } else store.delete(req.key)
          send(id, p.origin, req, (res) => {
            if (res === 'ok' && req.op === 'read') {
              // evict the least recently used entry when full
              if (!store.has(req.key) && store.size >= p.capacity) {
                let victim = -1
                let oldest = Infinity
                for (const [k, v] of store) if (v.used < oldest) {
                  oldest = v.used
                  victim = k
                }
                store.delete(victim)
              }
              store.set(req.key, { until: now + p.ttlUs, used: now })
            }
            s.served++
            reply(res)
          })
        })
      }
      case 'dns': {
        const hop: Hop = { part: id, arrive: now, start: now, end: now }
        req.hops.push(hop)
        s.served++
        return at(now + draw(p.lookupUs, r), () => {
          hop.end = now
          if (played.has(id)) {
            const c = ask({ part: id, role: 'dns', t: now, request: req.id, client: req.client })
            if (c === undefined) return
            if (c !== 'auto' && 'ttlUs' in c) {
              if (!Number.isSafeInteger(c.ttlUs) || c.ttlUs < 0) throw new Error('ttlUs: a whole number of microseconds, 0 or more')
              ttlChosen.set(req, c.ttlUs)
            }
          }
          reply('ok')
        })
      }
      case 'queue': {
        // the producer gets its answer once the message is stored; consumers work through the backlog
        const hop: Hop = { part: id, arrive: now, start: now, end: now }
        req.hops.push(hop)
        return at(now + draw(p.enqueueUs, r), () => {
          hop.end = now
          s.served++
          reply('ok')
          s.queue.push(req)
          consume(id)
        })
      }
      case 'server':
      case 'db': {
        if (p.kind === 'db' && p.role === 'replica' && req.op === 'write') return send(id, p.primary!, req, reply)
        const limit = p.queueLimit ?? Infinity
        if (s.busy >= p.workers && s.queue.length >= limit) {
          s.refused++
          s.sErrors++
          failed(id, 'queue full')
          return reply('error')
        }
        const hop: Hop = { part: id, arrive: now, start: -1, end: -1 }
        req.hops.push(hop)
        pendingReplies.set(req, { hop, reply })
        s.queue.push(req)
        return work(id)
      }
      case 'client':
        return err(`a request was sent to the client "${id}"`)
    }
  }

  const pendingReplies = new Map<Req, { hop: Hop; reply: (s: Status) => void }>()

  /** a server or database takes the next waiting request when a worker is free */
  function work(id: string) {
    const p = specs.get(id) as Extract<PartSpec, { kind: 'server' | 'db' }>
    const s = st(id)
    while (s.busy < p.workers && s.queue.length) {
      const req = s.queue.shift()!
      const { hop, reply } = pendingReplies.get(req)!
      pendingReplies.delete(req)
      hop.start = now
      const wait = now - hop.arrive
      s.waits.push(wait)
      if (wait > 0) s.waited++
      setBusy(id, 1)
      const service = Math.round(draw(p.serviceUs, r) * (slow.get(id) ?? 1))
      at(now + service, () => {
        const finish = (res: Status) => {
          hop.end = now
          setBusy(id, -1)
          s.served++
          s.sDone++
          if (res !== 'ok') s.sErrors++
          reply(res)
          work(id)
        }
        if (p.kind === 'db') {
          const versions = dbVersions.get(p.role === 'primary' ? id : p.primary!) ?? new Map<number, number>()
          if (p.role === 'primary' && req.op === 'write') {
            const v = (versions.get(req.key) ?? 0) + 1
            versions.set(req.key, v)
            dbVersions.set(id, versions)
            // each replica applies the write after its replication lag
            for (const rep of opts.design.parts)
              if (rep.kind === 'db' && rep.role === 'replica' && rep.primary === id) {
                const lag = rep.replicationLagUs ? draw(rep.replicationLagUs, r) : 0
                at(now + lag, () => {
                  const mine = replicaVersions.get(rep.id) ?? new Map<number, number>()
                  replicaVersions.set(rep.id, mine)
                  if ((mine.get(req.key) ?? 0) < v) mine.set(req.key, v)
                })
              }
          }
          if (p.role === 'replica' && req.op === 'read') {
            const seen = replicaVersions.get(id)?.get(req.key) ?? 0
            if (seen < (dbVersions.get(p.primary!)?.get(req.key) ?? 0)) s.staleReads++
          }
          return finish('ok')
        }
        // a server makes its downstream calls in order, holding the worker
        const calls = p.calls ?? []
        const next = (i: number) => {
          if (i >= calls.length) return finish('ok')
          send(id, calls[i], req, (res) => (res === 'ok' ? next(i + 1) : finish(res)))
        }
        next(0)
      })
    }
  }
  const replicaVersions = new Map<string, Map<number, number>>()

  function consume(id: string) {
    const p = specs.get(id) as Extract<PartSpec, { kind: 'queue' }>
    const s = st(id)
    while (s.busy < p.consumers && s.queue.length) {
      const req = s.queue.shift()!
      setBusy(id, 1)
      at(now + Math.round(draw(p.serviceUs, r) * (slow.get(id) ?? 1)), () => {
        const done = () => {
          setBusy(id, -1)
          s.sDone++
          consume(id)
        }
        if (p.then) send(id, p.then, { ...req, hops: [] }, () => done())
        else done()
      })
    }
  }

  // ---------------------------------------------------------------- clients

  let nextId = 1
  const latencies: number[] = []
  let requests = 0
  let ok = 0
  let errors = 0
  let timeouts = 0
  let inSystem = 0
  let areaInSystem = 0
  let lastCount = 0
  let sojournTotal = 0
  let finished = 0
  let spansKept = 0
  const countChange = (d: number) => {
    areaInSystem += inSystem * (now - lastCount)
    lastCount = now
    inSystem += d
  }

  function startRequest(c: Extract<PartSpec, { kind: 'client' }>, pickKey: () => number, onDone?: () => void) {
    const req: Req = { id: nextId++, client: c.id, op: chance(c.writeRatio ?? 0, r) ? 'write' : 'read', key: pickKey(), start: now, attempt: 0, hops: [], abandoned: false }
    requests++
    countChange(1)
    const s = st(c.id)
    const end = (status: Status) => {
      countChange(-1)
      const took = now - req.start
      finished++
      sojournTotal += took
      if (status === 'ok') {
        ok++
        latencies.push(took)
      } else if (status === 'timeout') timeouts++
      else errors++
      s.sDone++
      if (status !== 'ok') s.sErrors++
      if (opts.onSpan && spansKept < (opts.spanLimit ?? 1000)) {
        spansKept++
        opts.onSpan({ id: req.id, client: c.id, op: req.op, key: req.key, start: req.start, end: now, status, attempts: req.attempt, hops: req.hops })
      }
      onDone?.()
    }
    const attempt = () => {
      req.attempt++
      let settled = false
      // each attempt is its own message (the server may still be working on an earlier one)
      const thisTry: Req = { ...req, hops: req.hops }
      const go = () => {
        send(c.id, c.target, thisTry, (res) => {
          if (settled) return
          settled = true
          if (res === 'ok' || !c.retries || req.attempt > c.retries) return end(res)
          at(now + (c.backoffUs ?? 0), attempt)
        })
      }
      if (c.timeoutUs !== undefined)
        at(now + c.timeoutUs, () => {
          if (settled) return
          settled = true
          thisTry.abandoned = true
          if (c.retries && req.attempt <= c.retries) at(now + (c.backoffUs ?? 0), attempt)
          else end('timeout')
        })
      // ask DNS first when the cached answer is missing or old
      if (c.dns && (dnsCache.get(c.id) ?? -1) <= now) {
        const d = specs.get(c.dns) as Extract<PartSpec, { kind: 'dns' }>
        send(c.id, c.dns, thisTry, (res) => {
          if (res !== 'ok') return
          dnsCache.set(c.id, now + (ttlChosen.get(thisTry) ?? d.ttlUs))
          go()
        })
      } else go()
    }
    attempt()
  }

  function startClient(c: Extract<PartSpec, { kind: 'client' }>, until: number) {
    const pickKey = keyPicker(c.keys?.count ?? 1, c.keys?.zipf, r)
    const L = c.load
    if (L.type === 'closed') {
      for (let u = 0; u < L.users; u++) {
        const loop = () => {
          if (now >= until) return
          startRequest(c, pickKey, () => at(now + draw(L.thinkUs, r), loop))
        }
        at(now + draw(L.thinkUs, r), loop)
      }
      return
    }
    if (L.type === 'curve') {
      const pts = L.points
      if (!pts.length || pts.some(([t, v], i) => !(v >= 0) || !(t >= 0) || (i > 0 && t <= pts[i - 1][0]))) throw new Error('curve: points in time order, rates of zero or more')
      const top = Math.max(...pts.map(([, v]) => v))
      if (!(top > 0)) return
      const rate = (t: number) => {
        if (t <= pts[0][0]) return pts[0][1]
        for (let i = 1; i < pts.length; i++) {
          const [t1, v1] = pts[i]
          if (t <= t1) {
            const [t0, v0] = pts[i - 1]
            return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
          }
        }
        return pts[pts.length - 1][1]
      }
      const cand = { exp: 1e6 / top }
      const next = () => {
        if (now >= until) return
        // a candidate at the highest rate, kept with probability rate(now) / top
        if (r.float() * top < rate(now)) startRequest(c, pickKey)
        at(now + Math.max(1, draw(cand, r)), next)
      }
      at(now + Math.max(1, draw(cand, r)), next)
      return
    }
    const gap = L.type === 'poisson' ? { exp: 1e6 / L.perSecond } : { const: L.intervalUs }
    const arrive = () => {
      if (now >= until) return
      startRequest(c, pickKey)
      at(now + Math.max(1, draw(gap, r)), arrive)
    }
    at(now + Math.max(1, draw(gap, r)), arrive)
  }

  // ---------------------------------------------------------------- running

  const failures: Failure[] = []

  function inject(f: Failure) {
    failures.push(f)
  }

  function applyFailure(f: Failure) {
    if (f.kind === 'kill') {
      killed.add(f.part)
      if (!downSince.has(f.part)) downSince.set(f.part, now)
    }
    else if (f.kind === 'slow') slow.set(f.part, f.factor)
    else if (f.kind === 'partition') partitioned.add(linkKey(f.a, f.b))
    else if (f.kind === 'flush') cacheStore.get(f.part)?.clear()
    else {
      if (f.part) {
        killed.delete(f.part)
        downSince.delete(f.part)
        slow.delete(f.part)
      }
      if (f.a && f.b) partitioned.delete(linkKey(f.a, f.b))
    }
    opts.onFailure?.(f)
  }

  function run({ until, sampleEveryUs }: { until: number; sampleEveryUs?: number }): Report {
    if (!Number.isSafeInteger(until) || until <= 0) throw new Error('until: a whole number of microseconds')
    for (const f of failures) at(f.at, () => applyFailure(f))
    for (const p of opts.design.parts) if (p.kind === 'client') startClient(p, until)
    if (sampleEveryUs) {
      const tick = () => {
        for (const p of opts.design.parts) {
          const s = st(p.id)
          s.busyArea += s.busy * (now - s.lastChange)
          s.lastChange = now
          const capacity = p.kind === 'server' || p.kind === 'db' ? p.workers : p.kind === 'queue' ? p.consumers : 0
          opts.onSample?.({ t: now, part: p.id, queue: s.queue.length, busy: s.busy, utilization: capacity ? s.busyArea / (capacity * sampleEveryUs) : 0, hits: s.sHits, misses: s.sMisses, done: s.sDone, errors: s.sErrors })
          s.busyArea = 0
          s.sHits = 0
          s.sMisses = 0
          s.sDone = 0
          s.sErrors = 0
        }
        if (now + sampleEveryUs <= until) at(now + sampleEveryUs, tick)
      }
      at(sampleEveryUs, tick)
    }
    for (;;) {
      const e = q.peek()
      if (!e || e.at > until) break
      q.pop()
      now = e.at
      e.item()
      if (paused) break
    }
    now = until
    countChange(0)
    const sorted = [...latencies].sort((a, b) => a - b)
    const L = areaInSystem / until
    const lambda = requests / until
    const W = finished ? sojournTotal / finished : 0
    const parts: Report['parts'] = {}
    for (const p of opts.design.parts) {
      const s = st(p.id)
      const w = [...s.waits].sort((a, b) => a - b)
      parts[p.id] = {
        served: s.served,
        refused: s.refused,
        meanWaitUs: w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0,
        waitUs: { p50: percentile(w, 50), p95: percentile(w, 95), p99: percentile(w, 99) },
        waitedShare: w.length ? s.waited / w.length : 0,
        hits: s.hits,
        misses: s.misses,
        staleReads: s.staleReads,
      }
    }
    return {
      until,
      requests,
      ok,
      errors,
      timeouts,
      goodput: ok / (until / 1e6),
      latencyUs: { p50: percentile(sorted, 50), p95: percentile(sorted, 95), p99: percentile(sorted, 99), mean: sorted.length ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0, max: sorted.at(-1) ?? 0 },
      little: { L, lambda: lambda * 1e6, W, relativeError: L ? Math.abs(L - lambda * W) / L : 0 },
      firstFailure,
      ...(paused ? { paused } : {}),
      parts,
    }
  }

  return { inject, run, now: () => now }
}
