/*
  Nexora Motion, NFA chapter: the data behind one construction figure
  (content/gate-notes/<subject>/machines/<name>.json with a `kind`, embedded
  with the ordinary :::machine{spec="name"}). The notes build checks every file with
  `constructProblems`; the guide is docs/ui/constructions.md.
*/
import { EPS, targets, type Machine } from '../automata/machine.ts'
import { make } from '../automata/families.ts'
import { MAX_INPUT } from '../automata/spec.ts'
import { merging, tellApart, type Op, type Writer } from './rules.ts'
import { adderStory, changeStory, complementStory, convertStory, equalStory, guessStory, insideStory, joinStory, listStory, mergeStory, minimiseStory, minimiseWriterStory, pairStory, pairTableStory, productStory, removeStory, reverseStory, setsStory, sizesStory, sameBothWays, subsetStory, substringStory, swapStory, togetherStory, treeStory, versusStory, windowStory, writesStory, type Change, type Guess, type Join, type Story } from './story.ts'

export interface Named {
  name: string
  machine: Machine
}
interface Base {
  title: string
  hint: string
  /** Strings offered beside the reader's own. The first one is loaded. */
  tries?: string[]
}
export type ConstructSpec = Base &
  (
    | { kind: 'sets' | 'tree' | 'swap' | 'merge' | 'subset' | 'minimise' | 'sizes' | 'reverse' | 'remove-eps' | 'pair-table'; machines: Named[] }
    /** The first machine is compared with each of the others in turn. */
    | { kind: 'equal'; machines: Named[] }
    | { kind: 'writes'; writers: { name: string; writer: Writer; says: string; number?: boolean }[] }
    | { kind: 'versus' | 'inside'; machines: [Named, Named] }
    | { kind: 'product' | 'together'; machines: [Named, Named]; op: Op }
    | { kind: 'guess'; alphabet: string[]; guess: Guess }
    | { kind: 'substrings'; alphabet: string[]; w: string }
    | { kind: 'list'; machines: (Named & { words: string[]; says: string; others: string })[] }
    | { kind: 'join'; machines: [Named, Named]; op: Join }
    | { kind: 'window'; alphabet: string[]; sym: string; k: number }
    | { kind: 'complement'; machines: [Named]; says: { yes: string; no: string }; deadAt: [number, number] }
    | { kind: 'pair'; machines: [Named]; pair: [string, string] }
    | { kind: 'change'; machines: Named[]; how: Change; w: string }
    | { kind: 'minimise-writer'; writer: Writer }
    | { kind: 'convert'; writer: Writer }
    | { kind: 'adder'; a: string; b: string }
    | { kind: 'make-nfa'; ask: string; machines: [Named]; most: number; eps?: boolean }
    | { kind: 'make-writer'; ask: string; writer: Writer }
  )
export type Kind = ConstructSpec['kind']

/** Everything a reader can change in a figure. */
export interface Knobs {
  /** Which of the machines is shown. */
  pick: number
  mode: string
  word: string
  guess: Guess
  w: string
  k: number
  pair: [string, string]
  a: string
  b: string
}

export const MODES: Partial<Record<Kind, [string, string][]>> = {
  product: [['and', 'And'], ['or', 'Or'], ['minus', 'But not']],
  together: [['and', 'And'], ['or', 'Or'], ['minus', 'But not']],
  join: [['union', 'Union'], ['concat', 'Concatenation'], ['star', 'Star']],
  complement: [['careful', 'Complete, then swap'], ['early', 'Swap at once']],
  inside: [['forward', 'First in second'], ['back', 'Second in first']],
  change: [['complement', 'Complement'], ['remove', 'Remove a string'], ['add', 'Add a string'], ['twice', 'L · L']],
  convert: [['to-moore', 'Mealy to Moore'], ['to-mealy', 'Moore to Mealy']],
}
/** Longest pattern, place and number a reader can ask for. */
export const MOST = { pattern: 4, substring: 4, k: 3, bits: 6 }

