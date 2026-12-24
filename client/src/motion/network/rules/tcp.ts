/*
  The transport layer as plain functions: what UDP and TCP do, without any drawing. Lessons, the finale and the tests run this code.
  tests/network-transport.test.js compares it with content/gate-notes/_checks/cn/_lib_transport.py.

  transfer                                          one whole download, event by event: open, windows, losses, timer, close
  demux                                             which socket gets a segment, by the rule of UDP and the rule of TCP
  rounds roundOfSegment                             the congestion window, one value for each round trip
  rto                                               average, deviation and timeout from samples of the round trip time
  Receiver sackBlocks repairs                       cumulative ACKs, selective ones, and what each costs after several losses
  STATES walk                                       the states of a connection
  checksum addWords                                 the Internet checksum, word by word
  nagle advertise silly                             tiny segments, and the two rules against them
  wrapSeconds fieldBits scaleFor                    sequence numbers that come round, the window scale
  tokenBucket                                       a burst at the peak rate, then the fill rate
*/

/* --------------------------------------------------------- the right socket */

export interface Socket {
  id: string
  proto: 'TCP' | 'UDP'
  port: number
  /** Its own address; every address of the machine when left out. */
  ip?: string
  /** The other end, once it is connected. */
  peer?: { ip: string; port: number }
}
export interface Ends {
  proto: 'TCP' | 'UDP'
  from: { ip: string; port: number }
  to: { ip: string; port: number }
}
/** The socket whose values all agree with the segment; a connected one before one that takes anybody. */
export function demux(sockets: Socket[], s: Ends): Socket | undefined {
  const fits = sockets.filter((k) => k.proto === s.proto && k.port === s.to.port && (!k.ip || k.ip === s.to.ip) && (!k.peer || (k.peer.ip === s.from.ip && k.peer.port === s.from.port)))
  return fits.find((k) => k.peer) ?? fits.find((k) => k.ip) ?? fits[0]
}

/* ------------------------------------------------------ the whole transfer */

export interface TransferOptions {
  segments?: number
  /** Bytes in a segment. */
  mss?: number
  /** The slow start threshold at the start, and the receive buffer, in segments. */
  threshold?: number
  buffer?: number
  /** One way, and the time to send one segment, in ms. ACKs are taken as instant to send. */
  oneWay?: number
  sendTime?: number
  /** Segments, from 1, whose first copy is lost. */
  lose?: number[]
  /** From and to, in ms: the program at the client does not read. */
  nap?: [from: number, to: number]
  /** The first sequence numbers, and the bytes of the request. */
  client?: number
  server?: number
  request?: number
  rto?: number
}
export type TcpKind = 'SYN' | 'SYN+ACK' | 'request' | 'data' | 'ack' | 'probe' | 'FIN' | 'ACK'
/** One segment on the wire. A lost one has no `arrives`. */
export interface Wire {
  id: number
  kind: TcpKind
  from: 'client' | 'server'
  leaves: number
  arrives?: number
  seq: number
  ack?: number
  /** The free room the client offers, in bytes. */
  window?: number
  /** Which segment of the file, from 1, and why it is sent a second time. */
  segment?: number
  again?: 'dup3' | 'timeout'
  /** The answer to a zero window probe. */
  answer?: boolean
}
/** Everything both sides know at one moment. Windows and counts are in segments. */
export interface TcpState {
  at: number
  /** What has just happened. */
  event: 'send' | 'arrive' | 'acked' | 'dup' | 'dup3' | 'timeout' | 'opened' | 'closed'
  wire?: number
  cwnd: number
  ssthresh: number
  /** The room the server knows of. */
  rwnd: number
  /** Segments acknowledged, and segments sent at least once and not taken back by a timeout. */
  una: number
  next: number
  dups: number
  fast: boolean
  /** At the client: in order so far, read by the program, kept behind a hole. */
  got: number
  read: number
  kept: number[]
  phase: 'slow start' | 'fast recovery' | 'congestion avoidance'
}
export interface Transfer {
  wires: Wire[]
  states: TcpState[]
  options: Required<TransferOptions>
}

