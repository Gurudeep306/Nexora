/*
  Nexora Motion, automata: the families of DFA problems. Each maker returns
  the machine for its parameters and the steps that build it, with the reason
  for every arrow worked out from the same rule that chose it. So a reader can
  change the pattern or the number and the build explains the new machine.

  Every maker gives a complete DFA with the fewest states possible
  (tests/automata.test.js checks both against brute force).
*/
import type { Machine, MachineState } from './machine.ts'

export interface BuildStep {
  title: string
  text: string
  /** States that appear in this step. */
  states?: string[]
  /** Transitions that appear, as [state, symbol]. */
  arcs?: [string, string][]
  /** States that become accepting in this step. */
  accept?: string[]
}

export interface Built {
  machine: Machine
  steps: BuildStep[]
}

export type When = 'both' | 'either' | 'not'

export type Compare = 'exactly' | 'at-least' | 'at-most' | 'mod'

export type Family =
  | { kind: 'starts' | 'contains' | 'ends' | 'avoids'; w: string; alphabet: string[] }
  /** Count one symbol, or every symbol when `of` is left out. For mod: count mod n = r. */
  | { kind: 'count'; of?: string; op: Compare; n: number; r?: number; alphabet: string[] }
  /** #first mod m = 0 and / or / but not #second mod n = 0. */
  | { kind: 'grid'; m: number; n: number; when: When; alphabet: string[] }
  /** The same three conditions on one count: #of mod m = 0 and / or / but not #of mod n = 0. */
  | { kind: 'one-count'; of: string; m: number; n: number; when: When; alphabet: string[] }
  | { kind: 'divisible'; n: number; r?: number }
  /** Multiply the symbols (digits) mod a prime n; accept when the product is `goal`. */
  | { kind: 'product'; n: number; goal: number; alphabet: string[] }
  | { kind: 'from-end'; k: number; sym: string; alphabet: string[] }
  /** Symbol number k is `sym`, with at least `after` more symbols behind it. */
  | { kind: 'from-start'; k: number; sym: string; after?: number; alphabet: string[] }
  | { kind: 'unary'; blocks: number[] }
  | { kind: 'first-last'; same: boolean; alphabet: string[] }

export const FAMILY_KINDS = ['starts', 'contains', 'ends', 'avoids', 'count', 'grid', 'one-count', 'divisible', 'product', 'from-end', 'from-start', 'unary', 'first-last'] as const

/** Limits that keep every picture readable on a phone. */
export const LIMITS = { pattern: 5, count: 6, grid: 4, cells: 12, divisor: 7, window: 3, position: 5, after: 3, line: 6, block: 5 }

