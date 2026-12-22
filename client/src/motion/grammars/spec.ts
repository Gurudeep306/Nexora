/*
  Nexora Motion, grammars: the data behind one grammar figure in a lesson
  (content/gate-notes/<subject>/machines/<name>.json with "kind": "grammar",
  embedded with :::machine{spec="name"}). `framesOf` is the one way from a file
  and the reader's input to the steps; the notes build runs it on every string
  the file offers and refuses a picture that does not fit a phone. The guide is
  docs/ui/grammars.md.
*/
import { cnfProblem, isVar, parseGrammar, parses, ruleText, symbols, terminals, type Grammar } from './grammar.ts'
import { heightFrames, loopFrames, nestFrames, nestRules, OPERATORS, orderFrames } from './more.ts'
import { sceneProblems, type GrammarFrame } from './scene.ts'
import {
  blockFrames, chargeFrames, cnfTreeFrames, cykFrames, deriveFrames, overlapFrames, pairFrames, planeFrames, searchFrames, simplifyFrames, splitFrames,
  tallyFrames, twoTreeFrames, type Keeps, type Stage, type TallySpec,
} from './views.ts'

export const GRAMMAR_VIEWS = ['derive', 'tally', 'pairs', 'search', 'plane', 'charge', 'splits', 'two-trees', 'blocks', 'overlap', 'simplify', 'cnf-tree', 'cyk', 'nests', 'order', 'loops', 'height', 'write', 'fill'] as const
export type GrammarView = (typeof GRAMMAR_VIEWS)[number]

export interface GrammarSpec {
  kind: 'grammar'
  view: GrammarView
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
  /** "S → aSb | ε", one line per variable; the first variable is the start. */
  rules?: string[]
  /** Terminals longer than one letter. */
  tokens?: string[]
  /** derive: what a rule does, said once and shown whenever it is used ("S → aSb": "…"). */
  means?: Record<string, string>
  /** Strings offered; the first is loaded. */
  tries?: string[]
  /** Longest string of the reader's own (default 8). */
  max?: number
  /** derive: offer leftmost and rightmost order. */
  orders?: boolean
  /** tally: the letters, the relation, and the rules the reader can use more or less often. */
  tally?: TallySpec & { uses: { rule: string; n: number }[] }
  /** search: a count that settles many strings at once. */
  keeps?: Keeps
  /** plane: the two letters, and why the walk stays on its side. */
  plane?: { x: string; y: string; claim: string }
  /** pairs, splits, cnf-tree: the size at the start. */
  n?: number
  /** overlap: the three counts at the start. */
  counts?: number[]
  /** simplify, loops, nests, order: grammars to choose from. nests: the letters whose counts are equal. */
  grammars?: { name: string; rules: string[]; relation?: { left: string[]; right: string[] } }[]
  /** simplify: what is done to them. */
  stages?: Stage[]
  /** write, fill: the question; `rules` is the hidden answer. */
  ask?: string
  clue?: string
  /** write: something more the grammar must be. */
  also?: 'one-tree' | 'cnf'
  /** fill: the string of the table. */
  word?: string
}

/** What the reader has set; each view reads what it knows. */
export interface GrammarInput {
  word: string
  n: number
  flag: boolean
  counts: number[]
  rules?: string[]
}
export const LIMITS = { word: 8, pairs: [1, 5], splits: [1, 5], leaves: [2, 8], height: [1, 4], each: 4, uses: 3, variables: 6, rules: 14, rhs: 5, cyk: 6, check: 8 } as const

export const grammarOf = (s: GrammarSpec): Grammar => parseGrammar(s.rules ?? [], s.tokens)
export const maxWord = (s: GrammarSpec) => s.max ?? (s.view === 'cyk' ? LIMITS.cyk : LIMITS.word)
/** Letters the reader may type under a figure. */
export const lettersOf = (s: GrammarSpec) => (s.view === 'order' ? [...'0123456789', ...OPERATORS.filter((o) => terminals(parseGrammar(s.grammars![0].rules)).includes(o))] : s.view === 'blocks' ? ['a', 'b'] : terminals(grammarOf(s)))

export function inputOf(s: GrammarSpec): GrammarInput {
  return { word: s.tries?.[0] ?? '', n: s.n ?? 3, flag: s.view === 'pairs', counts: s.tally ? s.tally.uses.map((u) => u.n) : [...(s.counts ?? [])], rules: s.grammars?.[0]?.rules }
}

/** The steps for one input. Throws a plain sentence when a grammar of the reader's own cannot be read. */
export function framesOf(s: GrammarSpec, i: GrammarInput): GrammarFrame[] {
  const word = symbols(i.word, s.tokens)
  switch (s.view) {
    case 'derive': return deriveFrames(grammarOf(s), word, s.means, i.flag)
    case 'tally': {
      const g = grammarOf(s)
      const uses = s.tally!.uses.flatMap((u, k) => Array(i.counts[k]).fill(g.rules.find((r) => ruleText(r) === u.rule)!))
      return tallyFrames(g, s.tally!, uses)
    }
    case 'pairs': return pairFrames(i.n, i.flag)
    case 'search': return searchFrames(grammarOf(s), word, s.keeps)
    case 'plane': return planeFrames(grammarOf(s), word, s.plane!.x, s.plane!.y, s.plane!.claim)
    case 'charge': return chargeFrames(grammarOf(s), word)
    case 'splits': return splitFrames(i.n)
    case 'two-trees': return twoTreeFrames(grammarOf(s), word)
    case 'blocks': return blockFrames(word)
    case 'overlap': return overlapFrames(i.counts[0], i.counts[1], i.counts[2])
    case 'simplify': return simplifyFrames(small(parseGrammar(i.rules!)), s.stages!)
    case 'cnf-tree': return cnfTreeFrames(i.n, i.flag)
    case 'nests': return nestFrames(parseGrammar(i.rules!), i.counts, s.grammars!.find((g) => g.rules.join() === i.rules!.join())!.relation!)
    case 'order': return orderFrames(parseGrammar(i.rules!), word)
    case 'loops': return loopFrames(small(parseGrammar(i.rules!)))
    case 'height': return heightFrames(i.n, i.flag)
    case 'cyk': return cykFrames(grammarOf(s), word)
    default: return []
  }
}

