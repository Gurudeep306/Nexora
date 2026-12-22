/*
  Nexora Motion, regular expressions: from the rules to the steps a reader
  watches. Every step has a title that names the move and a text with its
  reason. RegexStage draws a frame; nothing here knows about pixels.
*/
import { accepts, difference, EPS, labelOf, targets, type Machine } from '../automata/machine.ts'
import type { MachineFrame } from '../automata/frames.ts'
import type { Lesson } from '../model.ts'
import { cutOf, type Condition } from './conditions.ts'
import { END, eliminate, solve, START, useful, type Arrows, type Line } from './eliminate.ts'
import { shorten } from './simplify.ts'
import { derivation, grammarMachine, ruleText, type Grammar, type Rule } from './grammar.ts'
import { direct, type Future } from './direct.ts'
import { derive, dfaOf, matches, nullable, parse, print, tokens, trail, usedLeaves, words, type Made, type Re, type Token } from './regex.ts'

export interface Piece {
  /** The part of the expression. */
  part: string
  /** What it made. "" is ε. */
  w: string
  /** The string cut into the rounds of a star. */
  rounds?: string[]
  /** Not worked out yet: only the cut is shown. */
  open?: boolean
}
export type Mark = 'idle' | 'in' | 'out' | 'now' | 'again' | 'left' | 'right' | 'miss' | 'hit'
export interface Row {
  n: number
  items: { w: string; mark: Mark }[]
  count?: string
}
export type View =
  | { k: 'expr'; tokens: Token[]; lit: number[]; cells?: { w: string; read: number }; pieces?: Piece[]; verdict?: 'accept' | 'reject' }
  | { k: 'cut'; built: string; cells: string; pieces?: Piece[] }
  | { k: 'list'; heads: { text: string; tone: Mark; on: boolean }[]; rows: Row[]; plain?: boolean }
  | { k: 'arrows'; arrows: Arrows; states: string[]; now?: string; made: string[]; sums: string[]; result?: string }
  | { k: 'lines'; lines: Line[]; now?: string[]; used?: string; result?: string }
  | { k: 'unroll'; rows: { text: string; keep: boolean }[]; result?: string }
  | { k: 'form'; done: string; variable: string; owed: string; used: Rule[]; rule?: string; machine: MachineFrame }
  | { k: 'direct'; alphabet: string[]; rows: { id: string; still: string; to: Record<string, string>; accepts?: boolean }[]; now?: string; machine: MachineFrame }
  | { k: 'owed'; sides: { rule: string; done: string; variable: string; owed: string; note: string; verdict?: 'accept' | 'reject' }[] }
  | { k: 'options'; word?: string; sides: { name: string; frame: MachineFrame; says?: boolean; out?: string }[]; want?: boolean }

export interface RegexFrame {
  title: string
  text?: string
  result?: string
  view: View
}

export const asLesson = (title: string, frames: { title: string; text?: string; result?: string }[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})

const show = (w: string) => w || EPS
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${NUM[n] ?? n} times`)

/* ── One expression ───────────────────────────────────────────────────── */

/** The factors of the expression and what each one made; a star on its own is opened into rounds. */
export function piecesOf(d: Made): { pieces: Piece[]; choice?: string } {
  if (d.re.k === 'alt') return { ...piecesOf(d.kids[0]), choice: print(d.kids[0].re) }
  const one = (m: Made): Piece => ({ part: print(m.re).length && m.re.k === 'alt' ? `(${print(m.re)})` : print(m.re), w: m.w, rounds: m.re.k === 'star' || m.re.k === 'plus' ? m.kids.map((k) => k.w) : undefined })
  if (d.re.k === 'cat') return { pieces: d.kids.map(one) }
  return { pieces: [one(d)] }
}
function say(p: Piece): string {
  if (p.rounds) return p.rounds.length ? `${p.part} goes round ${times(p.rounds.length)}${p.rounds.length > 1 && p.rounds.some((r) => r.length > 1) ? ` (${p.rounds.map(show).join(', ')})` : ''}` : `${p.part} makes nothing`
  return p.part === p.w ? `then the fixed ${p.w}` : `${p.part} gives ${show(p.w)}`
}
const all = (n: number) => (n === 2 ? 'both of them' : `all ${n} of them`)
const upper = (s: string) => s[0].toUpperCase() + s.slice(1)
const clip = (s: string, n = 250) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/[,;]?\s\S*$/, '')}…`)

