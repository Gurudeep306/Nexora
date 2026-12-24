/* Chapter 1: what its views share. Numbers from the rules become panels here; nothing is drawn. */
import type { Control, Input } from '../../compiler/view.ts'
import type { FormulaPanel, MapPacket, MapPanel, Part, Tone, TimePanel } from '../picture.ts'
import type { Hop, Link, Packet } from '../rules/delay.ts'

export const num = (x: number, digits = 3) => String(+x.toFixed(digits))
export const and = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
/** 0.05 ms reads better as 50 µs, 8000 ms as 8 s. */
export const time = (ms: number) => (ms === 0 ? '0' : ms < 0.1 ? `${num(ms * 1000)} µs` : ms >= 1000 ? `${num(ms / 1000, 4)} s` : `${num(ms)} ms`)
export const texTime = (ms: number) => time(ms).replace(/ (.*)$/, (_, u) => String.raw`\ \text{${u}}`)
export const speed = (mbps: number) => (mbps >= 1000 ? `${num(mbps / 1000)} Gbps` : mbps < 1 ? `${num(mbps * 1000)} kbps` : `${num(mbps)} Mbps`)

/** A whole number the reader set, inside its limits. */
export function whole(input: Input, key: string, min: number, max: number): number {
  const n = Number(input[key])
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`Give a whole number from ${min} to ${max}.`)
  return n
}
export const number = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })
export const choice = (key: string, label: string, options: [string, string][], value?: string): Control => ({ kind: 'choice', key, label, options, ...(value ? { value } : {}) })

export interface Stop {
  id: string
  name: string
  part: Part
}
/** A, R1, …, B: two hosts with `routers` between them. */
export const chain = (routers: number): Stop[] => [
  { id: 'a', name: 'A', part: 'host' },
  ...Array.from({ length: routers }, (_, i): Stop => ({ id: `r${i + 1}`, name: `R${i + 1}`, part: 'router' })),
  { id: 'b', name: 'B', part: 'host' },
]

/** Machines in one row, joined one after another. */
export function row(stops: Stop[], o: { id?: string; tones?: Record<string, Tone>; notes?: Record<string, string>; links?: string[]; lit?: number; packets?: MapPacket[] } = {}): MapPanel {
  return {
    kind: 'map',
    id: o.id ?? 'path',
    nodes: stops.map((s, i) => ({ id: s.id, part: s.part, name: s.name, at: [i, 0], note: o.notes?.[s.id], tone: o.tones?.[s.id] })),
    links: stops.slice(1).map((s, i) => ({ a: stops[i].id, b: s.id, label: o.links?.[i], ...(o.lit === i ? { tone: 'now' as const } : {}) })),
    packets: o.packets,
  }
}

/** The space-time picture of a run: a lane for each machine, a slanted band for each packet on each link. */
export function spaceTime(stops: Stop[], links: Link[], packets: Packet[], hops: Hop[], o: { id?: string; title?: string; now?: number; span?: number; tone?: (h: Hop) => Tone | undefined; braces?: TimePanel['braces']; moments?: TimePanel['moments']; beside?: boolean } = {}): TimePanel {
  // To scale where the wires have a length. Without one they stand equally far apart.
  const flat = links.every((l) => l.prop === 0)
  const least = Math.max(...links.map((l) => l.prop)) / 6
  let x = 0
  return {
    kind: 'time',
    id: o.id ?? 'time',
    title: o.title,
    beside: o.beside,
    lanes: stops.map((s, i) => ({ id: s.id, name: s.name, x: i === 0 ? 0 : (x = +(x + (flat ? 1 : Math.max(least, links[i - 1].prop))).toFixed(3)) })),
    span: +(o.span ?? Math.max(...hops.map((h) => h.landed))).toFixed(5),
    unit: 'ms',
    sends: hops.map((h) => ({ id: `${packets[h.packet].name}-${h.link}`, from: stops[h.link].id, to: stops[h.link + 1].id, at: +h.start.toFixed(5), tt: +(h.sent - h.start).toFixed(5), tp: links[h.link].prop, name: packets[h.packet].name, tone: o.tone?.(h) })),
    braces: o.braces?.map((b) => ({ ...b, from: +b.from.toFixed(5), to: +b.to.toFixed(5) })),
    moments: o.moments,
    now: o.now === undefined ? undefined : +o.now.toFixed(5),
  }
}

/** `from`: the drawing a new line comes out of, by its full id ("time.brace.tt"). */
export type Line = [id: string, tex: string, from?: string]
export const formula = (lines: Line[], o: { id?: string; beside?: boolean; title?: string } = {}): FormulaPanel => ({ kind: 'formula', id: o.id ?? 'sum', title: o.title, beside: o.beside, lines: lines.map(([id, tex, from]) => ({ id, tex, from })) })
