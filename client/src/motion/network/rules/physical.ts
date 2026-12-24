/*
  The physical layer, as arithmetic: waves and their harmonics, what a wire does
  to a signal, the two limits of a channel, constellations, shared lines, light in
  glass. No drawing here. content/gate-notes/_checks/cn/_lib_signals.py works the
  same things out in its own way, and tests/network-physical.test.js compares them.
*/
export type Pt = [number, number]
const TAU = 2 * Math.PI

/* ------------------------------------------------------------------ signals */

/** A sine wave with `amp`, `hz` turns a second and a start angle in degrees. */
export const sine = (amp: number, hz: number, deg: number) => (t: number) => amp * Math.sin(TAU * hz * t + (deg * Math.PI) / 180)

/** The value of a bit pattern that repeats for ever, at time t counted in bits: 1 or -1. */
export const square = (bits: number[]) => (t: number) => (bits[((Math.floor(t + 1e-9) % bits.length) + bits.length) % bits.length] ? 1 : -1)

/** The k-th sine and cosine in a repeated pattern of ±1 (Fourier series; one turn of k = 1 is the whole pattern). */
export function harmonic(bits: number[], k: number): { a: number; b: number } {
  const n = bits.length
  if (k === 0) return { a: bits.reduce((s, x) => s + (x ? 1 : -1), 0) / n, b: 0 }
  let [a, b] = [0, 0]
  bits.forEach((x, i) => {
    const [u, v] = [(TAU * k * i) / n, (TAU * k * (i + 1)) / n]
    a += (x ? 1 : -1) * (Math.sin(v) - Math.sin(u))
    b += (x ? 1 : -1) * (Math.cos(u) - Math.cos(v))
  })
  return { a: a / (Math.PI * k), b: b / (Math.PI * k) }
}
/** The pattern built from its harmonics 0 to `top` only: what a wire of limited bandwidth lets through. */
export function partial(bits: number[], top: number): (t: number) => number {
  const h = Array.from({ length: top + 1 }, (_, k) => harmonic(bits, k))
  return (t) => h.reduce((s, { a, b }, k) => s + a * Math.cos((TAU * k * t) / bits.length) + b * Math.sin((TAU * k * t) / bits.length), 0)
}

/** Points of a curve. */
export const curve = (f: (t: number) => number, from: number, to: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i): Pt => { const t = from + ((to - from) * i) / n; return [+t.toFixed(4), +f(t).toFixed(3)] })

/** Noise that is the same every time: `n` numbers of mean 0 and spread 1. */
export function noise(n: number, seed: number): number[] {
  let s = seed >>> 0
  const next = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32)
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next()))
}

export const PER_BIT = 12
/** A pattern of ±1 on its way: `gain` weakens it, `smear` (in bits) slows its edges, `spread` adds noise. PER_BIT samples a bit. */
export function wear(bits: number[], o: { gain?: number; smear?: number; spread?: number; seed?: number }): number[] {
  const f = square(bits)
  const extra = noise(bits.length * PER_BIT, o.seed ?? 1)
  let y = f(0)
  return extra.map((e, i) => {
    const x = f((i + 0.5) / PER_BIT)
    y = o.smear ? x + (y - x) * Math.exp(-1 / (PER_BIT * o.smear)) : x
    return y * (o.gain ?? 1) + e * (o.spread ?? 0)
  })
}
/** The receiver looks once in the middle of every bit: above the line it writes 1. */
export const middle = (samples: number[]) => Array.from({ length: samples.length / PER_BIT }, (_, i) => samples[i * PER_BIT + PER_BIT / 2])
export const read = (samples: number[], line = 0) => middle(samples).map((v) => (v > line ? 1 : 0))

/* --------------------------------------------------------- decibels, limits */

export const toDb = (ratio: number) => 10 * Math.log10(ratio)
export const fromDb = (db: number) => 10 ** (db / 10)
/** The fastest rate without noise: 2B symbols a second, log2 M bits in each. */
export const nyquist = (hz: number, levels: number) => 2 * hz * Math.log2(levels)
/** The fastest rate with noise. `snr` is a ratio, not decibels. */
export const shannon = (hz: number, snr: number) => hz * Math.log2(1 + snr)
/** Levels that stay apart in noise. */
export const levels = (snr: number) => Math.sqrt(1 + snr)
/** A wave of `hz` sampled `rate` times a second looks like this slow one. */
export const alias = (hz: number, rate: number) => Math.abs(hz - rate * Math.round(hz / rate))

/* ----------------------------------------------------------------- carriers */

