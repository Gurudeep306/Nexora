/*
  Nexora Motion, NFA chapter: what one figure tells. A story is a list of steps
  (a title and a reason) and the panes that change with them: machines drawn by
  the automata stage, tables that fill, and the tree of runs. Every story is
  worked out from a machine by rules.ts, so nothing on the screen is typed in.
*/
import { labelOf, type Machine } from '../automata/machine.ts'
import type { MachineFrame } from '../automata/frames.ts'
import { braces, closure, completed, drawWriter, EPS, keeps, marks, merging, move, pairName, productOf, reachable, reversed, rounds, separate, setName, smallest, smallestSize, step, strings, subsets, swapped, targets, tellApart, toMoore, trace, withoutEps, write, type Op, type Writer } from './rules.ts'
import { place } from './place.ts'

export interface StoryStep {
  title: string
  text?: string
  result?: string
}
export type Tone = 'now' | 'good' | 'bad' | 'quiet'
export interface Row {
  cells: string[]
  tone?: Tone
}
export interface TreeNode {
  id: number
  parent: number | null
  /** How many symbols were read before this place. */
  depth: number
  state: string
  /** Vertical lane, worked out from the leaves. */
  lane: number
  /** The run stops here with symbols left to read. */
  dead: boolean
  /** On a run that reads everything and accepts. */
  wins: boolean
}
export type Pane =
  | { kind: 'machine'; name?: string; note?: string[]; machine: Machine; frames: MachineFrame[]; wide?: boolean }
  | { kind: 'table'; name: string; head: string[]; frames: Row[][]; mono?: boolean; wide?: boolean; /** Short cells in a square, not a list of facts. */ grid?: boolean }
  | { kind: 'tree'; nodes: TreeNode[]; lanes: number; depth: number; upto: number[]; done: number }
export interface Story {
  steps: StoryStep[]
  panes: Pane[]
  tape?: { cells: string[]; read: number; verdict?: 'accept' | 'reject' }[]
  /** At rest a construction shows its finished picture; a run waits at its start. */
  rest: 'first' | 'last'
}

const all = (m: Machine) => m.states.map((s) => s.id)
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const show = (w: string) => w || 'ε'
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const verdictOf = (m: Machine, qs: string[]): 'accept' | 'reject' => (qs.some((q) => m.accept.includes(q)) ? 'accept' : 'reject')
const arrows = (m: Machine, from: string[], c: string) => from.flatMap((q) => targets(m, q, c).map((t) => `${q}|${c}|${t}`))
/** "p goes to p and q; q has no arrow." */
const each = (m: Machine, qs: string[], c: string) => qs.map((q) => (targets(m, q, c).length ? `${labelOf(m, q)} goes to ${list(targets(m, q, c).map((t) => labelOf(m, t)))}` : `${labelOf(m, q)} has no arrow`)).join('; ')

/* ── Running ─────────────────────────────────────────────────────────── */

/** Every live state at once: move on the symbol, then follow ε. */
export function setsStory(m: Machine, word: string, from: string[] = [m.start]): Story {
  const steps: StoryStep[] = []
  const frames: MachineFrame[] = []
  const tape: NonNullable<Story['tape']> = []
  const rows: Row[][] = []
  const cells = [...word]
  let done: Row[] = []
  const say = (s: StoryStep, f: MachineFrame, read: number, now?: Row) => {
    steps.push(s)
    frames.push({ ...f })
    tape.push({ cells, read, verdict: f.verdict })
    rows.push(now ? [...done, { ...now, tone: 'now' }] : done)
  }
  const follow = (qs: string[], read: number, name: string) => {
    const full = closure(m, qs)
    if (full.length > qs.length) say({ title: `Follow ε: ${braces(qs)} grows to ${braces(full)}`, text: 'An ε-arrow costs no symbol, so the states behind it are live as well.' }, { title: '', active: full, lit: full.flatMap((q) => arrows(m, [q], EPS)).filter((a) => !qs.includes(a.split('|')[2])) }, read, { cells: [name, braces(full)] })
    done = [...done, { cells: [name, braces(full)] }]
    return full
  }
  const eps = m.states.some((s) => targets(m, s.id, EPS).length)
  say({ title: from.length > 1 ? 'Any state is possible' : `Start in ${braces(from)}`, text: from.length > 1 ? 'Nobody told us the start state, so put a token on every state.' : eps ? 'Nothing is read yet.' : 'One state is live before anything is read.' }, { title: '', active: from }, 0, { cells: ['start', braces(from)] })
  let live = follow(from, 0, 'start')
  cells.forEach((c, i) => {
    const next = move(m, live, c)
    say({ title: `Read ${c}: ${braces(live)} → ${braces(next)}`, text: live.length ? `${each(m, live, c)}.` : 'Nothing was live, so nothing can move.' }, { title: '', active: next, lit: arrows(m, live, c) }, i + 1, { cells: [`read ${c}`, braces(next)] })
    live = follow(next, i + 1, `read ${c}`)
  })
  if (from.length === 1) {
    const v = verdictOf(m, live)
    const good = live.filter((q) => m.accept.includes(q))
    say({ title: `The string ends with ${braces(live)}`, text: !live.length ? 'Every run got stuck before the end.' : good.length ? `${list(good)} ${good.length > 1 ? 'have' : 'has'} a double ring, and one is enough.` : 'No live state has a double ring.', result: v === 'accept' ? 'Accepted.' : 'Rejected.' }, { title: '', active: live, verdict: v }, cells.length)
  }
  return { steps, tape, rest: 'first', panes: [{ kind: 'machine', machine: m, frames }, { kind: 'table', name: 'Live states', head: ['After', 'Live'], frames: rows, mono: true }] }
}

/** The tree of runs, for machines without ε. */
export function treeOf(m: Machine, word: string): { nodes: TreeNode[]; lanes: number } {
  const nodes: TreeNode[] = [{ id: 0, parent: null, depth: 0, state: m.start, lane: 0, dead: false, wins: false }]
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]
    if (n.depth === word.length) {
      n.wins = m.accept.includes(n.state)
      continue
    }
    const to = targets(m, n.state, word[n.depth])
    n.dead = !to.length
    for (const state of to) nodes.push({ id: nodes.length, parent: i, depth: n.depth + 1, state, lane: 0, dead: false, wins: false })
  }
  let lanes = 0
  const lay = (n: TreeNode) => {
    const kids = nodes.filter((k) => k.parent === n.id)
    kids.forEach(lay)
    n.lane = kids.length ? (kids[0].lane + kids[kids.length - 1].lane) / 2 : lanes++
    if (kids.some((k) => k.wins)) n.wins = true
  }
  lay(nodes[0])
  return { nodes, lanes }
}

export function treeStory(m: Machine, word: string): Story {
  const { nodes, lanes } = treeOf(m, word)
  const at = trace(m, word)
  const cells = [...word]
  const steps: StoryStep[] = [{ title: 'One run, in the start state', text: 'A run is one way to follow the arrows. The machine follows every run at the same time.' }]
  const frames: MachineFrame[] = [{ title: '', active: at[0] }]
  cells.forEach((c, i) => {
    const stuck = nodes.filter((n) => n.dead && n.depth === i).length
    const runs = nodes.filter((n) => n.depth === i + 1).length
    const forks = nodes.filter((n) => n.depth === i && targets(m, n.state, c).length > 1).length
    const text = [forks ? `${forks > 1 ? 'Runs split' : 'A run splits'}, because two arrows fit.` : '', stuck ? `${stuck > 1 ? `${stuck} runs have` : 'One run has'} no arrow and ${stuck > 1 ? 'die' : 'dies'}.` : ''].filter(Boolean).join(' ')
    steps.push({ title: `Read ${c}: ${plural(runs, 'run')} alive`, text: text || (nodes.filter((n) => n.depth === i).length > 1 ? 'Each run has exactly one arrow to follow.' : 'The run has exactly one arrow to follow.') })
    frames.push({ title: '', active: at[i + 1], lit: arrows(m, at[i], c) })
  })
  const wins = nodes.filter((n) => n.wins && n.depth === word.length).length
  const alive = nodes.filter((n) => n.depth === word.length).length
  steps.push({ title: wins ? `${wins === 1 ? 'One run ends' : `${wins} runs end`} in a double ring` : alive ? 'No run ends in a double ring' : 'Every run died', text: wins ? 'The other runs do not matter. One success is enough.' : 'To reject, every single run has to fail.', result: wins ? 'Accepted.' : 'Rejected.' })
  frames.push({ title: '', active: at[word.length], verdict: wins ? 'accept' : 'reject' })
  const upto = steps.map((_, i) => Math.min(i, word.length))
  return { steps, rest: 'first', tape: steps.map((_, i) => ({ cells, read: upto[i], verdict: i === steps.length - 1 ? frames[i].verdict : undefined })), panes: [{ kind: 'machine', machine: m, frames, wide: true }, { kind: 'tree', nodes, lanes, depth: word.length, upto, done: steps.length - 1 }] }
}

