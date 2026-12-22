/*
  Nexora Motion, pushdown: from a machine to the steps a reader watches, each
  with a title that names the move and a text that gives the reason.
*/
import type { Lesson } from '../model.ts'
import type { MachineFrame } from '../automata/frames.ts'
import type { Machine } from '../automata/machine.ts'
import { accepts, branches, bricks, clash, derive, first, isVar, machineOfGrammar, search, unfold, type Brick, type Conf, type Lane, type Move, type Pda, type Rule } from './pda.ts'
import { COUNT_RULES, counter, type CountRule, type PdaStep } from './families.ts'
import type { Placed, Ring } from './spec.ts'

export type Verdict = 'accept' | 'reject'

export interface Words {
  title: string
  text?: string
  result?: string
}

export interface PdaFrame extends Words {
  /** What is drawn so far; everything when left out. */
  states?: string[]
  moves?: number[]
  accept?: string[]
  named?: string[]
  /** The machine now, the move just made, and its stack (top first). */
  q?: string
  lit?: number
  st?: string
  tape?: { cells: string[]; read: number }
  /** Stack height above the bottom after every move so far, at the number of letters read. */
  heights?: { i: number; h: number }[]
  lanes?: Lane[]
  verdict?: Verdict
}

export const nameOf = (m: Pda, q: string) => m.states.find((s) => s.id === q)?.label ?? q
export const show = (st: string) => st || 'nothing'
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** What a move does to the stack, in words. */
export function deed([, , x, , y]: Move): string {
  if (x === y) return x ? `keep ${x}` : 'leave the stack alone'
  if (!x) return `push ${y}`
  if (!y) return `pop ${x}`
  if (y.endsWith(x)) return `push ${y.slice(0, -x.length)}`
  return `swap ${x} for ${y}`
}

export function buildFrames(steps: PdaStep[]): PdaFrame[] {
  const states: string[] = []
  const moves: number[] = []
  const accept: string[] = []
  return steps.map((s) => {
    states.push(...(s.states ?? []))
    moves.push(...(s.moves ?? []))
    accept.push(...(s.accept ?? []))
    return { title: s.title, text: s.text, states: [...states], moves: [...moves], accept: [...accept], named: s.accept ?? s.states }
  })
}

const above = (m: Pda, st: string) => st.length - (m.bottom && st.endsWith(m.bottom) ? m.bottom.length : 0)

/** Why a run stopped without accepting. */
function why(m: Pda, c: Conf, w: string): string {
  const top = c.st ? `with ${c.st[0]} on top` : 'on an empty stack'
  if (c.i < w.length) return `In ${nameOf(m, c.q)}, no move reads ${w[c.i]} ${top}. ${plural(w.length - c.i, 'letter')} left unread.`
  if (m.by === 'empty') return `Every letter is read, but the stack still holds ${c.st}.`
  return `Every letter is read, but ${nameOf(m, c.q)} is not accepting and has no free move ${top}.`
}

