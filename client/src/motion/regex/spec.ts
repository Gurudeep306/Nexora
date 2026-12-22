/*
  Nexora Motion, regular expressions: the data behind one figure in a lesson
  (content/gate-notes/<subject>/regex/<name>.json, embedded with
  :::regex{spec="name"}). The notes build checks every file with
  `regexSpecProblems`; the guide is docs/ui/regex-figures.md. A problem is a
  plain sentence, because a reader's own expression goes through the same tests.
*/
import { type Machine } from '../automata/machine.ts'
import { CONDITION_KINDS, CONDITION_MAX, type Condition } from './conditions.ts'
import { blockFrames, compareFrames, countFrames, cutFrames, deriveFrames, directFrames, eliminateFrames, makeFrames, matchFrames, missFrames, optionFrames, owedFrames, samplesOf, shortenFrames, solveFrames, unrollFrames, type Owing } from './frames.ts'
import { useful } from './eliminate.ts'
import { grammarMachine, readGrammar } from './grammar.ts'
import { alphabetOf, leaves, nullable, parse, type Re } from './regex.ts'
import { thompson } from './thompson.ts'

interface Base {
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
}
/** A machine the reader can pick by name. */
export interface Case {
  name: string
  machine: Machine
  /** The order the states go in; the figure lets the reader choose another first one. */
  order: string[]
}
export type RegexSpec = Base &
  (
    | { kind: 'expression'; expr: string; tabs: ('make' | 'match')[]; tries?: string[]; samples?: string[]; means?: string }
    | { kind: 'condition'; condition: Condition }
    | { kind: 'compare'; left: string; right: string; pairs?: [string, string][] }
    | { kind: 'miss'; expr: string }
    | { kind: 'count'; parts: string[]; length: number; goal: 'in' | 'out' }
    | { kind: 'blocks'; blocks: [string, string]; length: number }
    | { kind: 'simplify'; expr: string; more: string[] }
    | { kind: 'direct'; expr: string; more: string[] }
    | { kind: 'thompson'; expr: string; tries: string[] }
    | { kind: 'options'; expr: string; options: { name: string; machine: Machine }[] }
    | { kind: 'remove'; cases: Case[] }
    | { kind: 'equations'; loop: string; rest: string; cases: Case[] }
    | { kind: 'grammar'; grammars: { name: string; rules: string }[]; tries: string[]; open?: 'build' | 'run' }
    | { kind: 'ring'; step: number; stop: number }
    | { kind: 'owed'; pairs: { name: string; sides: Owing[] }[] }
    | { kind: 'ask'; ask: string; answer: 'expression' | 'grammar'; target: string; tip?: string; machine?: Machine }
  )
export type RegexKind = RegexSpec['kind']

/** The figure must stay readable: a reader's own expression, string and grammar stop here. */
export const LIMITS = { text: 24, symbols: 9, letters: 3, input: 10, build: 7, step: 5, stop: 5, length: 4, block: 4, blocks: 7 }

/** Reads a reader's expression; throws a sentence they can act on. */
export function readExpression(text: string, most = LIMITS.symbols): Re {
  if (text.length > LIMITS.text * 2) throw new Error('That is too long to draw here.')
  const r = parse(text)
  if (leaves(r).length > most) throw new Error(`Use at most ${most} symbols, so that it can be drawn.`)
  if (alphabetOf(r).length > LIMITS.letters) throw new Error(`Use at most ${LIMITS.letters} different symbols.`)
  return r
}
/** Reads the two blocks of a count; throws a sentence. */
export function readBlocks(texts: string[]): [string, string] {
  const l = texts.map((t) => t.trim())
  if (l.length !== 2 || l.some((t) => !/^[a-zA-Z0-9]+$/.test(t))) throw new Error('A block is a plain string, such as 0 or 10.')
  if (l.some((t) => t.length > LIMITS.block)) throw new Error(`A block has at most ${LIMITS.block} symbols here.`)
  if (l[0] === l[1]) throw new Error('The two blocks must be different.')
  return [l[0], l[1]]
}
/** The symbols of a figure: those of its expressions, and never fewer than two, so that something can go wrong. */
export function alphabetFor(...rs: Re[]): string[] {
  const own = alphabetOf(...rs)
  if (own.length >= 2) return own
  const pair = own.some((c) => /\d/.test(c)) ? ['0', '1'] : ['a', 'b']
  return [...new Set([...own, ...pair])].slice(0, 2).sort()
}

const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const said = (e: unknown) => (e instanceof Error ? e.message : String(e))

