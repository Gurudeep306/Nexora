/*
  Two TCP hosts that open, use, close, lose and break a connection. Both follow the state table of tcp.ts (RFC 9293) and nothing else;
  a script says what the two programs do and which segments the network loses. No drawing. tests/network-connection.test.js.

  talk      runs a script: every segment, every change of state
*/
import { STATES, type TcpEvent, type TcpName } from './tcp.ts'

export type Side = 'client' | 'server'
export const other = (s: Side): Side => (s === 'client' ? 'server' : 'client')
export type Flag = 'SYN' | 'ACK' | 'FIN' | 'RST'

export interface Deed {
  at: number
  who: Side
  /** `old`: a delayed copy of a SYN from an earlier connection arrives from the network, in the name of `who`. */
  do: 'connect' | 'listen' | 'close' | 'send' | 'crash' | 'old'
  bytes?: number
  /** The number in an old SYN. */
  seq?: number
}
export interface Script {
  deeds: Deed[]
  /** The first number each side chooses. */
  first?: Partial<Record<Side, number>>
  /** Segments that get lost, counted from 1 in the order they are sent. */
  lose?: number[]
  oneWay?: number
  /** How long a side waits for an answer before it sends again; half as long again for a SYN+ACK. */
  timer?: number
  /** The longest life of a segment. */
  msl?: number
  /** This side closes as soon as it hears the other's FIN, so its ACK and its FIN travel together. */
  together?: Side
}
export interface Segment {
  id: number
  from: Side
  flags: Flag[]
  seq: number
  /** Missing in the very first segment: there is nothing to acknowledge yet. */
  ack?: number
  bytes: number
  leaves: number
  arrives?: number
  /** Why it is sent: a program's deed, an answer to a segment, a timer. */
  why: Deed['do'] | 'answer' | 'timer'
  /** The segment it answers or repeats. */
  of?: number
}
/** One side after something has happened to it. */
export interface Moment {
  at: number
  who: Side
  state: TcpName
  before: TcpName
  /** The number its next byte gets, and the number it wants next; unknown before the other side's SYN. */
  next?: number
  wants?: number
  /** The program's deed, the segment that arrived, or the clock. */
  by: { deed: Deed['do'] } | { segment: number } | { clock: '2MSL' }
}
export interface Talk {
  segments: Segment[]
  moments: Moment[]
  first: Record<Side, number>
  oneWay: number
  end: number
}

interface Host {
  state: TcpName
  next?: number
  wants?: number
  /** Everything before this is acknowledged by the other side. */
  acked: number
  /** The number after our FIN, once it is sent. */
  fin?: number
  /** Sent, and may have to be sent again. */
  open: { end: number; id: number; due: number; again: () => void }[]
  life: number
  /** Bytes the program has handed over before the connection was open. */
  ready: number
}

