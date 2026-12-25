/*
  Figures of loss and repair: three duplicates or the timer, statements about TCP held against a real run, the timeout built from
  samples, an ACK that could answer two copies, and how many round trips the repair of several losses takes.
*/
import { view, type View } from '../../compiler/view.ts'
import { net, type Panel, type PlotPanel, type Send, type TablePanel, type TimePanel, type Tone } from '../picture.ts'
import { Receiver, repairs, rto, transfer } from '../rules/tcp.ts'

const now = (on: boolean): Tone | undefined => (on ? 'now' : undefined)
const num = (n: number) => String(Math.round(n * 100) / 100)

/* --------------------------------------------- the timer, or three duplicates */

const [WAY, GAP] = [60, 12]
interface Ack { of: number; at: number; says: number; dup: number; lost: boolean }
export interface Burst { n: number; mss: number; data: { k: number; at: number; lost: boolean; again?: 'dup3' | 'timer' }[]; acks: Ack[]; again?: { at: number; why: 'dup3' | 'timer'; since: number } }
/** A window of n segments sent at once, one of them or one ACK lost. Nothing new is sent, so that only the repair is seen. */
export function burst(n: number, lost: string, timer: number, mss = 1000): Burst {
  const [kind, which] = [lost[0], Number(lost.slice(1))]
  const data: Burst['data'] = Array.from({ length: n }, (_, i) => ({ k: i + 1, at: i * GAP, lost: kind === 's' && which === i + 1 }))
  const rx = new Receiver(1)
  const acks: Ack[] = []
  for (const d of data) if (!d.lost) acks.push({ of: d.k, at: d.at + 2 * WAY, says: rx.get(1 + (d.k - 1) * mss, mss), dup: 0, lost: kind === 'a' && which === d.k })
  let [top, dups, since] = [1, 0, 0]
  let again: Burst['again']
  for (const a of acks.filter((x) => !x.lost)) {
    if (a.says > top) [top, dups, since] = [a.says, 0, a.at]
    else if (++dups === 3) again = { at: a.at, why: 'dup3', since: a.at }
    a.dup = dups
  }
  if (!again && top < 1 + n * mss) again = { at: since + timer, why: 'timer', since }
  if (again) {
    const k = (top - 1) / mss + 1
    data.push({ k, at: again.at, lost: false, again: again.why })
    acks.push({ of: k, at: again.at + 2 * WAY, says: rx.get(top, mss), dup: 0, lost: false })
  }
  return { n, mss, data, acks, again }
}
export const repair: View = view<{ lost?: string; fixed?: boolean; n?: number }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'lost', label: 'Lost is', options: [...Array.from({ length: d.n ?? 6 }, (_, i): [string, string] => [`s${i + 1}`, `segment ${i + 1}`]), ['a2', 'the ACK for 2']], value: d.lost ?? 's2' }]),
  make: (d, input) => {
    const n = d.n ?? 6
    const lost = input.lost ?? d.lost ?? 's2'
    const run = burst(n, lost, 260)
    const real = run.acks.filter((a) => !a.lost)
    const end = Math.max(...real.map((a) => a.at)) + 15
    const sends: Send[] = [
      ...run.data.map((s, i) => ({ id: `d${i}`, from: 's', to: 'r', at: s.at, tt: 0, tp: WAY, name: s.again ? `${s.k} again` : String(s.k), layer: 'transport' as const, ...(s.lost ? { lost: 0.5, tone: 'bad' as const } : s.again ? { tone: 'now' as const } : {}) })),
      ...run.acks.map((a, i) => ({ id: `a${i}`, from: 'r', to: 's', at: a.at - WAY, tt: 0, tp: WAY, name: '', layer: 'transport' as const, ...(a.lost ? { lost: 0.5, tone: 'bad' as const } : {}) })),
    ]
    const panels = (t: number, upto: number, wait = false): Panel[] => [
      { kind: 'time', id: 'wire', span: end, now: t, unit: '', lanes: [{ id: 's', name: 'Sender', x: 0 }, { id: 'r', name: 'Receiver', x: WAY }], sends, braces: run.again?.why === 'timer' && t >= run.again.at ? [{ id: 'rto', lane: 's', from: run.again.since, to: run.again.at, label: 'RTO', side: 'left', tone: wait ? 'now' : undefined }] : [] } satisfies TimePanel,
      { kind: 'table', id: 'acks', beside: true, cols: ['ACK arrives', 'Duplicate'], rows: real.slice(0, upto).map((a, i) => ({ id: `r${i}`, cells: [String(a.says), a.dup ? `${a.dup}` : ''], tone: now(i === upto - 1 && !wait) })) } satisfies TablePanel,
    ]
    const N = net('Timer or duplicates?')
    const what = lost[0] === 's' ? `Segment ${lost.slice(1)} is lost on the way.` : `All segments arrive, but the ACK for segment ${lost.slice(1)} is lost.`
    N.step(`${n} segments leave together`, `Each has ${run.mss} bytes, the first one begins with byte 1. ${what} The sender cannot know that yet.`, panels((n - 1) * GAP + 6, 0))
    const first = real.filter((a) => !a.dup && !(run.again && a === real.at(-1)))
    if (first.length) {
      const last = first.at(-1)!
      const full = last.says > n * run.mss
      N.step(full ? `ACK ${last.says}: all of them` : `ACK ${last.says}: good so far`, full && lost[0] === 'a' ? `Nothing was sent again. The next ACK, for segment 3, already said more than the lost one. ACKs are cumulative.` : `Everything before byte ${last.says} is here. From now on this byte is missing.`, panels(last.at, first.length), full ? { result: 'A lost ACK is repaired by the next one' } : {})
    }
    const dups = real.filter((a) => a.dup)
    dups.forEach((a) => {
      const third = a.dup === 3
      if (a.dup > 3) return
      N.step(third ? 'Third duplicate: send again now' : `The same ACK again: duplicate ${a.dup}`, third ? `ACK ${a.says} has come four times in all. Three later segments arrived, so this one is hardly just late. The sender does not wait for the timer.` : a.dup === 1 ? `Segment ${a.of} arrived behind the hole, and the receiver repeats what it wants. It could still be a segment that was only overtaken.` : `Another one arrived behind the hole. Still not sure.`, panels(a.at, real.indexOf(a) + 1))
    })
    if (run.again) {
      const back = real.at(-1)!
      const count = Math.min(3, dups.length)
      if (run.again.why === 'timer') N.step(dups.length ? 'No more ACKs: only the timer is left' : 'Silence, then the timer', dups.length ? `${dups.length === 1 ? 'One duplicate is' : `${dups.length} duplicates are`} not enough. Nothing else can arrive, so the sender waits until its timer runs out.` : `${lost === 's1' ? '' : 'Nothing was sent behind the lost segment, so nothing could bring a duplicate. '}The sender waits until its timer runs out.`, panels(run.again.at, real.length - 1, true))
      N.step(`ACK ${back.says}`, `The hole is closed, and all that was kept behind it counts at once.`, panels(back.at, real.length), { result: run.again.why === 'dup3' ? `Repaired after ${count} duplicates, ${run.again.at + 2 * WAY - run.data[Number(lost.slice(1)) - 1].at} ms after it was sent` : `Repaired by the timer, ${run.again.at + 2 * WAY - run.data[Number(lost.slice(1)) - 1].at} ms after it was sent` })
    }
    return N.done()
  },
})

