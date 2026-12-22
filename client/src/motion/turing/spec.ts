/*
  Nexora Motion, Turing machines and classes: the data behind one figure
  (content/gate-notes/<subject>/machines/<name>.json with "kind": "turing",
  embedded with :::machine like an automaton). The notes build checks every
  file with `turingSpecProblems`; the guide is docs/ui/turing.md.
*/
import { CLASSES, type Cls, type Op } from './classes.ts'
import type { BoxCls, BoxOp, Drop, Ring, RunWords } from './frames.ts'
import { counterProblems, SIFTS, type CounterMachine, type Sift, type TurnRow } from './more.ts'
import { parseGrammar, terminals } from './grammar.ts'
import { tmProblems, type Tm } from './tm.ts'

export type RunTab = 'changes' | 'moves'

interface Base {
  kind: 'turing'
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
}
export type TuringSpec = Base &
  (
    | ({ show: 'run'; machine: Tm; tabs: RunTab[]; tries: string[]; table?: boolean } & RunWords)
    | { show: 'trio'; machines: { name: string; machine: Tm; forever?: string }[]; tries: string[] }
    | { show: 'make'; machine: Tm; ask: string; clue: string; upTo: number; /** Check the answer yes or no, not the tape. */ decides?: boolean; /** No write column: the tape never changes. */ readOnly?: boolean }
    | { show: 'tracks'; tries: string[] }
    | { show: 'tree'; tries: string[]; /** Compare with the machine whose yes and no are swapped. */ swap?: boolean }
    | { show: 'snapshots'; tries: string[]; cells: number }
    | { show: 'boxes'; ops: BoxOp[]; cls: BoxCls }
    | { show: 'switch' }
    | { show: 'printers'; tries: string[] }
    | { show: 'graph'; tries: string[] }
    | { show: 'subsets'; goal: number }
    | { show: 'climb'; op: Op; a: Cls; b: Cls; notA?: boolean; notB?: boolean }
    | { show: 'rings'; drops: Drop[]; quiz?: { label: string; ring: Ring; why: string }[] }
    | { show: 'gates'; tries: string[] }
    | { show: 'stacks'; machine: Tm; tries: string[] }
    | { show: 'derive'; /** Rules that never shrink, like "S -> aSBc | abc, cB -> Bc". */ grammar: string; /** What each rule does, in the order of the rules. */ says: string[]; tries: string[] }
    | { show: 'counters'; machine: CounterMachine; tries: string[] }
    | { show: 'queue'; tries: string[] }
    | { show: 'fold'; /** The cell the head walks to, from −4 to 3. */ goal: number }
    | { show: 'heads'; tries: string[] }
    | { show: 'turns'; rows: TurnRow[]; /** All start together, and the reader picks the one that answers. */ together?: boolean; until: 'first' | 'all'; done: string }
    | { show: 'sift'; what: Sift; start: number }
    | { show: 'cut'; a: string[]; /** Without b: is the word in A*? */ b?: string[]; tries: string[] }
  )

/** Longest input a reader may type. */
export const INPUT_MAX = { run: 10, trio: 6, tracks: 6, tree: 4, snapshots: 9, printers: 3, graph: 3, stacks: 6, derive: 9, counters: 8, queue: 7, heads: 7, cut: 6 } as const

const FIELDS: Record<TuringSpec['show'], string[]> = {
  run: ['machine', 'tabs', 'tries', 'table', 'computes', 'rounds', 'forever'],
  trio: ['machines', 'tries'],
  make: ['machine', 'ask', 'clue', 'upTo', 'decides', 'readOnly'],
  tracks: ['tries'],
  tree: ['tries', 'swap'],
  snapshots: ['tries', 'cells'],
  boxes: ['ops', 'cls'],
  switch: [],
  printers: ['tries'],
  graph: ['tries'],
  subsets: ['goal'],
  climb: ['op', 'a', 'b', 'notA', 'notB'],
  rings: ['drops', 'quiz'],
  gates: ['tries'],
  stacks: ['machine', 'tries'],
  derive: ['grammar', 'says', 'tries'],
  counters: ['machine', 'tries'],
  queue: ['tries'],
  fold: ['goal'],
  heads: ['tries'],
  turns: ['rows', 'together', 'until', 'done'],
  sift: ['what', 'start'],
  cut: ['a', 'b', 'tries'],
}
const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max