/** Two machines, NFA or DFA, on one string. */
export function versusStory(a: { name: string; machine: Machine }, b: { name: string; machine: Machine }, word: string): Story {
  const sides = [a, b].map((s) => ({ ...s, at: trace(s.machine, word) }))
  const cells = [...word]
  const steps: StoryStep[] = []
  const frames: MachineFrame[][] = [[], []]
  for (let i = 0; i <= cells.length + 1; i++) {
    const read = Math.min(i, cells.length)
    const end = i > cells.length
    sides.forEach((s, k) => frames[k].push({ title: '', active: s.at[read], lit: i && !end ? arrows(s.machine, s.at[i - 1], cells[i - 1]) : undefined, verdict: end ? verdictOf(s.machine, s.at[read]) : undefined }))
    if (end) {
      const [x, y] = [0, 1].map((k) => frames[k][i].verdict)
      steps.push({ title: x === y ? 'Same answer' : 'Different answers', text: `${a.name}: ${x}ed. ${b.name}: ${y}ed.`, result: x === y ? 'This string does not tell them apart.' : 'One such string proves the languages differ.' })
    } else steps.push({ title: i ? `Read ${cells[i - 1]}` : 'Both start together', text: `${a.name}: ${braces(sides[0].at[read])}. ${b.name}: ${braces(sides[1].at[read])}.` })
  }
  return { steps, rest: 'first', tape: steps.map((_, i) => ({ cells, read: Math.min(i, cells.length) })), panes: sides.map((s, k) => ({ kind: 'machine', name: s.name, machine: s.machine, frames: frames[k], note: frames[k].map((f) => (f.verdict ? `${f.verdict}ed` : '')) })) }
}

/** The swap: the same arrows, the other rings, and one string both machines accept or both reject. */
export const swapStory = (m: Machine, word: string) => versusStory({ name: 'Original', machine: m }, { name: 'Rings swapped', machine: swapped(m) }, word)
/** The shortest string with the same verdict before and after the swap: the proof that the swap is not a complement. */
export function sameBothWays(m: Machine): string | null {
  const s = swapped(m)
  for (const w of strings(m.alphabet, 7)) if (verdictOf(m, trace(m, w).pop()!) === verdictOf(s, trace(s, w).pop()!)) return w
  return null
}

/* ── Building an NFA ─────────────────────────────────────────────────── */

export type Guess = { goal: 'ends' | 'contains'; w: string } | { goal: 'from-end'; k: number; sym: string }

export function guessMachine(g: Guess, alphabet: string[]): Machine {
  const n = g.goal === 'from-end' ? g.k : g.w.length
  const ids = Array.from({ length: n + 1 }, (_, i) => (i ? (g.goal === 'from-end' ? `+${i - 1}` : g.w.slice(0, i)) : 'wait'))
  const delta: Machine['delta'] = Object.fromEntries(ids.map((q) => [q, {}]))
  for (const c of alphabet) delta.wait[c] = 'wait'
  for (let i = 0; i < n; i++)
    for (const c of g.goal === 'from-end' ? (i ? alphabet : [g.sym]) : [g.w[i]]) delta[ids[i]][c] = i ? ids[i + 1] : ['wait', ids[1]]
  if (g.goal === 'contains') for (const c of alphabet) delta[ids[n]][c] = ids[n]
  return { alphabet, start: 'wait', accept: [ids[n]], states: ids.map((id, i) => ({ id, at: [i * 1.3, 0] })), delta }
}

export function guessStory(g: Guess, alphabet: string[]): Story {
  const m = guessMachine(g, alphabet)
  const ids = all(m)
  const both = list(alphabet)
  const steps: StoryStep[] = []
  const frames: MachineFrame[] = []
  const say = (s: StoryStep, states: string[], arcs: string[], accept: string[] = [], named?: string[]) => {
    steps.push(s)
    frames.push({ title: s.title, states, arcs, accept, named })
  }
  const loops = arrows(m, ['wait'], alphabet[0]).concat(...alphabet.slice(1).map((c) => arrows(m, ['wait'], c))).filter((a) => a.endsWith('|wait'))
  say({ title: 'Wait', text: `Loop on ${both}. This part of the string does not matter, so read it without remembering anything.` }, ['wait'], loops, [], ['wait'])
  let arcs = [...loops]
  const chain = ids.slice(1)
  if (g.goal === 'from-end') {
    arcs = [...arcs, `wait|${g.sym}|+0`]
    say({ title: `Guess: this ${g.sym} is the one`, text: `On ${g.sym} the machine may stay, or jump. The jump says “this is the ${g.sym} the question asks about”.` }, ids.slice(0, 2), arcs, [], ['+0'])
    if (g.k > 1) {
      for (let i = 1; i < g.k; i++) for (const c of alphabet) arcs = [...arcs, `${ids[i]}|${c}|${ids[i + 1]}`]
      say({ title: `Check: exactly ${plural(g.k - 1, 'symbol')} must follow`, text: 'Any symbol will do. Only the number of symbols is checked.' }, ids, arcs, [], chain.slice(1))
    }
  } else {
    arcs = [...arcs, `wait|${g.w[0]}|${ids[1]}`]
    say({ title: `Guess: ${g.w} starts here`, text: `On ${g.w[0]} the machine may stay, or jump. The jump says “${g.w} starts with this symbol”.` }, ids.slice(0, 2), arcs, [], [ids[1]])
    if (g.w.length > 1) {
      for (let i = 1; i < g.w.length; i++) arcs = [...arcs, `${ids[i]}|${g.w[i]}|${ids[i + 1]}`]
      say({ title: `Check the rest of ${g.w}`, text: 'One arrow per symbol. A wrong guess meets a missing arrow and dies, so no way back is needed.' }, ids, arcs, [], chain.slice(1))
    }
  }
  const last = ids[ids.length - 1]
  if (g.goal === 'contains') arcs = [...arcs, ...alphabet.map((c) => `${last}|${c}|${last}`)]
  const d = smallestSize(m)
  say({ title: g.goal === 'contains' ? 'Found once is enough: accept and loop' : 'Accept, and allow nothing after it', text: g.goal === 'contains' ? 'Whatever follows, the pattern has been seen.' : 'No arrow leaves the last state. A guess made too early dies here.', result: `${ids.length} states. The smallest DFA has ${d}.` }, ids, arcs, [last], [last])
  return { steps, rest: 'last', panes: [{ kind: 'machine', machine: m, frames, wide: true }] }
}

/** All substrings of w: the chain, the jumps from the start, and why no state can be saved. */
export function substringMachine(w: string, alphabet: string[]): Machine {
  const ids = Array.from({ length: w.length + 1 }, (_, i) => String(i))
  const delta: Machine['delta'] = Object.fromEntries(ids.map((q) => [q, {}]))
  for (const c of alphabet) {
    const to = [...w].flatMap((x, i) => (x === c ? [String(i + 1)] : []))
    if (to.length) delta['0'][c] = to
  }
  for (let i = 1; i < w.length; i++) delta[String(i)][w[i]] = String(i + 1)
  return { alphabet, start: '0', accept: ids, states: ids.map((id, i) => ({ id, at: [i * 1.25, 0] })), delta }
}
export function substringStory(w: string, alphabet: string[]): Story {
  const m = substringMachine(w, alphabet)
  const ids = all(m)
  const chain = [...w].map((c, i) => `${i}|${c}|${i + 1}`)
  const every = Object.keys(m.delta).flatMap((q) => alphabet.flatMap((c) => arrows(m, [q], c)))
  const n = w.length
  const steps: StoryStep[] = [
    { title: `Write ${w} as a path`, text: `${n} symbols need ${n + 1} stops: before the first symbol, and after each one.` },
    { title: 'Stop anywhere', text: 'A substring may end early, so every state accepts.' },
    { title: 'Start anywhere', text: 'A substring may begin late. The first symbol jumps from the start to any place where that symbol sits.', result: `${n + 1} states accept exactly the substrings of ${w}.` },
    { title: `Why not ${n} states?`, text: `${w} itself visits ${n + 1} stops. With ${n} states two stops would be the same state, a loop, and going round it again would accept a string longer than ${w}.` },
  ]
  const frames: MachineFrame[] = [
    { title: '', states: ids, arcs: chain, accept: [], named: ids },
    { title: '', states: ids, arcs: chain, accept: ids, named: ids },
    { title: '', states: ids, arcs: every, accept: ids, named: ['0'] },
    { title: '', states: ids, arcs: every, accept: ids, active: ids },
  ]
  return { steps, rest: 'last', panes: [{ kind: 'machine', machine: m, frames, wide: true }] }
}

/* ── ε-moves ─────────────────────────────────────────────────────────── */

