/*
  Nexora Motion, automata: the data behind one machine figure in a lesson
  (content/gate-notes/<subject>/machines/<name>.json, embedded with
  :::machine{spec="name"}). The notes build checks every file with
  `machineSpecProblems`; the guide is docs/ui/automata.md.
*/
import { dfaProblems, type Machine } from './machine.ts'
import { FAMILY_KINDS, lcm, LIMITS, make, type BuildStep, type Family } from './families.ts'

export type MachineTab = 'build' | 'run' | 'count'

export interface MachineSpec {
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
  /** A family that builds itself from its parameters … */
  family?: Family
  /** … or a machine written out, with the steps that build it if it has a build. */
  machine?: Machine
  steps?: BuildStep[]
  /** Tabs in order; the first one opens. */
  tabs: MachineTab[]
  /** Strings offered under Run. The first one is loaded. */
  tries?: string[]
  /** Let the reader change the family's parameters. */
  vary?: boolean
  /** Count: the longest length to count to. */
  length?: number
  /** Build it yourself: the reader fills an empty table and the figure checks it. */
  challenge?: { ask: string; hint?: string }
  /** Two machines run on the same string, side by side. Replaces `family` and `machine`. */
  compare?: { left: Side; right: Side }
}

export interface Side {
  name: string
  family?: Family
  machine?: Machine
}

export function machineOf(spec: Pick<MachineSpec, 'family' | 'machine' | 'steps'>, family = spec.family): { machine: Machine; steps: BuildStep[] } {
  return family ? make(family) : { machine: spec.machine!, steps: spec.steps ?? [] }
}

const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max

/** Why a family's parameters cannot be drawn ([] when they can). */
export function familyProblems(f: Family): string[] {
  const out: string[] = []
  if (!FAMILY_KINDS.includes(f.kind)) return [`family.kind must be one of ${FAMILY_KINDS.join(' | ')}`]
  const int = (v: unknown, lo: number, hi: number, name: string) => {
    if (!Number.isInteger(v) || (v as number) < lo || (v as number) > hi) out.push(`${name} must be a whole number from ${lo} to ${hi}`)
  }
  if ('alphabet' in f && !(Array.isArray(f.alphabet) && f.alphabet.length >= 2 && f.alphabet.length <= 3 && f.alphabet.every((c) => typeof c === 'string' && c.length === 1))) return ['alphabet must be 2 or 3 single symbols']
  if ('w' in f && (!f.w || f.w.length > LIMITS.pattern || [...f.w].some((c) => !f.alphabet.includes(c)))) out.push(`the pattern must be 1 to ${LIMITS.pattern} symbols of ${f.alphabet.join(', ')}`)
  if (f.kind === 'count') int(f.n, f.op === 'mod' ? 2 : 1, LIMITS.count, 'n')
  if (f.kind === 'grid') {
    int(f.m, 2, LIMITS.grid, 'm')
    int(f.n, 2, LIMITS.grid, 'n')
    if (f.m * f.n > LIMITS.cells) out.push(`m × n must be at most ${LIMITS.cells}`)
  }
  if (f.kind === 'one-count') {
    int(f.m, 2, LIMITS.count, 'm')
    int(f.n, 2, LIMITS.count, 'n')
    if (!out.length && lcm(f.m, f.n) > LIMITS.count) out.push(`the lcm of m and n must be at most ${LIMITS.count}`)
  }
  if (f.kind === 'one-count' && f.when === 'not' && f.m % f.n === 0) out.push('nothing is divisible by m but not by n')
  if (f.kind === 'product') {
    if (![5, 7].includes(f.n)) out.push('n must be 5 or 7')
    if (f.alphabet.join() !== '2,3') out.push('the symbols must be 2 and 3')
    int(f.goal, 1, f.n - 1, 'goal')
  }
  if ('when' in f && !['both', 'either', 'not'].includes(f.when)) out.push('when must be both | either | not')
  if (f.kind === 'divisible') int(f.n, 2, LIMITS.divisor, 'n')
  if ((f.kind === 'divisible' || f.kind === 'count') && f.r !== undefined) int(f.r, 0, f.n - 1, 'r')
  if (f.kind === 'from-end') int(f.k, 1, LIMITS.window, 'k')
  if (f.kind === 'from-start') {
    int(f.k, 1, LIMITS.position, 'k')
    int(f.after ?? 0, 0, LIMITS.after, 'after')
    if (f.k + (f.after ?? 0) > LIMITS.line) out.push(`k + after must be at most ${LIMITS.line}`)
  }
  if (f.kind === 'unary') f.blocks.forEach((b) => int(b, 2, LIMITS.block, 'a block'))
  return out
}

