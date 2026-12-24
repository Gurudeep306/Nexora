/*
  One link in the course's network, R1 to R2: the scenes of chapter 3. The map,
  the space-time picture and the windows show the same moment of the same run
  (rules/window.ts); formulas are put together from lengths marked on them.
*/
import { view, type Control, type Views } from '../../compiler/view.ts'
import { net, type BitsPanel, type Brace, type FormulaPanel, type MapPacket, type NetLesson, type Panel, type Send, type TablePanel, type TimePanel, type Tone } from '../picture.ts'
import { bitsFor, cycle, efficiency, run, windowFor, type Run, type Setup } from '../rules/window.ts'
import { LINKS, world } from '../world.ts'

/** The link of every scene: 2 Mbps and 10 ms, so a frame of 10,000 bits takes 5 ms and a = 2. */
export const LINK = LINKS.find((l) => l.a === 'r1' && l.b === 'r2')!
export const FRAME = 10_000

const tidy = (n: number, d = 3) => String(Number(n.toFixed(d)))
const percent = (x: number) => `${tidy(x * 100, 1)}%`
const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const range = (n: number, f = (i: number) => i) => Array.from({ length: n }, (_, i) => f(i))
export const counts = (text = '') => {
  if (/[^\d\s,]/.test(text)) throw new Error('Write which sendings are lost as numbers, such as 2 or 2, 5.')
  return [...new Set((text.match(/\d+/g) ?? []).map(Number))].filter((n) => n > 0)
}

const map = (packets: MapPacket[] = [], notes: { r1?: string; r2?: string } = {}) =>
  world({ only: ['r1', 'r2'], packets, notes, links: { 'r1>r2': { label: `${LINK.mbps} Mbps · ${LINK.ms} ms` } } })
const lanes = (x: { r1?: string; r2?: string } = {}) => [{ id: 'r1', name: 'R1', x: 0, note: x.r1 }, { id: 'r2', name: 'R2', x: 1, note: x.r2 }]
const formula = (...lines: [id: string, tex: string, tone?: Tone][]): FormulaPanel => ({ id: 'sum', kind: 'formula', lines: lines.map(([id, tex, tone]) => ({ id, tex, tone })) })

/* ------------------------------------------------- one cycle, the formula */

/** Sent at 0, answered at once: the cycle whose parts are the formula. */
function cycleScene(bits: number, tp: number): NetLesson {
  const tt = bits / (LINK.mbps * 1000)
  const total = tt + 2 * tp
  const a = tp / tt
  const eta = tt / total
  const n = net('One frame, one wait')
  const frame = (tone: Tone): Send => ({ id: 'f', from: 'r1', to: 'r2', at: 0, tt, tp, name: 'frame', layer: 'link', tone })
  const back = (tone: Tone): Send => ({ id: 'a', from: 'r2', to: 'r1', at: tt + tp, tt: 0, tp, name: 'ACK', tone })
  const time = (now: number, sends: Send[], braces: Brace[]): TimePanel => ({ id: 'time', kind: 'time', lanes: lanes(), span: total * 1.12, unit: 'ms', now, sends, braces })
  const B = (id: string, lane: string, from: number, to: number, label: string, tone?: Tone): Brace => ({ id, lane, from, to, label, tone, side: lane === 'r1' ? 'left' : 'right' })
  const link = (label: string) => world({ only: ['r1', 'r2'], links: { 'r1>r2': { label } }, packets: [] })
  const label = `${LINK.mbps} Mbps · ${tidy(tp)} ms`
  const at = (packets: MapPacket[]) => ({ ...link(label), packets })
  const Tt = (tone?: Tone) => B('tt', 'r1', 0, tt, 'Tt', tone)
  n.step('R1 pushes the frame out', `${bits} bits at ${LINK.mbps} Mbps take ${tidy(tt)} ms. This is the transmission delay Tt, and the only time in which R1 does useful work.`, [
    at([{ id: 'f', at: 'r1', name: 'frame', tone: 'now' }]),
    time(tt, [frame('now')], [Tt('now')]),
    formula(['eta', String.raw`\eta = \dfrac{\now{T_t}}{\text{whole cycle}}`]),
  ])
  n.step('The last bit crosses', `It needs ${tidy(tp)} ms for the link, however short the frame is. This is the propagation delay Tp. R2 can only check a frame that is all there.`, [
    at([{ id: 'f', at: ['r1', 'r2', 1], name: 'frame', tone: 'now' }]),
    time(tt + tp, [frame('now')], [Tt('done'), B('tp1', 'r1', tt, tt + tp, 'Tp', 'now')]),
    formula(['eta', String.raw`\eta = \dfrac{T_t}{T_t + \now{T_p} + \dots}`]),
  ])
  n.step('The ACK comes back', `R2 answers at once. The ACK is so short that its own Tt is left out here, but it needs the same ${tidy(tp)} ms for the way back.`, [
    at([{ id: 'a', at: ['r2', 'r1', 1], name: 'ACK', tone: 'now' }]),
    time(total, [frame('done'), back('now')], [Tt('done'), B('tp1', 'r1', tt, tt + tp, 'Tp', 'done'), B('tp2', 'r1', tt + tp, total, 'Tp', 'now')]),
    formula(['eta', String.raw`\eta = \dfrac{T_t}{T_t + T_p + \now{T_p}}`]),
  ])
  const all = [frame('done'), back('done')]
  n.step('Now the next frame may go', `One cycle is ${tidy(total)} ms long. R1 worked for ${tidy(tt)} ms of it and then stood still for two propagation delays.`, [
    at([{ id: 'f2', at: 'r1', name: 'next', tone: 'now' }]),
    time(total, all, [Tt('done'), B('idle', 'r1', tt, total, '2 Tp, idle', 'bad')]),
    formula(['eta', String.raw`\eta = \dfrac{T_t}{\now{T_t + 2T_p}}`]),
  ])
  n.step('Measure the link in frames', `Divide above and below by Tt. Only one number is left: a = Tp / Tt, the length of the link counted in frames. Here a = ${tidy(a)}.`, [
    at([]),
    time(total, all, [Tt('done'), B('idle', 'r1', tt, total, `2a = ${tidy(2 * a)} frames`, 'now')]),
    formula(['eta', String.raw`\eta = \dfrac{T_t}{T_t + 2T_p} = \now{\dfrac{1}{1 + 2a}}`], ['a', String.raw`a = \dfrac{T_p}{T_t} = \dfrac{${tidy(tp)}}{${tidy(tt)}} = ${tidy(a)}`]),
  ])
  n.step(`The link is busy ${percent(eta)} of the time`, `In each cycle ${bits} bits get across, so the throughput is ${percent(eta)} of ${LINK.mbps} Mbps.`, [
    at([]),
    time(total, all, [Tt('now'), B('idle', 'r1', tt, total, 'idle', 'bad')]),
    formula(['eta', String.raw`\eta = \dfrac{1}{1 + 2 \times ${tidy(a)}} = \now{${tidy(eta)}}`, 'done'], ['thr', String.raw`\eta R = ${tidy(eta * LINK.mbps)}\ \text{Mbps}`]),
  ], { result: `η = ${tidy(eta)}` })
  const wrong = tt / (tt + tp)
  n.step('The usual mistake', `With one Tp only, the sum gives ${percent(wrong)}. But at ${tidy(tt + tp)} ms R1 knows nothing yet: the ACK is just leaving R2.`, [
    at([{ id: 'a', at: 'r2', name: 'ACK', tone: 'now' }]),
    time(tt + tp, [frame('done')], [Tt('done'), B('tp1', 'r1', tt, tt + tp, 'one Tp', 'bad')]),
    formula(['eta', String.raw`\dfrac{T_t}{T_t + T_p} = ${tidy(wrong)}`, 'bad'], ['right', String.raw`\dfrac{T_t}{T_t + 2T_p} = ${tidy(eta)}`, 'done']),
  ])
  return n.done()
}

