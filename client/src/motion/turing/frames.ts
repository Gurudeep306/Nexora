/*
  Nexora Motion, Turing machines and classes: from the rules to the steps a
  reader watches. Every story here is worked out from what the reader chose;
  the stages (*.tsx) only draw it.
*/
import { BLANK, output, runTm, symbolAt, type Conf, type End, type Tm } from './tm.ts'
import { CLASS_NAME, CLASSES, combine, complement, OP_SIGN, type Climb, type Cls, type Op } from './classes.ts'
import { classify, ruleText, TYPE_NAME, type GRule, type RuleCheck } from './grammar.ts'
import type { Machine } from '../automata/machine.ts'

export interface Said {
  title: string
  text?: string
  result?: string
}

/* ── One machine on one tape ──────────────────────────────────────────── */

export interface TapeFrame extends Said {
  conf: Conf
  /** The table entry that was used, as [state, symbol read]. */
  lit?: [string, string]
  /** The cell whose symbol changed in this step. */
  wrote?: number
  end?: End
  round?: number
}
export interface RunWords {
  /** The machine computes a string: the last step shows the tape, not a verdict. */
  computes?: boolean
  /** A round starts each time the machine comes back to its start state. */
  rounds?: boolean
  /** Why a run that never repeats a picture still never ends. */
  forever?: string
}