const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}`)
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
const shown = (w: string) => w || 'ε'

/** n places on a ring, first at the left, going clockwise; one step along it is about one grid unit. */
function ring(n: number): [number, number][] {
  if (n === 1) return [[0, 0]]
  if (n === 2) return [[0, 0], [1.3, 0]]
  const r = Math.max(0.76, 0.62 / Math.sin(Math.PI / n))
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (2 * Math.PI * i) / n
    return [r + r * Math.cos(a), r + r * Math.sin(a)] as [number, number]
  })
}

/** The longest end of `s` that is also a start of `w`. */
function overlap(s: string, w: string) {
  for (let k = Math.min(s.length, w.length); k > 0; k--) if (s.endsWith(w.slice(0, k))) return k
  return 0
}

function pattern(f: Extract<Family, { w: string }>): Built {
  const { w, alphabet, kind } = f
  const n = w.length
  const id = (i: number) => `p${i}`
  const states: MachineState[] = Array.from({ length: n + 1 }, (_, i) => ({ id: id(i), label: shown(w.slice(0, i)), at: [i, 0] }))
  const delta: Machine['delta'] = Object.fromEntries(states.map((s) => [s.id, {}]))
  const spine: [string, string][] = [...w].map((c, i) => [id(i), c])
  spine.forEach(([q, c], i) => (delta[q][c] = id(i + 1)))
  const last = id(n)
  const steps: BuildStep[] = []

  if (kind === 'starts') {
    states.push({ id: 'x', label: '✕', at: [Math.max(0.5, (n - 1) / 2), 1.15], dead: true })
    delta.x = {}
    const wrong: [string, string][] = []
    for (let i = 0; i < n; i++)
      for (const c of alphabet) {
        if (c === w[i]) continue
        delta[id(i)][c] = 'x'
        wrong.push([id(i), c])
      }
    for (const c of alphabet) {
      delta[last][c] = last
      delta.x[c] = 'x'
    }
    steps.push(
      { title: 'Lay the path', text: `The first ${plural(n, 'symbol')} must spell ${w}. One state for each part already matched.`, states: states.filter((s) => !s.dead).map((s) => s.id), arcs: spine },
      { title: 'Finish line', text: `Once ${w} has been read, nothing later can undo it. Accept, and loop on every symbol.`, accept: [last], arcs: alphabet.map((c) => [last, c]) },
      { title: 'Any mistake is final', text: 'A wrong symbol at the start can never be repaired. Every missing arrow goes to one dead state.', states: ['x'], arcs: wrong },
      { title: 'The dead state traps', text: `It loops on every symbol. Count: ${n} + 2 = ${n + 2} states.`, arcs: alphabet.map((c) => ['x', c]) },
    )
    return { machine: { alphabet, states, start: id(0), accept: [last], delta }, steps }
  }

  const bad = kind === 'avoids'
  steps.push({ title: 'Lay the path', text: `Remember only how much of ${w} the string ends with right now. One state for each part.`, states: states.map((s) => s.id), arcs: spine })
  const loops = kind !== 'ends'
  for (let i = 0; i <= n; i++) {
    if (i === n && loops) break
    const arcs: [string, string][] = []
    const why: string[] = []
    for (const c of alphabet) {
      if (i < n && c === w[i]) continue
      const read = w.slice(0, i) + c
      const k = overlap(read, w)
      delta[id(i)][c] = id(k)
      arcs.push([id(i), c])
      if (k === 0) why.push(`Read ${c}: no end of ${read} starts ${w}, so go back to ε.`)
      else if (k === i) why.push(`Read ${c}: ${read} still ends in ${w.slice(0, k)}, so stay.`)
      else why.push(`Read ${c}: ${read} ends in ${w.slice(0, k)}, so keep that much.`)
    }
    if (arcs.length) steps.push({ title: `Fill state ${shown(w.slice(0, i))}`, text: why.join(' '), arcs })
  }
  if (loops) for (const c of alphabet) delta[last][c] = last
  const accept = bad ? states.slice(0, n).map((s) => s.id) : [last]
  if (bad) states[n].dead = true
  const count = `Count: ${n} + 1 = ${n + 1} states.`
  steps.push(
    kind === 'contains'
      ? { title: 'Found once, found for ever', text: `After ${w} appears, every longer string still contains it. Accept and loop. ${count}`, arcs: alphabet.map((c) => [last, c]), accept }
      : kind === 'ends'
        ? { title: 'Accept only at the full match', text: `The machine may leave ${w} and come back. What counts is where it stands at the end. ${count}`, accept }
        : { title: 'Flip the answer', text: `Seeing ${w} once is fatal, so ${w} becomes a dead state. Every other state accepts. ${count}`, arcs: alphabet.map((c) => [last, c]), accept },
  )
  return { machine: { alphabet, states, start: id(0), accept, delta }, steps }
}

function count(f: Extract<Family, { kind: 'count' }>): Built {
  const { of, op, n, alphabet } = f
  const r = op === 'mod' ? (f.r ?? 0) % n : 0
  const moves = of ? [of] : alphabet
  const rest = alphabet.filter((c) => !moves.includes(c))
  const what = of ? `${of}'s` : 'symbols'
  const id = (i: number) => `c${i}`
  const top = op === 'mod' ? n - 1 : n
  const place = op === 'mod' ? ring(n) : Array.from({ length: n + 1 }, (_, i) => [i, 0] as [number, number])
  const states: MachineState[] = Array.from({ length: top + 1 }, (_, i) => ({ id: id(i), label: String(i), at: place[i] }))
  const delta: Machine['delta'] = Object.fromEntries(states.map((s) => [s.id, {}]))
  for (let i = 0; i < top; i++) for (const c of moves) delta[id(i)][c] = id(i + 1)
  for (let i = 0; i <= top; i++) for (const c of rest) delta[id(i)][c] = id(i)
  const path: [string, string][] = []
  for (let i = 0; i < top; i++) for (const c of moves) path.push([id(i), c])
  const idle: [string, string][] = states.flatMap((s) => rest.map((c) => [s.id, c] as [string, string]))
  const steps: BuildStep[] = [
    {
      title: 'Count, but only as far as needed',
      text: op === 'mod' ? `The full count grows for ever. Its remainder on division by ${n} has only ${n} values: ${list(states.map((s) => s.label!))}.` : `Each state is the number of ${what} read so far. After ${n}, the exact number stops mattering.`,
      states: states.map((s) => s.id),
      arcs: path,
    },
  ]
  if (idle.length) steps.push({ title: 'Other symbols change nothing', text: `Reading ${list(rest)} leaves the count alone, so it loops in place.`, arcs: idle })
  let accept: string[]
  const lastArcs: [string, string][] = moves.map((c) => [id(top), c])
  if (op === 'mod') {
    for (const c of moves) delta[id(top)][c] = id(0)
    accept = [id(r)]
    steps.push(
      { title: 'Close the ring', text: `One more after remainder ${top} makes ${n}, which is remainder 0 again.`, arcs: lastArcs },
      { title: `Accept remainder ${r}`, text: `Count: ${n} remainders, ${plural(n, 'state')}.`, accept },
    )
  } else if (op === 'at-least') {
    for (const c of moves) delta[id(top)][c] = id(top)
    accept = [id(n)]
    steps.push({ title: `${n} or more is one memory`, text: `Extra ${what} cannot spoil it, so state ${n} loops and accepts. Count: ${n} + 1 = ${n + 1} states.`, arcs: lastArcs, accept })
  } else {
    states.push({ id: 'x', label: '✕', at: [n + 1, 0], dead: true })
    delta.x = Object.fromEntries(alphabet.map((c) => [c, 'x']))
    for (const c of moves) delta[id(top)][c] = 'x'
    accept = op === 'exactly' ? [id(n)] : states.filter((s) => !s.dead).map((s) => s.id)
    steps.push(
      { title: 'One too many is final', text: `A string with ${n + 1} ${what} can never go back to ${n}. Send it to a dead state.`, states: ['x'], arcs: [...lastArcs, ...alphabet.map((c) => ['x', c] as [string, string])] },
      { title: op === 'exactly' ? `Accept exactly ${n}` : `Accept 0 to ${n}`, text: `Count: ${n + 1} counts and 1 dead state, ${n + 2} states.`, accept },
    )
  }
  return { machine: { alphabet, states, start: id(0), accept, delta }, steps }
}

