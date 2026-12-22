/*
  Nexora Motion, regular or not: from a question to the steps a reader
  watches. A step is a title, a reason, and a short list of panels (a string,
  a meter, bins, a machine …). PatternStage draws the panels; nothing here
  knows about pixels.
*/
import type { BuildStep } from '../automata/families.ts'
import { buildFrames, type MachineFrame } from '../automata/frames.ts'
import { EPS, targets, type Machine } from '../automata/machine.ts'
import { breaksAt, count, cuts, failsAt, fits, found, languageOf, pick, pump, separator, smallestLength, statesOfFinite, widths, words, type Cut, type Form, type LanguageId } from './rules.ts'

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
  | { kind: 'grid'; rows: string[]; cols: string[]; cells: boolean[][]; bins: number[]; hot: number; slots: number }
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