const DIR = { L: 'move left', R: 'move right', S: 'stay' }
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const stop = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`)
const meansOf = (m: Tm, q: string) => {
  const s = m.states.find((x) => x.id === q)?.means
  return s ? stop(cap(s)) : undefined
}
/** Moves shown of a run that goes on for ever. */
export const SHOWN = 60

function ending(m: Tm, last: Conf, end: End, same: number | undefined, words: RunWords): TapeFrame | null {
  const base = { conf: last, end }
  if (end === 'loop') return { ...base, title: `The same picture as at step ${same! + 1}`, text: 'Same state, same cell, same tape. So the same moves follow again, for ever.', result: 'It never halts.' }
  if (end === 'open') return { ...base, title: 'Still running', text: words.forever ?? 'It has not halted yet. Waiting longer would not prove anything.', result: words.forever ? 'It never halts.' : undefined }
  if (end === 'reject' && !m.reject?.includes(last.state)) return { ...base, title: `No move for ${symbolAt(last, last.head)} in “${last.state}”`, text: 'A missing entry in the table means: halt and say no.', result: 'Rejected.' }
  return null
}

/** Every move of the machine. */
export function moveFrames(m: Tm, input: string, words: RunWords = {}): TapeFrame[] {
  const { confs, end, same } = runTm(m, input, SHOWN)
  const out: TapeFrame[] = confs.map((conf, i) => {
    const by = conf.by
    if (!by) return { conf, title: `Start in “${conf.state}”, on the first symbol`, text: input ? meansOf(m, conf.state) : 'The input is empty, so every cell is blank.' }
    const changed = by.write !== by.read
    const halted = i === confs.length - 1 && (end === 'accept' || (end === 'reject' && m.reject?.includes(conf.state)))
    return {
      conf,
      title: `“${by.state}” reads ${by.read}: ${changed ? `write ${by.write}, ` : ''}${DIR[by.move]}`,
      text: by.why ? stop(by.why) : meansOf(m, conf.state) ?? (halted ? 'The machine knows enough and halts.' : undefined),
      lit: [by.state, by.read],
      wrote: changed ? by.at : undefined,
      ...(halted ? { end, result: words.computes ? `The tape holds ${output(conf) || 'nothing'}.` : end === 'accept' ? 'Accepted.' : 'Rejected.' } : {}),
    }
  })
  const last = ending(m, confs[confs.length - 1], end, same, words)
  return last ? [...out, last] : out
}

/** Only the steps that change the tape: the plan of the machine, without the walking. */
export function changeFrames(m: Tm, input: string, words: RunWords = {}): TapeFrame[] {
  const all = moveFrames(m, input, words)
  let round = 1
  return all.flatMap((f, i) => {
    if (i && words.rounds && f.conf.state === m.start && all[i - 1].conf.state !== m.start) round++
    const by = f.conf.by
    if (!i) return [{ ...f, lit: undefined, round: words.rounds ? 1 : undefined }]
    const at = words.rounds ? { round: by?.state === m.start ? round : f.conf.state === m.start ? round - 1 : round } : {}
    if (f.end) return [{ ...f, ...at, title: f.lit ? (f.end === 'accept' ? (words.computes ? 'Halt' : 'Halt and say yes') : 'Halt and say no') : f.title }]
    if (f.wrote === undefined) return []
    return [{ ...f, ...at, title: `${by!.read === BLANK ? 'A blank' : by!.read} becomes ${by!.write === BLANK ? 'blank' : by!.write}` }]
  })
}

/* ── Several machines on the same input ───────────────────────────────── */

export interface TrioFrame extends Said {
  each: { conf: Conf; end?: End }[]
}
export function trioFrames(ms: { name: string; machine: Tm; forever?: string }[], input: string): TrioFrame[] {
  const runs = ms.map((m) => runTm(m.machine, input, 60))
  const halts = (r: (typeof runs)[number]) => r.end === 'accept' || r.end === 'reject'
  const finite = Math.max(0, ...runs.filter(halts).map((r) => r.confs.length - 1))
  const loops = Math.max(0, ...runs.filter((r) => r.end === 'loop').map((r) => r.confs.length - 1))
  const steps = Math.max(finite, loops, runs.some((r) => r.end === 'open') ? finite + 3 : 0)
  const names = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
  return Array.from({ length: steps + 1 }, (_, i): TrioFrame => {
    const each = runs.map((r) => {
      const at = Math.min(i, r.confs.length - 1)
      const done = halts(r) && i >= r.confs.length - 1
      return { conf: r.confs[at], end: done ? r.end : i === steps && !halts(r) ? r.end : undefined }
    })
    const yes = ms.filter((_, k) => each[k].end === 'accept').map((m) => m.name)
    const no = ms.filter((_, k) => each[k].end === 'reject').map((m) => m.name)
    const rest = ms.filter((_, k) => !yes.includes(ms[k].name) && !no.includes(ms[k].name))
    const parts = [yes.length ? `${names(yes)} said yes.` : '', no.length ? `${names(no)} said no.` : '', rest.length && i ? `${names(rest.map((m) => m.name))} ${rest.length === 1 ? 'is' : 'are'} still running.` : ''].filter(Boolean)
    if (i === steps && rest.length) return { each, title: `After ${i} move${i === 1 ? '' : 's'}`, text: rest.map((m) => m.forever).filter(Boolean).join(' '), result: `${names(rest.map((m) => m.name))} will never answer.` }
    if (i === steps) return { each, title: `After ${i} move${i === 1 ? '' : 's'}`, text: parts.join(' '), result: 'Every machine has answered.' }
    return { each, title: i ? `After ${i} move${i === 1 ? '' : 's'}` : `${ms.length === 2 ? 'Two' : 'Three'} machines get the same input`, text: i ? parts.join(' ') : 'They run side by side, one move at a time.' }
  })
}

/* ── Two tapes kept on one ────────────────────────────────────────────── */

export interface TracksFrame extends Said {
  /** The two tapes: contents and head. */
  tapes: { cells: string[]; head: number }[]
  /** Where the single head of the one-tape machine stands (null while it is not used). */
  sweep: number | null
  /** Symbols the machine is carrying in its state. */
  memory: (string | null)[]
  /** Cells changed in this step, as "track:cell". */
  hot: string[]
}
/** Move number `k` (from 1) of a two-tape machine that copies its input to tape 2, done by one head on two tracks. */
export function tracksFrames(w: string, k: number): TracksFrame[] {
  const n = w.length
  const width = n + 1
  const row = (s: string) => Array.from({ length: width }, (_, i) => s[i] ?? BLANK)
  const before = [{ cells: row(w), head: k - 1 }, { cells: row(w.slice(0, k - 1)), head: k - 1 }]
  const after = [{ cells: row(w), head: k }, { cells: row(w.slice(0, k)), head: k }]
  const mid = [before[0], { cells: row(w.slice(0, k)), head: k - 1 }]
  const c = w[k - 1]
  const none = [null, null]
  return [
    { tapes: before, sweep: null, memory: none, hot: [], title: `Two tapes, move ${k} of the copy`, text: `Head 1 reads ${c}, head 2 reads a blank. The move: write ${c} on tape 2, then both heads go right.` },
    { tapes: before, sweep: 0, memory: none, hot: [], title: 'One tape with two tracks', text: 'Each cell now holds a pair: a symbol of tape 1 over a symbol of tape 2. A dot marks where each head would be.' },
    { tapes: before, sweep: k - 1, memory: [c, BLANK], hot: [`0:${k - 1}`, `1:${k - 1}`], title: 'Sweep right: collect the dotted symbols', text: `The one real head walks over the tape and remembers what is under each dot: ${c} and blank. That is finitely much, so it fits in the state.` },
    { tapes: mid, sweep: k - 1, memory: [c, BLANK], hot: [`1:${k - 1}`], title: 'Sweep back: write', text: `Now the move is known. On track 2, write ${c}.` },
    { tapes: after, sweep: 0, memory: none, hot: [`0:${k}`, `1:${k}`], title: 'Move both dots one cell right', text: 'Both pictures agree again, so the next move can start.', result: `One move of two tapes cost one sweep there and back over at most ${width} cells.` },
  ]
}

/* ── A nondeterministic machine as a tree ─────────────────────────────── */

export interface TreeNode {
  id: string
  parent?: string
  level: number
  col: 0 | 1 | 2
  state: string
  head: number
  kind: 'open' | 'dead' | 'yes'
}
export interface TreeFrame extends Said {
  nodes: string[]
  hot: string[]
  verdict?: 'accept' | 'reject' | 'open'
}
export const TREE_LEVELS = 6
/** The machine guesses where “aa” starts. Its first choice is always to walk on, blanks included. */
export function guessTree(w: string): TreeNode[] {
  const out: TreeNode[] = [{ id: 'g0', level: 0, col: 0, state: 'guess', head: 0, kind: 'open' }]
  for (let k = 0; k < TREE_LEVELS; k++) {
    out.push({ id: `g${k + 1}`, parent: `g${k}`, level: k + 1, col: 0, state: 'guess', head: k + 1, kind: 'open' })
    if (w[k] !== 'a') continue
    const ok = w[k + 1] === 'a'
    out.push({ id: `c${k}`, parent: `g${k}`, level: k + 1, col: 1, state: 'check', head: k + 1, kind: ok ? 'open' : 'dead' })
    if (ok) out.push({ id: `y${k}`, parent: `c${k}`, level: k + 2, col: 2, state: 'yes', head: k + 1, kind: 'yes' })
  }
  return out.filter((n) => n.level <= TREE_LEVELS)
}
export function treeFrames(w: string, how: 'levels' | 'deep' | 'swap'): TreeFrame[] {
  const swap = how === 'swap'
  const tree = guessTree(w)
  const [good, bad] = swap ? (['dead', 'yes'] as const) : (['yes', 'dead'] as const)
  const out: TreeFrame[] = [{ nodes: ['g0'], hot: ['g0'], title: 'Start with one configuration', text: 'In “guess” on an a there are two choices: walk on, or go and check that the next symbol is an a too.' }]
  if (how === 'deep') {
    const last = Math.min(TREE_LEVELS, w.length + 2)
    for (let k = 1; k <= last; k++) out.push({ nodes: Array.from({ length: k + 1 }, (_, i) => `g${i}`), hot: [`g${k}`], title: `Always take the first choice: move ${k}`, text: k > w.length ? 'Now it walks over blanks. This branch has no end.' : 'Walk on. The other choice is left for later.' })
    const f = out[out.length - 1]
    out.push({ ...f, title: 'Later never comes', text: 'The first branch goes on for ever, so the other branches are never opened, even when one of them says yes.', result: 'Searching one branch to its end is wrong.', verdict: 'open' })
    return out
  }
  const seen = ['g0']
  for (let k = 1; k <= TREE_LEVELS; k++) {
    const now = tree.filter((n) => n.level === k)
    seen.push(...now.map((n) => n.id))
    const yes = now.some((n) => n.kind === good)
    const dead = now.some((n) => n.kind === bad)
    const past = k > w.length
    const count = now.length === 1 ? 'One configuration' : `${now.length} configurations`
    if (yes) {
      out.push({ nodes: [...seen], hot: now.filter((n) => n.kind === good).map((n) => n.id), title: `Level ${k}: one branch says yes`, text: swap ? 'Its check met the wrong symbol. That was a no, and now it is a yes. One yes is enough.' : 'A yes at depth d is found after finitely many configurations, however long the other branches are.', result: swap ? (w.includes('aa') ? 'Accepted, and the old machine accepts it too.' : 'Accepted.') : 'Accepted.', verdict: 'accept' })
      return out
    }
    if (past && now.length === 1) {
      out.push({ nodes: [...seen], hot: now.map((n) => n.id), title: `Level ${k}: only the walk is left`, text: 'No branch said yes, and the walk goes on over blanks. The search runs for ever too. That is allowed: the string is not in the language.', result: 'Never accepted.', verdict: 'open' })
      return out
    }
    out.push({ nodes: [...seen], hot: now.map((n) => n.id), title: `Level ${k}: ${count.toLowerCase()}`, text: dead ? (swap ? 'A check found aa. Its yes is now a no, so that branch is dead. The others go on.' : 'A check met the wrong symbol, so that branch is dead. The others go on.') : 'Every branch makes one move before any branch makes its next.' })
  }
  return out
}

/* ── A constant work tape folded into states ──────────────────────────── */

export interface SnapFrame extends Said {
  bits: string
  read: number
  active: string[]
  lit?: string[]
  verdict?: 'accept' | 'reject'
}
/** A machine with k work cells that counts a's in binary, and the automaton whose states are the work tape's contents. */
export function snapMachine(k: number): Machine {
  const n = 2 ** k
  const name = (i: number) => i.toString(2).padStart(k, '0')
  const at = (i: number): [number, number] => (n === 2 ? [i * 1.4, 0] : n === 4 ? ([[0, 0], [1.35, 0], [1.35, 1.35], [0, 1.35]] as [number, number][])[i] : i < 4 ? [i * 1.2, 0] : [(7 - i) * 1.2, 1.3])
  return {
    alphabet: ['a', 'b'],
    states: Array.from({ length: n }, (_, i) => ({ id: name(i), at: at(i) })),
    start: name(0),
    accept: [name(0)],
    delta: Object.fromEntries(Array.from({ length: n }, (_, i) => [name(i), { a: name((i + 1) % n), b: name(i) }])),
  }
}
export function snapFrames(k: number, w: string): SnapFrame[] {
  const m = snapMachine(k)
  const n = 2 ** k
  let q = m.start
  const out: SnapFrame[] = [{ bits: q, read: 0, active: [q], title: `${k} work ${k === 1 ? 'cell' : 'cells'}, so ${n} pictures`, text: `Each cell holds 0 or 1. The work tape can only ever look ${n} ways, however long the input is. Draw one state for each.` }]
  ;[...w].forEach((c, i) => {
    const to = m.delta[q][c] as string
    out.push({
      bits: to,
      read: i + 1,
      active: [to],
      lit: [`${q}|${c}|${to}`],
      title: c === 'a' ? `Read a: the counter goes from ${q} to ${to}` : 'Read b: the counter stays',
      text: c === 'a' ? (to === m.start ? 'The counter is full and starts again. There is no more room to remember.' : 'The work tape changes, and the automaton takes the arrow with the same change.') : 'Nothing is written, so the automaton stays where it is.',
    })
    q = to
  })
  const ok = q === m.start
  out.push({ bits: q, read: w.length, active: [q], verdict: ok ? 'accept' : 'reject', title: 'The same answer', text: `The machine with work cells and the automaton with ${n} states agreed at every step.`, result: `So the language is regular: the number of a’s is divisible by ${n}.` })
  return out
}

/* ── Machines wired as boxes with lamps ───────────────────────────────── */

export type BoxOp = 'union' | 'intersection' | 'complement' | 'decide'
export type BoxCls = 'REC' | 'RE'
export interface Box {
  name: string
  hasNo: boolean
  /** Moves made so far. */
  moves: number
  lamp?: 'yes' | 'no'
  running?: boolean
}
export interface BoxFrame extends Said {
  boxes: Box[]
  outer: { name: string; rule: string; hasNo: boolean; lamp?: 'yes' | 'no' }
}
const OUTER: Record<BoxOp, [string, string]> = {
  union: ['A ∪ B', 'yes when either says yes'],
  intersection: ['A ∩ B', 'yes when both say yes'],
  complement: ['Complement of A', 'yes when A says no'],
  decide: ['Decider for L', 'yes when the first says yes, no when the second does'],
}
export function boxFrames(op: BoxOp, cls: BoxCls, inA: boolean, inB: boolean): BoxFrame[] {
  const rec = cls === 'REC'
  const [name, rule] = OUTER[op]
  const second = op === 'decide' ? !inA : inB
  // When each machine answers, in moves; null when it never does.
  const at = (yes: boolean, y: number, n: number) => (yes ? y : rec ? n : null)
  const parts = [{ name: op === 'decide' ? 'Machine for L' : 'Machine for A', yes: inA, t: at(inA, 3, 4) }, ...(op === 'complement' ? [] : [{ name: op === 'decide' ? 'Machine for L̄' : 'Machine for B', yes: second, t: at(second, 5, 2) }])]
  const broken = op === 'complement' && !rec
  const hasNo = op === 'decide' || rec
  const frame = (t: number, over: Partial<BoxFrame['outer']>, said: Said): BoxFrame => ({
    ...said,
    boxes: parts.map((p) => ({ name: p.name, hasNo: rec, moves: p.t === null ? t : Math.min(t, p.t), lamp: p.t !== null && t >= p.t ? (p.yes ? 'yes' : 'no') : undefined, running: t > 0 && (p.t === null || t < p.t) })),
    outer: { name, rule, hasNo: hasNo || broken, ...over },
  })
  const label = (p: (typeof parts)[number]) => p.name.replace('Machine for ', 'the machine for ')
  const out: BoxFrame[] = [
    frame(0, {}, {
      title: parts.length > 1 ? 'The string goes into both machines' : 'The string goes into the machine',
      text: rec ? 'Both lamps are there: a machine for a recursive language always answers.' : 'The machine can light yes and nothing else. For a string outside the language it may stay silent for ever.',
    }),
  ]
  if (parts.length > 1) out.push(frame(1, {}, { title: 'One move each, in turns', text: rec ? 'Taking turns works, and so would running one after the other, since both always halt.' : 'Never wait for one machine to finish first: it may never finish.' }))
  const lampAt = (): { t: number; lamp: 'yes' | 'no' } | null => {
    const [a, b] = parts
    if (op === 'complement') return a.t === null ? null : { t: a.t, lamp: a.yes ? 'no' : 'yes' }
    if (op === 'decide') return a.yes ? { t: a.t!, lamp: 'yes' } : { t: b.t!, lamp: 'no' }
    if (op === 'union') {
      const ys = [a, b].filter((p) => p.yes).map((p) => p.t!)
      return ys.length ? { t: Math.min(...ys), lamp: 'yes' } : rec ? { t: Math.max(a.t!, b.t!), lamp: 'no' } : null
    }
    const ns = [a, b].filter((p) => !p.yes).map((p) => p.t)
    return !ns.length ? { t: Math.max(a.t!, b.t!), lamp: 'yes' } : rec ? { t: Math.min(...(ns as number[])), lamp: 'no' } : null
  }
  const end = lampAt()
  const events = parts.filter((p) => p.t !== null).sort((x, y) => x.t! - y.t!)
  for (const p of events) {
    if (end && p.t! > end.t) break
    out.push(frame(p.t!, {}, { title: `Move ${p.t}: ${label(p)} says ${p.yes ? 'yes' : 'no'}`, text: end && p.t === end.t ? 'That is enough to decide the big box.' : 'Not enough yet. The other one keeps running.' }))
  }
  if (broken) {
    const said = inA ? { title: 'A yes becomes a no', text: 'This half can be wired. The other half cannot: for a string outside A there is nothing to connect to the big yes.' } : { title: 'Nothing ever lights up', text: 'The string is outside A, so the big box should say yes. But silence is not a signal: you never know if the machine is slow or lost.' }
    out.push(frame(end?.t ?? 6, { lamp: end?.lamp }, { ...said, result: 'RE is not closed under complement.' }))
    return out
  }
  const ops = { union: 'union', intersection: 'intersection', complement: 'complement' }
  const claim = op === 'decide' ? 'L and L̄ both RE makes L recursive.' : `${rec ? 'Recursive' : 'RE'} languages are closed under ${ops[op]}.`
  if (end && !(end.lamp === 'no' && !hasNo)) out.push(frame(end.t, { lamp: end.lamp }, { title: `The big box says ${end.lamp}`, text: op === 'decide' ? 'The string is in L or in L̄, so one of the two must answer. The wait always ends.' : `${cap(name)}: ${rule}.`, result: claim }))
  else out.push(frame(8, {}, { title: 'The big box stays silent', text: `The string is not in ${name}, and an RE machine is allowed to stay silent there.`, result: claim }))
  return out
}

/** L is Σ* or ∅, and nobody knows which: two ready deciders, one of them right. */
export interface SwitchFrame extends Said {
  right: ('left' | 'right')[]
  fact: 'true' | 'false' | 'unknown'
}
export function switchFrames(fact: 'true' | 'false' | 'unknown'): SwitchFrame[] {
  const T: SwitchFrame = { fact: 'true', right: ['left'], title: 'If P = NP', text: 'Then L is every string, and “Always yes” decides it.' }
  const F: SwitchFrame = { fact: 'false', right: ['right'], title: 'If P ≠ NP', text: 'Then L is empty, and “Always no” decides it.' }
  const start: SwitchFrame = { fact: 'unknown', right: [], title: 'Two machines stand ready', text: 'Each one halts on every input. That much is certain before we know anything about P and NP.' }
  if (fact === 'true') return [start, { ...T, result: 'L is recursive.' }]
  if (fact === 'false') return [start, { ...F, result: 'L is recursive.' }]
  return [start, T, F, { fact: 'unknown', right: ['left', 'right'], title: 'One of them is right today', text: '“Recursive” asks only that a decider exists. It does not ask that we can point at it.', result: 'L is recursive, whatever the answer is.' }]
}

/* ── Lists of tries ───────────────────────────────────────────────────── */

export interface TryRow {
  text: string
  note?: string
  mark?: 'yes' | 'no'
}
export interface ListFrame extends Said {
  cols: { name: string; rows: TryRow[]; now?: number; verdict?: 'yes' | 'no' | 'wait' }[]
}

export const isPalindrome = (w: string) => w === [...w].reverse().join('')
/** The first `n` palindromes over a and b, in length order. */
export function palindromes(n: number): string[] {
  const out: string[] = []
  let layer = ['']
  while (out.length < n) {
    out.push(...layer.filter(isPalindrome))
    layer = layer.flatMap((w) => [`${w}a`, `${w}b`])
  }
  return out.slice(0, n)
}
/** Every palindrome turns up sooner or later, but in no useful order. */
const JUMBLE = [5, 1, 9, 0, 7, 6, 10, 2, 8, 3, 4, 11]
export function printerFrames(w: string): ListFrame[] {
  const inOrder = palindromes(12)
  const any = JUMBLE.map((i) => inOrder[i])
  const later = (s: string) => s.length > w.length || (s.length === w.length && s > w)
  const show = (s: string) => s || 'ε'
  const out: ListFrame[] = [{ title: `Is ${show(w)} in the language?`, text: 'Two printers list the same language, the palindromes over a and b. One prints in length order, the other in any order.', cols: [{ name: 'In length order', rows: [] }, { name: 'In any order', rows: [] }] }]
  let decided = -1
  let found = -1
  for (let i = 0; i < 12; i++) {
    if (decided < 0 && (inOrder[i] === w || later(inOrder[i]))) decided = i
    if (found < 0 && any[i] === w) found = i
    const rows = (list: string[], end: number): TryRow[] => list.slice(0, end >= 0 ? end + 1 : i + 1).map((s) => ({ text: show(s), mark: s === w ? 'yes' : undefined }))
    const no = decided >= 0 && inOrder[decided] !== w
    const cols: ListFrame['cols'] = [
      { name: 'In length order', rows: rows(inOrder, decided), now: decided >= 0 ? undefined : i, verdict: decided < 0 ? undefined : no ? 'no' : 'yes' },
      { name: 'In any order', rows: rows(any, found), now: found >= 0 ? undefined : i, verdict: found >= 0 ? 'yes' : no && i > decided ? 'wait' : undefined },
    ]
    const stopHere = decided >= 0 && (no ? i >= decided + 2 : found >= 0)
    if (stopHere) {
      out.push({ cols, title: no ? 'One can say no, the other cannot' : 'Both say yes', text: no ? `The ordered printer has passed the place of ${show(w)}, so it will never come. The other one might print it next, or never.` : 'A string of the language is printed after a finite wait by either printer.', result: no ? 'Listing in order gives a decider. Listing in any order gives only RE.' : 'Try a string that is not a palindrome.' })
      return out
    }
    out.push({ cols, title: `Print number ${i + 1}`, text: decided === i ? (no ? `${show(inOrder[i])} comes after ${show(w)} in the order. So ${show(w)} was skipped: the answer is no.` : `There it is: yes.`) : found === i ? 'The second printer has it: yes.' : 'Not there yet. Keep both printers running.' })
  }
  return out
}

const flip = (x: string) => [...x].map((c) => (c === '0' ? '1' : '0')).join('')
function* binary(): Generator<string> {
  let layer = ['']
  for (;;) {
    yield* layer
    layer = layer.flatMap((w) => [`${w}0`, `${w}1`])
  }
}
/** f swaps 0 and 1. Left: f gives a test for x#y. Right: the test gives f back. */
export function graphFrames(way: 'test' | 'compute', x: string, y: string): ListFrame[] {
  const s = (w: string) => w || 'ε'
  if (way === 'test') {
    const name = `Is ${s(x)}#${s(y)} in the graph of f?`
    const rows: TryRow[] = [{ text: `f(${s(x)}) = ${s(flip(x))}`, note: 'compute it' }, { text: `${s(flip(x))} ${flip(x) === y ? '=' : '≠'} ${s(y)}`, note: 'compare', mark: flip(x) === y ? 'yes' : 'no' }]
    return [
      { cols: [{ name, rows: [] }], title: 'Given: a machine that computes f', text: 'Here f swaps 0 and 1. We want to test whether a pair x#y belongs to the graph of f.' },
      { cols: [{ name, rows: rows.slice(0, 1), now: 0 }], title: `Compute f(${s(x)})`, text: 'f is total and computable, so this halts.' },
      { cols: [{ name, rows, now: 1, verdict: flip(x) === y ? 'yes' : 'no' }], title: 'Compare with y', text: 'One comparison, and the answer is there.', result: 'So the graph is recursive.' },
    ]
  }
  const name = `Find f(${s(x)})`
  const out: ListFrame[] = [{ cols: [{ name, rows: [] }], title: 'Given: a decider for the graph', text: `It answers any question “is x#y in the graph?”. Use it to compute f(${s(x)}).` }]
  const rows: TryRow[] = []
  for (const g of binary()) {
    const hit = g === flip(x)
    rows.push({ text: `${s(x)}#${s(g)}`, note: hit ? 'yes' : 'no', mark: hit ? 'yes' : 'no' })
    out.push({ cols: [{ name, rows: [...rows], now: rows.length - 1, verdict: hit ? 'yes' : undefined }], title: `Try y = ${s(g)}`, text: hit ? `The decider says yes, so f(${s(x)}) = ${s(g)}.` : 'The decider says no. Take the next y in length order.', result: hit ? 'f is total, so some y works and the search always ends.' : undefined })
    if (hit) return out
  }
  return out
}