const FIELDS: Record<RegexKind, string[]> = {
  expression: ['expr', 'tabs', 'tries', 'samples', 'means'],
  condition: ['condition'],
  compare: ['left', 'right', 'pairs'],
  miss: ['expr'],
  count: ['parts', 'length', 'goal'],
  blocks: ['blocks', 'length'],
  simplify: ['expr', 'more'],
  direct: ['expr', 'more'],
  thompson: ['expr', 'tries'],
  options: ['expr', 'options'],
  remove: ['cases'],
  equations: ['loop', 'rest', 'cases'],
  grammar: ['grammars', 'tries', 'open'],
  ring: ['step', 'stop'],
  owed: ['pairs'],
  ask: ['ask', 'answer', 'target', 'tip', 'machine'],
}

/** Every list of steps an authored figure can open with, for the build's checks and the tests. */
export function storiesOf(s: RegexSpec): { title: string; text?: string; result?: string }[][] {
  switch (s.kind) {
    case 'expression': {
      const r = parse(s.expr)
      const a = alphabetFor(r)
      return [...(s.tabs.includes('make') ? [makeFrames(r, a, s.samples ?? samplesOf(r, a), s.means)] : []), ...(s.tabs.includes('match') ? s.tries!.map((w) => matchFrames(r, w)) : [])]
    }
    case 'condition':
      return [cutFrames(s.condition)]
    case 'compare':
      return [[s.left, s.right], ...(s.pairs ?? [])].map(([l, r]) => compareFrames(parse(l), parse(r), alphabetFor(parse(l), parse(r))))
    case 'miss':
      return [missFrames(parse(s.expr), alphabetFor(parse(s.expr)))]
    case 'count':
      return [countFrames(s.parts.map(parse), alphabetFor(...s.parts.map(parse)), s.length, s.goal)]
    case 'blocks':
      return [blockFrames(s.blocks, s.length)]
    case 'simplify':
      return [s.expr, ...s.more].map((e) => shortenFrames(parse(e)))
    case 'direct':
      return [s.expr, ...s.more].map((e) => directFrames(parse(e), alphabetFor(parse(e))).frames)
    case 'thompson':
      return [thompson(parse(s.expr), alphabetFor(parse(s.expr))).steps]
    case 'options':
      return [optionFrames(parse(s.expr), s.options, alphabetFor(parse(s.expr)))]
    case 'remove':
      return s.cases.map((c) => eliminateFrames(c.machine, c.order))
    case 'equations':
      return [unrollFrames(parse(s.loop), parse(s.rest)), ...s.cases.map((c) => solveFrames(c.machine, c.order))]
    case 'grammar':
      return s.grammars.flatMap((x) => {
        const g = readGrammar(x.rules)
        const m = grammarMachine(g, lettersOf(x.rules))
        return [m.steps, ...(g.side === 'right' ? s.tries.map((w) => deriveFrames(g, m.machine, w)) : [])]
      })
    case 'owed':
      return s.pairs.map((p) => owedFrames(p.sides, 3))
    default:
      return []
  }
}
export const lettersOf = (rules: string) => [...new Set(rules.replace(/eps/g, '').match(/[a-z0-9]/g) ?? [])].sort()

