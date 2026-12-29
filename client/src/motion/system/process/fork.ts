/* fork, wait and exit in the reader's own C program: the family grows call by call, and everything that is printed is counted. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type Cell, type FamilyPanel, type NetLesson, type SharedPanel, type ThreadsPanel } from '../picture.ts'
import { alive, begin, lineOf, move, over, pidOf, readC, round, total, type Code, type Event, type World } from '../rules/fork.ts'

export interface Told { programs: { name: string; lines: string[] }[] }
const ROOM = 16
const MOST = 39
const KEYS = '123456789abcdefg'

export const controls = (d: Told): Control[] => [
  { kind: 'lines', key: 'program', label: 'A few lines of C', max: 700, tries: d.programs },
  { kind: 'tap', key: 'order', label: 'Who goes on', options: [''], value: '' },
]
const stamp = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)
const cut = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t)
const P = (id: number) => `P${id}`

/** One event in a few words, and why it is so. */
function said(e: Event, w: World): [string, string] {
  const p = w.procs[e.who - 1]
  const me = P(e.who)
  switch (e.k) {
    case 'fork': return [`${me} calls fork(): ${P(e.child)} is born`, `${P(e.child)} is a copy of ${me}, with the same variables, at the same place in the program. The only difference: fork() gives ${P(e.child)} a 0, and ${me} the number of its child, ${pidOf(e.child)}.`]
    case 'print': return [`${me} prints ${cut(e.text, 24)}`, `Only ${me} does this. Every process that comes to this line prints it once more.`]
    case 'exec': return [`${me} becomes ${e.name}`, `exec puts another program into the same process: same number, same parent, but the old code and variables are gone. The lines after exec are never reached.`]
    case 'wait': return [`${me} waits for a child`, `A child of ${me} still runs. ${me} sleeps, without using the processor, until one of its children ends.`]
    case 'reap': return e.child
      ? [`${me} calls wait() and fetches ${P(e.child)}`, `${P(e.child)} had ended already and stood there as a zombie. wait() reads its result and returns at once. Now its entry is deleted.`]
      : [`${me} calls wait(), but has no child`, `There is nobody to wait for, so wait() returns −1 at once.`]
    case 'exit': {
      const kids = e.left.length ? ` Its ${e.left.length > 1 ? 'children' : 'child'} ${and(e.left.map(P))} still ${e.left.length > 1 ? 'run' : 'runs'}: now ${e.left.length > 1 ? 'orphans' : 'an orphan'}, taken in by process 1.` : ''
      return [`${me} ends`, `${e.how === 'zombie' ? `${P(e.by)} has not asked for the result yet. So the entry of ${me} stays in the table: a zombie.` : e.how === 'reaped' ? `${P(e.by)} was waiting for this. It gets the result and goes on, and the entry of ${me} is deleted.` : p.orphan ? 'Process 1 fetches its result, so nothing is left over.' : 'The shell that started it fetches its result.'}${kids}`]
    }
    case 'none': return [`${me} cannot go on`, '']
  }
}
function told(es: Event[], w: World): [string, string] {
  if (es.length === 1) return said(es[0], w)
  const kinds = new Set(es.map((e) => e.k))
  const n = es.length
  if (kinds.size === 1) {
    const k = es[0].k
    if (k === 'fork') return [`${n} processes call fork(): now there are ${w.procs.length}`, `Everybody who comes to a fork() is doubled. The new ones go on from the same place as their parents, not from the start.`]
    if (k === 'print') return [`${n} processes print`, `The line stands once in the program, but ${n} processes come to it. In which order their lines appear, the scheduler decides.`]
    if (k === 'wait') return [`${n} processes wait for a child`, 'Each has a child that still runs, and sleeps until one of its own children ends.']
    if (k === 'exec') return [`${n} processes become other programs`, 'Same numbers, same parents, but new code. The lines after exec are never reached.']
    if (k === 'reap') return [`${n} processes come back from wait() at once`, `${es.some((e) => e.k === 'reap' && e.child) ? 'A child that has ended is fetched; whoever' : 'Whoever'} has no child gets −1.`]
    const gone = es.flatMap((e) => (e.k === 'exit' ? [e] : []))
    const zom = gone.filter((e) => w.procs[e.who - 1].st === 'zombie')
    const orph = w.procs.filter((p) => alive(p) && p.orphan)
    return [`${n} processes end`, zom.length ? `${and(zom.map((e) => P(e.who)))} ${zom.length > 1 ? 'are zombies' : 'is a zombie'}: ended, but the parent has not called wait() for ${zom.length > 1 ? 'them' : 'it'}.` : orph.length ? `${and(orph.map((p) => P(p.id)))} ${orph.length > 1 ? 'have' : 'has'} lost the parent and ${orph.length > 1 ? 'belong' : 'belongs'} to process 1 now.` : w.procs.some(alive) ? 'Their parents were waiting for this and go on now.' : 'Nobody is left. Whoever outlives its parent is fetched by process 1.']
  }
  const words = es.map((e) => said(e, w)[0])
  if (n === 2 && words.join(', ').length <= 58) return [words.join(', '), `${es.some((e) => e.k === 'wait') ? 'Whoever waits sleeps until one of its children ends. ' : ''}Both are independent now: a change of a variable in one is not seen in the other.`]
  const short = es.map((e) => `${P(e.who)} ${{ fork: 'forks', print: 'prints', exec: 'runs exec', wait: 'waits', reap: 'calls wait', exit: 'ends', none: '' }[e.k]}`)
  return [`${n} processes go on by one call each`, `${and(short)}. They are independent: each one is at its own place in the same program.`]
}

