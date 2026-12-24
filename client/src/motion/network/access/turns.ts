/* Medium access, chapter 4: taking turns. Polling and the token ring, from ../rules/access.ts. */
import { motion } from '../../record.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type LaneBar, type Panel, type TimePanel } from '../picture.ts'
import { bitLength, polling, ringLatency, slowestRound, tokenRound, tokenUse, type Release } from '../rules/access.ts'
import { count, given, num, tex } from './say.ts'
import { PACE } from './cable.ts'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/* --------------------------------------------------------------- polling */

interface Poll {
  stations: number
  /** The question with the way there and back, and one frame, µs. */
  ask: number
  tt: number
  /** Which station has a frame; all when left out. */
  busy?: boolean[]
  fixed?: boolean
}
function poll(d: Poll, input: Input) {
  const [ask, tt] = [given(input, 'ask', d.ask), given(input, 'tt', d.tt)]
  const names = Array.from({ length: d.stations }, (_, i) => LETTERS[i])
  const has = names.map((_, i) => d.busy?.[i] ?? true)
  const m = net('Polling')
  const bars: LaneBar[] = []
  const ends: number[] = []
  let t = 0
  names.forEach((x, i) => {
    bars.push({ id: `q${i}`, row: 'master', from: t, to: (t += ask), name: `${x}?`, tone: 'seen' })
    if (has[i]) bars.push({ id: `f${i}`, row: x, from: t, to: (t += tt), name: 'frame', tone: 'done' })
    ends.push(t)
  })
  const show = (now: number, k = -1): Panel[] => [{ id: 'lanes', kind: 'lanes', span: t, unit: 'µs', now, rows: ['master', ...names].map((x) => ({ id: x, name: x })), bars: bars.map((b) => (b.id === `f${k}` ? { ...b, tone: 'now' as const } : b)) }]
  names.forEach((x, i) => m.step(has[i] ? `${x} is asked, and sends` : `${x} is asked, and has nothing`, i === 0 ? 'The master asks one station at a time. Nobody speaks without being asked, so nothing ever collides.' : has[i] ? `The question costs ${num(ask)} µs again.` : 'The question was asked for nothing.', show(ends[i], i)))
  const used = has.filter(Boolean).length * tt
  const all = has.every(Boolean)
  m.step('Useful time over all the time', all ? 'Every turn is the same: one question and one frame. So one turn is enough for the fraction.' : 'Silent stations are asked as well, so they lower the fraction.', show(t), { result: all ? `${num(tt)} / (${num(ask)} + ${num(tt)}) = ${num(polling(ask, tt).use)}` : `${num(used)} / ${num(t)} = ${num(used / t)}` })
  return m.done()
}

/* --------------------------------------------------- bits on the ring */

interface Bits {
  length: number
  rate: number
  stations: number
  /** Bits of delay in each station. */
  delay: number
  /** Bits of the token. */
  token?: number
  fixed?: boolean
}
function bits(d: Bits, input: Input) {
  const [length, rate, stations] = [given(input, 'length', d.length), given(input, 'rate', d.rate), given(input, 'stations', d.stations)]
  const r = ringLatency({ length, speed: PACE, rate, stations, bits: d.delay })
  const drawn = Math.min(stations, 8)
  const m = motion({ id: 'bits', eyebrow: 'Token ring', title: 'How many bits fit on the ring?' })
  const R = m.ring('r', Array.from({ length: drawn }, (_, i) => LETTERS[i]), { bits: r.bits <= 120 ? Math.round(r.bits) : undefined })
  R.centre(`${num(bitLength(rate, PACE))} m`, 'for one bit')
  R.arc('one', 1 / drawn, Math.min(1, 1 / r.bits), { tone: 'named' })
  m.step('A bit has a length', `The signal covers ${PACE} m in 1 µs. At ${num(rate)} Mbps, ${num(rate)} ${rate === 1 ? 'bit leaves' : 'bits leave'} in that time, so one bit is ${PACE} / ${num(rate)} m long.`)
  R.centre(`${num(r.cable * rate)} bits`, 'on the cable')
  m.step('Bits on the cable', `${num(length)} m of cable hold ${num(length)} / ${num(bitLength(rate, PACE))} bits.`)
  R.centre(`${num(r.inside * rate)} bits`, 'in the stations')
  m.step('Bits inside the stations', `Each station holds every bit for ${count(d.delay, 'bit time')} before it sends it on. ${count(stations, 'station')}: ${num(stations * d.delay)} bits more.${stations > drawn ? ` The first ${drawn} are drawn.` : ''}`)
  R.centre(`${num(r.bits)} bits`, 'in all')
  R.remove('one')
  if (d.token) R.arc('token', 1 / drawn + Math.min(0.98, d.token / r.bits), Math.min(0.98, d.token / r.bits), { label: 'token', tone: 'named' })
  m.step('The latency of the ring', `${num(r.time)} µs for one trip, or ${num(r.bits)} bits.${d.token ? (r.bits >= d.token ? ` A token of ${d.token} bits fits.` : ` A token of ${d.token} bits does not fit: its head would come back before its tail has left.`) : ''}`, { result: `${num(r.cable * rate)} + ${num(r.inside * rate)} = ${num(r.bits)} bits` })
  return m.done()
}