/* ------------------------------------------------------------ fill the pipe */

function pipeScene(window: number, bits: number): NetLesson {
  const [tt, tp] = [bits / (LINK.mbps * 1000), LINK.ms]
  const total = tt + 2 * tp
  const c = cycle({ tt, tp })
  const need = Math.ceil(c - 1e-9)
  const eta = efficiency(window, c)
  const n = net('Fill the pipe')
  const frames = (k: number, now = -1): Send[] => range(k, (i) => i).map((i) => ({ id: `f${i}`, from: 'r1', to: 'r2', at: i * tt, tt, tp, name: String(i), layer: 'link' as const, tone: i === now ? 'now' : 'done' }))
  const ack: Send = { id: 'a', from: 'r2', to: 'r1', at: tt + tp, tt: 0, tp, name: 'ACK', tone: 'seen' }
  const show = (now: number, sends: Send[], braces: Brace[]): TimePanel => ({ id: 'time', kind: 'time', lanes: lanes(), span: Math.max(total, window * tt) * 1.1, unit: 'ms', now, sends, braces })
  const flying = (t: number, k: number): MapPacket[] =>
    range(k, (i) => i).filter((i) => i * tt <= t && t < (i + 1) * tt + tp).map((i) => ({ id: `f${i}`, at: ['r1', 'r2', Math.min(1, (t - i * tt) / (tt + tp))] as [string, string, number], name: String(i) }))
  const inside = Math.min(window, need)
  const full: Brace = { id: 'cycle', lane: 'r1', from: 0, to: total, label: `${tidy(total)} ms`, side: 'left' }
  n.step('One frame, and then nothing', `Frame 0 leaves in ${tidy(tt)} ms. Its ACK is back at ${tidy(total)} ms. In between R1 could have sent more.`, [
    map([]), show(total, [...frames(1, 0), ack], [{ ...full, tone: 'now' }]),
    formula(['e', String.raw`\eta = \dfrac{\now{1} \cdot T_t}{T_t + 2T_p}`]),
  ])
  if (window > 1) n.step(`Allow ${window} without an answer`, `R1 now sends frame after frame until ${window} are out. The number it may have unanswered is its window W.`, [
    map(flying(Math.min(window * tt, total) - tt / 2, window)), show(Math.min(window * tt, total), frames(inside, inside - 1), [{ id: 'busy', lane: 'r1', from: 0, to: inside * tt, label: `${inside} Tt`, side: 'left', tone: 'now' }]),
    formula(['e', String.raw`\eta = \dfrac{\now{W} \cdot T_t}{T_t + 2T_p}`]),
  ])
  const after = [map([]), show(total, [...frames(inside), ack], inside * tt < total - 1e-9 ? [{ id: 'busy', lane: 'r1', from: 0, to: inside * tt, label: 'busy', side: 'left', tone: 'done' }, { id: 'idle', lane: 'r1', from: inside * tt, to: total, label: 'idle', side: 'left', tone: 'bad' }] : [{ id: 'busy', lane: 'r1', from: 0, to: total, label: 'always busy', side: 'left', tone: 'done' }])]
  if (window >= need) n.step('The first ACK is back in time', `It lands at ${tidy(total)} ms. R1 is ${window * tt > total + 1e-9 ? 'still sending' : 'just ready with its window'}, so the window moves on and R1 never stops.`, [
    ...after, formula(['e', String.raw`\eta = \min\left(\now{1},\ \dfrac{W}{1 + 2a}\right)`]),
  ])
  else n.step('Then the window is empty', `After ${tidy(window * tt)} ms R1 must stop. The ACK that lets it go on comes at ${tidy(total)} ms, so ${tidy(total - window * tt)} ms are lost in every cycle.`, [
    ...after, formula(['e', String.raw`\eta = \dfrac{W T_t}{T_t + 2T_p} = \now{\dfrac{W}{1 + 2a}}`]),
  ])
  n.step(`Busy ${percent(eta)} of the time`, window >= need ? `A cycle has room for ${tidy(c)} frames and the window holds ${window}. A still larger window changes nothing: a link cannot be more than busy.` : `A cycle has room for 1 + 2a = ${tidy(c)} frames and ${window} are sent.`, [
    ...after, formula(['e', String.raw`\eta = ${window >= need ? '1' : String.raw`\dfrac{${window}}{${tidy(c)}} = ${tidy(eta)}`}`, 'done'], ['a', String.raw`1 + 2a = 1 + 2 \times \dfrac{${tidy(tp)}}{${tidy(tt)}} = ${tidy(c)}`]),
  ], { result: `η = ${tidy(eta)}` })
  n.step(`A full link needs W = ${need}`, `Count the frames that start before the first ACK lands: the frame itself, then 2a more. Round up. With 2a = ${tidy(c - 1)} alone, the frame that was being answered is forgotten.`, [
    map([]), show(total, [...frames(Math.min(need, 9)), ack], [{ ...full, label: `${need} frames start`, tone: 'now' }]),
    formula(['w', String.raw`W \ge \now{1} + 2a = ${tidy(c)} \ \Rightarrow\ W = ${need}`]),
  ])
  return n.done()
}