function grid(f: Extract<Family, { kind: 'grid' }>): Built {
  const { m, n, alphabet, when } = f
  const [a, b] = alphabet
  const id = (i: number, j: number) => `g${i}${j}`
  const cells = Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => [i, j] as const)).flat()
  const states: MachineState[] = cells.map(([i, j]) => ({ id: id(i, j), label: `${i},${j}`, at: [i, j] }))
  const delta: Machine['delta'] = Object.fromEntries(cells.map(([i, j]) => [id(i, j), { [a]: id((i + 1) % m, j), [b]: id(i, (j + 1) % n) }]))
  const accept = cells.filter(([i, j]) => (holds(when, i === 0, j === 0))).map(([i, j]) => id(i, j))
  return {
    machine: { alphabet, states, start: id(0, 0), accept, delta },
    steps: [
      { title: 'Two things to remember', text: `Keep both remainders at once: number of ${a}'s mod ${m}, then number of ${b}'s mod ${n}. That is ${m} × ${n} = ${m * n} pairs.`, states: states.map((s) => s.id) },
      { title: `${a} moves across`, text: `Reading ${a} changes only the first number. After ${m - 1} it wraps to 0.`, arcs: cells.map(([i, j]) => [id(i, j), a]) },
      { title: `${b} moves down`, text: `Reading ${b} changes only the second number. After ${n - 1} it wraps to 0.`, arcs: cells.map(([i, j]) => [id(i, j), b]) },
      when === 'both'
        ? { title: 'Accept 0,0', text: `“And” means both remainders are 0. Only one state accepts.`, accept }
        : when === 'either'
          ? { title: 'Accept any 0', text: `“Or” means at least one remainder is 0. Same states, same arrows, more accepting states.`, accept }
          : { title: 'Accept 0 with no second 0', text: `“But not” means the first remainder is 0 and the second is not. Same states, same arrows, other accepting states.`, accept },
    ],
  }
}

