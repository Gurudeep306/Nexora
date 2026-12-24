/* Medium access, chapter 4: radio. Who hears whom, and the 802.11 cycle, from ../rules/access.ts. */
import { motion } from '../../record.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type MapPacket, type MapPanel, type Panel, type TimePanel, type Tone } from '../picture.ts'
import { wifi, type Air, type Radio, type RadioEvent } from '../rules/access.ts'
import { and, given, num } from './say.ts'

/* ----------------------------------------------- hidden and exposed hosts */

interface Hidden {
  /** Machines in a row, one step apart; who sends to whom. */
  hosts: string[]
  /** The access point, when there is one. */
  ap?: string
  /** The first talk and the second one that wants to start. */
  first: [string, string]
  second: [string, string]
  /** How many steps a radio reaches. */
  range?: number
  /** The reader moves the range. */
  move?: boolean
}
function hidden(d: Hidden, input: Input) {
  const range = given(input, 'range', d.range ?? 1)
  const x = (h: string) => d.hosts.indexOf(h)
  const hears = (a: string, b: string) => Math.abs(x(a) - x(b)) <= range
  const [s1, r1] = d.first
  const [s2, r2] = d.second
  const n = net('Who hears whom')
  const links = d.hosts.flatMap((a, i) => d.hosts.slice(i + 1).filter((b) => hears(a, b) && x(b) - i === 1).map((b) => ({ a, b, state: 'wireless' as const })))
  const map = (tones: Record<string, Tone>, notes: Record<string, string>, packets: MapPacket[]): Panel[] => [
    { id: 'air', kind: 'map', turn: false, nodes: d.hosts.map((h, i) => ({ id: h, part: h === d.ap ? ('access' as const) : ('laptop' as const), name: h, at: [i, 0] as [number, number], tone: tones[h], note: notes[h] })), links, packets } satisfies MapPanel,
    {
      id: 'table',
      kind: 'table',
      cols: ['Machine', `hears ${s1}`, `hears ${s2}`],
      rows: d.hosts.map((h) => ({ id: h, cells: [h, h === s1 ? 'sends' : hears(h, s1) ? 'yes' : 'no', h === s2 ? 'sends' : hears(h, s2) ? 'yes' : 'no'], tone: tones[h] })),
    },
  ]
  const senses = hears(s2, s1)
  const hurt1 = r1 !== s2 && hears(r1, s2)
  const hurt2 = r2 !== s1 && hears(r2, s1)
  n.step('A radio reaches only so far', `Each machine hears the ones up to ${num(range)} ${range === 1 ? 'step' : 'steps'} away. There is no cable that carries the signal to all.`, map({}, {}, []))
  n.step(`${s1} sends to ${r1}`, `${and(d.hosts.filter((h) => h !== s1 && hears(h, s1)))} ${d.hosts.filter((h) => h !== s1 && hears(h, s1)).length > 1 ? 'hear' : 'hears'} it.`, map({ [s1]: 'now' }, { [s1]: 'sends' }, [{ id: 'one', at: r1, via: undefined, name: s1, tone: 'seen' }]))
  n.step(`${s2} listens first`, senses ? `${s2} hears ${s1}, so by the rule of CSMA it has to wait.` : `${s2} hears nothing, because ${s1} is too far away. By the rule of CSMA it may send.`, map({ [s2]: 'now' }, { [s1]: 'sends', [s2]: senses ? 'hears it' : 'silence' }, [{ id: 'one', at: r1, name: s1, tone: 'seen' }]))
  if (!senses && hurt1) n.step(`Both signals meet at ${r1}`, `${r1} hears ${s1} and ${s2} at once and can read neither. Neither sender notices. ${s2} is a hidden station for ${s1}.`, map({ [r1]: 'bad' }, { [s1]: 'sends', [s2]: 'sends', [r1]: 'noise' }, [{ id: 'one', at: r1, name: s1, tone: 'bad' }, { id: 'two', at: r1, name: s2, tone: 'bad' }]), { result: 'silence at the sender, noise at the receiver' })
  else if (senses && !hurt1 && !hurt2) n.step(`${s2} waits for nothing`, `${r1} does not hear ${s2}, and ${r2} does not hear ${s1}. Both frames would arrive. ${s2} is an exposed station.`, map({ [r2]: 'now' }, { [s1]: 'sends', [s2]: 'waits', [r2]: 'would hear it well' }, [{ id: 'one', at: r1, name: s1, tone: 'done' }]), { result: 'noise at the sender, silence at the receiver' })
  else if (senses) n.step('Here waiting is right', `${hurt1 ? r1 : r2} would hear both signals at once. Listening before sending has prevented a collision.`, map({ [hurt1 ? r1 : r2]: 'now' }, { [s1]: 'sends', [s2]: 'waits' }, [{ id: 'one', at: r1, name: s1, tone: 'done' }]), { result: 'no collision' })
  else n.step('Both may send', `No receiver hears both senders, so both frames arrive.`, map({}, { [s1]: 'sends', [s2]: 'sends' }, [{ id: 'one', at: r1, name: s1, tone: 'done' }, { id: 'two', at: r2, name: s2, tone: 'done' }]), { result: 'no collision' })
  return n.done()
}