export function firstKnobs(s: ConstructSpec): Knobs {
  const mode = 'op' in s ? s.op : 'how' in s ? s.how : (MODES[s.kind]?.[0][0] ?? '')
  return {
    pick: 0,
    mode,
    word: s.tries?.[0] ?? '',
    guess: s.kind === 'guess' ? s.guess : { goal: 'ends', w: '1' },
    w: 'w' in s ? s.w : '',
    k: s.kind === 'window' ? s.k : 1,
    pair: s.kind === 'pair' ? s.pair : ['', ''],
    a: s.kind === 'adder' ? s.a : '',
    b: s.kind === 'adder' ? s.b : '',
  }
}

export const windowDfa = (k: number, sym: string, alphabet: string[]) => make({ kind: 'from-end', k, sym, alphabet }).machine

export function tell(s: ConstructSpec, k: Knobs): Story {
  switch (s.kind) {
    case 'sets': return setsStory(s.machines[k.pick].machine, k.word)
    case 'tree': return treeStory(s.machines[k.pick].machine, k.word)
    case 'versus': return versusStory(s.machines[0], s.machines[1], k.word)
    case 'swap': return swapStory(s.machines[k.pick].machine, k.word)
    case 'merge': return mergeStory(s.machines[k.pick].machine, k.word)
    case 'guess': return guessStory(k.guess, s.alphabet)
    case 'substrings': return substringStory(k.w, s.alphabet)
    case 'list': {
      const m = s.machines[k.pick]
      return listStory(m.machine, m.words, m.says, m.others)
    }
    case 'join': return joinStory(k.mode as Join, s.machines[0].machine, s.machines[1].machine, { a: s.machines[0].name, b: s.machines[1].name }, s.tries!)
    case 'subset': return subsetStory(s.machines[k.pick].machine)
    case 'window': return windowStory(k.k, s.sym, s.alphabet, windowDfa(k.k, s.sym, s.alphabet), k.word)
    case 'sizes': return sizesStory(s.machines[k.pick].machine, s.machines.length > 1)
    case 'product': return productStory(s.machines[0], s.machines[1], k.mode as Op)
    case 'together': return togetherStory(s.machines[0], s.machines[1], k.mode as Op, k.word)
    case 'complement': return complementStory(s.machines[0].machine, s.says, k.mode === 'careful', s.tries!, s.deadAt)
    case 'inside': return k.mode === 'forward' ? insideStory(s.machines[0], s.machines[1]) : insideStory(s.machines[1], s.machines[0])
    case 'minimise': return minimiseStory(s.machines[k.pick].machine)
    case 'pair': return pairStory(s.machines[0].machine, k.pair[0], k.pair[1])
    case 'change': return changeStory(s.machines[k.pick].machine, k.mode as Change, s.w, s.machines[k.pick].name, s.machines.length > 1)
    case 'minimise-writer': return minimiseWriterStory(s.writer)
    case 'convert': return convertStory(s.writer, k.mode as 'to-moore' | 'to-mealy', k.word)
    case 'remove-eps': return removeStory(s.machines[k.pick].machine)
    case 'reverse': return reverseStory(s.machines[k.pick].machine, s.machines[k.pick].name, s.tries!)
    case 'equal': return equalStory(s.machines[0], s.machines[k.pick + 1])
    case 'pair-table': return pairTableStory(s.machines[k.pick].machine)
    case 'writes': {
      const w = s.writers[k.pick]
      return writesStory(w.writer, w.says, !!w.number, k.word)
    }
    case 'adder': return adderStory(k.a, k.b)
    default: throw new Error(`${s.kind} is not a story`)
  }
}

/** Kinds that read a string the reader may type. */
export const READS: Kind[] = ['sets', 'tree', 'versus', 'swap', 'merge', 'window', 'together', 'convert', 'writes']
export const alphabetOf = (s: ConstructSpec): string[] => ('machines' in s ? s.machines[0].machine.alphabet : 'writer' in s ? s.writer.alphabet : 'writers' in s ? s.writers[0].writer.alphabet : 'alphabet' in s ? s.alphabet : ['0', '1'])

