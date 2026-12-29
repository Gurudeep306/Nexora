/*
  The whole system: one processor in turns, a few frames, one disk, locks, files, fork and wait. Time counts in ms.
  A line of a program takes 1 ms (work(n) takes n); what the kernel does in between is so short that it counts as 0.
*/
export type Op = { do: 'work' | 'use' | 'read' | 'lock' | 'unlock' | 'print' | 'fork' | 'wait' | 'exec'; n: number; name: string }
export type Id = 'Home' | 'Music' | 'App' | 'App2'
/** Where a process is: running, ready, or asleep until something happens. */
export type At = 'cpu' | 'ready' | 'disk' | 'lock' | 'child' | 'touch' | 'zombie'
export interface Proc { id: Id; parent?: Id; image: 'H' | 'M' | 'A'; at: At; pc: number; rem: number; lock?: string }
/** A page: "A" is code, "A3" a page of data, "photo.jpg" a page of a file. `coming`: the disk still brings it. */
export interface Frame { page?: string; coming?: boolean; used: number }
export interface Req { page: string; who: Id[]; frame: number; file: boolean }
export interface Snap { t: number; run: Id | null; used: number; procs: Proc[]; ready: Id[]; frames: Frame[]; disk: Req[]; done: number; locks: { name: string; by: Id | null; line: Id[] }[]; screen: string[] }
export type Kind = 'start' | 'tap' | 'run' | 'timer' | 'fault' | 'arrived' | 'fork' | 'wait' | 'collect' | 'exec' | 'read' | 'lock' | 'unlock' | 'print' | 'exit' | 'end' | 'stuck' | 'cut'
export interface Event extends Snap {
  kind: Kind
  who?: Id
  /** The page, file, lock, or text it is about. */
  what?: string
  /** fault: the page that had to leave. unlock: who got the lock. exit: the parent that is woken. timer: who comes next. */
  other?: string
  /** read, lock: it went on at once. wait: the child had ended before. */
  hit?: boolean
  /** run: from this ms on. timer, tap, arrived: the same for `ran`, who has worked until now. */
  since?: number
  ran?: Id
  /** run: the lines it finished; how many there are. */
  lines?: number
}
export interface Setup { app: Op[]; music: Op[]; frames: number; turn: number; disk: number }
export interface Result { events: Event[]; ended?: number; first?: number; faults: number; spent: Record<At | 'born', number>; idle: number; end: 'end' | 'stuck' | 'cut' }

export const TAP = 2
export const MOST = 38
const FORK: Op = { do: 'fork', n: 0, name: '' }
const WAIT: Op = { do: 'wait', n: 0, name: '' }
const EXEC: Op = { do: 'exec', n: 0, name: '' }

const LINE = /^(work|use|read|lock|unlock|print|fork|wait)\s*\(\s*([^()]*?)\s*\)\s*;?$/
/** The reader's program, or an Error that says what is wrong with it. */
export function parse(text: string): Op[] {
  const out: Op[] = []
  const rows = text.split('\n').map((s) => s.trim()).filter(Boolean)
  if (!rows.length) throw new Error('Write at least one line, for example work(2);')
  if (rows.length > 9) throw new Error('At most 9 lines, please, so that the run stays readable.')
  rows.forEach((s, i) => {
    const m = LINE.exec(s)
    const bad = (why: string) => new Error(`Line ${i + 1}: ${why}`)
    if (!m) throw bad(`“${s}” is not known here. There are work(3); use(1); read(photo); lock(m); unlock(m); print(hi); fork(); wait();`)
    const [, word, arg] = m
    const op = word as Op['do']
    if (op === 'work' || op === 'use') {
      const [lo, hi] = op === 'work' ? [1, 9] : [1, 4]
      if (!/^\d$/.test(arg) || Number(arg) < lo || Number(arg) > hi) throw bad(`${op}() takes a number from ${lo} to ${hi}.`)
      out.push({ do: op, n: Number(arg), name: '' })
    } else if (op === 'fork' || op === 'wait') {
      if (arg) throw bad(`${op}() stands with empty brackets.`)
      if (op === 'fork' && out.some((o) => o.do === 'fork')) throw bad('one fork() is enough for this picture.')
      out.push({ do: op, n: 0, name: '' })
    } else {
      if (!/^[a-z]{1,6}$/.test(arg)) throw bad(`${op}() takes a word of at most 6 small letters.`)
      out.push({ do: op, n: 0, name: arg })
    }
  })
  const names = (...ops: Op['do'][]) => new Set(out.filter((o) => ops.includes(o.do)).map((o) => o.name)).size
  if (names('lock', 'unlock') > 2) throw new Error('At most two different locks, please.')
  if (names('read') > 2) throw new Error('At most two different files, please.')
  return out
}

