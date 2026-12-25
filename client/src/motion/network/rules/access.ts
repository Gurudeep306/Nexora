/*
  Medium access: what each way of sharing a channel does, as plain functions
  without any drawing. Times are in one unit of the caller's choice, distances
  are given as travel times in that unit.

  Sharing      tdm, fdm, walsh, cdma, decode
  ALOHA        patterns, exactlyOne, bestP, pureAloha, slottedAloha, aloha
  Cable        cable (ALOHA, CSMA and CSMA/CD on one cable, event by event), hearing, damage
  CSMA/CD      collide, delay, minFrame, solve, efficiency
  Backoff      choices, race, raceGrid
  Wi-Fi        reach, wifi
  Taking turns polling, bitLength, ringLatency, tokenRound, tokenUse, slowestRound

  Checked against a second program in Python: tests/network-access.test.js.
*/

/* --------------------------------------------------------------- sharing */

/** One cycle of fixed slots. A slot holds the burst and the time its last bit needs to leave the cable. */
export function tdm(hosts: number, tt: number, tp: number) {
  const slot = tt + tp
  return { slot, cycle: hosts * slot, starts: Array.from({ length: hosts }, (_, i) => i * slot), use: tt / slot }
}

/** Frames waiting at hosts, sent through slots (one after another, full rate) or bands (side by side, 1/n of the rate). When each one is out. */
export function fdm(frames: number[], tt: number): { slots: number[]; bands: number[] } {
  const n = frames.length
  const slots = frames.map(() => 0)
  const bands = frames.map((k) => k * n * tt)
  const rounds = Math.max(0, ...frames)
  for (let r = 0; r < rounds; r++) frames.forEach((k, i) => { if (r < k) slots[i] = (r * n + i + 1) * tt })
  return { slots, bands }
}

/** The n chip sequences of length n, n a power of two: any two have product 0. */
export function walsh(n: number): number[][] {
  if (n === 1) return [[1]]
  const half = walsh(n / 2)
  return [...half.map((r) => [...r, ...r]), ...half.map((r) => [...r, ...r.map((x) => -x)])]
}

/** What is in the air when each sender multiplies its bit (1, 0, or null for silence) by its chips. */
export const cdma = (bits: (0 | 1 | null)[], chips: number[][]): number[] =>
  chips[0].map((_, k) => bits.reduce<number>((sum, b, i) => sum + (b === null ? 0 : (b ? 1 : -1) * chips[i][k]), 0))

/** A receiver multiplies the air by one sender's chips: +1 is a 1, −1 a 0, 0 means it was silent. */
export function decode(air: number[], chips: number[]) {
  const products = air.map((x, k) => x * chips[k])
  const mean = products.reduce((a, b) => a + b, 0) / chips.length
  return { products, bit: mean > 0 ? 1 : mean < 0 ? 0 : null }
}

/* ----------------------------------------------------------------- ALOHA */

/** Every pattern of who sends in one slot, with its probability. Exactly one sender is a success. */
export function patterns(p: number[]) {
  return Array.from({ length: 2 ** p.length }, (_, code) => {
    const sends = p.map((_, i) => ((code >> (p.length - 1 - i)) & 1) === 1)
    return { sends, chance: p.reduce((c, q, i) => c * (sends[i] ? q : 1 - q), 1), ok: sends.filter(Boolean).length === 1 }
  })
}
/** The chance of exactly one sender: a sum over who the one is. */
export const exactlyOne = (p: number[]) => p.reduce((sum, _, i) => sum + p.reduce((c, q, j) => c * (i === j ? q : 1 - q), 1), 0)
/** n equal hosts do best when each sends with this chance. */
export const bestP = (n: number) => 1 / n
export const pureAloha = (G: number) => G * Math.exp(-2 * G)
export const slottedAloha = (G: number) => G * Math.exp(-G)

/** Frames that start at these times and last one frame time `T`: which survive, and who hits whom. */
export function aloha(starts: number[], T: number, slotted = false) {
  const at = starts.map((t) => (slotted ? Math.ceil(t / T - 1e-9) * T : t))
  return at.map((t, i) => {
    const hits = at.flatMap((u, j) => (j !== i && Math.abs(u - t) < T - 1e-9 ? [j] : []))
    // Another frame may not start in this stretch.
    return { start: t, from: slotted ? t : t - T, to: t + T, hits, ok: hits.length === 0 }
  })
}

