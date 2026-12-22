/*
  Nexora Motion, regular or not: from a question to the steps a reader
  watches. A step is a title, a reason, and a short list of panels (a string,
  a meter, bins, a machine …). PatternStage draws the panels; nothing here
  knows about pixels.
*/
import type { BuildStep } from '../automata/families.ts'
import { buildFrames, type MachineFrame } from '../automata/frames.ts'
import { EPS, targets, type Machine } from '../automata/machine.ts'
import { EXPRS, ROWS, SETS, breaksAt, count, cuts, failsAt, fits, found, languageOf, pick, pump, reverse, separator, smallestLength, starLengths, starLoop, statesOfFinite, widths, words, type Cut, type Expr, type Form, type LanguageId, type RowsId, type SetId } from './rules.ts'

export type Verdict = 'yes' | 'no'
export interface Span {
  from: number
  to: number
  label: string
  hot?: boolean
}
export type Panel =
  | { kind: 'string'; name?: string; cells: string; read?: number; spans?: Span[]; bad?: number[]; hot?: [number, number]; marks?: { name: string; at: number[]; hot?: number }[]; verdict?: Verdict; lanes?: number; size?: number }
  | { kind: 'plot'; name: string; values: number[]; length: number; low: number; high: number; band?: [number, number]; note?: string }
  | { kind: 'chips'; name: string; items: string[]; on: string[] }
  | { kind: 'facts'; items: { label: string; value: string; verdict?: Verdict }[] }
  | { kind: 'dots'; name: string; upto: number; lit: number[]; hot?: number; from?: number; bad?: number; note?: string }
  | { kind: 'bins'; bins: { name: string; items: string[] }[]; hot: number; fresh?: string; slots: number }
  | { kind: 'grid'; rows: string[]; cols: string[]; cells: boolean[][]; bins: number[]; hot: number; slots: number; last?: string }
  | { kind: 'regions'; outer: string; inner: string; shade: ('in' | 'ring' | 'out')[]; strings: { w: string; at: 'in' | 'ring' | 'out' }[] }
  | { kind: 'machine'; name?: string; machine: Machine; frame: MachineFrame }

export interface PatternFrame {
  title: string
  text?: string
  result?: string
  panels: Panel[]
}

const say = (w: string) => w || 'ε'
const yes = (v: boolean): Verdict => (v ? 'yes' : 'no')
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/* ---------------------------------------------------- closure: the pile */

export type Pieces = 'anbn' | 'an'
export function pileFrames(pieces: Pieces): PatternFrame[] {
  const make = (n: number) => (pieces === 'anbn' ? 'a'.repeat(n) + 'b'.repeat(n) : 'a'.repeat(n))
  const all = [1, 2, 3, 4].map(make)
  const rows = (k: number): Panel[] => all.map((w, i) => ({ kind: 'string', name: `n = ${i + 1}`, cells: i < k ? w : '', size: 8 }))
  const out: PatternFrame[] = all.map((_, i) => {
    const pile = all.slice(0, i + 1)
    return {
      title: i ? `Add ${pile[i]}` : `Start with ${pile[0]}`,
      text: i ? `The pile holds ${pile.length} strings. A finite pile is always regular, however large.` : 'One string is a finite language, so it is regular.',
      panels: [...rows(i + 1), { kind: 'facts', items: [{ label: 'States for this pile', value: String(statesOfFinite(pile)) }, { label: 'Regular?', value: 'Yes', verdict: 'yes' }] }],
    }
  })
  const anbn = pieces === 'anbn'
  out.push({
    title: 'Now add every n, without end',
    text: anbn ? 'The pile is now aⁿbⁿ. The machine would have to remember n, and n has no limit.' : 'The pile is now a⁺. The machine only has to see that there is at least one a and no b.',
    result: anbn ? 'Every piece is regular. The endless union is not.' : 'This endless union is regular. The next one may not be, so there is no rule.',
    panels: [...rows(4), { kind: 'facts', items: [{ label: 'States for this pile', value: anbn ? 'no number is enough' : '3' }, { label: 'Regular?', value: anbn ? 'No' : 'Yes', verdict: yes(!anbn) }] }],
  })
  return out
}

/* --------------------------------------------------- closure: the plate */

export type Plate = 'union' | 'intersection'
const HIDDEN: { name: string; test: (w: string) => boolean; regular: boolean }[] = [
  { name: 'only a’s', test: (w) => /^a*$/.test(w), regular: true },
  { name: 'aⁿbⁿ', test: languageOf('anbn').test, regular: false },
  { name: 'palindromes', test: languageOf('palindromes').test, regular: false },
  { name: 'nothing at all', test: () => false, regular: true },
]
export function plateFrames(op: Plate): PatternFrame[] {
  const items = words(['a', 'b'], 4)
  const union = op === 'union'
  const told = union ? 'A ∪ B, with A = all strings' : 'A ∩ B, with A = no strings'
  const seen = union ? items : []
  return HIDDEN.map((h, i) => ({
    title: `B is ${h.name}`,
    text: i === 0 ? `You are told that A and A ${union ? '∪' : '∩'} B are regular. What does that say about B?` : `B has changed. A ${union ? '∪' : '∩'} B has not: it is still ${union ? 'every string' : 'empty'}.`,
    result: i === HIDDEN.length - 1 ? 'The result looks the same for every B, so it says nothing about B.' : undefined,
    panels: [
      { kind: 'chips', name: `B: ${h.name}`, items, on: items.filter(h.test) },
      { kind: 'chips', name: told, items, on: seen },
      { kind: 'facts', items: [{ label: `Is A ${union ? '∪' : '∩'} B regular?`, value: 'Yes', verdict: 'yes' }, { label: 'Is B regular?', value: h.regular ? 'Yes' : 'No', verdict: yes(h.regular) }] },
    ],
  }))
}

/* --------------------------------------------- closure: editing the DFA */

export type Edit = 'prefix' | 'suffix' | 'reversal' | 'half' | 'repeat'
export type Source = 'abstar-ab' | 'aab-star' | 'astar-bstar'
/** Small machines without their dead state, so every state shown can still reach a double ring. */
export const SOURCES: Record<Source, { name: string; machine: Machine; tries: string[]; repeat: string[]; repeatRegular: boolean }> = {
  'abstar-ab': {
    name: 'ab*ab',
    machine: { alphabet: ['a', 'b'], start: '0', accept: ['3'], states: [0, 1, 2, 3].map((i) => ({ id: String(i), at: [i, 0] as [number, number] })), delta: { 0: { a: '1' }, 1: { a: '2', b: '1' }, 2: { b: '3' }, 3: {} } },
    tries: ['ab', 'abb', 'aba'],
    repeat: ['aab', 'abab', 'abbab'],
    repeatRegular: false,
  },
  'aab-star': {
    name: '(aab)*',
    machine: { alphabet: ['a', 'b'], start: '0', accept: ['0'], states: [{ id: '0', at: [0, 0] }, { id: '1', at: [1.4, 0] }, { id: '2', at: [2.8, 0] }], delta: { 0: { a: '1' }, 1: { a: '2' }, 2: { b: '0' } } },
    tries: ['aab', 'aaba', 'ab'],
    repeat: ['aab', 'aabaab'],
    repeatRegular: true,
  },
  'astar-bstar': {
    name: 'a*b*',
    machine: { alphabet: ['a', 'b'], start: '0', accept: ['0', '1'], states: [{ id: '0', at: [0, 0] }, { id: '1', at: [1.6, 0] }], delta: { 0: { a: '0', b: '1' }, 1: { b: '1' } } },
    tries: ['aab', 'ab', 'ba'],
    repeat: ['ab', 'aab', 'aaab'],
    repeatRegular: false,
  },
}

/** The machine for reversal or suffix: a new start state joined by ε. */
export function edited(m: Machine, op: 'suffix' | 'reversal'): Machine {
  const delta: Machine['delta'] = { N: {} }
  for (const s of m.states) delta[s.id] = {}
  for (const s of m.states)
    for (const c of m.alphabet)
      for (const t of targets(m, s.id, c)) {
        const [from, to] = op === 'suffix' ? [s.id, t] : [t, s.id]
        delta[from][c] = [...((delta[from][c] as string[] | undefined) ?? []), to]
      }
  delta.N[EPS] = op === 'suffix' ? m.states.map((s) => s.id) : [...m.accept]
  const last = Math.max(...m.states.map((s) => s.at[0]))
  const at: [number, number] = op === 'suffix' ? [last / 2, 1.5] : m.accept.length > 1 ? [last / 2, 1.3] : [m.states.find((s) => s.id === m.accept[0])!.at[0] + (m.accept[0] === m.start ? -1.3 : 1.3), 0]
  return { alphabet: m.alphabet, start: 'N', accept: op === 'suffix' ? [...m.accept] : [m.start], states: [...m.states, { id: 'N', label: 'new', at }], delta }
}

