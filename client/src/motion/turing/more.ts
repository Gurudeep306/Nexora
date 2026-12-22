/*
  Nexora Motion, Turing machines and classes: the steps of the extra examples.
  Other memories (counters, a queue), a folded tape, two reading heads,
  machines taking turns, a list being sifted and a word being cut. Like
  frames.ts, every step is worked out from what the reader chose.
*/
import { BLANK } from './tm.ts'
import type { ListFrame, Said, TryRow } from './frames.ts'

const show = (w: string) => w || 'ε'
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/* ── A finite automaton with counters, or with a queue ────────────────── */

export interface CounterMachine {
  input: string[]
  /** What each counter holds, like "a still without b". One or two. */
  counters: string[]
  start: string
  accept: string[]
  /** rules[state][symbol] = [next state, change of each counter, why]. A missing rule says no. */
  rules: Record<string, Record<string, [string, number[], string]>>
}
export interface MemoryFrame extends Said {
  /** Symbols of the input already read. */
  read: number
  lanes: { name: string; cells: string[]; /** Show the number too. */ count?: boolean; change?: 'in' | 'out' }[]
  verdict?: 'accept' | 'reject'
}

export function counterProblems(m: CounterMachine): string[] {
  const out: string[] = []
  if (!m || !Array.isArray(m.input) || !Array.isArray(m.counters) || !m.rules) return ['machine needs input, counters and rules']
  if (m.counters.length < 1 || m.counters.length > 2) out.push('a counter machine has one or two counters')
  for (const q of [m.start, ...m.accept]) if (!m.rules[q]) out.push(`there is no state "${q}"`)
  for (const [q, row] of Object.entries(m.rules))
    for (const [a, r] of Object.entries(row)) {
      if (!m.input.includes(a)) out.push(`${q}: "${a}" is not an input symbol`)
      if (!m.rules[r[0]]) out.push(`${q} on ${a}: there is no state "${r[0]}"`)
      if (r[1].length !== m.counters.length || r[1].some((d) => ![-1, 0, 1].includes(d))) out.push(`${q} on ${a}: one change of −1, 0 or 1 for each counter`)
      if (!r[2]) out.push(`${q} on ${a}: say why`)
    }
  return out
}

/** Every counter must be 0 at the end, and none may ever fall below 0. */
export function counterFrames(m: CounterMachine, w: string): MemoryFrame[] {
  let q = m.start
  let have = m.counters.map(() => 0)
  const lanes = (d: number[] = []): MemoryFrame['lanes'] => m.counters.map((name, i) => ({ name, cells: Array(have[i]).fill('1'), count: true, change: d[i] > 0 ? 'in' : d[i] < 0 ? 'out' : undefined }))
  const out: MemoryFrame[] = [{ read: 0, lanes: lanes(), title: m.counters.length === 1 ? 'The counter starts at 0' : 'Both counters start at 0', text: 'A counter can only go up by 1, go down by 1, and say whether it is 0.' }]
  const no = (read: number, title: string, text: string) => [...out, { read, lanes: lanes(), title, text, verdict: 'reject' as const, result: 'Rejected.' }]
  for (let i = 0; i < w.length; i++) {
    const rule = m.rules[q][w[i]]
    if (!rule) return no(i, `${w[i]} may not come here`, 'The states check the order of the letters. The counters are not needed for that.')
    const next = have.map((n, k) => n + rule[1][k])
    const low = next.findIndex((n) => n < 0)
    if (low >= 0) return no(i, `${w[i]} finds nothing to pay with`, `“${m.counters[low]}” is already 0, so this ${w[i]} has no partner.`)
    have = next
    q = rule[0]
    out.push({ read: i + 1, lanes: lanes(rule[1]), title: `Read ${w[i]}`, text: rule[2] })
  }
  const left = have.findIndex((n) => n > 0)
  if (left >= 0) return no(w.length, 'The input is over, and something is left', `“${m.counters[left]}” is ${have[left]}, not 0.`)
  if (!m.accept.includes(q)) return no(w.length, 'The input ends too early', 'The state is not an accepting one.')
  return [...out, { read: w.length, lanes: lanes(), title: 'The input is over, and every counter is 0', text: 'Every letter has found its partner.', verdict: 'accept', result: 'Accepted.' }]
}

