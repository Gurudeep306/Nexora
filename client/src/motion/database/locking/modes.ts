/* Which locks go together, how large a lock should be, the two phases of one transaction, old meets young (lessons 1 to 3). */
import { view } from '../../compiler/view.ts'
import type { PlotPanel, TablePanel } from '../../network/picture.ts'
import { COLLEGE } from '../college.ts'
import { db, type AnyPanel, type PagesPanel, type Tone } from '../picture.ts'
import { compatible, judge, meet, parseLocks, type Mode, type Prevent } from '../rules/locks.ts'
import { and, track } from './parts.ts'

const USE: Record<Mode, string> = { IS: 'It will read some parts, and asks for a lock on each of them.', IX: 'It will change some parts, and asks for a lock on each of them.', S: 'It reads all of it, without asking further down.', SIX: 'It reads all of it, and changes some parts that it locks as well.', X: 'It may change all of it, without asking further down.' }
/** The matrix, one question at a time. */
export const matrix = view<{ modes: Mode[]; first: Mode }>({
  controls: (d) => [{ kind: 'choice', key: 'held', label: 'T1 holds', value: d.first, options: d.modes.map((m) => [m, m]) }],
  make: (d, input) => {
    const held = (input.held ?? d.first) as Mode
    const n = db('Which locks go together?')
    const table = (upTo: number, now = upTo): AnyPanel[] => [{
      id: 'm', kind: 'table', cols: ['Held', ...d.modes.map((m) => `asks ${m}`)],
      rows: d.modes.map((a) => ({ id: a, cells: [a, ...d.modes.map((b, i) => (a === held && i > upTo ? '?' : a !== held && upTo < d.modes.length ? '' : compatible(a, b) ? 'yes' : 'no'))], tones: [a === held ? 'now' : undefined, ...d.modes.map((_, i) => (a === held && i === now ? 'now' as Tone : undefined))] })),
    }]
    n.step(`T1 holds ${held}`, d.modes.length === 2 ? (held === 'S' ? 'T1 reads the item and wants nobody to change it meanwhile.' : 'T1 changes the item. Until it is done, the value belongs to nobody else.') : USE[held], table(-1))
    d.modes.forEach((b, i) => {
      const ok = compatible(held, b)
      n.step(`T2 asks for ${b}: ${ok ? 'yes' : 'no'}`, d.modes.length === 2 ? (ok ? 'Both only read. Two readers cannot disturb each other.' : held === 'X' ? 'What T1 is writing may still change or be taken back. T2 waits.' : 'T1 may read the item again and must find the same value. T2 waits.') : `${USE[b]} ${ok ? 'Where they meet in one part, the lock on that part will decide.' : 'One of them does not ask further down, so they would meet there unseen. T2 waits.'}`, table(i))
    })
    const yes = d.modes.filter((b) => compatible(held, b))
    n.step('The whole matrix', 'It is the same read by rows and by columns: who came first does not matter.', table(d.modes.length, -1), { result: yes.length ? `${held} goes with ${and(yes)}` : `${held} goes with nothing` })
    return n.done()
  },
})