/** Reads the shortest strings one after another and keeps the answers. */
export function listStory(m: Machine, words: string[], says: string, others: string): Story {
  const steps: StoryStep[] = []
  const frames: MachineFrame[] = []
  const rows: Row[][] = []
  const done: Row[] = []
  const loop = m.states.map((s) => ({ q: s.id, c: closure(m, [s.id]) }))
  const eps = Object.keys(m.delta).flatMap((q) => arrows(m, [q], EPS))
  steps.push({ title: 'First, what is free?', text: `${loop.filter((x) => x.c.length > 1).map((x) => `From ${x.q} the ε-arrows reach ${braces(x.c)}`).join('. ')}.` })
  frames.push({ title: '', active: undefined, lit: eps })
  rows.push([])
  for (const w of words) {
    const live = trace(m, w).pop()!
    const v = verdictOf(m, live)
    steps.push({ title: `${show(w)}: ${v}ed`, text: `It ends with ${braces(live)}${v === 'accept' ? `, and ${list(live.filter((q) => m.accept.includes(q)))} accepts` : live.length > 1 ? ', and no state there accepts' : live.length ? ', which does not accept' : ''}.` })
    frames.push({ title: '', active: live, verdict: v })
    done.push({ cells: [show(w), v === 'accept' ? 'yes' : 'no'], tone: v === 'accept' ? 'good' : 'bad' })
    rows.push([...done])
  }
  steps.push({ title: 'Now name the pattern', text: `Accepted: ${says}.`, result: `The complement: ${others}.` })
  frames.push({ title: '' })
  rows.push([...done])
  return { steps, rest: 'first', panes: [{ kind: 'machine', machine: m, frames }, { kind: 'table', name: 'Shortest strings', head: ['String', 'Accepted'], frames: rows, mono: true }] }
}

export type Join = 'union' | 'concat' | 'star'
/** Two machines joined by ε-arrows. Their states must not share a name; each keeps its own places. */
export function joined(op: Join, a: Machine, b: Machine): { machine: Machine; added: string[] } {
  const wide = Math.max(...a.states.map((s) => s.at[0]))
  const states = [
    ...(op === 'concat' ? [] : [{ id: 'S', at: [0, op === 'union' ? 0.65 : 0] as [number, number] }]),
    ...a.states.map((s) => ({ ...s, at: [s.at[0] + (op === 'concat' ? 0 : 1.2), s.at[1]] as [number, number] })),
    ...(op === 'star' ? [] : b.states.map((s) => ({ ...s, at: (op === 'union' ? [s.at[0] + 1.2, s.at[1] + 1.3] : [s.at[0] + wide + 1.3, s.at[1]]) as [number, number] }))),
  ]
  const delta: Machine['delta'] = Object.fromEntries(states.map((s) => [s.id, { ...(a.delta[s.id] ?? (op === 'star' ? undefined : b.delta[s.id]) ?? {}) }]))
  const added: string[] = []
  const free = (p: string, q: string) => {
    delta[p][EPS] = [...[delta[p][EPS] ?? []].flat(), q]
    added.push(`${p}|${EPS}|${q}`)
  }
  if (op === 'union') [a, b].forEach((x) => free('S', x.start))
  if (op === 'concat') a.accept.forEach((q) => free(q, b.start))
  if (op === 'star') {
    free('S', a.start)
    a.accept.forEach((q) => free(q, a.start))
  }
  return { added, machine: { alphabet: a.alphabet, states, delta, start: op === 'concat' ? a.start : 'S', accept: op === 'union' ? [...a.accept, ...b.accept] : op === 'concat' ? b.accept : ['S', ...a.accept] } }
}
export function joinStory(op: Join, a: Machine, b: Machine, names: { a: string; b: string }, tries: string[]): Story {
  const { machine: m, added } = joined(op, a, b)
  const ids = all(m)
  const old = ids.filter((q) => q !== 'S')
  const arcsOld = old.flatMap((q) => m.alphabet.flatMap((c) => arrows(m, [q], c)))
  const steps: StoryStep[] = []
  const frames: MachineFrame[] = []
  const say = (s: StoryStep, f: Omit<MachineFrame, 'title'>) => {
    steps.push(s)
    frames.push({ title: '', ...f })
  }
  const rings = op === 'star' ? a.accept : [...a.accept, ...b.accept]
  say(op === 'star' ? { title: `One machine for ${names.a}`, text: 'We want any number of its strings, one after another, and also no string at all.' } : { title: 'Two machines', text: `One accepts ${names.a}, the other ${names.b}. Their arrows stay as they are.` }, { states: old, arcs: arcsOld, accept: rings })
  if (op === 'union') {
    say({ title: 'Add a new start S', text: 'It reads nothing. It only chooses.' }, { states: ids, arcs: arcsOld, accept: rings, named: ['S'] })
    say({ title: `ε from S to ${a.start} and to ${b.start}`, text: 'Both machines now run at the same time. A string is accepted when either one accepts it.', result: `Union: ${names.a}, or ${names.b}.` }, { states: ids, arcs: [...arcsOld, ...added], accept: rings, named: ['S'] })
  } else if (op === 'concat') {
    say({ title: `ε from ${list(a.accept)} to ${b.start}`, text: 'When the first part is finished, the second part may begin. No symbol is read in between.' }, { states: ids, arcs: [...arcsOld, ...added], accept: rings, named: [...a.accept, b.start] })
    say({ title: `${list(a.accept)} ${a.accept.length > 1 ? 'lose their rings' : 'loses its ring'}`, text: `With the ring left on, the machine would accept the first part alone.`, result: `Concatenation: ${names.a}, then ${names.b}.` }, { states: ids, arcs: [...arcsOld, ...added], accept: m.accept, named: a.accept })
  } else {
    say({ title: `ε from ${list(a.accept)} back to ${a.start}`, text: 'After one string is finished, the next one may begin.' }, { states: old, arcs: [...arcsOld, ...added.slice(1)], accept: rings, named: a.accept })
    say({ title: 'Add a new accepting start S', text: `It accepts ε. Giving ${a.start} a ring instead would be wrong: ${a.start} has a loop, so it would accept strings that are not finished.`, result: `Star: any number of strings from ${names.a}.` }, { states: ids, arcs: [...arcsOld, ...added], accept: m.accept, named: ['S'] })
  }
  const rows = tries.map((w): Row => ({ cells: [show(w), verdictOf(m, trace(m, w).pop()!) === 'accept' ? 'yes' : 'no'], tone: verdictOf(m, trace(m, w).pop()!) === 'accept' ? 'good' : 'bad' }))
  return { steps, rest: 'last', panes: [{ kind: 'machine', machine: m, frames, wide: true }, { kind: 'table', name: 'Test it', head: ['String', 'Accepted'], frames: steps.map((_, i) => (i === steps.length - 1 ? rows : [])), mono: true, wide: true }] }
}

/** The same states without ε: close, read and close again becomes one arrow. */
export function removeStory(m: Machine): Story {
  const plain = withoutEps(m)
  const ids = all(m)
  const steps: StoryStep[] = [{ title: 'Keep the states, lose the ε-arrows', text: 'For each state ask: where can I be after reading one symbol, with free moves before it and after it?' }]
  const left: MachineFrame[] = [{ title: '', lit: ids.flatMap((q) => arrows(m, [q], EPS)) }]
  const right: MachineFrame[] = [{ title: '', states: ids, arcs: [], accept: [] }]
  const rows: Row[][] = [[]]
  const done: Row[] = []
  let arcs: string[] = []
  for (const q of ids) {
    const near = closure(m, [q])
    const to = m.alphabet.map((c) => step(m, near, c))
    const text = m.alphabet.map((c, i) => `On ${c}: ${to[i].length ? list(to[i]) : 'nowhere'}.`).join(' ')
    arcs = [...arcs, ...m.alphabet.flatMap((c) => arrows(plain, [q], c))]
    const row = { cells: [q, setName(near), ...to.map((t) => setName(t))] }
    steps.push({ title: near.length > 1 ? `From ${q}, for free: ${braces(near)}` : `${q} has no free move`, text: `${text} These become the arrows of ${q}.` })
    left.push({ title: '', active: near, lit: [...near.flatMap((x) => arrows(m, [x], EPS)), ...m.alphabet.flatMap((c) => arrows(m, near, c))] })
    right.push({ title: '', states: ids, arcs: [...arcs], accept: [], named: [q] })
    rows.push([...done, { ...row, tone: 'now' }])
    done.push(row)
  }
  const fresh = plain.accept.filter((q) => !m.accept.includes(q))
  steps.push({ title: `Ring every state that reaches ${list(m.accept)} for free`, text: fresh.length ? `${list(fresh)} ${fresh.length > 1 ? 'get rings' : 'gets a ring'} too. Without it, strings that ended with a free move would be lost.` : 'No new ring is needed here.', result: `Same language, same ${ids.length} states, no ε.` })
  left.push({ title: '' })
  right.push({ title: '', states: ids, arcs, accept: plain.accept, named: fresh })
  rows.push([...done])
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: 'With ε', machine: m, frames: left }, { kind: 'table', name: 'Close, read, close', head: ['State', 'Closure', ...m.alphabet.map((c) => `on ${c}`)], frames: rows, mono: true }, { kind: 'machine', name: 'Without ε', machine: plain, frames: right, wide: true }] }
}