export function runFrames(m: Pda, w: string): PdaFrame[] {
  const { path, ok, stuck } = search(m, w)
  const cells = [...w]
  const c0 = first(m)
  const heights = [{ i: 0, h: above(m, c0.st) }]
  const means = (q: string) => m.states.find((s) => s.id === q)?.means
  const about = (q: string) => (means(q) ? `${means(q)![0].toUpperCase()}${means(q)!.slice(1)}.` : undefined)
  const out: PdaFrame[] = [{ title: `Start in ${nameOf(m, c0.q)} with ${show(c0.st)} on the stack`, text: about(c0.q), q: c0.q, st: c0.st, tape: { cells, read: 0 }, heights: [...heights] }]
  let at = c0
  for (const { k, c } of path) {
    const mv = m.moves[k]
    heights.push({ i: c.i, h: above(m, c.st) })
    const went = c.q !== at.q ? `Go to ${nameOf(m, c.q)}. ${about(c.q) ?? ''}`.trim() : about(c.q)
    out.push({ title: `${mv[1] ? `Read ${mv[1]}` : 'Read nothing'}: ${deed(mv)}`, text: went, q: c.q, lit: k, st: c.st, tape: { cells, read: c.i }, heights: [...heights] })
    at = c
  }
  const others = !ok && clash(m) && stuck > 1 ? ' Every other choice gets stuck too.' : ''
  out.push({
    title: ok ? (m.by === 'empty' ? 'The string is read and the stack is empty' : `The string is read and ${nameOf(m, at.q)} accepts`) : `Stuck in ${nameOf(m, at.q)}`,
    text: ok ? undefined : why(m, at, w) + others,
    result: ok ? 'Accepted.' : 'Rejected.',
    q: at.q,
    st: at.st,
    tape: { cells, read: at.i },
    heights: [...heights],
    verdict: ok ? 'accept' : 'reject',
  })
  return out
}

/** Every branch after every letter. `guess` says what a new branch assumes ("the middle is here"). */
export function branchFrames(m: Pda, w: string, guess = 'something different'): PdaFrame[] {
  const rows = branches(m, w)
  const cells = [...w]
  const live = (r: Lane[]) => r.filter((l) => l.is === 'live').length
  return rows.map((lanes, i) => {
    const alive = live(lanes)
    if (i === 0) return { title: alive > 1 ? `Start: ${alive} branches` : 'Start: one branch', text: 'Each column is one branch, with its own copy of the stack.', lanes, tape: { cells, read: 0 } }
    if (i <= w.length) {
      const [born, gone] = [lanes.filter((l) => l.born === i && l.is === 'live').length, lanes.filter((l) => l.is === 'stuck').length]
      const said = [born ? `${plural(born, 'new branch', 'new branches')}: ${guess}.` : '', gone ? `${plural(gone, 'branch', 'branches')} could not read ${w[i - 1]} and died.` : ''].filter(Boolean)
      return { title: `Read ${w[i - 1]}: ${plural(alive, 'branch', 'branches')} alive`, text: said.join(' ') || 'Every branch moves on.', lanes, tape: { cells, read: i } }
    }
    const win = lanes.find((l) => l.is === 'yes')
    return {
      title: win ? 'The string is read, and one branch accepts' : 'The string is read, and no branch accepts',
      text: win ? 'One good branch is enough. The others do not matter.' : 'A nondeterministic machine rejects only when every branch fails.',
      result: win ? 'Accepted.' : 'Rejected.',
      lanes,
      tape: { cells, read: w.length },
      verdict: win ? 'accept' : 'reject',
    }
  })
}

/* ── w c wᴿ beside w wᴿ ───────────────────────────────────────────────── */

export interface PairFrame extends Words {
  left: PdaFrame
  right: PdaFrame
  alive: [number, number]
}

/** Two machines on w·mark·wᴿ and on w·wᴿ, letter by letter; the second waits while the first reads its mark. */
export function signalFrames(a: Pda, b: Pda, mark: string, w: string): PairFrame[] {
  const back = [...w].reverse().join('')
  const [x, y] = [branchFrames(a, w + mark + back), branchFrames(b, w + back)]
  const alive = (f: PdaFrame) => f.lanes!.filter((l) => l.is === 'live' || l.is === 'yes').length
  return x.map((left, i) => {
    const right = y[i <= w.length ? i : i - 1]
    const n: [number, number] = [alive(left), alive(right)]
    const here = { left, right, alive: n }
    if (i === 0) return { ...here, title: 'Both start with an empty record', text: `Both must push the first half and then match it. Only the left string marks its middle with ${mark}.` }
    if (i <= w.length) return { ...here, title: `Read ${w[i - 1]}: push it`, text: `Left: the middle is not here, because no ${mark} has come. Right: it could be here, so one branch must start to match.` }
    if (i === w.length + 1) return { ...here, title: `Left reads ${mark}: the signal`, text: `Now the left machine knows. It stops pushing and starts to match, with no guess. The right string has no letter to show for it.` }
    if (i === x.length - 1) return { ...here, title: 'Both strings are accepted', text: 'The left machine needed one branch from start to end. The right machine had to keep every guess alive.', result: 'A signal in the string replaces a guess.' }
    return { ...here, title: `Read ${back[i - w.length - 2]}: match and pop`, text: `Left: ${plural(n[0], 'branch', 'branches')}. Right: ${plural(n[1], 'branch', 'branches')}, and still a new guess at each letter.` }
  })
}