const SIZES = [['database', 'The whole database'], ['table', 'A table'], ['page', 'A page'], ['row', 'A row']] as [string, string][]
/** The student table in two pages: T1 changes one row, T2 another. How large is the lock? */
export const grain = view<{ one: number; two: number; /** One size only. */ size?: string }>({
  controls: (d) => (d.size ? [] : [{ kind: 'choice', key: 'size', label: 'One lock covers', options: SIZES, value: 'table' }]),
  make: (d, input) => {
    const size = d.size ?? input.size ?? 'table'
    const rows = COLLEGE.student.rows.map((r) => ({ id: Number(r[0]), name: String(r[1]) }))
    const page = (r: number) => Math.floor((r - 1) / 4)
    const same = (s: string, a: number, b: number) => s === 'database' || s === 'table' || (s === 'page' && page(a) === page(b)) || a === b
    const locks = (s: string) => (s === 'row' ? rows.length : s === 'page' ? 2 : 1)
    const name = (r: number) => rows[r - 1].name
    const n = db('How large is a lock?')
    const at = (one: boolean, two?: Tone): PagesPanel => ({
      id: 'p', kind: 'pages', size: 4, places: [{ id: 'st', name: 'student', pages: [0, 1].map((k) => ({ id: `p${k}`, name: `Page ${k + 1}`, cells: rows.filter((r) => page(r.id) === k).map((r) => ({ id: `r${r.id}`, v: `${r.id} ${r.name}`, tone: r.id === d.two && two ? two : one && same(size, r.id, d.one) ? (r.id === d.one ? 'now' : 'seen') : undefined })) })) }],
    })
    const table = (know: number): TablePanel => ({
      id: 't', kind: 'table', beside: true, cols: ['One lock covers', 'T2', 'To read all rows'],
      rows: SIZES.map(([s, title]) => { const on = s === size && know > 0; const all = know > 2; return { id: s, cells: [title, on || all ? (same(s, d.one, d.two) ? 'waits' : 'works') : '?', (s === size && know > 1) || all ? `${locks(s)} lock${locks(s) > 1 ? 's' : ''}` : '?'], tone: s === size ? 'now' : undefined } }),
    })
    const all = rows.filter((r) => same(size, r.id, d.one)).length
    n.step(`T1 changes the row of ${name(d.one)}`, `It needs one row. Its X lock covers ${all === 1 ? 'just this row' : `${all} rows`}${size === 'database' ? ', and every other table too' : ''}.`, [at(true), table(0)], { result: `${all} ${all === 1 ? 'row' : 'rows'} locked` })
    const wait = same(size, d.one, d.two)
    n.step(wait ? `T2 wants row ${d.two} and has to wait` : `T2 changes row ${d.two} at the same time`, wait ? `${name(d.two)} has nothing to do with ${name(d.one)}. The two only share the lock.` : 'Its row lies under another lock. Nobody waits.', [at(true, wait ? 'bad' : 'done'), table(1)])
    n.step('Now a report reads all 8 rows', `With this size it asks for ${locks(size)} lock${locks(size) > 1 ? 's' : ''}. Each one is a line in the lock table, and asking takes time.`, [at(false), table(2)], { result: `${locks(size)} lock${locks(size) > 1 ? 's' : ''}` })
    n.step('Small locks or few locks', 'The smaller the lock, the more can work side by side, and the more locks somebody has to keep.', [at(false), table(3)])
    return n.done()
  },
})

/** One transaction and the number of its locks: up, then down. */
export const phases = view<{ runs: { name: string; run: string }[] }>({
  controls: (d) => (d.runs.length > 1 ? [{ kind: 'choice', key: 'run', label: 'Transaction', options: d.runs.map((r, i) => [String(i), r.name]) }] : []),
  problems: (d) => d.runs.flatMap((r) => (new Set(parseLocks(r.run).map((o) => o.t)).size > 1 ? [`${r.name}: one transaction only`] : [])),
  make: (d, input) => {
    const s = parseLocks(d.runs[Number(input.run ?? 0)].run)
    const t = s[0].t
    const v = judge(s, t)
    const most = Math.max(...d.runs.flatMap((r) => { const q = parseLocks(r.run); return judge(q, q[0].t).count }))
    const long = Math.max(...d.runs.map((r) => parseLocks(r.run).length))
    const n = db('Locks held')
    const plot = (upTo: number): PlotPanel => ({
      id: 'c', kind: 'plot', beside: true, title: 'Locks held', x: { label: 'step', min: 0, max: long }, y: { label: 'locks', min: 0, max: most + 1, ticks: Array.from({ length: most + 2 }, (_, i) => i) },
      lines: [{ id: 'n', points: [[0, 0], ...v.count.slice(0, upTo).flatMap((c, i): [number, number][] => [[i + 1, i ? v.count[i - 1] : 0], [i + 1, c]])] }],
      points: v.late.filter((i) => i < upTo).map((i) => ({ id: `b${i}`, x: i + 1, y: v.count[i], label: 'again up', tone: 'bad' })),
      marks: v.twoPhase && upTo > v.point ? [{ id: 'p', axis: 'x', at: v.point + 1, label: 'lock point' }] : [],
    })
    s.forEach((o, i) => {
      const lock = o.act === 's' || o.act === 'x'
      const late = v.late.includes(i)
      const name = o.act === 'c' ? 'commits' : o.act === 'u' ? `unlocks ${o.item}` : lock ? `locks ${o.item} with ${o.act.toUpperCase()}` : `${o.act === 'r' ? 'reads' : 'writes'} ${o.item}`
      n.step(late ? `${t} ${name}: too late` : `${t} ${name}`, late ? 'It has given a lock back already. A new one now breaks the rule of the two phases.' : lock ? (i === v.point && v.twoPhase ? 'This is its last lock. From here on the number can only fall.' : 'First phase: the number of locks grows.') : o.act === 'u' ? 'Second phase: the number shrinks. No new lock may come after this.' : o.act === 'c' ? (v.count[i] ? 'It still holds locks while it commits.' : 'All its locks are gone already.') : 'Reading and writing changes nothing in the number of locks.',
        [track([t], s.slice(0, i + 1), (_, k) => (k === i ? (late ? 'bad' : 'now') : v.late.includes(k) ? 'bad' : undefined)), plot(i + 1)])
    })
    const say = [v.twoPhase ? '2PL' : 'not 2PL', ...(v.twoPhase ? [v.rigorous ? 'strict and rigorous' : v.strict ? 'strict, not rigorous' : 'not strict'] : [])].join(', ')
    n.step(v.twoPhase ? 'One hill: the rule is kept' : v.bare.length ? 'A step without its lock' : 'Up again after down', v.twoPhase ? (v.rigorous ? 'All locks stay until the commit.' : v.strict ? 'The X locks stay until the commit. A lock for reading went earlier.' : 'An X lock is given back before the commit. Others may read what is not final yet.') : 'Between the first unlock and the next lock, somebody else can slip in.', [track([t], s, (_, k) => (v.late.includes(k) || v.bare.includes(k) ? 'bad' : undefined)), plot(s.length)], { result: say })
    return n.done()
  },
})

