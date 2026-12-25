/*
  Medium access, chapter 5: hosts on one cable, in space and time. Every start,
  stop and collision comes from ../rules/access.ts; this file only says what
  happened and why.
*/
import type { Moment, Panel, Send, TimePanel, Tone } from '../picture.ts'
import { net } from '../picture.ts'
import { cable, choices, collide, damage, delay, hearing, minFrame, solve, type CableEvent, type CableRule, type Host, type Talk } from '../rules/access.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { and, bitsAndBytes, given, num, tex } from './say.ts'

/** Metres in one microsecond, on copper and in fibre: 2 × 10⁸ m/s. */
export const PACE = 200

/* ------------------------------------------------- any run on one cable */

interface Run {
  /** `x` and all times in `unit`. */
  hosts: Host[]
  rule: CableRule
  unit?: string
  /** What the reader may move: a host's start or its frame's length. */
  set?: { host: string; what: 'ready' | 'tt' | 'x'; label: string; min: number; max: number; step?: number }[]
  /** Let the reader choose the rule. */
  rules?: ('aloha' | 'one' | 'non' | 'p' | 'cd')[]
  /** What the coin of each host shows, slot after slot, under the p rule: 1 is "send". */
  coins?: Record<string, number[]>
  /** The machine the first host's frame is for: is it spoiled there? The other end when left out. */
  to?: string
  /** Tell the story only up to this moment. */
  until?: number
}
const RULES: Record<string, [name: string, rule: Partial<CableRule>]> = {
  aloha: ['Do not listen', { listen: false, detect: false }],
  one: ['Listen, then send at once', { listen: 'one', detect: false }],
  non: ['Listen, else come back later', { listen: 'non', detect: false }],
  p: ['Listen, then toss a coin', { listen: 'p', detect: false }],
  cd: ['Listen before and while sending', { listen: 'one', detect: true }],
}
const setting = (s: NonNullable<Run['set']>[number]) => `${s.host}.${s.what}`

/** The bands of one stretch of sending: both ways along the cable. */
function bands(talk: Talk, i: number, hosts: Host[], tone: Tone): Send[] {
  const ends = [hosts.reduce((a, b) => (b.x < a.x ? b : a)), hosts.reduce((a, b) => (b.x > a.x ? b : a))].filter((h) => h.name !== talk.host)
  const far = Math.max(...ends.map((e) => Math.abs(e.x - talk.x)))
  let named = false
  return ends.map((e) => {
    const tp = Math.abs(e.x - talk.x)
    const name = !named && tp === far ? talk.host : undefined
    if (name) named = true
    return { id: `${talk.host}${i}.${e.name}`, from: talk.host, to: e.name, at: talk.from, tt: talk.to - talk.from, tp, name, tone }
  })
}