/* ── NFA to DFA ──────────────────────────────────────────────────────── */

export function subsetStory(m: Machine): Story {
  const { sets, machine } = subsets(m)
  const d = place(machine)
  const steps: StoryStep[] = []
  const left: MachineFrame[] = []
  const right: MachineFrame[] = []
  const rows: Row[][] = []
  const known = [setName(sets[0])]
  let arcs: string[] = []
  const table: Row[] = []
  const say = (s: StoryStep, l: Omit<MachineFrame, 'title'>, named: string[], accept: string[] = [], now?: Row) => {
    steps.push(s)
    left.push({ title: '', ...l })
    right.push({ title: '', states: [...known], arcs: [...arcs], accept, named })
    rows.push(now ? [...table, { ...now, tone: 'now' }] : [...table])
  }
  const free = sets[0].length > 1
  say({ title: `Start with ${braces(sets[0])}`, text: free ? `The start state together with everything ε reaches from it. This set is one state of the DFA, called ${setName(sets[0])}.` : `The live set before anything is read. It is one state of the DFA.` }, { active: sets[0] }, [known[0]], [], { cells: [known[0], ...m.alphabet.map(() => '')] })
  sets.forEach((s) => {
    const name = setName(s)
    const to = m.alphabet.map((c) => setName(step(m, s, c)))
    const fresh = [...new Set(to)].filter((t) => !known.includes(t))
    known.push(...fresh)
    arcs = [...arcs, ...m.alphabet.map((c, i) => `${name}|${c}|${to[i]}`)]
    const row = { cells: [name, ...to] }
    const text = s.length ? m.alphabet.map((c) => `On ${c}: ${each(m, s, c)}.`).join(' ') : 'From no state you can only reach no state. This is the dead state.'
    say({ title: s.length ? `Row ${name}` : 'Row ∅', text: text.length > 230 ? 'Move every state of the set, then collect where they land.' : text, result: fresh.length ? `New: ${list(fresh)}.` : 'Nothing new.' }, { active: s, lit: m.alphabet.flatMap((c) => arrows(m, s, c)) }, fresh.length ? fresh : [name], [], row)
    table.push(row)
  })
  const n = m.states.length
  say({ title: `Ring every set that holds ${list(m.accept)}`, text: 'A set accepts when at least one state in it does.', result: `${plural(sets.length, 'state')}, out of ${2 ** n} possible subsets of ${n} states.` }, {}, d.accept, d.accept)
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: 'NFA', machine: m, frames: left, wide: true }, { kind: 'table', name: 'Table', head: ['Set', ...m.alphabet.map((c) => `on ${c}`)], frames: rows, mono: true }, { kind: 'machine', name: 'DFA', machine: d, frames: right }] }
}

/** Read a machine backwards, and count both smallest DFAs. */
export function reverseStory(m: Machine, name: string, tries: string[]): Story {
  const back = reversed(m)
  const one = m.accept.length === 1
  const old = all(m)
  const every = old.flatMap((q) => m.alphabet.flatMap((c) => arrows(back, [q], c)))
  const [x, y] = [smallestSize(m), smallestSize(back)]
  const yes = (mm: Machine, w: string) => (verdictOf(mm, trace(mm, w).pop()!) === 'accept' ? 'yes' : 'no')
  const turn = (w: string) => [...w].reverse().join('')
  const rows = tries.map((w): Row => ({ cells: [show(w), yes(m, w), show(turn(w)), yes(back, turn(w))] }))
  const steps: StoryStep[] = [
    { title: `L: ${name}`, text: 'An accepted string is a path from the start to a ring. Read the same path from the other end.' },
    { title: 'Turn every arrow round', text: 'An arrow from p to q becomes an arrow from q to p, with the same symbol.' },
    one
      ? { title: 'Change over start and ring', text: `${m.accept[0]} is the new start, and ${m.start} gets the only ring.` }
      : { title: 'Several rings: add one new start', text: `S reaches ${list(m.accept)} by ε, because a path may begin at any old ring. ${m.start} gets the only ring.` },
    { title: 'Now it is an NFA', text: 'Two arrows may leave a state on one symbol, so count its DFA with the subset construction.', result: `Smallest DFA: ${x} for L, ${y} for its reverse.` },
  ]
  const frames: MachineFrame[] = [
    { title: '', states: [], arcs: [], accept: [] },
    { title: '', states: old, arcs: every, accept: [] },
    { title: '', accept: back.accept, named: [back.start, m.start] },
    { title: '' },
  ]
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: 'L', machine: m, frames: steps.map(() => ({ title: '' })) }, { kind: 'machine', name: 'L read backwards', machine: back, frames }, { kind: 'table', name: 'Test it', head: ['String', 'In L', 'Backwards', 'Accepted'], frames: [[], [], [], rows], mono: true, wide: true }] }
}

/** k-th from the end: the NFA with one guess against the DFA that remembers a whole window. */
export function windowStory(k: number, sym: string, alphabet: string[], dfa: Machine, word: string): Story {
  const m = guessMachine({ goal: 'from-end', k, sym }, alphabet)
  const [x, y] = [trace(m, word), trace(dfa, word)]
  const cells = [...word]
  const steps: StoryStep[] = [{ title: `${m.states.length} states against ${dfa.states.length}`, text: `The NFA guesses which ${sym} counts. The DFA cannot guess, so it keeps the last ${k > 1 ? `${k} symbols` : 'symbol'}. Before ${k > 1 ? 'that many are read, the missing ones count' : 'anything is read, that counts'} as ${alphabet.find((c) => c !== sym)}.` }]
  cells.forEach((c, i) => {
    const w = y[i + 1][0]
    steps.push({ title: `Read ${c}: the window is ${labelOf(dfa, w)}`, text: `The oldest symbol drops out and ${c} comes in. The NFA has ${plural(x[i + 1].length, 'live state')}.` })
  })
  const v = verdictOf(dfa, y[cells.length])
  steps.push({ title: `The window is ${labelOf(dfa, y[cells.length][0])}`, text: `${k > 1 ? 'Its oldest' : 'That'} symbol is ${v === 'accept' ? sym : `not ${sym}`}.`, result: `Both ${v}. ${alphabet.length}${'¹²³'[k - 1]} = ${dfa.states.length} windows, and no two may share a state.` })
  const f = (mm: Machine, at: string[][]): MachineFrame[] => steps.map((_, i) => ({ title: '', active: at[Math.min(i, cells.length)], lit: i && i <= cells.length ? arrows(mm, at[i - 1], cells[i - 1]) : undefined, verdict: i > cells.length ? v : undefined }))
  return { steps, rest: 'first', tape: steps.map((_, i) => ({ cells, read: Math.min(i, cells.length), verdict: i > cells.length ? v : undefined })), panes: [{ kind: 'machine', name: `NFA: ${m.states.length} states`, machine: m, frames: f(m, x) }, { kind: 'machine', name: `Smallest DFA: ${dfa.states.length} states`, machine: dfa, frames: f(dfa, y) }] }
}

/** One NFA with n states whose smallest DFA has exactly m: which claims about n and m survive it? */
export function sizesStory(m: Machine, more = true): Story {
  const n = m.states.length
  const small = smallest(subsets(m).machine)
  const d = place({ ...small, states: small.states.map((s, i) => ({ ...s, id: s.id, label: String(i + 1) })) })
  const k = d.states.length
  const claims: [string, boolean][] = [[`m ≤ 2ⁿ`, k <= 2 ** n], [`n ≤ m`, n <= k], [`m ≤ n²`, k <= n * n], [`m = 2ⁿ`, k === 2 ** n]]
  const rows = claims.map(([c, ok]): Row => ({ cells: [c, ok ? 'holds here' : 'broken here'], tone: ok ? 'good' : 'bad' }))
  const steps: StoryStep[] = [
    { title: `An NFA with n = ${n} states`, text: 'Nothing says it is the smallest one for its language.' },
    { title: `Its smallest DFA has m = ${k}`, text: 'Found by the subset construction, then by merging states that behave alike.' },
    { title: 'Test every claim on this pair', text: 'One pair that breaks a claim is enough: the claim is not “necessarily true”.', result: k === 2 ** n ? 'The limit 2ⁿ is reached. Nothing larger is possible.' : `${more ? 'Change m: every' : 'Every'} value from 1 to ${2 ** n} can happen.` },
  ]
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: `NFA, n = ${n}`, machine: m, frames: steps.map(() => ({ title: '' })) }, { kind: 'machine', name: `Smallest DFA, m = ${k}`, machine: d, frames: [{ title: '', states: [], arcs: [] }, { title: '' }, { title: '' }] }, { kind: 'table', name: 'Claims', head: ['Claim', 'This pair'], frames: [[], [], rows], wide: true }] }
}