/** RFC 5681 growth, one ACK for each segment, a fixed timer. The data goes from the server to the client. */
export function transfer(o: TransferOptions = {}): Transfer {
  const p: Required<TransferOptions> = { segments: 24, mss: 1000, threshold: 8, buffer: 12, oneWay: 50, sendTime: 5, lose: [], nap: [0, 0], client: 1000, server: 5000, request: 200, rto: 300, ...o }
  const wires: Wire[] = []
  const states: TcpState[] = []
  const queue: { at: number; n: number; run: (t: number) => void }[] = []
  let made = 0
  const at = (t: number, run: (t: number) => void) => queue.push({ at: t, n: made++, run })

  const c0 = p.client + 1 + p.request
  const s0 = p.server + 1
  const s = { cwnd: 1, ssthresh: p.threshold, una: 0, next: 0, dups: 0, fast: false, rwnd: p.buffer, free: 0, timer: 0, closing: false }
  const sent = new Set<number>()
  const r = { got: 0, read: 0, kept: new Set<number>() }
  const asleep = (t: number) => p.nap[0] <= t && t < p.nap[1]
  // The window counts from the ACK number: a segment kept behind a hole does not shrink it, so duplicates stay equal.
  const room = () => p.buffer - (r.got - r.read)
  const half = () => Math.max(Math.floor((s.next - s.una) / 2), 2)

  const note = (t: number, event: TcpState['event'], wire?: number) =>
    states.push({
      at: t, event, wire, cwnd: s.cwnd, ssthresh: s.ssthresh, rwnd: s.rwnd, una: s.una, next: s.next, dups: s.dups, fast: s.fast,
      got: r.got, read: r.read, kept: [...r.kept].map((k) => k + 1).sort((a, b) => a - b),
      phase: s.fast ? 'fast recovery' : s.cwnd < s.ssthresh ? 'slow start' : 'congestion avoidance',
    })
  const say = (w: Omit<Wire, 'id'>) => {
    wires.push({ id: wires.length, ...w })
    return wires.length - 1
  }

  const arm = (t: number) => {
    const mine = ++s.timer
    at(t + p.rto, (now) => {
      if (mine !== s.timer || s.una >= s.next) return
      s.ssthresh = half()
      Object.assign(s, { cwnd: 1, fast: false, dups: 0 })
      note(now, 'timeout')
      put(now, s.una, 'timeout')
      arm(now)
    })
  }
  const put = (t: number, k: number, again?: Wire['again']) => {
    const go = Math.max(t, s.free)
    s.free = go + p.sendTime
    const lost = !sent.has(k) && p.lose.includes(k + 1)
    sent.add(k)
    const arrives = go + p.sendTime + p.oneWay
    const id = say({ kind: 'data', from: 'server', leaves: go, seq: s0 + k * p.mss, ack: c0, segment: k + 1, again, ...(lost ? {} : { arrives }) })
    note(t, 'send', id)
    if (!lost) at(arrives, (now) => arrive(now, k, id))
  }
  const push = (t: number) => {
    while (s.next < p.segments && s.next - s.una < Math.min(Math.floor(s.cwnd), s.rwnd)) {
      if (s.next === s.una) arm(t)
      s.next++
      put(t, s.next - 1)
    }
  }
  const arrive = (t: number, k: number, id: number) => {
    if (k >= r.got && room() > 0) {
      r.kept.add(k)
      while (r.kept.delete(r.got)) r.got++
    }
    if (!asleep(t)) r.read = r.got
    note(t, 'arrive', id)
    reply(t)
  }
  const reply = (t: number, answer?: boolean) => {
    const [got, window] = [r.got, room()]
    const id = say({ kind: 'ack', from: 'client', leaves: t, arrives: t + p.oneWay, seq: c0, ack: s0 + got * p.mss, window: window * p.mss, ...(answer ? { answer } : {}) })
    at(t + p.oneWay, (now) => acked(now, got, window, id))
  }
  const acked = (t: number, got: number, window: number, id: number) => {
    const changed = window !== s.rwnd
    s.rwnd = window
    let event: TcpState['event'] = changed ? 'opened' : 'acked'
    let resend = false
    if (got > s.una) {
      event = 'acked'
      s.una = got
      s.dups = 0
      s.next = Math.max(s.next, got)
      if (s.fast) Object.assign(s, { fast: false, cwnd: s.ssthresh })
      else s.cwnd += s.cwnd < s.ssthresh ? 1 : 1 / s.cwnd
      s.timer++
      if (s.una < s.next) arm(t)
    } else if (s.una < s.next && !changed) {
      s.dups++
      event = s.dups === 3 ? 'dup3' : 'dup'
      if (s.dups === 3) {
        s.ssthresh = half()
        Object.assign(s, { cwnd: s.ssthresh + 3, fast: true })
        resend = true
      } else if (s.dups > 3) s.cwnd++
    }
    note(t, event, id)
    if (resend) {
      put(t, s.una, 'dup3')
      arm(t)
    }
    push(t)
    if (window === 0 && s.una === s.next && s.next < p.segments) at(t + p.rto, probe)
    if (s.una === p.segments && !s.closing) {
      s.closing = true
      close(t)
    }
  }
  const probe = (t: number) => {
    if (s.rwnd !== 0) return
    const id = say({ kind: 'probe', from: 'server', leaves: t, arrives: t + p.oneWay, seq: s0 + s.una * p.mss - 1, ack: c0 })
    note(t, 'send', id)
    at(t + p.oneWay, (now) => {
      if (!asleep(now)) r.read = r.got
      note(now, 'arrive', id)
      reply(now, true)
    })
  }
  const close = (t: number) => {
    const fin = s0 + p.segments * p.mss
    const d = p.oneWay
    say({ kind: 'FIN', from: 'server', leaves: t, arrives: t + d, seq: fin, ack: c0 })
    say({ kind: 'ACK', from: 'client', leaves: t + d, arrives: t + 2 * d, seq: c0, ack: fin + 1 })
    say({ kind: 'FIN', from: 'client', leaves: t + d, arrives: t + 2 * d, seq: c0, ack: fin + 1 })
    say({ kind: 'ACK', from: 'server', leaves: t + 2 * d, arrives: t + 3 * d, seq: fin + 1, ack: c0 + 1 })
    note(t, 'closed')
  }

  const d = p.oneWay
  say({ kind: 'SYN', from: 'client', leaves: 0, arrives: d, seq: p.client, window: p.buffer * p.mss })
  say({ kind: 'SYN+ACK', from: 'server', leaves: d, arrives: 2 * d, seq: p.server, ack: p.client + 1 })
  say({ kind: 'request', from: 'client', leaves: 2 * d, arrives: 3 * d, seq: p.client + 1, ack: s0, window: p.buffer * p.mss })
  at(3 * d, push)
  while (queue.length) {
    let first = 0
    for (let i = 1; i < queue.length; i++) if (queue[i].at < queue[first].at || (queue[i].at === queue[first].at && queue[i].n < queue[first].n)) first = i
    const [e] = queue.splice(first, 1)
    if (e.at > 1e5 || wires.length > 2000) throw new Error('This transfer does not come to an end. Choose a timer longer than the round trip.')
    e.run(e.at)
  }
  return { wires: wires.sort((a, b) => a.leaves - b.leaves || a.id - b.id), states, options: p }
}