export const NUMBERS = [3, 5, 6]
export function subsetFrames(goal: number): ListFrame[] {
  const name = `Is there a subset of {${NUMBERS.join(', ')}} with sum ${goal}?`
  const out: ListFrame[] = [{ cols: [{ name, rows: [] }], title: 'A certificate is a subset', text: `Each number is in or out, so there are 2³ = 8 certificates. Checking one is quick: add it up.` }]
  const rows: TryRow[] = []
  for (let k = 0; k < 2 ** NUMBERS.length; k++) {
    const pick = NUMBERS.filter((_, i) => k & (1 << i))
    const sum = pick.reduce((a, b) => a + b, 0)
    rows.push({ text: pick.length ? `{${pick.join(',')}}` : '∅', note: `sum ${sum}`, mark: sum === goal ? 'yes' : 'no' })
    if (sum === goal) {
      out.push({ cols: [{ name, rows: [...rows], now: k, verdict: 'yes' }], title: `Certificate ${k + 1}: the sum is ${sum}`, text: 'Found. The answer is yes.', result: 'It halted.' })
      return out
    }
    out.push({ cols: [{ name, rows: [...rows], now: k }], title: `Certificate ${k + 1}: the sum is ${sum}`, text: 'Not this one. Try the next.' })
  }
  out.push({ cols: [{ name, rows: [...rows], verdict: 'no' }], title: 'All 8 are used up', text: 'The list of certificates is finite, so running out of them is an answer: no.', result: 'It halts on every input. Slow, but a decider.' })
  return out
}