/** Refuses a grammar too large to draw or to check. */
export function small(g: Grammar): Grammar {
  if (new Set(g.rules.map((r) => r.lhs)).size > LIMITS.variables) throw new Error(`Use at most ${LIMITS.variables} variables.`)
  if (g.rules.length > LIMITS.rules) throw new Error(`Use at most ${LIMITS.rules} right sides.`)
  if (g.rules.some((r) => r.rhs.length > LIMITS.rhs)) throw new Error(`Keep every right side to ${LIMITS.rhs} symbols.`)
  return g
}

/** What is wrong with a run: words too long, or a picture that does not fit. */
export function frameProblems(frames: GrammarFrame[], widths = [254, 640]): string[] {
  const out: string[] = []
  for (const f of frames) {
    if (!f.title || f.title.length > 60) out.push(`the title “${f.title}” must be 1 to 60 characters`)
    if ((f.text ?? '').length > 260) out.push(`“${f.title}”: the text is ${f.text!.length} characters; the limit is 260`)
    for (const w of widths) for (const p of sceneProblems(f.scene(w))) out.push(`“${f.title}” at ${w} px: ${p}`)
  }
  return [...new Set(out)]
}

const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max

export function grammarSpecProblems(v: unknown): string[] {
  const s = v as GrammarSpec
  const out: string[] = []
  const known = ['kind', 'view', 'title', 'hint', 'rules', 'tokens', 'means', 'tries', 'max', 'orders', 'tally', 'keeps', 'plane', 'n', 'counts', 'grammars', 'stages', 'ask', 'clue', 'also', 'word']
  for (const k of Object.keys(s)) if (!known.includes(k)) out.push(`unknown field "${k}"`)
  if (!GRAMMAR_VIEWS.includes(s.view)) return [...out, `view must be one of ${GRAMMAR_VIEWS.join(' | ')}`]
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !isStr(s.hint, 160)) out.push('hint must be at most 160 characters')
  const needsRules = !['pairs', 'splits', 'blocks', 'overlap', 'simplify', 'cnf-tree', 'nests', 'order', 'loops', 'height'].includes(s.view)
  if (needsRules !== !!s.rules) return [...out, needsRules ? 'rules are required' : `the view ${s.view} brings its own grammar`]
  try {
    if (s.rules) {
      const g = grammarOf(s)
      const texts = g.rules.map(ruleText)
      for (const k of Object.keys(s.means ?? {})) if (!texts.includes(k)) out.push(`means: “${k}” is not a rule`)
      for (const u of s.tally?.uses ?? []) if (!texts.includes(u.rule)) return [...out, `tally: “${u.rule}” is not a rule`]
      if ((s.view === 'cyk' || s.view === 'fill') && cnfProblem(g)) return [...out, `${ruleText(cnfProblem(g)!)} is not in Chomsky normal form`]
    }
    if (s.view === 'write' || s.view === 'fill') {
      if (!isStr(s.ask, 240)) out.push('ask is required (at most 240 characters)')
      if (s.view === 'fill' && !isStr(s.word, 5)) out.push('word is required (at most 5 symbols)')
      return out
    }
    const words = ['derive', 'search', 'plane', 'charge', 'two-trees', 'blocks', 'cyk', 'order'].includes(s.view)
    if (words && !s.tries?.length) return [...out, 'tries are required']
    if (s.view === 'tally' && !s.tally) return [...out, 'tally is required']
    if (s.view === 'plane' && !s.plane) return [...out, 'plane is required']
    if (s.view === 'overlap' && s.counts?.length !== 3) return [...out, 'counts must be three numbers']
    if (s.view === 'simplify' && (!s.grammars?.length || !s.stages?.length)) return [...out, 'grammars and stages are required']
    if (['nests', 'order', 'loops'].includes(s.view) && !s.grammars?.length) return [...out, 'grammars are required']
    if (s.view === 'nests' && (s.counts?.length !== 2 || s.grammars!.some((g) => !g.relation || nestRules(parseGrammar(g.rules)).length !== 2))) return [...out, 'nests needs two counts, and grammars with a relation and two nested rules']
    const start = inputOf(s)
    const inputs = s.view === 'order' ? s.tries!.flatMap((word) => s.grammars!.map((g) => ({ ...start, word, rules: g.rules }))) : words ? s.tries!.map((word) => ({ ...start, word })) : s.grammars ? s.grammars.map((g) => ({ ...start, rules: g.rules })) : [start]
    for (const i of inputs) {
      if (words && symbols(i.word, s.tokens).some((c) => isVar(c) || !lettersOf(s).includes(c))) out.push(`the string “${i.word}” uses other letters than the grammar`)
      else out.push(...frameProblems(framesOf(s, i)).map((p) => (words ? `${i.word || 'ε'}: ${p}` : p)))
    }
    if (framesOf(s, start).length > 11) out.push(`the first run has ${framesOf(s, start).length} steps; keep it to 9 and a start and an end`)
  } catch (e) {
    out.push((e as Error).message)
  }
  return out
}
/** Does the grammar make this string? */
export const makes = (g: Grammar, word: string[]) => parses(g, word, 1).length > 0