const holds = (when: When, x: boolean, y: boolean) => (when === 'both' ? x && y : when === 'either' ? x || y : x && !y)
export const lcm = (a: number, b: number) => {
  let [x, y] = [a, b]
  while (y) [x, y] = [y, x % y]
  return (a * b) / x
}

function oneCount(f: Extract<Family, { kind: 'one-count' }>): Built {
  const { of, m, n, when, alphabet } = f
  const size = lcm(m, n)
  const base = count({ kind: 'count', of, op: 'mod', n: size, r: 0, alphabet })
  const good = Array.from({ length: size }, (_, i) => i).filter((i) => holds(when, i % m === 0, i % n === 0))
  const accept = good.map((i) => `c${i}`)
  const word = when === 'both' ? 'and' : when === 'either' ? 'or' : 'but not'
  return {
    machine: { ...base.machine, accept },
    steps: [
      { ...base.steps[0], title: 'One count, one ring', text: `Both conditions ask about the same ${of}'s. The remainder mod ${size} answers both, because ${m} and ${n} both divide ${size}.` },
      ...base.steps.slice(1, -1),
      { title: `Accept ${list(good)}`, text: `Divisible by ${m} ${word} by ${n}: test each remainder. Count: the lcm of ${m} and ${n}, ${size} states.`, accept },
    ],
  }
}

function product({ n, goal, alphabet }: Extract<Family, { kind: 'product' }>): Built {
  // Going round the ring multiplies by the last symbol each time, so its arrows run between neighbours.
  const by = Number(alphabet[alphabet.length - 1])
  const values = [1]
  while (!values.includes((values[values.length - 1] * by) % n)) values.push((values[values.length - 1] * by) % n)
  const id = (v: number) => `v${v}`
  const place = ring(values.length)
  const states: MachineState[] = values.map((v, i) => ({ id: id(v), label: String(v), at: place[i] }))
  const go = (v: number, c: string) => (v * Number(c)) % n
  const delta: Machine['delta'] = Object.fromEntries(values.map((v) => [id(v), Object.fromEntries(alphabet.map((c) => [c, id(go(v, c))]))]))
  const accept = [id(goal)]
  const eq = (v: number, c: string) => {
    const x = v * Number(c)
    return x < n ? `${v} × ${c} = ${x}` : `${v} × ${c} = ${x}, which is ${x % n}`
  }
  const rest = alphabet.slice(0, -1)
  return {
    machine: { alphabet, states, start: id(1), accept, delta },
    steps: [
      { title: 'Keep the product, not the string', text: `The state is the product so far, mod ${n}. Nothing read yet counts as 1, so start at 1.`, states: [id(1)] },
      {
        title: 'Follow it until it repeats',
        text: `Read ${by} again and again: ${eq(1, String(by))}; ${eq(values[1], String(by))}; and so on until 1 returns. ${values.length} values appear, and 0 never does.`,
        states: values.slice(1).map(id),
        arcs: values.map((v) => [id(v), String(by)]),
      },
      ...rest.map((c) => ({ title: `Read ${c}`, text: `Multiply by ${c}: ${eq(1, c)}; ${eq(values[1], c)}. Only values already there, so new arrows and no new states.`, arcs: values.map((v) => [id(v), c] as [string, string]) })),
      { title: `Accept ${goal}`, text: `From two different values, some string reaches ${goal} from one and not from the other. None merge: ${values.length} states.`, accept },
    ],
  }
}