/* ── Count the strings of one length ──────────────────────────────────── */

export interface CountFrame extends Words {
  rows: { a: number; b: number; ok: boolean }[]
}

/** "1 a", "3 a’s": a letter as a thing to count. */
const letters = (n: number, c: string) => (n === 1 ? `1 ${c}` : `${n} ${c}’s`)

export function countFrames(rule: CountRule, length: number): CountFrame[] {
  const m = counter(rule)
  const rows = Array.from({ length: length + 1 }, (_, b) => ({ a: length - b, b, ok: accepts(m, 'a'.repeat(length - b) + 'b'.repeat(b)) }))
  const say = (a: number, b: number): string => {
    if (rule === 'between') return b < a ? `Each a owes at least one b, so ${a} a’s need ${a} or more.` : b > 2 * a ? `${a} a’s can store at most ${2 * a} X’s, and ${b} b’s need more.` : `${b} lies between ${a} and ${2 * a}, so some choice of pushes fits.`
    if (b > a) return `Only ${letters(a, 'X')} on the stack, so the b’s run out of X’s to pop.`
    if (a === b) return rule === 'fewer' ? 'The last b pops the last X. Z is on top, and the machine wanted an X.' : 'The last b pops the last X, and that is allowed.'
    return `${letters(a - b, 'X')} left after the b’s, as the rule allows.`
  }
  return rows.map((r, i) => {
    const total = rows.filter((x) => x.ok).length
    const last = i === length
    return {
      title: `${letters(r.a, 'a')} and ${letters(r.b, 'b')}: ${r.ok ? 'accepted' : 'rejected'}`,
      text: say(r.a, r.b),
      result: last ? `Length ${length}: ${plural(total, 'string')} accepted, one for each good value of m.` : undefined,
      rows: rows.slice(0, i + 1),
    }
  })
}
export const ruleSays = (r: CountRule) => COUNT_RULES[r].says

/* ── A stack with a limit ─────────────────────────────────────────────── */