/** The button that finds a telling string by itself: its words, and the string (null when there is none). */
export function finder(s: ConstructSpec, k: Knobs): { label: string; none: string; find: () => string | null } | null {
  if (s.kind === 'versus') return { label: 'Find a difference', none: 'No string tells them apart. Every pair of live sets they can reach gives the same answer, so the languages are equal.', find: () => tellApart(s.machines[0].machine, s.machines[1].machine) }
  if (s.kind === 'swap') return { label: 'Find a string with the same answer', none: 'Every string up to length 7 changes its answer: this machine is a complete DFA.', find: () => sameBothWays(s.machines[k.pick].machine) }
  if (s.kind === 'merge') return { label: 'Find the shortest', none: 'No input brings all the tokens together.', find: () => merging(s.machines[k.pick].machine) }
  return null
}

/* ── Checking a file ─────────────────────────────────────────────────── */

const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const DFA_ONLY: Kind[] = ['product', 'together', 'inside', 'minimise', 'pair', 'change', 'merge', 'equal', 'pair-table']

function machineProblems(m: Machine, dfa: boolean): string[] {
  if (!Array.isArray(m?.alphabet) || !Array.isArray(m.states) || !m.delta) return ['a machine needs alphabet, states and delta']
  const ids = m.states.map((s) => s.id)
  const out: string[] = []
  if (new Set(ids).size !== ids.length) out.push('two states share an id')
  if (!ids.includes(m.start)) out.push('the start state does not exist')
  for (const a of m.accept) if (!ids.includes(a)) out.push(`the accepting state ${a} does not exist`)
  for (const q of Object.keys(m.delta)) {
    if (!ids.includes(q)) out.push(`delta names ${q}, which does not exist`)
    for (const c of Object.keys(m.delta[q])) {
      if (c !== EPS && !m.alphabet.includes(c)) out.push(`${q} reads ${c}, which is not in the alphabet`)
      for (const t of targets(m, q, c)) if (!ids.includes(t)) out.push(`${q} on ${c} goes to ${t}, which does not exist`)
    }
  }
  if (dfa) for (const q of ids) for (const c of m.alphabet) if (targets(m, q, c).length !== 1 || targets(m, q, EPS).length) out.push(`${q} on ${c}: this figure needs a complete DFA`)
  return out
}

const FIELDS: Record<Kind, string[]> = {
  sets: ['machines'], tree: ['machines'], swap: ['machines'], merge: ['machines'], subset: ['machines'], minimise: ['machines'], sizes: ['machines'], versus: ['machines'], inside: ['machines'],
  product: ['machines', 'op'], together: ['machines', 'op'], guess: ['alphabet', 'guess'], substrings: ['alphabet', 'w'], list: ['machines'], join: ['machines', 'op'], window: ['alphabet', 'sym', 'k'],
  complement: ['machines', 'says', 'deadAt'], pair: ['machines', 'pair'], change: ['machines', 'how', 'w'], 'minimise-writer': ['writer'], convert: ['writer'], adder: ['a', 'b'], 'make-nfa': ['ask', 'machines', 'most'], 'make-writer': ['ask', 'writer'], 'remove-eps': ['machines'], reverse: ['machines'], equal: ['machines'], 'pair-table': ['machines'], writes: ['writers'],
}

/** Every kind of construction, for the list in motion/figures.ts. */
export const CONSTRUCT_KINDS = Object.keys(FIELDS) as Kind[]