/* ── Language classes as rings ────────────────────────────────────────── */

export type Ring = Cls | 'ALL'
export interface Chip {
  id: string
  label: string
  ring: Ring
  tone?: 'now' | 'result'
}
export interface RingFrame extends Said {
  chips: Chip[]
  lit?: Ring
  /** Rings already tried, where the operation can lead out. */
  barred?: Ring[]
}
export interface ClimbAsk {
  op: Op | 'complement'
  a: Cls
  b: Cls
  /** Take the complement of A, of B, first. */
  notA?: boolean
  notB?: boolean
}
const BAR = '\u0304'
const list = (xs: string[]) => xs.join(', ')
const failed = (c: Climb) => c.tried.filter((t) => !t.ok)

export function climbFrames(ask: ClimbAsk): RingFrame[] {
  const { op } = ask
  const one = op === 'complement'
  const chipA: Chip = { id: 'a', label: 'A', ring: ask.a }
  const chipB: Chip = { id: 'b', label: 'B', ring: ask.b }
  const now = () => (one ? [{ ...chipA }] : [{ ...chipA }, { ...chipB }])
  const nm = CLASS_NAME
  const out: RingFrame[] = [{ chips: now(), title: one ? `A is ${nm[ask.a].toLowerCase()}` : `A is ${nm[ask.a].toLowerCase()}, B is ${nm[ask.b].toLowerCase()}`, text: 'That is all we know about them. We want the smallest class that is certain to hold the result.' }]
  const lost = (chips: Chip[], what: string): RingFrame => ({ chips, title: 'Not even RE is certain', text: `${what} may leave every ring.`, result: 'Nothing can be promised.' })

  const turn = (chip: Chip, was: Cls): boolean => {
    const c = complement(was)
    const bad = failed(c)
    chip.label += BAR
    chip.ring = c.to ?? 'ALL'
    const why = bad.length ? `${nm[bad[0].cls]} is not closed under complement: ${bad[0].why}.` : `${nm[was]} is closed under complement: ${c.tried[0].why}.`
    out.push({ chips: now().map((x) => ({ ...x, tone: x.id === chip.id ? 'now' : undefined })), lit: c.to ?? 'ALL', barred: bad.map((t) => t.cls), title: `Take the complement of ${chip.id.toUpperCase()}`, text: stop(why), result: c.to ? (one ? `Certain: ${nm[c.to].toLowerCase()}.` : undefined) : undefined })
    return c.to !== null
  }
  if (one) {
    if (!turn(chipA, ask.a)) out.push(lost(now(), 'The complement'))
    return out
  }
  if (ask.notA && !turn(chipA, ask.a)) return [...out, lost(now(), 'Ā')]
  if (ask.notB && !turn(chipB, ask.b)) return [...out, lost(now(), 'B̄')]
  const [ra, rb] = [chipA.ring as Cls, chipB.ring as Cls]
  const top = CLASSES[Math.max(CLASSES.indexOf(ra), CLASSES.indexOf(rb))]
  if (ra !== rb) out.push({ chips: now().map((c) => ({ ...c, ring: top, tone: c.ring === top ? undefined : 'now' })), lit: top, title: `Both are ${nm[top].toLowerCase()}`, text: 'A smaller class sits inside the bigger one. So move the smaller language up and work in one class.' })
  const c = combine(op as Op, ra, rb)
  const label = `${chipA.label} ${OP_SIGN[op as Op]} ${chipB.label}`
  const both = now().map((x) => ({ ...x, ring: top }))
  const word = { union: 'union', intersection: 'intersection', difference: 'difference', concatenation: 'concatenation' }[op as Op]
  const bad = failed(c)
  bad.slice(0, 2).forEach((t, i) => out.push({ chips: both, lit: t.cls, barred: bad.slice(0, i + 1).map((x) => x.cls), title: `Is ${nm[t.cls].toLowerCase()} closed under ${word}? No`, text: `${stop(cap(t.why))}${i === 0 && t.cls !== 'RE' ? ' So climb one ring.' : ''}` }))
  const res: Chip = { id: 'r', label, ring: c.to ?? 'ALL', tone: 'result' }
  if (!c.to) return [...out, lost([...both, res], label)]
  const win = c.tried[c.tried.length - 1]
  const special = (ra === 'REG' || rb === 'REG') && (op === 'intersection' || (op === 'union' && top === 'DCFL') || (op === 'difference' && rb === 'REG'))
  out.push({ chips: [...both, res], lit: c.to, barred: bad.map((x) => x.cls), title: special ? 'One side is regular, so the class is kept' : `${nm[c.to]}: yes, closed`, text: stop(cap(win.why)), result: `Certain: ${label} is ${nm[c.to].toLowerCase()}.` })
  return out
}