/* ----------------------------------------- a run: map, space-time, windows */

export interface RunScene {
  protocol: 'gbn' | 'sr'
  window: number
  receive?: number
  /** Bits of the sequence number; 0: no number at all. */
  bits: number
  frames: number
  tt?: number
  tp?: number
  timeout?: number
  namedAnswers?: false
  frameLoss?: string[]
  answerLoss?: string[]
}

interface Moment { t: number; sent: number[]; accept: number[]; keep: number[]; refuse: number[]; copy: number[]; wrong: number[]; settle: number; old: boolean; timeout: number[]; lostFrame: number[]; lostAnswer: number }
const MOST = 7

/** What happens, moment by moment; quiet moments next to each other are told together until the run fits a scene. */
function momentsOf(r: Run): Moment[] {
  const out = [...new Set([...r.sendings.map((s) => s.from), ...r.notes.map((n) => n.at)])].sort((a, b) => a - b).map((t): Moment => {
    const notes = r.notes.filter((x) => x.at === t)
    const who = (w: string) => notes.filter((x) => x.what === w).map((x) => x.index)
    const f = r.sendings.filter((s) => s.kind === 'frame' && s.from === t)
    return { t, sent: f.map((x) => x.index), accept: who('accept'), keep: who('keep'), refuse: who('refuse'), copy: who('copy'), wrong: who('wrong'), settle: who('settle').length, old: who('ignore').length > 0, timeout: who('timeout'), lostFrame: f.filter((x) => x.lost).map((x) => x.index), lostAnswer: r.sendings.filter((s) => s.kind === 'answer' && s.from === t && s.lost).length }
  })
  // The louder a moment, the later it is joined with its neighbour.
  const loud = (m: Moment) => (m.wrong.length || m.timeout.length || m.lostFrame.length ? 4 : 0) + (m.lostAnswer ? 2 : 0) + (m.refuse.length || m.keep.length || m.copy.length ? 1 : 0)
  while (out.length > MOST) {
    let at = 0
    let best = Infinity
    for (let i = 0; i + 1 < out.length; i++) {
      // Two throws, two keeps or two copies in a row are one thing to say.
      const [p, q] = [out[i], out[i + 1]]
      const same = !p.lostFrame.length && !q.lostFrame.length && !p.timeout.length && !q.timeout.length && (['refuse', 'keep', 'copy'] as const).some((k) => p[k].length && q[k].length)
      const cost = (same ? 0 : loud(p) + loud(q)) + (out[i].sent.length + out[i + 1].sent.length + out[i].accept.length + out[i + 1].accept.length) / 10
      if (cost < best) [at, best] = [i, cost]
    }
    const [x, y] = [out[at], out[at + 1]]
    out.splice(at, 2, { t: y.t, sent: [...x.sent, ...y.sent], accept: [...x.accept, ...y.accept], keep: [...x.keep, ...y.keep], refuse: [...x.refuse, ...y.refuse], copy: [...x.copy, ...y.copy], wrong: [...x.wrong, ...y.wrong], settle: x.settle + y.settle, old: x.old || y.old, timeout: [...x.timeout, ...y.timeout], lostFrame: [...x.lostFrame, ...y.lostFrame], lostAnswer: x.lostAnswer + y.lostAnswer })
  }
  return out
}