/** The states from which some string of length exactly k is accepted. */
export function finishIn(m: Machine, k: number): string[] {
  let now = [...m.accept]
  for (let i = 0; i < k; i++) now = m.states.map((s) => s.id).filter((q) => m.alphabet.some((c) => targets(m, q, c).some((t) => now.includes(t))))
  return now
}

export function editFrames(source: Source, op: Edit, u: string): PatternFrame[] {
  const { machine: m, name, repeat, repeatRegular } = SOURCES[source]
  const draw = (machine: Machine, frame: Partial<MachineFrame>, label?: string): Panel => ({ kind: 'machine', name: label, machine, frame: { title: '', ...frame } })
  const list = (qs: string[]) => (qs.length ? qs.join(', ') : 'none')
  const first: PatternFrame = { title: `A machine for L = ${name}`, text: 'The dead state is left out: a missing arrow means the string is lost.', panels: [draw(m, {})] }
  if (op === 'prefix') {
    const out = [first]
    const ring = new Set(m.accept)
    for (const s of m.states) {
      if (m.accept.includes(s.id)) continue
      ring.add(s.id)
      out.push({ title: `State ${s.id} can still finish`, text: `From ${s.id} some ending leads to a double ring. So whatever brought us here is a prefix of a string in L.`, panels: [draw(m, { accept: [...ring], named: [s.id] })] })
    }
    out.push({ title: 'Every state that can still finish accepts', text: out.length > 1 ? 'No state and no arrow was added. Only the double rings changed.' : 'Every state shown already accepts: a prefix of a string in L is again in L.', result: 'Prefix(L) is regular.', panels: [draw(m, { accept: [...ring] })] })
    return out
  }
  if (op === 'suffix' || op === 'reversal') {
    const e = edited(m, op)
    const old = m.states.map((s) => s.id)
    const arcs = m.states.flatMap((s) => m.alphabet.flatMap((c) => targets(m, s.id, c).map((t) => (op === 'suffix' ? `${s.id}|${c}|${t}` : `${t}|${c}|${s.id}`))))
    const eps = targets(e, 'N', EPS).map((t) => `N|${EPS}|${t}`)
    if (op === 'suffix')
      return [
        first,
        { title: 'A suffix may start anywhere', text: 'The missing front of the string could have brought us to any state. So a new start state guesses which one, with ε moves.', panels: [draw(e, { states: [...old, 'N'], arcs: [...arcs, ...eps], named: ['N'] })] },
        { title: 'The double rings stay', text: 'A suffix ends where the whole string ends. The result is an NFA, and every NFA has a DFA.', result: 'Suffix(L) is regular.', panels: [draw(e, {})] },
      ]
    return [
      first,
      { title: 'Turn every arrow round', text: 'A string read backwards walks the same path from its end to its start.', panels: [draw(e, { states: old, arcs, accept: [] })] },
      { title: 'Swap the two ends', text: `The old start ${m.start} becomes the accepting state. A new start state goes by ε to ${m.accept.length > 1 ? 'every old accepting state' : `the old accepting state ${m.accept[0]}`}.`, result: 'The reversal of L is regular.', panels: [draw(e, {})] },
    ]
  }
  if (op === 'half') {
    const at: string[][] = [[m.start]]
    for (const c of u) at.push([...new Set(at[at.length - 1].flatMap((q) => targets(m, q, c)))])
    const out: PatternFrame[] = at.map((qs, k) => {
      const rings = finishIn(m, k)
      return {
        title: k ? `Read ${u[k - 1]}: ${qs.length ? `now in ${qs[0]}` : 'the string is lost'}` : `Start in ${m.start}`,
        text: k ? `Double rings move back one arrow: states that finish in exactly ${k} more ${k === 1 ? 'symbol' : 'symbols'} (${list(rings)}).` : 'Double rings show the states that finish in 0 more symbols: the accepting states.',
        panels: [draw(m, { active: qs, accept: rings, tape: { cells: [...u], read: k } })],
      }
    })
    const ok = at[u.length].some((q) => finishIn(m, u.length).includes(q))
    out.push({
      title: ok ? 'We stand on a double ring' : 'We do not stand on a double ring',
      text: ok ? `Some v of the same length ${u.length} completes ${say(u)} to a string in L.` : `No v of length ${u.length} completes ${say(u)} to a string in L.`,
      result: `${say(u)} is ${ok ? '' : 'not '}in half(L). A state plus a set of rings is finite memory, so half(L) is regular.`,
      panels: [draw(m, { active: at[u.length], accept: finishIn(m, u.length), tape: { cells: [...u], read: u.length }, verdict: ok ? 'accept' : 'reject' })],
    })
    return out
  }
  const size = Math.max(...repeat.map((w) => 2 * w.length))
  const rows = (k: number): Panel[] => repeat.map((w, i) => ({ kind: 'string', cells: i < k ? w + w : '', size, lanes: 1, spans: i < k ? [{ from: 0, to: w.length, label: 'w' }, { from: w.length, to: 2 * w.length, label: 'w again' }] : [] }))
  return [
    ...repeat.map((w, i) => ({ title: `w = ${w}`, text: repeatRegular ? 'The second half is the same block again, so nothing new has to be remembered.' : i ? 'A longer first half leaves more to remember: the second half must repeat it exactly.' : 'When the first half ends, the machine must know the whole of w.', panels: rows(i + 1) })),
    repeatRegular
      ? { title: 'Here nothing grows', text: 'ww is some number of blocks aab, written twice: (aabaab)*. This L happens to be harmless.', result: 'Regular for this L. Try another L.', panels: rows(repeat.length) }
      : { title: 'There is nothing to edit', text: 'The first half can be as long as it likes, and a machine has a fixed number of states.', result: 'repeat(L) is not regular for this L.', panels: rows(repeat.length) },
  ]
}

/* ------------------------------------------ closure: P, Q and the rest */

export function regionFrames(own: string): PatternFrame[] {
  const place = (w: string): 'in' | 'ring' | 'out' => (languageOf('anbn').test(w) ? 'in' : /^a*b*$/.test(w) ? 'ring' : 'out')
  const strings = [...new Set(['aabb', 'aab', 'ba', ...(own ? [own] : [])])].map((w) => ({ w, at: place(w) }))
  const frame = (title: string, shade: ('in' | 'ring' | 'out')[], text: string, regular?: boolean): PatternFrame => ({
    title,
    text,
    result: regular === undefined ? undefined : regular ? 'Always regular.' : 'Not regular here, so not always.',
    panels: [{ kind: 'regions', outer: 'P = a*b*', inner: 'Q = aⁿbⁿ', shade, strings }],
  })
  return [
    frame('Q sits inside P', [], own ? `${own} lies ${place(own) === 'in' ? 'in Q' : place(own) === 'ring' ? 'in P but not in Q' : 'outside P'}.` : 'P is regular. Q is context-free, and every string of Q is also in P.'),
    frame('P ∩ Q', ['in'], 'Q is inside P, so the common part is just Q.', false),
    frame('P ∪ Q', ['in', 'ring'], 'Q adds nothing new, so the union is just P.', true),
    frame('P − Q', ['ring'], 'If this were regular, P minus it would be regular too. But that is Q.', false),
    frame('Everything outside Q', ['ring', 'out'], 'If this were regular, its complement Q would be regular.', false),
    frame('Everything outside P', ['out'], 'Q plays no part. The complement of a regular language is regular.', true),
  ]
}

/* --------------------------------------------- patterns: a fixed limit */