export interface Drop {
  title: string
  text: string
  items: { label: string; ring: Ring }[]
}
export function dropFrames(drops: Drop[]): RingFrame[] {
  const chips: Chip[] = []
  return drops.map((d, i) => {
    const fresh = d.items.map((it, k): Chip => ({ id: `${i}-${k}`, label: it.label, ring: it.ring }))
    chips.push(...fresh)
    return { title: d.title, text: d.text, lit: fresh.length ? fresh[0].ring : undefined, chips: chips.map((c) => ({ ...c, tone: fresh.includes(c) ? 'now' : undefined })) }
  })
}

/* ── A grammar at the gates ───────────────────────────────────────────── */

export interface GateFrame extends Said {
  rules: RuleCheck[]
  shown: number
  done?: boolean
}
export function gateFrames(rules: GRule[]): GateFrame[] {
  const { checks, type, why } = classify(rules)
  const out: GateFrame[] = checks.map((c, i) => {
    const bad = c.gates.filter((g) => !g.ok && g.type > c.type)
    const good = c.gates.find((g) => g.type === c.type)!
    return { rules: checks, shown: i + 1, title: `${ruleText(c.rule)} passes gate ${c.type}`, text: bad.length ? `Stopped at ${list(bad.map((g) => `${g.type}`))}: ${bad[bad.length - 1].why}. Passes ${c.type}: ${good.why}.` : `${cap(good.why)}.` }
  })
  const low = checks.filter((c) => c.type === Math.min(...checks.map((x) => x.type)))
  out.push({ rules: checks, shown: checks.length, done: true, title: `The grammar is type ${type}`, text: why || (checks.length === low.length ? 'Every rule passes the same gate.' : `One rule decides: ${ruleText(low[0].rule)}. A grammar is only as good as its weakest rule.`), result: `${TYPE_NAME[type]}.` })
  return out
}