function runSteps(data: Run, input: Input) {
  const unit = data.unit ?? 'µs'
  const rule: CableRule = { ...data.rule, ...(input.rule ? RULES[input.rule][1] : {}) }
  const hosts = data.hosts.map((h) => {
    const mine = Object.fromEntries((data.set ?? []).filter((s) => s.host === h.name).map((s) => [s.what, given(input, setting(s), h[s.what])]))
    return { ...h, ...mine, ...(rule.listen === 'p' ? { dice: data.coins?.[h.name] ?? [1] } : {}) }
  })
  const all = cable(hosts, rule)
  const until = data.until ?? Infinity
  const events = all.events.filter((e) => e.t <= until)
  const talks = all.talks.filter((s) => s.from <= until)
  const span = Math.max(...talks.flatMap((s) => hosts.map((h) => hearing(s, h.x)[1])), ...events.map((e) => e.t)) * 1.04
  const at = (name: string) => hosts.find((h) => h.name === name)!
  const t = (v: number) => `${num(v)} ${unit}`
  const n = net('One cable')

  const panel = (now: number, who: string[], moments: Moment[]): Panel[] => [
    {
      id: 'cable',
      kind: 'time',
      shared: true,
      span,
      unit,
      now,
      lanes: hosts.map((h) => ({ id: h.name, name: h.name, x: h.x, tone: who.includes(h.name) ? ('now' as const) : undefined })),
      sends: talks.flatMap((s, i) => bands(s, i, hosts, who.includes(s.host) && s.from <= now && s.to >= now ? 'now' : 'seen')),
      moments,
    } satisfies TimePanel,
  ]
  const seen: Moment[] = []

  /** What makes this event happen. */
  const why = (e: CableEvent): [title: string, reason: string] => {
    const me = at(e.host)
    const heard = talks.filter((s) => s.host !== e.host && s.from <= e.t).map((s) => ({ s, on: hearing(s, me.x) }))
    const busy = heard.filter((h) => h.on[0] <= e.t && e.t < h.on[1]).map((h) => h.s.host)
    if (e.kind === 'busy') return [`${e.host} hears that the cable is busy`, rule.listen === 'non' ? `The signal of ${and(busy)} is passing. ${e.host} goes away and comes back after a random time.` : rule.listen === 'p' ? `The signal of ${and(busy)} is passing. When it falls silent, ${e.host} tosses a coin in every slot.` : `The signal of ${and(busy)} is passing. ${e.host} keeps listening and will send the moment it falls silent.`]
    if (e.kind === 'start') {
      const coming = heard.filter((h) => h.on[0] > e.t && h.s.from < e.t)
      const ended = heard.filter((h) => h.on[1] === e.t)
      const again = e.try > 1 ? `Try ${e.try}. ` : ''
      if (!rule.listen) return [`${e.host} sends`, busy.length ? `${e.host} does not listen first, so it does not know that ${and(busy)} is on the cable.` : `Its frame is ready, and nobody has to be asked.`]
      if (coming.length) return [`${e.host} starts too`, `${again}${e.host} hears nothing, so it may send. But the signal of ${and(coming.map((c) => c.s.host))} is already on its way and arrives in ${t(Math.min(...coming.map((c) => c.on[0])) - e.t)}.`]
      if (rule.listen === 'p' && heard.length) return [`The coin of ${e.host} says: send`, `The cable is silent. In every slot ${e.host} sends with chance p, and otherwise waits for the next slot.`]
      if (ended.length) return [`${e.host} sends as soon as it is silent`, `${again}The last bit of ${and(ended.map((c) => c.s.host))} has just passed ${e.host}, so ${e.host} starts at once.`]
      return [`${e.host} listens, then sends`, `${again}No signal is passing here, so nothing speaks against sending.`]
    }
    if (e.kind === 'notice') return [`${e.host} notices the collision`, `The signal of ${and(busy)} arrives while ${e.host} is still sending. ${e.host} stops${rule.jam ? ' and sends a short jam, so that every host notices' : ' at once'}.`]
    if (e.kind === 'stop') return [`${e.host} picks slot ${e.pick} of ${e.choices}`, `This frame has met ${e.collisions === 1 ? 'its first collision' : `${e.collisions} collisions`}, so it picks one of 0 to ${e.choices - 1}. It waits ${e.pick} × ${t(rule.slot ?? 2 * (Math.max(...hosts.map((h) => h.x)) - Math.min(...hosts.map((h) => h.x))))}.`]
    if (e.kind === 'give up') return [`${e.host} gives up`, 'After 16 collisions the frame is dropped, and the layer above is told.']
    const mine = talks.filter((s) => s.host === e.host).at(-1)!
    const goal = data.to && data.to !== e.host ? at(data.to) : hosts.reduce((a, b) => (Math.abs(b.x - me.x) > Math.abs(a.x - me.x) ? b : a))
    const bad = damage(talks, mine, goal.x)
    if (bad !== null && rule.detect) return [`${e.host} is finished, and fooled`, `${e.host} heard nothing while it was sending, so it believes that the frame arrived. At ${goal.name} it is destroyed.`]
    if (bad !== null) return [`${e.host} is finished`, `The frame is destroyed at ${goal.name}. ${e.host} does not listen while it sends, so it finds out only when no answer comes.`]
    return [`${e.host} has sent its frame`, `No other signal was on the cable with it, so ${goal.name} can read every bit.`]
  }

  // What several hosts do at one moment is one step, as long as it is the same thing.
  const thing = (e: CableEvent) => `${e.t} ${e.kind} ${e.kind === 'stop' ? `${e.pick} ${e.choices}` : ''}`
  const steps = new Map<string, CableEvent[]>()
  for (const e of [...events].sort((a, b) => a.t - b.t)) steps.set(thing(e), [...(steps.get(thing(e)) ?? []), e])
  for (const same of steps.values()) {
    const e = same[0]
    same.filter((x) => x.kind === 'notice').forEach((x) => seen.push({ id: `${x.host}${x.t}`, lane: x.host, at: x.t, label: 'noticed', tone: 'bad' }))
    const [title, reason] = why(e)
    const names = same.map((x) => x.host)
    const both = names.length > 1
    n.step(both ? title.replace(e.host, and(names)).replace('then sends', 'then send').replace(/\b(hears|starts|sends|listens|notices|picks|has|is)\b/, (v) => ({ hears: 'hear', starts: 'start', sends: 'send', listens: 'listen', notices: 'notice', picks: 'pick', has: 'have', is: 'are' })[v]!) : title, both ? same.map((x) => why(x)[1]).filter((x, k, all) => all.indexOf(x) === k).slice(0, 1).join(' ') : reason, panel(e.t, names, seen))
  }
  const lost = talks.filter((s) => hosts.some((h) => h.name !== s.host && damage(talks, s, h.x) !== null)).length
  n.step('The whole story', lost ? 'Hatched: places where two signals are on the cable at the same time. Nothing sent there can be read.' : 'No two signals were at one place at the same time, so nothing was lost.', panel(span, [], seen), { result: `${talks.length - lost} of ${talks.length} ${talks.length === 1 ? 'transmission' : 'transmissions'} arrived whole` })
  return n.done()
}