/** The DFA (dead state left out) for aⁿbⁿ with 1 ≤ n ≤ most, and the steps that build it. */
export function limitMachine(most: number): { machine: Machine; steps: BuildStep[] } {
  const a = (i: number) => `a${i}`
  const b = (i: number) => `b${i}`
  const n = Array.from({ length: most }, (_, i) => i + 1)
  const delta: Machine['delta'] = { [a(0)]: { a: a(1) } }
  for (const i of n) {
    delta[a(i)] = { ...(i < most ? { a: a(i + 1) } : {}), b: b(i - 1) }
    delta[b(i - 1)] = i > 1 ? { b: b(i - 2) } : {}
  }
  const machine: Machine = {
    alphabet: ['a', 'b'],
    start: a(0),
    accept: [b(0)],
    states: [...[0, ...n].map((i) => ({ id: a(i), label: i ? `${i}a` : 'ε', at: [i * 1.25, 0] as [number, number] })), ...n.map((i) => ({ id: b(i - 1), label: i > 1 ? `${i - 1} left` : 'done', at: [i * 1.25, 1.25] as [number, number] }))],
    delta,
  }
  const steps: BuildStep[] = [
    { title: 'Count the a’s', text: `n is at most ${most}, so ${plural(most + 1, 'state')} are enough to count them.`, states: [a(0), ...n.map(a)], arcs: [a(0), ...n.slice(0, -1).map(a)].map((q) => [q, 'a'] as [string, string]) },
    { title: 'Remember how many b’s are owed', text: 'The first b of each count leads to the b’s that are still missing.', states: n.map((i) => b(i - 1)), arcs: n.map((i) => [a(i), 'b'] as [string, string]) },
    { title: 'Pay them back one by one', text: `When none is left, accept. With the dead state: ${2 * most + 2} states.`, arcs: n.slice(1).map((i) => [b(i - 1), 'b'] as [string, string]), accept: [b(0)] },
  ]
  return { machine, steps }
}
export function limitFrames(most: number): PatternFrame[] {
  const { machine, steps } = limitMachine(most)
  return [
    ...buildFrames(machine, steps).map((f) => ({ title: f.title, text: f.text, panels: [{ kind: 'machine' as const, machine, frame: f }] })),
    { title: 'Raise the limit and it only gets longer', text: `Limit N needs 2N + 2 states. For N = 1,000,000 that is 2,000,002: huge, but finite.`, result: 'With a limit: regular. Without one, the row of a’s never ends.', panels: [{ kind: 'machine', machine, frame: { title: '' } }] },
  ]
}

/* ------------------------------------------ patterns: the memory meter */

export type Meter = 'owed' | 'mod3' | 'order'
export const METERS: Record<Meter, { name: string; label: string; at: (w: string) => number; regular: boolean }> = {
  owed: { name: 'aⁿbⁿ', label: 'b’s still owed', at: (w) => Math.max(0, count(w, 'a') - count(w, 'b')), regular: false },
  mod3: { name: 'a’s divisible by 3', label: 'a’s, remainder by 3', at: (w) => count(w, 'a') % 3, regular: true },
  order: { name: 'a’s, then b’s', label: 'has a b come yet? (1 = yes)', at: (w) => (w.includes('b') ? 1 : 0), regular: true },
}
export function meterFrames(meter: Meter, w: string, room: number): PatternFrame[] {
  const m = METERS[meter]
  const values = Array.from({ length: w.length + 1 }, (_, i) => m.at(w.slice(0, i)))
  const high = Math.max(room, ...values, 3)
  const over = values.findIndex((v) => v >= room)
  const panels = (k: number): Panel[] => [
    { kind: 'string', name: 'Input', cells: w, read: k },
    { kind: 'plot', name: m.label, values: values.slice(0, k + 1), length: w.length, low: 0, high, band: [0, room - 1], note: `${plural(room, 'memory state')}: 0 to ${room - 1}` },
  ]
  const out: PatternFrame[] = values.map((v, k) => ({
    title: k ? `Read ${w[k - 1]}: ${v}` : 'Nothing read yet: 0',
    text: over >= 0 && k >= over ? (k === over ? `The machine has room for ${room} values, and ${v} is one too many. Two different counts must now share a state.` : 'The machine has already mixed up two counts, so its answer cannot be trusted.') : k === 0 ? 'The meter shows the one number that has to be remembered.' : 'Still inside the memory.',
    panels: panels(k),
  }))
  out.push({
    title: over >= 0 ? 'This machine is too small' : 'The memory was enough',
    text: m.regular ? `The meter never passes ${meter === 'mod3' ? 2 : 1}, for any string. ${meter === 'mod3' ? 'Three states' : 'Two states (and a dead one)'} do the job.` : over >= 0 ? 'Add states and try again: one more a than states breaks every machine.' : `Enough for this string. Now try ${room} a’s: the meter has no limit.`,
    result: m.regular ? 'Regular: the meter has a ceiling.' : 'Not regular: the meter has no ceiling.',
    panels: panels(w.length),
  })
  return out
}

/* ---------------------------- patterns: every prefix, or only the end */

export function bandFrames(w: string, limit = 2): PatternFrame[] {
  const values = Array.from({ length: w.length + 1 }, (_, i) => count(w.slice(0, i), '0') - count(w.slice(0, i), '1'))
  const top = Math.max(limit + 1, ...values.map(Math.abs))
  const left = values.findIndex((v) => Math.abs(v) > limit)
  const end = values[w.length]
  const panels = (k: number, done: boolean): Panel[] => {
    const dead = left >= 0 && k >= left
    return [
      { kind: 'string', name: 'Input', cells: w, read: k },
      { kind: 'plot', name: '0s minus 1s', values: values.slice(0, k + 1), length: w.length, low: -top, high: top, band: [-limit, limit], note: `the band: −${limit} to ${limit}` },
      {
        kind: 'facts',
        items: [
          { label: `At most ${limit} apart at every prefix`, value: dead ? 'dead since the band was left' : done ? 'accepted' : 'alive', verdict: dead ? 'no' : done ? 'yes' : undefined },
          { label: `At most ${limit} apart at the end`, value: done ? (Math.abs(end) <= limit ? 'accepted' : 'rejected') : 'must keep the exact number', verdict: done ? yes(Math.abs(end) <= limit) : undefined },
        ],
      },
    ]
  }
  const out: PatternFrame[] = values.map((v, k) => ({
    title: k ? `Read ${w[k - 1]}: difference ${v}`.replace('-', '−') : 'Start: difference 0',
    text: k === left ? 'Outside the band. The first language is lost for good. The second may still come back.' : left >= 0 && k > left ? 'Only the second language still cares, and it has to know exactly how far away it is.' : 'Inside the band: five values are possible.',
    panels: panels(k, false),
  }))
  out.push({ title: 'One needs six states, the other needs endless memory', text: 'With a check at every prefix, five values and a dead state are enough. With a check only at the end, the difference can wander off without limit.', result: 'Every prefix: regular. Only the end: not regular.', panels: panels(w.length, true) })
  return out
}

/* -------------------------------------- patterns: a middle that grows */

export const FORMS: Record<Form, { name: string; parts: string }> = { wxwR: { name: 'w x wᴿ', parts: 'wᴿ' }, wxw: { name: 'w x w', parts: 'w' }, xwwR: { name: 'x w wᴿ', parts: 'wᴿ' } }
function split(form: Form, s: string, k: number): Span[] {
  const n = s.length
  if (form === 'xwwR') return [{ from: 0, to: n - 2 * k, label: 'x' }, { from: n - 2 * k, to: n - k, label: 'w', hot: true }, { from: n - k, to: n, label: 'wᴿ', hot: true }]
  return [{ from: 0, to: k, label: 'w', hot: true }, { from: k, to: n - k, label: 'x' }, { from: n - k, to: n, label: FORMS[form].parts, hot: true }]
}
/** Positions that spoil the split with |w| = k. */
function clash(form: Form, s: string, k: number): number[] {
  const n = s.length
  for (let i = 0; i < k; i++) {
    const [p, q] = form === 'wxw' ? [i, n - k + i] : form === 'wxwR' ? [i, n - 1 - i] : [n - 2 * k + i, n - 1 - i]
    if (s[p] !== s[q]) return [p, q]
  }
  return []
}
export function swallowFrames(form: Form, s: string): PatternFrame[] {
  const row = (k: number, bad: number[] = [], verdict?: Verdict): Panel[] => [{ kind: 'string', cells: s, spans: k ? split(form, s, k) : [], bad, verdict, lanes: 1 }]
  const all = widths(form, s)
  const { name } = FORMS[form]
  const wanted = form === 'wxwR' ? 'The rule is “same first and last letter, at least 3 letters”.' : ''
  if (!all.length) {
    const bad = s.length >= 3 ? clash(form, s, 1) : []
    return [
      { title: `Is ${say(s)} of the form ${name}?`, text: 'Neither w nor x may be empty.', panels: row(0) },
      { title: 'Even one letter does not fit', text: s.length < 3 ? 'At least three letters are needed.' : form === 'wxwR' ? `The first and the last letter differ. ${wanted}` : 'No split works for any length of w.', result: `${say(s)} is not in the language.`, panels: row(0, bad, 'no') },
    ]
  }
  const top = all[0]
  const out: PatternFrame[] = [{ title: `Is ${s} of the form ${name}?`, text: 'Neither w nor x may be empty. Try the longest w first.', panels: row(0) }, { title: `It fits with w = ${form === 'xwwR' ? s.slice(-2 * top, -top) : s.slice(0, top)}`, text: 'Now try to shorten w by one letter, so that x takes the letters it loses.', panels: row(top) }]
  for (let k = top - 1; k >= 1; k--) {
    const ok = fits(form, s, k)
    out.push({ title: ok ? `|w| = ${k} fits too` : `|w| = ${k} does not fit`, text: ok ? (form === 'wxwR' ? 'x swallowed one letter at each end, and the rest still mirrors.' : 'This string is lucky: the shorter split works as well.') : 'The marked letters should be equal, and they are not.', panels: row(k, clash(form, s, k)) })
  }
  const smallest = all[all.length - 1]
  out.push(
    form === 'wxwR'
      ? { title: 'One letter is always enough', text: wanted, result: 'Regular: a(a+b)⁺a + b(a+b)⁺b.', panels: row(1, [], 'yes') }
      : { title: smallest === 1 ? 'This string can shrink, but others cannot' : `This string needs |w| = ${smallest}`, text: form === 'wxw' ? 'For abbbab only w = ab fits, and longer strings need longer w. So all of w has to be remembered.' : 'w and wᴿ must touch at the end of the string, so x cannot swallow the middle letters.', result: 'Not regular: w cannot be shortened in general.', panels: row(smallest, [], 'yes') },
  )
  return out
}