/* ------------------------------------------------- is this statement true? */

const RUN = transfer({ segments: 16, buffer: 6, lose: [6], nap: [300, 460] })
const FLOW = RUN.states.filter((s) => ['acked', 'opened', 'dup', 'dup3'].includes(s.event))
interface Claim { says: string; col: number; pick: () => string[][]; cols: string[]; hot: (r: string[], i: number, all: string[][]) => boolean; why: string; ends: string }
const CLAIMS: Record<string, Claim> = {
  one: {
    says: 'The next segment has the sequence number m + 1', cols: ['Segment', 'SEQ', 'Data'], col: 1,
    pick: () => RUN.wires.filter((w) => w.kind === 'data' && !w.again).slice(0, 4).map((w) => [String(w.segment), String(w.seq), `${RUN.options.mss}`]), hot: (_, i) => i > 0,
    why: `Each number is ${RUN.options.mss} more than the one before, because the segment before it had ${RUN.options.mss} bytes. It would be m + 1 only for segments with one byte.`, ends: 'False',
  },
  window: {
    says: 'The advertised window never changes', cols: ['Time', 'Advertised window'], col: 1,
    pick: () => { const seen: string[][] = []; for (const s of FLOW) if (seen.at(-1)?.[1] !== String(s.rwnd * RUN.options.mss)) seen.push([`${s.at} ms`, String(s.rwnd * RUN.options.mss)]); return seen.slice(0, 5) }, hot: (r, i, all) => i > 0 && r[1] !== all[i - 1][1],
    why: 'It is the free room at the receiver. While the program there does not read, the room shrinks; when it reads, the room grows.', ends: 'False',
  },
  flight: {
    says: 'Bytes in flight never exceed the advertised window', cols: ['Time', 'In flight', 'Window'], col: 1,
    pick: () => FLOW.filter((_, i) => i % 3 === 0).slice(0, 6).map((s) => [`${s.at} ms`, String((s.next - s.una) * RUN.options.mss), String(s.rwnd * RUN.options.mss)]), hot: (r) => Number(r[1]) <= Number(r[2]),
    why: 'The sender obeys the smaller of two windows, and this is one of them. So the first number is never larger than the second.', ends: 'True',
  },
  timeout: {
    says: 'The timeout is never below the estimated round trip time', cols: ['Sample', 'SRTT', 'RTO'], col: 2,
    pick: () => rto([100, 120, 90, 110, 100]).map((s) => [`${s.sample} ms`, `${num(Math.round(s.srtt * 10) / 10)}`, `${num(Math.round(s.rto * 10) / 10)}`]), hot: () => true,
    why: 'RTO is the estimate plus four times the deviation, and a deviation is never negative. A shorter timer would go off before the ACK can be here.', ends: 'True',
  },
  gbn: {
    says: 'TCP is Go-Back-N', cols: ['Question', 'Go-Back-N', 'TCP'], col: 2,
    pick: () => [['ACK covers', 'all before', 'all before'], ['After a hole', 'throws away', 'keeps'], ['Sent again', 'all from there', 'one segment']], hot: (r) => r[1] !== r[2],
    why: 'The cumulative ACK is the same. But a receiver normally keeps what comes behind a hole, and the sender repeats one segment. So it is a mixture of Go-Back-N and Selective Repeat.', ends: 'False',
  },
}
export const claims: View = view<{ claim?: string; only?: string[] }>({
  problems: (d) => ((d.only ?? []).concat(d.claim ?? []).every((c) => CLAIMS[c]) ? [] : ['an unknown statement']),
  controls: (d) => { const keys = d.only ?? Object.keys(CLAIMS); return keys.length > 1 ? [{ kind: 'choice', key: 'claim', label: 'Statement', options: keys.map((k): [string, string] => [k, CLAIMS[k].says]), value: d.claim ?? keys[0] }] : [] },
  make: (d, input) => {
    const c = CLAIMS[input.claim ?? d.claim ?? d.only?.[0] ?? 'one']
    const rows = c.pick()
    const table = (k: number, judged: boolean): Panel => ({ kind: 'table', id: 't', cols: c.cols, rows: rows.slice(0, k).map((cells, i) => ({ id: `r${i}`, cells, tones: cells.map((_, j) => (judged && j === c.col && c.hot(cells, i, rows) ? (c.ends === 'True' ? ('done' as const) : ('bad' as const)) : undefined)), tone: undefined })) })
    const n = net('Is it true?')
    n.step(c.says, 'Do not trust the sound of it. Look at numbers of a run.', [table(1, false)])
    n.step('The run', c.ends === 'True' ? 'A single row against it would be enough to throw the statement away.' : 'One row that breaks the statement is enough.', [table(rows.length, false)])
    n.step(c.ends, c.why, [table(rows.length, true)], { result: c.ends })
    return n.done()
  },
})

