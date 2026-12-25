/*
  Panels of the transport chapters made from a run of rules/tcp.ts: the wire, the state in numbers, the window over time, the byte
  rulers. A figure says which moment it shows; everything in the panel is read from the run.
*/
import type { Send, TablePanel, TimePanel, Tone, PlotPanel, RulerPanel, Brace, Moment } from '../picture.ts'
import { receiver, sender } from '../panels/ruler.ts'
import type { TcpState, Transfer, Wire } from '../rules/tcp.ts'

/** A number with two decimals at most. */
export const num = (n: number) => String(Math.round(n * 100) / 100)

/** What both sides know at a moment; the opening, where no data has moved, is like the first state. */
export const stateAt = (run: Transfer, t: number): TcpState => run.states.filter((s) => s.at <= t).at(-1) ?? run.states[0]
/** The first number of segment k of the file. */
export const seqOf = (run: Transfer, k: number) => run.options.server + 1 + (k - 1) * run.options.mss

export interface WireOptions {
  id?: string
  title?: string
  from: number
  to: number
  now: number
  beside?: boolean
  /** The words on a segment; none when left out, because many are too close for words. */
  name?: (w: Wire) => string | undefined
  tone?: (w: Wire) => Tone | undefined
  notes?: { client?: string; server?: string }
  braces?: Brace[]
  moments?: Moment[]
}
const isData = (w: Wire) => w.kind === 'data' || w.kind === 'probe'
/** The two hosts and all that is between them from one moment to another, to scale. Times in braces and moments are those of the run. */
export function wire(run: Transfer, o: WireOptions): TimePanel {
  const { oneWay, sendTime } = run.options
  const sends = run.wires
    .filter((w) => w.leaves < o.to && w.leaves + sendTime + oneWay > o.from)
    .map((w): Send => {
      const lost = w.arrives === undefined
      return {
        id: `w${w.id}`, from: w.from, to: w.from === 'client' ? 'server' : 'client', at: w.leaves - o.from, tt: w.kind === 'data' ? sendTime : 1, tp: oneWay,
        name: o.name?.(w), layer: 'transport', tone: o.tone?.(w) ?? (lost ? 'bad' : undefined), ...(lost ? { lost: 0.55 } : {}),
      }
    })
    .filter((s) => s.at >= 0)
  return {
    kind: 'time', id: o.id ?? 'wire', title: o.title, beside: o.beside, unit: 'ms', zero: o.from, span: o.to - o.from, now: Math.min(o.now, o.to) - o.from, sends,
    lanes: [{ id: 'client', name: 'Laptop', x: 0, note: o.notes?.client }, { id: 'server', name: 'Server', x: oneWay, note: o.notes?.server }],
    braces: o.braces?.map((b) => ({ ...b, from: b.from - o.from, to: b.to - o.from })),
    moments: o.moments?.map((m) => ({ ...m, at: m.at - o.from })),
  }
}
export const segmentName = (w: Wire) => (isData(w) && w.segment ? String(w.segment) : undefined)

/** The four numbers that decide what the server may send, in segments. */
export function numbers(s: TcpState, now: ('cwnd' | 'ssthresh' | 'rwnd' | 'flight')[] = [], beside = true): TablePanel {
  const row = (id: 'cwnd' | 'ssthresh' | 'rwnd' | 'flight', name: string, value: string) => ({ id, cells: [name, value], tone: now.includes(id) ? ('now' as const) : undefined })
  return {
    kind: 'table', id: 'numbers', beside, cols: ['Server knows', 'segments'],
    rows: [row('cwnd', 'cwnd', num(s.cwnd)), row('ssthresh', 'ssthresh', num(s.ssthresh)), row('rwnd', 'rwnd', String(s.rwnd)), row('flight', 'in flight', String(s.next - s.una))],
  }
}

/** The congestion window over time, up to `now`: a stair, since it changes only when an ACK arrives or a timer runs out. */
export function curve(run: Transfer, from: number, to: number, now: number, o: { beside?: boolean; max?: number; title?: string } = {}): PlotPanel {
  const seen = run.states.filter((s) => s.at <= now && s.at >= from)
  const start = stateAt(run, from)
  const points: [number, number][] = [[from, start.cwnd]]
  for (const s of seen) if (s.cwnd !== points.at(-1)![1]) points.push([s.at, points.at(-1)![1]], [s.at, s.cwnd])
  const end = Math.min(now, to)
  if (end > points.at(-1)![0]) points.push([end, points.at(-1)![1]])
  const max = o.max ?? Math.ceil(Math.max(...run.states.map((s) => s.cwnd)) + 1)
  const s = stateAt(run, now)
  return {
    kind: 'plot', id: 'curve', title: o.title, beside: o.beside, x: { label: 'ms', min: from, max: to }, y: { label: 'cwnd, segments', min: 0, max },
    lines: [{ id: 'cwnd', name: 'cwnd', points, tone: 'seen' }], points: [{ id: 'at', x: end, y: s.cwnd, label: num(s.cwnd), tone: 'now' }],
    marks: [{ id: 'th', axis: 'y', at: s.ssthresh, label: `ssthresh ${num(s.ssthresh)}` }],
  }
}

/** Segments `first` to `last` on the byte numbers of the file, a cell for each. */
export const stretch = (run: Transfer, first: number, last: number) => ({ from: seqOf(run, first), to: seqOf(run, last) + run.options.mss, step: run.options.mss })
const names = (first: number) => (i: number) => String(first + i)

export function senderRuler(run: Transfer, s: TcpState, first: number, last: number, o: { title?: string; beside?: boolean; tones?: Record<number, Tone> } = {}): RulerPanel {
  const allowed = Math.min(Math.floor(s.cwnd), s.rwnd)
  const clip = (k: number) => Math.max(first, Math.min(last + 1, k))
  const seq = (k: number) => seqOf(run, k)
  return sender({ ...stretch(run, first, last), title: o.title, beside: o.beside }, {
    id: 'sender', acked: seq(clip(s.una + 1)), next: seq(clip(s.next + 1)), limit: seq(clip(s.una + 1 + allowed)), window: `may be in flight: ${allowed}`,
    name: names(first), tones: Object.fromEntries(Object.entries(o.tones ?? {}).map(([k, t]) => [seq(Number(k)), t])),
  })
}
export function receiverRuler(run: Transfer, s: TcpState, first: number, last: number, o: { title?: string; beside?: boolean; tones?: Record<number, Tone> } = {}): RulerPanel {
  const seq = (k: number) => seqOf(run, k)
  return receiver({ ...stretch(run, first, last), title: o.title, beside: o.beside }, {
    id: 'receiver', expects: seq(s.got + 1), limit: seq(s.read + run.options.buffer + 1), kept: s.kept.map(seq), names: { edge: 'ACK', window: 'will accept' },
    name: names(first), tones: Object.fromEntries(Object.entries(o.tones ?? {}).map(([k, t]) => [seq(Number(k)), t])),
  })
}
