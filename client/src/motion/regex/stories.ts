/*
  Nexora Motion, regular expressions: the stories told on a machine, and where
  its states stand. Kept apart from the components, so the tests can check
  every picture without a browser.
*/
import { buildFrames, runFrames, type MachineFrame } from '../automata/frames.ts'
import type { Machine } from '../automata/machine.ts'
import { END, START } from './eliminate.ts'
import type { RegexFrame } from './frames.ts'
import { DONE, readGrammar, ringMachine, ringSize } from './grammar.ts'
import { print } from './regex.ts'

/** A label longer than this gets a short name on the arrow and a line under the drawing. */
const LONG = 7
const small = (n: number) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)])

/** One machine that holds every arrow of the story, each with its widest label: what the layout is made from. */
export function wholeStory(m: Machine, frames: RegexFrame[]): { machine: Machine; names: Map<string, string> } {
  const names = new Map<string, string>()
  const widest = new Map<string, string>()
  for (const f of frames) {
    if (f.view.k !== 'arrows') continue
    for (const [k, re] of f.view.arrows) {
      const text = print(re)
      if (text.length > LONG && !names.has(text)) names.set(text, `R${small(names.size + 1)}`)
      const label = names.get(text) ?? text
      if (label.length > (widest.get(k)?.length ?? 0)) widest.set(k, label)
    }
  }
  const kept = m.states.filter((s) => frames[0].view.k === 'arrows' && frames[0].view.states.includes(s.id))
  const xs = kept.map((s) => s.at[0])
  const startAt = kept.find((s) => s.id === m.start)!.at
  const endAt = kept.find((s) => m.accept.includes(s.id))!.at
  const states = [{ id: START, label: 'start', at: [Math.min(...xs) - 1, startAt[1]] as [number, number] }, ...kept, { id: END, label: 'end', at: [Math.max(...xs) + 1, endAt[1]] as [number, number] }]
  const delta: Machine['delta'] = {}
  const letters = new Set<string>()
  for (const [k, label] of widest) {
    const [p, q] = k.split('>')
    // Two arrows of a state may carry the same label, so the target is a list.
    ;((delta[p] ??= {})[label] as string[] | undefined) ??= []
    ;(delta[p][label] as string[]).push(q)
    letters.add(label)
  }
  letters.delete('ε')
  return { machine: { alphabet: [...letters], states, start: START, accept: [END], delta }, names }
}

/** Runs an NFA; the last sentence speaks of a set of states. */
export function runSet(m: Machine, w: string): MachineFrame[] {
  const out = runFrames(m, w)
  const last = out[out.length - 1]
  const n = last.active?.length ?? 0
  const ok = last.verdict === 'accept'
  out[out.length - 1] = { ...last, title: n ? last.title : 'No state is left', text: ok ? 'One of these states accepts, and one is enough.' : n ? 'None of these states accepts.' : 'No path reads the whole string.' }
  if (out[0].active && out[0].active.length > 1) out[0] = { ...out[0], text: 'ε-arrows are free, so every state they reach is lit from the beginning.' }
  return out
}

/** Two variables side by side, more in two rows; the extra state at the far end. */
export function placeGrammar(rules: string): Record<string, [number, number]> {
  const g = readGrammar(rules)
  const vars = [...new Set(g.rules.map((r) => r.from))]
  const cols = vars.length <= 3 ? vars.length : Math.ceil(vars.length / 2)
  const out: Record<string, [number, number]> = {}
  const left = g.side === 'left'
  vars.forEach((v, i) => (out[v] = [(left ? cols - (i % cols) : i % cols) * 1.35, Math.floor(i / cols) * 1.3]))
  out[left ? '▸' : DONE] = [left ? 0 : cols * 1.35, 0]
  // The extra states of rules like S → abA stand on rows of their own.
  let n = 0
  for (const r of g.rules) {
    const extra = [...r.to].filter((c) => !/[A-Z]/.test(c)).length - 1
    for (let i = 0; i < extra; i++) out[`m${++n}`] = [(i + 0.75) * 1.35, -1.25 * (1 + n - 1 - i)]
  }
  return out
}

/** S → aᵏS | aʳ: a chain, then the arrow that goes back. */
export function ringFrames(k: number, r: number): { machine: Machine; frames: MachineFrame[] } {
  const machine = ringMachine(k, r)
  const n = ringSize(k, r)
  const back = n - k
  const ids = machine.states.map((s) => s.id)
  const [aK, aR] = ['a'.repeat(k), r ? 'a'.repeat(r) : 'ε']
  const all = [0, 1, 2].map((i) => r + i * k).join(', ')
  return {
    machine,
    frames: buildFrames(machine, [
      { title: 'Which lengths come out?', text: `S → ${aK}S adds ${k} each time and S → ${aR} ends with ${r}. So the lengths are ${all} and so on.`, states: ['0'] },
      { title: n > 1 ? 'Count the a’s one by one' : 'One state is enough', text: n > 1 ? `Each state is the number of a's read so far. Lengths 0 to ${n - 1} need a different future, so none of them can share a state.` : 'Every length is accepted, so nothing has to be remembered.', states: ids.slice(1), arcs: ids.slice(0, -1).map((q) => [q, 'a'] as [string, string]) },
      { title: `Length ${n} is like length ${back}`, text: `From both, the same lengths are still to come, because they differ by ${k}. So the arrow goes back to ${back} and closes the ring.`, arcs: [[String(n - 1), 'a']] },
      { title: `Accept ${r}`, text: `${r} is the shortest string. Every trip round the ring adds ${k} more.`, accept: [String(r)] },
    ]).map((f, i, l) => (i === l.length - 1 ? { ...f, result: `${n} ${n === 1 ? 'state' : 'states'}: the larger of ${k} and ${r} + 1.` } : f)),
  }
}
