/*
  Nexora Motion, pushdown: the data behind one stack figure in a lesson
  (content/gate-notes/<subject>/machines/<name>.json with "kind": "pushdown",
  embedded with :::machine{spec="name"}). The notes build checks every file
  with `pushdownProblems`; the guide is docs/ui/pushdown.md.
*/
import { clash, disagree, parseGrammar, pdaProblems, search, terminalsOf, type Pda } from './pda.ts'
import { COUNT_RULES, makeRange, type CountRule, type PdaStep, type Range } from './families.ts'

export type PdaTab = 'build' | 'run'
/** stack: the machine beside its one stack · height: the stack's height plotted against the letters · branches: every branch with its own stack. */
export type PdaView = 'stack' | 'height' | 'branches'

/** One machine the reader can choose. */
export interface Pick {
  /** On its button, when there are several. */
  name?: string
  /** Its language in words. */
  says?: string
  machine?: Pda
  steps?: PdaStep[]
  range?: Range
  /** Strings offered under Run. The first one is loaded. */
  tries: string[]
}

/** One gap in a machine the reader completes. */
export interface Slot {
  /** State, letter read ('' for none) and top of the stack. */
  at: [string, string, string]
  options: { to: string; push: string }[]
  /** The right option, or null when there must be no move. */
  right: number | null
}

interface Common {
  kind: 'pushdown'
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
}
export type PushdownSpec = Common &
  (
    | { show: 'machine'; tabs: PdaTab[]; view: PdaView; picks: Pick[]; vary?: boolean; guess?: string; longest?: number }
    | { show: 'signal'; mark: string; left: { name: string; machine: Pda }; right: { name: string; machine: Pda }; tries: string[] }
    | { show: 'count'; rule: CountRule; length: number }
    | { show: 'limit'; places: number }
    | { show: 'grammar'; picks: { name: string; rules: string; tries: string[] }[] }
    | { show: 'bricks'; machine: Pda; tries: string[] }
    | { show: 'power'; rows: PowerRow[] }
    | { show: 'rings'; rings: Ring[]; picks: Placed[] }
    | { show: 'fill'; ask: string; help?: string; machine: Pda; slots: Slot[]; upto: number; deterministic?: boolean }
  )

export interface PowerRow {
  name: string
  same: boolean
  /** A language only the nondeterministic machine has. */
  gap?: string
  why: string
}

/** One class, from the inside out. */
export interface Ring {
  name: string
  /** A second name for the same class. */
  also?: string
  /** A language that stands in this class and in no smaller one. */
  witness: string
  why: string
}
/** A language to place: one reason per class tested, from the inside out. The last one is the class it stands in. */
export interface Placed {
  name: string
  why: string[]
}

export const LONGEST = 12
export const PLACES = [2, 5] as const
export const RANGE_MAX = 3
export const COUNT_MAX = 8

export const machineOfPick = (p: Pick): { machine: Pda; steps: PdaStep[] } => (p.range ? makeRange(p.range) : { machine: p.machine!, steps: p.steps ?? [] })

/** The machine with one option chosen per slot (null or undefined leaves the move out). */
export const filled = (m: Pda, slots: Slot[], chosen: (number | null | undefined)[]): Pda => ({
  ...m,
  moves: [...m.moves, ...slots.flatMap((s, i) => (typeof chosen[i] === 'number' ? [[s.at[0], s.at[1], s.at[2], s.options[chosen[i]!].to, s.options[chosen[i]!].push] as Pda['moves'][number]] : []))],
})

const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max