/* --------------------------------------------------------- the 802.11 cycle */

interface Cycle {
  radios: Radio[]
  air?: Air
  /** The reader sets the first counter of these. */
  set?: string[]
}
/** Not to scale with a real network: chosen so that every part can be seen. SIFS < DIFS, as in the standard. */
const AIR: Air = { sifs: 1, slot: 2, difs: 5, ack: 3 }
const LABEL: Record<RadioEvent['kind'], string> = { difs: 'DIFS', count: '', frozen: 'waits', frame: 'frame', sifs: '', ack: 'ACK', collision: 'collision' }
function cycle(d: Cycle, input: Input) {
  const air = d.air ?? AIR
  const radios = d.radios.map((r) => (d.set?.includes(r.name) ? { ...r, count: [given(input, r.name, r.count[0]), ...r.count.slice(1)] } : r))
  const log = wifi(radios, air)
  const lanes = [...radios.map((r) => r.name), 'AP']
  const m = motion({ id: 'wifi', eyebrow: 'Wi-Fi', title: 'The 802.11 cycle' })
  const L = m.timeline('lanes', { title: 'Time runs to the right', lanes })
  const end = Math.max(...log.map((e) => e.to))
  const drawn = new Map<number, string>()
  /** Draws what has happened up to time t. */
  const upto = (t: number) => {
    log.forEach((e, i) => {
      if (e.from >= t || e.kind === 'sifs') return
      const to = Math.min(e.to, t)
      const text = e.kind === 'count' ? `counts ${e.left}` : LABEL[e.kind]
      if (drawn.has(i)) L.extend(drawn.get(i)!, to)
      else drawn.set(i, L.bar(text, e.from, to, { id: `e${i}`, lane: lanes.indexOf(e.host), tone: e.kind === 'frozen' || e.kind === 'difs' ? 'muted' : e.kind === 'collision' ? 'error' : 'base' }))
      m.mark(drawn.get(i)!, e.kind === 'frozen' || e.kind === 'difs' ? 'muted' : e.kind === 'collision' ? 'error' : e.kind === 'frame' ? 'done' : 'base')
    })
    L.clock(t)
  }
  const sends = [...new Set(log.filter((e) => e.kind === 'frame' || e.kind === 'collision').map((e) => e.from))].sort((a, b) => a - b)
  const names = radios.map((r) => `${r.name} has ${r.count[0]}`)
  upto(air.difs)
  m.step('First, quiet for one DIFS', `Everybody with a frame waits until the air has been silent for a DIFS. Then each counts down its random number of slots: ${and(names)}.`)
  sends.forEach((t, k) => {
    const now = log.filter((e) => e.from === t && (e.kind === 'frame' || e.kind === 'collision'))
    const who = now.map((e) => e.host)
    const frozen = log.filter((e) => e.kind === 'frozen' && e.from === t)
    upto(t)
    m.step(`${and(who)} ${who.length > 1 ? 'reach' : 'reaches'} zero`, frozen.length ? `${and(frozen.map((e) => `${e.host} still has ${e.left}`))} and ${frozen.length > 1 ? 'keep their numbers' : 'keeps its number'} for later. A counter runs only while the air is silent.` : 'Nobody else is counting.')
    const stop = Math.max(...now.map((e) => e.to))
    if (now[0].kind === 'collision') {
      upto(stop)
      m.step('Two frames in the air', `${and(who)} had the same number left, so they start together. Neither hears it. No ACK comes, and each picks a new number from a window twice as large.`)
    } else {
      const ack = log.find((e) => e.kind === 'ack' && e.from >= stop)!
      upto(ack.to)
      m.step('The ACK comes after a SIFS', `A SIFS is shorter than a DIFS. So the ACK is on the air before anybody else may start counting${k === sends.length - 1 ? '.' : ', and then the rest go on from where they stopped.'}`)
    }
  })
  upto(end)
  const order = log.filter((e) => e.kind === 'frame').map((e) => e.host)
  m.step('Everybody has had a turn', 'The numbers were random, but nobody lost the slots already counted. So waiting long makes a turn more likely.', { result: `order: ${order.join(', ')}` })
  return m.done()
}

