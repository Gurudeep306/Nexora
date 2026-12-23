/*
  Nexora Motion, Turing machines: the machine itself. Pure rules, no drawing:
  run it, find out how it ends, and compare two machines on every short
  input. The tape goes on for ever both ways. A missing move halts and says no.
  Shared with Node (the notes build and the tests): keep it dependency-free,
  erasable syntax only.
*/
export const BLANK = '⊔'

export type Move = 'L' | 'R' | 'S'
/** [next state, what to write, where to move, the reason for this move]. "=" writes back what was read. */
export type Rule = [string, string, Move, string?]

export interface Tm {
  /** Symbols an input may use. */
  input: string[]
  /** Every tape symbol, in the order the table shows them. ⊔ is the blank. */
  symbols: string[]
  /** Working states in table order. `means` says what being here means. */
  states: { id: string; means?: string }[]
  start: string
  /** Halting states. Each is drawn as a verdict, never as a table row. */
  accept: string[]
  reject?: string[]
  rules: Record<string, Record<string, Rule>>
}

export interface Conf {
  state: string
  tape: Record<number, string>
  head: number
  /** The rule that led here, and what it changed. */
  by?: { state: string; read: string; write: string; move: Move; at: number; why?: string }
}

/** accept and reject: it halted. loop: the same configuration came back, so it never halts. open: still running at the limit. */
export type End = 'accept' | 'reject' | 'loop' | 'open'

export const symbolAt = (c: Conf, i: number) => c.tape[i] ?? BLANK
export const ruleOf = (m: Tm, state: string, read: string): Rule | undefined => m.rules[state]?.[read]

export function startConf(m: Tm, input: string): Conf {
  return { state: m.start, head: 0, tape: Object.fromEntries([...input].map((c, i) => [i, c])) }
}

export function stepOnce(m: Tm, c: Conf): Conf | null {
  const read = symbolAt(c, c.head)
  const r = ruleOf(m, c.state, read)
  if (!r) return null
  const write = r[1] === '=' ? read : r[1]
  const tape = { ...c.tape }
  if (write === BLANK) delete tape[c.head]
  else tape[c.head] = write
  return { state: r[0], tape, head: c.head + (r[2] === 'R' ? 1 : r[2] === 'L' ? -1 : 0), by: { state: c.state, read, write, move: r[2], at: c.head, why: r[3] } }
}

const keyOf = (c: Conf) => `${c.state}|${c.head}|${Object.keys(c.tape).map(Number).sort((a, b) => a - b).map((k) => k + c.tape[k]).join()}`

/** Every configuration, and how it ends. `same` is the earlier step a loop came back to. */
export function runTm(m: Tm, input: string, limit = 400): { confs: Conf[]; end: End; same?: number } {
  const confs = [startConf(m, input)]
  const seen = new Map<string, number>()
  for (;;) {
    const c = confs[confs.length - 1]
    if (m.accept.includes(c.state)) return { confs, end: 'accept' }
    if (m.reject?.includes(c.state)) return { confs, end: 'reject' }
    const key = keyOf(c)
    if (seen.has(key)) return { confs, end: 'loop', same: seen.get(key) }
    seen.set(key, confs.length - 1)
    if (confs.length > limit) return { confs, end: 'open' }
    const next = stepOnce(m, c)
    if (!next) return { confs, end: 'reject' }
    confs.push(next)
  }
}

/** What is left on the tape, without the blanks around it. */
export function output(c: Conf): string {
  const at = Object.keys(c.tape).map(Number)
  if (!at.length) return ''
  const [a, b] = [Math.min(...at), Math.max(...at)]
  return Array.from({ length: b - a + 1 }, (_, i) => symbolAt(c, a + i)).join('')
}

/** All strings over the input alphabet, shortest first. */
export function* inputs(m: Pick<Tm, 'input'>, max: number): Generator<string> {
  let layer = ['']
  for (let n = 0; n <= max; n++) {
    yield* layer
    layer = layer.flatMap((w) => m.input.map((c) => w + c))
  }
}

export function tmProblems(m: Tm): string[] {
  const out: string[] = []
  if (!m || !Array.isArray(m.states) || !m.rules || !Array.isArray(m.symbols) || !Array.isArray(m.accept)) return ['a machine needs input, symbols, states, start, accept and rules']
  const ids = m.states.map((s) => s.id)
  const halts = [...m.accept, ...(m.reject ?? [])]
  if (new Set([...ids, ...halts]).size !== ids.length + halts.length) out.push('two states share a name')
  if (!ids.includes(m.start)) out.push(`the start state ${m.start} is not in states`)
  if (!m.symbols.includes(BLANK)) out.push('symbols must hold the blank ⊔')
  for (const c of m.input) if (!m.symbols.includes(c) || c === BLANK) out.push(`the input symbol ${c} must be a tape symbol and not the blank`)
  for (const [q, row] of Object.entries(m.rules)) {
    if (!ids.includes(q)) out.push(`rules for ${q}, which is not in states`)
    for (const [read, r] of Object.entries(row)) {
      if (!m.symbols.includes(read)) out.push(`${q} reads ${read}, which is not a tape symbol`)
      if (!Array.isArray(r) || !['L', 'R', 'S'].includes(r[2])) {
        out.push(`${q} on ${read}: a rule is [state, write, L | R | S, reason]`)
        continue
      }
      if (![...ids, ...halts].includes(r[0])) out.push(`${q} on ${read} goes to ${r[0]}, which does not exist`)
      if (r[1] !== '=' && !m.symbols.includes(r[1])) out.push(`${q} on ${read} writes ${r[1]}, which is not a tape symbol`)
      if (r[3] !== undefined && r[3].length > 200) out.push(`${q} on ${read}: the reason is over 200 characters`)
    }
  }
  return out
}