/* ---------------------------------------------- the window, round by round */

export type Loss = 'timeout' | 'dup3'
export interface RoundOptions {
  /** The initial window, the threshold and the receiver's window, in MSS. */
  start?: number
  threshold?: number
  cap?: number
  kind?: 'reno' | 'tahoe'
  /** The window after a timeout. */
  restart?: number
  /** The loss seen at the end of a round, from 1. */
  events?: Record<number, Loss>
}
export interface Round {
  round: number
  window: number
  /** The threshold while this round runs. */
  threshold: number
  phase: 'slow start' | 'congestion avoidance'
  /** Segments sent before this round. */
  before: number
  event?: Loss
}

/** The windows of rounds 1 to n, as exams count them: whole MSS, growth once a round, nothing added during fast recovery. */
export function rounds(n: number, o: RoundOptions = {}): Round[] {
  const { start = 1, cap = Infinity, kind = 'reno', restart = 1, events = {} } = o
  let window = start
  let threshold = o.threshold ?? Infinity
  let before = 0
  const out: Round[] = []
  for (let round = 1; round <= n; round++) {
    const event = events[round]
    out.push({ round, window, threshold, phase: window < threshold ? 'slow start' : 'congestion avoidance', before, ...(event ? { event } : {}) })
    before += window
    if (event) {
      threshold = Math.max(Math.floor(window / 2), 2)
      window = event === 'timeout' || kind === 'tahoe' ? restart : threshold
    } else window = window < threshold ? Math.min(2 * window, threshold) : window + 1
    window = Math.min(window, cap)
  }
  return out
}

/** The round in which segment k, from 1, leaves when nothing is lost. */
export function roundOfSegment(k: number, o: RoundOptions = {}): number {
  let n = 8
  for (;;) {
    const hit = rounds(n, { ...o, events: {} }).find((r) => r.before + r.window >= k)
    if (hit) return hit.round
    n *= 2
  }
}

/* --------------------------------------------------------------- the timer */