/* ----------------------------------- patterns: two patterns, counted */

export type Pair = '110,011' | '10,01' | '000,111'
export function pairFrames(pair: Pair, s: string): PatternFrame[] {
  const [f, g] = pair.split(',')
  const at = (i: number) => (s.startsWith(f, i) ? f : s.startsWith(g, i) ? g : '')
  const hits = [...s].flatMap((_, i) => (at(i) ? [{ i, p: at(i) }] : []))
  const diff = (n: number) => found(s.slice(0, n), f) - found(s.slice(0, n), g)
  const values = Array.from({ length: s.length + 1 }, (_, i) => diff(i))
  const bound = pair !== '000,111'
  const top = Math.max(2, ...values.map(Math.abs))
  const panels = (k: number, upto: number, done = false): Panel[] => [
    { kind: 'string', cells: s, hot: k && !done ? [hits[k - 1].i, hits[k - 1].i + f.length] : undefined, marks: [f, g].map((name) => ({ name, at: hits.slice(0, k).filter((h) => h.p === name).map((h) => h.i), hot: k && !done && hits[k - 1].p === name ? hits[k - 1].i : undefined })) },
    { kind: 'plot', name: `count of ${f} minus count of ${g}`, values: values.slice(0, upto + 1), length: s.length, low: -top, high: top, band: bound ? [-1, 1] : undefined },
  ]
  const out: PatternFrame[] = [{ title: `Mark every ${f} and every ${g}`, text: 'A dot stands under the symbol where the pattern begins.', panels: panels(0, 0) }]
  hits.forEach((h, k) => {
    const end = h.i + f.length
    out.push({ title: `${h.p} found`, text: `Difference: ${String(diff(end)).replace('-', '−')}.${k && bound && hits[k - 1].p !== h.p ? ' The two patterns take turns.' : ''}${k && !bound && hits[k - 1].p === h.p ? ' The same pattern again, with nothing in between.' : ''}`, panels: panels(k + 1, end) })
  })
  out.push(
    bound
      ? { title: 'They must take turns', text: pair === '110,011' ? '110 ends a block of 1s and 011 begins one. Between two endings there is always a beginning.' : '10 leaves the 1s and 01 comes back. You cannot leave twice without coming back.', result: 'The difference is only −1, 0 or 1: regular.', panels: panels(hits.length, s.length, true) }
      : { title: 'Nothing forces them to take turns', text: 'A long block of 0s gives as many 000s as you like before the first 111.', result: 'The difference has no limit: not regular.', panels: panels(hits.length, s.length, true) },
  )
  return out
}

/* ---------------------------------------- patterns: binary and unary */

export type Numbers = 'powers' | 'threes'
export function numberFrames(kind: Numbers): PatternFrame[] {
  const ns = kind === 'powers' ? [1, 2, 4, 8, 16, 32] : [3, 6, 9, 12, 15, 18]
  const rows = (k: number): Panel[] => [
    ...ns.map((n, i): Panel => ({ kind: 'string', name: String(n), cells: i < k ? n.toString(2) : '', size: 6 })),
    { kind: 'dots', name: 'Unary: the length itself', upto: 34, lit: ns.slice(0, k), hot: ns[k - 1], note: k > 1 ? `last gap: ${ns[k - 1] - ns[k - 2]}` : 'last gap: none yet' },
  ]
  const powers = kind === 'powers'
  return [
    ...ns.map((n, i) => ({ title: `${n}: binary ${n.toString(2)}, unary a string of length ${n}`, text: i ? (powers ? `Binary gains one 0. In unary the gap grows to ${n - ns[i - 1]}.` : 'In unary the gap is 3 again.') : 'The same number, written in two ways.', panels: rows(i + 1) })),
    powers
      ? { title: 'Two ways to write it, two answers', text: 'Binary is 10*, a DFA with 3 states. In unary a DFA ends in a loop, so its gaps repeat. Here they keep growing.', result: 'Powers of 2: regular in binary, not regular in unary.', panels: rows(6) }
      : { title: 'Equal gaps fit a loop', text: 'Keep the remainder by 3, in binary or in unary. Three states either way.', result: 'Multiples of 3: regular in both.', panels: rows(6) },
  ]
}

/* --------------------------------------------- the pumping lemma game */

const some = (n: number, c: string) => (n === 1 ? `1 ${c}` : `${n || 'no'} ${c}’s`)
const letters = (w: string, c: string) => some(count(w, c), c)
/** What went wrong with a pumped string, in the language's own terms. */
export function why(id: LanguageId, w: string): string {
  if (id === 'anbn') return `${letters(w, 'a')} and ${letters(w, 'b')}`
  if (id === 'squares') return `length ${w.length} is not a square`
  if (id === 'fewer-a') return `${letters(w, 'a')} and ${letters(w, 'b')}`
  if (id === 'powers') return `length ${w.length} is not a power of 2`
  if (id === 'ww') return `${some(w.indexOf('b'), 'a')} before the first b, ${w.length - 2 - w.indexOf('b')} before the second`
  if (id === 'palindromes') return `${some(w.indexOf('b'), 'a')} before the b, ${w.length - 1 - w.indexOf('b')} after`
  return `length ${w.length} is odd`
}
export const spansOf = (w: string, c: Cut): Span[] => [...(c.x ? [{ from: 0, to: c.x, label: 'x' }] : []), { from: c.x, to: c.x + c.y, label: 'y', hot: true }, ...(c.x + c.y < w.length ? [{ from: c.x + c.y, to: w.length, label: 'z' }] : [])]
/** The pumped string's parts: every copy of y is marked. */
export const pumpedSpans = (w: string, c: Cut, i: number): Span[] => [
  ...(c.x ? [{ from: 0, to: c.x, label: 'x' }] : []),
  ...Array.from({ length: i }, (_, k) => ({ from: c.x + k * c.y, to: c.x + (k + 1) * c.y, label: 'y', hot: true })),
  ...(c.x + c.y < w.length ? [{ from: c.x + i * c.y, to: w.length + (i - 1) * c.y, label: 'z' }] : []),
]
export function gameFrames(id: LanguageId, p: number): PatternFrame[] {
  const s = pick(id, p)
  const { test } = languageOf(id)
  const list = cuts(s, p)
  const size = Math.max(s.length + p, 1)
  const board = (c?: Cut, i?: number): Panel[] => [
    { kind: 'string', name: 's', cells: s, spans: c ? spansOf(s, c) : [], lanes: 1, size },
    { kind: 'string', name: c ? `i = ${i}` : ' ', cells: c ? pump(s, c, i!) : '', spans: c ? pumpedSpans(s, c, i!) : [], lanes: 1, size, verdict: c ? yes(test(pump(s, c, i!))) : undefined },
  ]
  const out: PatternFrame[] = [{ title: `The opponent says p = ${p}. You pick s`, text: `s is in the language and has at least ${p} symbols. The cut must keep xy inside the first ${p}.`, panels: board() }]
  let saved: Cut | null = null
  for (const c of list) {
    const i = breaksAt(test, s, c)
    if (i === null) saved = saved ?? c
    out.push({
      title: `Cut: x has ${c.x}, y has ${c.y}`,
      text: i === null ? 'Remove y or repeat it: the string always stays in the language.' : `${i ? 'Write y twice' : 'Remove y'}: ${why(id, pump(s, c, i))}. Out of the language.`,
      panels: board(c, i ?? 2),
    })
    if (i === null) break
  }
  out.push(
    saved
      ? { title: 'This cut survives, so nothing is proved', text: 'The opponent has a good answer. That is what must happen for a regular language.', result: 'You cannot win this game: the language is regular.', panels: board(saved, 2) }
      : { title: `All ${list.length} cuts break`, text: 'The same pick works for every p, so no pumping length exists.', result: 'You win: the language is not regular.', panels: board(list[list.length - 1], breaksAt(test, s, list[list.length - 1])!) },
  )
  return out
}