function divisible({ n, r = 0 }: Extract<Family, { kind: 'divisible' }>): Built {
  // Remainders that behave alike share a state, so an even divisor needs fewer than n.
  const group = mergeRemainders(n, r)
  const reps = [...new Set(group)]
  const place = ring(reps.length)
  const id = (v: number) => `r${v}`
  const names = (v: number) => group.flatMap((g, i) => (g === v ? [i] : []))
  const states: MachineState[] = reps.map((v, i) => ({ id: id(v), label: names(v).join('/'), at: place[i] }))
  const go = (v: number, b: number) => id(group[(2 * v + b) % n])
  const delta: Machine['delta'] = Object.fromEntries(reps.map((v) => [id(v), { '0': go(v, 0), '1': go(v, 1) }]))
  const accept = [id(group[r])]
  const eq = (v: number, b: number) => {
    const x = 2 * v + b
    return x < n ? `2·${v}+${b} = ${x}` : `2·${v}+${b} = ${x}, remainder ${x % n}`
  }
  const steps: BuildStep[] = [
    {
      title: 'Remember the remainder',
      text:
        reps.length === n
          ? `The number itself grows for ever. Its remainder mod ${n} is all that matters: ${n} states. No digits yet counts as 0.`
          : `${n} remainders, but some always get the same answer from here on, so they share a state: ${reps.length} are enough.`,
      states: states.map((s) => s.id),
    },
  ]
  for (const v of reps) steps.push({ title: `From remainder ${v}`, text: `A new bit doubles the number and adds the bit. Read 0: ${eq(v, 0)}. Read 1: ${eq(v, 1)}.`, arcs: [[id(v), '0'], [id(v), '1']] })
  steps.push({ title: `Accept remainder ${r}`, text: `The whole table is one rule: next = (2 × remainder + bit) mod ${n}.`, accept })
  return { machine: { alphabet: ['0', '1'], states, start: id(0), accept, delta }, steps }
}

/** For each remainder, the smallest remainder that every later string treats the same way. */
function mergeRemainders(n: number, r: number): number[] {
  let cls: number[] = Array.from({ length: n }, (_, v) => (v === r ? 1 : 0))
  for (;;) {
    const sig = cls.map((c, v) => `${c},${cls[(2 * v) % n]},${cls[(2 * v + 1) % n]}`)
    const next = sig.map((s) => sig.indexOf(s))
    if (new Set(next).size === new Set(cls).size) return next
    cls = next
  }
}

function fromEnd({ k, sym, alphabet }: Extract<Family, { kind: 'from-end' }>): Built {
  const other = alphabet.find((c) => c !== sym)!
  let words = ['']
  for (let i = 0; i < k; i++) words = words.flatMap((w) => [other, sym].map((c) => w + c))
  const at: Record<number, [number, number][]> = {
    1: [[0, 0], [1.3, 0]],
    2: [[0, 0.8], [1.2, 0], [1.2, 1.6], [2.4, 0.8]],
    3: [[0, 1], [1, 0], [2, 1], [3, 0], [1, 2], [2, 1.9], [3, 2], [4, 1]],
  }
  if (k === 3) at[3] = [[0, 1.1], [1, 0], [2, 0.65], [3, 0], [1, 2.2], [2, 1.55], [3, 2.2], [4, 1.1]]
  const id = (w: string) => `w${words.indexOf(w)}`
  const states: MachineState[] = words.map((w, i) => ({ id: id(w), label: w, at: at[k][i] }))
  const delta: Machine['delta'] = Object.fromEntries(words.map((w) => [id(w), Object.fromEntries(alphabet.map((c) => [c, id((w + c).slice(1))]))]))
  const accept = words.filter((w) => w[0] === sym).map(id)
  const nth = ['last', '2nd', '3rd'][k - 1]
  return {
    machine: { alphabet, states, start: id(other.repeat(k)), accept, delta },
    steps: [
      { title: 'The end is a surprise', text: `The machine cannot know which symbol will be ${nth}${k > 1 ? ' from the end' : ''} until the string stops. So it must always hold the last ${plural(k, 'symbol')}: 2^${k} = ${2 ** k} windows.`, states: states.map((s) => s.id) },
      ...alphabet.map((c) => ({ title: `Read ${c}: slide the window`, text: `Drop the oldest symbol, add ${c} at the right. From ${words[1]}, that gives ${(words[1] + c).slice(1)}.`, arcs: words.map((w) => [id(w), c] as [string, string]) })),
      { title: `Accept windows that begin with ${sym}`, text: `The oldest symbol in the window is the ${nth}${k > 1 ? ' from the end' : ''}. Start as if only ${other}'s came before. None of the ${2 ** k} states can be merged.`, accept },
    ],
  }
}

