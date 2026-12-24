/*
  Figures of congestion control: the two narrow places, the window ACK by ACK and round by round, which round carries a segment,
  Tahoe against Reno, one tooth of the sawtooth, two flows that share a link, and the two buckets.
*/
import { view, type View } from '../../compiler/view.ts'
import { net, type LinePanel, type Panel, type PlotPanel, type Send, type Tone } from '../picture.ts'
import { rounds, tokenBucket, type Loss, type Round } from '../rules/tcp.ts'

const now = (on: boolean): Tone | undefined => (on ? 'now' : undefined)
const r2 = (n: number) => String(Math.round(n * 100) / 100)
const formula = (id: string, ...tex: string[]): Panel => ({ kind: 'formula', id, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) })

/* ------------------------------------------------- when nobody holds back */

export interface Rush { sent: number; repeats: number; passed: number; useful: number; waiting: number; lost: number }
/** Each round every sender sends `each` new packets, and again everything that has not arrived. The router passes on `carry` a round and keeps `room` waiting. */
export function rush(senders: number, each: number, carry: number, room: number, count: number): Rush[] {
  const here = new Set<number>()
  let open: number[] = []
  let queue: number[] = []
  let id = 0
  return Array.from({ length: count }, () => {
    const fresh = Array.from({ length: senders * each }, () => id++)
    const line = [...queue, ...open, ...fresh]
    const passed = line.slice(0, carry)
    queue = line.slice(carry, carry + room)
    const useful = new Set(passed.filter((p) => !here.has(p))).size
    passed.forEach((p) => here.add(p))
    const repeats = open.length
    open = [...open, ...fresh].filter((p) => !here.has(p))
    return { sent: repeats + fresh.length, repeats, passed: passed.length, useful, waiting: queue.length, lost: Math.max(0, line.length - carry - room) }
  })
}
export const jam: View = view<{ senders: number; rounds?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'senders', label: 'Laptops', min: 1, max: 4, value: d.senders }]),
  make: (d, input) => {
    const S = Number(input.senders ?? d.senders)
    const [each, carry, room] = [4, 10, 6]
    const run = rush(S, each, carry, room, d.rounds ?? 5)
    const map = (k: number): Panel => {
      const r = run[k - 1]
      return { kind: 'map', id: 'map', nodes: [
        ...Array.from({ length: S }, (_, i) => ({ id: `s${i}`, part: 'laptop' as const, name: `Laptop ${i + 1}`, at: [0, i] as [number, number] })),
        { id: 'r', part: 'router', name: 'Router', note: r ? `${r.waiting} waiting` : `room for ${room}`, at: [1, (S - 1) / 2], tone: r?.lost ? 'bad' : r?.waiting ? 'now' : undefined },
        { id: 'w', part: 'server', name: 'Server', note: r ? `${r.useful} new` : '', at: [2, (S - 1) / 2] },
      ], links: [...Array.from({ length: S }, (_, i) => ({ a: `s${i}`, b: 'r' })), { a: 'r', b: 'w' }],
      // One packet of each laptop stands for its round: the first ones pass, the last ones wait or are thrown away.
      packets: Array.from({ length: S }, (_, i) => i).flatMap((i) => {
        const stays = r && ((r.lost && i === S - 1) || (r.waiting && i === S - 1))
        return [
          ...(r ? [{ id: `p${k}.${i}`, at: (stays ? [`s${i}`, 'r', 0.75] : ['r', 'w', 0.25 + (0.5 * i) / S]) as [string, string, number], ...(stays ? {} : { via: ['r'] }), tone: r.lost && stays ? ('bad' as const) : undefined }] : []),
          ...(k < run.length ? [{ id: `p${k + 1}.${i}`, at: [`s${i}`, 'r', 0.15] as [string, string, number] }] : []),
        ]
      }) }
    }
    const table = (k: number): Panel => ({ kind: 'table', id: 't', cols: ['Round', 'Sent', 'Lost', 'New data'], rows: run.slice(0, k).map((r, i) => ({ id: `r${i}`, cells: [String(i + 1), String(r.sent), String(r.lost), String(r.useful)], tone: now(i === k - 1) })) })
    const n = net('Everybody sends as fast as they can')
    n.step(`${S} laptop${S > 1 ? 's' : ''}, one narrow link`, `Each sends ${each} new packets per round, and repeats what has not arrived. The router passes on ${carry} per round and has room for ${room} more to wait.`, [map(0), table(0)])
    run.forEach((r, i) => n.step(r.useful < carry && S * each > carry ? `Round ${i + 1}: only ${r.useful} new packets get through` : `Round ${i + 1}: ${r.useful} new packets get through`, r.repeats && r.useful < r.passed ? `${r.passed} pass the link, but ${r.passed - r.useful} are copies that the server has already. The link is full of repeats.` : r.lost ? `${r.sent} come in. The waiting room is full, and ${r.lost} are thrown away. They will all be sent again.` : r.waiting ? `More came than the link carries: ${r.waiting} wait. The senders hear nothing and will send them again.` : 'The link carries everything. Nobody has to wait.', [map(i + 1), table(i + 1)], i === run.length - 1 ? { result: S * each > carry ? `Sent ${r.sent}, new data ${r.useful}` : 'No jam' } : {}))
    return n.done()
  },
})

