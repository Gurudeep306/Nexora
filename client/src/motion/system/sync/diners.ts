/* Philosophers round a table: each needs two things at once. Every rule for picking up forks is run by the same threads as before. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type NetLesson, type PicksPanel, type RoundPanel, type ThreadsPanel, type Tone } from '../picture.ts'
import { at, begin, blockedAt, canMove, explore, orderTo, play, readProgram, simple, type Program, type State } from '../rules/threads.ts'

export interface Table { seats: number }
type Rule = 'left' | 'turned' | 'fewer' | 'both'
export const tableControls = (d: Table): Control[] => [
  { kind: 'choice', key: 'rule', label: 'Rule', options: [['left', 'All take the left fork first'], ['turned', 'One takes the right first'], ['fewer', 'One seat stays empty'], ['both', 'One at a time picks up']] },
  { kind: 'number', key: 'n', label: 'Philosophers', min: 3, max: 5, value: d.seats },
  { kind: 'tap', key: 'order', label: 'Who moves next', options: [''], value: '' },
]
/** The lines of philosopher i, as the program and as the reader sees them. */
function lines(rule: Rule, n: number, i: number): [run: string, seen: string][] {
  const [l, r] = [`f${i}`, `f${(i + 1) % n}`]
  const left: [string, string] = [`P(${l})`, 'P(left fork)']
  const right: [string, string] = [`P(${r})`, 'P(right fork)']
  const take = rule === 'turned' && i === n - 1 ? [right, left] : [left, right]
  const [before, after]: [string, string][][] = rule === 'both' ? [[['P(m)', 'P(mutex)']], [['V(m)', 'V(mutex)']]] : [rule === 'fewer' ? [['P(k)', 'P(chairs)']] : [], []]
  return [...before, ...take, ...after, ['critical section', 'eat'], [`V(${l})`, 'V(left fork)'], [`V(${r})`, 'V(right fork)'], ...(rule === 'fewer' ? [['V(k)', 'V(chairs)'] as [string, string]] : [])]
}
export function program(rule: Rule, n: number): Program {
  const start = [...Array.from({ length: n }, (_, i) => `f${i} = 1`), ...(rule === 'both' ? ['m = 1'] : rule === 'fewer' ? [`k = ${n - 1}`] : [])]
  return readProgram([`start ${start.join(', ')}`, ...Array.from({ length: n }, (_, i) => `P${i}: ${lines(rule, n, i).map((x) => x[0]).join('; ')}; repeat`)].join('\n'), false, 5)
}
interface Found { dead: number[] | null; most: number; full: number[]; states: number }
const known = new Map<string, Found>()
const eats = (p: Program, s: State) => p.threads.flatMap((_, i) => (blockedAt(s, i) === null && at(p, s, i)!.k === 'cs' ? [i] : []))
export function look(rule: Rule, n: number): Found {
  const id = `${rule}${n}`
  const old = known.get(id)
  if (old) return old
  const p = program(rule, n)
  const all = explore(p, 200000)
  let dead: number[] | null = null
  let [most, full] = [0, [] as number[]]
  for (const [k, x] of all) {
    if (!dead && !p.threads.some((_, i) => canMove(p, x.s, i))) dead = orderTo(all, k)
    const e = eats(p, x.s).length
    if (e > most) [most, full] = [e, orderTo(all, k)]
  }
  // Just as short, and easier to follow: all take their first fork, then all reach for the second.
  const round = [...p.threads.keys(), ...p.threads.keys()]
  const last = play(p, round).at(-1)!.s
  if (dead && dead.length === round.length && !p.threads.some((_, i) => canMove(p, last, i))) dead = round
  const out = { dead, most, full, states: all.size }
  known.set(id, out)
  return out
}