export function samplesOf(r: Re, alphabet: string[], want = 5): string[] {
  const all: string[] = []
  for (const w of words(alphabet, alphabet.length > 2 ? 5 : 7)) if (matches(r, w)) all.push(w)
  if (all.length <= want) return all
  // The shortest few, then longer ones that use the stars more.
  const long = all.filter((w) => w.length >= Math.min(5, all[all.length - 1].length))
  return [...new Set([...all.slice(0, want - 2), long[Math.floor(long.length / 3)], long[Math.floor((2 * long.length) / 3)]])]
}

export function makeFrames(r: Re, alphabet: string[], samples: string[], means?: string): RegexFrame[] {
  const toks = tokens(r)
  const out = samples.map((w): RegexFrame => {
    const d = derive(r, w)!
    const { pieces, choice } = piecesOf(d)
    const parts = pieces.map(say).map((s, i) => (i ? s.replace(/^then /, '') : s.replace(/^then the/, 'the')))
    return { title: `Make ${show(w)}`, text: clip(`${choice ? `Take the side ${choice}. ` : ''}${upper(parts.join(', '))}.`), view: { k: 'expr', tokens: toks, lit: usedLeaves(d), pieces } }
  })
  const dfa = dfaOf(r, alphabet)
  const size = countUpTo(dfa)
  const facts = `${nullable(r) ? 'ε is in the language' : 'ε is not in it'}, and there are ${size === null ? 'infinitely many strings, each of finite length' : `${size} strings in all`}.`
  const first = samples[0]
  out.push({ title: means ? 'In words' : 'What to notice', text: means ?? facts, result: means ? undefined : first !== undefined ? `The shortest string is ${show(first)}.` : 'No string at all.', view: { k: 'expr', tokens: toks, lit: [], pieces: samples.length ? piecesOf(derive(r, samples[samples.length - 1])!).pieces : undefined } })
  return out
}
/** How many strings a DFA accepts, or null when there is no end to them. */
export function countUpTo(m: Machine): number | null {
  const n = m.states.length
  let layer = new Map([[m.start, 1]])
  let total = 0
  for (let len = 0; len <= 2 * n; len++) {
    for (const [q, k] of layer) if (m.accept.includes(q)) {
      if (len >= n) return null
      total += k
    }
    const next = new Map<string, number>()
    for (const [q, k] of layer) for (const c of m.alphabet) next.set(targets(m, q, c)[0], (next.get(targets(m, q, c)[0]) ?? 0) + k)
    layer = next
  }
  return total
}

export function matchFrames(r: Re, w: string): RegexFrame[] {
  const toks = tokens(r)
  const live = trail(r, w)
  const out: RegexFrame[] = [{ title: `Is ${show(w)} in the language?`, text: w ? 'Read the string from the left. The lit symbols are the ones that can have made the symbol just read.' : 'There is nothing to read, so every part must be able to make nothing.', view: { k: 'expr', tokens: toks, lit: [], cells: { w, read: 0 } } }]
  for (let i = 0; i < w.length; i++) {
    const n = live[i].length
    const stuck = !n
    out.push({
      title: stuck ? `Read ${w[i]}: stuck` : `Read ${w[i]}`,
      text: stuck ? `${i ? `After ${w.slice(0, i)}, no` : 'No'} part of the expression can make ${w[i]} here.` : n === 1 ? 'Only one symbol of the expression can have made it.' : `${upper(NUM[n] ?? String(n))} symbols of the expression can have made it. Keep all of them.`,
      view: { k: 'expr', tokens: toks, lit: live[i], cells: { w, read: i + 1 }, verdict: stuck ? 'reject' : undefined },
      result: stuck ? 'Not in the language.' : undefined,
    })
    if (stuck) return out
  }
  const d = derive(r, w)
  if (d) {
    const { pieces } = piecesOf(d)
    out.push({ title: 'It fits', text: 'This is one way to share the string out among the parts.', result: 'In the language.', view: { k: 'expr', tokens: toks, lit: usedLeaves(d), pieces, verdict: 'accept' } })
  } else out.push({ title: 'The string ends too early', text: w ? 'The expression still needs more symbols.' : 'Some part must make at least one symbol.', result: 'Not in the language.', view: { k: 'expr', tokens: toks, lit: [], cells: { w, read: w.length }, verdict: 'reject' } })
  return out
}