/* ------------------------------------------- the receiver, or the network */

export const narrow: View = view<{ net: number; app: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'net', label: 'Network carries', min: 2, max: 12, value: d.net }, { kind: 'number', key: 'app', label: 'Receiver takes', min: 2, max: 12, value: d.app }]),
  make: (d, input) => {
    const N = Number(input.net ?? d.net)
    const A = Number(input.app ?? d.app)
    const small = Math.min(N, A)
    const map = (hot: 'r' | 'b' | null): Panel => ({ kind: 'map', id: 'map', nodes: [
      { id: 'a', part: 'laptop', name: 'Sender', at: [0, 0] },
      { id: 'r', part: 'router', name: 'Router', note: `${N} per RTT`, at: [1, 0], tone: now(hot === 'r') },
      { id: 'b', part: 'phone', name: 'Receiver', note: `${A} per RTT`, at: [2, 0], tone: now(hot === 'b') },
    ], links: [{ a: 'a', b: 'r' }, { a: 'r', b: 'b' }] })
    const line = (k: number, last = false): LinePanel => ({ kind: 'line', id: 'line', max: 12, ticks: [{ at: 0, label: '0' }, { at: small, label: String(small) }], rows: [
      { id: 'app', name: 'rwnd', bars: k >= 1 ? [{ id: 'app', from: 0, to: A, label: `receiver: ${A}`, tag: String(A), tone: k === 1 ? 'now' : 'done' }] : [] },
      { id: 'net', name: 'cwnd', bars: k >= 2 ? [{ id: 'net', from: 0, to: N, label: `network: ${N}`, tag: String(N), tone: k === 2 ? 'now' : 'done' }] : [] },
      { id: 'out', name: 'Sent', bars: last ? [{ id: 'out', from: 0, to: small, label: `${small} per RTT`, tag: String(small), tone: 'now' }] : [] },
    ] })
    const n = net('Two narrow places')
    n.step('A path with two limits', 'A router in the middle can pass on only so many segments in a round trip. The program at the end can read only so many.', [map(null), line(0)])
    n.step('The receiver says its limit', `Its free room stands in every ACK: rwnd = ${A} segments. Obeying it is flow control.`, [map('b'), line(1)])
    n.step('The network says nothing', `No router tells the sender that ${N} is the limit. The sender has to find it out: it sends more and more until something is lost. Its guess is cwnd, and this is congestion control.`, [map('r'), line(2)])
    n.step(`The smaller one decides: ${small}`, N < A ? 'Here the network is the narrow place. A large buffer at the receiver does not help.' : N > A ? 'Here the receiver is the narrow place. A faster network does not help.' : 'Both allow the same.', [map(N < A ? 'r' : N > A ? 'b' : null), line(3, true)], { result: `${small} segments per RTT` })
    return n.done()
  },
})

/* ----------------------------------------------------------- ACK by ACK */

export const grow: View = view<{ mode?: 'slow' | 'avoid'; start?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'mode', label: 'Phase', options: [['slow', 'slow start'], ['avoid', 'congestion avoidance']], value: d.mode ?? 'slow' }]),
  make: (d, input) => {
    const slow = (input.mode ?? d.mode ?? 'slow') === 'slow'
    const start = d.start ?? (slow ? 1 : 4)
    const [HALF, GAP] = [50, 8]
    const laps = slow ? (start === 1 ? 3 : 2) : 1
    const sends: Send[] = []
    const acks: { at: number; lap: number; cwnd: number; w: number }[] = []
    let w = start
    let free = 0
    let queue = Array.from({ length: start }, (_, i) => i * GAP)
    let k = 0
    for (let lap = 0; lap <= laps; lap++) {
      const next: number[] = []
      const w0 = w
      let extra = w
      for (const at of queue) {
        k++
        sends.push({ id: `d${k}`, from: 's', to: 'r', at, tt: 0, tp: HALF, name: String(k), layer: 'transport' })
        if (lap === laps) continue
        sends.push({ id: `a${k}`, from: 'r', to: 's', at: at + HALF, tt: 0, tp: HALF, name: '', layer: 'transport' })
        const t = at + 2 * HALF
        w = slow ? w + 1 : w + 1 / w0
        if (Math.abs(w - Math.round(w)) < 1e-9) w = Math.round(w)
        acks.push({ at: t, lap: lap + 1, cwnd: w, w: w0 })
        const count = 1 + Math.floor(w) - Math.floor(extra)
        extra = w
        for (let i = 0; i < count; i++) {
          free = Math.max(free, t)
          next.push(free)
          free += GAP
        }
      }
      queue = next
    }
    const end = Math.max(...sends.filter((s) => s.from === 's').map((s) => s.at)) + 14
    const panels = (t: number, upto: number): Panel[] => [
      { kind: 'time', id: 'wire', span: end, now: t, unit: '', lanes: [{ id: 's', name: 'Sender', x: 0 }, { id: 'r', name: 'Receiver', x: HALF }], sends },
      { kind: 'table', id: 't', beside: true, cols: ['ACK', 'adds', 'cwnd'], rows: acks.slice(0, upto).map((a, i) => ({ id: `r${i}`, cells: [String(i + 1), slow ? '1' : `1/${a.w}`, r2(a.cwnd)], tone: now(i === upto - 1) })) },
    ]
    const n = net(slow ? 'Slow start, ACK by ACK' : 'Congestion avoidance, ACK by ACK')
    n.step(`cwnd = ${start}: ${start === 1 ? 'one segment leaves' : `${start} segments leave`}`, 'More is not allowed until an ACK comes.', panels((start - 1) * GAP + 6, 0))
    if (slow) {
      n.step(`The first ACK: cwnd = ${acks[0].cwnd}`, 'One segment is out of the network, and the window is one larger. So two segments may leave.', panels(acks[0].at + GAP + 2, 1))
      for (let lap = start === 1 ? 2 : 1; lap <= laps; lap++) {
        const last = acks.findLastIndex((a) => a.lap === lap)
        n.step(`${acks[last].w} ACKs: cwnd = ${acks[last].cwnd}`, `Each of the ${acks[last].w} ACKs lets two segments go. After the round trip the window is twice as large.`, panels(Math.min(end, acks[last].at + 2), last + 1), lap === laps ? { result: 'One more per ACK is twice as much per RTT' } : {})
      }
    } else {
      acks.forEach((a, i) => n.step(i === acks.length - 1 ? `The ${a.w}th slice: cwnd = ${a.cwnd}` : `ACK ${i + 1} adds 1/${a.w}`, i === acks.length - 1 ? 'The slices make one whole segment. Now one segment more may leave.' : i === 0 ? `Only a slice of a segment. One segment is out, one may leave.` : 'Another slice. Still no room for an extra segment.', panels(Math.min(end, a.at + (i === acks.length - 1 ? GAP + 2 : 2)), i + 1), i === acks.length - 1 ? { result: `${a.w} ACKs, one segment more per RTT` } : {}))
    }
    return n.done()
  },
})

