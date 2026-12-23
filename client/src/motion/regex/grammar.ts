/*
  Nexora Motion, regular expressions: linear grammars. Read the rules, say
  whether they are right-linear or left-linear, and turn them into a machine:
  a variable is a state, a rule is an arrow.
*/
import { EPS, type Machine } from '../automata/machine.ts'
import type { BuildStep } from '../automata/families.ts'

export interface Rule {
  from: string
  /** Terminals and at most one variable, as written. "" is ε. */
  to: string
}
export interface Grammar {
  start: string
  rules: Rule[]
  side: 'right' | 'left'
}
export const DONE = '✓'

const isVar = (c: string) => /[A-Z]/.test(c)
export const ruleText = (r: Rule) => `${r.from} → ${r.to || EPS}`

/** Reads "S -> aS | b" lines; throws a sentence a student can act on. The first line's variable is the start. */
export function readGrammar(text: string): Grammar {
  const rules: Rule[] = []
  for (const line of text.split(/[\n;]/).map((l) => l.replace(/\s/g, '')).filter(Boolean)) {
    const m = /^([A-Z])(?:->|→|=)(.*)$/.exec(line)
    if (!m) throw new Error(`Write each line like S -> aS | b. This one is not: ${line}`)
    for (const side of m[2].split('|')) {
      if (!side) throw new Error('For the empty string write ε.')
      const to = side.replace(/ε|eps/g, '')
      if (!/^[a-zA-Z0-9]*$/.test(to)) throw new Error(`${side} has a sign that is not a symbol.`)
      rules.push({ from: m[1], to })
    }
  }
  if (!rules.length) throw new Error('Write at least one rule first.')
  const vars = new Set(rules.map((r) => r.from))
  let side: 'right' | 'left' | null = null
  for (const r of rules) {
    const found = [...r.to].filter(isVar)
    if (!found.length) continue
    if (found.length > 1) throw new Error(`${ruleText(r)} has two variables. A linear rule has at most one.`)
    if (!vars.has(found[0])) throw new Error(`${found[0]} has no rule of its own.`)
    if (r.to.length === 1) continue
    const here = isVar(r.to[r.to.length - 1]) ? 'right' : isVar(r.to[0]) ? 'left' : null
    if (!here) throw new Error(`${ruleText(r)} has symbols on both sides of the variable. That is not a regular grammar.`)
    if (side && side !== here) throw new Error('Some rules end with their variable and some begin with it. Keep to one side.')
    side = here
  }
  return { start: rules[0].from, rules, side: side ?? 'right' }
}

/**
 * Right-linear: run forwards, ending in the extra state ✓. Left-linear: the
 * string is made from its end, so the machine starts in the extra state and
 * accepts in the start variable.
 */