function fromStart({ k, sym, after = 0, alphabet }: Extract<Family, { kind: 'from-start' }>): Built {
  const id = (i: number) => `k${i}`
  const ok = (i: number) => `ok${i}`
  const steps = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i))
  const states: MachineState[] = steps(k, id).map((q, i) => ({ id: q, label: String(i), at: [i, 0] as [number, number] }))
  // After the right symbol: a tick, and with it how many more have come.
  for (let i = 0; i <= after; i++) states.push({ id: ok(i), label: after ? `✓${i}` : '✓', at: [k + i, 0] })
  states.push({ id: 'x', label: '✕', at: [k - 1, 1.15], dead: true })
  const every = (q: string) => Object.fromEntries(alphabet.map((c) => [c, q]))
  const all = (qs: string[]) => qs.flatMap((q) => alphabet.map((c) => [q, c] as [string, string]))
  const delta: Machine['delta'] = { x: every('x') }
  for (let i = 0; i < k; i++) delta[id(i)] = Object.fromEntries(alphabet.map((c) => [c, i < k - 1 ? id(i + 1) : c === sym ? ok(0) : 'x']))
  for (let i = 0; i <= after; i++) delta[ok(i)] = every(ok(Math.min(after, i + 1)))
  const nth = `${k}${['th', 'st', 'nd', 'rd'][k] ?? 'th'}`
  const total = k + after + 2
  return {
    machine: { alphabet, states, start: id(0), accept: [ok(after)], delta },
    steps: [
      { title: 'Count to the spot', text: k > 1 ? `Only the ${nth} symbol matters. The first ${k - 1} can be anything, so just count them.` : 'Only the first symbol matters, and it comes straight away.', states: steps(k, id), arcs: all(steps(k - 1, id)) },
      { title: 'Decide once', text: `The ${nth} symbol settles it: ${sym} moves on, anything else is a loss.`, states: [ok(0), 'x'], arcs: all([id(k - 1)]) },
      ...(after ? [{ title: 'Then check what is left', text: `At least ${after} more must follow. Count them, one state each.`, states: steps(after, (i) => ok(i + 1)), arcs: all(steps(after, ok)) }] : []),
      { title: 'Nothing changes after that', text: `Both ends loop for ever. Count: ${k} to reach the spot, ${after + 1} after it, 1 dead, ${total} states.`, arcs: all([ok(after), 'x']), accept: [ok(after)] },
    ],
  }
}

/** Lengths that can be made by adding blocks, up to a length past which everything repeats. */
export function reachable(blocks: number[], upTo: number): boolean[] {
  const ok = [true]
  for (let i = 1; i <= upTo; i++) ok[i] = blocks.some((b) => i >= b && ok[i - b])
  return ok
}

function unary({ blocks }: Extract<Family, { kind: 'unary' }>): Built {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
  const g = blocks.reduce(gcd)
  const ok = reachable(blocks, 80)
  // From `from` on, a length works exactly when it is a multiple of g.
  let from = 60
  while (from > 0 && ok[from - 1] === ((from - 1) % g === 0)) from--
  const size = from + g
  const back = from
  const id = (i: number) => `u${i}`
  const cols = size <= 5 ? size : Math.ceil(size / 2)
  const states: MachineState[] = Array.from({ length: size }, (_, i) => ({ id: id(i), label: String(i), at: i < cols ? [i, 0] : [cols - 1 - (i - cols), 1.15] }))
  const delta: Machine['delta'] = Object.fromEntries(states.map((s, i) => [s.id, { a: id(i + 1 < size ? i + 1 : back) }]))
  const accept = states.flatMap((s, i) => (ok[i] ? [s.id] : []))
  const good = accept.map((q) => q.slice(1))
  return {
    machine: { alphabet: ['a'], states, start: id(0), accept, delta },
    steps: [
      { title: 'Only the length matters', text: 'With one symbol, a string is just a number: its length. Count in a straight line.', states: states.map((s) => s.id), arcs: states.slice(0, -1).map((s) => [s.id, 'a']) },
      { title: 'Mark the lengths you can make', text: `Add up blocks of ${list(blocks)}. Reachable here: ${good.join(', ')}.`, accept },
      {
        title: 'Find where the pattern settles',
        text: g === 1 ? `From length ${from} on, every length works. State ${back} loops. Count: ${size} states.` : `From length ${from} on, the answer repeats every ${g}. Turn back to ${back}. Count: ${size} states.`,
        arcs: [[id(size - 1), 'a']],
      },
    ],
  }
}