/* ── From a condition to an expression ────────────────────────────────── */
export function cutFrames(c: Condition): RegexFrame[] {
  const cut = cutOf(c)
  const cells = cut.blocks.map((b) => b.w).join('')
  const out = cut.steps.map((s): RegexFrame => ({ title: s.title, text: s.text, view: { k: 'cut', built: s.built, cells, pieces: s.cut ? cut.blocks.map((b, i) => ({ part: b.piece, w: b.w, open: i >= s.done })) : undefined } }))
  const r = parse(cut.expr)
  const short = [...words(['0', '1'], 3)]
  const yes = short.filter((w) => matches(r, w)).slice(0, 4).map(show)
  const no = short.filter((w) => !matches(r, w)).slice(0, 3).map(show)
  out.push({ title: 'Test the short strings', text: `In: ${yes.join(', ')}. ${no.length ? `Out: ${no.join(', ')}. ` : ''}Start with ε every time: it is the cheapest test and it finds most mistakes.`, result: `${cut.expr} is every string with ${cut.words}.`, view: { k: 'cut', built: cut.expr, cells, pieces: cut.blocks.map((b) => ({ part: b.piece, w: b.w })) } })
  return out
}

/* ── Strings laid out by length ───────────────────────────────────────── */
const SHOW = 4

export function compareFrames(a: Re, b: Re, alphabet: string[]): RegexFrame[] {
  const [x, y] = [dfaOf(a, alphabet), dfaOf(b, alphabet)]
  const w = difference(x, y)
  const [pa, pb] = [print(a), print(b)]
  const upTo = Math.min(alphabet.length > 2 ? 2 : 3, w === null ? 9 : w.length)
  const heads = (on = true) => [{ text: pa, tone: 'left' as Mark, on }, { text: pb, tone: 'right' as Mark, on }]
  const mark = (s: string): Mark => {
    const [p, q] = [accepts(x, s), accepts(y, s)]
    return p && q ? 'in' : p ? 'left' : q ? 'right' : 'out'
  }
  const rows: Row[] = Array.from({ length: upTo + 1 }, (_, n) => ({ n, items: [...words(alphabet, n, n)].map((s) => ({ w: s, mark: 'idle' as Mark })) }))
  const out: RegexFrame[] = [{ title: 'Try the shortest strings first', text: 'A string that only one of the two can make is a witness, and one witness is a proof.', view: { k: 'list', heads: heads(), rows: [...rows] } }]
  for (let n = 0; n <= upTo; n++) {
    rows[n] = { n, items: rows[n].items.map((i) => ({ w: i.w, mark: mark(i.w) })) }
    const split = rows[n].items.filter((i) => i.mark === 'left' || i.mark === 'right')
    out.push({ title: n ? `Length ${n}` : 'Start with ε', text: split.length ? `${show(split[0].w)} comes only from ${split[0].mark === 'left' ? pa : pb}.` : n ? `The two agree on every string of length ${n}.` : `The two agree: ${rows[0].items[0].mark === 'in' ? 'both make ε' : 'neither makes ε'}.`, view: { k: 'list', heads: heads(), rows: [...rows] } })
    if (split.length) break
  }
  if (w === null) {
    out.push({ title: 'The same language', text: 'Agreeing on short strings is no proof. The figure also compared the two machines, state by state, and found no string of any length.', result: `${pa} = ${pb}`, view: { k: 'list', heads: heads(), rows: [...rows] } })
    return out
  }
  if (w.length > upTo) {
    rows.push({ n: w.length, items: [{ w, mark: mark(w) }] })
    out.push({ title: `Length ${w.length}`, text: `The shortest witness is ${w}. It comes only from ${mark(w) === 'left' ? pa : pb}.`, view: { k: 'list', heads: heads(), rows: [...rows] } })
  }
  const only = (m: Machine, o: Machine) => difference(m, meet(m, o)) !== null
  const [l, r] = [only(x, y), only(y, x)]
  out.push({ title: 'Which way does it fail?', text: l && r ? 'Each one makes a string that the other cannot, so neither contains the other.' : `Everything ${l ? pb : pa} makes, ${l ? pa : pb} makes too. The other way round fails on ${show(w)}.`, result: l && r ? 'Different, and neither is a subset.' : `${l ? pb : pa} is a proper subset of ${l ? pa : pb}.`, view: { k: 'list', heads: heads(), rows: [...rows] } })
  return out
}
/** Both machines at once: accepts what the two accept. */
function meet(a: Machine, b: Machine): Machine {
  const id = (p: string, q: string) => `${p}/${q}`
  const todo: [string, string][] = [[a.start, b.start]]
  const delta: Machine['delta'] = {}
  for (const [p, q] of todo) {
    if (delta[id(p, q)]) continue
    delta[id(p, q)] = Object.fromEntries(a.alphabet.map((c) => {
      const t: [string, string] = [targets(a, p, c)[0], targets(b, q, c)[0]]
      todo.push(t)
      return [c, id(...t)]
    }))
  }
  const ids = Object.keys(delta)
  return { alphabet: a.alphabet, start: id(a.start, b.start), states: ids.map((s, i) => ({ id: s, at: [i, 0] })), delta, accept: ids.filter((s) => a.accept.includes(s.split('/')[0]) && b.accept.includes(s.split('/')[1])) }
}

