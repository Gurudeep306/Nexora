/* What the reader is looking at, in words. Every value is worked out from the inputs. */
import { conducts, nodes } from './cmos.ts'
import { count, gate, NAME, settle, type Bit, type Circuit, type Kind, type Op } from './net.ts'
import type { Clock } from './clock.ts'
import { PARTS, type Word } from './parts.ts'
import { spot, type Plan } from './scene.ts'

const RULE: Record<Op, string> = {
  not: 'NOT turns the bit round.', buf: 'A buffer passes the bit on as it is, only stronger.',
  and: 'AND gives 1 only when every input is 1.', or: 'OR gives 1 as soon as one input is 1.',
  nand: 'NAND gives 0 only when every input is 1.', nor: 'NOR gives 1 only when every input is 0.',
  xor: 'XOR gives 1 when its two inputs differ.', xnor: 'XNOR gives 1 when its two inputs are equal.',
}
const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export const gateName = (op: Kind) => (Object.hasOwn(PARTS, op) ? PARTS[op].name.toLowerCase() : op === 'buf' ? 'buffer' : `${NAME[op as Op]} gate`)
/** What a word, a lamp or a wire of a board stands at. */
export function reader(c: Circuit, at: Record<string, Bit>, clock?: Clock | null): (name: string) => number {
  const v = clock?.nets('') ?? settle(c, at)
  const one = (n: string) => v.get(c.outs.find((o) => o.name === n)?.from ?? n)!
  return (n) => { const w = c.board?.words?.find((x) => x.name === n); return w ? w.bits.reduce((s, b) => s * 2 + one(b), 0) : one(n) }
}
export const worth = (w: Word, v: number) => (w.signed && v >= 2 ** (w.bits.length - 1) ? v - 2 ** w.bits.length : v)

/** What goes into the gate at this path, when all is at rest. */
export function inputsAt(top: Circuit, at: Record<string, Bit>, plan: Plan, path: string, clock?: Clock | null): Bit[] {
  let v = clock?.nets('') ?? settle(top, at)
  let c = plan.circuit
  let got: Bit[] = []
  const ids = path.split('#')[0].split('/')
  ids.forEach((id, i) => {
    const g = c.gates.find((x) => x.id === id)!
    got = g.in.map((n) => v.get(n)!)
    const next = spot(plan, ids.slice(0, i + 1).join('/'))!.within
    if (!next) return
    c = next.circuit
    v = i < ids.length - 1 && clock ? clock.nets(ids.slice(0, i + 1).join('/')) : settle(c, Object.fromEntries(c.ins.map((n, k) => [n, got[k]])))
  })
  return got
}

export interface Said { title: string; text: string }
/** `clock`: for a circuit that remembers, where the switches alone do not say what it holds. */
export function say(plan: Plan, at: Record<string, Bit>, path: string, clock?: Clock | null): Said {
  const c = plan.circuit
  const v = clock?.nets('') ?? settle(c, at)
  if (!path && c.board?.tell) return c.board.tell(reader(c, at, clock))
  if (!path) {
    const [ins, outs] = [c.ins.map((i) => `${i} = ${at[i] ?? 0}`), c.outs.map((o) => `${o.name} = ${v.get(o.from)}`)]
    return { title: ins.length ? `${list(ins)}, so ${list(outs)}.` : `${list(outs)}, always.`, text: c.gates.length ? `Tap ${c.gates.length === 1 ? 'the' : 'a'} gate to go inside.` : '' }
  }
  const s = spot(plan, path)!
  const got = inputsAt(c, at, plan, path, clock)
  const part = PARTS[s.node!.op!]
  if (part) {
    const o = clock?.nets(path) ?? settle(part.circuit, Object.fromEntries(part.circuit.ins.map((n, i) => [n, got[i]])))
    const n = count(part.circuit)
    return { title: `${part.name}, ${n} gates inside.`, text: part.tell(got, part.circuit.outs.map((x) => o.get(x.from)!)) }
  }
  const op = s.node!.op as Op
  const out = gate(op, got)
  if (s.fet) {
    const on = conducts(s.fet, got)
    const g = got[s.fet.by]
    const n = s.fet.type === 'n'
    return {
      title: `The gate plate is at ${g}, so this transistor is ${on ? 'closed: the way is free' : 'open: no way through'}.`,
      text: n
        ? on ? 'The plate pulls electrons up under the thin glass layer. They form a channel that joins source and drain.' : 'Without a voltage on the plate there are hardly any free electrons between source and drain, so nothing can flow.'
        : on ? 'This is the p-type, the opposite of the other. A plate at 0 pulls holes up under the glass, and they form the channel.' : 'This is the p-type, the opposite of the other. A plate at 1 pushes the holes away, so there is no channel.',
    }
  }
  const went = got.length === 1 ? `${got[0]} goes in, ${out} comes out.` : `${list(got)} go in, ${out} comes out.`
  if (s.cmos) {
    const closed = s.cmos.fets.filter((f) => conducts(f, got))
    const way = nodes(s.cmos, got).get('out')
    return { title: `${gateName(op)}: ${went}`, text: `${closed.length} of ${s.cmos.fets.length} transistors are closed. They join the output to ${way ? 'the supply at the top, which is 1' : 'the ground at the bottom, which is 0'}. Tap one to see its silicon.` }
  }
  const made = s.within!.circuit.gates
  const kinds = [...new Set(made.map((g) => g.op as Op))].map((k) => { const n = made.filter((g) => g.op === k).length; return `${['', 'one', 'two', 'three', 'four'][n] ?? n} ${NAME[k]} ${n === 1 ? 'gate' : 'gates'}` })
  return { title: `${gateName(op)}: ${went}`, text: `${RULE[op].replace('its two inputs', 'the two inputs')} Here it is made of ${list(kinds)}.` }
}

/** The formula of a net, for a label: A'B, or the name it was given. */
export function formula(c: Circuit, net: string, top = true): string {
  const o = c.outs.find((x) => x.from === net)
  if (top && o) return o.name
  const g = c.gates.find((x) => x.id === net)
  if (!g) return net
  const of = g.in.map((n) => formula(c, n, false))
  const wrap = (s: string) => (/^\w?'?$|^\(.*\)$/.test(s) ? s : `(${s})`)
  switch (g.op) {
    case 'not': return `${wrap(of[0])}'`
    case 'buf': return of[0]
    case 'and': return of.map((s) => (/[+⊕⊙]/.test(s) ? wrap(s) : s)).join('')
    case 'nand': return of[0] === of[1] && of.length === 2 ? `${wrap(of[0])}'` : `(${of.map((s) => (/[+⊕⊙]/.test(s) ? wrap(s) : s)).join('')})'`
    case 'nor': return of[0] === of[1] && of.length === 2 ? `${wrap(of[0])}'` : `(${of.join(' + ')})'`
    default: return of.map((s) => (g.op === 'or' ? s : wrap(s))).join({ or: ' + ', xor: ' ⊕ ', xnor: ' ⊙ ' }[g.op as 'or'])
  }
}
