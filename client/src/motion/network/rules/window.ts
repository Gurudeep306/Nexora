/*
  Computer Networks, one link: Stop-and-Wait, Go-Back-N and Selective Repeat as
  one machine, run event by event. Both ends see only what a real frame carries,
  its number modulo `numbers`, so a window that is too large goes wrong here for
  the same reason as on a real link. No drawing: a scene draws `sendings`,
  `notes` and `windows` against one clock. Times are in any one unit.

  Exports: run (every sending, note and window of a run), cycle, efficiency,
  windowFor, bitsFor (the formulas), measured (the efficiency read off a run).
*/

const mod = (a: number, n: number) => ((a % n) + n) % n

export interface Setup {
  protocol: 'gbn' | 'sr'
  /** Frames that wait to be sent. */
  frames: number
  /** Sender's window; 1 with 'gbn' is Stop-and-Wait. */
  window: number
  /** Receiver's window: 1 for Go-Back-N; the sender's window for Selective Repeat when left out. */
  receive?: number
  /** Sequence numbers in use, 2^k. 1 means that frames carry no number at all. */
  numbers: number
  /** False: answers carry no number, so any answer settles the oldest frame. */
  namedAnswers?: boolean
  /** Time to send a frame, to cross the link, to send an answer, to handle a frame or an answer. */
  tt: number
  tp: number
  ack?: number
  work?: number
  /** From the end of a sending until it is sent again. As soon as an answer could be here, when left out. */
  timeout?: number
  /** Which sendings the link loses, counted from 1. */
  loseFrames?: number[]
  loseAnswers?: number[]
}

export interface Sending {
  kind: 'frame' | 'answer'
  /** Counted from 1 for each kind. */
  count: number
  /** The frame's true place among the data; an answer names the frame it settles (sr) or the next one wanted (gbn). */
  index: number
  number: number
  /** First bit out, last bit out, last bit in. */
  from: number
  to: number
  there: number
  lost: boolean
  again: boolean
}
export interface Note {
  at: number
  who: 'A' | 'B'
  /** `wrong`: B took an old frame for a new one. */
  what: 'accept' | 'keep' | 'copy' | 'refuse' | 'wrong' | 'settle' | 'ignore' | 'timeout'
  index: number
}
export interface Windows { at: number; base: number; next: number; wanted: number; kept: number[]; settled: number[] }
export interface Run {
  sendings: Sending[]
  notes: Note[]
  windows: Windows[]
  /** What B handed up, as true places: 0, 1, 2 … when all is well. */
  delivered: number[]
  right: boolean
  /** When the last answer that matters has been handled. */
  end: number
  /** Share of the time until then that carried data sent for the first time. */
  used: number
  timeout: number
}

const EPS = 1e-9
export const MOST_SENDINGS = 2000