const MOST = 34
export function dine(_: Table, input: Input): NetLesson {
  const rule = input.rule as Rule
  const n = Number(input.n)
  const p = program(rule, n)
  const found = look(rule, n)
  const id = `${rule}${n}`
  const m = input.order.match(/^(tap|play):(\w+):(\d*)$/)
  const mine = m && m[2] === id ? m : null
  const order = (mine ? [...mine[3]].map(Number) : found.dead ?? simple(p, 'turns', 14)).slice(0, MOST)
  const run = play(p, order)
  const moves = run.slice(1).map((r) => r.m!.who).join('')
  /** Forks in hand: those it has taken and not yet put back. */
  const holds = (s: State) => p.threads.map((t, i) => {
    const got: number[] = []
    t.lines.slice(0, s.pc[i]).forEach((l) => {
      if ((l.k !== 'P' && l.k !== 'V') || l.v[0] !== 'f') return
      const f = Number(l.v.slice(1))
      if (l.k === 'P') got.push(f)
      else got.splice(got.indexOf(f), 1)
    })
    return got
  })
  const show = (s: State, k: number, who?: number): [RoundPanel, ThreadsPanel, PicksPanel] => {
    const h = holds(s)
    const eating = eats(p, s)
    const dead = !p.threads.some((_t, i) => canMove(p, s, i))
    const tone = (i: number): Tone | undefined => (dead ? 'bad' : eating.includes(i) ? 'seen' : i === who ? 'now' : blockedAt(s, i) ? 'gone' : undefined)
    const group = rule === 'turned' ? [[0, n - 1], [n - 1, n]] : [[0, n]]
    return [
      {
        id: 'table', kind: 'round',
        seats: p.threads.map((t, i) => ({ id: t.name, name: t.name, eats: eating.includes(i), tone: tone(i), tap: canMove(p, s, i) && k < MOST ? { label: `Move ${t.name}: ${lines(rule, n, i)[s.pc[i]][1]}`, set: { key: 'order', value: `tap:${id}:${moves.slice(0, k)}${i}` } } : undefined })),
        forks: Array.from({ length: n }, (_x, f) => ({ name: `f${f}`, by: h.findIndex((g) => g.includes(f)) < 0 ? undefined : h.findIndex((g) => g.includes(f)) })),
      },
      {
        id: 'code', kind: 'threads', beside: true,
        cols: group.map(([a, b]) => ({ id: `g${a}`, name: b - a > 1 ? `P0 to P${b - 1}` : `P${a}`, lines: lines(rule, n, a).map((x) => x[1]), again: true, marks: p.threads.slice(a, b).map((t, i) => ({ id: t.name, name: t.name, line: s.pc[a + i], tone: tone(a + i) })) })),
      },
      {
        id: 'all', kind: 'picks', title: `All ${found.states.toLocaleString('en-IN')} states tried`,
        rows: [
          { id: 'dead', name: 'No deadlock', say: found.dead ? 'All of them can end up waiting' : 'Somebody can always go on', v: found.dead ? 'broken' : 'holds', vTone: found.dead ? 'bad' : 'done', tone: found.dead?.join('') === moves ? 'now' : found.dead ? 'bad' : undefined, set: found.dead ? { key: 'order', value: `play:${id}:${found.dead.join('')}` } : undefined },
          { id: 'most', name: 'Eating at once', say: 'The most that is possible', v: `${found.most} of ${n}`, tone: found.full.join('') === moves ? 'now' : undefined, set: { key: 'order', value: `play:${id}:${found.full.join('')}` } },
        ],
      },
    ]
  }
  const c = system('Philosophers at a round table')
  const s0 = begin(p)
  const why = { left: 'Each takes the fork at its left, then the one at its right.', turned: `P${n - 1} takes its right fork first; all others begin at the left.`, fewer: `Only ${n - 1} chairs are free, so at most ${n - 1} may reach for forks at the same time.`, both: 'Whoever picks up forks holds a mutex until it has both.' }[rule]
  c.step('Nobody has a fork yet', `To eat you need both forks beside your plate. ${why} Tap a plate to move that philosopher.`, show(s0, 0))
  run.slice(1).forEach(({ s, m: mv }, k) => {
    const i = mv!.who
    const me = `P${i}`
    const l = mv!.line
    const [h, e] = [holds(s)[i], eats(p, s)]
    const v = 'v' in l ? l.v : ''
    const f = v[0] === 'f' ? v.slice(1) : ''
    const dead = !p.threads.some((_t, j) => canMove(p, s, j))
    const holder = (x: string) => holds(run[k].s).findIndex((g) => g.includes(Number(x)))
    let title = ''
    let text = ''
    if (l.k === 'P' && f) {
      title = mv!.stays ? `${me} waits for fork ${f}` : `${me} takes fork ${f}`
      text = mv!.stays ? `P${holder(f)} has it. ${h.length ? `${me} keeps fork ${h[0]} in its hand while it waits.` : `${me} has nothing in its hand, so it stops nobody.`}` : e.includes(i) ? `It has both now, and eats.` : `Now it needs fork ${[i, (i + 1) % n].find((x) => !h.includes(x))}, too.`
      if (!mv!.stays && !e.includes(i) && rule === 'both' && h.length === 2) text = 'It has both. Next it gives the mutex back.'
    } else if (l.k === 'P') {
      title = v === 'm' ? (mv!.stays ? `${me} waits for the mutex` : `${me} may pick up forks`) : mv!.stays ? `${me} finds no free chair` : `${me} sits down`
      text = v === 'm' ? (mv!.stays ? 'Somebody else is picking up forks. It waits with empty hands.' : 'It has the mutex: nobody else may reach for a fork until it has both.') : mv!.stays ? 'It waits standing, with empty hands. That keeps one fork free for the others.' : `${mv!.now} ${mv!.now === 1 ? 'chair is' : 'chairs are'} left.`
    } else if (l.k === 'cs') {
      title = `${me} has eaten`
      text = 'It still holds both forks, and puts them back one after the other.'
    } else {
      title = f ? `${me} puts fork ${f} back` : v === 'm' ? `${me} gives the mutex back` : `${me} gets up`
      text = mv!.woke !== undefined ? `P${mv!.woke} was waiting for it and has it at once.` : 'Nobody was waiting for it.'
      if (v === 'm' && e.includes(i)) text += ` ${me} has both forks and eats.`
    }
    const woken = mv!.woke
    if (woken !== undefined && e.includes(woken)) text += ` P${woken} has both forks now, and eats.`
    if (dead) text = `${text.split('. ')[0]}. Now each holds one fork and waits for the next one: P0 for P1, P1 for P2, and so on round the table. Nobody will ever eat.`
    c.step(title, text, show(s, k + 1, i))
  })
  const out = c.done()
  if (mine?.[1] === 'tap') out.at = run.length - 1
  return out
}