/* --------------------------------------- how long does silence deceive? */

interface Blind {
  /** metres */
  length: number
  /** When B starts to listen, in tenths of Tp. */
  at: number
  fixed?: boolean
}
function blind(d: Blind, input: Input) {
  const length = given(input, 'length', d.length)
  const tp = length / PACE
  const t = (given(input, 'at', d.at) / 10) * tp
  const fooled = t < tp
  const n = net('The blind time')
  const show = (now: number, o: { who?: 'A' | 'B' | null; note?: string; clash?: boolean; brace?: Tone; lines?: { id: string; tex: string }[] }): Panel[] => [
    {
      id: 'cable',
      kind: 'time',
      shared: true,
      span: 2.6 * tp,
      unit: 'µs',
      now,
      lanes: [
        { id: 'A', name: 'A', x: 0, tone: o.who === 'A' ? 'now' : undefined },
        { id: 'B', name: 'B', x: 1, tone: o.who === 'B' ? 'now' : undefined, note: o.note ? [{ at: t, text: o.note }] : undefined },
      ],
      sends: [
        { id: 'a', from: 'A', to: 'B', at: 0, tt: 1.5 * tp, tp, name: "A's frame", tone: o.who === 'A' ? 'now' : 'seen' },
        ...(o.clash ? [{ id: 'b', from: 'B', to: 'A', at: t, tt: 0.6 * tp, tp, name: 'B', tone: o.who === 'B' ? ('now' as const) : ('seen' as const) }] : []),
      ],
      braces: o.brace ? [{ id: 'blind', lane: 'A', from: 0, to: tp, label: 'Tp', side: 'left', tone: o.brace }] : [],
    },
    { id: 'sum', kind: 'formula', beside: true, lines: o.lines ?? [{ id: 'v', tex: String.raw`\text{blind time} = \dots` }] },
  ]
  const known = { id: 'v', tex: String.raw`\text{blind time} = \now{T_p = \frac{d}{v}}` }
  n.step('A has started', 'Its first bit is on the cable. Nobody else can know that yet, because a signal has to travel.', show(Math.min(t, tp) * 0.8, { who: 'A' }))
  n.step(`B listens after ${num(t)} µs`, fooled ? `Silence. The first bit of A arrives only at ${num(tp)} µs. By the rule, B may send.` : `The first bit of A arrived at ${num(tp)} µs. B hears it, and waits.`, show(t, { who: 'B', note: fooled ? 'silence' : 'busy' }))
  if (fooled) n.step('So B sends, and both frames are lost', 'B has kept the rule, and the frames collide anyway. Silence means only that nothing has arrived here yet.', show(2.6 * tp, { who: null, note: 'silence', clash: true }))
  else n.step('No collision', 'Once the first bit has passed a host, that host knows. From then on listening protects the frame.', show(2.6 * tp, { who: null, note: 'busy' }))
  n.step('How long can B be fooled?', 'From the start of A until its first bit reaches the farthest host. That is one propagation delay, whatever the frame length.', show(2.6 * tp, { who: null, note: fooled ? 'silence' : 'busy', clash: fooled, brace: 'now', lines: [known] }))
  n.step('Put the numbers in', `${num(length)} m at ${PACE} m in each µs.`, show(2.6 * tp, { who: null, note: fooled ? 'silence' : 'busy', clash: fooled, brace: 'seen', lines: [{ ...known, tex: known.tex.replace(/\\now\{(.*)\}$/, '$1') }, { id: 'n', tex: String.raw`= \frac{${tex(length)}}{${PACE}} = \now{${tex(tp)}\ \text{µs}}` }] }), { result: `blind for ${num(tp)} µs` })
  return n.done()
}