export function grammarMachine(g: Grammar, alphabet: string[], place: Record<string, [number, number]> = {}): { machine: Machine; steps: BuildStep[]; arcOf: (r: Rule) => [string, string, string] } {
  const right = g.side === 'right'
  const vars = [...new Set(g.rules.map((r) => r.from))]
  const states = [...vars]
  const delta: Record<string, Record<string, string[]>> = {}
  const add = (p: string, c: string, q: string) => {
    const row = ((delta[p] ??= {})[c] ??= [])
    if (!row.includes(q)) row.push(q)
  }
  const extra = right ? DONE : '▸'
  states.push(extra)
  const steps: BuildStep[] = []
  let n = 0
  const arcOf = (r: Rule): [string, string, string] => {
    const v = [...r.to].find(isVar)
    const word = [...r.to].filter((c) => !isVar(c)).join('')
    return right ? [r.from, word, v ?? extra] : [v ?? extra, word, r.from]
  }
  steps.push({ title: 'A state for every variable', text: right ? `Being in state A means: the string so far is made, and A still has to finish it. ${DONE} means nothing is left to do.` : 'A left-linear rule adds its symbol at the right end, so a variable stands for a finished front part. The extra state is that front part still empty.', states: right ? states : [extra, ...vars] })
  for (const r of g.rules) {
    const [p, word, q] = arcOf(r)
    let at = p
    const arcs: [string, string][] = []
    const mid: string[] = []
    ;[...(word || EPS)].forEach((c, i, all) => {
      const next = i === all.length - 1 ? q : `m${++n}`
      if (next !== q) {
        states.push(next)
        mid.push(next)
      }
      add(at, c, next)
      arcs.push([at, c])
      at = next
    })
    const ends = ![...r.to].some(isVar)
    steps.push({
      title: ruleText(r),
      text: right
        ? ends ? (word ? `Write ${word} and stop: an arrow on ${word} into ${DONE}.` : `${r.from} may vanish: an ε-arrow into ${DONE}.`) : word ? `Write ${word}, then ${q} takes over: an arrow on ${word} from ${p} to ${q}.` : `${r.from} hands over to ${q} without writing.`
        : ends ? (word ? `The front part starts with ${word}: an arrow on ${word} from the extra state to ${r.from}.` : `${r.from} may be an empty front part: an ε-arrow from the extra state.`) : `${p} is the front part and ${word} is added after it: an arrow on ${word} from ${p} to ${r.from}. It points the other way from the rule.`,
      states: mid,
      arcs,
    })
  }
  const accept = right ? extra : g.start
  steps.push({ title: `${right ? DONE : g.start} accepts`, text: right ? `Start in ${g.start}. A string is made by the grammar exactly when it can end in ${DONE}.` : `${g.start} is the start variable, so a front part of type ${g.start} is a whole string.`, accept: [accept] })
  const spot = (id: string, i: number): [number, number] => place[id] ?? [i * 1.25, 0]
  return { machine: { alphabet, start: right ? g.start : extra, accept: [accept], states: states.map((id, i) => ({ id, label: id.startsWith('m') ? '·' : id, at: spot(id, i) })), delta }, steps, arcOf }
}

/** One derivation of w by a right-linear grammar: the rules in order. When there is none, the longest start that can be made. */
export function derivation(g: Grammar, w: string): { rules: Rule[]; whole: boolean } {
  let best: Rule[] = []
  let far = -1
  const todo: { v: string; at: number; rules: Rule[] }[] = [{ v: g.start, at: 0, rules: [] }]
  const seen = new Set([`${g.start}0`])
  for (const t of todo) {
    if (t.at > far) {
      far = t.at
      best = t.rules
    }
    for (const r of g.rules.filter((x) => x.from === t.v)) {
      const v = [...r.to].find(isVar)
      const word = [...r.to].filter((c) => !isVar(c)).join('')
      if (!w.startsWith(word, t.at)) continue
      const at = t.at + word.length
      if (!v) {
        if (at === w.length) return { rules: [...t.rules, r], whole: true }
        continue
      }
      if (seen.has(v + at)) continue
      seen.add(v + at)
      todo.push({ v, at, rules: [...t.rules, r] })
    }
  }
  return { rules: best, whole: false }
}

/** The smallest DFA for lengths r, r + k, r + 2k, …: a tail, then a ring of k. */
export function ringSize(k: number, r: number) {
  return Math.max(k, r + 1)
}

/** S → aᵏS | aʳ, drawn as its smallest DFA. States are lengths; a length past the last goes back round the ring. */
export function ringMachine(k: number, r: number): Machine {
  const n = ringSize(k, r)
  const back = n - k
  // The ring stands on two rows; the tail leads into it.
  const top = Math.ceil(k / 2)
  const at = (i: number): [number, number] => (i < back ? [i, 0] : i - back < top ? [i, 0] : [back + (k - 1 - (i - back)) + (k % 2 ? 0.5 : 0), 1.15])
  return {
    alphabet: ['a'],
    start: '0',
    accept: [String(r)],
    states: Array.from({ length: n }, (_, i) => ({ id: String(i), at: at(i) })),
    delta: Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i), { a: String(i + 1 < n ? i + 1 : back) }])),
  }
}
