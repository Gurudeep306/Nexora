/* Threads that share something, in an order the reader makes move by move; under them, what every other order would have done. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type Cell, type NetLesson, type PicksPanel, type SharedPanel, type ThreadsPanel } from '../picture.ts'
import { at, begin, blockedAt, canMove, checkAll, done, explore, inside, orderTo, play, readProgram, reads, results, simple, step, type Broken, type Line, type Move, type Program, type State } from '../rules/threads.ts'

export interface Told {
  programs: { name: string; lines: string[] }[]
  /** A statement on shared memory becomes load, work, store. */
  cut?: boolean
  /** results: every way it can end. lock: the three demands. buffer: what must never happen at a buffer. */
  ask: 'results' | 'lock' | 'buffer'
  /** What plays first: threads in turn, one after the other, or the run that breaks a demand (in turn when none is broken). */
  first: 'turns' | 'one' | 'broken'
}
const MOST = 36
const SHOWN = 14
const nice = (n: bigint | number) => n.toLocaleString('en-IN')
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export const controls = (d: Told): Control[] => [
  { kind: 'lines', key: 'program', label: 'start x = 0, then one thread after the other', max: 600, tries: d.programs },
  { kind: 'tap', key: 'order', label: 'Who moves next', options: ['', 'one', 'turns'], value: '' },
]

/** An order belongs to one program: after another one is chosen it no longer counts. */
const stamp = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)

interface Row { id: string; name: string; say: string; v?: string; share?: number; order?: number[]; bad?: boolean; end?: string; tail?: string }

function answers(d: Told, p: Program): Row[] {
  if (d.ask === 'results') {
    const all = results(p, (s, stuck) => ending(p, s, stuck)).sort((a, b) => (b.orders > a.orders ? 1 : b.orders < a.orders ? -1 : 0))
    const total = all.reduce((a, r) => a + r.orders, 0n)
    if (all.length > 7) throw new Error(`These threads can end in ${all.length} ways; the picture has room for 7. Use fewer statements.`)
    const rows = all.map((r, i): Row => ({ id: `r${i}`, name: r.text, say: '', v: `${nice(r.orders)} of ${nice(total)} orders`, share: Number(r.orders) / Number(total), order: r.order, bad: r.stuck, end: r.text }))
    if (!p.threads.some((t) => t.lines.some((l) => l.k === 'cs'))) return rows
    const [most, order] = crowd(p)
    return [...rows, { id: 'most', name: 'Inside at once', say: 'The most that is possible', v: `${most} of ${p.threads.length}`, order }]
  }
  const lost = p.threads.find((t) => !t.lines.some((l) => ['cs', 'put', 'take'].includes(l.k)))
  if (lost) throw new Error(`${lost.name} needs a line “${d.ask === 'lock' ? 'critical section' : 'put'}”: that is the place to be protected.`)
  const c = checkAll(p)
  const row = (id: string, name: string, b: Broken | null, holds: string, broken: string, tail?: string): Row => ({ id, name, say: b ? broken : holds, v: b ? 'broken' : 'holds', bad: !!b, order: b && b.order.length <= MOST ? b.order : undefined, tail })
  const who = (b: Broken | null) => p.threads[b?.who ?? 0].name
  const all = `in all ${nice(c.states)} states`
  if (d.ask === 'buffer') return [
    row('two', 'One hand at a time', c.two, `Checked ${all}`, 'Two threads are at the buffer at once', 'Both have a hand on the buffer now, and one may spoil what the other does.'),
    row('stuck', 'Nobody waits for ever', c.stuck, `Checked ${all}`, 'All of them end up asleep'),
    row('wrong', 'No overflow, no underflow', c.wrong, `Checked ${all}`, 'An item has no place, or there is none to take'),
  ]
  return [
    row('two', 'Mutual exclusion', c.two, `Never two inside, ${all}`, 'Two get in at once', 'Both are inside now: mutual exclusion is broken.'),
    row('stuck', 'Progress', c.stuck, 'Whoever wants in while it is free gets in', `It is free, ${who(c.stuck)} wants in, and never gets in`, 'Nobody is inside, and still nobody who wants in can go in: progress is broken.'),
    row('passed', 'Bounded waiting', c.passed, 'Others go first only a limited number of times', `${who(c.passed)} can be passed over again and again`, c.passed ? `All is as it was ${c.passed.round ? `after move ${c.passed.round}` : 'at the start'}, so this can go on for ever, and ${who(c.passed)} never gets in.` : undefined),
  ]
}
/** The most that can be inside at one time, and the shortest way there. */
function crowd(p: Program): [number, number[]] {
  const all = explore(p)
  return [...all].reduce<[number, number[]]>((a, [k, x]) => (inside(p, x.s).length > a[0] ? [inside(p, x.s).length, orderTo(all, k)] : a), [0, []])
}
function ending(p: Program, s: State, stuck: boolean): string {
  const vals = p.vars.filter((v) => v.own === undefined).map((v) => `${v.name} = ${s.val[v.name]}`)
  const said = [s.out ? `prints ${s.out}` : '', ...vals].filter(Boolean).join(', ')
  if (!stuck) return said || 'Everybody finishes'
  return s.out ? `Stuck after ${s.out}` : 'Stuck for ever'
}