/* ----------------------------------------------------------- RTS and CTS */

interface Reserve {
  /** Lengths in slots of time. */
  frame: number
  /** The hidden station also wants to send. */
  hidden?: boolean
}
function reserve(d: Reserve, input: Input) {
  const frame = given(input, 'frame', d.frame)
  const [rts, cts, ack, sifs, tp] = [2, 2, 2, 1, 0.3]
  const t = { rts: 0, cts: rts + tp + sifs, data: 0, ack: 0, end: 0 }
  t.data = t.cts + cts + tp + sifs
  t.ack = t.data + frame + tp + sifs
  t.end = t.ack + ack + tp
  const n = net('RTS and CTS')
  // The access point stands in the middle: everything it sends reaches both sides.
  const show = (now: number | undefined, which: string, notes: Record<string, { at: number; text: string }[]>): Panel[] => [
    {
      id: 'air',
      kind: 'time',
      span: t.end * 1.03,
      now,
      lanes: [{ id: 'A', name: 'A', x: 0, note: notes.A }, { id: 'AP', name: 'Access point', x: 1 }, { id: 'C', name: 'C', x: 2, note: notes.C }],
      sends: [
        { id: 'rts', from: 'A', to: 'AP', at: t.rts, tt: rts, tp, name: 'RTS' },
        { id: 'ctsA', from: 'AP', to: 'A', at: t.cts, tt: cts, tp, name: 'CTS' },
        { id: 'ctsC', from: 'AP', to: 'C', at: t.cts, tt: cts, tp, name: 'CTS' },
        { id: 'data', from: 'A', to: 'AP', at: t.data, tt: frame, tp, name: 'frame' },
        { id: 'ackA', from: 'AP', to: 'A', at: t.ack, tt: ack, tp, name: 'ACK' },
        { id: 'ackC', from: 'AP', to: 'C', at: t.ack, tt: ack, tp, name: 'ACK' },
      ].map((s) => ({ ...s, tone: s.id.startsWith(which) ? ('now' as const) : ('seen' as const) })),
    } satisfies TimePanel,
  ]
  const C = [{ at: 0, text: 'hears nothing' }]
  const quiet = [...C, { at: t.cts + cts + tp, text: 'must be silent' }]
  n.step('A asks first', 'A short RTS says who wants to send, and for how long. C is too far away and hears nothing of it.', show(rts + tp, 'rts', { C }))
  n.step('The access point answers for all to hear', 'The CTS repeats the time. C does hear the access point, so C now knows that the air is taken.', show(t.cts + cts + tp, 'cts', { C: quiet }))
  n.step('The long frame is safe', `C keeps silent for the time written in the CTS (its NAV), although it hears nothing of A's frame.`, show(t.data + frame + tp, 'data', { C: quiet }))
  n.step('The ACK ends the reservation', 'It is inside the reserved time too. After it, everybody waits a DIFS and competes again.', show(t.end, 'ack', { C: [...quiet, { at: t.end, text: 'may compete' }] }), { result: `${num(rts + cts + 2 * (sifs + tp))} units of extra time protect a frame of ${num(frame)}` })
  return n.done()
}

export const airViews: Views = {
  hidden: view<Hidden>({ controls: (d) => (d.move ? [{ kind: 'number', key: 'range', label: 'A radio reaches, steps', min: 1, max: d.hosts.length - 1, value: d.range ?? 1 }] : []), make: hidden }),
  wifi: view<Cycle>({ controls: (d) => (d.set ?? []).map((name) => ({ kind: 'number', key: name, label: `First number of ${name}`, min: 0, max: 7, value: d.radios.find((r) => r.name === name)!.count[0] }) as Control), make: cycle }),
  reserve: view<Reserve>({ controls: (d) => [{ kind: 'number', key: 'frame', label: 'Length of the frame', min: 4, max: 24, value: d.frame }], make: reserve }),
}