function runScene(d: RunScene, loseFrames: number[], loseAnswers: number[]): NetLesson {
  const sr = d.protocol === 'sr'
  const N = 2 ** d.bits
  const [tt, tp] = [d.tt ?? 5, d.tp ?? 10]
  const s: Setup = { protocol: d.protocol, frames: d.frames, window: d.window, receive: d.receive, numbers: N, tt, tp, timeout: d.timeout, namedAnswers: d.namedAnswers, loseFrames, loseAnswers }
  const r = run(s)
  const WR = d.receive ?? (sr ? d.window : 1)
  const no = (i: number) => (d.bits ? String(i % N) : '?')
  const fr = (xs: number[]) => (d.bits ? `frame${xs.length > 1 ? 's' : ''} ${list(xs.map(no))}` : xs.length > 1 ? `${xs.length} frames` : 'a frame')
  const n = net(sr ? 'Selective Repeat' : d.window === 1 ? 'Stop-and-Wait' : 'Go-Back-N')
  const span = r.end * 1.04
  const time = (t: number): TimePanel => ({
    id: 'time', kind: 'time', lanes: lanes(), span, unit: 'ms', now: t,
    sends: r.sendings.filter((x) => x.from <= t).map((x) => ({
      id: `${x.kind[0]}${x.count}`, from: x.kind === 'frame' ? 'r1' : 'r2', to: x.kind === 'frame' ? 'r2' : 'r1', at: x.from, tt: x.to - x.from, tp,
      name: x.kind === 'frame' ? no(x.index) : undefined, layer: x.kind === 'frame' ? ('link' as const) : undefined,
      tone: x.lost ? 'bad' : x.again ? 'seen' : 'done', ...(x.lost ? { lost: 0.5 } : {}),
    })),
    moments: r.notes.filter((x) => x.what === 'timeout' && x.at <= t && (sr || x.at === r.notes.find((y) => y.what === 'timeout' && y.at === x.at)?.at)).map((x, i) => ({ id: `t${i}`, lane: 'r1', at: x.at, label: 'timer', side: 'left' as const, tone: 'bad' as const })),
  })
  const windows = (t: number, m?: Moment): BitsPanel => {
    const w = r.windows.filter((x) => x.at <= t + 1e-9).at(-1)!
    const end = (from: number, size: number) => Math.min(d.frames, from + size) - 1
    const now = m ? (m.timeout.length ? null : m.sent.at(-1) ?? null) : null
    const row = (id: string, name: string, tone: (i: number) => Tone | undefined) => ({ id, name, cells: range(d.frames, (i) => i).map((i) => ({ id: `${id}${i}`, v: no(i), tone: tone(i) })) })
    return {
      id: 'windows', kind: 'bits',
      rows: [
        row('A', 'R1', (i) => (i === now ? 'now' : i < w.base || w.settled.includes(i) ? 'done' : i < w.next ? 'seen' : undefined)),
        row('B', 'R2', (i) => (m?.wrong.includes(i) ? 'bad' : i < w.wanted ? 'done' : w.kept.includes(i) ? 'seen' : undefined)),
      ],
      ranges: [
        ...(w.base < d.frames ? [{ id: 'wa', row: 'A', from: w.base, to: end(w.base, d.window), label: 'may be sent', side: 'over' as const }] : []),
        ...(w.wanted < d.frames ? [{ id: 'wb', row: 'B', from: w.wanted, to: end(w.wanted, WR), label: WR === 1 ? 'next' : 'may be kept', side: 'under' as const }] : []),
      ],
    }
  }
  const wire = (t: number): MapPacket[] =>
    r.sendings.filter((x) => x.from <= t && t < x.there && !(x.lost && t > (x.from + x.there) / 2)).map((x) => {
      const [a, b] = x.kind === 'frame' ? ['r1', 'r2'] : ['r2', 'r1']
      return { id: `${x.kind[0]}${x.count}`, at: [a, b, (t - x.from) / (x.there - x.from)] as [string, string, number], name: x.kind === 'frame' ? no(x.index) : 'ACK', tone: x.lost ? ('bad' as const) : undefined }
    })
  const show = (t: number, m?: Moment): Panel[] => [map(wire(t)), time(t), windows(t, m)]

  n.step('Two windows', `R1 may have ${many(d.window, 'frame')} out without an ACK. R2 takes ${WR === 1 ? 'only the next frame in order' : `any of the next ${WR} frames and keeps those that come early`}.`, [map([]), { ...time(0), sends: [] }, { ...windows(-1 + 1e-12 + 1, undefined), rows: ['A', 'B'].map((id) => ({ id, name: id === 'A' ? 'R1' : 'R2', cells: range(d.frames, (i) => i).map((i) => ({ id: `${id}${i}`, v: no(i) })) })), ranges: [{ id: 'wa', row: 'A', from: 0, to: Math.min(d.frames, d.window) - 1, label: 'may be sent', side: 'over' }, { id: 'wb', row: 'B', from: 0, to: Math.min(d.frames, WR) - 1, label: WR === 1 ? 'next' : 'may be kept', side: 'under' }] }])
  const seen = new Set<number>()
  let thrown = false
  let started = false
  for (const m of momentsOf(r)) {
    const again = m.sent.filter((i) => seen.has(i))
    m.sent.forEach((i) => seen.add(i))
    const fresh = m.sent.filter((i) => !again.includes(i))
    const parts: string[] = []
    if (m.wrong.length) parts.push(d.bits ? `R2 waits for a new frame ${no(m.wrong[0])}. The number fits, so it takes the old data. Nobody notices.` : 'Nothing on the frame says that it is a copy. R2 takes the old data for new, and nobody notices.')
    if (m.accept.length) parts.push(`R2 takes ${fr(m.accept)} in order.`)
    const heard = parts.length
    if (m.keep.length) parts.push(`${cap(fr(m.keep))} came early: R2 keeps ${m.keep.length > 1 ? 'them' : 'it'} and waits for the gap to close.`)
    if (m.refuse.length) parts.push(thrown ? `R2 throws away ${fr(m.refuse)} as well.` : `${cap(fr(m.refuse))} arrived whole, but R2 has no place for anything except the next one. It throws ${m.refuse.length > 1 ? 'them' : 'it'} away.`)
    thrown ||= m.refuse.length > 0
    if (m.copy.length) parts.push(m.copy.length > 1 ? `${cap(fr(m.copy))} are copies. R2 drops them and answers again.` : `${cap(fr(m.copy))} is a copy. R2 drops it and answers again.`)
    if (m.lostAnswer) parts.push(m.lostAnswer > 1 ? `${m.lostAnswer} ACKs are lost.` : 'The ACK is lost.')
    if (m.timeout.length) parts.push(sr || d.window === 1 ? `The timer of ${fr([m.timeout[0]])} runs out, so only ${d.window === 1 ? 'this frame' : 'that one'} goes again.` : `The timer of ${fr([m.timeout[0]])} runs out. R1 goes back to it and sends the window again.`)
    else if (again.length) parts.push(`R1 sends ${fr(again)} again.`)
    if (fresh.length) {
      const say = `R1 sends ${fr(fresh)}${!started ? ' and starts its timer' : m.settle && !m.timeout.length ? ': the ACK moved the window' : ''}.${d.bits && fresh.some((i) => i && i % N === 0) ? ` After ${N - 1} comes 0 again.` : ''}`
      // What is sent and taken in the same step is told in that order.
      if (heard && fresh.some((i) => m.accept.includes(i)) && !m.settle) parts.unshift(say)
      else parts.push(say)
      started = true
    }
    else if (m.settle && parts.length < 2) parts.push('The ACK moves the window of R1.')
    if (m.lostFrame.length) parts.push(`${cap(fr(m.lostFrame))} ${m.lostFrame.length > 1 ? 'are' : 'is'} lost on the way.`)
    if (!parts.length) parts.push('An old ACK arrives and changes nothing.')
    const title = m.wrong.length ? 'Old data taken for new' : m.timeout.length ? 'The timer runs out' : m.lostFrame.length ? `${cap(fr(m.lostFrame))} is lost`.replace(/(frames .*) is/i, '$1 are') : m.lostAnswer ? 'The ACK is lost' : m.refuse.length ? 'Out of order: thrown away' : m.keep.length ? 'Out of order: kept' : m.copy.length ? 'A copy arrives' : m.sent.length ? (m.settle ? 'The window moves on' : `${cap(fr(m.sent))} leave${m.sent.length > 1 ? '' : 's'}`) : 'Delivered in order'
    n.step(title.slice(0, 60), fit(parts), show(m.t, m))
  }
  const sent = r.sendings.filter((x) => x.kind === 'frame').length
  const good = r.right
  n.step(good ? 'All delivered, once and in order' : 'The data is wrong', good ? `${many(d.frames, 'frame')} took ${many(sent, 'sending')} and ${tidy(r.end)} ms.` : `Counted from 1, R2 handed up ${r.delivered.length === 1 ? 'only frame' : 'the frames'} ${list(r.delivered.map((i) => i + 1))}. R1 has all its ACKs and believes that all is well.`, show(r.end).map((p) => (p.kind === 'bits' && !good ? { ...p, rows: p.rows.map((x) => (x.id === 'B' ? { ...x, cells: x.cells.map((c, i) => ({ ...c, tone: r.delivered[i] === i ? c.tone : ('bad' as const) })) } : x)) } : p)), { result: good ? many(sent, 'sending') : 'wrong data' })
  return n.done()
}
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
/** Whole sentences, as many as a step may hold. */
const fit = (parts: string[]) => parts.reduce((s, p) => ((s ? s + ' ' : '') + p).length <= 260 ? (s ? s + ' ' : '') + p : s, '')