/* --------------------------------------------------------- round by round */

interface Climb { n: number; start?: number; threshold?: number; cap?: number; events?: Record<string, Loss>; mss?: number; kind?: 'tahoe' | 'reno'; restart?: number; fixed?: boolean; controls?: boolean }
const cause = (a: Round | undefined, b: Round, cap: number, restart: number, kind: string): [short: string, why: string] => {
  if (!a) return ['start', 'The transfer begins.']
  if (a.event === 'timeout' || (a.event && kind === 'tahoe')) return [`back to ${restart}`, `${a.event === 'timeout' ? 'The timer ran out' : 'Three duplicates came'}: ssthresh becomes half of ${a.window}, that is ${b.threshold}. The window starts again at ${restart}.`]
  if (a.event) return ['half', `Three duplicates came: ssthresh becomes half of ${a.window}, and the window goes on from there.`]
  if (b.window === cap) return ['rwnd', 'The advertised window does not allow more.']
  if (a.window < a.threshold) return 2 * a.window > b.threshold ? ['to ssthresh', `Twice ${a.window} would be ${2 * a.window}. But the doubling stops exactly at ssthresh.`] : ['× 2', b.window === b.threshold ? 'Doubled once more, and ssthresh is reached.' : 'Below ssthresh: every ACK adds one, so the window doubles.']
  return ['+ 1', 'At or above ssthresh: one segment more per round trip.']
}
export const climb: View = view<Climb>({
  problems: (d) => (d.n >= 2 && d.n <= 13 ? [] : ['n must be 2 to 13 rounds']),
  controls: (d) => (d.fixed ? [] : [
    { kind: 'number', key: 'threshold', label: 'ssthresh', min: 2, max: 16, value: d.threshold ?? 8 },
    { kind: 'choice', key: 'loss', label: 'Loss', options: [['none', 'none'], ['timeout', 'timeout'], ['dup3', 'three duplicates']], value: Object.values(d.events ?? {})[0] ?? 'none' },
    { kind: 'number', key: 'at', label: 'in round', min: 3, max: d.n - 2, value: Number(Object.keys(d.events ?? {})[0] ?? 7) },
  ]),
  make: (d, input) => {
    const { n: N, start = 1, cap = Infinity, mss, kind = 'reno', restart = 1 } = d
    const threshold = Number(input.threshold ?? d.threshold ?? Infinity)
    const loss = input.loss
    const events: Record<number, Loss> = d.fixed || !loss ? (d.events ?? {}) : loss === 'none' ? {} : { [Number(input.at ?? Object.keys(d.events ?? {})[0] ?? 7)]: loss as Loss }
    const run = rounds(N, { start, threshold, cap, events, kind, restart })
    const u = mss ?? 1
    const unit = mss ? 'KB' : 'MSS'
    const top = Math.max(...run.map((r) => r.window), ...run.filter((r) => Number.isFinite(r.threshold)).map((r) => r.threshold)) * u
    const yMax = Math.ceil(top / 4 + 0.25) * 4
    const plot = (k: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'round', min: 1, max: N, ticks: run.map((r) => r.round).filter((r) => r % 2 === 1) }, y: { label: `cwnd, ${unit}`, min: 0, max: yMax, ticks: [0, yMax / 2, yMax] },
      lines: [{ id: 'w', points: run.slice(0, k).map((r) => [r.round, r.window * u] as [number, number]) }],
      points: run.slice(0, k).map((r, i) => ({ id: `p${i}`, x: r.round, y: r.window * u, tone: r.event ? ('bad' as const) : i === k - 1 ? ('now' as const) : undefined })),
      marks: Number.isFinite(run[k - 1].threshold) ? [{ id: 'th', axis: 'y', at: run[k - 1].threshold * u, label: 'ssthresh' }] : [],
    })
    const table = (k: number): Panel => ({ kind: 'table', id: 't', beside: true, cols: ['Round', `cwnd, ${unit}`, 'Why'], rows: run.slice(Math.max(0, k - 6), k).map((r) => ({ id: `r${r.round}`, cells: [String(r.round), String(r.window * u), cause(run[r.round - 2], r, cap, restart, kind)[0]], tone: now(r.round === k) })) })
    const n = net('The window, round by round')
    run.forEach((r, i) => {
      const [, why] = cause(run[i - 1], r, cap, restart, kind)
      const lost = r.event ? ` In this round ${r.event === 'timeout' ? 'a loss is found by the timer' : 'a loss brings three duplicates'}.` : ''
      n.step(`Round ${r.round}: ${r.window * u} ${unit}`, `${why}${lost}`, [plot(i + 1), table(i + 1)], i === N - 1 ? { result: `Round ${N}: ${r.window * u} ${unit}` } : {})
    })
    return n.done()
  },
})