export type Key = 'ask' | 'fsk' | 'psk' | 'qpsk'
/** The value of a keyed carrier at time t (in bits), with `turns` turns in a bit. */
export function keyed(bits: number[], how: Key, turns: number): (t: number) => number {
  return (t) => {
    const i = Math.min(bits.length - 1, Math.floor(t + 1e-9))
    if (how === 'qpsk') {
      const p = Math.min(bits.length / 2 - 1, Math.floor(t / 2 + 1e-9))
      return Math.sin(TAU * turns * t + phase4(bits[2 * p], bits[2 * p + 1]))
    }
    if (how === 'ask') return (bits[i] ? 1 : 0.25) * Math.sin(TAU * turns * t)
    if (how === 'fsk') return Math.sin(TAU * turns * (bits[i] ? 2 : 1) * t)
    return Math.sin(TAU * turns * t + (bits[i] ? 0 : Math.PI))
  }
}
/** Four phases, neighbours one bit apart: 11 at 45°, 01 at 135°, 00 at 225°, 10 at 315°. */
export const phase4 = (a: number, b: number) => ({ 11: 45, 1: 135, 0: 225, 10: 315 })[a * 10 + b]! * (Math.PI / 180)

export interface Star { x: number; y: number; bits: string }
const gray = (n: number) => n ^ (n >> 1)
const bin = (n: number, w: number) => n.toString(2).padStart(w, '0')
/** The points of a constellation, neighbours one bit apart, scaled so that the farthest coordinate is 1. */
export function stars(kind: 'ask' | 'psk' | 'qam', m: number): Star[] {
  const w = Math.log2(m)
  if (!Number.isInteger(w)) throw new Error('The number of points must be a power of two.')
  if (kind === 'ask') return Array.from({ length: m }, (_, i) => ({ x: m === 1 ? 1 : i / (m - 1), y: 0, bits: bin(gray(i), w) }))
  if (kind === 'psk') return Array.from({ length: m }, (_, i) => ({ x: Math.cos((TAU * (i + (m > 2 ? 0.5 : 0))) / m), y: Math.sin((TAU * (i + (m > 2 ? 0.5 : 0))) / m), bits: bin(gray(i), w) }))
  const side = Math.sqrt(m)
  if (!Number.isInteger(side)) throw new Error('A square of points needs 4, 16, 64 or 256 of them.')
  return Array.from({ length: m }, (_, i) => {
    const [c, r] = [i % side, Math.floor(i / side)]
    return { x: (2 * c) / (side - 1) - 1, y: (2 * r) / (side - 1) - 1, bits: bin(gray(c), w / 2) + bin(gray(r), w / 2) }
  })
}
/** The point a receiver takes a spot for: the nearest one. */
export const nearest = (all: Star[], x: number, y: number) => all.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a))
/** The smallest distance between two points. */
export const gap = (all: Star[]) => Math.min(...all.flatMap((a, i) => all.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))))

/** Rounds a value of -1 to 1 to one of 2^n steps: the step and the value it stands for. */
export function quantize(v: number, n: number): { step: number; value: number } {
  const count = 2 ** n
  const step = Math.max(0, Math.min(count - 1, Math.floor(((v + 1) / 2) * count)))
  return { step, value: ((step + 0.5) / count) * 2 - 1 }
}

/* ------------------------------------------------------------- shared lines */

/** n bands with guards only between them. */
export const fdm = (n: number, width: number, guard: number) => ({ total: n * width + (n - 1) * guard, bands: Array.from({ length: n }, (_, i): Pt => [i * (width + guard), i * (width + guard) + width]) })
/** A TDM frame. */
export const frame = (slots: number, bits: number, extra: number, perSecond: number) => ({ bits: slots * bits + extra, rate: (slots * bits + extra) * perSecond, us: 1e6 / perSecond })

/* -------------------------------------------------------------------- media */

/** The angle from the upright above which light stays inside. */
export const critical = (n1: number, n2: number) => (Math.asin(n2 / n1) * 180) / Math.PI
/** The angle outside, or undefined when all light is thrown back. */
export function refract(n1: number, n2: number, deg: number): number | undefined {
  const s = (n1 * Math.sin((deg * Math.PI) / 180)) / n2
  return s >= 1 ? undefined : (Math.asin(s) * 180) / Math.PI
}
/** Two wires carry s and -s. A disturbance reaches the near one in full and the far one in part; twisted, they change places all the time. */
export const pair = (s: number, d: number, far: number, twisted: boolean) => {
  const [a, b] = twisted ? [(1 + far) / 2, (1 + far) / 2] : [1, far]
  return { a: s + a * d, b: -s + b * d, out: (s + a * d - (-s + b * d)) / 2 }
}
/** A signal over some equal stretches, each of which takes half of it away and adds noise. An amplifier makes everything louder; a repeater writes the bits anew. */
export function relay(bits: number[], hops: number, spread: number, seed: number) {
  const n = bits.length * PER_BIT
  let [amp, rep] = [wear(bits, {}), wear(bits, {})]
  return Array.from({ length: hops }, (_, h) => {
    const e = noise(n, seed + 101 * h)
    // Noise joins at the weak end, so making the signal loud again makes the noise loud too.
    const arrive = (x: number[]) => x.map((v, i) => v / 2 + e[i] * spread)
    amp = arrive(amp).map((v) => v * 2)
    const heard = read(arrive(rep))
    rep = wear(heard, {})
    return { amp, rep, ampBits: read(amp), repBits: heard }
  })
}