/* ── Two DFAs ────────────────────────────────────────────────────────── */

/** The product on its grid: columns follow the larger machine, rows the other. */
function onGrid(a: Machine, b: Machine, m: Machine): Machine {
  const at = (id: string): [number, number] => {
    const [p, q] = id.split(',')
    const [i, j] = [all(a).indexOf(p), all(b).indexOf(q)]
    return all(b).length > all(a).length ? [j * 1.5, i * 1.35] : [i * 1.5, j * 1.35]
  }
  return { ...m, states: m.states.map((s) => ({ ...s, at: at(s.id) })) }
}
const JOINS: Record<Op, string> = { and: 'both parts accept', or: 'at least one part accepts', minus: 'the first part accepts and the second does not' }

export function productStory(a: { name: string; machine: Machine }, b: { name: string; machine: Machine }, op: Op): Story {
  const { pairs, machine } = productOf(a.machine, b.machine, op)
  const d = onGrid(a.machine, b.machine, machine)
  const { alphabet } = d
  const known = [d.start]
  let arcs: string[] = []
  const steps: StoryStep[] = [{ title: `Start in ${d.start}`, text: 'One state of the product is a pair: where the first machine is, and where the second is.' }]
  const frames: MachineFrame[] = [{ title: '', states: [...known], arcs: [], accept: [], named: [d.start] }]
  const sides: MachineFrame[][] = [[{ title: '', active: [a.machine.start] }], [{ title: '', active: [b.machine.start] }]]
  for (const { p, q } of pairs) {
    const id = pairName(p, q)
    const to = alphabet.map((c) => d.delta[id][c] as string)
    const fresh = [...new Set(to)].filter((t) => !known.includes(t))
    known.push(...fresh)
    arcs = [...arcs, ...alphabet.map((c, i) => `${id}|${c}|${to[i]}`)]
    steps.push({ title: `From ${id}`, text: alphabet.map((c, i) => `On ${c}: ${p} goes to ${to[i].split(',')[0]}, ${q} goes to ${to[i].split(',')[1]}, so ${to[i]}.`).join(' '), result: fresh.length ? `New: ${list(fresh.map((f) => `(${f})`))}.` : 'Nothing new.' })
    frames.push({ title: '', states: [...known], arcs: [...arcs], accept: [], named: fresh.length ? fresh : [id] })
    sides[0].push({ title: '', active: [p], lit: alphabet.flatMap((c) => arrows(a.machine, [p], c)) })
    sides[1].push({ title: '', active: [q], lit: alphabet.flatMap((c) => arrows(b.machine, [q], c)) })
  }
  const least = rounds(d).pop()!.groups.length
  const total = a.machine.states.length * b.machine.states.length
  steps.push({ title: `Ring the pairs where ${JOINS[op]}`, text: d.accept.length ? `${list(d.accept.map((x) => `(${x})`))}.` : 'There is no such pair, so nothing is accepted.', result: `${pairs.length} of ${total} pairs are reached. The smallest DFA has ${plural(least, 'state')}.` })
  frames.push({ title: '', states: [...known], arcs, accept: d.accept, named: d.accept })
  sides.forEach((s) => s.push({ title: '' }))
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: a.name, machine: a.machine, frames: sides[0] }, { kind: 'machine', name: b.name, machine: b.machine, frames: sides[1] }, { kind: 'machine', name: 'Product', machine: d, frames, wide: true }] }
}

/** Two machines and their pair on one string. */
export function togetherStory(a: { name: string; machine: Machine }, b: { name: string; machine: Machine }, op: Op, word: string): Story {
  const d = onGrid(a.machine, b.machine, productOf(a.machine, b.machine, op).machine)
  const at = [a.machine, b.machine, d].map((m) => trace(m, word))
  const cells = [...word]
  const end = cells.length + 1
  const v = verdictOf(d, at[2][cells.length])
  const steps: StoryStep[] = Array.from({ length: end + 1 }, (_, i) => {
    const pair = at[2][Math.min(i, cells.length)][0]
    if (i === end) return { title: `The string ends in (${pair})`, text: `Accept when ${JOINS[op]}.`, result: `${v === 'accept' ? 'Accepted' : 'Rejected'}.` }
    return { title: i ? `Read ${cells[i - 1]}: the pair is (${pair})` : `Start in (${pair})`, text: i ? 'Each part moves by its own arrows and ignores the other.' : 'Two fingers, one on each machine. Written side by side they are one state.' }
  })
  const f = (m: Machine, xs: string[][]): MachineFrame[] => steps.map((_, i) => ({ title: '', active: xs[Math.min(i, cells.length)], lit: i && i < end ? arrows(m, xs[i - 1], cells[i - 1]) : undefined, verdict: i === end ? verdictOf(m, xs[cells.length]) : undefined }))
  return { steps, rest: 'first', tape: steps.map((_, i) => ({ cells, read: Math.min(i, cells.length), verdict: i === end ? v : undefined })), panes: [{ kind: 'machine', name: a.name, machine: a.machine, frames: f(a.machine, at[0]) }, { kind: 'machine', name: b.name, machine: b.machine, frames: f(b.machine, at[1]) }, { kind: 'machine', name: 'The pair', machine: d, frames: f(d, at[2]), wide: true }] }
}

/** Complement: complete the machine, then swap; or swap too early and see what goes wrong. */
export function complementStory(m: Machine, says: { yes: string; no: string }, careful: boolean, tries: string[], deadAt: [number, number]): Story {
  const full = completed(m, 'dead', deadAt)
  const partial = full !== m
  const old = all(m)
  const inner = old.flatMap((q) => m.alphabet.flatMap((c) => arrows(m, [q], c)))
  const outer = all(full).flatMap((q) => m.alphabet.flatMap((c) => arrows(full, [q], c)))
  const used = careful ? full : m
  const flip = swapped(used)
  const steps: StoryStep[] = [{ title: `Accepts ${says.yes}`, text: partial ? 'Some arrows are missing. A string that meets a gap is rejected.' : 'Every state has an arrow for every symbol.' }]
  const frames: MachineFrame[] = [{ title: '', states: old, arcs: inner, accept: m.accept }]
  if (careful && partial) {
    steps.push({ title: 'First give every gap an arrow', text: 'All missing arrows go to one dead state. Now every string ends in some state.' })
    frames.push({ title: '', states: all(full), arcs: outer, accept: m.accept, named: ['dead'] })
  }
  const wrong = strings(m.alphabet, 6)
  let bad: string | null = null
  for (const w of wrong) {
    if ((verdictOf(m, trace(m, w).pop()!) === 'accept') === (verdictOf(flip, trace(flip, w).pop()!) === 'accept')) {
      bad = w
      break
    }
  }
  steps.push({ title: 'Swap the rings', text: careful ? 'Every string still ends in the same state as before. Only the answer there has changed.' : 'The gaps are still gaps.', result: bad === null ? `Accepts ${says.no}. Each string has changed its answer.` : `Wrong: ${show(bad)} is rejected before and after the swap.` })
  frames.push({ title: '', states: all(used), arcs: careful ? outer : inner, accept: flip.accept, named: flip.accept })
  const words = bad !== null && !tries.includes(bad) ? [...tries, bad] : tries
  const yes = (x: Machine, w: string) => (verdictOf(x, trace(x, w).pop()!) === 'accept' ? 'yes' : 'no')
  const rows = words.map((w): Row => ({ cells: [show(w), yes(m, w), yes(flip, w)], tone: yes(m, w) === yes(flip, w) ? 'bad' : undefined }))
  return { steps, rest: 'last', panes: [{ kind: 'machine', machine: full, frames }, { kind: 'table', name: 'Accepted?', head: ['String', 'Before', 'After'], frames: steps.map((_, i) => (i === steps.length - 1 ? rows : rows.map((r) => ({ cells: [r.cells[0], r.cells[1], ''] })))), mono: true }] }
}

