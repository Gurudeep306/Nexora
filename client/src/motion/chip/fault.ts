/*
  One broken line. A line is an input, the result of a gate, or one branch of a
  wire that goes to several gates; broken, it stays at 0 or at 1 whatever
  drives it, and the gates themselves still work. Only for circuits of gates.
*/
import { gate, row, settle, type Bit, type Circuit } from './net.ts'

/** `at`: the net itself, or the gate and the input that one branch goes to. */
export interface Line { id: string; name: string; net: string; at?: { gate: string; pin: number } }
export interface Fault { line: Line; v: Bit }

const LETTERS = 'PQRTUVWXYZ'
export function lines(c: Circuit): Line[] {
  const taken = new Set([...c.ins, ...c.outs.map((o) => o.name), ...Object.values(c.names ?? {})])
  const free = [...LETTERS].filter((x) => !taken.has(x))
  const of = (net: string, name: string): Line[] => {
    const ends = c.gates.flatMap((g) => g.in.flatMap((n, pin) => (n === net ? [{ gate: g.id, pin }] : [])))
    return [{ id: net, name, net }, ...(ends.length > 1 ? ends.map((at, i) => ({ id: `${at.gate}:${at.pin}`, name: `${name}${i + 1}`, net, at })) : [])]
  }
  return [...c.ins.flatMap((n) => of(n, n)), ...c.gates.flatMap((g) => of(g.id, c.names?.[g.id] ?? c.outs.find((o) => o.from === g.id)?.name ?? free.shift() ?? g.id))]
}
export const faults = (c: Circuit): Fault[] => lines(c).flatMap((line) => [0, 1].map((v) => ({ line, v: v as Bit })))
export const faultId = (f: Fault) => `${f.line.id}=${f.v}`

/** All nets at rest with one line broken. */
export function broken(c: Circuit, at: Record<string, Bit>, f: Fault | null): Map<string, Bit> {
  if (!f) return settle(c, at)
  const v = new Map<string, Bit>([['0', 0], ['1', 1], ...c.ins.map((i): [string, Bit] => [i, at[i] ?? 0])])
  if (v.has(f.line.id)) v.set(f.line.id, f.v)
  for (const g of c.gates) v.set(g.id, f.line.id === g.id ? f.v : gate(g.op, g.in.map((n, pin) => arrives(f, g.id, pin) ?? v.get(n)!)))
  return v
}
/** What a broken branch brings to this input of a gate; null when the branch is another one. */
export const arrives = (f: Fault | null, gate: string, pin: number): Bit | null => (f?.line.at?.gate === gate && f.line.at.pin === pin ? f.v : null)

/** For every fault, the rows of the table in which a lamp shows it. */
const known = new WeakMap<Circuit, Map<string, number[]>>()
export function tests(c: Circuit): Map<string, number[]> {
  const old = known.get(c)
  if (old) return old
  const rows = Array.from({ length: 2 ** c.ins.length }, (_, r) => row(c.ins, r))
  const good = rows.map((at) => settle(c, at))
  const got = new Map(faults(c).map((f) => [faultId(f), rows.flatMap((at, r) => { const v = broken(c, at, f); return c.outs.some((o) => v.get(o.from) !== good[r].get(o.from)) ? [r] : [] })]))
  known.set(c, got)
  return got
}

/** What this input does to this fault, in words. */
export function sayFault(c: Circuit, at: Record<string, Bit>, f: Fault): { title: string; text: string } {
  const { line, v } = f
  const [good, bad] = [settle(c, at), broken(c, at, f)]
  const seen = tests(c).get(faultId(f))!
  const bits = (r: number) => r.toString(2).padStart(c.ins.length, '0')
  const all = !seen.length ? 'No input at all can show this fault. The circuit gives the same table with the line tied for good, so the line is not needed.'
    : seen.length === 1 ? `Only ${c.ins.join('')} = ${bits(seen[0])} shows it.` : `${seen.length} of the ${2 ** c.ins.length} inputs show it.`
  const title = `Line ${line.name} is stuck at ${v}.`
  if (good.get(line.net) === v) return { title, text: `With this input it should be ${v} anyway, so nothing goes wrong. ${all}` }
  const wrong = c.outs.find((o) => good.get(o.from) !== bad.get(o.from))
  if (wrong) return { title: `${title} The lamp shows it.`, text: `${line.name} should be ${1 - v} now. The mistake runs on to ${wrong.name}, which is ${bad.get(wrong.from)} instead of ${good.get(wrong.from)}: this input is a test. ${all}` }
  // Where it stops: a gate that gets something wrong and still gives the right answer.
  const stops = c.gates.filter((g) => g.id !== line.id && good.get(g.id) === bad.get(g.id)).map((g) => ({ g, off: g.in.filter((n, pin) => (arrives(f, g.id, pin) ?? bad.get(n)) !== good.get(n)).length })).filter((x) => x.off)
  const last = stops.at(-1)
  const why = !last ? '' : last.off > 1 ? `The mistake reaches the ${last.g.op.toUpperCase()} gate on ${last.off} ways, and there they cancel.` : `The mistake stops at the ${last.g.op.toUpperCase()} gate: its other input is ${last.g.op === 'and' || last.g.op === 'nand' ? 0 : 1}, and that alone decides.`
  return { title, text: `${line.name} should be ${1 - v} now. ${why} ${all}` }
}