/* -------------------------------------------------- numbers that come back */

function numbersScene(k: number, WS: number, WR: number): NetLesson {
  const N = 2 ** k
  if (WS > N || WR > N) throw new Error(`With ${many(k, 'bit')} there are only ${N} numbers.`)
  const size = Math.min(16, Math.max(N + 1, WS + WR))
  const n = net('When may a number come back?')
  const row = (tone: (i: number) => Tone | undefined): BitsPanel['rows'] => [{ id: 'n', name: '', cells: range(size, (i) => i).map((i) => ({ id: `c${i}`, v: String(i % N), tone: tone(i) })) }]
  const old = { id: 'old', row: 'n', from: 0, to: WS - 1, label: 'R1 repeats', side: 'under' as const }
  const want = { id: 'want', row: 'n', from: WS, to: WS + WR - 1, label: 'R2 waits', side: 'over' as const }
  const clash = range(WR, (j) => WS + j).filter((j) => j % N < WS && j >= N)
  const twins = clash.map((j) => j % N)
  const f = (tex: string, tone?: Tone) => formula(['r', tex, tone])
  n.step(`${many(k, 'bit')} make ${N} numbers`, `The frames are counted on without end, but the field starts again at 0 after ${N - 1}. Two frames ${N} apart look the same.`, [{ id: 'line', kind: 'bits', rows: row((i) => (i % N === 0 ? 'now' : undefined)) }, f(String.raw`2^k = 2^{${k}} = ${N}`)])
  n.step(`R1 sends its window of ${WS}`, 'Take the worst case. All of these frames arrive, and all of their ACKs are lost.', [{ id: 'line', kind: 'bits', rows: row((i) => (i < WS ? 'seen' : undefined)), ranges: [{ ...old, label: 'sent' }] }, f(String.raw`\now{W_S} = ${WS}`)])
  n.step('R2 has moved on', `It has them all, so it now waits for the next ${WR === 1 ? 'one' : WR}. Any frame with such a number is new to it.`, [{ id: 'line', kind: 'bits', rows: row((i) => (i < WS ? 'done' : i < WS + WR ? 'seen' : undefined)), ranges: [{ ...old, label: 'delivered' }, want] }, f(String.raw`W_S + \now{W_R} = ${WS} + ${WR}`)])
  n.step('R1 repeats the old frames', clash.length ? `The old ${twins.length > 1 ? 'frames' : 'frame'} ${list(twins)} and the new ${twins.length > 1 ? 'ones' : 'one'} wear the same number. R2 takes old data for new.` : 'None of the old numbers is among those R2 waits for. It sees copies, drops them and sends the ACKs again.', [{ id: 'line', kind: 'bits', rows: row((i) => (clash.includes(i) || twins.includes(i) ? 'bad' : i < WS ? 'done' : i < WS + WR ? 'seen' : undefined)), ranges: [old, want] }, f(String.raw`W_S + W_R = ${WS + WR} ${clash.length ? '>' : String.raw`\le`} ${N}`, clash.length ? 'bad' : 'done')])
  n.step(clash.length ? 'Too many for this field' : WS + WR === N ? 'It just fits' : 'It fits', 'Both windows must find room in one round of numbers. A Go-Back-N receiver takes 1, so R1 may use all but one. In Selective Repeat both are equal, so each gets half.', [{ id: 'line', kind: 'bits', rows: row((i) => (clash.includes(i) ? 'bad' : undefined)), ranges: [old, want] }, formula(['r', String.raw`\now{W_S + W_R \le 2^k}`], ['g', String.raw`\text{Go-Back-N: } W_S \le 2^{${k}} - 1 = ${N - 1}`], ['s', String.raw`\text{Selective Repeat: } W \le 2^{${k}-1} = ${N / 2}`])], { result: clash.length ? 'goes wrong' : 'safe' })
  return n.done()
}

/* ------------------------------------------- the curve, the size, the field */