export interface Sample {
  sample: number
  srtt: number
  rttvar: number
  rto: number
}
/** RFC 6298: the deviation first, with the old average. `floor`: real hosts never go below 1000 ms. */
export function rto(samples: number[], o: { alpha?: number; beta?: number; floor?: number; srtt?: number; rttvar?: number } = {}): Sample[] {
  const { alpha = 1 / 8, beta = 1 / 4, floor = 0 } = o
  let { srtt, rttvar = 0 } = o
  return samples.map((sample) => {
    if (srtt === undefined) [srtt, rttvar] = [sample, sample / 2]
    else {
      rttvar = (1 - beta) * rttvar + beta * Math.abs(srtt - sample)
      srtt = (1 - alpha) * srtt + alpha * sample
    }
    return { sample, srtt, rttvar, rto: Math.max(floor, srtt + 4 * rttvar) }
  })
}

/* ------------------------------------------------------ what the ACKs say */

/** Cumulative ACKs over byte numbers. Segments that come out of order are kept. */
export class Receiver {
  next: number
  kept = new Map<number, number>()
  constructor(first: number) {
    this.next = first
  }
  /** Takes a segment, gives the ACK number. */
  get(seq: number, size: number): number {
    this.kept.set(seq, Math.max(size, this.kept.get(seq) ?? 0))
    for (const s of [...this.kept.keys()].sort((a, b) => a - b))
      if (s <= this.next) {
        this.next = Math.max(this.next, s + this.kept.get(s)!)
        this.kept.delete(s)
      }
    return this.next
  }
}

export type Block = [from: number, to: number]
/** The blocks in a SACK option (RFC 2018): the one with the newest segment first, then the most recently reported ones; at most `room` (3 beside timestamps). */
export function sackBlocks(first: number, arrivals: { seq: number; size: number }[], room = 3): Block[] {
  const rx = new Receiver(first)
  let blocks: Block[] = []
  for (const { seq, size } of arrivals) {
    const ack = rx.get(seq, size)
    const now: Block[] = []
    for (const s of [...rx.kept.keys()].sort((a, b) => a - b)) {
      const last = now.at(-1)
      const end = s + rx.kept.get(s)!
      if (last && s <= last[1]) last[1] = Math.max(last[1], end)
      else now.push([s, end])
    }
    const newest = now.filter(([a, b]) => a <= seq && seq < b)
    const rest = blocks.map(([a]) => now.find(([x, y]) => x <= a && a < y)).filter((b): b is Block => !!b && b[0] >= ack)
    blocks = [...new Set([...newest, ...rest, ...now])]
  }
  return blocks.slice(0, room)
}

/** The segments sent again in each round trip after a window with several losses. Without SACK an ACK names one hole, so one hole is repaired in a round trip. */
export const repairs = (lost: number[], sack: boolean): number[][] => {
  const holes = [...new Set(lost)].sort((a, b) => a - b)
  return sack ? (holes.length ? [holes] : []) : holes.map((h) => [h])
}

/* -------------------------------------------------------------- the states */

export type TcpName = 'CLOSED' | 'LISTEN' | 'SYN-SENT' | 'SYN-RECEIVED' | 'ESTABLISHED' | 'FIN-WAIT-1' | 'FIN-WAIT-2' | 'CLOSING' | 'CLOSE-WAIT' | 'LAST-ACK' | 'TIME-WAIT'
export type TcpEvent = 'listen' | 'connect' | 'close' | 'SYN' | 'SYN+ACK' | 'ACK' | 'FIN' | 'FIN+ACK' | '2MSL'
/** RFC 9293, figure 5: for each state, what may happen, what is sent then, and the next state. */
export const STATES: Record<TcpName, Partial<Record<TcpEvent, [sends: string, next: TcpName]>>> = {
  CLOSED: { listen: ['', 'LISTEN'], connect: ['SYN', 'SYN-SENT'] },
  LISTEN: { SYN: ['SYN+ACK', 'SYN-RECEIVED'] },
  'SYN-SENT': { 'SYN+ACK': ['ACK', 'ESTABLISHED'], SYN: ['SYN+ACK', 'SYN-RECEIVED'] },
  'SYN-RECEIVED': { ACK: ['', 'ESTABLISHED'], 'SYN+ACK': ['', 'ESTABLISHED'], close: ['FIN', 'FIN-WAIT-1'] },
  ESTABLISHED: { close: ['FIN', 'FIN-WAIT-1'], FIN: ['ACK', 'CLOSE-WAIT'] },
  'FIN-WAIT-1': { ACK: ['', 'FIN-WAIT-2'], FIN: ['ACK', 'CLOSING'], 'FIN+ACK': ['ACK', 'TIME-WAIT'] },
  'FIN-WAIT-2': { FIN: ['ACK', 'TIME-WAIT'] },
  CLOSING: { ACK: ['', 'TIME-WAIT'] },
  'CLOSE-WAIT': { close: ['FIN', 'LAST-ACK'] },
  'LAST-ACK': { ACK: ['', 'CLOSED'] },
  'TIME-WAIT': { '2MSL': ['', 'CLOSED'] },
}
export function walk(from: TcpName, ...events: TcpEvent[]): TcpName[] {
  const path = [from]
  for (const e of events) {
    const next = STATES[path.at(-1)!][e]
    if (!next) throw new Error(`In ${path.at(-1)}, "${e}" does not happen.`)
    path.push(next[1])
  }
  return path
}