export function tell(d: Told, input: Input): NetLesson {
  void d
  const c = readC(input.program)
  const id = stamp(input.program)
  const all = total(c)
  if (all && all > ROOM) throw new Error(`This program makes ${all} processes, so ${all - 1} new ones. The picture has room for ${ROOM}: use fewer forks to watch them.`)
  const [who, moves = ''] = input.order.split(':')
  const mine = who === id && /^[*1-9a-g]+$/.test(moves) ? moves : ''
  const go = (w: World, key: string): { w: World; es: Event[] } => {
    if (key === '*') { const r = round(c, w, ROOM); return { w: r.w, es: r.events } }
    const r = move(c, w, KEYS.indexOf(key) + 1, ROOM)
    return { w: r.w, es: r.e.k === 'none' ? [] : [r.e] }
  }
  const run: { w: World; es: Event[]; by: string }[] = [{ w: begin(c), es: [], by: '' }]
  try {
    for (const key of mine) { const r = go(run.at(-1)!.w, key); if (r.es.length) run.push({ ...r, by: run.at(-1)!.by + key }) }
    const at = run.length - 1
    while (!over(run.at(-1)!.w) && run.length <= MOST) run.push({ ...go(run.at(-1)!.w, '*'), by: `${run.at(-1)!.by}*` })
    return show(c, id, run, mine ? at : undefined)
  } catch (e) {
    if (!/^more than/.test((e as Error).message)) throw e
    throw new Error(`This program makes more than ${ROOM} processes; the picture has no room for more.`)
  }
}