export function run({ app, music, frames: room, turn, disk: trip }: Setup): Result {
  const prog = { H: [FORK, WAIT], M: music, A: app }
  let t = 0
  let used = 0
  let count = 0
  let running: Id | null = 'Music'
  const procs: Proc[] = [
    { id: 'Home', image: 'H', at: 'touch', pc: 0, rem: 0 },
    { id: 'Music', image: 'M', at: 'cpu', pc: 0, rem: 0 },
  ]
  const ready: Id[] = []
  const frames: Frame[] = Array.from({ length: room }, () => ({ used: 0 }))
  frames[0] = { page: 'H', used: ++count }
  frames[1] = { page: 'M', used: ++count }
  let queue: Req[] = []
  let done = 0
  const locks: Snap['locks'] = []
  for (const o of [...music, ...app]) if ((o.do === 'lock' || o.do === 'unlock') && !locks.some((l) => l.name === o.name)) locks.push({ name: o.name, by: null, line: [] })
  const screen: string[] = []
  const events: Event[] = []
  const spent: Result['spent'] = { born: 0, cpu: 0, ready: 0, disk: 0, lock: 0, child: 0, touch: 0, zombie: 0 }
  let [faults, idle, tapped] = [0, 0, false]
  let ended: number | undefined
  let first: number | undefined
  const get = (id: Id) => procs.find((p) => p.id === id)
  const tell = (kind: Kind, more: Partial<Event> = {}) =>
    void events.push({ kind, t, run: running, used, procs: procs.map((p) => ({ ...p })), ready: [...ready], frames: frames.map((f) => ({ ...f })), disk: queue.map((r) => ({ ...r, who: [...r.who] })), done, locks: locks.map((l) => ({ ...l, line: [...l.line] })), screen: [...screen], ...more })
  /** The next one gets the processor, if somebody is ready. */
  const next = () => {
    running = ready.shift() ?? null
    used = 0
    if (running) get(running)!.at = 'cpu'
  }
  const wake = (id: Id) => { get(id)!.at = 'ready'; get(id)!.lock = undefined; ready.push(id) }
  const sleep = (p: Proc, at: At) => { p.at = at; next() }
  const pass = (ms: number) => {
    t += ms
    if (!running) idle += ms
    if (tapped && ended === undefined) spent[get('App')?.at ?? 'born'] += ms
  }
  const touch = (f: Frame) => { f.used = ++count }
  const has = (page: string) => frames.find((f) => f.page === page && !f.coming)
  /** Asks the disk for a page; it gets an empty frame, or that of the page not used for the longest time. */
  const fetch = (p: Proc, page: string, file: boolean): string | undefined => {
    const there = queue.find((r) => r.page === page)
    if (there) { there.who.push(p.id); return undefined }
    const free = frames.findIndex((f) => !f.page)
    let at = free
    if (at < 0) frames.forEach((f, i) => { if (!f.coming && (at < 0 || f.used < frames[at].used)) at = i })
    const out = frames[at].page
    frames[at] = { page, coming: true, used: ++count }
    if (!queue.length) done = t + trip
    queue.push({ page, who: [p.id], frame: at, file })
    return out
  }
  const busy = new Set<Id>()
  /** Work that nobody else notices is told in one piece. */
  let quiet = null as { who: Id; since: number; lines: number } | null
  const flush = () => {
    if (quiet && t > quiet.since) tell('run', { who: quiet.who, since: quiet.since, lines: quiet.lines })
    quiet = null
  }
  /** Or together with the interrupt that ends it. */
  const fold = (): Partial<Event> => {
    const q = quiet
    quiet = null
    return q && t > q.since ? { ran: q.who, since: q.since } : {}
  }
  const hush = (who: Id, ms: number, line: boolean) => {
    if (quiet?.who !== who) quiet = { who, since: t - ms, lines: 0 }
    if (line) quiet.lines++
  }
  /** The last line is done, or was the call it slept in: the process ends. */
  const over = (p: Proc) => {
    flush()
    const parent = p.parent && get(p.parent)
    // Children that are left behind lose their parent; those that had ended are cleared away.
    for (const c of procs.filter((x) => x.parent === p.id)) {
      c.parent = undefined
      if (c.at === 'zombie') procs.splice(procs.indexOf(c), 1)
    }
    if (p.id === 'App') ended = t
    if (!procs.some((x) => x !== p && x.at !== 'zombie' && x.image === 'A')) frames.forEach((f, i) => { if (/^A\d?$/.test(f.page ?? '') && !f.coming) frames[i] = { used: 0 } })
    if (parent) p.at = 'zombie'
    else procs.splice(procs.indexOf(p), 1)
    const woken = parent && parent.at === 'child'
    if (woken) wake(parent.id)
    next()
    tell('exit', { who: p.id, other: woken ? parent.id : undefined })
  }
  tell('start', { who: 'Music' })
  for (;;) {
    if (events.length >= MOST) { tell('cut'); return { events, ended, first, faults, spent, idle, end: 'cut' } }
    if (!tapped && t === TAP) {
      const until = fold()
      tapped = true
      wake('Home')
      if (!running) next()
      tell('tap', { who: 'Home', ...until })
      continue
    }
    if (queue.length && t === done) {
      const until = fold()
      const [r, ...rest] = queue
      const was = running
      frames[r.frame] = { page: r.page, used: ++count }
      for (const id of r.who) {
        if (busy.delete(id)) get(id)!.pc++
        wake(id)
      }
      queue = rest
      if (queue.length) done = t + trip
      if (!running) next()
      tell('arrived', { who: r.who[0], what: r.page, other: was ? undefined : (running ?? undefined), hit: r.file, ...until })
      continue
    }
    if (ended !== undefined && !procs.some((p) => p.id === 'App' || p.id === 'App2')) {
      flush()
      tell('end')
      return { events, ended, first, faults, spent, idle, end: 'end' }
    }
    if (!running && ready.length) { next(); continue }
    if (!running) {
      if (queue.length) { pass(done - t); continue }
      flush()
      tell('stuck')
      return { events, ended, first, faults, spent, idle, end: 'stuck' }
    }
    const p = get(running)!
    // A child of Home still has Home's program until it calls exec().
    const own = p.id === 'App' && p.image === 'H'
    if (!own && p.pc >= prog[p.image].length) {
      if (p.image === 'M') p.pc = 0
      else over(p)
      continue
    }
    if (quiet && t - quiet.since > 99) {
      // Only the music plays on, and nothing can wake the others any more.
      flush()
      tell('stuck')
      return { events, ended, first, faults, spent, idle, end: 'stuck' }
    }
    if (used === turn) {
      if (ready.length) {
        const until = fold()
        p.at = 'ready'
        ready.push(p.id)
        next()
        tell('timer', { who: p.id, other: running!, ...until })
        continue
      }
      used = 0
    }
    const code = has(p.image)
    if (!code) {
      flush()
      faults++
      const out = fetch(p, p.image, false)
      sleep(p, 'disk')
      tell('fault', { who: p.id, what: p.image, other: out })
      continue
    }
    touch(code)
    const op = own ? EXEC : prog[p.image][p.pc]
    if (op.do === 'use') {
      const page = has(p.image + op.n)
      if (!page) {
        flush()
        faults++
        const out = fetch(p, p.image + op.n, false)
        sleep(p, 'disk')
        tell('fault', { who: p.id, what: p.image + op.n, other: out })
        continue
      }
      touch(page)
    }
    if (op.do === 'work') {
      if (!p.rem) p.rem = op.n
      const ms = Math.min(p.rem, turn - used, queue.length ? done - t : 99, tapped ? 99 : TAP - t)
      pass(ms)
      used += ms
      p.rem -= ms
      if (!p.rem) p.pc++
      hush(p.id, ms, !p.rem)
    } else {
      pass(1)
      used++
      if (op.do === 'read' && !has(op.name)) {
        flush()
        busy.add(p.id)
        const out = fetch(p, op.name, true)
        sleep(p, 'disk')
        tell('read', { who: p.id, what: op.name, other: out, hit: false })
      } else if (op.do === 'lock' && locks.find((l) => l.name === op.name)!.by) {
        flush()
        p.pc++
        p.lock = op.name
        locks.find((l) => l.name === op.name)!.line.push(p.id)
        sleep(p, 'lock')
        tell('lock', { who: p.id, what: op.name, other: locks.find((l) => l.name === op.name)!.by!, hit: false })
      } else if (op.do === 'wait') {
        flush()
        const child = procs.find((c) => c.parent === p.id)
        if (child?.at === 'zombie') {
          procs.splice(procs.indexOf(child), 1)
          p.pc++
          // Home begins again: it sleeps until the next tap.
          if (p.id === 'Home') { p.pc = 0; sleep(p, 'touch') }
          tell('collect', { who: p.id, what: child.id })
        } else if (child) {
          sleep(p, 'child')
          tell('wait', { who: p.id, what: child.id, hit: false })
        } else {
          p.pc++
          tell('wait', { who: p.id, hit: true })
        }
      } else {
        p.pc++
        if (op.do === 'use') hush(p.id, 1, true)
        else if (op.do === 'read') {
          touch(has(op.name)!)
          if (p.id === 'Music') hush(p.id, 1, true)
          else { flush(); tell('read', { who: p.id, what: op.name, hit: true }) }
        } else if (op.do === 'lock') {
          locks.find((l) => l.name === op.name)!.by = p.id
          if (p.id === 'Music') hush(p.id, 1, true)
          else { flush(); tell('lock', { who: p.id, what: op.name, hit: true }) }
        } else if (op.do === 'unlock') {
          const l = locks.find((x) => x.name === op.name)!
          const mine = l.by === p.id
          let to: Id | undefined
          if (mine) {
            to = l.line.shift()
            l.by = to ?? null
            if (to) wake(to)
          }
          if (p.id === 'Music' && !to) hush(p.id, 1, true)
          else { flush(); tell('unlock', { who: p.id, what: op.name, other: to, hit: mine }) }
        } else if (op.do === 'print') {
          flush()
          screen.push(op.name)
          first ??= t
          tell('print', { who: p.id, what: op.name })
        } else if (op.do === 'fork') {
          flush()
          const id: Id = p.id === 'Home' ? 'App' : 'App2'
          procs.push({ id, parent: p.id, image: p.image, at: 'ready', pc: p.pc, rem: 0 })
          ready.push(id)
          tell('fork', { who: p.id, what: id })
        } else if (op.do === 'exec') {
          flush()
          p.image = 'A'
          p.pc = 0
          tell('exec', { who: p.id })
        }
      }
    }
  }
}
