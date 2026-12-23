/*
  Nexora Motion, automata: from a machine to the steps a reader watches.
  Four stories: build it state by state, run a string, count the accepted
  strings of each length, and (for an authored walk) highlight parts in turn.
  A frame says what is on the stage; MachineStage works out the movement.
*/
import { arcsOf, countTable, EPS, labelOf, trace, type Machine } from './machine.ts'
import type { BuildStep } from './families.ts'
import type { Lesson } from '../model.ts'

export interface MachineFrame {
  title: string
  text?: string
  result?: string
  /** States and arcs ("from|symbol|to") on the stage; everything when left out. */
  states?: string[]
  arcs?: string[]
  /** Accepting states drawn with their double ring; the machine's own when left out. */
  accept?: string[]
  /** Where the machine is now (one state for a DFA, several for an NFA). */
  active?: string[]
  /** Arcs taken in this step; a token travels them. */
  lit?: string[]
  /** States this step talks about. */
  named?: string[]
  /** The input and how many of its symbols have been read. */
  tape?: { cells: string[]; read: number }
  verdict?: 'accept' | 'reject'
  /** A small number beside each state. */
  counts?: Record<string, string>
}

export function buildFrames(m: Machine, steps: BuildStep[]): MachineFrame[] {
  const states: string[] = []
  const arcs: string[] = []
  const accept: string[] = []
  const all = arcsOf(m)
  return steps.map((s) => {
    states.push(...(s.states ?? []))
    accept.push(...(s.accept ?? []))
    const fresh = all.filter((a) => (s.arcs ?? []).some(([q, c]) => a.from === q && a.sym === c)).map((a) => a.key)
    arcs.push(...fresh)
    return { title: s.title, text: s.text, states: [...states], arcs: [...arcs], accept: [...accept], named: s.accept ?? s.states, lit: undefined }
  })
}

const names = (m: Machine, qs: string[]) => (qs.length === 1 ? labelOf(m, qs[0]) : `{${qs.map((q) => labelOf(m, q)).join(', ')}}`)

export function runFrames(m: Machine, input: string): MachineFrame[] {
  const at = trace(m, input)
  const cells = [...input]
  const all = arcsOf(m)
  const info = (q: string) => m.states.find((s) => s.id === q)!
  const memory = (qs: string[]) => (qs.length === 1 && info(qs[0]).means ? `It remembers: ${info(qs[0]).means}.` : undefined)
  const out: MachineFrame[] = [{ title: `Start in ${names(m, at[0])}`, text: input ? memory(at[0]) : 'The string is empty: there is nothing to read.', active: at[0], tape: { cells, read: 0 } }]
  cells.forEach((c, i) => {
    const [p, q] = [at[i], at[i + 1]]
    const lit = all.filter((a) => p.includes(a.from) && (a.sym === c || a.sym === EPS) && q.includes(a.to)).map((a) => a.key)
    const dead = q.length === 1 && info(q[0]).dead
    out.push({
      title: `Read ${c}: ${p.join() === q.join() ? `stay in ${names(m, q)}` : `${names(m, p)} → ${q.length ? names(m, q) : 'nowhere'}`}`,
      text: dead ? 'A dead state: no later symbol can save this string.' : memory(q),
      active: q,
      lit,
      tape: { cells, read: i + 1 },
    })
  })
  const end = at[at.length - 1]
  const ok = end.some((q) => m.accept.includes(q))
  out.push({
    title: `The string ends in ${names(m, end)}`,
    text: ok ? 'That state has a double ring.' : 'That state has no double ring.',
    result: ok ? 'Accepted.' : 'Rejected.',
    active: end,
    tape: { cells, read: cells.length },
    verdict: ok ? 'accept' : 'reject',
  })
  return out
}

export function countFrames(m: Machine, length: number): MachineFrame[] {
  const rows = countTable(m, length)
  const show = (r: Record<string, number>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)]))
  const arcs = arcsOf(m).map((a) => a.key)
  return rows.map((r, k) => {
    const good = m.accept.reduce((n, q) => n + r[q], 0)
    if (!k) return { title: 'Length 0', text: 'Only the empty string. It sits in the start state, so write 1 there and 0 everywhere else.', counts: show(r) }
    const sample = m.states.find((s) => m.accept.includes(s.id))!
    const parts = m.states.flatMap((s) => m.alphabet.filter((c) => [m.delta[s.id][c]].flat().includes(sample.id)).map(() => rows[k - 1][s.id]))
    return {
      title: `Length ${k}`,
      text: `Each state adds up the old numbers on the arrows coming in. ${labelOf(m, sample.id)} gets ${parts.join(' + ')} = ${r[sample.id]}.`,
      result: `Accepted: ${good} of ${m.alphabet.length ** k}.`,
      lit: arcs,
      counts: show(r),
    }
  })
}

/** The Figure shell's side of a list of frames: the sentences, with no structures of its own to draw. */
export const asLesson = (title: string, frames: MachineFrame[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})

/** Two machines reading the same string: each one's own frames, and what to say about the pair. */
export function compareFrames(a: { name: string; machine: Machine }, b: { name: string; machine: Machine }, input: string) {
  const [x, y] = [runFrames(a.machine, input), runFrames(b.machine, input)]
  const at = (m: Machine, f: MachineFrame) => labelOf(m, f.active![0])
  const both = x.map((f, i): MachineFrame => {
    const [p, q] = [at(a.machine, f), at(b.machine, y[i])]
    if (f.verdict) {
      const same = f.verdict === y[i].verdict
      const say = (n: string, v?: string) => `${n} ${v}s`
      return { title: same ? 'Same answer' : 'Different answers', text: `${say(a.name, f.verdict)}, ${say(b.name, y[i].verdict)}.`, result: same ? 'This string does not tell them apart.' : 'One such string proves the languages differ.' }
    }
    return { title: i ? `Read ${input[i - 1]}` : 'Both start together', text: `${a.name} is in ${p}, ${b.name} is in ${q}.` }
  })
  return { left: x, right: y, both }
}