/** `goal`: count the strings the parts make together, or the ones none of them makes. */
export function countFrames(parts: Re[], alphabet: string[], length: number, goal: 'in' | 'out'): RegexFrame[] {
  const names = parts.map(print)
  const heads = (now: number) => names.map((text, i) => ({ text, tone: 'now' as Mark, on: i === now }))
  const taken = new Set<string>()
  const table = Array.from({ length: length + 1 }, (_, n) => [...words(alphabet, n, n)])
  const view = (now: number, marks: (w: string) => Mark, count: (ws: string[]) => number | null): View => ({ k: 'list', heads: heads(now), rows: table.map((ws, n) => ({ n, items: ws.map((w) => ({ w, mark: marks(w) })), count: count(ws)?.toString() })) })
  const total = table.reduce((s, x) => s + x.length, 0)
  const out: RegexFrame[] = [{ title: `Every string up to length ${length}`, text: `${table.map((x) => x.length).join(' + ')} = ${total} strings, one row for each length.`, view: view(-1, () => 'idle', (ws) => ws.length) }]
  parts.forEach((p, i) => {
    const mine = table.flat().filter((w) => matches(p, w))
    const again = mine.filter((w) => taken.has(w))
    const before = new Set(taken)
    mine.forEach((w) => taken.add(w))
    out.push({
      title: `${names[i]} takes ${mine.length}`,
      text: again.length ? `${again.slice(0, 4).map(show).join(', ')}${again.length > 4 ? ' and more' : ''} ${again.length === 1 ? 'was' : 'were'} already taken, so only ${mine.length - again.length} ${mine.length - again.length === 1 ? 'is' : 'are'} new.` : i ? 'None of them was taken before, so all of them are new.' : 'Mark them, length by length.',
      view: view(i, (w) => (mine.includes(w) ? (before.has(w) ? 'again' : 'now') : before.has(w) ? 'in' : 'idle'), (ws) => ws.filter((w) => taken.has(w)).length),
    })
  })
  const good = (w: string) => taken.has(w) === (goal === 'in')
  const per = table.map((ws) => ws.filter(good).length)
  out.push({ title: goal === 'in' ? 'Add up the rows' : 'Now count what is left', text: `${per.join(' + ')} = ${per.reduce((a, b) => a + b, 0)}.`, result: `${per.reduce((a, b) => a + b, 0)} strings ${goal === 'in' ? 'match' : `match none of ${parts.length === 1 ? 'it' : 'them'}`}.`, view: view(-1, (w) => (good(w) ? 'hit' : 'out'), (ws) => ws.filter(good).length) })
  return out
}