function firstLast({ same, alphabet }: Extract<Family, { kind: 'first-last' }>): Built {
  const [a, b] = alphabet
  const q = (first: string, last: string) => `f${alphabet.indexOf(first)}${alphabet.indexOf(last)}`
  const states: MachineState[] = [
    { id: 's', label: 'ε', at: [0, 0.65] },
    { id: q(a, a), label: `${a}…${a}`, at: [1.2, 0] },
    { id: q(a, b), label: `${a}…${b}`, at: [2.5, 0] },
    { id: q(b, b), label: `${b}…${b}`, at: [1.2, 1.3] },
    { id: q(b, a), label: `${b}…${a}`, at: [2.5, 1.3] },
  ]
  const delta: Machine['delta'] = { s: { [a]: q(a, a), [b]: q(b, b) } }
  for (const f of alphabet) for (const l of alphabet) delta[q(f, l)] = { [a]: q(f, a), [b]: q(f, b) }
  const accept = same ? [q(a, a), q(b, b)] : [q(a, b), q(b, a)]
  return {
    machine: { alphabet, states, start: 's', accept, delta },
    steps: [
      { title: 'Split on the first symbol', text: 'The first symbol is needed at the very end, so remember it: one branch for each.', states: ['s', q(a, a), q(b, b)], arcs: [['s', a], ['s', b]] },
      { title: `Began with ${a}`, text: 'In this branch, track only the latest symbol.', states: [q(a, b)], arcs: [q(a, a), q(a, b)].flatMap((x) => alphabet.map((c) => [x, c] as [string, string])) },
      { title: `Began with ${b}`, text: 'The mirror image. The two branches never meet, so the first symbol is never forgotten.', states: [q(b, a)], arcs: [q(b, b), q(b, a)].flatMap((x) => alphabet.map((c) => [x, c] as [string, string])) },
      { title: same ? 'Accept when they match' : 'Accept when they differ', text: `First and last are both in the state's name. Count: 1 + 2 + 2 = 5 states.`, accept },
    ],
  }
}

export function make(f: Family): Built {
  switch (f.kind) {
    case 'starts':
    case 'contains':
    case 'ends':
    case 'avoids':
      return pattern(f)
    case 'count':
      return count(f)
    case 'grid':
      return grid(f)
    case 'one-count':
      return oneCount(f)
    case 'divisible':
      return divisible(f)
    case 'product':
      return product(f)
    case 'from-end':
      return fromEnd(f)
    case 'from-start':
      return fromStart(f)
    case 'unary':
      return unary(f)
    case 'first-last':
      return firstLast(f)
  }
}

const JOIN: Record<When, string> = { both: 'and', either: 'or', not: 'but not' }

/** The language of a family in plain words. */
export function describe(f: Family): string {
  switch (f.kind) {
    case 'starts':
      return `strings that start with ${f.w}`
    case 'contains':
      return `strings that contain ${f.w}`
    case 'ends':
      return `strings that end with ${f.w}`
    case 'avoids':
      return `strings that never contain ${f.w}`
    case 'count': {
      const what = f.of ? `the number of ${f.of}'s` : 'the length'
      if (f.op === 'mod') return `strings where ${what} leaves remainder ${f.r ?? 0} on division by ${f.n}`
      return `strings where ${what} is ${f.op.replace('-', ' ')} ${f.n}`
    }
    case 'grid':
      return `strings where the number of ${f.alphabet[0]}'s is divisible by ${f.m} ${JOIN[f.when]} the number of ${f.alphabet[1]}'s by ${f.n}`
    case 'one-count':
      return `strings where the number of ${f.of}'s is divisible by ${f.m} ${JOIN[f.when]} by ${f.n}`
    case 'product':
      return `strings whose symbols multiply to ${f.goal} mod ${f.n}`
    case 'divisible':
      return f.r ? `binary numbers that leave remainder ${f.r} on division by ${f.n}` : `binary numbers divisible by ${f.n}`
    case 'from-end':
      return f.k === 1 ? `strings whose last symbol is ${f.sym}` : `strings whose ${['', '2nd', '3rd'][f.k - 1]} symbol from the end is ${f.sym}`
    case 'from-start':
      return `strings whose symbol number ${f.k} is ${f.sym}${f.after ? `, with at least ${f.after} more after it` : ''}`
    case 'unary':
      return `strings of a's whose length is a sum of ${f.blocks.join("'s and ")}'s`
    case 'first-last':
      return `non-empty strings whose first and last symbols are ${f.same ? 'the same' : 'different'}`
  }
}