/* ---------------------------- a protocol that listens for a fixed time */

interface Sense {
  /** metres, metres in one unit of time */
  d: number
  v: number
  /** Q begins to listen this long after P has started, and listens this long. */
  begin: number
  listen: number
  max: number
  fixed?: boolean
}
function sense(s: Sense, input: Input) {
  const d = given(input, 'd', s.d)
  const begin = given(input, 'begin', s.begin)
  const arrive = d / s.v
  const go = begin + s.listen
  const safe = arrive <= go
  const n = net('Does Q hear P in time?')
  const span = Math.max(s.max / s.v, go, arrive) * 1.35
  const show = (now: number, who: 'P' | 'Q' | null, o: { heard?: boolean; clash?: boolean; listen?: Tone; lines: { id: string; tex: string }[] }): Panel[] => [
    {
      id: 'air',
      kind: 'time',
      shared: true,
      span,
      now,
      lanes: [
        { id: 'P', name: 'P', x: 0, tone: who === 'P' ? 'now' : undefined },
        { id: 'Q', name: 'Q', x: 1, tone: who === 'Q' ? 'now' : undefined },
      ],
      sends: [
        { id: 'p', from: 'P', to: 'Q', at: 0, tt: span, tp: arrive, name: 'P', tone: who === 'P' ? 'now' : 'seen' },
        ...(o.clash ? [{ id: 'q', from: 'Q', to: 'P', at: go, tt: span, tp: arrive, name: 'Q', tone: 'bad' as const }] : []),
      ],
      braces: [{ id: 'l', lane: 'Q', from: begin, to: go, label: 'listens', side: 'right', tone: o.listen }],
      moments: o.heard ? [{ id: 'h', lane: 'Q', at: arrive, label: 'heard', side: 'right', tone: 'now' }] : [],
    },
    { id: 'sum', kind: 'formula', beside: true, lines: o.lines },
  ]
  const one = { id: 'a', tex: String.raw`\text{arrives} = \frac{d}{v} = \frac{${tex(d)}}{${tex(s.v)}} = ${tex(arrive)}` }
  const two = { id: 'g', tex: String.raw`\text{starts} = ${begin ? `${tex(begin)} + ` : ''}${tex(s.listen)}${begin ? ` = ${tex(go)}` : ''}` }
  n.step('P sends, Q listens', `P starts at 0. Q listens from ${num(begin)} on, for ${num(s.listen)} units. Until then it is silent.`, show(Math.min(arrive, go) * 0.7, 'P', { lines: [{ id: 'a', tex: String.raw`\text{arrives} = \now{\frac{d}{v}}` }] }))
  n.step('When is the first bit at Q?', `${num(d)} m at ${num(s.v)} m in each unit of time.`, show(arrive, 'P', { heard: arrive <= go && arrive >= begin, lines: [{ ...one, tex: one.tex.replace(`= ${tex(arrive)}`, String.raw`= \now{${tex(arrive)}}`) }] }))
  n.step('When would Q start?', 'At the end of its listening time, if it has heard nothing up to then.', show(Math.max(go, arrive), 'Q', { listen: 'now', heard: arrive <= go && arrive >= begin, lines: [one, { ...two, tex: two.tex.replace(/= (.*)$/, String.raw`= \now{$1}`) }] }))
  n.step(safe ? 'P is heard in time' : 'Q is one step too early', safe ? 'The first bit arrives while Q still listens, or earlier. Q hears it, and waits.' : `At ${num(go)} Q has heard nothing, so it sends. The first bit of P arrives at ${num(arrive)}. The frames collide.`, show(span, safe ? null : 'Q', { heard: safe && arrive >= begin, clash: !safe, lines: [one, two] }), { result: safe ? 'no collision' : 'collision' })
  n.step('The farthest safe place', `The two moments may just be equal. Then the distance is ${num(s.v)} times ${num(go)}.`, show(span, null, { heard: safe && arrive >= begin, clash: !safe, lines: [one, two, { id: 'm', tex: String.raw`\frac{d}{v} \le ${tex(go)} \;\Rightarrow\; d \le \now{${tex(s.v * go)}\ \text{m}}` }] }), { result: `safe up to ${num(s.v * go)} m` })
  return n.done()
}