/* ----------------------------------------------------- one cable, any rule */

export interface Host {
  name: string
  /** Its place on the cable, as travel time from the left end. */
  x: number
  /** When it first has a frame, and how long that frame is. */
  ready: number
  tt: number
  /** What its dice will show, one number for each time it has to choose. */
  dice?: number[]
}
export interface CableRule {
  /** Listen before sending? What to do when the cable is busy: wait and send at once (one), come back later (non), or toss a coin in each slot (p). */
  listen: false | 'one' | 'non' | 'p'
  /** Listen while sending, stop at a collision and back off. */
  detect?: boolean
  jam?: number
  /** One backoff slot; twice the end-to-end delay when left out. */
  slot?: number
  /** Silence needed before a start. */
  gap?: number
}
export type CableEvent =
  | { t: number; host: string; kind: 'busy' }
  | { t: number; host: string; kind: 'start'; try: number }
  | { t: number; host: string; kind: 'notice' }
  | { t: number; host: string; kind: 'stop'; collisions: number; choices: number; pick: number; until: number }
  | { t: number; host: string; kind: 'end' }
  | { t: number; host: string; kind: 'give up' }
/** One stretch of sending. */
export interface Talk {
  host: string
  x: number
  from: number
  to: number
}

/** When a place hears a stretch of sending. */
export const hearing = (s: Talk, x: number): [number, number] => [s.from + Math.abs(s.x - x), s.to + Math.abs(s.x - x)]

/** Is this stretch spoiled at place x, and from when? Another one is heard there at the same time. */
export function damage(talks: Talk[], s: Talk, x: number): number | null {
  const [a, b] = hearing(s, x)
  const hits = talks.flatMap((o) => {
    if (o === s) return []
    const [c, d] = hearing(o, x)
    return Math.max(a, c) < Math.min(b, d) ? [Math.max(a, c)] : []
  })
  return hits.length ? Math.min(...hits) : null
}

/** Runs hosts with one frame each on one cable, until every frame is out or given up. */
export function cable(hosts: Host[], rule: CableRule): { events: CableEvent[]; talks: Talk[] } {
  const span = Math.max(...hosts.map((h) => h.x)) - Math.min(...hosts.map((h) => h.x))
  const { jam = 0, gap = 0, slot = 2 * span } = rule
  const events: CableEvent[] = []
  const talks: Talk[] = []
  const state = hosts.map((h) => ({ h, mode: 'want' as 'want' | 'send' | 'jam' | 'done', t: h.ready, dice: [...(h.dice ?? [])], collisions: 0, tries: 0, told: false, coin: false, talk: null as Talk | null }))
  const others = (h: Host) => talks.filter((s) => s.host !== h.name).map((s) => hearing(s, h.x))
  /** The first moment from t on with silence for `gap` before it. */
  const silence = (h: Host, t: number) => {
    const busy = others(h).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0])
    for (const [a, b] of busy) if (a <= t && t < b + gap) t = b + gap
    return t
  }
  for (let guard = 0; guard < 10000; guard++) {
    const next = state
      .filter((s) => s.mode !== 'done')
      .map((s) => {
        if (s.mode === 'jam') return { s, t: s.t, what: 'stop' as const }
        if (s.mode === 'want') {
          const free = rule.listen ? silence(s.h, s.t) : s.t
          return free > s.t && (rule.listen === 'non' || !s.told) ? { s, t: s.t, what: 'busy' as const } : { s, t: free, what: 'go' as const }
        }
        const end = s.talk!.from + s.h.tt
        const hit = rule.detect ? Math.min(Infinity, ...others(s.h).filter(([a, b]) => b > s.talk!.from && a < end && b > a).map(([a]) => Math.max(a, s.talk!.from))) : Infinity
        return hit < end ? { s, t: hit, what: 'notice' as const } : { s, t: end, what: 'end' as const }
      })
      .sort((a, b) => a.t - b.t)[0]
    if (!next) return { events, talks }
    const { s, t, what } = next
    const host = s.h.name
    if (what === 'busy') {
      events.push({ t, host, kind: 'busy' })
      s.told = true
      if (rule.listen === 'non') s.t = t + (s.dice.shift() ?? 1) * slot
    } else if (what === 'go') {
      // p-persistent: the coin says 1 (send) or 0 (wait one slot, then listen again).
      if (rule.listen === 'p' && (s.dice.shift() ?? 1) === 0) {
        s.t = t + slot
        continue
      }
      s.talk = { host, x: s.h.x, from: t, to: t + s.h.tt }
      talks.push(s.talk)
      s.mode = 'send'
      events.push({ t, host, kind: 'start', try: ++s.tries })
    } else if (what === 'notice') {
      events.push({ t, host, kind: 'notice' })
      s.talk!.to = t + jam
      s.mode = 'jam'
      s.t = t + jam
    } else if (what === 'stop') {
      s.collisions++
      if (s.collisions >= 16) {
        events.push({ t, host, kind: 'give up' })
        s.mode = 'done'
        continue
      }
      const n = choices(s.collisions)
      const pick = (s.dice.shift() ?? 0) % n
      s.t = t + pick * slot
      s.mode = 'want'
      s.told = false
      events.push({ t, host, kind: 'stop', collisions: s.collisions, choices: n, pick, until: s.t })
    } else {
      events.push({ t, host, kind: 'end' })
      s.mode = 'done'
    }
  }
  throw new Error('The hosts never finish')
}