/* ── A tape cut in two stacks ─────────────────────────────────────────── */

export interface StacksFrame extends Said {
  conf: Conf
  /** Bottom first. The right stack has the cell under the head on top. */
  left: string[]
  right: string[]
  /** The stack that got a symbol in this step. */
  pushed?: 'left' | 'right'
  end?: End
}
/** The tape of one configuration, cut just left of the head. Blanks at the bottom are left out. */
export function cutTape(c: Conf): { left: string[]; right: string[] } {
  const at = Object.keys(c.tape).map(Number)
  const [a, b] = [Math.min(c.head, ...at), Math.max(c.head - 1, ...at)]
  const cells = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => symbolAt(c, from + i))
  return { left: cells(a, c.head - 1), right: cells(c.head, b).reverse() }
}
export function stacksFrames(m: Tm, input: string): StacksFrame[] {
  const { confs, end } = runTm(m, input, SHOWN)
  const out = confs.map((conf, i): StacksFrame => {
    const by = conf.by
    const cut = cutTape(conf)
    if (!by) return { conf, ...cut, title: 'Cut the tape just left of the head', text: 'The left part is one stack, the right part is the other. The cell under the head is on top of the right stack.' }
    const read = by.read === BLANK ? 'The right stack is empty, so read a blank' : `Pop ${by.read} from the right stack`
    const [title, text] =
      by.move === 'R'
        ? ['The head moves right', `${read}. Push ${by.write} on the left stack.`]
        : by.move === 'L'
          ? ['The head moves left', `${read}. Push ${by.write} back. Then carry the top of the left stack over to the right one.`]
          : ['The head stays', `${read}. Push ${by.write} back.`]
    return { conf, ...cut, pushed: by.move === 'R' ? 'left' : 'right', title, text, ...(i === confs.length - 1 && end !== 'open' && end !== 'loop' ? { end, result: 'Halt. Every move was a few pushes and pops, so two stacks do all a tape can.' } : {}) }
  })
  return out
}