/* ------------------------------------------------ which round, which segment */

export const ladder: View = view<{ k: number; rows?: number; fixed?: boolean }>({
  problems: (d) => (d.k >= 1 && d.k <= 100000 ? [] : ['k out of range']),
  controls: (d) => (d.fixed || d.k > 31 ? [] : [{ kind: 'number', key: 'k', label: 'Segment', min: 1, max: 15, value: d.k }]),
  make: (d, input) => {
    const k = Number(input.k ?? d.k)
    const hit = Math.floor(Math.log2(k)) + 1
    const small = d.k <= 31
    const all = small ? Math.max(hit, 4) : hit
    const list = Array.from({ length: all }, (_, i) => i + 1)
    const show = small ? list : list.filter((r) => r <= 3 || r >= all - 1)
    const first = (r: number) => 2 ** (r - 1)
    const last = (r: number) => 2 ** r - 1
    const table = (upto: number, found = false): Panel => ({ kind: 'table', id: 't', cols: ['Round', 'Segments', 'Sent so far'], rows: show.slice(0, upto).map((r, i) => ({ id: `r${r}`, cells: [String(r), first(r) === last(r) ? '1' : `${first(r)} – ${last(r)}`, String(last(r))], tone: now(found ? r === hit : i === upto - 1) })) })
    const bits = (upto: number, found = false): Panel[] => (small ? [{ kind: 'bits', id: 'b', wrap: 16, rows: list.map((r) => ({ id: `r${r}`, cells: Array.from({ length: first(r) }, (_, i) => ({ v: r <= upto ? String(first(r) + i) : '', tone: (found && first(r) + i === k ? 'now' : r <= upto ? 'done' : 'gone') as Tone })) })) }] : [])
    const n = net('In which round does a segment leave?')
    show.forEach((r, i) => n.step(r > 3 && !small && r - show[i - 1] > 1 ? `… up to round ${r}` : `Round ${r}: ${first(r)} segment${r > 1 ? 's' : ''}`, i === 0 ? 'Slow start from one segment.' : `The window doubles. The last segment of this round is number ${last(r)}: one less than twice the ${first(r)} of the round.`, [...bits(r), table(i + 1), formula('f', String.raw`${r <= 4 ? list.slice(0, r).map(first).join(' + ') : String.raw`1 + 2 + \dots + ${first(r)}`} = 2^{${r}} - 1 = \now{${last(r)}}`)]))
    n.step(`Segment ${k} leaves in round ${hit}`, hit === 1 ? 'It is the very first one.' : `${last(hit - 1)} segments have left before this round, and ${last(hit)} after it. Round ${hit} starts ${hit - 1} RTT${hit > 2 ? 's' : ''} after the first segment.`, [...bits(all, true), table(show.length, true), formula('f', String.raw`2^{${hit - 1}} \le ${k} < 2^{${hit}}`)], { result: `Round ${hit}, at ${hit - 1} RTT` })
    return n.done()
  },
})

/* ---------------------------------------------------------- Tahoe and Reno */