function curveScene(L: number, R: number, tp: number): NetLesson {
  const n = net('One curve for every link')
  const tt = L / (R * 1000)
  const a = tp / tt
  const eta = 1 / (1 + 2 * a)
  // The axis reaches twice as far as this link, so no point is ever pressed against its end.
  const max = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find((m) => m >= 2 * a) ?? 10 ** Math.ceil(Math.log10(2 * a))
  const curve = (to: number): [number, number][] => range(61, (i) => to * (i / 60) ** 2).map((x) => [x, 1 / (1 + 2 * x)])
  const plot = (points: [number, number, string, Tone, string][], to = max): Panel => ({ id: 'plot', kind: 'plot', x: { label: 'a = Tp / Tt', min: 0, max, ticks: range(6, (i) => (i * max) / 5) }, y: { label: 'efficiency', min: 0, max: 1, ticks: [0, 0.5, 1] }, lines: [{ id: 'c', points: curve(to) }], points: points.map(([x, y, label, tone, id]) => ({ id, x, y, label, tone })) })
  const f = (tex: string) => formula(['a', tex])
  n.step('Only a matters', `The efficiency is 1 / (1 + 2a). At a = 0 it is 1. At a = 0.5 it is already down to one half.`, [plot([[0.5, 0.5, 'half', 'now', 'half']]), f(String.raw`\eta = \dfrac{1}{1 + 2a}`)])
  n.step(`This link: a = ${tidy(a)}`, `${L} bits at ${R} Mbps take ${tidy(tt)} ms, and one way takes ${tidy(tp)} ms.`, [plot([[a, eta, percent(eta), 'now', 'here']]), f(String.raw`a = \dfrac{T_p}{T_t} = \dfrac{T_p \cdot \now{R}}{\now{L}} = ${tidy(a)}`)])
  for (const [title, why, x] of [
    ['A faster link', 'Twice the rate halves Tt and doubles a. The frame is out sooner, but the wait is as long as before: a larger share of the time is lost.', 2 * a],
    ['A longer link', 'Twice the distance doubles Tp, and a with it. It does the same harm as twice the rate.', 2 * a],
    ['A larger frame', 'Twice the bits double Tt and halve a. The same wait is shared by more work.', a / 2],
  ] as const) n.step(title, why, [plot([[a, eta, 'before', 'seen', 'here'], [x, 1 / (1 + 2 * x), percent(1 / (1 + 2 * x)), 'now', title]]), f(title === 'A faster link' ? String.raw`a = \dfrac{T_p \cdot \now{2R}}{L} = ${tidy(x)}` : title === 'A longer link' ? String.raw`a = \dfrac{\now{2T_p} \cdot R}{L} = ${tidy(x)}` : String.raw`a = \dfrac{T_p \cdot R}{\now{2L}} = ${tidy(x)}`)])
  return n.done()
}

function sizeScene(target: number, R: number, tp: number): NetLesson {
  const n = net('Stretch the frame')
  const e = target / 100
  const need = (2 * tp * e) / (1 - e)
  const span = (need + 2 * tp) * 1.1
  const time = (tt: number, tone: Tone): TimePanel => ({ id: 'time', kind: 'time', lanes: lanes(), span, unit: 'ms', now: tt + 2 * tp, sends: [{ id: 'f', from: 'r1', to: 'r2', at: 0, tt, tp, name: 'frame', layer: 'link', tone }, { id: 'a', from: 'r2', to: 'r1', at: tt + tp, tt: 0, tp, name: 'ACK', tone: 'seen' }], braces: [{ id: 'tt', lane: 'r1', from: 0, to: tt, label: 'Tt', side: 'left', tone }, { id: 'idle', lane: 'r1', from: tt, to: tt + 2 * tp, label: '2 Tp', side: 'left' }] })
  const share = (tt: number) => percent(tt / (tt + 2 * tp))
  n.step('A short frame wastes the cycle', `One way takes ${tidy(tp)} ms, whatever the frame. A frame of ${tidy(need / 4)} ms keeps R1 busy only ${share(need / 4)} of the time.`, [time(need / 4, 'bad'), formula(['e', String.raw`\eta = \dfrac{T_t}{T_t + 2T_p}`])])
  n.step('Twice as long', `The wait stays ${tidy(2 * tp)} ms, the work grows: ${share(need / 2)}. The target is ${target}%.`, [time(need / 2, 'now'), formula(['e', String.raw`\dfrac{\now{T_t}}{T_t + 2T_p} \ge ${tidy(e)}`])])
  n.step(`At ${tidy(need)} ms it is enough`, `Work out Tt from the target: Tt (1 − η) ≥ 2 Tp η.${target === 50 ? ' For one half, the work must be as long as the wait: Tt ≥ 2 Tp.' : ''}`, [time(need, 'done'), formula(['e', String.raw`T_t \ge \dfrac{\eta}{1 - \eta} \cdot 2T_p = ${tidy(need)}\ \text{ms}`])])
  const bits = need * R
  n.step(`The frame has ${tidy(bits)} bits`, `R1 sends ${R} bits in a millisecond (${R} kbps), so ${tidy(need)} ms are ${tidy(bits)} bits, or ${tidy(bits / 8)} bytes. Read whether bits or bytes are asked.`, [time(need, 'done'), formula(['e', String.raw`T_t R = ${tidy(need)} \times ${R} = \now{${tidy(bits)}}\ \text{bits}`])], { result: `${tidy(bits)} bits` })
  return n.done()
}