/* ----------------------------------------------- the timeout from samples */

const SAMPLES = [100, 120, 110, 130, 105, 115]
export const timer: View = view<{ samples?: number[]; short?: boolean }>({
  controls: (d) => (d.short ? [] : [{ kind: 'number', key: 'jump', label: 'Last round trip, ms', min: 60, max: 400, step: 10, value: 220 }]),
  make: (d, input) => {
    const base = d.samples ?? SAMPLES
    const all = d.short ? base : [...base, Number(input.jump ?? 220)]
    const run = rto(all)
    const top = Math.ceil(Math.max(...run.map((s) => Math.max(s.rto, s.sample))) / 100) * 100
    const plot = (k: number, o: { avg?: number; out?: number } = {}): PlotPanel => ({
      kind: 'plot', id: 'plot', x: { label: 'Sample', min: 0.5, max: all.length + 0.5, ticks: all.map((_, i) => i + 1) }, y: { label: 'ms', min: 0, max: top, ticks: [0, top / 2, top] },
      lines: [
        { id: 'srtt', name: 'SRTT', points: run.slice(0, o.avg ?? k).map((s, i) => [i + 1, s.srtt] as [number, number]) },
        { id: 'rto', name: 'RTO', points: run.slice(0, o.out ?? k).map((s, i) => [i + 1, s.rto] as [number, number]), tone: 'now' },
      ],
      points: [...all.slice(0, k).map((y, i) => ({ id: `p${i}`, x: i + 1, y, tone: i === k - 1 && !(k === 1 && o.out !== 0) ? ('now' as const) : undefined })), ...(k === 1 && o.out !== 0 ? [{ id: 'first', x: 1, y: run[0].rto, label: 'RTO', tone: 'now' as const }] : [])],
    })
    const f = (...tex: string[]): Panel => ({ kind: 'formula', id: 'f', beside: true, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) })
    const [a, b] = run
    const off = Math.abs(a.srtt - b.sample)
    const n = net('How long to wait for an ACK?')
    n.step(`First sample: ${a.sample} ms`, `Nothing else is known, so it is the average. For the deviation take half of it, to be careful.`, [plot(1, { out: 0 }), f(String.raw`\text{SRTT} = R = ${a.srtt}`, String.raw`\text{RTTVAR} = \now{R / 2} = ${num(a.rttvar)}`)])
    n.step('The timeout: average plus a margin', `An ACK that is a little late is not lost. Four deviations of room let almost every ACK come in time.`, [plot(1), f(String.raw`\text{RTO} = \text{SRTT} + \now{4 \cdot \text{RTTVAR}}`, String.raw`= ${num(a.srtt)} + 4 \cdot ${num(a.rttvar)} = ${num(a.rto)}`)])
    n.step(`Second sample: ${b.sample} ms. How far off?`, `First the deviation, with the old average. A quarter of it is new, three quarters stay.`, [plot(2, { avg: 1, out: 1 }), f(String.raw`\text{RTTVAR} = \tfrac34 \cdot ${num(a.rttvar)} + \tfrac14 \cdot \now{|${num(a.srtt)} - ${b.sample}|}`, String.raw`= ${num(0.75 * a.rttvar)} + ${num(off / 4)} = ${num(b.rttvar)}`)])
    n.step('Then the average', 'One eighth is new, seven eighths stay. So one strange sample cannot move it far.', [plot(2, { out: 1 }), f(String.raw`\text{SRTT} = \tfrac78 \cdot ${num(a.srtt)} + \tfrac18 \cdot \now{${b.sample}}`, String.raw`= ${num(b.srtt)}`)])
    n.step('And the new timeout', `The samples lie close together, so the margin shrinks.`, [plot(2), f(String.raw`\text{RTO} = ${num(b.srtt)} + 4 \cdot ${num(b.rttvar)}`, String.raw`= ${num(b.rto)}`)], all.length === 2 ? { result: `RTO ${num(b.rto)} ms` } : {})
    if (all.length > 2) {
      const k = all.length - 1
      const [p, q] = [run[k - 1], run[k]]
      n.step('Steady samples, small margin', `After ${k} samples the timeout is down to ${num(Math.round(p.rto))} ms. The deviation follows the spread, not the average.`, [plot(k), f(String.raw`\text{RTO} = ${num(p.srtt)} + 4 \cdot ${num(p.rttvar)}`)])
      const in_ = q.sample <= p.rto
      n.step(in_ ? `${q.sample} ms: still in time` : `${q.sample} ms: the timer goes off too early`, in_ ? `The timeout stood at ${num(Math.round(p.rto))} ms. ${q.sample > 2 * p.srtt ? 'Twice the average' : 'The average alone'} would have been ${q.sample > p.srtt ? 'too short' : 'enough this time'}. The margin grows again now.` : `The timeout stood at ${num(Math.round(p.rto))} ms. The segment is sent a second time for nothing. After that the margin is wider.`, [plot(k + 1), f(String.raw`\text{RTO} = ${num(q.srtt)} + 4 \cdot ${num(q.rttvar)}`, String.raw`= ${num(q.rto)}`)], { result: `RTO ${num(Math.round(q.rto))} ms` })
    }
    return n.done()
  },
})