export const two: View = view<{ n?: number; threshold?: number; loss?: Loss; at?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'loss', label: 'Loss', options: [['dup3', 'three duplicates'], ['timeout', 'timeout']], value: d.loss ?? 'dup3' }, { kind: 'number', key: 'at', label: 'in round', min: 3, max: 9, value: d.at ?? 7 }]),
  make: (d, input) => {
    const N = d.n ?? 15
    const loss = (input.loss ?? d.loss ?? 'dup3') as Loss
    const at = Number(input.at ?? d.at ?? 7)
    const o = { threshold: d.threshold ?? 8, events: { [at]: loss } }
    const [tahoe, reno] = [rounds(N, { ...o, kind: 'tahoe' }), rounds(N, { ...o, kind: 'reno' })]
    const top = Math.max(...reno.map((r) => r.window), ...tahoe.map((r) => r.window))
    const same = loss === 'timeout'
    const pts = (run: Round[], k: number) => run.slice(0, k).map((r) => [r.round, r.window] as [number, number])
    const plot = (k: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'round', min: 1, max: N, ticks: [1, at, N] }, y: { label: 'cwnd, MSS', min: 0, max: top + 2, ticks: [0, tahoe[at].threshold, tahoe[at - 1].window] },
      lines: k <= at ? [{ id: 'reno', name: 'both', points: pts(reno, k) }] : same ? [{ id: 'reno', name: 'both', points: pts(reno, k) }] : [{ id: 'reno', name: 'Reno', points: pts(reno, k) }, { id: 'tahoe', name: 'Tahoe', points: pts(tahoe, k).slice(at - 1), dash: true, tone: 'now' }],
      points: k >= at ? [{ id: 'loss', x: at, y: reno[at - 1].window, tone: 'bad' }] : [],
    })
    const table = (k: number): Panel => ({ kind: 'table', id: 't', beside: true, cols: ['Round', 'Tahoe', 'Reno'], rows: tahoe.slice(Math.max(0, Math.min(at - 1, k - 5)), k).slice(0, 7).map((r) => ({ id: `r${r.round}`, cells: [String(r.round), String(r.window), String(reno[r.round - 1].window)], tones: [undefined, ...(r.window !== reno[r.round - 1].window ? (['now', 'now'] as const) : [])] })) })
    const n = net('Tahoe and Reno')
    const w = reno[at - 1].window
    const half = reno[at].threshold
    n.step('The same climb', `Up to round ${at} there is no difference: doubling up to ssthresh, then one more per round.`, [plot(at - 1), table(at - 1)])
    n.step(`Round ${at}: a loss at ${w}`, loss === 'dup3' ? 'Three duplicates: some later segments did arrive, so the network still carries something.' : 'The timer: nothing came back at all.', [plot(at), table(at)])
    n.step(`ssthresh becomes ${half} in both`, `Half of the window at the loss. ${same ? 'After a timeout both start again at 1.' : `Tahoe starts again at 1. Reno goes on at ${half}.`}`, [plot(at + 1), table(at + 1)])
    n.step(same ? 'They stay together' : 'Reno is ahead', same ? 'A timeout is the strong sign, and both obey it in the same way.' : `Tahoe needs some rounds of slow start to come back to ${half}. Reno adds one per round all the time.`, [plot(N), table(N)], { result: `Round ${N}: Tahoe ${tahoe[N - 1].window}, Reno ${reno[N - 1].window}` })
    return n.done()
  },
})

/* ------------------------------------------------------------ one tooth */

export const tooth: View = view<{ window: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'w', label: 'Window at the loss', min: 8, max: 32, step: 4, value: d.window }]),
  make: (d, input) => {
    const W = Number(input.w ?? d.window)
    const half = W / 2
    const seg = (3 * W * W) / 8
    const plot = (stage: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'round trips', min: 0, max: 3 * half, ticks: [0, half, W, 3 * half] }, y: { label: 'cwnd, MSS', min: 0, max: W * 1.15, ticks: [0, half, W] },
      lines: [0, 1, 2].filter((i) => stage > 0 || i < 3).flatMap((i) => [{ id: `up${i}`, points: [[i * half, half], [(i + 1) * half, W]] as [number, number][], tone: stage > 0 && i === 1 ? ('now' as const) : undefined }, ...(i < 2 ? [{ id: `down${i}`, points: [[(i + 1) * half, W], [(i + 1) * half, half]] as [number, number][] }] : [])]),
      marks: stage >= 2 ? [{ id: 'avg', axis: 'y', at: 0.75 * W, label: 'average', tone: 'now' }] : [],
    })
    const n = net('One tooth of the saw')
    n.step(`Up to ${W}, down to ${half}, up again`, 'A long transfer loses one segment each time the window reaches the limit. Three duplicates halve it, and it climbs by one per round trip.', [plot(0), formula('f', String.raw`W = ${W}`)])
    n.step(`One tooth lasts ${half} round trips`, `From ${half} to ${W} it is ${half} steps, and each takes one RTT.`, [plot(1), formula('f', String.raw`W - \frac{W}{2} = \frac{W}{2} = \now{${half}}\ \text{RTT}`)])
    n.step(`The average window is ${r2(0.75 * W)}`, 'The line climbs evenly, so the average lies in the middle between bottom and top. What is too much on the right fills what is missing on the left.', [plot(2), formula('f', String.raw`\frac{1}{2}\left(\frac{W}{2} + W\right) = \now{\frac{3W}{4}}`)])
    n.step('So the average speed', 'One window per round trip.', [plot(2), formula('f', String.raw`\text{throughput} = \frac{3}{4} \cdot \frac{W}{\text{RTT}}`)])
    n.step(`One tooth carries ${r2(seg)} segments`, 'The average window times the number of round trips.', [plot(2), formula('f', String.raw`\frac{3W}{4} \cdot \frac{W}{2} = \frac{3W^2}{8} = \now{${r2(seg)}}`)])
    n.step(`One of them is lost: p = 1/${r2(seg)}`, 'That gives the share of lost segments. Solved for W, it tells how large the window can become with this loss.', [plot(2), formula('f', String.raw`p = \frac{8}{3W^2} \;\Rightarrow\; W = \sqrt{\frac{8}{3p}}`)])
    n.step('Speed from the loss rate', 'Put this W into the average speed. Four times the loss means half the speed.', [plot(2), formula('f', String.raw`\frac{3}{4}\sqrt{\frac{8}{3p}} = \sqrt{\frac{3}{2p}} \approx \frac{1.22}{\sqrt{p}}`, String.raw`\text{throughput} \approx \now{\frac{1.22 \cdot \text{MSS}}{\text{RTT}\sqrt{p}}}`)], { result: `Average ${r2(0.75 * W)} MSS per RTT` })
    return n.done()
  },
})