/** Is the input x#x? The first half joins the queue, the second half must meet it in the same order. */
export function queueFrames(w: string): MemoryFrame[] {
  const queue: string[] = []
  let half = false
  const lane = (change?: 'in' | 'out'): MemoryFrame['lanes'] => [{ name: 'Queue, front on the left', cells: [...queue], change }]
  const out: MemoryFrame[] = [{ read: 0, lanes: lane(), title: 'The queue is empty', text: 'New symbols join at the end. Symbols leave at the front, so the first in is the first out.' }]
  const no = (read: number, title: string, text: string): MemoryFrame[] => [...out, { read, lanes: lane(), title, text, verdict: 'reject', result: 'Rejected.' }]
  for (let i = 0; i < w.length; i++) {
    const c = w[i]
    if (c === '#') {
      if (half) return no(i, 'A second #', 'There is only one middle.')
      half = true
      out.push({ read: i + 1, lanes: lane(), title: 'Read #: the first part is stored', text: 'From now on the queue is emptied. Its front is the first symbol that was read.' })
    } else if (!half) {
      queue.push(c)
      out.push({ read: i + 1, lanes: lane('in'), title: `Read ${c}: put it at the end`, text: 'Remember the first part, in the order it came.' })
    } else {
      if (queue[0] !== c) return no(i, queue.length ? `${c} meets ${queue[0]} at the front` : `${c} meets an empty queue`, queue.length ? 'The two parts differ here.' : 'The second part is longer than the first.')
      queue.shift()
      out.push({ read: i + 1, lanes: lane('out'), title: `Read ${c}: the front is ${c} too`, text: 'Take it away. The next symbol of the first part is now in front.' })
    }
  }
  if (!half) return no(w.length, 'There was no #', 'The input has only one part.')
  if (queue.length) return no(w.length, 'The queue is not empty', 'The second part is shorter than the first.')
  return [...out, { read: w.length, lanes: lane(), title: 'Input over, queue empty', text: 'Both parts are the same. A stack would have given the first part back in reverse.', verdict: 'accept', result: 'Accepted.' }]
}

/* ── A two-way tape folded onto a one-way tape ────────────────────────── */

export const FOLD = 4
/** Cell i of the two-way tape: its column on the folded tape, and its track (0 on top). */
export const foldAt = (i: number): { col: number; track: 0 | 1 } => (i >= 0 ? { col: i, track: 0 } : { col: -i - 1, track: 1 })
export interface FoldFrame extends Said {
  at: number
  folded: boolean
}
/** The head walks from cell 1 to `goal`, on both tapes at once. */
export function foldFrames(goal: number): FoldFrame[] {
  const out: FoldFrame[] = [
    { at: 1, folded: false, title: 'A tape without end on both sides', text: 'Number the cells. The left half has the negative numbers.' },
    { at: 1, folded: true, title: 'Fold the left half under the right half', text: 'Cell −1 comes under cell 0, cell −2 under cell 1. The new tape has a left end, and two symbols in each column.' },
  ]
  for (let at = 1; at !== goal; ) {
    const was = at
    at += goal > at ? 1 : -1
    const [title, text] =
      was === 0 && at === -1
        ? ['Left again: change the track', 'Same column, but now the head uses the lower symbol. The state remembers which track is in use.']
        : at < 0
          ? [`Left to cell ${at}: one step to the right`.replace('-', '−'), 'On the lower track left and right are exchanged.']
          : [`${at > was ? 'Right' : 'Left'} to cell ${at}`, 'On the upper track every move is the same as before.']
    out.push({ at, folded: true, title, text })
  }
  const { col, track } = foldAt(goal)
  out[out.length - 1].result = `Cell ${String(goal).replace('-', '−')} is in column ${col + 1}, on the ${track ? 'lower' : 'upper'} track.`
  return out
}

/* ── Two heads that only read ─────────────────────────────────────────── */

export interface HeadsFrame extends Said {
  heads: [number, number]
  verdict?: 'accept' | 'reject'
}
/** Two reading heads on aⁿbⁿcⁿ: first a against b, then b against c. */
export function headsFrames(w: string): HeadsFrame[] {
  const at = (i: number) => w[i] ?? BLANK
  let [i, j] = [0, 0]
  const out: HeadsFrame[] = [{ heads: [0, 0], title: 'Two heads on one input', text: 'They can only read, and only move right. Both start on the first symbol.' }]
  const end = (verdict: 'accept' | 'reject', title: string, text: string): HeadsFrame[] => [...out, { heads: [i, j], title, text, verdict, result: verdict === 'accept' ? 'Accepted.' : 'Rejected.' }]
  if (!w) return end('accept', 'The input is empty', 'Zero of each is the same number of each.')
  while (at(j) === 'a') j++
  if (j) out.push({ heads: [i, j], title: `Head 2 walks over the a’s`, text: 'Head 1 waits at the front.' })
  for (const [x, y] of ['ab', 'bc']) {
    while (at(i) === x) {
      if (at(j) !== y) return end('reject', `${x} against ${at(j) === BLANK ? 'the end' : at(j)}`, `This ${x} has no ${y} for a partner.`)
      i++
      j++
      out.push({ heads: [i, j], title: `One ${x} against one ${y}`, text: 'Both heads move one cell right.' })
    }
    if (at(i) !== y) return end('reject', `Head 1 meets ${at(i) === BLANK ? 'the end' : at(i)}, not ${y}`, 'The letters are in the wrong order.')
  }
  if (j !== w.length) return end('reject', `Head 2 has not reached the end`, `The symbol ${at(j)} is left over.`)
  return end('accept', 'Head 2 reached the end at the right moment', 'As many a’s as b’s, and as many b’s as c’s.')
}