/* ------------------------------------------ the smallest pumping length */

export interface Loop {
  letter: string
  first: number
  loop: number
}
export const DOTS = 30
export function lengthFrames(loops: Loop[], p: number): PatternFrame[] {
  const lits = loops.map((l) => Array.from({ length: DOTS + 1 }, (_, n) => n).filter((n) => n >= l.first && (n - l.first) % l.loop === 0))
  const fail = loops.map((l) => failsAt(l.first, l.loop, p))
  const row = (i: number, hot?: number, bad?: number): Panel => ({ kind: 'dots', name: `Lengths made of ${loops[i].letter}’s`, upto: DOTS, lit: lits[i], hot, bad, from: p, note: `loop of ${loops[i].loop}` })
  const least = Math.max(...loops.map((l) => smallestLength(l.first, l.loop)))
  const out: PatternFrame[] = [{ title: `Try p = ${p}`, text: `Every string of length ${p} or more must allow a cut: some y of at most ${plural(p, 'symbol')} that can be removed and repeated.`, panels: loops.map((_, i) => row(i)) }]
  loops.forEach((l, i) => {
    const n = fail[i]
    const from = lits[i].find((x) => x >= p) ?? l.first
    out.push({
      title: `The ${l.letter}’s: ${n === null ? 'every long string can lose a loop' : `length ${n} is stuck`}`,
      text: n === null ? `Take y = ${some(l.loop, l.letter)}. From length ${from} on, removing y lands on a shorter length of the language.` : n === l.first ? `${n} is the shortest length. Remove anything and you land on a length that is not in the language.` : `Only a whole loop of ${l.loop} can be removed, but y may have at most ${plural(p, 'symbol')}.`,
      panels: loops.map((_, j) => row(j, i === j && n === null ? from : undefined, j <= i ? (fail[j] ?? undefined) : undefined)),
    })
  })
  const ok = fail.every((f) => f === null)
  out.push({ title: ok ? `p = ${p} works` : `p = ${p} does not work`, text: ok && p > least ? `A smaller one works too: the smallest is ${least}. Every larger p also works.` : ok ? `And ${p - 1} does not, so this is the smallest.` : 'One stuck string is enough to rule p out. Try a larger p.', result: `Smallest pumping length: ${least}.`, panels: loops.map((_, j) => row(j, undefined, fail[j] ?? undefined)) })
  return out
}

/* --------------------------------------- passing the lemma proves nothing */

/** The opponent's saving cut in the tricky language, for p = 2. */
export function savingCut(w: string): Cut {
  return { x: 0, y: w.startsWith('aa') && !w.startsWith('aaa') ? 2 : 1 }
}
export function surviveFrames(w: string): PatternFrame[] {
  const { test } = languageOf('tricky')
  const size = Math.max(9, w.length + 2)
  if (!test(w)) return [{ title: `${say(w)} is not in the language`, text: 'With exactly one a, the numbers of b’s and c’s must be equal. Pick a string of the language.', panels: [{ kind: 'string', name: 's', cells: w, size, lanes: 1, verdict: 'no' }] }]
  if (w.length < 2) return [{ title: `${say(w)} is too short to be tested`, text: 'With p = 2 the lemma only speaks about strings of length 2 or more. Pick a longer one.', panels: [{ kind: 'string', name: 's', cells: w, size, lanes: 1 }] }]
  const c = savingCut(w)
  const row = (i: number, on: boolean): Panel => ({ kind: 'string', name: `i = ${i}`, cells: on ? pump(w, c, i) : '', spans: on ? pumpedSpans(w, c, i) : [], lanes: 1, size, verdict: on ? yes(test(pump(w, c, i))) : undefined })
  const panels = (k: number): Panel[] => [{ kind: 'string', name: 's', cells: w, spans: k ? spansOf(w, c) : [], lanes: 1, size }, row(0, k > 1), row(2, k > 2)]
  const y = w.slice(0, c.y)
  return [
    { title: `You pick ${w}`, text: 'The opponent has p = 2, so y must lie in the first two symbols.', panels: panels(0) },
    { title: `The opponent takes y = ${y}`, text: y === 'aa' ? 'Removing only one a would leave exactly one, and that forces equal b’s and c’s. So both go.' : 'The first symbol alone is enough.', panels: panels(1) },
    { title: 'Remove y: still in the language', text: count(w, 'a') && !pump(w, c, 0).startsWith('a') ? 'No a is left, so b’s and c’s are free.' : 'The rule about one a is not touched.', panels: panels(2) },
    { title: 'Repeat y: still in the language', text: 'The opponent survives this round, and every other round.', panels: panels(3) },
    { title: 'Yet the language is not regular', text: 'After abbb the machine must know the number of b’s, because only ccc may follow. The same holds for every number of b’s.', result: 'Passing the lemma never proves “regular”.', panels: panels(3) },
  ]
}

/* --------------------------------------------------- Myhill–Nerode: bins */

export function binFrames(id: LanguageId, own: string): PatternFrame[] {
  const { test, alphabet } = languageOf(id)
  const list = [...new Set([...words(alphabet, 2), ...(own ? [own] : [])])]
  const bins: { name: string; items: string[] }[] = []
  const slots = list.length - 2
  const out: PatternFrame[] = []
  for (const w of list) {
    const tests = bins.map((b) => separator(test, alphabet, b.items[0], w))
    const home = tests.findIndex((z) => z === null)
    const hot = home < 0 ? bins.length : home
    if (home < 0) bins.push({ name: `Class of ${say(w)}`, items: [w] })
    else bins[home].items.push(w)
    const z = tests[tests.length - 1]
    const last = bins[home < 0 ? bins.length - 2 : home]
    out.push({
      title: home < 0 ? (bins.length === 1 ? 'ε opens the first bin' : `${w} opens a new bin`) : `${w} joins ${say(bins[home].items[0])}`,
      text: bins.length === 1 && home < 0 ? 'Every string goes in a bin. Two strings share a bin when no ending ever separates them.' : home < 0 ? `Test ending ${say(z!)}: ${say(last.items[0] + z)} is ${test(last.items[0] + z) ? 'in' : 'out'}, ${say(w + z)} is ${test(w + z) ? 'in' : 'out'}.${bins.length > 2 ? ' The other bins are separated in the same way.' : ''}` : `Whatever you add, ${say(bins[home].items[0])} and ${w} always get the same answer.`,
      panels: [{ kind: 'bins', bins: bins.map((b) => ({ ...b, items: [...b.items] })), hot, fresh: w, slots }],
    })
  }
  out.push({ title: `${plural(bins.length, 'bin')}, and no string opens another`, text: 'Each bin is one state of the smallest DFA. Adding a symbol moves a string to another bin: that is the arrow.', result: `The smallest DFA has ${bins.length} states.`, panels: [{ kind: 'bins', bins, hot: -1, slots }] })
  return out
}

/** Rows aⁱ against endings bʲ: equal rows share a bin. */
export function gridFrames(id: LanguageId): PatternFrame[] {
  const { test, name } = languageOf(id)
  const n = 6
  const rows = Array.from({ length: n }, (_, i) => 'a'.repeat(i))
  const cols = Array.from({ length: n }, (_, j) => 'b'.repeat(j))
  const cells = rows.map((x) => cols.map((z) => test(x + z)))
  const keys: string[] = []
  const bins = cells.map((r) => {
    const k = r.join()
    if (!keys.includes(k)) keys.push(k)
    return keys.indexOf(k) + 1
  })
  const panel = (k: number, hot: number): Panel => ({ kind: 'grid', rows: rows.slice(0, k), cols, cells: cells.slice(0, k), bins: bins.slice(0, k), hot, slots: n })
  const out: PatternFrame[] = rows.map((x, i) => {
    const old = bins.indexOf(bins[i]) < i
    const other = i ? bins.findIndex((b) => b !== bins[i]) : -1
    const j = i && !old ? cells[i].findIndex((v, c) => v !== cells[i - 1][c]) : -1
    return {
      title: `${say(x)}: ${old ? `the same row as ${say(rows[bins.indexOf(bins[i])])}` : 'a new row, a new bin'}`,
      text: i === 0 ? `A mark means: string plus ending is in ${name}.` : old ? 'No ending separates them, so they share a bin.' : `Ending ${say(cols[j])} separates it from ${say(rows[i - 1])}.${other >= 0 && i > 1 ? ' It differs from every row above.' : ''}`,
      panels: [panel(i + 1, i)],
    }
  })
  const endless = keys.length === n
  out.push(
    endless
      ? { title: 'Every row is new, for ever', text: 'Take aⁱ and aʲ with i smaller than j. Some ending of b’s is right for one and wrong for the other.', result: 'Endless bins: no DFA, so not regular.', panels: [panel(n, -1)] }
      : { title: `The rows repeat: ${keys.length} bins`, text: 'After three rows nothing new appears. Strings with b’s add a few more bins, but never an endless number.', result: 'A finite number of bins: regular.', panels: [panel(n, -1)] },
  )
  return out
}