/** Is L(a) inside L(b)? Search the pairs for one that accepts in a and not in b. */
export function insideStory(a: { name: string; machine: Machine }, b: { name: string; machine: Machine }): Story {
  const { pairs } = productOf(a.machine, b.machine, 'minus')
  const steps: StoryStep[] = [{ title: 'What would break it?', text: `One string accepted by the first machine and rejected by the second. Walk through the pairs, shortest string first.` }]
  const frames: MachineFrame[][] = [[{ title: '' }], [{ title: '' }]]
  const rows: Row[][] = [[]]
  const done: Row[] = []
  let found: string | null = null
  for (const t of pairs) {
    const [x, y] = [a.machine.accept.includes(t.p), b.machine.accept.includes(t.q)]
    const bad = x && !y
    done.push({ cells: [show(t.word), pairName(t.p, t.q), x ? 'yes' : 'no', y ? 'yes' : 'no'], tone: bad ? 'bad' : undefined })
    steps.push({ title: `${show(t.word)} reaches (${pairName(t.p, t.q)})`, text: bad ? 'The first accepts, the second does not. This is the pair we were looking for.' : x ? 'Both accept, so this pair does no harm.' : 'The first does not accept, so this pair does no harm.' })
    frames[0].push({ title: '', active: [t.p], verdict: x ? 'accept' : 'reject' })
    frames[1].push({ title: '', active: [t.q], verdict: y ? 'accept' : 'reject' })
    rows.push([...done])
    if (bad) {
      found = t.word
      break
    }
  }
  steps.push(found === null ? { title: 'Every pair is checked', text: `There are only ${pairs.length} pairs to reach, and none is bad.`, result: `Yes: everything the first accepts, the second accepts too.` } : { title: 'One bad pair is enough', text: `The string ${show(found)} is the counterexample.`, result: `No: the first language is not inside the second.` })
  frames.forEach((f) => f.push({ title: '' }))
  rows.push([...done])
  return { steps, rest: 'first', panes: [{ kind: 'machine', name: a.name, machine: a.machine, frames: frames[0] }, { kind: 'machine', name: b.name, machine: b.machine, frames: frames[1] }, { kind: 'table', name: 'Pairs', head: ['String', 'Pair', 'First', 'Second'], frames: rows, wide: true, mono: true }] }
}

/** Do two DFAs accept the same strings? Walk the pairs; one pair with different answers is enough. */
export function equalStory(a: { name: string; machine: Machine }, b: { name: string; machine: Machine }): Story {
  const { pairs } = productOf(a.machine, b.machine, 'or')
  const steps: StoryStep[] = [{ title: 'Start both machines together', text: 'Walk through the pairs, shortest string first. Stop at the first pair with different answers.' }]
  const frames: MachineFrame[][] = [[{ title: '' }], [{ title: '' }]]
  const rows: Row[][] = [[]]
  const done: Row[] = []
  let found: string | null = null
  for (const t of pairs) {
    const [x, y] = [a.machine.accept.includes(t.p), b.machine.accept.includes(t.q)]
    done.push({ cells: [show(t.word), pairName(t.p, t.q), x === y ? 'same' : 'different'], tone: x === y ? undefined : 'bad' })
    steps.push({ title: `${show(t.word)} reaches (${pairName(t.p, t.q)})`, text: x === y ? (x ? 'Both accept.' : 'Neither accepts.') : `${x ? a.name : b.name} accepts and ${x ? b.name : a.name} does not.` })
    frames[0].push({ title: '', active: [t.p], verdict: x ? 'accept' : 'reject' })
    frames[1].push({ title: '', active: [t.q], verdict: y ? 'accept' : 'reject' })
    rows.push([...done])
    if (x !== y) {
      found = t.word
      break
    }
  }
  steps.push(found === null ? { title: 'No new pair can be reached', text: `Every string ends in one of these ${pairs.length} pairs, and the answers agree in all of them.`, result: 'The two machines accept the same language.' } : { title: 'One different pair is enough', text: `The string ${show(found)} is the witness, and no shorter string shows it.`, result: 'The languages are not equal.' })
  frames.forEach((f) => f.push({ title: '' }))
  rows.push([...done])
  return { steps, rest: 'first', panes: [{ kind: 'machine', name: a.name, machine: a.machine, frames: frames[0] }, { kind: 'machine', name: b.name, machine: b.machine, frames: frames[1] }, { kind: 'table', name: 'Pairs', head: ['String', 'Pair', 'Answers'], frames: rows, wide: true, mono: true }] }
}

/* ── The smallest DFA ────────────────────────────────────────────────── */

/** The rounds of splitting, told on a machine; `drawn` is what the stage shows (a machine with outputs draws its own arrows). */
function splitting(m: Machine, first: ((q: string) => string) | undefined, opening: StoryStep, drawn: Machine, last: (n: number) => StoryStep, shape: Machine): Story {
  const rs = rounds(m, first)
  const live = rs[0].groups.flat()
  const gone = all(m).filter((q) => !live.includes(q))
  const keep = all(m).filter((q) => live.includes(q))
  const arcs = (qs: string[]) => qs.flatMap((q) => drawn.alphabet.flatMap((c) => arrows(drawn, [q], c)))
  const steps: StoryStep[] = []
  const frames: MachineFrame[] = []
  const rows: Row[][] = []
  const say = (s: StoryStep, f: Omit<MachineFrame, 'title'>, r: Row[]) => {
    steps.push(s)
    frames.push({ title: '', ...f })
    rows.push(r)
  }
  if (gone.length) {
    say({ title: 'Can every state be reached?', text: `No arrow path from the start leads to ${list(gone)}.` }, { states: all(m), arcs: arcs(all(m)), named: gone }, [])
    say({ title: `Remove ${list(gone)}`, text: 'No string ever ends there, so it cannot matter.' }, { states: keep, arcs: arcs(keep) }, [])
  }
  const table = (r: string[][]) => r.map((g, i): Row => ({ cells: [String(i + 1), g.join(' ')] }))
  const badges = (r: string[][]) => Object.fromEntries(all(m).map((q) => [q, String(r.findIndex((g) => g.includes(q)) + 1 || '')]))
  rs.forEach((r, i) => {
    const text = i ? r.why.map((w) => `On ${w.symbol}, ${list(w.parts.map((p) => braces(p)))} go to different groups.`).slice(0, 2).join(' ') : opening.text
    say({ title: i ? `Split ${list(r.why.map((w) => braces(w.group)))}` : opening.title, text, result: `${r.groups.length} groups.` }, { states: keep, arcs: arcs(keep), counts: badges(r.groups), named: r.why.flatMap((w) => w.group) }, table(r.groups))
  })
  const end = rs[rs.length - 1].groups
  say({ ...last(end.length) }, { states: keep, arcs: arcs(keep), counts: badges(end) }, table(end))
  const small = steps.map((_, i): MachineFrame => (i === steps.length - 1 ? { title: '' } : { title: '', states: [], arcs: [], accept: [] }))
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: 'Before', machine: drawn, frames }, { kind: 'table', name: 'Groups', head: ['Group', 'States'], frames: rows, mono: true }, { kind: 'machine', name: 'After', machine: shape, frames: small, wide: true }] }
}
export const minimiseStory = (m: Machine): Story =>
  splitting(m, undefined, { title: 'First split: accepting against the rest', text: 'The empty string already tells these two groups apart.' }, m, (n) => ({ title: 'No symbol splits a group any more', text: 'Two states in one group agree on every string. Each group becomes one state.', result: `The smallest DFA has ${plural(n, 'state')}.` }), place(smallest(m)))

/** The same rounds for a machine that writes output. */
export function smallestWriter(w: Writer): Writer {
  const plain: Machine = { alphabet: w.alphabet, states: w.states, start: w.start, accept: [], delta: w.next }
  const groups = rounds(plain, (q) => w.alphabet.map((c) => w.out[q][c]).join()).pop()!.groups
  const home = (q: string) => setName(groups.find((g) => g.includes(q))!)
  return {
    alphabet: w.alphabet,
    start: home(w.start),
    states: groups.map((g, i) => ({ id: setName(g), at: [i * 1.3, 0] })),
    next: Object.fromEntries(groups.map((g) => [setName(g), Object.fromEntries(w.alphabet.map((c) => [c, home(w.next[g[0]][c])]))])),
    out: Object.fromEntries(groups.map((g) => [setName(g), w.out[g[0]]])),
  }
}
export function minimiseWriterStory(w: Writer): Story {
  const plain: Machine = { alphabet: w.alphabet, states: w.states, start: w.start, accept: [], delta: w.next }
  return splitting(plain, (q) => w.alphabet.map((c) => w.out[q][c]).join(), { title: 'First split: by what they write', text: `Compare the outputs on ${list(w.alphabet)}. Different outputs mean different states.` }, drawWriter(w), (n) => ({ title: 'No symbol splits a group any more', text: 'States in one group write the same output for every input. Merge them.', result: `The smallest machine has ${plural(n, 'state')}.` }), place(drawWriter(smallestWriter(w))))
}