/** How many ways the two blocks can be laid end to end to a length, and the strings that come out. */
export function blockTable(blocks: [string, string], length: number): { ways: number[]; strings: string[][] } {
  const ways = [1]
  const strings = [['']]
  for (let n = 1; n <= length; n++) {
    const from = blocks.map((b) => (n >= b.length ? n - b.length : -1))
    ways.push(from.reduce((s, k) => s + (k < 0 ? 0 : ways[k]), 0))
    strings.push([...new Set(blocks.flatMap((b, i) => (from[i] < 0 ? [] : strings[from[i]].map((w) => w + b))))].sort())
  }
  return { ways, strings }
}
const CHIPS = 13
/** Count (b₁+b₂)* by its last block: f(n) = f(n − |b₁|) + f(n − |b₂|), and the case where that counts a string twice. */
export function blockFrames(blocks: [string, string], length: number): RegexFrame[] {
  const { ways, strings } = blockTable(blocks, length)
  const [a, b] = blocks
  const by = (w: string, block: string) => w.endsWith(block) && strings[w.length - block.length]?.includes(w.slice(0, w.length - block.length))
  const heads = [{ text: `…${a}`, tone: 'left' as Mark, on: true }, { text: `…${b}`, tone: 'right' as Mark, on: true }]
  const back = (n: number, x: string) => (n < x.length ? '0' : `f(${n - x.length})`)
  const size = (n: number, x: string) => (n < x.length ? 0 : strings[n - x.length].length)
  const rows: Row[] = [{ n: 0, items: [{ w: '', mark: 'in' }], count: '1' }]
  const out: RegexFrame[] = [{ title: 'Look at the last block', text: `Every string but ε ends with the block ${a} or with the block ${b}. Take that block away and a shorter string of the same kind is left.`, view: { k: 'list', heads, rows: [...rows], plain: true } }]
  for (let n = 1; n <= length; n++) {
    const ws = strings[n]
    const twice = ws.filter((w) => by(w, a) && by(w, b))
    const items = ws.slice(0, CHIPS).map((w) => ({ w, mark: (twice.includes(w) ? 'again' : by(w, a) ? 'left' : 'right') as Mark }))
    rows.push({ n, items: ws.length > CHIPS ? [...items, { w: '…', mark: 'idle' }] : items, count: String(ws.length) })
    const sum = `${back(n, a)} + ${back(n, b)} = ${size(n, a)} + ${size(n, b)} = ${size(n, a) + size(n, b)}`
    if (twice.length) {
      out.push({ title: `Length ${n}: careful`, text: `The rule says ${sum}, but only ${ws.length} ${ws.length === 1 ? 'string exists' : 'strings exist'}. ${twice[0]} can end with either block, so the rule counts it twice.`, result: 'The rule needs blocks that cut every string in only one way.', view: { k: 'list', heads, rows: [...rows], plain: true } })
      return out
    }
    out.push({ title: `Length ${n}`, text: ws.length ? `f(${n}) = ${sum}.` : `No string has length ${n}: both blocks would leave a length that cannot be made.`, view: { k: 'list', heads, rows: [...rows], plain: true } })
  }
  const f = out[out.length - 1]
  const term = (x: string) => `f(n − ${x.length})`
  out[out.length - 1] = { ...f, result: `f(n) = ${a.length === b.length ? `2 · ${term(a)}` : `${term(a)} + ${term(b)}`}, so length ${length} has ${ways[length]} ${ways[length] === 1 ? 'string' : 'strings'}.` }
  return out
}

/* ── Shorter, one identity at a time ──────────────────────────────────── */
export function shortenFrames(r: Re): RegexFrame[] {
  const steps = shorten(r)
  const rows = [{ text: print(r), keep: true }]
  const out: RegexFrame[] = [{ title: steps.length ? 'Start inside and work outwards' : 'Already short', text: steps.length ? 'Look for ∅, ε and a star inside a star. Each of them has a fixed rule.' : 'None of the identities makes this expression shorter.', result: steps.length ? undefined : print(r), view: { k: 'unroll', rows: [...rows] } }]
  steps.forEach((s, i) => {
    rows.push({ text: print(s.re), keep: true })
    out.push({ title: s.rule, text: s.why, result: i === steps.length - 1 ? `${print(r)} = ${print(s.re)}` : undefined, view: { k: 'unroll', rows: [...rows] } })
  })
  return out
}

/* ── Straight to the smallest DFA ─────────────────────────────────────── */
export function directFrames(r: Re, alphabet: string[]): { machine: Machine; frames: RegexFrame[] } {
  const { futures, moves, machine } = direct(r, alphabet)
  const known = [futures[0].id]
  const arcs: string[] = []
  const to: Record<string, Record<string, string>> = {}
  const can = (f: Future) => (f.dead ? 'nothing can save the string' : print(f.still))
  const view = (now?: string, end = false): View => ({
    k: 'direct',
    alphabet,
    now,
    rows: futures.filter((f) => known.includes(f.id)).map((f) => ({ id: f.id, still: print(f.still), to: { ...to[f.id] }, accepts: end ? f.accepts : undefined })),
    machine: { title: '', states: [...known], arcs: [...arcs], accept: end ? machine.accept : [], named: end ? machine.accept : now ? [now] : [] },
  })
  const frames: RegexFrame[] = [{ title: 'A state is what may still come', text: `Nothing is read yet, so A is the whole expression: ${print(r)}.`, view: view('A') }]
  for (const f of futures) {
    to[f.id] = {}
    const says = alphabet.map((c) => {
      const m = moves[f.id][c]
      const target = futures.find((x) => x.id === m.to)!
      if (!known.includes(m.to)) known.push(m.to)
      arcs.push(`${f.id}|${c}|${m.to}`)
      to[f.id][c] = m.to
      return `After ${c}: ${target.dead ? 'nothing can follow' : m.still}, ${m.fresh ? `new state ${m.to}` : `that is ${m.to}${m.still !== print(target.still) && !target.dead ? ' again, because it makes the same strings' : ' again'}`}.`
    })
    frames.push({ title: `Read one symbol in ${f.id}`, text: f.dead ? `In ${f.id} ${can(f)}, so every symbol stays there.` : clip(says.join(' ')), view: view(f.id) })
  }
  const ok = futures.filter((f) => f.accepts).map((f) => f.id)
  const n = futures.length
  frames.push({ title: 'Accept where ε is among them', text: `${ok.length ? `${ok.join(' and ')} may stop now, because ε is one of the strings that may still come.` : 'No state may stop.'} ${n > 1 ? 'No two states have the same future, so none can be merged.' : ''}`.trim(), result: `${n} ${n === 1 ? 'state' : 'states'}, and no DFA is smaller.`, view: view(undefined, true) })
  return { machine, frames }
}