export function run(s: Setup): Run {
  const sr = s.protocol === 'sr'
  const WR = s.receive ?? (sr ? s.window : 1)
  const [N, ack, work] = [s.numbers, s.ack ?? 0, s.work ?? 0]
  if (s.window < 1 || WR < 1 || N < 1 || s.frames < 1 || !(s.tt > 0) || s.tp < 0) throw new Error('Windows, numbers and frames must be at least 1, and a frame takes time to send.')
  if (!sr && WR !== 1) throw new Error('A Go-Back-N receiver has a window of 1.')
  const timeout = s.timeout ?? 2 * s.tp + ack + 2 * work
  const out: Run = { sendings: [], notes: [], windows: [], delivered: [], right: true, end: 0, used: 0, timeout }
  // A: base is the oldest frame not settled, next the one to send now.
  let [base, next, freeA, freeB, frames, answers] = [0, 0, 0, 0, 0, 0]
  const settled = new Set<number>()
  const due = new Map<number, number>()
  const again: number[] = []
  const seen = new Set<number>()
  // B: the place it waits for next, and what it holds beyond it. It believes places; `true` ones ride along to check.
  let wanted = 0
  const kept = new Map<number, number>()
  const flying: Sending[] = []

  const note = (at: number, who: 'A' | 'B', what: Note['what'], index: number) => out.notes.push({ at, who, what, index })
  const picture = (at: number) => out.windows.push({ at, base, next, wanted, kept: [...kept.keys()].sort((a, b) => a - b), settled: [...settled].filter((i) => i >= base).sort((a, b) => a - b) })

  const answer = (at: number, index: number) => {
    const from = Math.max(at, freeB)
    freeB = from + ack
    const lost = (s.loseAnswers ?? []).includes(++answers)
    const a: Sending = { kind: 'answer', count: answers, index, number: mod(index, N), from, to: freeB, there: freeB + s.tp, lost, again: false }
    out.sendings.push(a)
    if (!lost) flying.push(a)
  }
  const arriveB = (f: Sending, at: number) => {
    const off = mod(f.number - wanted, N)
    if (off >= WR) {
      // Old, or too early: B cannot tell which, and says again what it has.
      note(at, 'B', f.index < wanted ? 'copy' : 'refuse', f.index)
      answer(at, sr ? f.index : wanted)
      return
    }
    const place = wanted + off
    if (sr && kept.has(place)) note(at, 'B', 'copy', f.index)
    else {
      note(at, 'B', f.index !== place ? 'wrong' : off ? 'keep' : 'accept', f.index)
      kept.set(place, f.index)
      while (kept.has(wanted)) {
        out.delivered.push(kept.get(wanted)!)
        kept.delete(wanted++)
      }
    }
    answer(at, sr ? f.index : wanted)
  }
  const arriveA = (a: Sending, at: number) => {
    const open = next - base
    if (!open) return note(at, 'A', 'ignore', a.index)
    if (sr) {
      const off = mod(a.number - base, N)
      if (off >= open || settled.has(base + off)) return note(at, 'A', 'ignore', a.index)
      settled.add(base + off)
      due.delete(base + off)
      while (settled.has(base)) base++
    } else {
      const steps = s.namedAnswers === false || N === 1 ? 1 : mod(a.number - base, N)
      if (steps < 1 || steps > open) return note(at, 'A', 'ignore', a.index)
      for (let i = 0; i < steps; i++) due.delete(base++)
    }
    for (let i = again.length - 1; i >= 0; i--) if (again[i] < base || settled.has(again[i])) again.splice(i, 1)
    note(at, 'A', 'settle', a.index)
  }

  let now = 0
  picture(0)
  while (base < s.frames) {
    // What happens at this moment, in order: arrivals, then timers, then the sender.
    for (let i = 0; i < flying.length; ) {
      if (flying[i].there + work > now + EPS) { i++; continue }
      const [f] = flying.splice(i, 1)
      if (f.kind === 'frame') arriveB(f, now)
      else arriveA(f, now)
      picture(now)
      i = 0
    }
    if (base >= s.frames) break
    for (const [i, t] of [...due].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
      if (t > now + EPS || !due.has(i) || (!sr && i !== base)) continue
      note(now, 'A', 'timeout', i)
      if (sr) {
        due.delete(i)
        again.push(i)
      }
      else {
        due.clear()
        again.splice(0, again.length, ...Array.from({ length: next - base }, (_, k) => base + k))
      }
    }
    if (freeA <= now + EPS && (again.length || (next < s.frames && next < base + s.window))) {
      const index = again.length ? again.shift()! : next++
      const lost = (s.loseFrames ?? []).includes(++frames)
      if (frames > MOST_SENDINGS) throw new Error('This run never ends: too many frames are lost.')
      const f: Sending = { kind: 'frame', count: frames, index, number: mod(index, N), from: now, to: now + s.tt, there: now + s.tt + s.tp, lost, again: seen.has(index) }
      seen.add(index)
      freeA = f.to
      due.set(index, f.to + timeout)
      out.sendings.push(f)
      if (!lost) flying.push(f)
      picture(now)
      continue
    }
    const later = [
      ...flying.map((f) => f.there + work),
      ...due.values(),
      ...(again.length || (next < s.frames && next < base + s.window) ? [freeA] : []),
    ].filter((t) => t > now + EPS)
    if (!later.length) throw new Error('Nothing is left to happen.')
    now = Math.min(...later)
  }
  out.end = now
  out.used = (seen.size * s.tt) / now
  out.right = out.delivered.length === s.frames && out.delivered.every((d, i) => d === i)
  return out
}

// ------------------------------------------------------------------ formulas

/** From the first bit of a frame to the moment its answer has been handled, in units of tt. Without ack and work: 1 + 2a. */
export const cycle = (s: Pick<Setup, 'tt' | 'tp' | 'ack' | 'work'>) => (s.tt + 2 * s.tp + (s.ack ?? 0) + 2 * (s.work ?? 0)) / s.tt
export const efficiency = (window: number, c: number) => Math.min(1, window / c)
export const windowFor = (share: number, c: number) => Math.ceil(share * c - 1e-9)
export const bitsFor = (numbers: number) => { let k = 0; while (2 ** k < numbers) k++; return k }

/** Share of time that A sends new data once the run has settled: measured between the starts of two frames a whole number of windows apart. */
export function measured(s: Setup): number {
  const starts = run({ ...s, frames: s.window * 8 }).sendings.filter((x) => x.kind === 'frame' && !x.again).map((x) => x.from)
  const [a, b] = [s.window * 3, s.window * 7]
  return ((b - a) * s.tt) / (starts[b] - starts[a])
}