export function talk(script: Script): Talk {
  const { lose = [], oneWay = 50, timer = 200, msl = 100, together } = script
  const first: Record<Side, number> = { client: 1000, server: 5000, ...script.first }
  const segments: Segment[] = []
  const moments: Moment[] = []
  const fresh = (): Host => ({ state: 'CLOSED', acked: 0, open: [], life: 0, ready: 0 })
  const hosts: Record<Side, Host> = { client: fresh(), server: fresh() }
  const queue: { at: number; n: number; run: () => void }[] = []
  let made = 0
  let now = 0
  const at = (t: number, run: () => void) => queue.push({ at: t, n: made++, run })

  const note = (who: Side, before: TcpName, by: Moment['by']) => {
    const h = hosts[who]
    moments.push({ at: now, who, state: h.state, before, next: h.next, wants: h.wants, by })
  }
  const put = (from: Side, s: Pick<Segment, 'flags' | 'seq' | 'ack' | 'bytes' | 'why' | 'of'>) => {
    const id = segments.length + 1
    const lost = lose.includes(id)
    const segment: Segment = { id, from, leaves: now, ...(lost ? {} : { arrives: now + oneWay }), ...s }
    segments.push(segment)
    if (!lost) at(now + oneWay, () => arrive(other(from), segment))
    if (segments.length > 60) throw new Error('These two never stop. Lose fewer segments.')
    return id
  }
  /** Sends something that uses up numbers, and again when no answer comes; at most three times. */
  const sure = (who: Side, flags: Flag[], bytes: number, why: Segment['why'], of?: number) => {
    const h = hosts[who]
    const seq = h.next!
    h.next = seq + bytes + (flags.includes('SYN') || flags.includes('FIN') ? 1 : 0)
    const end = h.next
    const send = (w: Segment['why'], o?: number) => put(who, { flags, seq, ack: flags.includes('ACK') ? h.wants : undefined, bytes, why: w, of: o })
    const id = send(why, of)
    const life = h.life
    const patience = flags.includes('SYN') && flags.includes('ACK') ? timer * 1.5 : timer
    const entry = {
      end, id, due: now + patience,
      again: () => {
        entry.due = now + patience
        send('timer', id)
      },
    }
    h.open.push(entry)
    let tries = 0
    const watch = () =>
      at(entry.due, () => {
        if (h !== hosts[who] || h.life !== life || !h.open.includes(entry)) return
        if (now >= entry.due) {
          if (++tries > 2) return
          entry.again()
        }
        watch()
      })
    watch()
  }
  const step = (h: Host, e: TcpEvent) => {
    const next = STATES[h.state][e]
    if (!next) throw new Error(`${h.state} does not know ${e}`)
    h.state = next[1]
  }
  const ackOnly = (who: Side, of?: number) => put(who, { flags: ['ACK'], seq: hosts[who].next!, ack: hosts[who].wants, bytes: 0, why: 'answer', of })
  const wait2 = (who: Side) => {
    const h = hosts[who]
    const mine = ++h.life
    at(now + 2 * msl, () => {
      if (h !== hosts[who] || h.life !== mine || h.state !== 'TIME-WAIT') return
      const before = h.state
      step(h, '2MSL')
      note(who, before, { clock: '2MSL' })
    })
  }
  const finish = (who: Side, why: Segment['why'], of?: number) => {
    const h = hosts[who]
    step(h, 'close')
    sure(who, ['FIN', 'ACK'], 0, why, of)
    h.fin = h.next
  }

  function arrive(who: Side, s: Segment) {
    const h = hosts[who]
    const before = h.state
    const has = (f: Flag) => s.flags.includes(f)
    const done = () => note(who, before, { segment: s.id })
    if (has('RST')) {
      if (before === 'SYN-RECEIVED') Object.assign(h, { ...fresh(), state: 'LISTEN' })
      else hosts[who] = fresh()
      return done()
    }
    const refuse = () => {
      done()
      put(who, { flags: ['RST'], seq: s.ack ?? 0, bytes: 0, why: 'answer', of: s.id })
    }
    if (before === 'CLOSED' || (before === 'LISTEN' && !has('SYN'))) return refuse()
    if (before === 'LISTEN') {
      h.wants = s.seq + 1
      h.next = first[who]
      step(h, 'SYN')
      done()
      return sure(who, ['SYN', 'ACK'], 0, 'answer', s.id)
    }
    // An answer to something this side has never sent.
    if (before === 'SYN-SENT' && s.ack !== undefined && s.ack !== h.next) return refuse()
    if (s.ack !== undefined) {
      h.acked = Math.max(h.acked, s.ack)
      h.open = h.open.filter((o) => o.end > s.ack!)
    }
    if (before === 'SYN-SENT') {
      h.wants = s.seq + 1
      step(h, has('ACK') ? 'SYN+ACK' : 'SYN')
      done()
      if (has('ACK')) {
        if (!h.ready) return ackOnly(who, s.id)
        // Data that was waiting carries the ACK.
        sure(who, ['ACK'], h.ready, 'send')
        h.ready = 0
        return
      }
      h.next = first[who]
      h.open = []
      return sure(who, ['SYN', 'ACK'], 0, 'answer', s.id)
    }
    if (has('SYN')) {
      if (before === 'SYN-RECEIVED' && has('ACK')) {
        step(h, 'SYN+ACK')
        return done()
      }
      done()
      // The other side has not heard our answer.
      if (before === 'SYN-RECEIVED') return h.open[0]?.again()
      return ackOnly(who, s.id)
    }
    if (before === 'SYN-RECEIVED' && s.ack === h.next) step(h, 'ACK')
    const isNew = s.seq === h.wants
    if (isNew) h.wants! += s.bytes + (has('FIN') ? 1 : 0)
    const finHeard = h.fin !== undefined && h.acked >= h.fin
    if (has('FIN') && isNew) {
      step(h, h.state === 'FIN-WAIT-1' && finHeard ? 'FIN+ACK' : 'FIN')
      if (together === who && h.state === 'CLOSE-WAIT') {
        finish(who, 'answer', s.id)
        return done()
      }
      done()
      ackOnly(who, s.id)
      if (h.state === 'TIME-WAIT') wait2(who)
      return
    }
    if (finHeard && STATES[h.state].ACK && ['FIN-WAIT-1', 'CLOSING', 'LAST-ACK'].includes(h.state)) {
      step(h, 'ACK')
      if (h.state === 'TIME-WAIT') wait2(who)
    }
    done()
    if (s.bytes || has('FIN')) {
      ackOnly(who, s.id)
      if (h.state === 'TIME-WAIT') wait2(who)
    }
  }

  const act = (d: Deed) => {
    const h = hosts[d.who]
    const before = h.state
    const by = { deed: d.do }
    if (d.do === 'old') {
      const segment: Segment = { id: segments.length + 1, from: d.who, flags: ['SYN'], seq: d.seq ?? 100, bytes: 0, leaves: now, arrives: now + oneWay, why: 'old' }
      segments.push(segment)
      return at(now + oneWay, () => arrive(other(d.who), segment))
    }
    if (d.do === 'crash') {
      hosts[d.who] = fresh()
      return note(d.who, before, by)
    }
    if (d.do === 'connect') {
      h.next = first[d.who]
      step(h, 'connect')
      sure(d.who, ['SYN'], 0, 'connect')
    } else if (d.do === 'listen') step(h, 'listen')
    else if (d.do === 'close') finish(d.who, 'close')
    else if (h.state === 'SYN-SENT') h.ready += d.bytes ?? 100
    else {
      if (!['ESTABLISHED', 'CLOSE-WAIT'].includes(h.state)) throw new Error(`In ${h.state} no data can be sent.`)
      sure(d.who, ['ACK'], d.bytes ?? 100, 'send')
    }
    note(d.who, before, by)
  }
  for (const d of script.deeds) at(d.at, () => act(d))
  let end = 0
  while (queue.length) {
    queue.sort((a, b) => a.at - b.at || a.n - b.n)
    const e = queue.shift()!
    now = e.at
    const before = segments.length + moments.length
    e.run()
    if (segments.length + moments.length > before) end = now
  }
  return { segments, moments, first, oneWay, end: Math.max(end, ...segments.map((s) => s.arrives ?? s.leaves + oneWay)) }
}