/* ------------------------------------------------------------- two flows */

export const fair: View = view<{ total: number; x: number; y: number; losses?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'x', label: 'Flow A starts at', min: 0, max: d.total / 2, step: d.total / 20, value: d.x }]),
  make: (d, input) => {
    const T = d.total
    let x = Number(input.x ?? d.x)
    let y = Math.min(d.y, T - x)
    const losses = d.losses ?? 3
    const path: { p: [number, number]; cut?: boolean }[] = [{ p: [x, y] }]
    for (let i = 0; i < losses; i++) {
      const add = (T - x - y) / 2
      ;[x, y] = [x + add, y + add]
      path.push({ p: [x, y] })
      ;[x, y] = [x / 2, y / 2]
      path.push({ p: [x, y], cut: true })
    }
    const plot = (k: number): PlotPanel => ({
      kind: 'plot', id: 'p', square: true, x: { label: 'flow A', min: 0, max: T, ticks: [0, T / 2, T] }, y: { label: 'flow B', min: 0, max: T, ticks: [0, T / 2, T] },
      lines: [
        { id: 'full', points: [[0, T], [T, 0]], tone: 'gone' }, { id: 'equal', points: [[0, 0], [T, T]], dash: true, tone: 'seen' },
        ...path.slice(1, k + 1).map((s, i) => ({ id: `s${i}`, points: [path[i].p, s.p], tone: i === k - 1 ? ('now' as const) : undefined })),
      ],
      points: [{ id: 'at', x: path[k].p[0], y: path[k].p[1], tone: 'now' }],
    })
    const table = (k: number): Panel => ({ kind: 'table', id: 't', beside: true, cols: ['', 'A', 'B', 'B − A'], rows: path.slice(0, k + 1).map((s, i) => ({ id: `r${i}`, cells: [i === 0 ? 'start' : s.cut ? 'halved' : 'link full', r2(s.p[0]), r2(s.p[1]), r2(s.p[1] - s.p[0])], tone: now(i === k) })) })
    const n = net('Two flows on one link')
    n.step('One point is both speeds', `A to the right, B upwards. On the falling line the link of ${T} is full. On the dashed line both have the same.`, [plot(0), table(0)])
    path.slice(1).forEach((s, i) => {
      const diff = s.p[1] - s.p[0]
      n.step(s.cut ? 'Loss: both halve' : 'Both add the same', s.cut ? `Halfway to the corner. The difference is halved as well: ${r2(Math.abs(diff))}.` : `The point climbs by the same amount in both directions. The difference stays ${r2(Math.abs(diff))}.`, [plot(i + 1), table(i + 1)], i === path.length - 2 ? { result: `Difference: ${r2(Math.abs(path[0].p[1] - path[0].p[0]))} → ${r2(Math.abs(diff))}` } : {})
    })
    return n.done()
  },
})

/* --------------------------------------------------------------- buckets */