/* ── Machines that take turns ─────────────────────────────────────────── */

export interface TurnRow {
  label: string
  /** The move in which it says yes. Without it the machine never answers. */
  yes?: number
}
export interface TurnsFrame extends Said {
  /** Moves made by each row; null while it has not started. */
  moves: (number | null)[]
  /** Rows that have said yes. */
  yes: number[]
}
export interface TurnsAsk {
  rows: TurnRow[]
  /** All start in round 1. Otherwise one more starts in every round. */
  together?: boolean
  /** Stop at the first yes, or go on and collect them all. */
  until: 'first' | 'all'
  /** The sentence under the last step when the search has succeeded. */
  done: string
}
export function turnsFrames({ rows, together, until, done }: TurnsAsk): TurnsFrame[] {
  const start = (i: number) => (together ? 1 : i + 1)
  const ends = rows.flatMap((r, i) => (r.yes ? [start(i) + r.yes - 1] : []))
  const last = ends.length ? (until === 'first' ? Math.min(...ends) : Math.max(...ends)) : together ? 5 : rows.length + 1
  const out: TurnsFrame[] = [{ moves: rows.map(() => null), yes: [], title: 'Nobody knows which machine will answer', text: 'So never wait for one of them alone. It may run for ever.' }]
  for (let round = 1; round <= last; round++) {
    const moves = rows.map((r, i) => (round < start(i) ? null : Math.min(round - start(i) + 1, r.yes ?? Infinity)))
    const yes = rows.flatMap((r, i) => (r.yes && moves[i] === r.yes ? [i] : []))
    const now = yes.filter((i) => start(i) + rows[i].yes! - 1 === round)
    const fresh = !together && round <= rows.length ? `Start ${rows[round - 1].label}. ` : ''
    out.push({
      moves,
      yes,
      title: now.length ? `Round ${round}: ${now.map((i) => rows[i].label).join(' and ')} says yes` : `Round ${round}`,
      text: `${fresh}One move for every machine that ${fresh ? 'has started' : 'is still running'}.`,
      ...(round === last ? { result: ends.length ? done : 'No answer so far, and there may never be one.' } : {}),
    })
  }
  return out
}

/* ── A list that is sifted ────────────────────────────────────────────── */

export const SIFTS = { divisor: [4, 12], square: [0, 30], digit: [1, 12], print: [2, 7] } as const
export type Sift = keyof typeof SIFTS
/** The digits of π after the point. */
export const PI = '141592653589'
export const evenAs = (w: string) => [...w].filter((c) => c === 'a').length % 2 === 0
export function siftFrames(what: Sift, n: number): ListFrame[] {
  const rows: TryRow[] = []
  const name = { divisor: `Does some d divide ${n}?`, square: `Is there an x with x² = ${n}?`, digit: `Is digit ${n} of π a 9?`, print: `The first ${n} strings of the language` }[what]
  const col = (verdict?: 'yes' | 'no'): ListFrame['cols'] => [{ name, rows: [...rows], now: verdict || !rows.length ? undefined : rows.length - 1, verdict }]
  const out: ListFrame[] = []
  const step = (row: TryRow, title: string, text: string, end?: { verdict?: 'yes' | 'no'; result: string }) => {
    rows.push(row)
    out.push({ cols: end ? col(end.verdict) : col(), title, text, result: end?.result })
  }
  if (what === 'divisor') {
    out.push({ cols: col(), title: `Try every d from 2 to ${n - 1}`, text: 'Each test is one division, and the list of candidates is finite.' })
    for (let d = 2; d < n; d++) {
      const rest = n % d
      const end = !rest ? { verdict: 'yes' as const, result: `${n} = ${d} · ${n / d} is composite.` } : d === n - 1 ? { verdict: 'no' as const, result: `${n} is prime.` } : undefined
      step({ text: `d = ${d}`, note: `rest ${rest}`, mark: rest ? 'no' : 'yes' }, `${n} divided by ${d} leaves ${rest}`, !rest ? 'One good d is enough.' : end ? 'That was the last candidate.' : 'Not this one. Try the next.', end)
      if (end) break
    }
  } else if (what === 'square') {
    out.push({ cols: col(), title: 'Try x = 0, 1, 2, … in order', text: 'Compute x² each time and compare.' })
    for (let x = 0; ; x++) {
      const y = x * x
      const end = y === n ? { verdict: 'yes' as const, result: `x = ${x}.` } : y > n ? { verdict: 'no' as const, result: 'Growing values make a no visible.' } : undefined
      step({ text: `x = ${x}`, note: `x² = ${y}`, mark: y === n ? 'yes' : 'no' }, `${x}² = ${y}`, y === n ? 'Found.' : end ? `${y} is larger than ${n}, and later squares are larger still. So ${n} will never come.` : `Still smaller than ${n}. Go on.`, end)
      if (end) break
    }
  } else if (what === 'digit') {
    out.push({ cols: col(), title: `Compute π up to digit ${n}`, text: 'There are programs that print the digits of π one after the other. Each digit comes after a finite wait.' })
    for (let k = 1; k <= n; k++) {
      const nine = PI[k - 1] === '9'
      step({ text: `digit ${k}`, note: PI[k - 1], mark: k === n ? (nine ? 'yes' : 'no') : undefined }, `Digit ${k} is ${PI[k - 1]}`, k === n ? 'This is the digit that was asked for.' : 'Not there yet. Go on.', k === n ? { verdict: nine ? 'yes' : 'no', result: 'It always halts.' } : undefined)
    }
  } else {
    out.push({ cols: col(), title: 'Go through all strings in length order', text: 'Give each one to the decider. Print it if the answer is yes. Here: an even number of a’s.' })
    let printed = 0
    let layer = ['']
    while (printed < n) {
      for (const w of layer) {
        const ok = evenAs(w)
        if (ok) printed++
        step({ text: show(w), note: ok ? 'print' : 'skip', mark: ok ? 'yes' : 'no' }, `${show(w)}: ${ok ? 'print it' : 'skip it'}`, ok ? `${plural(printed, 'string')} printed so far.` : 'The decider says no. It always answers, so the walk never gets stuck.', printed === n ? { result: 'A decider gives a list in length order.' } : undefined)
        if (printed === n) break
      }
      layer = layer.flatMap((w) => [`${w}a`, `${w}b`])
    }
  }
  return out
}