/* -------------------------------------- shortcuts: make it simpler first */

export type Sieve = 'equal' | 'unequal' | 'double' | 'palindromes' | 'more'
const FEW = [...words(['a', 'b'], 3), 'aabb', 'abab', 'abba', 'bbaa']
const isAb = (w: string) => /^a*b*$/.test(w)
export const SIEVES: Record<Sieve, { name: string; test: (w: string) => boolean; flip?: string; by: string; keep: (w: string) => boolean; left: string }> = {
  equal: { name: 'as many a’s as b’s', test: (w) => count(w, 'a') === count(w, 'b'), by: 'a*b*', keep: isAb, left: 'aⁿbⁿ' },
  unequal: { name: 'aⁿbᵐ with n ≠ m', test: (w) => isAb(w) && !languageOf('anbn').test(w), flip: 'not of the form aⁿbᵐ with n ≠ m', by: 'a*b*', keep: isAb, left: 'aⁿbⁿ' },
  double: { name: 'ww', test: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), by: 'a*ba*b', keep: (w) => /^a*ba*b$/.test(w), left: 'aⁿbaⁿb' },
  palindromes: { name: 'palindromes', test: (w) => w === reverse(w), by: 'a*ba*', keep: (w) => /^a*ba*$/.test(w), left: 'aⁿbaⁿ' },
  more: { name: 'more a’s than b’s', test: (w) => count(w, 'a') > count(w, 'b'), by: 'a*b*', keep: isAb, left: 'aⁿbᵐ with n > m' },
}
export function sieveFrames(id: Sieve): PatternFrame[] {
  const s = SIEVES[id]
  const chips = (name: string, test: (w: string) => boolean): Panel => ({ kind: 'chips', name, items: FEW, on: FEW.filter(test) })
  const now = s.flip ? (w: string) => !s.test(w) : s.test
  const first = chips(`L: ${s.name}`, s.test)
  const shown = s.flip ? chips('The complement of L', now) : first
  const sieve = chips(`The sieve: ${s.by}`, s.keep)
  const both = chips('In both', (w) => now(w) && s.keep(w))
  const none = (name: string) => chips(name, () => false)
  return [
    { title: 'Suppose L were regular', text: `L holds the strings ${{ equal: 'with as many a’s as b’s, in any order', unequal: s.name, double: 'of the form ww', palindromes: 'that read the same backwards', more: 'with more a’s than b’s, in any order' }[id]}. We look for a contradiction.`, panels: [first, none('The sieve'), none('In both')] },
    ...(s.flip ? [{ title: 'Take the complement', text: 'The complement of a regular language is regular, so this one would be regular too.', panels: [shown, none('The sieve'), none('In both')] }] : []),
    { title: `Pick a sieve: ${s.by}`, text: 'The sieve is a regular language that you choose. It should let only one simple shape through.', panels: [shown, sieve, none('In both')] },
    { title: `Only ${s.left} falls through`, text: 'The intersection of two regular languages is regular. So this one would have to be regular.', panels: [shown, sieve, both] },
    { title: 'But it is not', text: `${s.left} must remember n, and n has no limit. So L cannot be regular.`, result: 'Two safe steps and a language you know. No pumping needed.', panels: [shown, sieve, both] },
  ]
}

/* ------------------------------------ shortcuts: two hard ones together */

export type Mix = 'union' | 'intersection' | 'cover' | 'product' | 'star'
const isPrime = (n: number) => n > 1 && Array.from({ length: n }, (_, i) => i).slice(2).every((d) => n % d)
export const NON_SQUARES = Array.from({ length: 31 }, (_, n) => n).filter((n) => !Number.isInteger(Math.sqrt(n)))
export const PRIMES = Array.from({ length: 31 }, (_, n) => n).filter(isPrime)
export function mixFrames(op: Mix): PatternFrame[] {
  const facts = (names: string[], known: number): Panel => ({ kind: 'facts', items: names.map((label, i) => ({ label, value: i < known ? (i === names.length - 1 ? 'Regular' : 'Not regular') : '?', verdict: i < known ? yes(i === names.length - 1) : undefined })) })
  if (op === 'cover') {
    const chips = (name: string, test: (w: string) => boolean): Panel => ({ kind: 'chips', name, items: FEW, on: FEW.filter(test) })
    const less = (w: string) => isAb(w) && count(w, 'a') <= count(w, 'b')
    const more = (w: string) => isAb(w) && count(w, 'a') >= count(w, 'b')
    const names = ['A', 'B', 'A ∪ B']
    const off = () => false
    return [
      { title: 'A is aⁿbᵐ with n ≤ m', text: 'Not regular: the machine must remember n.', panels: [chips('A: n ≤ m', less), chips('B', off), chips('A ∪ B', off), facts(names, 1)] },
      { title: 'B is aⁿbᵐ with n ≥ m', text: 'Not regular for the same reason.', panels: [chips('A: n ≤ m', less), chips('B: n ≥ m', more), chips('A ∪ B', off), facts(names, 2)] },
      { title: 'Every pair n, m is in one of them', text: 'For any two numbers, n ≤ m or n ≥ m. So no string of a*b* is left out.', result: 'A ∪ B = a*b*: regular.', panels: [chips('A: n ≤ m', less), chips('B: n ≥ m', more), chips('A ∪ B', isAb), facts(names, 3)] },
    ]
  }
  if (op === 'union' || op === 'intersection') {
    const union = op === 'union'
    const a = languageOf('anbn').test
    const b = union ? (w: string) => !a(w) : (w: string) => a(reverse(w))
    const both = (w: string) => (union ? a(w) || b(w) : a(w) && b(w))
    const chips = (name: string, test: (w: string) => boolean): Panel => ({ kind: 'chips', name, items: FEW, on: FEW.filter(test) })
    const nameB = union ? 'B: everything except aⁿbⁿ' : 'B: bⁿaⁿ'
    const sign = union ? 'A ∪ B' : 'A ∩ B'
    const names = ['A', 'B', sign]
    const off = () => false
    return [
      { title: 'A is aⁿbⁿ', text: 'Not regular: n must be remembered.', panels: [chips('A: aⁿbⁿ', a), chips('B', off), chips(sign, off), facts(names, 1)] },
      { title: union ? 'B is its complement' : 'B is bⁿaⁿ', text: union ? 'Not regular either: a complement is regular only when the language is.' : 'Not regular either: it is A read backwards.', panels: [chips('A: aⁿbⁿ', a), chips(nameB, b), chips(sign, off), facts(names, 2)] },
      { title: union ? 'Together they are everything' : 'They share only ε', text: union ? 'What one leaves out, the other brings in.' : 'A non-empty string of A starts with a, one of B starts with b.', result: union ? 'Two non-regular languages, and a regular union.' : 'Two non-regular languages, and a finite intersection.', panels: [chips('A: aⁿbⁿ', a), chips(nameB, b), chips(sign, both), facts(names, 3)] },
    ]
  }
  const star = op === 'star'
  const base = star ? PRIMES : NON_SQUARES
  const out = star ? starLengths(PRIMES, 30) : Array.from({ length: 31 }, (_, n) => n).filter((n) => base.some((x) => base.includes(n - x)))
  const dots = (name: string, lit: number[], hot?: number, note?: string): Panel => ({ kind: 'dots', name, upto: 30, lit, hot, note })
  const nameA = star ? 'A: aⁿ, n a prime' : 'A: aⁿ, n not a square'
  const sign = star ? 'A*' : 'A · A'
  const names = ['A', sign]
  const start = star ? 2 : 4
  return [
    { title: star ? 'A holds the prime lengths' : 'A leaves out the square lengths', text: star ? 'Not regular: the gaps between primes never settle into a fixed step.' : 'Not regular: if it were, its complement, the squares, would be regular too.', panels: [dots(nameA, base), dots(sign, []), facts(names, 1)] },
    { title: star ? 'Join strings of A' : 'Join two strings of A', text: star ? 'With 2 and 3 alone you reach 2, 3, 4, 5, 6 and every length after that.' : 'Lengths add up: 4 = 2 + 2, 5 = 2 + 3, 6 = 3 + 3, 7 = 2 + 5.', panels: [dots(nameA, base), dots(sign, out.filter((n) => n <= start + 4), start + 4), facts(names, 1)] },
    { title: star ? 'Only length 1 is missing' : 'Every length from 4 on is there', text: star ? 'So A* is ε + aaa*.' : 'For n from 4 on, n − 2 and n − 3 cannot both be squares. So one of them pairs with 2 or 3.', result: star ? 'The star made a simple language out of a hard one.' : 'A · A = aaaaa*: regular.', panels: [dots(nameA, base), dots(sign, out), facts(names, 2)] },
  ]
}