/** The shortest string an expression cannot make. */
export function missFrames(r: Re, alphabet: string[]): RegexFrame[] {
  const dfa = dfaOf(r, alphabet)
  const every: Machine = { alphabet, start: 'x', accept: ['x'], states: [{ id: 'x', at: [0, 0] }], delta: { x: Object.fromEntries(alphabet.map((c) => [c, 'x'])) } }
  const miss = difference(dfa, every)
  const name = print(r)
  const heads = [{ text: name, tone: 'in' as Mark, on: true }]
  const last = Math.min(SHOW, miss === null ? 3 : miss.length)
  const rows: Row[] = []
  const out: RegexFrame[] = []
  for (let n = 0; n <= last; n++) {
    const items = [...words(alphabet, n, n)].map((w) => ({ w, mark: (matches(r, w) ? 'in' : 'miss') as Mark }))
    const bad = items.filter((i) => i.mark === 'miss')
    rows.push({ n, items, count: `${items.length - bad.length} of ${items.length}` })
    out.push({ title: n ? `Length ${n}` : 'Start with ε', text: bad.length ? `${bad.map((b) => show(b.w)).slice(0, 4).join(', ')}${bad.length > 4 ? ' and more' : ''} cannot be made.` : n ? `${upper(all(items.length))} can be made, so the answer is longer.` : 'Every part can be empty, so ε can be made.', view: { k: 'list', heads, rows: [...rows] } })
  }
  if (miss !== null && miss.length > last) {
    rows.push({ n: miss.length, items: [{ w: miss, mark: 'miss' }] })
    out.push({ title: `Length ${miss.length}`, text: `Everything shorter can be made. ${miss} cannot.`, view: { k: 'list', heads, rows: [...rows] } })
  }
  const f = out[out.length - 1]
  out[out.length - 1] = { ...f, result: miss === null ? `No length fails: ${name} makes every string.` : `Shortest string not in the language: ${show(miss)}, length ${miss.length}.` }
  return out
}

/* ── Removing states ──────────────────────────────────────────────────── */
export function eliminateFrames(m: Machine, order: string[]): RegexFrame[] {
  const name = (id: string) => (id === START ? 'the start' : id === END ? 'the end' : labelOf(m, id))
  const { first, steps, result } = eliminate(m, order)
  let left = useful(m)
  const gone = m.states.length - left.length
  const out: RegexFrame[] = [{ title: 'Add a new start and a new end', text: `Join them with ε-arrows, so that every old state can be removed.${gone ? ' The dead state is left out: no path through it reaches the end.' : ''}`, view: { k: 'arrows', arrows: first, states: [START, ...left, END], made: [], sums: [] } }]
  for (const s of steps) {
    const before = out[out.length - 1].view as Extract<View, { k: 'arrows' }>
    const n = s.paths.length
    out.push({
      title: `Look at every way through ${name(s.state)}`,
      text: `${n === 1 ? 'One way in and out' : `${upper(NUM[n] ?? String(n))} ways in and out`}. ${s.paths[0]?.loop ? `On the way it may go round ${print(s.paths[0].loop)} as often as it likes.` : 'It has no loop, so nothing goes in the middle.'}`,
      view: { ...before, now: s.state, made: [], sums: s.paths.map((p) => `${name(p.from)} to ${name(p.to)}: ${print(p.made)}`) },
    })
    left = left.filter((q) => q !== s.state)
    out.push({
      title: `Remove ${name(s.state)}`,
      text: `Each way becomes one arrow: in, loop star, out. Where an arrow is already there, join the two with +.`,
      view: { k: 'arrows', arrows: s.arrows, states: [START, ...left, END], made: s.paths.map((p) => `${p.from}>${p.to}`), sums: [] },
    })
  }
  const end = out[out.length - 1]
  out[out.length - 1] = { ...end, text: 'Two states and one arrow are left. Its label is the expression.', result: print(result), view: { ...(end.view as Extract<View, { k: 'arrows' }>), result: print(result) } }
  return out
}