/** Why a construction file cannot be drawn ([] when it can). */
export function constructProblems(v: unknown): string[] {
  if (!v || typeof v !== 'object') return ['must be an object']
  const s = v as ConstructSpec
  const need = FIELDS[s.kind]
  if (!need) return [`kind must be one of ${Object.keys(FIELDS).join(' | ')}`]
  const out: string[] = []
  const known = ['title', 'hint', 'kind', 'tries', 'eps', ...need]
  for (const k of Object.keys(s)) if (!known.includes(k)) out.push(`unknown field "${k}"`)
  for (const k of need) if (!(k in s)) out.push(`${k} is required`)
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (!isStr(s.hint, 160)) out.push('hint is required (at most 160 characters)')
  if (out.length) return out
  if ('machines' in s) {
    for (const m of s.machines) {
      if (!isStr(m.name, 40)) out.push('every machine needs a name (at most 40 characters)')
      out.push(...machineProblems(m.machine, DFA_ONLY.includes(s.kind)).map((p) => `${m.name}: ${p}`))
    }
    if ((s.machines.length === 2 || READS.includes(s.kind)) && !['list', 'subset', 'minimise'].includes(s.kind) && new Set(s.machines.map((m) => m.machine.alphabet.join())).size > 1) out.push('the machines must read the same symbols')
    if (['versus', 'inside', 'product', 'together', 'join'].includes(s.kind) && s.machines.length !== 2) out.push('this figure needs two machines')
    if (s.kind === 'tree' && s.machines.some((m) => m.machine.states.some((q) => targets(m.machine, q.id, EPS).length))) out.push('a tree of runs is for machines without ε')
  }
  if ((READS.includes(s.kind) || s.kind === 'join' || s.kind === 'complement' || s.kind === 'reverse') && !s.tries?.length) out.push('tries is required')
  for (const w of s.tries ?? []) if (w.length > MAX_INPUT || [...w].some((c) => !alphabetOf(s).includes(c))) out.push(`the string "${w}" is not over the alphabet, or is longer than ${MAX_INPUT}`)
  if (s.kind === 'equal' && s.machines.length < 2) out.push('this figure needs a machine to compare with')
  if (s.kind === 'writes') for (const w of s.writers) if (!isStr(w.name, 40) || !isStr(w.says, 260)) out.push('every writer needs a name (40) and says (260)')
  if (out.length || s.kind.startsWith('make-')) return out
  for (const k of everyKnob(s)) {
    const story = tell(s, k)
    for (const p of story.steps) if (!isStr(p.title, 80) || (p.text ?? '').length > 260) out.push(`step "${p.title}": a title (80) and a text (260) at most`)
    for (const p of story.panes) if (p.kind !== 'tree' && p.frames.length !== story.steps.length) out.push('a pane has a different number of steps')
  }
  return [...new Set(out)]
}

/** The names on the row of buttons that chooses a machine, or none. */
export const choices = (s: ConstructSpec): string[] =>
  s.kind === 'writes' ? s.writers.map((w) => w.name) : s.kind === 'equal' ? s.machines.slice(1).map((m) => m.name) : 'machines' in s && !['versus', 'inside', 'product', 'together', 'join'].includes(s.kind) ? s.machines.map((m) => m.name) : []

/** Every setting a reader can reach with buttons, on the offered strings (typed strings and patterns are tested apart). */
export function everyKnob(s: ConstructSpec): Knobs[] {
  const base = firstKnobs(s)
  const picks = choices(s).length ? choices(s).map((_, i) => i) : [0]
  const modes = MODES[s.kind]?.map(([m]) => m) ?? ['']
  const words = READS.includes(s.kind) ? s.tries! : [base.word]
  const ks = s.kind === 'window' ? [1, 2, 3] : [1]
  const ids = s.kind === 'pair' ? s.machines[0].machine.states.map((q) => q.id) : []
  const pairs = s.kind === 'pair' ? ids.flatMap((p, i) => ids.slice(i + 1).map((q) => [p, q] as [string, string])) : [base.pair]
  return picks.flatMap((pick) => modes.flatMap((mode) => words.flatMap((word) => ks.flatMap((k) => pairs.map((pair) => ({ ...base, pick, mode, word, k, pair }))))))
}