/* ------------------------------------------------------------ the words */

const NUM = ['Nobody', 'One', 'Two', 'Three']
function told(p: Program, was: State, m: Move, now: State, lost: string | null): string {
  const me = p.threads[m.who].name
  const l = m.line
  const own = (v: string) => p.vars.find((x) => x.name === v)?.own !== undefined
  switch (l.k) {
    case 'set': {
      if (l.part === 'load') return `${me} copies ${reads(l.e)[0]} into its register: ${m.now}. From now on it works with this copy, whatever happens to ${reads(l.e)[0]}.`
      if (l.part === 'work') return `Only the copy of ${me} changes: ${m.was} becomes ${m.now}. The others see nothing of it.`
      if (l.part === 'store') return `${me} writes its copy back: ${l.v} was ${m.was} and is now ${m.now}.${lost ? ` But ${lost} had changed ${l.v} after ${me} read it. That change is gone.` : ''}`
      return `${l.v} ${m.was === m.now ? `was ${m.now} already and stays so` : `was ${m.was} and is now ${m.now}`}.${own(l.v) ? ` ${l.v} belongs to ${me} alone.` : ''}`
    }
    case 'while': {
      const seen = [...new Set(reads(l.e))].map((v) => `${v} is ${was.val[v]}`)
      return m.stays ? `${and(seen)}, so the condition is true. ${me} stays at this line and looks again on its next move.` : `${and(seen)}, so the condition is false and ${me} goes on.`
    }
    case 'tas': return m.stays ? `In one step ${me} reads ${l.v} and writes 1. It read 1: somebody has the lock. ${me} must try again.` : `In one step, which nobody can cut in two, ${me} reads 0 from ${l.v} and writes 1. The lock is taken.`
    case 'P': return m.stays ? `${l.v} goes from ${m.was} to ${m.now}. Below 0 means: not now. ${me} goes to sleep at the end of the line and uses no processor.` : `${l.v} goes from ${m.was} to ${m.now}. It is not below 0, so ${me} goes on.`
    case 'V': return m.woke !== undefined ? `${l.v} goes from ${m.was} to ${m.now}. Somebody was asleep there: the first in the line, ${p.threads[m.woke].name}, wakes up and is past its P(${l.v}).` : `${l.v} goes from ${m.was} to ${m.now}. Nobody sleeps there, so the 1 is kept for whoever comes.`
    case 'print': return `Printed so far: ${now.out}.`
    case 'cs': return `${me} is done inside and leaves. Its next line has to tell the others.`
    case 'rest': return `${me} was busy with its own things. Now it wants in again.`
    case 'put': return m.wrong ? `The buffer is full. There is no place for this item: it would write over another one.` : `Item ${m.item} goes into the buffer: ${now.items.length} of ${p.room} places are taken.`
    case 'take': return m.wrong ? 'The buffer is empty. There is nothing to take: it would read rubbish.' : `Item ${m.item}, the oldest one, leaves the buffer: ${now.items.length} of ${p.room} places are taken.`
  }
}