/* ── Equations ────────────────────────────────────────────────────────── */
export function solveFrames(m: Machine, order: string[]): RegexFrame[] {
  const { steps, result } = solve(m, order)
  return steps.map((s, i) => {
    const end = i === steps.length - 1
    return { title: s.title, text: clip(s.text), result: end ? `${labelOf(m, m.start)} = ${print(result)}` : undefined, view: { k: 'lines', lines: s.lines, now: s.now, used: s.used, result: end ? print(result) : undefined } }
  })
}

export function unrollFrames(p: Re, q: Re): RegexFrame[] {
  const box = (r: Re) => (r.k === 'alt' ? `(${print(r)})` : print(r))
  const [P, Q] = [box(p), box(q)]
  const row = (n: number) => `X = ${P.repeat(n)}X + ${Array.from({ length: n }, (_, i) => P.repeat(n - 1 - i) + (Q === EPS && n - 1 - i ? '' : Q)).join(' + ')}`
  const rows = [{ text: row(1), keep: true }]
  const out: RegexFrame[] = [{ title: 'X stands on both sides', text: `Read it as: X is ${P} and then X again, or just ${Q}.`, view: { k: 'unroll', rows: [...rows] } }]
  for (const n of [2, 3]) {
    rows.push({ text: row(n), keep: true })
    out.push({ title: n === 2 ? 'Put the whole right side in for X' : 'Once more', text: n === 2 ? `One more ${P} appears in front, and ${P}${Q === EPS ? '' : Q} becomes a finished string.` : 'The pattern is clear. X can always be pushed one step further away.', view: { k: 'unroll', rows: [...rows] } })
  }
  const nul = nullable(p)
  out.push({
    title: nul ? 'Careful: P contains ε' : 'Every string of X stops after some number of rounds',
    text: nul ? 'X can now say “I am X” without reading anything, so many languages solve the equation. P*Q is only the smallest. Arden’s rule needs a P without ε.' : `So X is ${Q} with any number of ${P} in front.`,
    result: nul ? 'The solution is not unique.' : `X = ${P.length > 1 && p.k !== 'alt' ? `(${P})` : P}*${Q === EPS ? '' : Q}`,
    view: { k: 'unroll', rows: [...rows], result: nul ? undefined : `${P.length > 1 && p.k !== 'alt' ? `(${P})` : P}*${Q === EPS ? '' : Q}` },
  })
  return out
}

/* ── Grammars ─────────────────────────────────────────────────────────── */
/** A derivation and a run, step by step together (right-linear grammars). */
export function deriveFrames(g: Grammar, machine: Machine, w: string): RegexFrame[] {
  const { arcOf } = grammarMachine(g, machine.alphabet)
  const { rules, whole } = derivation(g, w)
  const cells = [...w]
  let done = ''
  let state = g.start
  const used: Rule[] = []
  const form = (variable: string, extra: Partial<MachineFrame>, rule?: string): View => ({ k: 'form', done, variable, owed: '', used: [...used], rule, machine: { title: '', active: [state], tape: { cells, read: done.length }, ...extra } })
  const out: RegexFrame[] = [{ title: `Begin with ${state}`, text: 'The start variable and the start state are the same thing.', view: form(state, {}) }]
  for (const r of rules) {
    const [p, word, q] = arcOf(r)
    done += word
    used.push(r)
    state = q
    const v = machine.accept.includes(q) ? '' : q
    out.push({ title: `Use ${ruleText(r)}`, text: v ? `${word ? `Write ${word}. ` : ''}The variable at the end is now ${v}, and so is the state.` : 'No variable is left, so the string is finished.', view: form(v, { lit: [`${p}|${word || EPS}|${q}`] }, ruleText(r)) })
  }
  const last = out[out.length - 1]
  if (whole) {
    out[out.length - 1] = { ...last, result: `The grammar makes ${show(w)}.`, view: { ...(last.view as Extract<View, { k: 'form' }>), machine: { ...(last.view as Extract<View, { k: 'form' }>).machine, verdict: 'accept' } } }
  } else {
    const next = w[done.length]
    out.push({ title: next ? `No rule can write ${next}` : `${state} cannot stop here`, text: next ? `${state} has no rule that begins with ${next}, and no other choice got further.` : `The string is over, but ${state} has no rule that ends it now.`, result: `The grammar cannot make ${show(w)}.`, view: form(state, { verdict: 'reject' }) })
  }
  return out
}