export function turingSpecProblems(v: unknown): string[] {
  const s = v as TuringSpec
  const out: string[] = []
  if (!FIELDS[s.show]) return [`show must be one of ${Object.keys(FIELDS).join(' | ')}`]
  for (const k of Object.keys(s)) if (!['kind', 'show', 'title', 'hint', ...FIELDS[s.show]].includes(k)) out.push(`unknown field "${k}"`)
  if (!str(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !str(s.hint, 160)) out.push('hint must be at most 160 characters')
  const tries = (alphabet: string[], max: number) => {
    const t = (s as { tries?: unknown }).tries
    if (!Array.isArray(t) || !t.length) return void out.push('tries must list at least one string')
    for (const w of t) if (typeof w !== 'string' || w.length > max || [...w].some((c) => !alphabet.includes(c))) out.push(`the string "${w}" is not over the alphabet, or is longer than ${max}`)
  }
  if (s.show === 'run') {
    out.push(...tmProblems(s.machine))
    if (!Array.isArray(s.tabs) || !s.tabs.length || s.tabs.some((t) => t !== 'changes' && t !== 'moves')) out.push('tabs must list changes or moves')
    if (!out.length) tries(s.machine.input, INPUT_MAX.run)
  } else if (s.show === 'trio') {
    if (!Array.isArray(s.machines) || s.machines.length < 2 || s.machines.length > 3) return [...out, 'machines must list two or three']
    for (const m of s.machines) out.push(...tmProblems(m.machine), ...(str(m.name, 20) ? [] : ['each machine needs a short name']))
    if (!out.length) tries(s.machines[0].machine.input, INPUT_MAX.trio)
  } else if (s.show === 'make') {
    out.push(...tmProblems(s.machine))
    if (!str(s.ask, 200) || !str(s.clue, 200)) out.push('ask and clue are required (at most 200 characters)')
    if (s.decides && !s.machine.reject?.length) out.push('a machine that decides needs a reject state')
    if (!(s.upTo >= 1 && s.upTo <= 8)) out.push('upTo must be from 1 to 8')
  } else if (s.show === 'tracks' || s.show === 'tree' || s.show === 'snapshots') tries(['a', 'b'], INPUT_MAX[s.show])
  else if (s.show === 'printers') tries(['a', 'b'], INPUT_MAX.printers)
  else if (s.show === 'graph') tries(['0', '1'], INPUT_MAX.graph)
  else if (s.show === 'boxes') {
    if (!Array.isArray(s.ops) || !s.ops.length || s.ops.some((o) => !['union', 'intersection', 'complement', 'decide'].includes(o))) out.push('ops must list union, intersection, complement or decide')
    if (!['REC', 'RE'].includes(s.cls)) out.push('cls must be REC or RE')
  } else if (s.show === 'climb') {
    if (!['union', 'intersection', 'difference', 'concatenation'].includes(s.op)) out.push('op must be union, intersection, difference or concatenation')
    for (const c of [s.a, s.b]) if (!CLASSES.includes(c)) out.push(`the class ${c} must be one of ${CLASSES.join(', ')}`)
  } else if (s.show === 'rings') {
    const ring = (r: Ring) => r === 'ALL' || CLASSES.includes(r)
    if (!Array.isArray(s.drops) || !s.drops.length) return [...out, 'drops must list at least one step']
    for (const d of s.drops) {
      if (!str(d.title, 60) || !str(d.text, 260)) out.push(`step "${d.title}": a title (60) and a text (260) are required`)
      for (const i of d.items) if (!str(i.label, 34) || !ring(i.ring)) out.push(`"${i.label}" needs a short label and a ring`)
    }
    for (const q of s.quiz ?? []) if (!str(q.label, 60) || !ring(q.ring) || !str(q.why, 200)) out.push(`quiz "${q.label}" needs a label, a ring and a reason`)
  } else if (s.show === 'gates') {
    if (!Array.isArray(s.tries) || !s.tries.length) out.push('tries must list at least one grammar')
    else
      for (const g of s.tries)
        try {
          parseGrammar(g)
        } catch (e) {
          out.push(`grammar "${g}": ${(e as Error).message}`)
        }
  } else if (s.show === 'stacks') {
    out.push(...tmProblems(s.machine))
    if (!out.length) tries(s.machine.input, INPUT_MAX.stacks)
  } else if (s.show === 'derive') {
    try {
      const rules = parseGrammar(s.grammar)
      if (rules.some((r) => r.right.length < r.left.length)) out.push('no rule may make the string shorter')
      if (!Array.isArray(s.says) || s.says.length !== rules.length || s.says.some((x) => !str(x, 160))) out.push(`says needs one line for each of the ${rules.length} rules`)
      tries(terminals(rules), INPUT_MAX.derive)
    } catch (e) {
      out.push((e as Error).message)
    }
  } else if (s.show === 'counters') {
    out.push(...counterProblems(s.machine))
    if (!out.length) tries(s.machine.input, INPUT_MAX.counters)
  } else if (s.show === 'queue') tries(['a', 'b', '#'], INPUT_MAX.queue)
  else if (s.show === 'heads') tries(['a', 'b', 'c'], INPUT_MAX.heads)
  else if (s.show === 'fold') {
    if (!Number.isInteger(s.goal) || s.goal < -4 || s.goal > 3) out.push('goal must be from -4 to 3')
  } else if (s.show === 'turns') {
    if (!Array.isArray(s.rows) || s.rows.length < 2 || s.rows.length > 5) return [...out, 'rows must list two to five machines']
    for (const r of s.rows) if (!str(r.label, 10) || (r.yes !== undefined && !(r.yes >= 1 && r.yes <= 5))) out.push(`the row "${r.label}" needs a short label, and a yes from 1 to 5 or none`)
    if (s.together && s.rows.some((r) => !r.yes)) out.push('when all start together the reader picks who answers, so each row needs a yes')
    if (!['first', 'all'].includes(s.until) || !str(s.done, 120)) out.push('until must be first or all, and done a sentence of at most 120 characters')
  } else if (s.show === 'sift') {
    const [lo, hi] = SIFTS[s.what] ?? [1, 0]
    if (!(Number.isInteger(s.start) && s.start >= lo && s.start <= hi)) out.push(`what must be one of ${Object.keys(SIFTS).join(', ')}, with a start in its range`)
  } else if (s.show === 'cut') {
    for (const set of [s.a, ...(s.b ? [s.b] : [])]) if (!Array.isArray(set) || !set.length || set.length > 4 || set.some((w) => !/^[ab]{0,4}$/.test(w))) out.push('a and b must list one to four strings over a and b, of at most 4 letters')
    if (!s.b && s.a?.includes('')) out.push('a star needs no empty piece')
    tries(['a', 'b'], INPUT_MAX.cut)
  } else if (s.show === 'subsets' && !(Number.isInteger(s.goal) && s.goal >= 0 && s.goal <= 14)) out.push('goal must be from 0 to 14')
  return out
}