interface Bucket { capacity: number; fill: number; peak: number; data?: number; unit?: string; fixed?: boolean }
const bucketProblems = (d: Bucket) => (d.peak > d.fill && d.capacity > 0 ? [] : ['the peak must be higher than the fill rate'])
export const burst: View = view<Bucket>({
  problems: bucketProblems,
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'capacity', label: 'Bucket', min: d.capacity / 4, max: d.capacity * 2, step: d.capacity / 4, value: d.capacity }, { kind: 'number', key: 'fill', label: 'Tokens per second', min: d.fill / 2, max: (d.fill + d.peak) / 2, step: d.fill / 2, value: d.fill }]),
  make: (d, input) => {
    const C = Number(input.capacity ?? d.capacity)
    const p = Number(input.fill ?? d.fill)
    const M = d.peak
    const u = d.unit ?? 'Mbit'
    const S = C / (M - p)
    const line = (t: number, on = true): LinePanel => ({ kind: 'line', id: 'l', max: M * S * 1.02, ticks: [{ at: 0, label: '0' }, ...(t ? [{ at: M * t, label: `${r2(M * t)} ${u}` }] : [])], rows: [
      { id: 'in', name: 'Tokens', bars: [{ id: 'c', from: 0, to: C, label: `bucket ${r2(C)}`, tag: 'C', tone: 'done' }, ...(t && p ? [{ id: 'r', from: C, to: C + p * t, label: `dripped in ${r2(p * t)}`, tag: '', tone: 'seen' as const }] : [])] },
      { id: 'out', name: 'Sent', bars: t && on ? [{ id: 'm', from: 0, to: M * t, label: `${r2(M * t)}`, tag: '', tone: 'now' }] : [] },
    ] })
    const n = net('How long at full speed?')
    n.step('The bucket is full', `One token pays for one unit of data. ${r2(C)} ${u} of tokens lie ready.`, [line(0), formula('f', String.raw`C = ${r2(C)}, \quad \rho = ${r2(p)}, \quad M = ${r2(M)}`)])
    n.step(`After ${r2(S / 2)} s`, `Sent at the peak: ${r2((M * S) / 2)}. In the same time ${r2((p * S) / 2)} dripped in, so the bucket is not empty yet: ${r2(C + ((p - M) * S) / 2)} is left.`, [line(S / 2), formula('f', String.raw`\text{left} = C + \rho t - M t = \now{${r2(C + ((p - M) * S) / 2)}}`)])
    n.step(`After ${r2(S)} s: empty`, 'All that lay ready and all that dripped in has been sent. Both bars are equally long.', [line(S), formula('f', String.raw`M \cdot S = C + \rho \cdot S`)])
    n.step('Solve for the time', 'The level falls by M − ρ in each second. So the drip makes the burst longer than C / M.', [line(S), formula('f', String.raw`S = \frac{C}{M - \rho} = \frac{${r2(C)}}{${r2(M)} - ${r2(p)}} = \now{${r2(S)}\text{ s}}`)], { result: `${r2(S)} s at full speed` })
    return n.done()
  },
})

export const output: View = view<Bucket>({
  problems: (d) => [...bucketProblems(d), ...(d.data ? [] : ['data is missing'])],
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'data', label: `Data`, min: Math.max(1, Math.round(d.data! / 4)), max: d.data! * 2, value: d.data! }]),
  make: (d, input) => {
    const { capacity: C, fill: p, peak: M } = d
    const D = Number(input.data ?? d.data)
    const u = d.unit ?? 'MB'
    const { burst: S, total: T } = tokenBucket(C, p, M, D)
    const inside = S === T
    const max = Math.max(T, tokenBucket(C, p, M, d.data!).total) * 1.1
    const plot = (stage: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'seconds', min: 0, max, ticks: [0, ...(stage >= 1 && S > max * 0.06 ? [Number(r2(S))] : []), ...(stage >= 2 || inside ? [Number(r2(T))] : [])] }, y: { label: `${u} per s`, min: 0, max: M * 1.15, ticks: [0, p, M] },
      lines: [
        ...(stage >= 1 ? [{ id: 'a', points: [[0, 0], [0, M], [S, M], [S, 0]] as [number, number][], tone: now(stage === 1) }] : []),
        ...(stage >= 2 && !inside ? [{ id: 'b', points: [[S, 0], [S, p], [T, p], [T, 0]] as [number, number][], tone: now(stage === 2) }] : []),
      ],
    })
    const n = net('How long for all the data?')
    n.step(`${r2(D)} ${u} are waiting`, `Speed upwards, time to the right. The area under the line is the data sent, and it must become ${r2(D)}.`, [plot(0), formula('f', String.raw`C = ${C}, \quad \rho = ${p}, \quad M = ${M}`)])
    if (inside) n.step('All of it fits into the burst', `The bucket would last for ${r2((C / (M - p)) * M)} ${u}. So the slow part never comes.`, [plot(1), formula('f', String.raw`T = \frac{D}{M} = \frac{${r2(D)}}{${M}} = \now{${r2(T)}\text{ s}}`)], { result: `${r2(T)} s` })
    else {
      n.step(`The burst: ${r2(S)} s at the peak`, 'A tall and short block, until the bucket is empty.', [plot(1), formula('f', String.raw`S = \frac{C}{M - \rho} = ${r2(S)}\text{ s}`, String.raw`M \cdot S = \now{${r2(M * S)}}`)])
      n.step('Then only what drips in', `${r2(D - M * S)} ${u} are left, and they leave at the fill rate: a low and long block.`, [plot(2), formula('f', String.raw`\frac{D - M S}{\rho} = \frac{${r2(D - M * S)}}{${p}} = \now{${r2(T - S)}\text{ s}}`)])
      n.step(`Together ${r2(T)} s`, 'There is a shorter way: the full bucket pays for C, the drip must pay for the rest.', [plot(3), formula('f', String.raw`T = S + \frac{D - MS}{\rho} = \frac{D - C}{\rho} = \now{${r2(T)}\text{ s}}`)], { result: `${r2(T)} s` })
    }
    return n.done()
  },
})