/* -------------------------------------------- the smallest frame, derived */

interface Least {
  /** metres, Mbps */
  length: number
  rate: number
  /** Repeaters on the way and the delay of each, in µs. */
  repeaters?: number
  each?: number
  fixed?: boolean
}
const leastControls = (d: Least): Control[] =>
  d.fixed
    ? []
    : [
        { kind: 'number', key: 'length', label: 'Cable, m', min: 100, max: 2500, value: d.length, step: 100 } as Control,
        { kind: 'number', key: 'rate', label: 'Rate, Mbps', min: 10, max: 1000, value: d.rate, step: 10 } as Control,
      ]

function least(d: Least, input: Input) {
  const length = given(input, 'length', d.length)
  const rate = given(input, 'rate', d.rate)
  const c = { rate, length, speed: PACE, repeaters: d.repeaters, each: d.each }
  const tp = delay(c)
  const bits = minFrame(c)
  const late = 0.94 * tp
  const news = collide(tp, late)!
  const n = net('The smallest frame')
  const T = String.raw
  const LINE = {
    tp: d.repeaters ? T`T_p = \frac{d}{v} + ${d.repeaters} \cdot ${tex(d.each!)} = ${tex(tp)}\ \text{µs}` : T`T_p = \frac{d}{v} = \frac{${tex(length)}}{${PACE}} = ${tex(tp)}\ \text{µs}`,
    need: T`T_t \ge \now{T_p + T_p}`,
    bits: T`L = T_t\,R \ge \now{2\,T_p\,R}`,
    value: T`L \ge 2 \cdot ${tex(tp)} \cdot ${tex(rate)} = \now{${tex(bits)}}`,
  }
  const show = (now: number, o: { b?: boolean; tt?: number; lines: (keyof typeof LINE)[]; braces?: TimePanel['braces']; moments?: Moment[]; who: 'A' | 'B' | null; bad?: boolean }): Panel[] => [
    {
      id: 'cable',
      kind: 'time',
      shared: true,
      span: 2.75 * tp,
      unit: 'µs',
      now,
      lanes: [
        { id: 'A', name: 'A', x: 0, tone: o.who === 'A' ? (o.bad ? 'bad' : 'now') : undefined },
        { id: 'B', name: 'B', x: 1, tone: o.who === 'B' ? 'now' : undefined },
      ],
      sends: [
        { id: 'a', from: 'A', to: 'B', at: 0, tt: o.tt ?? 2 * tp, tp, name: "A's frame", tone: o.who === 'A' ? 'now' : 'seen' },
        ...(o.b ? [{ id: 'b', from: 'B', to: 'A', at: late, tt: 0.3 * tp, tp, name: 'B', tone: o.who === 'B' ? ('now' as const) : ('seen' as const) }] : []),
      ],
      braces: o.braces,
      moments: o.moments,
    },
    { id: 'sum', kind: 'formula', beside: true, lines: o.lines.map((id, i) => ({ id, tex: i === o.lines.length - 1 ? LINE[id] : LINE[id].replace(/\\now\{((?:[^{}]|\{[^{}]*\})*)\}/g, '$1') })) },
  ]
  const one = { id: 'one', lane: 'A', from: 0, to: tp, label: 'Tp', side: 'left' as const }
  const two = { id: 'two', lane: 'A', from: tp, to: 2 * tp, label: 'Tp', side: 'left' as const }
  const hitB: Moment = { id: 'hb', lane: 'B', at: news.b, label: 'clash', side: 'right', tone: 'bad' }
  const hitA: Moment = { id: 'ha', lane: 'A', at: news.a, label: 'told', side: 'left', tone: 'bad' }
  n.step('A starts to send', `The first bit is on its way to B, the farthest host. The trip takes ${num(tp)} µs${d.repeaters ? ', with the wait inside each repeater' : ''}.`, show(late, { lines: ['tp'], who: 'A' }))
  n.step('B starts just before the bit arrives', 'B has heard nothing yet, so it is allowed to send. This is the latest moment at which B can still make the mistake.', show(tp, { b: true, lines: ['tp'], who: 'B', braces: [{ ...one, tone: 'now' }], moments: [hitB] }))
  n.step('The news travels back', 'B notices almost at once. A knows nothing until the signal of B has come all the way: another Tp.', show(2 * tp, { b: true, lines: ['tp', 'need'], who: null, braces: [one, { ...two, tone: 'now' }], moments: [hitB, hitA] }))
  n.step('A must still be sending then', 'A host listens only while it sends. So its frame must last at least until the news of the latest collision is back.', show(2 * tp, { b: true, lines: ['tp', 'need', 'bits'], who: 'A', braces: [one, two], moments: [hitB, hitA] }))
  n.step('Put the numbers in', `At ${num(rate)} Mbps, ${num(2 * tp)} µs are ${num(rate)} × ${num(2 * tp)} bits.`, show(2 * tp, { b: true, lines: ['tp', 'need', 'bits', 'value'], who: null, braces: [one, two], moments: [hitB, hitA] }), { result: bitsAndBytes(bits) })
  n.step('What a shorter frame does', 'This frame ends after 1.3 Tp. A has stopped listening when the news comes back, so it believes that the frame arrived. Nobody sends it again.', show(2.5 * tp, { b: true, tt: 1.3 * tp, lines: ['tp', 'need', 'bits', 'value'], who: 'A', bad: true, moments: [hitB, { id: 'ha', lane: 'A', at: 1.3 * tp, label: 'ended', side: 'left', tone: 'bad' }] }))
  return n.done()
}