/* ------------------------------------------------------ the three rules */

interface Token {
  n: number
  tt: number
  tp: number
  release?: Release
  /** Offer all three rules. */
  rules?: boolean
  fixed?: boolean
}
const RULE: Record<Release, [name: string, why: string]> = {
  early: ['After the last bit is sent', 'The holder lets the token go as soon as its last bit has left.'],
  single: ['One token on the ring', 'The holder waits until its last bit has left and the first bit of its frame is back. So there is never more than one token.'],
  delayed: ['After the whole frame is back', 'The holder waits until the last bit of its frame has come round.'],
}
function token(d: Token, input: Input) {
  const release = (input.release ?? d.release ?? 'early') as Release
  const [n, tt, tp] = [given(input, 'n', d.n), given(input, 'tt', d.tt), given(input, 'tp', d.tp)]
  const run = tokenRound(n, tt, tp, release)
  const [first, second] = run.turns
  const a = tp / tt
  const use = tokenUse(n, tt, tp, release)
  const m = net('One round of the token')
  // The ring is cut open at A: it leaves at the left and is back at the right.
  const hop = tp / n
  const show = (now: number, lines: { id: string; tex: string }[], braces: TimePanel['braces']): Panel[] => [
    {
      id: 'ring',
      kind: 'time',
      span: Math.max(first.last, second.start + tt * 0.5) * 1.04,
      unit: 'ms',
      now,
      lanes: [{ id: 'A', name: 'A', x: 0 }, { id: 'B', name: 'B', x: 1 }, { id: 'back', name: 'A again', x: n }],
      sends: [
        { id: 'f', from: 'A', to: 'back', at: 0, tt, tp, name: 'frame of A', tone: now <= first.last ? 'now' : 'done' },
        { id: 't', from: 'A', to: 'B', at: first.free, tt: 0, tp: hop, tone: 'seen' },
      ],
      braces,
    },
    { id: 'sum', kind: 'formula', beside: true, lines },
  ]
  const B = { tt: { id: 'tt', lane: 'A', from: 0, to: tt, label: 'Tt', side: 'left' as const }, hold: { id: 'hold', lane: 'A', from: 0, to: first.free, label: 'A holds the token', side: 'left' as const } }
  const hold = { early: 'T_t', single: String.raw`\max(T_t, T_p)`, delayed: 'T_t + T_p' }[release]
  m.step('A has the token and sends', `The ring is drawn cut open at A: the frame leaves on the left and comes back on the right, Tp = ${num(tp)} ms later.`, show(Math.min(tt, tp), [{ id: 'h', tex: String.raw`T_t = ${tex(tt)},\quad T_p = ${tex(tp)}\ \text{ms}` }], []))
  m.step('When does A let the token go?', RULE[release][1], show(first.free, [{ id: 'h', tex: String.raw`\text{hold} = \now{${hold}} = ${tex(first.free)}\ \text{ms}` }], [{ ...B.hold, tone: 'now' }]))
  m.step('Then the token travels to B', `Between neighbours it needs one part of the ring: Tp / ${n}. Now B may send.`, show(second.start, [{ id: 'h', tex: String.raw`\text{hold} = ${hold} = ${tex(first.free)}\ \text{ms}` }, { id: 's', tex: String.raw`\text{one turn} = \text{hold} + \now{\frac{T_p}{N}} = ${tex(second.start)}` }], [B.hold]))
  const book = { early: String.raw`\frac{1}{1 + a/N}`, single: a <= 1 ? String.raw`\frac{1}{1 + a/N}` : String.raw`\frac{1}{a\,(1 + 1/N)}`, delayed: String.raw`\frac{1}{1 + a\,(N+1)/N}` }[release]
  m.step('Every turn is the same', `All ${n} stations do what A did. So one turn is enough: useful time over the time of the turn.`, show(second.start, [{ id: 's', tex: String.raw`\text{one turn} = ${tex(second.start)}\ \text{ms}` }, { id: 'u', tex: String.raw`\eta = \frac{T_t}{\text{turn}} = \frac{${tex(tt)}}{${tex(second.start)}} = \now{${tex(use)}}` }, { id: 'b', tex: String.raw`\eta = ${book}` }, { id: 'a', tex: String.raw`a = \frac{T_p}{T_t} = ${tex(a)}` }], [B.hold]), { result: `${RULE[release][0].toLowerCase()}: ${num(use)}` })
  return m.done()
}