/* --------------------------------------------------------------- CSMA/CD */

/** A starts at 0, B at `late`, `tp` away. Who notices when; null when B has heard A by then and stays silent. */
export const collide = (tp: number, late: number) => (late >= tp ? null : { meet: (late + tp) / 2, b: tp, a: late + tp })

export interface Cable {
  /** bits per second, metres, metres per second, seconds */
  rate: number
  length: number
  speed: number
  /** Repeaters on the way, and what each adds, one way. */
  repeaters?: number
  each?: number
}
/** One way from end to end. */
export const delay = (c: Pick<Cable, 'length' | 'speed' | 'repeaters' | 'each'>) => c.length / c.speed + (c.repeaters ?? 0) * (c.each ?? 0)
/** The sender must still be sending when the news of the latest collision is back: 2 Tp, in bits. */
export const minFrame = (c: Cable) => 2 * delay(c) * c.rate
/** L = 2 R d / v, solved for the one that is not given (no repeaters). */
export function solve(c: { bits?: number; rate?: number; length?: number; speed?: number }): number {
  const { bits, rate, length, speed } = c
  if (bits === undefined) return (2 * rate! * length!) / speed!
  if (rate === undefined) return (bits * speed!) / (2 * length!)
  if (length === undefined) return (bits * speed!) / (2 * rate)
  return (2 * rate * length) / bits
}
/** One frame's whole cost with many hosts at their best: e slots of 2 Tp on average, the frame, its last bit's trip. */
export function efficiency(tt: number, tp: number) {
  const contention = 2 * Math.E * tp
  return { contention, frame: tt, trip: tp, cycle: contention + tt + tp, use: tt / (contention + tt + tp) }
}

/* --------------------------------------------------------------- backoff */

/** How many slots a frame chooses from after this many collisions of its own: 2, 4, 8 … 1024. */
export const choices = (collisions: number) => 2 ** Math.min(collisions, 10)
/** Every pair of picks, after a collisions of A's frame and b of B's. */
export const raceGrid = (a: number, b: number) =>
  Array.from({ length: choices(a) }, (_, i) => Array.from({ length: choices(b) }, (_, j) => (i < j ? 'A' : i > j ? 'B' : 'tie') as 'A' | 'B' | 'tie'))
/** Pairs in which A is first, both together, B first, out of `all`. */
export function race(a: number, b: number) {
  const [m, n] = [choices(a), choices(b)]
  const tie = Math.min(m, n)
  // A picks i: B has n − 1 − i later picks, as long as there are any.
  let first = 0
  for (let i = 0; i < Math.min(m, n); i++) first += n - 1 - i
  return { a: first, tie, b: m * n - first - tie, all: m * n }
}

/* ----------------------------------------------------------------- Wi-Fi */

/** Who hears whom when radios reach `range`. */
export const reach = (at: Record<string, [number, number]>, range: number) => (a: string, b: string) => Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]) <= range