/* ------------------------------------------------ one of four is unknown */

interface Unknown {
  /** bits, Mbps, metres, metres per µs. */
  bits: number
  rate: number
  length: number
  speed: number
  find: 'bits' | 'rate' | 'length' | 'speed'
  fixed?: boolean
}
const QUANTITY = {
  bits: { name: 'Frame size', symbol: 'L', unit: 'bits', min: 100, max: 10000, step: 100, turned: String.raw`L = \frac{2\,R\,d}{v}`, why: 'The formula is already solved for L.' },
  rate: { name: 'Rate', symbol: 'R', unit: 'Mbps', min: 10, max: 1000, step: 10, turned: String.raw`R = \frac{L\,v}{2\,d}`, why: 'The highest rate at which this frame still lasts one round trip.' },
  length: { name: 'Cable', symbol: 'd', unit: 'm', min: 100, max: 5000, step: 100, turned: String.raw`d = \frac{L\,v}{2\,R}`, why: 'The longest cable on which this frame still lasts one round trip.' },
  speed: { name: 'Signal speed', symbol: 'v', unit: 'm/µs', min: 100, max: 300, step: 10, turned: String.raw`v = \frac{2\,R\,d}{L}`, why: 'The slowest signal that is back before the frame ends.' },
} as const
const ALL = ['bits', 'rate', 'length', 'speed'] as const