/** An ACK after a second copy fits both copies: no sample may be taken (Karn). */
export const karn: View = view<{ truth?: 'first' | 'second' }>({
  controls: (d) => [{ kind: 'choice', key: 'truth', label: 'What really happened', options: [['first', 'the first copy was only slow'], ['second', 'the first copy was lost']], value: d.truth ?? 'first' }],
  make: (d, input) => {
    const slow = (input.truth ?? d.truth ?? 'first') === 'first'
    const [RTO, back] = [150, slow ? 200 : 270]
    const sends: Send[] = [
      { id: 'one', from: 's', to: 'r', at: 0, tt: 0, tp: slow ? 140 : 60, name: 'segment', layer: 'transport', ...(slow ? {} : { lost: 0.6, tone: 'bad' as const }) },
      { id: 'two', from: 's', to: 'r', at: RTO, tt: 0, tp: 60, name: 'again', layer: 'transport' },
      { id: 'ack', from: 'r', to: 's', at: back - 60, tt: 0, tp: 60, name: 'ACK', layer: 'transport' },
    ]
    const panels = (t: number, rows: number, hot?: number): Panel[] => [
      { kind: 'time', id: 'wire', span: 300, now: t, unit: 'ms', lanes: [{ id: 's', name: 'Sender', x: 0 }, { id: 'r', name: 'Receiver', x: 60 }], sends, braces: rows > 0 ? [{ id: 'a', lane: 's', from: 0, to: back, label: 'long', side: 'left' as const, tone: now(hot === 0) }, ...(rows > 1 ? [{ id: 'b', lane: 's', from: RTO, to: back, label: 'short', side: 'right' as const, tone: now(hot === 1) }] : [])] : [] },
      { kind: 'table', id: 't', beside: true, cols: ['The ACK is for', 'Sample'], rows: [{ id: 'x', cells: ['the first copy', `${back} ms`], tone: now(hot === 0) }, { id: 'y', cells: ['the second copy', `${back - RTO} ms`], tone: now(hot === 1) }].slice(0, rows) },
    ]
    const n = net('Which copy does it answer?')
    n.step('The timer goes off', `No ACK after ${RTO} ms, so the same segment leaves again, with the same number.`, panels(RTO + 10, 0))
    n.step('An ACK arrives', 'It names the next byte wanted. It does not say which copy brought the bytes.', panels(back, 0))
    n.step('Counted from the first copy', slow ? 'That is what really happened here, but the sender cannot know it.' : `The first copy was lost, so ${back} ms would be far too long, and it contains the timeout itself.`, panels(back, 1, 0))
    n.step('Counted from the second copy', slow ? `The second copy has not even arrived. ${back - RTO} ms would be far too short, and the next timer would go off too early.` : 'That is what really happened here, but the sender cannot know it.', panels(back, 2, 1))
    n.step('So no sample at all', 'Segments that were sent twice are not measured. Instead the timeout is doubled each time it runs out, until an ACK comes for a segment that was sent once.', panels(back, 2), { result: 'Sent twice: no sample, RTO × 2' })
    return n.done()
  },
})