export const most: View = view<Bucket & { time: number }>({
  problems: bucketProblems,
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 't', label: 'Interval, s', min: 1, max: Math.max(4, Math.round(d.time * 2)), value: d.time }]),
  make: (d, input) => {
    const { capacity: C, fill: p, peak: M } = d
    const t = Number(input.t ?? d.time)
    const u = d.unit ?? 'MB'
    const S = C / (M - p)
    const end = Math.max(4, Math.round(d.time * 2))
    const top = (C + p * end) * 1.1
    const best = Math.min(M * t, C + p * t)
    const plot = (stage: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'seconds', min: 0, max: end, ticks: [0, end / 2, end] }, y: { label: u, min: 0, max: top, ticks: [0, C] },
      lines: [{ id: 'm', name: 'M t', points: [[0, 0], [Math.min(end, top / M), Math.min(top, M * end)]], tone: now(stage === 0) }, ...(stage >= 1 ? [{ id: 'c', name: 'C + ρ t', points: [[0, C], [end, C + p * end]] as [number, number][], tone: now(stage === 1) }] : [])],
      points: stage >= 3 ? [{ id: 'at', x: t, y: best, tone: 'now', ...(d.fixed ? {} : { drag: 't' }) }] : stage >= 2 ? [{ id: 'x', x: S, y: M * S, tone: 'now' }] : [],
    })
    const n = net('The most in any interval')
    n.step('The link allows M t', `More than ${M} ${u} per second never leaves.`, [plot(0), formula('f', String.raw`M t = ${M} t`)])
    n.step('The tokens allow C + ρ t', 'At best the bucket is full when the interval begins, and new tokens drip in all the time.', [plot(1), formula('f', String.raw`C + \rho t = ${C} + ${p} t`)])
    n.step(`They cross at ${r2(S)} s`, 'Before it the link is the limit, after it the tokens. This is the length of the burst.', [plot(2), formula('f', String.raw`M t = C + \rho t \;\Rightarrow\; t = \frac{C}{M - \rho}`)])
    n.step(`In ${r2(t)} s at most ${r2(best)} ${u}`, 'The lower one of the two lines counts.', [plot(3), formula('f', String.raw`\min(${r2(M * t)},\ ${r2(C + p * t)}) = \now{${r2(best)}}`)], { result: `${r2(best)} ${u}` })
    return n.done()
  },
})

export interface Tick { arrives: number; leaky: number; spill: number; token: number; level: number }
/** Whole seconds: data arrives, then leaves. The leaky bucket holds data (size), the token bucket holds tokens (size, full at first) and its data waits. */
export function buckets(arrivals: number[], size: number, rate: number): Tick[] {
  let [held, tokens, waiting] = [0, size, 0]
  return arrivals.map((arrives) => {
    const spill = Math.max(0, held + arrives - size)
    held = Math.min(size, held + arrives)
    const leaky = Math.min(rate, held)
    held -= leaky
    waiting += arrives
    const token = Math.min(waiting, tokens)
    waiting -= token
    tokens = Math.min(size, tokens - token + rate)
    return { arrives, leaky, spill, token, level: tokens }
  })
}
export const compare: View = view<{ arrivals: number[]; size: number; rate: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'size', label: 'Bucket', min: 2, max: 8, value: d.size }]),
  make: (d, input) => {
    const size = Number(input.size ?? d.size)
    const run = buckets(d.arrivals, size, d.rate)
    const top = Math.max(...d.arrivals, size) + 1
    const step = (f: (t: Tick) => number, k: number) => run.slice(0, k).flatMap((t, i) => [[i, f(t)], [i + 1, f(t)]] as [number, number][])
    const panels = (k: number): Panel[] => [
      { kind: 'plot', id: 'p', x: { label: 'seconds', min: 0, max: run.length, ticks: [0, ...run.map((_, i) => i + 1)] }, y: { label: 'out per second', min: 0, max: top, ticks: [...new Set([0, d.rate, size])].sort((a, b) => a - b) }, lines: k ? [{ id: 'leaky', name: 'leaky', points: step((t) => t.leaky, k) }, { id: 'token', name: 'token', points: step((t) => t.token, k), dash: true, tone: 'now' }] : [] },
      { kind: 'table', id: 't', beside: true, cols: ['Arrives', 'Leaky', 'Lost', 'Token'], rows: run.slice(0, k).map((t, i) => ({ id: `r${i}`, cells: [t.arrives, t.leaky, t.spill, t.token].map(String), tone: now(i === k - 1) })) },
    ]
    const n = net('The same data into both')
    n.step(`Size ${size}, rate ${d.rate} per second`, 'The leaky bucket holds data and lets it out evenly. The token bucket holds tokens and is full at the start; data waits outside for them.', panels(0))
    run.forEach((t, i) => {
      const parts = t.token > d.rate ? `The token bucket had saved up, so ${t.token} go at once. The leaky one lets out ${t.leaky}.` : t.token === t.leaky ? (t.token ? `Both let out ${t.token}.` : 'Nothing to send.') : `The leaky bucket lets out ${t.leaky}, the token bucket ${t.token}.`
      n.step(`Second ${i + 1}: ${t.arrives ? `${t.arrives} arrive` : 'nothing arrives'}`, `${parts}${t.spill ? ` ${t.spill} did not fit into the leaky bucket and are lost.` : ''}${!t.token && t.level > d.rate ? ' Tokens are saved for later.' : ''}`, panels(i + 1), i === run.length - 1 ? { result: `Most in one second: leaky ${Math.max(...run.map((r) => r.leaky))}, token ${Math.max(...run.map((r) => r.token))}` } : {})
    })
    return n.done()
  },
})