/* ------------------------------------------------------------ the checksum */

/** 16-bit words of some bytes; an odd last byte gets a zero after it. */
export const wordsOf = (bytes: number[]): number[] => Array.from({ length: Math.ceil(bytes.length / 2) }, (_, i) => bytes[2 * i] * 256 + (bytes[2 * i + 1] ?? 0))
/** One addition a row; a carry out of the 16 bits is added at the right end. */
export function addWords(words: number[]): { word: number; plain: number; sum: number }[] {
  let sum = 0
  return words.map((word) => {
    const plain = sum + word
    sum = plain > 0xffff ? plain - 0xffff : plain
    return { word, plain, sum }
  })
}
export const checksum = (words: number[]) => 0xffff - (addWords(words).at(-1)?.sum ?? 0)

/* ----------------------------------------------------------- tiny segments */

/** What leaves when a program writes little pieces: [time, bytes]. Nagle's rule: with an ACK outstanding, only a full segment may go. Sending takes no time. */
export function nagle(writes: [at: number, bytes: number][], mss: number, rtt: number, on = true): [at: number, bytes: number][] {
  const out: [number, number][] = []
  const todo = [...writes].sort((a, b) => a[0] - b[0])
  let waiting = 0
  /** When everything sent so far is acknowledged. */
  let clear = -Infinity
  const flush = (t: number) => {
    while (waiting >= mss || (waiting > 0 && (!on || t >= clear))) {
      const n = Math.min(mss, waiting)
      out.push([t, n])
      waiting -= n
      clear = t + rtt
    }
  }
  while (todo.length || waiting) {
    const t = todo.length ? todo[0][0] : Infinity
    if (waiting && clear < t) flush(clear)
    else {
      waiting += todo.shift()![1]
      flush(t)
    }
  }
  return out
}

/** Clark's rule: say 0 until a full segment or half the buffer is free. */
export const advertise = (free: number, buffer: number, mss: number) => (free >= Math.min(mss, buffer / 2) ? free : 0)

/** A full buffer, and a program that takes `read` bytes at a time: the segments that a sender with enough data fills it with. */
export function silly(buffer: number, mss: number, read: number, reads: number, clark: boolean): number[] {
  const out: number[] = []
  let free = 0
  for (let i = 0; i < reads; i++) {
    free = Math.min(buffer, free + read)
    let window = clark ? advertise(free, buffer, mss) : free
    while (window > 0) {
      const n = Math.min(mss, window)
      out.push(n)
      window -= n
      free -= n
    }
  }
  return out
}

/* ------------------------------------------------- numbers that come round */

/** Seconds until a byte number is used again, at a rate in bits a second. */
export const wrapSeconds = (rate: number, field = 32) => (2 ** field * 8) / rate
/** The fewest bits so that no byte number is used twice within `seconds`. */
export function fieldBits(rate: number, seconds: number): number {
  let n = 0
  while (2 ** n * 8 < rate * seconds) n++
  return n
}
/** The smallest shift, 14 at most, with which a 16-bit window fills a path. */
export function scaleFor(rate: number, rttSeconds: number): number {
  let shift = 0
  while (shift < 14 && 65535 * 2 ** shift * 8 < rate * rttSeconds) shift++
  return shift
}

/* -------------------------------------------------------------- the bucket */

/** Seconds at the peak rate and seconds in all, for `data` that is ready at once and a full bucket. */
export function tokenBucket(capacity: number, fill: number, peak: number, data: number): { burst: number; total: number } {
  if (peak <= fill) return { burst: data / peak, total: data / peak }
  const burst = capacity / (peak - fill)
  return burst * peak >= data ? { burst: data / peak, total: data / peak } : { burst, total: burst + (data - burst * peak) / fill }
}