/** The table of pairs: one box for every two states, marked round by round. */
export function pairTableStory(m: Machine): Story {
  const names = reachable(m)
  const list2 = marks(m)
  const last = Math.max(...list2.map((x) => x.round ?? 0))
  const rows = (round: number, end = false): Row[] =>
    names.slice(1).map((q, i) => ({
      cells: [q, ...names.slice(0, -1).map((p, j) => {
        if (j > i) return ' '
        const r = list2.find((x) => x.p === p && x.q === q)!.round
        if (r === null) return end ? '[=]' : '·'
        return r > round ? '·' : r === round && !end ? `[${r}]` : String(r)
      })],
    }))
  const steps: StoryStep[] = [{ title: 'One box for every pair of states', text: `${names.length} states give ${list2.length} pairs. A mark in a box means: some string tells these two apart.` }]
  const frames: MachineFrame[] = [{ title: '' }]
  const table: Row[][] = [rows(-1)]
  for (let r = 0; r <= last; r++) {
    const now = list2.filter((x) => x.round === r)
    const why = (x: { p: string; q: string }) => {
      const c = m.alphabet.find((s) => {
        const [u, v] = [targets(m, x.p, s)[0], targets(m, x.q, s)[0]]
        return list2.some((y) => y.round === r - 1 && ((y.p === u && y.q === v) || (y.p === v && y.q === u)))
      })!
      return `${x.p} and ${x.q} go to ${targets(m, x.p, c)[0]} and ${targets(m, x.q, c)[0]} on ${c}`
    }
    steps.push(r ? { title: `Round ${r}: does a symbol lead to a marked box?`, text: `${now.slice(0, 2).map(why).join('. ')}. ${now.length > 2 ? 'The other new marks work the same way.' : now.length > 1 ? 'Those boxes are marked, so mark both.' : 'That box is marked, so mark this one.'}` } : { title: 'Mark 0: exactly one of the two accepts', text: 'The empty string already tells such a pair apart.' })
    frames.push(r ? { title: '', named: [...new Set(now.flatMap((x) => [x.p, x.q]))] } : { title: '', named: m.accept })
    table.push(rows(r))
  }
  const same = list2.filter((x) => x.round === null)
  steps.push({ title: 'A round with no new mark: stop', text: same.length ? `${same.length > 1 ? 'Boxes' : 'Box'} without a mark, shown as =: ${list(same.map((x) => `${x.p}${x.q}`))}. Nothing tells the two states apart, so merge them.` : 'No box is empty, so nothing merges.', result: `The smallest DFA has ${plural(smallest(m).states.length, 'state')}.` })
  frames.push({ title: '', named: [...new Set(same.flatMap((x) => [x.p, x.q]))] })
  table.push(rows(last, true))
  return { steps, rest: 'last', panes: [{ kind: 'machine', machine: m, frames }, { kind: 'table', name: 'Pairs', head: ['', ...names.slice(0, -1)], frames: table, mono: true, grid: true }] }
}

/** Two tokens on two states read the same string until exactly one accepts. */
export function pairStory(m: Machine, p: string, q: string): Story {
  const { word, pairs } = separate(m, p, q)
  const tokens = (a: string, b: string) => (a === b ? [a] : [a, b])
  const steps: StoryStep[] = []
  const frames: MachineFrame[] = []
  const rows: Row[][] = []
  const done: Row[] = []
  const acc = (x: string) => (m.accept.includes(x) ? 'yes' : 'no')
  const say = (s: StoryStep, f: Omit<MachineFrame, 'title'>) => {
    steps.push(s)
    frames.push({ title: '', ...f })
    rows.push([...done])
  }
  if (word !== null) {
    const at = [trace({ ...m, start: p }, word), trace({ ...m, start: q }, word)].map((t) => t.map((x) => x[0]))
    for (let i = 0; i <= word.length; i++) {
      const [x, y] = [at[0][i], at[1][i]]
      done.push({ cells: [show(word.slice(0, i)), `${x} ${y}`, acc(x) === acc(y) ? 'same' : 'different'], tone: acc(x) === acc(y) ? undefined : 'bad' })
      const c = word[i - 1]
      say({ title: i ? `Read ${c}: now ${x} and ${y}` : `One token on ${p}, one on ${q}`, text: acc(x) !== acc(y) ? `${acc(x) === 'yes' ? x : y} accepts and ${acc(x) === 'yes' ? y : x} does not.` : acc(x) === 'yes' ? 'Both accept. No difference yet.' : 'Neither accepts. No difference yet.', result: acc(x) !== acc(y) ? `${show(word)} separates ${p} and ${q}: distinguishable.` : undefined }, { active: tokens(x, y), lit: i ? [...arrows(m, [at[0][i - 1]], c), ...arrows(m, [at[1][i - 1]], c)] : undefined })
    }
  } else {
    pairs.forEach((t, i) => {
      done.push({ cells: [show(t.word), `${t.p} ${t.q}`, 'same'] })
      say({ title: i ? `${t.word} leads to ${t.p} and ${t.q}` : `One token on ${p}, one on ${q}`, text: `${acc(t.p) === 'yes' ? 'Both accept' : 'Neither accepts'}. No difference here.` }, { active: tokens(t.p, t.q) })
    })
    say({ title: 'No new pair can be reached', text: 'From every pair, both symbols lead to a pair on the list or to one shared state.', result: `No string separates ${p} and ${q}: equivalent. Merge them.` }, { named: [p, q] })
  }
  return { steps, rest: 'first', panes: [{ kind: 'machine', machine: m, frames }, { kind: 'table', name: 'Tokens', head: ['String', 'Tokens on', 'Answers'], frames: rows, mono: true }] }
}

export type Change = 'complement' | 'remove' | 'add' | 'twice'
/** The smallest DFA of a language after one change to it. */
export function changed(m: Machine, how: Change, w: string): Machine {
  const one: Machine = { alphabet: m.alphabet, start: '0', accept: [String(w.length)], states: [...w, ''].map((_, i) => ({ id: String(i), at: [i, 0] })), delta: Object.fromEntries([...w, ''].map((c, i) => [String(i), c ? { [c]: String(i + 1) } : {}])) }
  if (how === 'complement') return smallest(swapped(m))
  if (how === 'twice') {
    const second: Machine = { ...m, start: `${m.start}'`, accept: m.accept.map((q) => `${q}'`), states: m.states.map((s) => ({ ...s, id: `${s.id}'` })), delta: Object.fromEntries(m.states.map((s) => [`${s.id}'`, Object.fromEntries(m.alphabet.map((c) => [c, targets(m, s.id, c).map((t) => `${t}'`)]))])) }
    return smallest(subsets(joined('concat', m, second).machine).machine)
  }
  return smallest(productOf(m, completed(one), how === 'remove' ? 'minus' : 'or').machine)
}
export function changeStory(m: Machine, how: Change, w: string, name: string, more = true): Story {
  const numbered = (x: Machine) => place({ ...x, states: x.states.map((s, i) => ({ ...s, label: String(i + 1) })) })
  const before = numbered(smallest(m))
  const after = numbered(changed(m, how, w))
  const [x, y] = [before.states.length, after.states.length]
  const what = { complement: 'the complement of L', remove: `L without ${w}`, add: `L with ${w} added`, twice: 'L · L' }[how]
  const why = { complement: 'Same circles, same arrows, other rings. Nothing can merge that could not merge before.', remove: `The machine must now notice ${w}, one single string.`, add: `The machine must now notice ${w}, one single string.`, twice: 'The machine must now find a place to cut the string in two.' }[how]
  const steps: StoryStep[] = [
    { title: `L: ${name}`, text: `Its smallest DFA has ${plural(x, 'state')}.` },
    { title: `Now ${what}`, text: why },
    { title: `Compare: ${x} and ${y}`, text: how === 'complement' ? 'Swapping back gives L again, so neither of the two can be the smaller one.' : `The count depends on L.${more ? ' Pick another language above and look again.' : ''}`, result: x === y ? `Still ${plural(y, 'state')}${how === 'complement' ? ', for every L.' : ' for this L.'}` : `${x} became ${y}.` },
  ]
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: `L: ${plural(x, 'state')}`, machine: before, frames: [{ title: '' }, { title: '' }, { title: '' }] }, { kind: 'machine', name: `${what[0].toUpperCase()}${what.slice(1)}: ${plural(y, 'state')}`, machine: after, frames: [{ title: '', states: [], arcs: [], accept: [] }, { title: '' }, { title: '' }] }] }
}

/* ── Machines that write ─────────────────────────────────────────────── */