/* ── A derivation with rules of any shape ─────────────────────────────── */

export interface DeriveFrame extends Said {
  form: string
  /** The part that is replaced next, as [from, length], and the rule that does it. */
  next?: [number, number]
  /** The part that was just written. */
  fresh?: [number, number]
  rule?: number
  steps: number
  verdict?: 'yes' | 'no'
}
/** Forms a search may meet before it gives up. The figure's grammars stay far below. */
const SEARCH_MAX = 60_000
/** The shortest derivation of `goal`, or how many forms were tried. The rules must never shrink a form. */
export function derive(rules: GRule[], goal: string): { path: { form: string; rule: number; at: number }[] | null; tried: number } {
  const start = rules[0].left
  const from = new Map<string, { prev: string; rule: number; at: number } | null>([[start, null]])
  const todo = [start]
  for (let k = 0; k < todo.length && k < SEARCH_MAX && !from.has(goal); k++)
    rules.forEach((r, rule) => {
      for (let at = todo[k].indexOf(r.left); at >= 0; at = todo[k].indexOf(r.left, at + 1)) {
        const form = todo[k].slice(0, at) + r.right + todo[k].slice(at + r.left.length)
        if (form.length > goal.length || from.has(form)) continue
        from.set(form, { prev: todo[k], rule, at })
        todo.push(form)
      }
    })
  if (!from.has(goal)) return { path: null, tried: from.size }
  const path = []
  for (let f = goal, by = from.get(f); by; f = by.prev, by = from.get(f)) path.unshift({ form: f, rule: by.rule, at: by.at })
  return { path, tried: from.size }
}
export function deriveFrames(rules: GRule[], says: string[], goal: string): DeriveFrame[] {
  const start = rules[0].left
  const { path, tried } = derive(rules, goal)
  if (!path) return [{ form: start, steps: 0, verdict: 'no', title: `${goal} cannot be derived`, text: `No rule makes a string shorter, so only forms of length ${goal.length} or less matter. All ${tried} of them were tried.`, result: 'The search ends, so the answer is no.' }]
  const next = (k: number) => (path[k] ? { next: [path[k].at, rules[path[k].rule].left.length] as [number, number] } : {})
  return [
    { form: start, steps: 0, title: `Start with ${start}`, text: 'The marked part is replaced next.', ...next(0) },
    ...path.map((p, k): DeriveFrame => ({
      form: p.form,
      steps: k + 1,
      rule: p.rule,
      fresh: [p.at, rules[p.rule].right.length],
      ...next(k + 1),
      title: `Use ${ruleText(rules[p.rule])}`,
      text: says[p.rule],
      ...(k === path.length - 1 ? { verdict: 'yes' as const, result: `Only terminals are left. ${goal} took ${path.length} steps.` } : {}),
    })),
  ]
}