const triesProblems = (s: MachineSpec, alphabet: string[]) =>
  (s.tries ?? []).filter((w) => typeof w !== 'string' || w.length > MAX_INPUT || [...w].some((c) => !alphabet.includes(c))).map((w) => `the string "${w}" is not over the alphabet, or is longer than ${MAX_INPUT}`)

export function machineSpecProblems(v: unknown): string[] {
  if (!v || typeof v !== 'object') return ['must be an object']
  const s = v as MachineSpec
  const out: string[] = []
  const known = ['title', 'hint', 'family', 'machine', 'steps', 'tabs', 'tries', 'vary', 'length', 'challenge', 'compare']
  for (const k of Object.keys(s)) if (!known.includes(k)) out.push(`unknown field "${k}"`)
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !isStr(s.hint, 160)) out.push('hint must be at most 160 characters')
  if (s.compare) {
    const { left, right } = s.compare
    for (const [k, side] of Object.entries({ left, right })) {
      if (!isStr(side?.name, 40)) out.push(`compare.${k}.name is required (at most 40 characters)`)
      if (!!side?.family === !!side?.machine) return [...out, `compare.${k}: give either a family or a machine`]
      out.push(...(side.family ? familyProblems(side.family) : dfaProblems(side.machine!)).map((p) => `compare.${k}: ${p}`))
    }
    if (s.family || s.machine || s.steps || s.vary || s.challenge || s.length) out.push('a comparison takes only title, hint, tabs, tries and compare')
    if (out.length) return out
    const [a, b] = [machineOf(left).machine, machineOf(right).machine]
    if (a.alphabet.join() !== b.alphabet.join()) out.push('the two machines must read the same symbols')
    if (s.tabs?.join() !== 'run') out.push('a comparison has the one tab "run"')
    if (!s.tries?.length) out.push('a comparison needs tries')
    return [...out, ...triesProblems(s, a.alphabet)]
  }
  if (!!s.family === !!s.machine) return [...out, 'give either a family or a machine']
  if (s.family) {
    const p = familyProblems(s.family)
    if (p.length) return [...out, ...p]
  } else if (!Array.isArray(s.machine!.states) || !s.machine!.delta) return [...out, 'machine needs states and delta']
  const { machine, steps } = machineOf(s)
  const nfa = Object.values(machine.delta).some((row) => Object.values(row).some(Array.isArray))
  if (!nfa) out.push(...dfaProblems(machine))
  if (!Array.isArray(s.tabs) || (!s.tabs.length && !s.challenge) || s.tabs.some((t) => !['build', 'run', 'count'].includes(t))) out.push('tabs must list build, run or count')
  else {
    if (s.tabs.includes('build') && !steps.length) out.push('a build tab needs steps')
    if (s.tabs.includes('run') && !s.tries?.length) out.push('a run tab needs tries')
    if (s.tabs.includes('count') && !(Number.isInteger(s.length) && s.length! >= 1 && s.length! <= 10)) out.push('a count tab needs a length from 1 to 10')
  }
  out.push(...triesProblems(s, machine.alphabet))
  for (const st of steps) if (!isStr(st.title, 60) || !isStr(st.text, 260)) out.push(`step "${st.title}": a title (60) and a text (260) are required`)
  if (s.challenge && !isStr(s.challenge.ask, 200)) out.push('challenge.ask is required (at most 200 characters)')
  return out
}

export const MAX_INPUT = 12