/* ------------------------------------- shortcuts: the star of one letter */

export type Lengths = '2,3' | '3,6' | '5,8' | '3,5,7' | '3,5' | '4,7' | '4,6' | '6,9' | '6,10,15'
export function tileFrames(id: Lengths): PatternFrame[] {
  const list = id.split(',').map(Number)
  const upto = 34
  const { step, states, lastGap } = starLoop(list)
  const dots = (lit: number[], hot?: number): Panel => ({ kind: 'dots', name: 'Lengths in the star', upto, lit, hot, note: step > 1 ? `common divisor ${step}` : 'no common divisor' })
  const out: PatternFrame[] = list.map((k, i) => {
    const part = list.slice(0, i + 1)
    return {
      title: i ? `Now with ${k} as well` : `Only blocks of ${k}`,
      text: i ? `Every sum of ${part.join(', ').replace(/, (\d+)$/, ' and $1')} lights up.` : `The multiples of ${k}, and 0 for ε.`,
      panels: [dots(starLengths(part, upto), k)],
    }
  })
  const lit = starLengths(list, upto)
  out.push(
    { title: lastGap === null ? 'There is no gap' : `The last gap is ${lastGap}`, text: lastGap === null ? `Every multiple of ${step} is there from the start.` : step > 1 ? `Every length is a multiple of ${step}. After ${lastGap}, all multiples of ${step} are there.` : `After ${lastGap}, every length is there.`, panels: [dots(lit, lastGap === null ? undefined : lastGap + step)] },
    { title: lastGap === null ? `Only a loop of ${step}` : `A tail, then a loop of ${step}`, text: lastGap === null ? 'The DFA only counts round the loop.' : `The DFA remembers the exact length up to the last gap, and then ${step > 1 ? `only the remainder by ${step}` : 'nothing at all'}.`, result: `Regular, with ${states} states.`, panels: [dots(lit)] },
  )
  return out
}

/* -------------------------------------- shortcuts: letters and quotients */

export type Letters = 'image' | 'preimage' | 'quotient'
const at = (id: string, x: number, y = 0, label?: string) => ({ id, label, at: [x, y] as [number, number] })
/** a*b, and its image under a → 01, b → 1. */
export const IMAGE = {
  from: { alphabet: ['a', 'b'], start: 'P', accept: ['Q'], states: [at('P', 0), at('Q', 1.6)], delta: { P: { a: 'P', b: 'Q' }, Q: {} } } as Machine,
  to: { alphabet: ['0', '1'], start: 'P', accept: ['Q'], states: [at('P', 0), at('Q', 1.6), at('m', 0, 1.4, 'new')], delta: { P: { 0: 'm', 1: 'Q' }, m: { 1: 'P' }, Q: {} } } as Machine,
  h: { a: '01', b: '1' } as Record<string, string>,
}
/** An even number of 1s, and its preimage under a → 01, b → 11. */
export const PREIMAGE = {
  from: { alphabet: ['0', '1'], start: 'E', accept: ['E'], states: [at('E', 0), at('O', 1.6)], delta: { E: { 0: 'E', 1: 'O' }, O: { 0: 'O', 1: 'E' } } } as Machine,
  to: { alphabet: ['a', 'b'], start: 'E', accept: ['E'], states: [at('E', 0), at('O', 1.6)], delta: { E: { a: 'O', b: 'E' }, O: { a: 'E', b: 'O' } } } as Machine,
  h: { a: '01', b: '11' } as Record<string, string>,
}
/** a*ba, divided on the right by a*: which states reach a double ring with a’s only? */
export const QUOTIENT = {
  from: { alphabet: ['a', 'b'], start: '0', accept: ['2'], states: [at('0', 0), at('1', 1.4), at('2', 2.8)], delta: { 0: { a: '0', b: '1' }, 1: { a: '2' }, 2: {} } } as Machine,
  accept: ['1', '2'],
}
export function letterFrames(op: Letters): PatternFrame[] {
  const draw = (machine: Machine, frame: Partial<MachineFrame> = {}): Panel => ({ kind: 'machine', machine, frame: { title: '', ...frame } })
  if (op === 'image')
    return [
      { title: 'A machine for L = a*b', text: 'The replacement is a → 01 and b → 1. Write h(L) for all strings you get.', panels: [draw(IMAGE.from)] },
      { title: 'Replace each arrow by its string', text: 'The arrow a becomes a path that reads 0 and then 1. The arrow b becomes one arrow 1.', panels: [draw(IMAGE.to, { named: ['m'] })] },
      { title: 'Nothing else changes', text: 'aab is accepted before, 01011 after. The paths may give an NFA, and that is fine.', result: 'h(L) = (01)*1 is regular.', panels: [draw(IMAGE.to)] },
    ]
  if (op === 'preimage')
    return [
      { title: 'A DFA over 0 and 1', text: 'It accepts an even number of 1s. We want all strings over a and b that land in it after a → 01, b → 11.', panels: [draw(PREIMAGE.from)] },
      { title: 'Where does 01 lead?', text: 'From E, 01 leads to O. From O, it leads to E. So draw a that way.', panels: [draw(PREIMAGE.to, { arcs: ['E|a|O', 'O|a|E'] })] },
      { title: 'Where does 11 lead?', text: '11 always leads back to the same state. So b is a loop on both.', panels: [draw(PREIMAGE.to)] },
      { title: 'Same states, new arrows', text: 'The new DFA reads one letter where the old one read a whole string.', result: 'The preimage is regular, and never needs more states.', panels: [draw(PREIMAGE.to)] },
    ]
  return [
    { title: 'A machine for L = a*ba', text: 'We may cut a string of R = a* off the end. Which beginnings are left?', panels: [draw(QUOTIENT.from)] },
    { title: 'State 2 finishes with ε', text: 'ε is in R, so what was accepted stays accepted.', panels: [draw(QUOTIENT.from, { named: ['2'] })] },
    { title: 'State 1 finishes with a', text: 'The string a is in R and leads from 1 to a double ring. So 1 accepts now.', panels: [draw(QUOTIENT.from, { accept: QUOTIENT.accept, named: ['1'] })] },
    { title: 'State 0 does not', text: 'From 0, a’s alone never leave 0. So 0 stays as it was.', result: 'L / R = a*b + a*ba. Only the double rings changed.', panels: [draw(QUOTIENT.from, { accept: QUOTIENT.accept })] },
  ]
}

/* ------------------------------------------ pumping: finite or infinite? */