export interface Owing {
  /** "S → aSb" */
  rule: string
  left: string
  variable: string
  right: string
  base: string
  regular: boolean
  /** Its language, in short. */
  makes: string
}
export function owedFrames(sides: Owing[], uses: number): RegexFrame[] {
  const at = (n: number, end = false): View => ({
    k: 'owed',
    sides: sides.map((s) => ({
      rule: s.rule,
      done: s.left.repeat(n) + (end ? s.base : ''),
      variable: end ? '' : s.variable,
      owed: s.right.repeat(n),
      note: end ? s.makes : s.right ? `${n * s.right.length} still owed` : 'nothing owed',
      verdict: end ? (s.regular ? 'accept' : 'reject') : undefined,
    })),
  })
  const out: RegexFrame[] = [{ title: 'Two rules that call themselves', text: 'Use each rule again and again, and watch what stands behind the variable.', view: at(0) }]
  for (let n = 1; n <= uses; n++) {
    const debt = sides.filter((s) => s.right).map((s) => `${s.rule} has to remember ${n * s.right.length}`)
    out.push({ title: n === 1 ? 'Use each rule once' : `Use it ${times(n)}`, text: debt.length ? `Symbols behind the variable must still come. ${debt.join(', ')}. ${sides.some((s) => !s.right) ? 'The other one has nothing to remember.' : ''}`.trim() : 'Nothing ever stands behind the variable.', view: at(n) })
  }
  out.push({ title: 'What does a finite machine need?', text: 'A debt that can grow past every limit cannot be kept in finitely many states. No debt, no problem.', result: sides.map((s) => `${s.rule}: ${s.regular ? 'regular' : 'not regular'}`).join('. ') + '.', view: at(uses, true) })
  return out
}

/* ── Which machine is it? ─────────────────────────────────────────────── */
/** Strings, shortest first, each one removing at least one machine that disagrees with the expression. */
export function optionFrames(r: Re, options: { name: string; machine: Machine }[], alphabet: string[]): RegexFrame[] {
  const out: RegexFrame[] = []
  const gone = new Map<string, string>()
  const view = (word?: string): View => ({
    k: 'options',
    word,
    want: word === undefined ? undefined : matches(r, word),
    sides: options.map((o) => {
      const dead = gone.get(o.name)
      const says = word !== undefined && (dead === undefined || dead === word) ? accepts(o.machine, word) : undefined
      return { name: o.name, frame: { title: '', active: says === undefined ? undefined : endOf(o.machine, word!) }, says, out: dead }
    }),
  })
  out.push({ title: 'Do not read the pictures yet', text: 'Take short strings instead. Each machine must give the same answer as the expression.', view: view() })
  for (const w of words(alphabet, 6)) {
    const wrong = options.filter((o) => !gone.has(o.name) && accepts(o.machine, w) !== matches(r, w))
    if (!wrong.length) continue
    wrong.forEach((o) => gone.set(o.name, w))
    out.push({ title: `Try ${show(w)}`, text: `The expression ${matches(r, w) ? 'makes it' : 'cannot make it'}. ${wrong.map((o) => o.name).join(' and ')} ${matches(r, w) ? 'rejects' : 'accepts'} it${wrong.length > 1 ? ' all the same' : ''}, so ${wrong.length > 1 ? 'they go' : 'it goes'}.`.replace(/ and (.*) rejects/, ' and $1 reject').replace(/ and (.*) accepts it all/, ' and $1 accept it all'), view: view(w) })
  }
  const kept = options.filter((o) => !gone.has(o.name)).map((o) => o.name)
  const f = out[out.length - 1]
  out[out.length - 1] = { ...f, result: `Only ${kept.join(', ')} is left.` }
  return out
}
function endOf(m: Machine, w: string): string[] {
  const close = (qs: string[]) => {
    const s = new Set(qs)
    for (const q of s) for (const t of targets(m, q, EPS)) s.add(t)
    return [...s]
  }
  return [...w].reduce((qs, c) => close(qs.flatMap((q) => targets(m, q, c))), close([m.start]))
}