export function pushdownProblems(v: unknown): string[] {
  const s = v as PushdownSpec
  const out: string[] = []
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !isStr(s.hint, 160)) out.push('hint must be at most 160 characters')
  const tries = (list: unknown, alphabet: string[], longest = LONGEST) => {
    if (!Array.isArray(list) || !list.length) return out.push('tries are needed')
    for (const w of list) if (typeof w !== 'string' || w.length > longest || [...w].some((c) => !alphabet.includes(c))) out.push(`the string "${w}" is not over the alphabet, or is longer than ${longest}`)
  }
  const keys: Record<string, string[]> = {
    machine: ['tabs', 'view', 'picks', 'vary', 'guess', 'longest'],
    signal: ['mark', 'left', 'right', 'tries'],
    count: ['rule', 'length'],
    limit: ['places'],
    grammar: ['picks'],
    bricks: ['machine', 'tries'],
    power: ['rows'],
    rings: ['rings', 'picks'],
    fill: ['ask', 'help', 'machine', 'slots', 'upto', 'deterministic'],
  }
  if (!keys[s.show]) return [...out, `show must be one of ${Object.keys(keys).join(' | ')}`]
  for (const k of Object.keys(s)) if (!['kind', 'title', 'hint', 'show', ...keys[s.show]].includes(k)) out.push(`unknown field "${k}"`)

  if (s.show === 'machine') {
    if (!['stack', 'height', 'branches'].includes(s.view)) out.push('view must be stack | height | branches')
    if (!Array.isArray(s.tabs) || !s.tabs.length || s.tabs.some((t) => t !== 'build' && t !== 'run')) out.push('tabs must list build or run')
    if (!Array.isArray(s.picks) || !s.picks.length) return [...out, 'picks are needed']
    if (s.vary && !(s.picks.length === 1 && s.picks[0].range)) out.push('vary needs one pick with a range')
    for (const p of s.picks) {
      if (s.picks.length > 1 && !isStr(p.name, 40)) out.push('each pick needs a name (at most 40 characters)')
      if (!!p.range === !!p.machine) return [...out, 'a pick has either a machine or a range']
      if (p.range && !(p.range.least >= 0 && p.range.least <= p.range.most && p.range.most >= 1 && p.range.most <= RANGE_MAX)) return [...out, `a range needs 0 ≤ least ≤ most ≤ ${RANGE_MAX}`]
      if (p.machine && pdaProblems(p.machine).length) return [...out, ...pdaProblems(p.machine)]
      const { machine, steps } = machineOfPick(p)
      if (s.tabs.includes('run')) tries(p.tries, machine.alphabet, s.longest)
      if (s.tabs.includes('build')) {
        if (!steps.length) out.push('a build tab needs steps')
        const drawn = steps.flatMap((x) => x.moves ?? []).sort((a, b) => a - b)
        if (drawn.join() !== machine.moves.map((_, i) => i).join()) out.push('the steps must draw every move once')
        if (steps.flatMap((x) => x.states ?? []).sort().join() !== machine.states.map((x) => x.id).sort().join()) out.push('the steps must draw every state once')
        const seen = new Set<string>()
        for (const x of steps) {
          x.states?.forEach((q) => seen.add(q))
          for (const k of x.moves ?? []) if (!machine.moves[k] || !seen.has(machine.moves[k][0]) || !seen.has(machine.moves[k][3])) out.push(`step "${x.title}" draws move ${k} before its states`)
          if (!isStr(x.title, 60) || !isStr(x.text, 260)) out.push(`step "${x.title}": a title (60) and a text (260) are required`)
        }
      }
    }
  }
  if (s.show === 'signal') {
    for (const side of [s.left, s.right]) {
      if (!isStr(side?.name, 40)) out.push('each side needs a name')
      const p = pdaProblems(side.machine)
      if (p.length) return [...out, ...p]
    }
    if (clash(s.left.machine)) out.push('the left machine must be deterministic')
    tries(s.tries, s.right.machine.alphabet, 5)
  }
  if (s.show === 'count') {
    if (!COUNT_RULES[s.rule]) out.push(`rule must be one of ${Object.keys(COUNT_RULES).join(' | ')}`)
    if (!(s.length >= 2 && s.length <= COUNT_MAX)) out.push(`length must be from 2 to ${COUNT_MAX}`)
  }
  if (s.show === 'limit' && !(s.places >= PLACES[0] && s.places <= PLACES[1])) out.push(`places must be from ${PLACES[0]} to ${PLACES[1]}`)
  if (s.show === 'grammar')
    for (const p of s.picks ?? []) {
      if (!isStr(p.name, 40)) out.push('each grammar needs a name')
      try {
        tries(p.tries, terminalsOf(parseGrammar(p.rules)), 8)
      } catch (e) {
        out.push(`${p.name}: ${(e as Error).message}`)
      }
    }
  if (s.show === 'bricks') {
    const p = pdaProblems(s.machine)
    if (p.length) return [...out, ...p]
    if (s.machine.by !== 'empty' || s.machine.moves.some((m) => m[2].length !== 1)) out.push('the machine must accept by empty stack and pop one symbol in every move')
    tries(s.tries, s.machine.alphabet, 6)
    if (!search(s.machine, s.tries[0]).ok) out.push('the first string must be accepted')
  }
  if (s.show === 'power' && !(s.rows?.length && s.rows.every((r) => isStr(r.name, 40) && isStr(r.why, 260) && (r.same || isStr(r.gap, 20))))) out.push('each row needs a name, a why, and a gap when the two differ')
  if (s.show === 'rings') {
    if (!(s.rings?.length >= 2 && s.rings.length <= 6 && s.rings.every((r) => isStr(r.name, 34) && (r.also === undefined || isStr(r.also, 34)) && isStr(r.witness, 24) && isStr(r.why, 260)))) return [...out, 'two to six rings, each with a name, a witness (at most 24 characters) and a why']
    if (!s.picks?.length || s.picks.some((p) => !isStr(p.name, 24) || !(p.why?.length >= 1 && p.why.length <= s.rings.length) || p.why.some((x) => !isStr(x, 260)))) out.push('each pick needs a name (at most 24 characters) and one reason for every class tested')
  }
  if (s.show === 'fill') {
    if (!isStr(s.ask, 200)) out.push('ask is required (at most 200 characters)')
    const p = pdaProblems(s.machine)
    if (p.length) return [...out, ...p]
    if (!s.slots?.length || s.slots.some((x) => x.right !== null && !x.options[x.right])) return [...out, 'every slot needs options and a right one']
    if (!(s.upto >= 4 && [...Array(s.upto + 1).keys()].reduce((n, k) => n + s.machine.alphabet.length ** k, 0) <= 4000)) out.push('upto must be at least 4, with at most 4,000 strings to test')
    const answer = filled(s.machine, s.slots, s.slots.map((x) => x.right))
    out.push(...pdaProblems(answer))
    if (s.deterministic && clash(answer)) out.push('the answer must be deterministic')
    if (disagree(answer, filled(s.machine, s.slots, s.slots.map(() => null)), 6) === null) out.push('the slots change nothing')
  }
  return out
}