export interface Design {
  protocol: 'gbn' | 'sr'
  /** Bits of a frame, bits a second, one way in ms, share wanted in %. */
  tries: { name: string; bits: number; rate: number; tp: number; use: number }[]
}
const FIELDS = [['bits', 'Frame bits'], ['rate', 'Bits per second'], ['tp', 'One way, ms'], ['use', 'Use of the link, %']] as const
function designScene(protocol: 'gbn' | 'sr', text: string): NetLesson {
  const v: Record<string, number> = {}
  for (const line of text.split('\n').filter((l) => l.trim())) {
    const [name, value] = line.split(':')
    const f = FIELDS.find((x) => x[1].toLowerCase() === name.trim().toLowerCase())
    if (!f || !(Number(value) > 0)) throw new Error('Write each line as “Frame bits: 8000”, with a number above 0.')
    v[f[0]] = Number(value)
  }
  if (FIELDS.some((f) => v[f[0]] === undefined)) throw new Error(`Give all four lines: ${FIELDS.map((f) => f[1]).join('; ')}.`)
  if (v.use > 100) throw new Error('A link cannot be used more than 100%.')
  const tt = (v.bits / v.rate) * 1000
  const c = cycle({ tt, tp: v.tp })
  const W = windowFor(v.use / 100, c)
  const numbers = protocol === 'sr' ? 2 * W : W + 1
  const k = bitsFor(numbers)
  const n = net('From the link to the number field')
  const rows: [string, string][] = []
  const table = (now: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Step', 'Value'], rows: rows.map(([a, b], i) => ({ id: `r${i}`, cells: [a, b], tone: i === now ? 'now' : 'done' })) })
  const add = (name: string, value: string, title: string, why: string, tex: string, result?: string) => {
    rows.push([name, value])
    n.step(title, why, [table(rows.length - 1), formula(['f', tex])], { result })
  }
  add('Tt', `${tidy(tt)} ms`, 'Time to send one frame', `${v.bits} bits at ${v.rate} bits per second.`, String.raw`T_t = \dfrac{L}{R} = ${tidy(tt)}\ \text{ms}`)
  add('1 + 2a', tidy(c), 'Frames that fit in a cycle', `One way is ${tidy(v.tp)} ms, so a = ${tidy(v.tp / tt)}. The cycle has room for one frame and 2a more.`, String.raw`1 + 2a = 1 + \dfrac{2 \times ${tidy(v.tp)}}{${tidy(tt)}} = ${tidy(c)}`)
  add('W', String(W), `The window is ${W}`, v.use === 100 ? 'The link is to be busy all the time, so the window fills the cycle. Round up: a part of a frame cannot be sent.' : `Only ${tidy(v.use)}% is wanted, so that share of the cycle must be filled. Round up.`, String.raw`W \ge ${v.use === 100 ? '' : `${tidy(v.use / 100)} \\times `}${tidy(c)} \ \Rightarrow\ W = ${W}`)
  add('numbers', String(numbers), protocol === 'sr' ? 'Double it' : 'One number more', protocol === 'sr' ? 'The receiver keeps a window of the same size, and both must fit into the numbers.' : 'The receiver waits for one frame, and its number must not be one of those on the way.', protocol === 'sr' ? String.raw`2^k \ge W_S + W_R = 2 \times ${W} = ${numbers}` : String.raw`2^k \ge W_S + 1 = ${numbers}`)
  add('k', many(k, 'bit'), `${many(k, 'bit')}`, k ? `${k - 1} bits give only ${2 ** (k - 1)} numbers, ${k} give ${2 ** k}.` : 'One number is enough.', String.raw`k = \lceil \log_2 ${numbers} \rceil = ${k}`, many(k, 'bit'))
  return n.done()
}

/* ------------------------------------------------------------ piggybacking */

/** R1 sends at 0. R2 has data of its own ready at `ready`; its ACK waits for that data, but no longer than `patience` ms. */
function piggyScene(ready: number, patience: number): NetLesson {
  const [tt, tp] = [FRAME / (LINK.mbps * 1000), LINK.ms]
  const got = tt + tp
  const n = net('An ACK that rides home')
  const rides = ready <= got + patience
  const leaves = rides ? Math.max(ready, got) : got + patience
  const end = leaves + (rides ? tt : 0) + tp
  const span = Math.max(end, ready + tt + tp) * 1.06
  const f: Send = { id: 'f', from: 'r1', to: 'r2', at: 0, tt, tp, name: 'data 0', layer: 'link', tone: 'done' }
  const home: Send = rides ? { id: 'h', from: 'r2', to: 'r1', at: leaves, tt, tp, name: 'data 0, ACK 1', layer: 'link', tone: 'now' } : { id: 'h', from: 'r2', to: 'r1', at: leaves, tt: 0, tp, name: 'ACK 1', tone: 'now' }
  const show = (now: number, sends: Send[], braces: Brace[] = []): TimePanel => ({ id: 'time', kind: 'time', lanes: lanes(), span, unit: 'ms', now, sends, braces })
  const wait: Brace = { id: 'w', lane: 'r2', from: got, to: leaves, label: 'ACK waits', side: 'right', tone: 'now' }
  n.step('Both sides have data to send', `R1's frame is complete at R2 after ${tidy(got)} ms. An ACK of its own would cost a whole frame with header, CRC and flags, only to carry one number.`, [map([{ id: 'f', at: 'r2', name: 'data 0', tone: 'now' }]), show(got, [{ ...f, tone: 'now' }])])
  n.step(leaves > got ? 'R2 waits a moment' : 'R2 has data ready', leaves > got ? 'It starts a short timer. If data for R1 turns up before it runs out, the ACK can go along in its header.' : 'Its own frame is waiting to go. The ACK number is written into its header.', [map([]), show(leaves, [f], leaves > got ? [wait] : [])])
  n.step(rides ? 'The ACK rides on the data' : 'The timer sends the ACK alone', rides ? 'Each data frame has two numbers: its own, and the next one its sender waits for. This is piggybacking.' : `No data came within ${patience} ms. Waiting longer would let the timer of R1 run out, and R1 would send again for nothing.`, [map([{ id: 'h', at: 'r1', name: rides ? 'data, ACK' : 'ACK', tone: 'now' }]), show(end, [f, home], leaves > got ? [{ ...wait, tone: 'done' }] : [])])
  n.step('What it costs', rides ? `The ACK is back at ${tidy(end)} ms: the data frame that carries it takes ${tidy(tt)} ms to send. A cycle is then 2 Tt + 2 Tp, plus any wait.` : `The ACK is back at ${tidy(end)} ms, ${tidy(leaves - got)} ms later than without the wait. Piggybacking pays only when data flows both ways.`, [map([]), show(end, [f, { ...home, tone: 'done' }], [{ id: 'c', lane: 'r1', from: 0, to: end, label: `${tidy(end)} ms`, side: 'left', tone: 'now' }])], { result: `${tidy(end)} ms` })
  return n.done()
}

/* ------------------------------------------------- three protocols at once */

function threeScene(frames: number, window: number, lost: number[]): NetLesson {
  const [tt, tp] = [5, 10]
  const of = (protocol: 'gbn' | 'sr', w: number) => run({ protocol, window: w, numbers: 64, frames, tt, tp, loseFrames: lost })
  const all = [['sw', 'Stop-and-Wait', of('gbn', 1), 1, 2], ['gbn', 'Go-Back-N', of('gbn', window), 1, window + 1], ['sr', 'Selective Repeat', of('sr', window), window, 2 * window]] as const
  const most = Math.max(...all.map((x) => x[2].sendings.filter((s) => s.kind === 'frame').length))
  if (most > 14) throw new Error('Lose fewer sendings: the strips would not fit.')
  const n = net('The same losses, three protocols')
  const strips = (upto: number): BitsPanel => ({ id: 's', kind: 'bits', title: 'Every sending, in order', rows: all.slice(0, upto).map(([id, , r], k) => {
    const seen = new Set<number>()
    return { id, name: ['SW', 'GBN', 'SR'][k], cells: r.sendings.filter((s) => s.kind === 'frame').map((s, i) => { const again = seen.has(s.index); seen.add(s.index); return { id: `${id}${i}`, v: String(s.index), tone: s.lost ? ('bad' as const) : again ? ('seen' as const) : ('done' as const) } }) }
  }) })
  const table = (upto: number): TablePanel => ({ id: 't', kind: 'table', cols: ['', 'Sent', 'ms', 'Buffer', 'Numbers'], rows: all.slice(0, upto).map(([id, , r, buffer, need], k) => ({ id, cells: [['SW', 'GBN', 'SR'][k], String(r.sendings.filter((s) => s.kind === 'frame').length), tidy(r.end), String(buffer), String(need)], tone: k === upto - 1 ? ('now' as const) : undefined })) })
  const why = [
    'It has one frame out at a time. A loss costs one more sending, but every frame waits for its ACK: this is by far the slowest.',
    `With a window of ${window} the waiting is gone. But R2 throws away what comes after a lost frame, so a loss brings the frames behind it back too.`,
    `The same window, and only the lost frames go again. The price is a buffer of ${window} at the receiver and twice the numbers.`,
  ]
  all.forEach(([, name], i) => n.step(name, why[i], [strips(i + 1), table(i + 1)]))
  const [a, b, c] = all.map((x) => x[2].end)
  n.step('What to remember', `Here they need ${tidy(a)}, ${tidy(b)} and ${tidy(c)} ms. ${lost.length ? 'Without losses the last two take the same time' : 'The last two take the same time, because nothing was lost'}: the size of the window decides the speed, the protocol decides what a loss costs.`, [strips(3), { ...table(3), rows: table(3).rows.map((r) => ({ ...r, tone: 'done' as const })) }])
  return n.done()
}

/* ------------------------------------------------------------------- views */

const loss = (key: string, label: string, tries: string[]): Control => ({ kind: 'text', key, label, tries, max: 14, empty: 'none' })
const num = (key: string, label: string, min: number, max: number, value: number, step?: number): Control => ({ kind: 'number', key, label, min, max, value, ...(step ? { step } : {}) }) as Control

export const views: Views = {
  one: view<{ bits?: number; tp?: number }>({
    controls: (d) => [num('bits', 'Frame, bits', 2000, 40000, d.bits ?? FRAME, 2000), num('tp', 'One way, ms', 1, 30, d.tp ?? LINK.ms)],
    make: (_, i) => cycleScene(Number(i.bits), Number(i.tp)),
  }),
  fill: view<{ window: number; bits?: number }>({
    controls: (d) => [num('w', 'Window', 1, 8, d.window), num('bits', 'Frame, bits', 8000, 40000, d.bits ?? FRAME, 2000)],
    make: (_, i) => pipeScene(Number(i.w), Number(i.bits)),
  }),
  scene: view<RunScene>({
    problems: (d) => (d.frames > 10 ? ['at most 10 frames'] : []),
    controls: (d) => [...(d.frameLoss ? [loss('frames', 'Lost sendings', d.frameLoss)] : []), ...(d.answerLoss ? [loss('answers', 'Lost ACKs', d.answerLoss)] : [])],
    make: (d, i) => runScene(d, counts(i.frames), counts(i.answers)),
  }),
  numbers: view<{ bits: number; sender: number; receiver: number }>({
    controls: (d) => [{ kind: 'choice', key: 'k', label: 'Bits', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(d.bits) }, num('s', 'R1’s window', 1, 2 ** d.bits, d.sender), num('r', 'R2’s window', 1, 2 ** d.bits, d.receiver)],
    make: (_, i) => numbersScene(Number(i.k), Math.min(Number(i.s), 2 ** Number(i.k)), Math.min(Number(i.r), 2 ** Number(i.k))),
  }),
  curve: view<{ bits: number; rate: number; tp: number }>({
    controls: (d) => [num('L', 'Frame, bits', 1000, 40000, d.bits, 1000), num('R', 'Rate, Mbps', 1, 20, d.rate), num('tp', 'One way, ms', 1, 30, d.tp)],
    make: (_, i) => curveScene(Number(i.L), Number(i.R), Number(i.tp)),
  }),
  size: view<{ target: number; rate: number; tp: number }>({
    controls: (d) => [num('e', 'Efficiency wanted, %', 10, 90, d.target, 5), num('R', 'Rate, kbps', 1, 1000, d.rate), num('tp', 'One way, ms', 1, 300, d.tp)],
    make: (_, i) => sizeScene(Number(i.e), Number(i.R), Number(i.tp)),
  }),
  design: view<Design>({
    controls: (d) => [{ kind: 'lines', key: 'q', label: 'The numbers of the question', tries: d.tries.map((t) => ({ name: t.name, lines: FIELDS.map(([k, name]) => `${name}: ${t[k]}`) })), max: 120 }],
    make: (d, i) => designScene(d.protocol, i.q),
  }),
  piggy: view<{ ready: number; patience: number }>({
    controls: (d) => [num('ready', 'R2 has data at, ms', 0, 40, d.ready), num('patience', 'ACK waits at most, ms', 0, 20, d.patience)],
    make: (_, i) => piggyScene(Number(i.ready), Number(i.patience)),
  }),
  three: view<{ frames: number; window: number; lost: string[] }>({
    controls: (d) => [loss('lost', 'Lost sendings', d.lost)],
    make: (d, i) => threeScene(d.frames, d.window, counts(i.lost)),
  }),
}