/** The finite automaton hidden in aⁿbⁿ with a stack of `limit` places, and the story of unfolding it. */
export function limitFigure(limit: number): { machine: Machine; frames: MachineFrame[] } {
  const pda: Pda = { alphabet: ['a', 'b'], states: [{ id: 'push' }, { id: 'pop' }], start: 'push', bottom: 'Z', accept: [], by: 'final', moves: [['push', 'a', 'Z', 'push', 'XZ'], ['push', 'a', 'X', 'push', 'XX'], ['push', 'b', 'X', 'pop', ''], ['pop', 'b', 'X', 'pop', '']] }
  const { confs, arrows } = unfold(pda, limit)
  const id = (c: Conf) => `${c.q}:${c.st}`
  const states = confs.map((c) => ({ id: id(c), label: c.st, at: [(c.st.length - 1) * 1.15, c.q === 'push' ? 0 : 1.3] as [number, number], means: `${c.q === 'push' ? 'still reading a’s' : 'reading b’s'}, stack ${c.st}` }))
  const delta: Machine['delta'] = Object.fromEntries(states.map((s) => [s.id, {}]))
  for (const a of arrows) delta[id(confs[a.from])][pda.moves[a.k][1]] = id(confs[a.to])
  const machine: Machine = { alphabet: ['a', 'b'], states, start: 'push:Z', accept: ['pop:Z'], delta }
  const has = (q: string) => confs.filter((c) => c.q === q).map(id)
  const arcs = (f: (p: string, c: string) => boolean) => Object.entries(delta).flatMap(([p, r]) => Object.entries(r).filter(([c]) => f(p, c)).map(([c, t]) => `${p}|${c}|${t}`))
  const up = arcs((p, c) => p.startsWith('push') && c === 'a')
  const down = arcs((p, c) => p.startsWith('push') && c === 'b')
  const along = arcs((p) => p.startsWith('pop'))
  const row = has('push')
  const frames: MachineFrame[] = [
    { title: 'Start with only Z on the stack', text: 'Write the whole stack inside the circle. The stack is now part of the state.', states: ['push:Z'], arcs: [], accept: [], named: ['push:Z'] },
    { title: `Each a adds an X, up to ${limit - 1}`, text: `A new stack is a new state. The stack has ${limit} places, so there are only ${limit} different stacks here.`, states: row, arcs: up, accept: [], named: row.slice(1) },
    { title: 'The first b pops and changes state', text: 'Same stacks, but now the machine reads b’s. These are new states, and again only a few.', states: states.map((s) => s.id), arcs: [...up, ...down], accept: [], named: has('pop') },
    { title: 'Each later b pops one more', text: 'Back to Z means every a was matched. That state accepts.', states: states.map((s) => s.id), arcs: [...up, ...down, ...along], accept: ['pop:Z'], named: ['pop:Z'] },
    { title: `A full stack stops the next a`, text: `At ${confs.filter((c) => c.q === 'push').pop()!.st} there is no arrow on a. Any limit gives the same result, only with more circles.`, result: `${states.length} states and no stack: a finite automaton, so the language is regular.`, named: [row[row.length - 1]] },
  ]
  return { machine, frames }
}

/* ── Grammar to machine ───────────────────────────────────────────────── */

export interface GrammarFrame extends PdaFrame {
  /** The strings of the derivation so far: the part already read, and the part on the stack. */
  forms: { read: string; rest: string }[]
  /** The rule just used, by index. */
  rule?: number
}

export function grammarFrames(rules: Rule[], w: string): GrammarFrame[] {
  const m = machineOfGrammar(rules)
  const cells = [...w]
  const s = m.bottom
  const forms = [{ read: '', rest: s }]
  const start: GrammarFrame = { title: `Put ${s} on the stack`, text: `${s} is a promise: the rest of the input can be made from ${s}.`, st: s, tape: { cells, read: 0 }, forms: [...forms] }
  const path = derive(rules, w)
  if (!path) return [start, { title: 'No derivation gives this string', text: 'Whatever rules the machine guesses, some letter on top does not match the input.', result: 'Rejected.', st: s, tape: { cells, read: 0 }, forms: [...forms], verdict: 'reject' }]
  const out = [start]
  let i = 0
  while (i < path.length) {
    const { k, c } = path[i]
    if (k < rules.length) {
      const [v, r] = rules[k]
      forms.push({ read: w.slice(0, c.i), rest: c.st })
      out.push({ title: `${v} is on top: use ${v} → ${r || 'ε'}`, text: r ? `Pop ${v}, push ${r} with ${r[0]} on top. No letter is read.` : `Pop ${v} and push nothing. No letter is read.`, lit: k, rule: k, st: c.st, tape: { cells, read: c.i }, forms: [...forms] })
      i++
      continue
    }
    // Letters matched one after another are one step to read.
    let j = i
    while (j + 1 < path.length && path[j + 1].k >= rules.length) j++
    const end = path[j].c
    const got = w.slice(c.i - 1, end.i)
    out.push({ title: `Match ${got}`, text: `${got.length > 1 ? 'These letters are' : 'The letter is'} on top of the stack and next in the input, so pop and read.${end.st ? (isVar(end.st[0]) ? ` Now ${end.st[0]} is on top.` : '') : ''}`, lit: path[j].k, st: end.st, tape: { cells, read: end.i }, forms: [...forms.slice(0, -1), { read: w.slice(0, end.i), rest: end.st }] })
    forms[forms.length - 1] = { read: w.slice(0, end.i), rest: end.st }
    i = j + 1
  }
  out.push({ title: 'The input is read and the stack is empty', text: 'The rules used, in order, are a leftmost derivation of the string.', result: 'Accepted.', st: '', tape: { cells, read: w.length }, forms: [...forms], verdict: 'accept' })
  return out
}