function unknown(d: Unknown, input: Input) {
  const find = (input.find ?? d.find) as Unknown['find']
  const v = Object.fromEntries(ALL.map((k) => [k, given(input, k, d[k])])) as Record<Unknown['find'], number>
  v[find] = solve({ ...v, [find]: undefined })
  const [tp, tt] = [v.length / v.speed, v.bits / v.rate]
  const n = net('Four numbers, one rule')
  const S = (k: Unknown['find']) => (k === find ? String.raw`\now{${QUANTITY[k].symbol}}` : tex(v[k]))
  const lines = [
    { id: 'rule', tex: String.raw`\frac{L}{R} = \frac{2\,d}{v}` },
    { id: 'turned', tex: QUANTITY[find].turned.replace(`${QUANTITY[find].symbol} =`, String.raw`\now{${QUANTITY[find].symbol}} =`) },
    { id: 'in', tex: String.raw`\frac{${S('bits')}}{${S('rate')}} = \frac{2 \cdot ${S('length')}}{${S('speed')}}` },
    { id: 'out', tex: String.raw`${QUANTITY[find].symbol} = \now{${tex(v[find])}\ \text{${QUANTITY[find].unit}}}` },
  ]
  const panels = (k: number, now: number, braces: TimePanel['braces'] = []): Panel[] => [
    { id: 'cable', kind: 'time', span: 3.1 * tp, unit: 'µs', now, lanes: [{ id: 'A', name: 'A', x: 0 }, { id: 'B', name: 'B', x: 1 }], sends: [{ id: 'a', from: 'A', to: 'B', at: 0, tt, tp, name: 'frame', tone: 'seen' }, { id: 'b', from: 'B', to: 'A', at: tp, tt: 0, tp, name: 'news', tone: k === 0 ? 'now' : 'seen' }], braces },
    { id: 'sum', kind: 'formula', beside: true, lines: lines.slice(0, k + 1) },
  ]
  const sides: TimePanel['braces'] = [{ id: 'tt', lane: 'A', from: 0, to: tt, label: 'L / R', side: 'left', tone: 'now' }]
  n.step('The frame lasts as long as the round trip', 'The left side is the time to send the frame, the right side the way there and back.', panels(0, 2 * tp, sides))
  n.step(`Turn it round for ${QUANTITY[find].symbol}`, QUANTITY[find].why, panels(1, 2 * tp, sides))
  n.step('Put the three known numbers in', 'Mbps times µs gives bits, and m/µs times µs gives metres, so no power of ten is needed.', panels(2, 2 * tp, sides))
  n.step(`${QUANTITY[find].name}: ${num(v[find])} ${QUANTITY[find].unit}`, `Check: the frame lasts ${num(tt)} µs, and one way takes ${num(tp)} µs.`, panels(3, 2 * tp, sides), { result: `${QUANTITY[find].symbol} = ${num(v[find])} ${QUANTITY[find].unit}${find === 'bits' ? `, ${num(v.bits / 8)} bytes` : ''}` })
  return n.done()
}

/* ------------------------------------------------------ repeaters and jam */

