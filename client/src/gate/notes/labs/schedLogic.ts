/*
  Scheduler Lab logic (Operating Systems, Chapter 2 Live Lab). No React.

  A port of content/gate-notes/_checks/os/schedlib.py `run`, tested against
  its vectors (lab_vectors_ch2.json) by tests/os-scheduler-lab.test.js. The
  GATE conventions are the reference's:

  - Ties go by the ready queue's order, which is arrival time, then the order
    the processes are listed (an arrival and an I/O completion at the same
    instant: the arrival first).
  - Round robin: a process whose quantum expires at t queues AFTER anything
    that arrives (or finishes I/O) at t.
  - SRTF / LRTF / preemptive priority preempt only when strictly better.
  - Waiting = time in the ready queue + any switch made to dispatch it, so
    waiting = turnaround − CPU − I/O.
  - The switch cost is charged whenever the CPU starts a process other than
    the one it ran last (the very first dispatch only with csFirst).
  - Every process has its own I/O device: I/O runs in parallel.

  Times are exact: inputs have at most one decimal place and are kept as
  integer tenths ("ticks") throughout; ratios are compared by
  cross-multiplication. Averages and rates come out as reduced fractions.
*/

export type Algo = 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'prio' | 'prio-p' | 'ljf' | 'lrtf' | 'hrrn'

export const ALGOS: { id: Algo; name: string; short: string; preemptive: boolean }[] = [
  { id: 'fcfs', name: 'First-come, first-served', short: 'FCFS', preemptive: false },
  { id: 'sjf', name: 'Shortest job first', short: 'SJF', preemptive: false },
  { id: 'srtf', name: 'Shortest remaining time first', short: 'SRTF', preemptive: true },
  { id: 'rr', name: 'Round robin', short: 'RR', preemptive: true },
  { id: 'prio', name: 'Priority (non-preemptive)', short: 'Priority', preemptive: false },
  { id: 'prio-p', name: 'Priority (preemptive)', short: 'Priority (P)', preemptive: true },
  { id: 'ljf', name: 'Longest job first', short: 'LJF', preemptive: false },
  { id: 'lrtf', name: 'Longest remaining time first', short: 'LRTF', preemptive: true },
  { id: 'hrrn', name: 'Highest response ratio next', short: 'HRRN', preemptive: false },
]

export const algoInfo = (a: Algo) => ALGOS.find((x) => x.id === a)!

/** One time unit = TICK ticks. */
export const TICK = 10
export const MAX_PROCS = 10
export const MAX_TIME = 200

export interface ProcIn {
  name: string
  arrival: number
  /** CPU, I/O, CPU, … (odd length). */
  bursts: number[]
  priority: number
}

export interface Options {
  quantum?: number | null
  cs?: number
  csFirst?: boolean
  /** Priority: a bigger number is a higher priority (default: smaller is higher). */
  highIsBig?: boolean
}

export interface Rat {
  n: number
  d: number
}

/** A Gantt piece in ticks; label is a process name, 'idle' or 'cs'. */
export interface Segment {
  start: number
  end: number
  label: string
}

export interface StepIo {
  name: string
  until: number
}

export interface Step {
  kind: 'start' | 'dispatch' | 'switch' | 'idle' | 'continue' | 'end'
  /** The clock (ticks) when this step happens. */
  t: number
  /** Raw segments visible after this step (the last one is the one just decided). */
  seg: number
  /** The process on (or being switched onto) the CPU, or null. */
  running: string | null
  ready: string[]
  io: StepIo[]
  /** Ticks left in each process's current CPU burst. */
  left: Record<string, number>
  started: string[]
  done: string[]
  text: string
}

export interface ProcResult {
  name: string
  arrival: number
  cpu: number
  io: number
  priority: number
  completion: number
  firstRun: number
  waiting: number
  turnaround: number
  response: number
}

export interface SchedResult {
  algo: Algo
  segments: Segment[]
  gantt: Segment[]
  /** (time, process dispatched or null for idle, ready queue left behind), as schedlib logs it. */
  log: { t: number; name: string | null; ready: string[] }[]
  procs: ProcResult[]
  avgWaiting: Rat
  avgTurnaround: Rat
  avgResponse: Rat
  makespan: number
  /** Useful CPU time / (makespan − first arrival). */
  utilisation: Rat
  /** The same, counting switch time as busy. */
  utilisationWithCs: Rat
  /** Processes completed per time unit over the same span. */
  throughput: Rat
  switches: number
  steps: Step[]
}