/* ── Machine to grammar ───────────────────────────────────────────────── */

export interface BrickFrame extends Words {
  tape: { cells: string[]; read: number }
  /** How many bricks are named so far, and the one in hand. */
  upto: number
  now?: number
  rules: string[]
}
export interface BrickStory {
  frames: BrickFrame[]
  list: Brick[]
  /** Letters read and stack after each move. */
  at: Conf[]
}

export function brickStory(m: Pda, w: string): BrickStory | null {
  const got = bricks(m, w)
  if (!got) return null
  const { path, list } = got
  const name = (b: Brick) => `[${b.p} ${b.x} ${b.q}]`
  const cells = [...w]
  const at = [first(m), ...path.map((p) => p.c)]
  const rules: string[] = []
  const frames: BrickFrame[] = [{ title: 'A whole run, drawn as a wall', text: 'Time goes right. Each brick is one stack symbol: it starts when the symbol comes to the top, and ends when the symbol is gone. On it stand the symbols its first move put in its place.', tape: { cells, read: w.length }, upto: 0, rules: [] }]
  list.forEach((b, i) => {
    const body = [b.read, ...b.kids.map((k) => name(list[k]))].filter(Boolean).join(' ') || 'ε'
    const rule = `${name(b)} → ${body}`
    if (!rules.includes(rule)) rules.push(rule)
    frames.push({
      title: `Name this brick ${name(b)}`,
      text: `It begins in ${nameOf(m, b.p)} with ${b.x} on top and ends in ${nameOf(m, b.q)} with that ${b.x} gone. ${b.word ? `Meanwhile the machine reads ${b.word}.` : 'Meanwhile the machine reads nothing.'} ${b.kids.length ? `Its first move ${b.read ? `reads ${b.read} and ` : ''}leaves ${plural(b.kids.length, 'brick')} to finish.` : 'Its first move already removes it.'}`,
      tape: { cells, read: w.length },
      upto: i + 1,
      now: i,
      rules: [...rules],
    })
  })
  frames[frames.length - 1].result = `Each brick is a variable, and the wall is a parse tree of ${w || 'ε'}.`
  return { frames, list, at }
}

/** The Figure shell's side of a list of frames: the sentences, with no structures of its own to draw. */
export const asLesson = (title: string, frames: Words[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})

/** Where one language stands (`at`), the class being looked at (`now`), and how many classes are drawn (`upto`). */
export interface RingFrame extends Words {
  now: number
  upto: number
  at?: number
}

/** Without a pick, the classes one by one from the inside out. With a pick, one test per class until it fits. */
export function ringFrames(rings: Ring[], pick?: Placed): RingFrame[] {
  if (!pick) return rings.map((r, i) => ({ title: i ? `${r.name}: more than the class inside` : `${r.name}: the smallest class`, text: r.why, now: i, upto: i }))
  const home = pick.why.length - 1
  return pick.why.map((text, i) => ({
    title: `${rings[i].name}? ${i === home ? 'Yes' : 'No'}`,
    text,
    result: i === home ? 'Here it stands. Every larger class holds it too.' : undefined,
    now: i,
    upto: rings.length - 1,
    at: i,
  }))
}