interface Relay {
  /** One-way travel on each piece of cable, µs; one more than there are repeaters. */
  pieces: number[]
  each: number
  rate: number
  jam?: number
}
function relay(d: Relay, input: Input) {
  const each = given(input, 'each', d.each)
  const names = ['A', ...d.pieces.slice(1).map((_, i) => `Rep ${i + 1}`), 'B']
  let x = 0
  const lanes = names.map((name, i) => ({ id: name, name, x: (x += i ? d.pieces[i - 1] : 0) }))
  /** The hops of a thin signal from one end to the other, waiting inside each repeater. */
  const way = (from: number, back: boolean) => {
    const order = back ? [...names].reverse() : names
    const pieces = back ? [...d.pieces].reverse() : d.pieces
    let t = from
    return pieces.map((tp, i) => {
      const s: Send = { id: `${back ? 'b' : 'a'}${i}`, from: order[i], to: order[i + 1], at: t, tt: 0, tp, tone: 'seen' }
      t += tp + (i < pieces.length - 1 ? each : 0)
      return s
    })
  }
  const there = way(0, false)
  const tp = d.pieces.reduce((a, b) => a + b, 0) + (d.pieces.length - 1) * each
  const back = way(tp, true)
  const bits = 2 * tp * d.rate
  const waits = (s: Send[]) => s.slice(1).map((g, i) => ({ id: `w${g.id}`, lane: g.from, from: g.at - each, to: g.at, label: `${num(each)}`, side: 'right' as const, tone: 'now' as const, i }))
  const n = net('Repeaters')
  const show = (now: number, sends: Send[], braces: TimePanel['braces'], lines: { id: string; tex: string }[]): Panel[] => [
    { id: 'cable', kind: 'time', span: 2.15 * tp, unit: 'µs', now, lanes, sends, braces },
    { id: 'sum', kind: 'formula', lines },
  ]
  const wire = d.pieces.reduce((a, b) => a + b, 0)
  const one = { id: 'one', tex: String.raw`T_p = \now{${tex(wire)}} + ${d.pieces.length - 1} \cdot ${tex(each)} = ${tex(tp)}\ \text{µs}` }
  n.step('The signal leaves A', 'Every piece of cable takes its own time.', show(d.pieces[0], [...there, ...back], [], [{ id: 'one', tex: String.raw`T_p = \now{${tex(wire)}} + \dots` }]))
  n.step('Each repeater holds it for a moment', `A repeater reads the signal and sends it on fresh. That adds ${num(each)} µs each time.`, show(tp, [...there, ...back], waits(there), [{ ...one, tex: one.tex.replace(String.raw`\now{${tex(wire)}}`, tex(wire)).replace(`${d.pieces.length - 1} \\cdot ${tex(each)}`, String.raw`\now{${d.pieces.length - 1} \cdot ${tex(each)}}`) }]))
  n.step('And holds the news on the way back', 'The collision has to pass the same repeaters again, so their delay counts twice.', show(2 * tp, [...there, ...back], waits(back), [{ ...one, tex: one.tex.replace(/\\now\{([^}]*)\}/, '$1') }, { id: 'two', tex: String.raw`2\,T_p = \now{${tex(2 * tp)}\ \text{µs}}` }]))
  const lines = [{ ...one, tex: one.tex.replace(/\\now\{([^}]*)\}/, '$1') }, { id: 'two', tex: String.raw`2\,T_p = ${tex(2 * tp)}\ \text{µs}` }, { id: 'l', tex: String.raw`L = 2\,T_p\,R = \now{${tex(bits)}\ \text{bits}}` }]
  n.step('The frame must last that long', `${num(2 * tp)} µs at ${num(d.rate)} Mbps.`, show(2 * tp, [...there, ...back], [], lines), { result: bitsAndBytes(bits) })
  if (d.jam) n.step('When the question adds the jam', `Some questions want the sender to notice and then still send a jam of ${d.jam} bits inside the frame time. Then the jam is added once.`, show(2 * tp, [...there, ...back], [], [...lines, { id: 'j', tex: String.raw`${tex(bits)} + ${d.jam} = \now{${tex(bits + d.jam)}\ \text{bits}}` }]), { result: `with the jam: ${num(bits + d.jam)} bits` })
  return n.done()
}

export const cableViews: Views = {
  /** Any hosts, any rule: what happens on the cable, event by event. */
  cable: view<Run>({
    controls: (d) => [
      ...(d.rules ? [{ kind: 'choice', key: 'rule', label: 'Rule', options: d.rules.map((r) => [r, RULES[r][0]]) } as Control] : []),
      ...(d.set ?? []).map((s) => ({ kind: 'number', key: setting(s), label: s.label, min: s.min, max: s.max, value: d.hosts.find((h) => h.name === s.host)![s.what], step: s.step }) as Control),
    ],
    problems: (d) => (d.hosts.length < 2 ? ['a cable needs two hosts'] : []),
    make: runSteps,
  }),
  blind: view<Blind>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'at', label: 'B listens at, tenths of Tp', min: 1, max: 20, value: d.at }, { kind: 'number', key: 'length', label: 'Cable, m', min: 100, max: 3000, value: d.length, step: 100 }]),
    make: blind,
  }),
  sense: view<Sense>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'd', label: 'Distance of Q, m', min: 10, max: d.max, value: d.d, step: 10 }, { kind: 'number', key: 'begin', label: 'Q begins to listen at', min: 0, max: 5, value: d.begin }]),
    make: sense,
  }),
  least: view<Least>({ controls: leastControls, make: least }),
  unknown: view<Unknown>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'find', label: 'Find', options: ALL.map((k) => [k, QUANTITY[k].name]), value: d.find }, ...ALL.map((k) => ({ kind: 'number', key: k, label: `${QUANTITY[k].name}, ${QUANTITY[k].unit}`, min: QUANTITY[k].min, max: QUANTITY[k].max, value: d[k], step: QUANTITY[k].step }) as Control)]),
    make: unknown,
  }),
  relay: view<Relay>({ controls: (d) => [{ kind: 'number', key: 'each', label: 'Delay in a repeater, µs', min: 0, max: 10, value: d.each }], make: relay }),
}
export { choices }