/* ── A word that is cut ───────────────────────────────────────────────── */

export interface CutFrame extends Said {
  /** The cut that is tested: after this many letters. */
  cut?: number
  /** Is the part on the left, on the right, in its language? */
  parts?: [boolean, boolean]
  /** For the star: places the word can be cut up to. */
  good?: number[]
  verdict?: 'accept' | 'reject'
}
const setText = (s: string[]) => `{${s.map(show).join(', ')}}`
/** Is w in A·B? Every cut is tested. */
export function cutFrames(a: string[], b: string[], w: string): CutFrame[] {
  const out: CutFrame[] = [{ title: `A word of ${plural(w.length, 'letter')} has ${plural(w.length + 1, 'cut')}`, text: `The left part must be in A = ${setText(a)}, the right part in B = ${setText(b)}.` }]
  for (let k = 0; k <= w.length; k++) {
    const parts: [boolean, boolean] = [a.includes(w.slice(0, k)), b.includes(w.slice(k))]
    const title = `Cut: ${show(w.slice(0, k))} and ${show(w.slice(k))}`
    if (parts[0] && parts[1]) return [...out, { cut: k, parts, title, text: 'The left part is in A and the right part is in B.', verdict: 'accept', result: 'One good cut is enough.' }]
    const text = parts[0] ? 'The left part is in A, but the right part is not in B.' : parts[1] ? 'The right part is in B, but the left part is not in A.' : 'Neither part fits.'
    out.push({ cut: k, parts, title, text, ...(k === w.length ? { verdict: 'reject' as const, result: 'All cuts are used up, so the answer is no.' } : {}) })
  }
  return out
}
/** Is w in A*? Work out, from left to right, how far the word can be cut into pieces of A. */
export function starFrames(a: string[], w: string): CutFrame[] {
  const good = [0]
  const out: CutFrame[] = [{ good: [...good], title: 'Place 0 is good', text: `No letters yet, so nothing to cut. The pieces are A = ${setText(a)}.`, ...(w ? {} : { verdict: 'accept' as const, result: 'ε is in every star.' }) }]
  for (let k = 1; k <= w.length; k++) {
    const from = good.find((j) => a.includes(w.slice(j, k)))
    if (from !== undefined) good.push(k)
    const end = k === w.length
    out.push({
      cut: k,
      good: [...good],
      title: from === undefined ? `Place ${k} is not good` : `Place ${k} is good`,
      text: from === undefined ? 'No piece of A ends here and starts at a good place.' : `The piece ${w.slice(from, k)} goes from place ${from} to place ${k}.`,
      ...(end ? { verdict: from === undefined ? ('reject' as const) : ('accept' as const), result: from === undefined ? 'The end is not good, so the word is not in A*.' : 'The end is good, so the word is in A*.' } : {}),
    })
  }
  return out
}