/* ---------------------------------------------- several losses in one window */

export const holes: View = view<{ losses?: number; n?: number }>({
  controls: (d) => [{ kind: 'choice', key: 'losses', label: 'Lost segments', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], value: String(d.losses ?? 3) }],
  make: (d, input) => {
    const m = Number(input.losses ?? d.losses ?? 3)
    const lost = [2, 4, 7, 9].slice(0, m)
    const size = d.n ?? 10
    const [plain, sack] = [repairs(lost, false), repairs(lost, true)]
    const row = (id: string, name: string, done: number[], hot: number[]) => ({ id, name, cells: Array.from({ length: size }, (_, i) => ({ v: String(i + 1), tone: (hot.includes(i + 1) ? 'now' : lost.includes(i + 1) && !done.includes(i + 1) ? 'gone' : 'done') as Tone })) })
    const panels = (r: number): Panel[] => [
      { kind: 'bits', id: 'b', rows: [row('plain', 'Plain', plain.slice(0, r).flat(), plain[r - 1] ?? []), row('sack', 'SACK', sack.slice(0, r).flat(), sack[r - 1] ?? [])] },
      { kind: 'table', id: 't', cols: ['Round trip', 'Plain TCP repeats', 'With SACK'], rows: plain.slice(0, r).map((p, i) => ({ id: `r${i}`, cells: [String(i + 1), p.join(', '), sack[i]?.join(', ') ?? 'done'], tone: now(i === r - 1) })) },
    ]
    const n = net('Several holes in one window')
    n.step(`${m === 1 ? 'One segment' : `${m} segments`} of ${size} ${m === 1 ? 'is' : 'are'} lost`, 'The plain ACK names only the first hole. What lies behind it stays unknown to the sender.', panels(0))
    plain.forEach((p, i) => n.step(i === 0 ? 'First round trip' : `Round trip ${i + 1}`, i === 0 ? (m === 1 ? 'With one hole there is no difference.' : `Plain: ${p[0]} is repeated, nothing else is known. SACK named all blocks that arrived, so the sender sees every hole and repeats ${lost.join(', ')} at once.`) : `Only the ACK after the last repair showed that ${p[0]} is missing too. SACK has nothing left to do.`, panels(i + 1), i === plain.length - 1 ? { result: `Plain: ${m} round trip${m > 1 ? 's' : ''}. SACK: 1` } : {}))
    return n.done()
  },
})