export function tell(d: Told, input: Input): NetLesson {
  const p = readProgram(input.program, d.cut)
  const n = p.threads.length
  const rows = answers(d, p)
  const id = stamp(input.program)
  const m = input.order.match(/^(tap|play):(\w+):(\d*)$/)
  const mine = m && m[2] === id ? m : null
  const loops = p.threads.some((t) => t.again)
  const auto = (how: 'turns' | 'one') => simple(p, loops ? 'turns' : how, loops ? SHOWN : MOST)
  const first = d.first === 'broken' ? rows.find((r) => r.order)?.order ?? auto('turns') : auto(d.first)
  const order = (mine ? [...mine[3]].map(Number).filter((i) => i < n) : input.order === 'one' || input.order === 'turns' ? auto(input.order) : first).slice(0, MOST)
  const run = play(p, order)
  const moves = run.slice(1).map((r) => r.m!.who).join('')
  const end = run.at(-1)!.s
  const over = !p.threads.some((_, i) => canMove(p, end, i))
  const said = over && d.ask === 'results' ? ending(p, end, p.threads.some((_, i) => !done(p, end, i))) : ''
  const proof = rows.find((r) => (r.end !== undefined ? r.end === said : r.order?.join('') === moves))

  const picks: PicksPanel = {
    id: 'all', kind: 'picks', title: d.ask === 'results' ? 'Every way it can end. Tap one to see how' : 'Every order tried. Tap what is broken to see how',
    rows: rows.map((r) => ({ id: r.id, name: r.name, say: r.say, v: r.v, vTone: r.v === 'broken' ? ('bad' as const) : r.v === 'holds' ? ('done' as const) : undefined, share: r.share, tone: r === proof ? 'now' : r.bad ? 'bad' : undefined, set: r.order && { key: 'order', value: `play:${id}:${r.order.join('')}` } })),
  }
  const code = (s: State, k: number, mv?: Move): ThreadsPanel => {
    const inn = inside(p, s)
    const crowd = d.ask !== 'results' && inn.length > 1
    const text = (l: Line) => l.text
    return {
      id: 'code', kind: 'threads',
      cols: p.threads.map((t, i) => {
        const sleeps = blockedAt(s, i)
        const live = canMove(p, s, i)
        const next = at(p, s, i)
        return {
          id: `t${i}`, name: t.name, lines: t.lines.map(text), again: t.again, tone: crowd && inn.includes(i) ? 'bad' : mv?.who === i ? 'now' : undefined,
          marks: [{ id: `t${i}`, line: s.pc[i], tone: inn.includes(i) ? (crowd ? 'bad' : 'seen') : sleeps ? 'gone' : mv?.who === i ? 'now' : undefined }],
          key: { text: live ? `Move ${t.name}` : sleeps ? `asleep at ${sleeps}` : 'finished', label: live ? `Move ${t.name}: ${next!.text}` : '', set: live && k < MOST ? { key: 'order', value: `tap:${id}:${moves.slice(0, k)}${i}` } : undefined },
        }
      }),
    }
  }
  const share = (s: State, mv?: Move): SharedPanel => {
    const l = mv?.line
    const read = l && (l.k === 'set' || l.k === 'while') ? reads(l.e) : []
    const wrote = l && (l.k === 'set' || l.k === 'P' || l.k === 'V' || (l.k === 'tas' && !mv.stays)) ? l.v : ''
    const vars = p.vars.map((v): Cell => ({ id: v.name, name: v.name, note: v.own === undefined ? undefined : `of ${p.threads[v.own].name}`, own: v.own !== undefined, v: String(s.val[v.name]), tone: wrote === v.name ? 'now' : read.includes(v.name) || (l?.k === 'tas' && l.v === v.name) ? 'seen' : undefined }))
    return {
      id: 'mem', kind: 'shared', beside: true,
      cells: [
        ...vars.filter((v) => !v.own),
        ...p.sems.map((x): Cell => ({ id: x.name, name: x.name, note: 'asleep', v: String(s.val[x.name]), tone: wrote === x.name ? 'now' : undefined, line: { slots: Math.max(1, n - 1), who: s.queue[x.name].slice(0, n - 1).map((i) => ({ id: `t${i}`, name: p.threads[i].name })) } })),
        ...(p.room ? [{ id: 'buf', name: 'buffer', note: 'oldest first', v: '', room: { slots: p.room, items: s.items.map((x) => ({ id: `i${x}`, name: String(x), tone: mv?.item === x ? ('now' as const) : undefined })) } }] : []),
        ...vars.filter((v) => v.own),
        ...(p.threads.some((t) => t.lines.some((x) => x.k === 'print')) ? [{ id: 'out', name: 'printed', v: loops ? s.out.slice(-10) || '–' : s.out || '–', tone: l?.k === 'print' ? ('now' as const) : undefined }] : []),
      ],
    }
  }

  const c = system('Threads that share')
  const s0 = begin(p)
  c.step('Nobody has moved yet', `The bar marks the line each thread runs next. ${d.cut ? 'A statement on shared memory is really several steps, and a switch may come between any two.' : 'Between any two lines the processor may switch to another thread.'} Tap a key under the code to choose who moves.`, [code(s0, 0), share(s0), picks])
  const took = new Map<number, { v: string; at: number }>()
  const put = new Map<string, { who: number; at: number }>()
  run.slice(1).forEach(({ s, m: mv }, k) => {
    const was = run[k].s
    const l = mv!.line
    const i = mv!.who
    let lost: string | null = null
    if (l.k === 'set') {
      if (l.part === 'load') took.set(i, { v: reads(l.e)[0], at: k })
      const w = put.get(l.v)
      if (l.part === 'store' && w && w.who !== i && w.at > (took.get(i)?.at ?? k)) lost = p.threads[w.who].name
      put.set(l.v, { who: i, at: k })
    }
    const last = k === run.length - 2
    const parts = [told(p, was, mv!, s, lost)]
    // Who has just come in.
    const came = inside(p, s).filter((j) => at(p, s, j)!.k === 'cs' && !inside(p, was).includes(j))
    const inn = inside(p, s).length
    if (came.length) parts.push(`${p.threads[came[0]].name} is inside${inn > 1 && !(last && proof?.tail) ? `. ${NUM[inn]} are inside now` : ''}.`)
    if (last && proof?.tail) parts.push(proof.tail)
    else if (last && over) parts.push(p.threads.every((_, j) => done(p, s, j)) ? (rows.filter((r) => r.end !== undefined).length > 1 ? 'All are finished. Another order may end differently.' : 'All are finished.') : loops || p.sems.length ? 'Now nobody can move. Each one waits for somebody who is waiting too: a deadlock.' : 'Now nobody gets any further.')
    c.step(`${p.threads[i].name}: ${l.text}`, parts.join(' '), [code(s, k + 1, mv), share(s, mv), picks], { result: last && said ? said.replace(/^prints/, 'Printed') : undefined })
  })
  const out = c.done()
  if (mine?.[1] === 'tap') out.at = run.length - 1
  return out
}
export const problems = (d: Told): string[] => d.programs.flatMap((x) => { try { step(readProgram(x.lines.join('\n'), d.cut), begin(readProgram(x.lines.join('\n'), d.cut)), 0); return [] } catch (e) { return [`${x.name}: ${(e as Error).message}`] } })