function show(c: Code, id: string, run: { w: World; es: Event[]; by: string }[], at?: number): NetLesson {
  const end = run.at(-1)!.w
  const texts = [...new Set(end.out.map((o) => o.text))]
  const few = texts.length <= 5
  const inOrder = end.out.map((o) => o.text).join(' ')
  const set = (by: string) => (by.length <= MOST ? { key: 'order', value: `${id}:${by}` } : undefined)
  const panels = ({ w, es, by }: (typeof run)[number]): [ThreadsPanel, FamilyPanel, SharedPanel] => {
    const busy = new Set(es.flatMap((e) => [e.who, ...(e.k === 'fork' ? [e.child] : [])]))
    const here = c.lines.map((_, l) => w.procs.filter((p) => alive(p) && !p.prog && lineOf(c, p) === l))
    const vals = (p: World['procs'][number]) => c.vars.slice(-3).map((v) => `${v} = ${p.vars[v] ?? 0}`).join('  ')
    const some = w.procs.some((p) => p.st === 'run')
    const cells: Cell[] = [
      { id: 'n', name: 'processes', v: String(w.procs.length), tone: es.some((e) => e.k === 'fork') ? 'now' : undefined },
      ...(few ? texts : []).map((t, i): Cell => ({ id: `t${i}`, name: `“${cut(t, 16)}”`, note: 'printed', v: `${w.out.filter((o) => o.text === t).length} ×`, tone: es.some((e) => e.k === 'print' && e.text === t) ? 'now' : undefined })),
      ...(few ? [] : [{ id: 'all', name: 'lines printed', v: String(w.out.length), tone: es.some((e) => e.k === 'print') ? ('now' as const) : undefined }]),
      ...(texts.length > 1 && inOrder.length <= 24 ? [{ id: 'o', name: 'in this order', v: w.out.map((o) => o.text).join(' ') || '–', own: true }] : []),
    ]
    return [
      {
        id: 'code', kind: 'threads',
        cols: [{
          id: 'c', name: 'The program, the same for all', lines: c.lines.map((l) => l.replace(/^ +/, (s) => '\u00a0'.repeat(Math.min(s.length, 6)))),
          marks: here.flatMap((ps, l) => (ps.length ? [
            { id: `l${l}`, line: l, tone: ps.some((p) => busy.has(p.id)) ? ('now' as const) : undefined },
            ...(ps.length > 2 ? [{ id: `n${l}`, line: l, name: `${ps.length} ×` }] : ps.map((p) => ({ id: `p${p.id}`, line: l, name: P(p.id) }))),
          ] : [])),
          key: { text: some ? 'All go on by one call' : 'All have ended', label: some ? 'Everybody goes on by one call' : '', set: some ? set(`${by}*`) : undefined },
        }],
      },
      {
        id: 'kin', kind: 'family', beside: true, title: 'The family. Tap one to move it alone',
        members: w.procs.map((p) => ({
          id: P(p.id), name: p.prog ? `${P(p.id)} ${p.prog}` : P(p.id), parent: p.parent ? P(p.parent) : undefined, cut: p.orphan || p.st === 'gone',
          sub: p.st === 'wait' ? 'waits' : p.st === 'zombie' ? 'zombie' : p.st === 'gone' ? 'ended' : p.orphan && !c.vars.length ? 'orphan' : c.vars.length && !p.prog ? vals(p) : `pid ${pidOf(p.id)}`,
          tone: p.st === 'zombie' ? ('bad' as const) : p.st === 'gone' ? ('gone' as const) : busy.has(p.id) ? ('now' as const) : p.st === 'wait' ? ('seen' as const) : undefined,
          tap: p.st === 'run' && set(by + KEYS[p.id - 1]) ? { label: `${P(p.id)} goes on alone`, set: set(by + KEYS[p.id - 1])! } : undefined,
        })),
      },
      { id: 'sum', kind: 'shared', cells },
    ]
  }
  const s = system('fork, wait and exit')
  s.step('One process stands at the first call', 'The names on the right of a line show who comes to it next. What a process does with its own variables in between is not a step of its own.', panels(run[0]))
  run.slice(1).forEach((r, i) => {
    const [title, why] = told(r.es, r.w)
    const last = i === run.length - 2
    const n = r.w.procs.length
    const counts = few ? texts.map((t) => `“${cut(t, 14)}” ${times(end.out.filter((o) => o.text === t).length)}`).join(', ') : `${end.out.length} lines printed`
    s.step(title, why, panels(r), { result: last && over(r.w) ? cut(`${n} ${n > 1 ? 'processes' : 'process'}, ${n - 1} of them new${counts ? `; ${counts}` : ''}`, 110) : undefined })
  })
  const out = s.done()
  if (at !== undefined) out.at = at
  return out
}
export const problems = (d: Told): string[] => d.programs.flatMap((x) => { try { begin(readC(x.lines.join('\n'))); return [] } catch (e) { return [`${x.name}: ${(e as Error).message}`] } })