export type Endless = 'useful' | 'lost' | 'unreachable'
export const ENDLESS: Record<Endless, { name: string; machine: Machine; loop: string; infinite: boolean }> = {
  useful: { name: 'Loop on the way', loop: '1', infinite: true, machine: { alphabet: ['a', 'b'], start: '0', accept: ['2'], states: [at('0', 0), at('1', 1.4), at('2', 2.8), { ...at('D', 1.4, 1.4, 'dead'), dead: true }], delta: { 0: { a: '1', b: 'D' }, 1: { a: '1', b: '2' }, 2: { a: 'D', b: 'D' }, D: { a: 'D', b: 'D' } } } },
  lost: { name: 'Loop in the dead state', loop: 'D', infinite: false, machine: { alphabet: ['a', 'b'], start: '0', accept: ['2'], states: [at('0', 0), at('1', 1.4), at('2', 2.8), { ...at('D', 1.4, 1.4, 'dead'), dead: true }], delta: { 0: { a: '1', b: 'D' }, 1: { a: 'D', b: '2' }, 2: { a: 'D', b: 'D' }, D: { a: 'D', b: 'D' } } } },
  unreachable: { name: 'Loop nobody reaches', loop: '3', infinite: false, machine: { alphabet: ['a', 'b'], start: '0', accept: ['2'], states: [at('0', 0), at('1', 1.4), at('2', 2.8), at('3', 2.8, 1.4), { ...at('D', 0.7, 1.4, 'dead'), dead: true }], delta: { 0: { a: '1', b: 'D' }, 1: { a: 'D', b: '2' }, 2: { a: 'D', b: 'D' }, 3: { a: '3', b: '2' }, D: { a: 'D', b: 'D' } } } },
}
/** States on some path from the start to an accepting state. */
export function usefulStates(m: Machine): string[] {
  const ids = m.states.map((s) => s.id)
  const next = (q: string) => m.alphabet.flatMap((c) => targets(m, q, c))
  const spread = (from: string[], step: (q: string) => string[]) => {
    const seen = new Set(from)
    for (const q of seen) for (const t of step(q)) seen.add(t)
    return seen
  }
  const reached = spread([m.start], next)
  const finishes = spread(m.accept, (q) => ids.filter((p) => next(p).includes(q)))
  return ids.filter((q) => reached.has(q) && finishes.has(q))
}
export function endlessFrames(id: Endless): PatternFrame[] {
  const { machine: m, loop, infinite } = ENDLESS[id]
  const useful = usefulStates(m)
  const draw = (frame: Partial<MachineFrame> = {}): Panel => ({ kind: 'machine', machine: m, frame: { title: '', ...frame } })
  const n = m.states.length
  const where = loop === 'D' ? 'the dead state' : `state ${loop}`
  return [
    { title: 'Does this DFA accept endlessly many strings?', text: 'Do not list strings. Look for a loop that an accepted string can use.', panels: [draw()] },
    { title: `Useful states: ${useful.join(', ')}`, text: 'A state is useful when the start leads to it and it can still reach a double ring.', panels: [draw({ active: useful })] },
    { title: `There is a loop at ${where}`, text: infinite ? 'It is useful: walk the loop as often as you like, then finish.' : loop === 'D' ? 'It is not useful: nothing gets out of the dead state.' : 'It is not useful: no string gets there from the start.', panels: [draw({ named: [loop] })] },
    { title: infinite ? 'A useful loop: infinite' : 'No useful loop: finite', text: infinite ? 'The language is aa*b.' : 'The language is only ab.', result: infinite ? `Infinite, so some accepted string has length ${n} to ${2 * n - 1}.` : `Finite, so no accepted string has length ${n} or more.`, panels: [draw({ active: useful })] },
  ]
}

/* ------------------------------- examples: endless starts, sets of lengths */

/** Starts against the endings that complete them: every row is new, so no DFA is large enough. */
export function rowsFrames(id: RowsId): PatternFrame[] {
  const { name, test, start, end } = ROWS[id]
  const n = 5
  const rows = Array.from({ length: n }, (_, i) => start(i))
  const cols = Array.from({ length: n }, (_, j) => end(j))
  const cells = rows.map((x) => cols.map((z) => test(x + z)))
  const panel = (k: number, hot: number): Panel => ({ kind: 'grid', rows: rows.slice(0, k), cols, cells: cells.slice(0, k), bins: rows.slice(0, k).map((_, i) => i + 1), hot, slots: n })
  return [
    ...rows.map((x, i) => {
      const j = i ? cells[i].findIndex((v, c) => v !== cells[i - 1][c]) : 0
      return {
        title: i ? `${say(x)}: a new row` : `Start with ${say(x)}`,
        text: i ? `Ending ${say(cols[j])} separates it from ${say(rows[i - 1])}: ${say(rows[i - 1] + cols[j])} is ${test(rows[i - 1] + cols[j]) ? 'in' : 'out'}, ${say(x + cols[j])} is ${test(x + cols[j]) ? 'in' : 'out'}.` : `Rows are starts, columns are endings. A mark means: start plus ending is in ${name}.`,
        panels: [panel(i + 1, i)],
      }
    }),
    { title: 'Every row is new, for ever', text: 'Take any two starts. Some ending is right for one and wrong for the other, so they need different states.', result: 'No finite number of states is enough: not regular.', panels: [panel(n, -1)] },
  ]
}

export function lineFrames(id: SetId): PatternFrame[] {
  const { name, has, step } = SETS[id]
  const upto = 34
  const lit = Array.from({ length: upto + 1 }, (_, n) => n).filter(has)
  const gaps = lit.slice(1).map((n, i) => n - lit[i])
  const shown = gaps.slice(0, 8).join(', ')
  const dots = (k: number, hot?: number): Panel => ({ kind: 'dots', name: `Lengths: ${name}`, upto, lit: lit.slice(0, k), hot })
  return [
    { title: 'Mark the first lengths', text: 'With one letter a string is only its length. So look at the numbers.', panels: [dots(3, lit[2])] },
    { title: 'Mark all of them', text: `Up to ${upto} these are ${lit.slice(0, 8).join(', ')}${lit.length > 8 ? ', …' : ''}`, panels: [dots(lit.length)] },
    step
      ? { title: `The gaps repeat: ${shown}, …`, text: `The picture from 0 to ${step - 1} comes back again and again. A ring of ${step} states is enough.`, result: `Regular: the lengths repeat every ${step}.`, panels: [dots(lit.length, lit.find((n) => n >= step))] }
      : { title: `The gaps: ${shown}, …`, text: 'They grow for ever. A DFA with one letter ends in a ring, and a ring repeats with a fixed step.', result: 'No fixed step fits: not regular.', panels: [dots(lit.length)] },
  ]
}

/* ------------------------ examples: does one language follow from others? */

export type Link = 'none' | 'apart' | 'inside'
const KINDS: { name: string; a: boolean; b: boolean }[] = [
  { name: 'A only', a: true, b: false },
  { name: 'B only', a: false, b: true },
  { name: 'both', a: true, b: true },
  { name: 'none', a: false, b: false },
]
/** Can `want` be built from the `given` languages? Exactly when no two kinds of strings look alike in all of them but differ in `want`. */
export function follows(given: Expr[], want: Expr, link: Link): { kinds: typeof KINDS; groups: number[]; clash: [number, number] | null } {
  const kinds = KINDS.filter((k) => (link === 'apart' ? !(k.a && k.b) : link === 'inside' ? !(k.b && !k.a) : true))
  const looks = kinds.map((k) => given.map((g) => EXPRS[g](k.a, k.b)).join())
  const seen = [...new Set(looks)]
  const groups = looks.map((l) => seen.indexOf(l) + 1)
  for (let i = 0; i < kinds.length; i++)
    for (let j = i + 1; j < kinds.length; j++)
      if (groups[i] === groups[j] && EXPRS[want](kinds[i].a, kinds[i].b) !== EXPRS[want](kinds[j].a, kinds[j].b)) return { kinds, groups, clash: [i, j] }
  return { kinds, groups, clash: null }
}
export function followFrames(given: Expr[], want: Expr, link: Link): PatternFrame[] {
  const { kinds, groups, clash } = follows(given, want, link)
  const all = [...given, want]
  const panel = (cols: number, withGroups: boolean, hot = -1): Panel => ({
    kind: 'grid', rows: kinds.map((k) => k.name), cols: all, last: 'looks', slots: kinds.length, hot,
    cells: kinds.map((k) => all.map((e, i) => i < cols && EXPRS[e](k.a, k.b))),
    bins: withGroups ? groups : [],
  })
  const list = given.join(' and ')
  const why = { none: '', apart: ' No string is in both, so that row is missing.', inside: ' B lies inside A, so “B only” is missing.' }[link]
  return [
    { title: `${kinds.length} kinds of strings`, text: `Each row is one kind of string.${why} The marks show where it belongs. Known to be regular: ${list}.`, panels: [panel(given.length, false)] },
    { title: 'Which kinds look alike?', text: `Compare only ${given.length > 1 ? 'the columns' : 'the column'} ${list}. Rows with the same marks get the same number.`, panels: [panel(given.length, true)] },
    clash
      ? { title: `“${kinds[clash[0]].name}” and “${kinds[clash[1]].name}” look alike`, text: `But ${want} holds the one and not the other. Put aⁿbⁿ in one kind and everything else in the other: ${list} ${given.length > 1 ? 'stay' : 'stays'} regular, ${want} does not.`, result: `${want} need not be regular.`, panels: [panel(all.length, true, clash[1])] }
      : { title: 'Rows that look alike agree', text: `Whenever two rows have the same number, ${want} holds both or neither. So it can be built from ${list}.`, result: `${want} is always regular.`, panels: [panel(all.length, true)] },
  ]
}