/* ------------------------------------------------------ the lost token */

interface Lost {
  stations: number
  /** Longest hold and one trip round the ring. */
  hold: number
  tp: number
  unit?: string
  fixed?: boolean
}
function lost(d: Lost, input: Input) {
  const [stations, hold] = [given(input, 'stations', d.stations), given(input, 'hold', d.hold)]
  const unit = d.unit ?? 'ms'
  const m = net('How long may the token stay away?')
  const all = slowestRound(stations, hold, d.tp)
  const step = d.tp / stations
  const holds: LaneBar[] = Array.from({ length: stations }, (_, i) => ({ id: `h${i}`, row: 'token', from: i * (hold + step), to: i * (hold + step) + hold, name: LETTERS[i % 26], tone: 'seen' }))
  const span = all * 1.12
  const show = (now: number, lit: number, late = false): Panel[] => [
    {
      id: 'lanes',
      kind: 'lanes',
      span,
      unit,
      now,
      rows: [{ id: 'token', name: 'token' }, { id: 'monitor', name: 'monitor' }],
      bars: [...holds.map((h, i) => (i === lit ? { ...h, tone: 'now' as const } : h)), { id: 'wait', row: 'monitor', from: 0, to: all, name: 'waits', tone: 'gone' }, ...(late ? [{ id: 'alarm', row: 'monitor', from: all, to: span, tone: 'bad' as const }] : [])],
    },
    { id: 'sum', kind: 'formula', lines: [{ id: 's', tex: late ? String.raw`T_{\max} = N \cdot \text{hold} + T_p = \now{${tex(all)}\ \text{${unit}}}` : lit === 0 ? String.raw`T_{\max} = \now{\text{hold}} + \dots` : lit > 0 ? String.raw`T_{\max} = \now{N} \cdot \text{hold} + \dots` : String.raw`T_{\max} = N \cdot \text{hold} + \now{T_p}` }] },
  ]
  m.step('A uses its full time', `The monitor has just seen the token. A may hold it for ${num(hold)} ${unit} at most.`, show(hold, 0))
  m.step('So does everybody else', `${count(stations, 'station')} hold it for ${num(hold)} ${unit} each. This is the slowest round that is still healthy.`, show(holds.at(-1)!.to, stations - 1))
  m.step('And it has travelled once round', `Together, the ways between the stations are one trip round the ring: ${num(d.tp)} ${unit}.`, show(all, -1))
  m.step('Longer than this means lost', 'Only now can the monitor be sure. An earlier alarm would make a second token while the first one still lives.', show(span, -1, true), { result: `${num(stations)} · ${num(hold)} + ${num(d.tp)} = ${num(all)} ${unit}` })
  return m.done()
}

export const turnViews: Views = {
  poll: view<Poll>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'ask', label: 'One question, µs', min: 1, max: 100, value: d.ask }, { kind: 'number', key: 'tt', label: 'One frame, µs', min: 10, max: 1000, value: d.tt, step: 10 } as Control]), make: poll }),
  bits: view<Bits>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'rate', label: 'Rate, Mbps', min: 1, max: 16, value: d.rate }, { kind: 'number', key: 'length', label: 'Ring, m', min: 200, max: 4000, value: d.length, step: 200 } as Control, { kind: 'number', key: 'stations', label: 'Stations', min: 2, max: 40, value: d.stations }]), make: bits }),
  token: view<Token>({
    controls: (d) => (d.fixed ? [] : [
      ...(d.rules ? [{ kind: 'choice', key: 'release', label: 'The token goes on', options: (Object.keys(RULE) as Release[]).map((r) => [r, RULE[r][0]]), value: d.release ?? 'early' } as Control] : []),
      { kind: 'number', key: 'n', label: 'Stations', min: 2, max: 20, value: d.n },
      { kind: 'number', key: 'tt', label: 'Frame time, ms', min: 1, max: 10, value: d.tt },
      { kind: 'number', key: 'tp', label: 'Ring latency, ms', min: 1, max: 10, value: d.tp },
    ]),
    make: token,
  }),
  lost: view<Lost>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'stations', label: 'Stations', min: 2, max: 50, value: d.stations }, { kind: 'number', key: 'hold', label: `Longest hold, ${d.unit ?? 'ms'}`, min: 1, max: 20, value: d.hold }]), make: lost }),
}