export const ADDER: Machine = {
  alphabet: ['00/0', '01/1', '10/1', '11/0', '00/1', '01/0', '10/0', '11/1'],
  start: 'c0',
  accept: [],
  states: [{ id: 'c0', label: '0', at: [0, 0] }, { id: 'c1', label: '1', at: [2.2, 0] }],
  delta: { c0: { '00/0': 'c0', '01/1': 'c0', '10/1': 'c0', '11/0': 'c1' }, c1: { '00/1': 'c0', '01/0': 'c1', '10/0': 'c1', '11/1': 'c1' } },
}
export function adderStory(a: string, b: string): Story {
  const n = Math.max(a.length, b.length)
  const [x, y] = [a.padStart(n, '0'), b.padStart(n, '0')]
  let c = 0
  let out = ''
  const steps: StoryStep[] = [{ title: 'Start on the right, with carry 0', text: 'The state is the carry. Nothing else has to be remembered, however long the numbers are.' }]
  const frames: MachineFrame[] = [{ title: '', active: ['c0'] }]
  const rows = (k: number, last = false): Row[] => {
    const pad = (s: string) => [...s.padStart(n, ' ')]
    const mark = (s: string[]) => s.map((d, i) => (i === n - 1 - k && !last ? `[${d}]` : d))
    return [{ cells: ['a', ' ', ...mark([...x])] }, { cells: ['b', ' ', ...mark([...y])] }, { cells: ['sum', last ? String(c) : ' ', ...pad(out)], tone: last ? 'good' : 'now' }]
  }
  const table: Row[][] = [rows(-1)]
  for (let i = 0; i < n; i++) {
    const [p, q] = [+x[n - 1 - i], +y[n - 1 - i]]
    const t = p + q + c
    const arc = `c${c}|${p}${q}/${t % 2}|c${t > 1 ? 1 : 0}`
    out = (t % 2) + out
    steps.push({ title: `${p} + ${q} + carry ${c} = ${t}`, text: `Write ${t % 2} and carry ${t > 1 ? 1 : 0}.` })
    c = t > 1 ? 1 : 0
    frames.push({ title: '', active: [`c${c}`], lit: [arc] })
    table.push(rows(i))
  }
  steps.push({ title: `The last carry is ${c}`, text: c ? 'Write it in front.' : 'Nothing more to write.', result: `${parseInt(x, 2)} + ${parseInt(y, 2)} = ${parseInt(c + out, 2)}.` })
  frames.push({ title: '', active: [`c${c}`] })
  table.push(rows(n, true))
  return { steps, rest: 'first', panes: [{ kind: 'machine', name: 'State: the carry', machine: ADDER, frames }, { kind: 'table', name: 'The sum', head: [], frames: table, mono: true }] }
}

/** Run a machine that writes, then say what its job is. */
export function writesStory(w: Writer, says: string, number: boolean, word: string): Story {
  const m = drawWriter(w)
  const run = write(w, word)
  const cells = [...word]
  const n = cells.length
  const rows = (k: number, end = false): Row[] => [
    { cells: ['read', ...cells.map((c, i) => (i === k && !end ? `[${c}]` : c))] },
    { cells: ['write', ...cells.map((_, i) => (i <= k ? run.out[i] : ' '))], tone: end ? 'good' : 'now' },
  ]
  const steps: StoryStep[] = [{ title: `Start in ${w.start}`, text: 'Watch what each state does with the next bit. That tells you what the state remembers.' }]
  const frames: MachineFrame[] = [{ title: '', active: [w.start] }]
  const table = [rows(-1)]
  cells.forEach((c, i) => {
    const [p, q] = [run.states[i], run.states[i + 1]]
    steps.push({ title: `In ${p}, read ${c}: write ${run.out[i]}`, text: p === q ? `Stay in ${p}.` : `Go to ${q}.` })
    frames.push({ title: '', active: [q], lit: [`${p}|${c}/${run.out[i]}|${q}`] })
    table.push(rows(i))
  })
  const turn = (x: string) => [...x].reverse().join('')
  steps.push({ title: 'Now name the job', text: says, result: number ? `Written the usual way round, ${turn(word)} became ${turn(run.out)}.` : `${word} became ${run.out}.` })
  frames.push({ title: '', active: [run.states[n]] })
  table.push(rows(n, true))
  return { steps, rest: 'first', panes: [{ kind: 'machine', machine: m, frames }, { kind: 'table', name: number ? 'Last bit first' : 'In and out', head: [], frames: table, mono: true }] }
}

/** Moore and Mealy, both ways, with both outputs on one string. */
export function convertStory(w: Writer, way: 'to-moore' | 'to-mealy', word: string): Story {
  const mealy = drawWriter(w)
  const { machine: moore, lamp, parts } = toMoore(w)
  const run = write(w, word)
  let s = moore.start
  let second = lamp[s]
  for (const c of word) {
    s = moore.delta[s][c] as string
    second += lamp[s]
  }
  const outs: Row[] = [{ cells: ['input', word] }, { cells: ['Mealy', run.out], tone: 'good' }, { cells: ['Moore', second], tone: 'good' }]
  const every = moore.states.flatMap((x) => moore.alphabet.flatMap((c) => arrows(moore, [x.id], c)))
  const everyMealy = mealy.states.flatMap((x) => mealy.alphabet.flatMap((c) => arrows(mealy, [x.id], c)))
  const splits = w.states.filter((x) => parts[x.id].length > 1).map((x) => x.id)
  const final: StoryStep = { title: 'Compare on one string', text: `The Moore machine writes ${lamp[moore.start]} before it reads anything. After that the two outputs agree.`, result: `${plural(word.length, 'symbol')} read. Mealy has written ${run.out.length}, Moore ${second.length}.` }
  const none: MachineFrame = { title: '', states: [], arcs: [] }
  const blank: Row[] = []
  if (way === 'to-moore') {
    const steps: StoryStep[] = [
      { title: 'Look at the arrows coming in', text: w.states.map((x) => `Into ${x.id}: ${list(parts[x.id])}`).join('. ') + '.' },
      { title: splits.length ? `Split ${list(splits)}` : 'No state has to split', text: 'A Moore state shows one fixed output. Two different outputs coming in need two copies.' },
      { title: 'Copy the arrows', text: 'Each arrow goes to the copy that shows what the arrow used to write. Both copies leave in the same way.' },
      final,
    ]
    return { steps, rest: 'last', panes: [{ kind: 'machine', name: 'Mealy: output on the arrow', machine: mealy, frames: [{ title: '', named: splits }, { title: '', named: splits }, { title: '' }, { title: '' }] }, { kind: 'machine', name: 'Moore: output in the state', machine: moore, frames: [none, { title: '', states: all(moore), arcs: [] }, { title: '', states: all(moore), arcs: every }, { title: '' }] }, { kind: 'table', name: 'Output', head: [], frames: [blank, blank, blank, outs], mono: true, wide: true }] }
  }
  // Back again: each arrow takes the output of the state it enters; equal rows merge into the machine we began with.
  const back: Writer = { alphabet: w.alphabet, start: moore.start, states: moore.states, next: moore.delta as Writer['next'], out: Object.fromEntries(moore.states.map((x) => [x.id, Object.fromEntries(w.alphabet.map((c) => [c, lamp[moore.delta[x.id][c] as string]]))])) }
  const steps: StoryStep[] = [
    { title: 'The output is in the state', text: 'After every move the machine shows the output of the state it has entered.' },
    { title: 'Push it back onto the arrows', text: 'Every arrow into a state now writes the output of that state. No state is added.' },
    { title: 'Merge equal copies', text: splits.length ? `The copies of ${list(splits)} now have the same arrows with the same outputs, so each pair is one state.` : 'No two states behave alike, so nothing merges.' },
    final,
  ]
  const drawn = drawWriter(back)
  const mid = moore.states.length
  return { steps, rest: 'last', panes: [{ kind: 'machine', name: 'Moore: output in the state', machine: moore, frames: steps.map(() => ({ title: '' })) }, { kind: 'machine', name: `Mealy: ${mid} states, before merging`, machine: drawn, frames: [none, { title: '' }, { title: '' }, { title: '' }] }, { kind: 'machine', name: `Mealy: ${mealy.states.length} states`, machine: mealy, frames: [none, none, { title: '', arcs: everyMealy, states: all(mealy) }, { title: '' }] }, { kind: 'table', name: 'Output', head: [], frames: [blank, blank, blank, outs], mono: true }] }
}

/** Where every possible start ends up. */
export function mergeStory(m: Machine, word: string): Story {
  const s = setsStory(m, word, all(m))
  const end = trace({ ...m, start: m.start }, '') && word.split('').reduce((qs, c) => move(m, qs, c), all(m))
  const best = merging(m)
  s.steps.push({ title: end.length === 1 ? `Every start ends in ${end[0]}` : `Still ${end.length} possible states`, text: end.length === 1 ? 'The start no longer matters: the state is known.' : 'This input does not tell us where the machine is.', result: end.length === 1 && best !== null && word.length === best.length ? 'No shorter input does this.' : undefined })
  s.tape!.push({ cells: [...word], read: word.length })
  for (const p of s.panes) if (p.kind === 'machine') p.frames.push({ title: '', active: end })
    else if (p.kind === 'table') p.frames.push(p.frames[p.frames.length - 1])
  return s
}

export { keeps, tellApart }