export function regexSpecProblems(v: unknown): string[] {
  if (!v || typeof v !== 'object') return ['must be an object']
  const s = v as RegexSpec
  const own = FIELDS[s.kind]
  if (!own) return [`kind must be one of ${Object.keys(FIELDS).join(' | ')}`]
  const out: string[] = []
  for (const k of Object.keys(s)) if (!['title', 'hint', 'kind', ...own].includes(k)) out.push(`unknown field "${k}" for the kind "${s.kind}"`)
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !isStr(s.hint, 160)) out.push('hint must be at most 160 characters')
  const expr = (text: unknown, name: string, most?: number) => {
    try {
      readExpression(String(text ?? ''), most)
    } catch (e) {
      out.push(`${name}: ${said(e)}`)
    }
  }
  const strings = (ws: unknown, name: string) => {
    if (!Array.isArray(ws) || !ws.length || ws.some((w) => typeof w !== 'string' || w.length > LIMITS.input)) out.push(`${name} must list strings of at most ${LIMITS.input} symbols`)
  }
  const machine = (m: Machine | undefined, name: string) => {
    if (!m || !Array.isArray(m.states) || !m.delta || !m.states.some((q) => q.id === m.start)) out.push(`${name} needs states, start, accept and delta`)
  }
  if (s.kind === 'expression') {
    expr(s.expr, 'expr')
    if (!Array.isArray(s.tabs) || !s.tabs.length || s.tabs.some((t) => t !== 'make' && t !== 'match')) out.push('tabs must list make or match')
    if (s.tabs?.includes('match')) strings(s.tries, 'tries')
    if (s.means !== undefined && !isStr(s.means, 260)) out.push('means must be at most 260 characters')
  }
  if (s.kind === 'condition') {
    const c = s.condition
    if (!CONDITION_KINDS.includes(c?.kind)) out.push(`condition.kind must be one of ${CONDITION_KINDS.join(' | ')}`)
    else if (c.kind !== 'no-pair' && !(c.n >= (c.kind === 'mod' ? 2 : 1) && c.n <= CONDITION_MAX)) out.push(`condition.n must be at most ${CONDITION_MAX}`)
    else if (c.kind === 'mod' && !(c.r >= 0 && c.r < c.n)) out.push('condition.r must be a remainder')
  }
  if (s.kind === 'compare') [[s.left, s.right], ...(s.pairs ?? [])].forEach((p, i) => p.forEach((e) => expr(e, `pair ${i + 1}`)))
  if (s.kind === 'miss') expr(s.expr, 'expr')
  if (s.kind === 'count') {
    if (!s.parts?.length || s.parts.length > 3) out.push('parts must list one to three expressions')
    s.parts?.forEach((p) => expr(p, 'parts'))
    if (!(s.length >= 1 && s.length <= LIMITS.length)) out.push(`length must be from 1 to ${LIMITS.length}`)
    if (s.goal !== 'in' && s.goal !== 'out') out.push('goal must be in | out')
  }
  if (s.kind === 'blocks') {
    try {
      readBlocks(s.blocks ?? [])
    } catch (e) {
      out.push(`blocks: ${said(e)}`)
    }
    if (!(s.length >= 2 && s.length <= LIMITS.blocks)) out.push(`length must be from 2 to ${LIMITS.blocks}`)
  }
  if (s.kind === 'simplify' || s.kind === 'direct') {
    if (!Array.isArray(s.more)) out.push('more must list expressions')
    ;[s.expr, ...(s.more ?? [])].forEach((e) => expr(e, 'expr'))
  }
  if (s.kind === 'thompson') {
    expr(s.expr, 'expr', LIMITS.build)
    strings(s.tries, 'tries')
  }
  if (s.kind === 'options') {
    expr(s.expr, 'expr')
    if (s.options?.length !== 4) out.push('options must list four machines')
    s.options?.forEach((o) => machine(o.machine, `option ${o.name}`))
  }
  if (s.kind === 'remove' || s.kind === 'equations') {
    if (!s.cases?.length) out.push('cases must list at least one machine')
    s.cases?.forEach((c) => {
      if (!isStr(c.name, 40)) out.push('every case needs a name (at most 40 characters)')
      machine(c.machine, c.name)
      if (c.machine?.delta && [...(c.order ?? [])].sort().join() !== useful(c.machine).filter((q) => s.kind === 'remove' || q !== c.machine.start).sort().join()) out.push(`${c.name}: order must name every state that can go (${useful(c.machine).join(', ')})`)
    })
  }
  if (s.kind === 'equations') {
    expr(s.loop, 'loop')
    expr(s.rest, 'rest')
    if (!out.length && nullable(parse(s.loop))) out.push('loop must not contain ε, or the rule does not hold')
  }
  if (s.kind === 'grammar' || (s.kind === 'ask' && s.answer === 'grammar')) {
    for (const rules of s.kind === 'grammar' ? s.grammars.map((g) => g.rules) : [s.target]) {
      try {
        readGrammar(rules)
      } catch (e) {
        out.push(`${rules}: ${said(e)}`)
      }
    }
    if (s.kind === 'grammar') strings(s.tries, 'tries')
  }
  if (s.kind === 'ring' && !(s.step >= 1 && s.step <= LIMITS.step && s.stop >= 0 && s.stop <= LIMITS.stop)) out.push(`step must be 1 to ${LIMITS.step} and stop 0 to ${LIMITS.stop}`)
  if (s.kind === 'owed' && !s.pairs?.every((p) => isStr(p.name, 40) && p.sides?.length === 2)) out.push('every pair needs a name and two sides')
  if (s.kind === 'ask') {
    if (!isStr(s.ask, 200)) out.push('ask is required (at most 200 characters)')
    if (s.answer !== 'expression' && s.answer !== 'grammar') out.push('answer must be expression | grammar')
    if (s.answer === 'expression') expr(s.target, 'target', 30)
  }
  if (out.length) return out
  for (const story of storiesOf(s)) {
    if (story.length < 2 || story.length > 14) out.push(`a story has ${story.length} steps`)
    for (const f of story) {
      if (f.title.length > 60) out.push(`the title "${f.title}" is longer than 60 characters`)
      if ((f.text ?? '').length > 260) out.push(`the text of "${f.title}" is longer than 260 characters`)
    }
  }
  return out
}