/* ── Numbers ──────────────────────────────────────────────────────────── */

const gcd = (a: number, b: number): number => {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}

export function rat(n: number, d = 1): Rat {
  if (d < 0) [n, d] = [-n, -d]
  const g = gcd(n, d)
  return { n: n / g, d: d / g }
}

/** Python's str(Fraction): "11/2", "5", "-3/4". */
export const ratStr = (r: Rat) => (r.d === 1 ? String(r.n) : `${r.n}/${r.d}`)

export const ratNum = (r: Rat) => r.n / r.d

/** A number for people: exact when short (5.5, 10.25), else 2 decimal places. */
export function ratText(r: Rat, digits = 2) {
  const v = r.n / r.d
  const exact = Number(v.toFixed(4))
  if (Math.abs(exact - v) < 1e-12 && String(exact).split('.')[1]?.length <= digits) return String(exact)
  if (r.d === 1) return String(r.n)
  return v.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '')
}

/** Ticks → the time as people write it (2, 2.5). */
export const fmtT = (ticks: number) => (ticks % TICK === 0 ? String(ticks / TICK) : (ticks / TICK).toFixed(1))

/** Ticks → schedlib's exact fraction string. */
export const tickStr = (ticks: number) => ratStr(rat(ticks, TICK))

/** A time unit value (at most one decimal place) → ticks, or null when it has more decimals. */
export function toTicks(x: number): number | null {
  if (!Number.isFinite(x)) return null
  const t = Math.round(x * TICK)
  return Math.abs(t - x * TICK) < 1e-6 ? t : null
}

/* ── Input checks ─────────────────────────────────────────────────────── */