/** Old meets young: all four cases under one rule. */
export const old = view<{ old: number; young: number }>({
  controls: () => [
    { kind: 'choice', key: 'rule', label: 'Rule', options: [['wait-die', 'Wait-die'], ['wound-wait', 'Wound-wait']] },
    { kind: 'choice', key: 'asks', label: 'Who asks', options: [['old', 'The older one'], ['young', 'The younger one']] },
  ],
  make: (d, input) => {
    const [rule, asks] = [(input.rule ?? 'wait-die') as Prevent, input.asks ?? 'old']
    const [me, other] = asks === 'old' ? [d.old, d.young] : [d.young, d.old]
    const [T, U] = [`T${me}`, `T${other}`]
    const what = meet(rule, me, other)
    const n = db('Old meets young')
    const cell = (r: Prevent, a: 'old' | 'young') => { const w = meet(r, a === 'old' ? d.old : d.young, a === 'old' ? d.young : d.old); return w === 'waits' ? 'it waits' : w === 'dies' ? 'it is rolled back' : 'the holder is rolled back' }
    const table = (all: boolean): TablePanel => ({ id: 't', kind: 'table', beside: true, cols: ['Rule', 'Older one asks', 'Younger one asks'], rows: (['wait-die', 'wound-wait'] as const).map((r) => ({ id: r, cells: [r === 'wait-die' ? 'Wait-die' : 'Wound-wait', ...(['old', 'young'] as const).map((a) => (all || (r === rule && a === asks && what_) ? cell(r, a) : '?'))], tones: [undefined, ...(['old', 'young'] as const).map((a) => (r === rule && a === asks ? 'now' as Tone : undefined))] })) })
    let what_ = false
    const nodes = (tones: Record<string, Tone | undefined>, held: string, edge: boolean): AnyPanel => ({
      id: 'g', kind: 'graph', nodes: [{ id: `T${d.old}`, at: [0, 0], tone: tones[`T${d.old}`] }, { id: 'A', at: [1, 0], tone: 'seen' }, { id: `T${d.young}`, at: [2, 0], tone: tones[`T${d.young}`] }],
      edges: [...(held ? [{ a: 'A', b: held, label: 'held' }] : []), ...(edge ? [{ a: T, b: 'A', label: 'asks', tone: 'now' as Tone }] : [])],
    })
    n.step(`${U} holds the lock on A`, `The number says who came first: T${d.old} is older than T${d.young}.`, [nodes({}, U, false), table(false)])
    n.step(`${T} asks for A`, `${T} is the ${asks === 'old' ? 'older' : 'younger'} one. ${rule === 'wait-die' ? 'Under wait-die only an older one may wait.' : 'Under wound-wait only a younger one may wait.'}`, [nodes({ [T]: 'now' }, U, true), table(false)])
    what_ = true
    if (what === 'waits') n.step(`${T} waits`, `Every arrow of this rule goes from ${rule === 'wait-die' ? 'old to young' : 'young to old'}, so no circle can close.`, [nodes({ [T]: 'seen' }, U, true), table(false)], { result: `${T} waits` })
    else if (what === 'dies') n.step(`${T} is rolled back`, `It is the younger one and may not wait. It starts again later, with the same number.`, [nodes({ [T]: 'gone' }, U, false), table(false)], { result: `${T} dies` })
    else n.step(`${U} is rolled back`, `${T} is older and does not wait: it takes the lock. ${U} starts again later, with the same number.`, [nodes({ [U]: 'gone', [T]: 'done' }, T, false), table(false)], { result: `${U} is wounded` })
    n.step('All four cases', 'Whoever is rolled back is the younger one, under both rules.', [nodes({}, what === 'wounds' ? T : U, false), table(true)])
    return n.done()
  },
})