export interface Radio {
  name: string
  /** When it has a frame, and its random counter in slots; a second number is used after a collision. */
  ready: number
  count: number[]
  tt: number
}
export interface Air {
  difs: number
  sifs: number
  slot: number
  ack: number
}
export type RadioEvent = { host: string; from: number; to: number; kind: 'difs' | 'count' | 'frozen' | 'frame' | 'sifs' | 'ack' | 'collision'; left?: number }

/** 802.11 with everybody in range of everybody: wait DIFS, count down while it is quiet, freeze while it is not. */
export function wifi(radios: Radio[], air: Air): RadioEvent[] {
  const out: RadioEvent[] = []
  const todo = radios.map((r) => ({ r, dice: [...r.count], left: r.count[0], from: r.ready }))
  todo.forEach((s) => s.dice.shift())
  let quiet = 0
  while (todo.length) {
    // Each waits DIFS from the moment it is ready or the air falls quiet, whichever is later, then counts.
    const start = (s: (typeof todo)[number]) => Math.max(quiet, s.from) + air.difs
    const sends = Math.min(...todo.map((s) => start(s) + s.left * air.slot))
    const first = todo.filter((s) => start(s) + s.left * air.slot === sends)
    const busy = sends + Math.max(...first.map((s) => s.r.tt))
    for (const s of todo) {
      const t = start(s)
      if (t - air.difs >= sends) continue
      out.push({ host: s.r.name, from: t - air.difs, to: Math.min(t, sends), kind: 'difs' })
      if (t >= sends) continue
      const done = first.includes(s) ? s.left : Math.floor((sends - t) / air.slot + 1e-9)
      if (done) out.push({ host: s.r.name, from: t, to: t + done * air.slot, kind: 'count', left: s.left })
      s.left -= done
    }
    const good = first.length === 1
    quiet = good ? busy + air.sifs + air.ack : busy
    for (const s of todo) if (!first.includes(s) && s.from < quiet) out.push({ host: s.r.name, from: Math.max(sends, s.from), to: quiet, kind: 'frozen', left: s.left })
    for (const s of first) {
      out.push({ host: s.r.name, from: sends, to: sends + s.r.tt, kind: good ? 'frame' : 'collision' })
      if (good) {
        out.push({ host: 'AP', from: busy, to: busy + air.sifs, kind: 'sifs' }, { host: 'AP', from: busy + air.sifs, to: quiet, kind: 'ack' })
        todo.splice(todo.indexOf(s), 1)
      } else {
        if (!s.dice.length) throw new Error(`${s.r.name} needs another random number after its collision`)
        s.left = s.dice.shift()!
      }
    }
  }
  return out
}

/* ---------------------------------------------------------- taking turns */

/** Each station is asked, then sends one frame. */
export const polling = (ask: number, tt: number) => ({ turn: ask + tt, use: tt / (ask + tt) })

/** The length of one bit on the cable, in metres. */
export const bitLength = (rate: number, speed: number) => speed / rate

/** Round trip of one bit: the cable, and `bits` of delay in each station. In seconds and in bits. */
export function ringLatency(o: { length: number; speed: number; rate: number; stations: number; bits: number }) {
  const cable = o.length / o.speed
  const inside = (o.stations * o.bits) / o.rate
  return { cable, inside, time: cable + inside, bits: (cable + inside) * o.rate }
}

/** early: the token follows the last bit. single: not before the frame's first bit is back as well. delayed: not before all of it is back. */
export type Release = 'early' | 'single' | 'delayed'
/** One round in which each of n stations sends one frame: what every station does, and when the token is back at the first. */
export function tokenRound(n: number, tt: number, tp: number, release: Release) {
  const turns: { station: number; start: number; sent: number; first: number; last: number; free: number }[] = []
  let t = 0
  for (let station = 0; station < n; station++) {
    const [sent, first, last] = [t + tt, t + tp, t + tt + tp]
    const free = release === 'early' ? sent : release === 'single' ? Math.max(sent, first) : last
    turns.push({ station, start: t, sent, first, last, free })
    t = free + tp / n
  }
  return { turns, time: t }
}
export const tokenUse = (n: number, tt: number, tp: number, release: Release) => (n * tt) / tokenRound(n, tt, tp, release).time
/** The longest a healthy token can stay away: everyone holds it as long as allowed, and it travels once round. */
export const slowestRound = (n: number, hold: number, tp: number) => n * hold + tp