/** Parse "5" or "3, 4, 2" (CPU, I/O, CPU…). */
export function parseBursts(text: string): { bursts: number[] } | { error: string } {
  const parts = text
    .split(/[\s,;/]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (!parts.length) return { error: 'needs a CPU burst' }
  const bursts: number[] = []
  for (const p of parts) {
    const v = Number(p)
    if (!/^\d+(\.\d)?$/.test(p) || !(v > 0)) return { error: `"${p}" is not a positive time with at most one decimal place` }
    bursts.push(v)
  }
  if (bursts.length % 2 === 0) return { error: 'must alternate CPU, I/O, CPU and end with a CPU burst (an odd count)' }
  return { bursts }
}

/** Every problem with a table and options, in words; empty when it can run. */
export function checkInput(procs: ProcIn[], algo: Algo, opt: Options = {}): string[] {
  const errs: string[] = []
  if (!procs.length) errs.push('Add at least one process.')
  if (procs.length > MAX_PROCS) errs.push(`At most ${MAX_PROCS} processes, so the chart stays readable.`)
  const seen = new Set<string>()
  for (const [i, p] of procs.entries()) {
    const at = p.name || `Row ${i + 1}`
    if (!/^[A-Za-z][A-Za-z0-9_]{0,5}$/.test(p.name)) errs.push(`${at}: a name is a letter then up to 5 letters or digits.`)
    else if (seen.has(p.name)) errs.push(`${p.name} is used twice.`)
    seen.add(p.name)
    if (toTicks(p.arrival) === null || p.arrival < 0) errs.push(`${at}: the arrival time must be 0 or more, with at most one decimal place.`)
    if (!p.bursts.length || p.bursts.length % 2 === 0) errs.push(`${at}: the bursts must alternate CPU, I/O, CPU and end with CPU.`)
    if (p.bursts.some((b) => toTicks(b) === null || !(b > 0))) errs.push(`${at}: every burst must be positive, with at most one decimal place.`)
    if (!Number.isInteger(p.priority) || Math.abs(p.priority) > 99) errs.push(`${at}: the priority must be a whole number from −99 to 99.`)
  }
  const total = procs.reduce((s, p) => s + p.bursts.reduce((a, b) => a + b, 0), 0)
  const lastArrival = Math.max(0, ...procs.map((p) => p.arrival))
  if (total > MAX_TIME || lastArrival > MAX_TIME) errs.push(`Keep the schedule within ${MAX_TIME} time units (all bursts add up to ${Number(total.toFixed(1))}).`)
  if (algo === 'rr') {
    const q = opt.quantum ?? null
    if (q === null || toTicks(q) === null || !(q > 0)) errs.push('The quantum must be positive, with at most one decimal place.')
  }
  const cs = opt.cs ?? 0
  if (toTicks(cs) === null || cs < 0 || cs > 10) errs.push('The switch cost must be between 0 and 10, with at most one decimal place.')
  return errs
}

/* ── The scheduler ────────────────────────────────────────────────────── */

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/**
 * Simulate one table under one algorithm. Assumes checkInput() passed.
 * Throws if the schedule runs past maxTime units (a guard; the inputs' limits keep it far away).
 */
export function schedule(input: ProcIn[], algo: Algo, opt: Options = {}, maxTime = 4 * MAX_TIME): SchedResult {
  const base = algo === 'srtf' ? 'sjf' : algo === 'lrtf' ? 'ljf' : algo === 'prio-p' ? 'prio' : algo
  const preemptive = algo === 'srtf' || algo === 'lrtf' || algo === 'prio-p'
  const cs = toTicks(opt.cs ?? 0) ?? 0
  const quantum = algo === 'rr' ? toTicks(opt.quantum ?? 0)! : null
  const csFirst = !!opt.csFirst
  const highIsBig = !!opt.highIsBig
  const short = algo === 'prio' ? 'Priority scheduling' : algo === 'prio-p' ? 'Preemptive priority' : algoInfo(algo).short

  const procs = input.map((p, order) => ({ name: p.name, arrival: toTicks(p.arrival)!, bursts: p.bursts.map((b) => toTicks(b)!), priority: p.priority, order }))
  const by = new Map(procs.map((p) => [p.name, p]))
  const st = new Map(procs.map((p) => [p.name, { burst: 0, left: p.bursts[0], readyAt: p.arrival }]))
  let t = 0
  const ready: string[] = []
  const pending = [...procs].sort((a, b) => a.arrival - b.arrival || a.order - b.order)
  let ioQueue: { at: number; order: number; name: string }[] = []
  const segments: Segment[] = []
  const completion = new Map<string, number>()
  const firstRun = new Map<string, number>()
  const waiting = new Map(procs.map((p) => [p.name, 0]))
  let last: string | null = null
  let running: string | null = null
  let sliceLeft: number | null = null
  const done = new Set<string>()
  const log: SchedResult['log'] = []
  const steps: Step[] = []
  let notes: string[] = []
  const limit = maxTime * TICK

  const prioKey = (n: string) => (highIsBig ? -by.get(n)!.priority : by.get(n)!.priority)
  const leftOf = (n: string) => st.get(n)!.left

  const snapshot = (kind: Step['kind'], run: string | null, text: string): Step => ({
    kind,
    t,
    seg: segments.length,
    running: run,
    ready: [...ready],
    io: ioQueue.map((x) => ({ name: x.name, until: x.at })).sort((a, b) => a.until - b.until),
    left: Object.fromEntries(procs.map((p) => [p.name, st.get(p.name)!.left])),
    started: procs.filter((p) => firstRun.has(p.name)).map((p) => p.name),
    done: procs.filter((p) => done.has(p.name)).map((p) => p.name),
    text,
  })
  const emit = (kind: Step['kind'], run: string | null, decision: string) => {
    steps.push(snapshot(kind, run, [...notes, decision].filter(Boolean).join(' ')))
    notes = []
  }

  const admit = (now: number) => {
    const events: { when: number; kind: number; order: number; name: string }[] = []
    while (pending.length && pending[0].arrival <= now) {
      const p = pending.shift()!
      events.push({ when: p.arrival, kind: 0, order: p.order, name: p.name })
    }
    const keep: typeof ioQueue = []
    for (const x of ioQueue) {
      if (x.at <= now) events.push({ when: x.at, kind: 1, order: x.order, name: x.name })
      else keep.push(x)
    }
    ioQueue = keep
    events.sort((a, b) => a.when - b.when || a.kind - b.kind || a.order - b.order)
    for (const e of events) {
      st.get(e.name)!.readyAt = e.when
      ready.push(e.name)
    }
    const arr = events.filter((e) => e.kind === 0)
    const back = events.filter((e) => e.kind === 1)
    const at = (e: { when: number; name: string }) => `${e.name}${e.when === now ? '' : ` (at ${fmtT(e.when)})`}`
    if (arr.length)
      notes.push(
        `${list(arr.map(at))} ${arr.length > 1 ? 'arrive' : 'arrives'}${arr.every((e) => e.when === now) ? ` at t = ${fmtT(now)}` : ''} and ${arr.length > 1 ? 'join' : 'joins'} the back of the ready queue.`,
      )
    if (back.length)
      notes.push(`${list(back.map(at))} ${back.length > 1 ? 'finish' : 'finishes'} I/O${back.every((e) => e.when === now) ? ` at t = ${fmtT(now)}` : ''} and ${back.length > 1 ? 'rejoin' : 'rejoins'} the ready queue.`)
  }

  /** The process the policy picks now (ties: the earlier place in the queue). */
  const pick = (): string | null => {
    if (!ready.length) return null
    if (base === 'fcfs' || base === 'rr') return ready[0]
    let best = ready[0]
    for (const n of ready.slice(1)) {
      if (base === 'sjf' && leftOf(n) < leftOf(best)) best = n
      else if (base === 'ljf' && leftOf(n) > leftOf(best)) best = n
      else if (base === 'prio' && prioKey(n) < prioKey(best)) best = n
      else if (base === 'hrrn') {
        const [wn, wb] = [t - st.get(n)!.readyAt, t - st.get(best)!.readyAt]
        // (wn + sn) / sn > (wb + sb) / sb
        if ((wn + leftOf(n)) * leftOf(best) > (wb + leftOf(best)) * leftOf(n)) best = n
      }
    }
    return best
  }

  const why = (n: string, queue: string[]): string => {
    const all = [n, ...queue]
    const alone = all.length === 1
    const tie = (val: (x: string) => number) => all.filter((x) => x !== n && val(x) === val(n))
    const tieNote = (ties: string[]) => (ties.length ? ` (a tie with ${list(ties)}, broken by place in the queue: arrival, then listed order)` : '')
    const lp = (x: string) => fmtT(leftOf(x))
    const dir = highIsBig ? 'a bigger number is higher' : 'a smaller number is higher'
    if (alone) {
      return base === 'rr' ? `${n} is the only process ready, so it runs for up to q = ${fmtT(quantum!)}.` : `${n} is the only process ready, so it runs.`
    }
    switch (base) {
      case 'fcfs':
        return `${short} runs the head of the ready queue: ${n}.`
      case 'rr':
        return `${short} runs the head of the queue, ${n}, for up to q = ${fmtT(quantum!)}.`
      case 'sjf':
        return `${short} picks the shortest ${preemptive ? 'remaining time' : 'next CPU burst'}: ${n} (${lp(n)}).${tieNote(tie(leftOf))}`
      case 'ljf':
        return `${short} picks the longest ${preemptive ? 'remaining time' : 'next CPU burst'}: ${n} (${lp(n)}).${tieNote(tie(leftOf))}`
      case 'prio':
        return `${short} picks the highest priority: ${n} (priority ${by.get(n)!.priority}; ${dir}).${tieNote(tie(prioKey))}`
      case 'hrrn': {
        const r = (x: string) => {
          const w = t - st.get(x)!.readyAt
          return `${x} (${fmtT(w)} + ${lp(x)}) / ${lp(x)} = ${((w + leftOf(x)) / leftOf(x)).toFixed(2)}`
        }
        const ties = all.filter((x) => x !== n && (t - st.get(x)!.readyAt + leftOf(x)) * leftOf(n) === (t - st.get(n)!.readyAt + leftOf(n)) * leftOf(x))
        return `Response ratios (waiting + burst) / burst: ${all.map(r).join('; ')}. HRRN runs the highest, ${n}.${tieNote(ties)}`
      }
    }
    return ''
  }

  emit('start', null, `t = ${fmtT(0)}. ${procs.length} process${procs.length > 1 ? 'es' : ''}, ${algoInfo(algo).name}${quantum !== null ? `, quantum ${fmtT(quantum)}` : ''}${cs ? `, switch cost ${fmtT(cs)}` : ''}. Press Step to begin.`)

  while (done.size < procs.length) {
    if (t > limit) throw new Error(`The schedule runs past ${maxTime} time units.`)
    admit(t)
    if (running === null) {
      const n = pick()
      if (n === null) {
        const nxt = nextEvent()!
        log.push({ t, name: null, ready: [] })
        segments.push({ start: t, end: nxt, label: 'idle' })
        emit('idle', null, `Nothing is ready, so the CPU is idle from t = ${fmtT(t)} until t = ${fmtT(nxt)}.`)
        t = nxt
        continue
      }
      ready.splice(ready.indexOf(n), 1)
      log.push({ t, name: n, ready: [...ready] })
      const s = st.get(n)!
      waiting.set(n, waiting.get(n)! + t - s.readyAt)
      const decision = why(n, ready)
      if (cs && last !== n && (last !== null || csFirst)) {
        segments.push({ start: t, end: t + cs, label: 'cs' })
        emit('switch', n, `${decision} First a context switch${last ? ` from ${last}` : ''} to ${n}: ${fmtT(cs)} unit${cs === TICK ? '' : 's'} with no useful work (counted as ${n}'s waiting).`)
        waiting.set(n, waiting.get(n)! + cs)
        t += cs
        admit(t)
        running = n
        if (!firstRun.has(n)) firstRun.set(n, t)
        sliceLeft = quantum
        notes.push(`The switch is done: ${n} starts at t = ${fmtT(t)}.`)
        runSegment('dispatch', '')
        continue
      }
      running = n
      if (!firstRun.has(n)) firstRun.set(n, t)
      sliceLeft = quantum
      runSegment('dispatch', decision)
      continue
    }
    runSegment('continue', '')
  }

  function nextEvent(): number | null {
    const c: number[] = []
    if (pending.length) c.push(pending[0].arrival)
    for (const x of ioQueue) c.push(x.at)
    return c.length ? Math.min(...c) : null
  }

  /** Run `running` until its burst ends, its slice ends, or (preemptive) the next arrival; then settle what happened. */
  function runSegment(kind: Step['kind'], decision: string) {
    const n = running!
    const s = st.get(n)!
    let horizon = t + s.left
    if (sliceLeft !== null) horizon = Math.min(horizon, t + sliceLeft)
    const nxt = nextEvent()
    if (preemptive && nxt !== null && nxt < horizon) horizon = nxt
    segments.push({ start: t, end: horizon, label: n })
    const ends =
      horizon === t + s.left
        ? s.burst + 1 >= by.get(n)!.bursts.length
          ? 'and finishes'
          : 'and finishes this CPU burst'
        : sliceLeft !== null && horizon === t + sliceLeft
          ? 'until its quantum runs out'
          : 'when another process becomes ready and the scheduler looks again'
    emit(kind, n, `${decision} ${n} runs from t = ${fmtT(t)} to t = ${fmtT(horizon)} ${ends}.`.trim())
    const ran = horizon - t
    s.left -= ran
    if (sliceLeft !== null) sliceLeft -= ran
    t = horizon
    last = n
    if (s.left === 0) {
      const p = by.get(n)!
      s.burst += 1
      if (s.burst >= p.bursts.length) {
        completion.set(n, t)
        done.add(n)
        notes.push(`${n} completes at t = ${fmtT(t)}: turnaround ${fmtT(t)} − ${fmtT(p.arrival)} = ${fmtT(t - p.arrival)}.`)
      } else {
        const io = p.bursts[s.burst]
        s.burst += 1
        ioQueue.push({ at: t + io, order: p.order, name: n })
        s.left = p.bursts[s.burst]
        notes.push(`${n} starts I/O for ${fmtT(io)} (back at t = ${fmtT(t + io)}); I/O runs in parallel with the CPU.`)
      }
      running = null
      return
    }
    if (sliceLeft !== null && sliceLeft === 0) {
      const before = ready.length
      admit(t)
      const same = ready.slice(before).filter((x) => st.get(x)!.readyAt === t)
      s.readyAt = t
      ready.push(n)
      notes.push(`${n}'s quantum runs out at t = ${fmtT(t)} with ${fmtT(s.left)} left: it goes to the back of the queue${same.length ? `, behind ${list(same)}, which joined at the same instant` : ''}.`)
      running = null
      return
    }
    if (preemptive) {
      admit(t)
      const c = pick()
      if (c !== null) {
        const better = base === 'sjf' ? leftOf(c) < s.left : base === 'ljf' ? leftOf(c) > s.left : base === 'prio' ? prioKey(c) < prioKey(n) : false
        const what = base === 'prio' ? (x: string) => `priority ${by.get(x)!.priority}` : (x: string) => `${fmtT(leftOf(x))} left`
        const cmp = base === 'sjf' ? 'shorter than' : base === 'ljf' ? 'longer than' : 'higher than'
        if (better) {
          s.readyAt = t
          ready.push(n)
          notes.push(`${c} (${what(c)}) is strictly ${cmp} ${n} (${what(n)}): ${short} preempts ${n}, which goes back to the ready queue.`)
          running = null
        } else {
          notes.push(`The best waiting process, ${c} (${what(c)}), is not strictly ${cmp} ${n} (${what(n)}), so ${n} keeps the CPU.`)
        }
      }
    }
  }

  // Final numbers.
  const res: ProcResult[] = procs.map((p) => {
    const cpu = p.bursts.filter((_, k) => k % 2 === 0).reduce((a, b) => a + b, 0)
    const io = p.bursts.filter((_, k) => k % 2 === 1).reduce((a, b) => a + b, 0)
    const c = completion.get(p.name)!
    return {
      name: p.name,
      arrival: p.arrival,
      cpu,
      io,
      priority: p.priority,
      completion: c,
      firstRun: firstRun.get(p.name)!,
      waiting: waiting.get(p.name)!,
      turnaround: c - p.arrival,
      response: firstRun.get(p.name)! - p.arrival,
    }
  })
  const n = procs.length
  const avg = (k: 'waiting' | 'turnaround' | 'response') => rat(res.reduce((a, r) => a + r[k], 0), n * TICK)
  const makespan = Math.max(...segments.map((s) => s.end))
  const start = Math.min(...procs.map((p) => p.arrival))
  const span = makespan - start
  const busy = (withCs: boolean) => segments.reduce((a, s) => a + (s.label === 'idle' || (!withCs && s.label === 'cs') ? 0 : s.end - s.start), 0)
  const gantt: Segment[] = []
  for (const s of segments) {
    const prev = gantt[gantt.length - 1]
    if (prev && prev.label === s.label && prev.end === s.start) prev.end = s.end
    else if (s.end > s.start) gantt.push({ ...s })
  }
  const out: SchedResult = {
    algo,
    segments,
    gantt,
    log,
    procs: res,
    avgWaiting: avg('waiting'),
    avgTurnaround: avg('turnaround'),
    avgResponse: avg('response'),
    makespan,
    utilisation: rat(busy(false), span),
    utilisationWithCs: rat(busy(true), span),
    throughput: rat(n * TICK, span),
    switches: segments.filter((s) => s.label === 'cs').length,
    steps,
  }
  emit(
    'end',
    null,
    `All done at t = ${fmtT(makespan)}. Average waiting ${ratText(out.avgWaiting)}, turnaround ${ratText(out.avgTurnaround)}, response ${ratText(out.avgResponse)}; CPU utilisation ${ratText(rat(100 * out.utilisation.n, out.utilisation.d), 1)} %.`,
  )
  return out
}

/** Run every algorithm on one table (the compare tab). The quantum and switch cost apply where they mean something. */
export function compareAll(procs: ProcIn[], opt: Options) {
  return ALGOS.map((a) => ({ algo: a.id, result: schedule(procs, a.id, opt) }))
}

/** Running example of Lesson 1 and a few tables worth stepping through. */
export const PRESETS: { id: string; label: string; procs: ProcIn[]; algo?: Algo; quantum?: number; cs?: number }[] = [
  {
    id: 'running',
    label: 'Running example',
    procs: [
      { name: 'P1', arrival: 0, bursts: [5], priority: 3 },
      { name: 'P2', arrival: 1, bursts: [3], priority: 1 },
      { name: 'P3', arrival: 2, bursts: [8], priority: 4 },
      { name: 'P4', arrival: 4, bursts: [2], priority: 2 },
    ],
  },
  {
    id: 'convoy',
    label: 'Convoy effect',
    procs: [
      { name: 'P1', arrival: 0, bursts: [24], priority: 0 },
      { name: 'P2', arrival: 0, bursts: [3], priority: 0 },
      { name: 'P3', arrival: 0, bursts: [3], priority: 0 },
    ],
    algo: 'fcfs',
  },
  {
    id: 'srtf',
    label: 'Preemption',
    procs: [
      { name: 'A', arrival: 0, bursts: [7], priority: 0 },
      { name: 'B', arrival: 2, bursts: [4], priority: 0 },
      { name: 'C', arrival: 4, bursts: [1], priority: 0 },
      { name: 'D', arrival: 5, bursts: [4], priority: 0 },
    ],
    algo: 'srtf',
  },
  {
    id: 'rr-tie',
    label: 'RR: arrival at expiry',
    procs: [
      { name: 'A', arrival: 0, bursts: [3], priority: 0 },
      { name: 'B', arrival: 2, bursts: [2], priority: 0 },
    ],
    algo: 'rr',
    quantum: 2,
  },
  {
    id: 'io',
    label: 'With I/O',
    procs: [
      { name: 'A', arrival: 0, bursts: [2, 3, 2], priority: 0 },
      { name: 'B', arrival: 0, bursts: [4], priority: 0 },
      { name: 'C', arrival: 3, bursts: [1, 4, 1], priority: 0 },
    ],
  },
]
