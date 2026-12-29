/* A lock manager at work: a lost update, the family of two-phase protocols, deadlocks, prevention, a fixed order (lessons 1 to 3), the four isolation levels (lesson 8). */
import { view } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { db } from '../picture.ts'
import { manage, type Prevent, type Protocol, type Run } from '../rules/locks.ts'
import { classOf, items, parse, program, serializable, transactions, write, type Schedule } from '../rules/schedule.ts'
import { LEVELS, runAt, lostUpdate, troubles, TROUBLES, type Level } from '../rules/versions.ts'
import { and, data, play, track, values, verdict, type Money, type Shown } from './parts.ts'

const NAMES: Record<Protocol, string> = { none: 'No locks', each: 'A lock around each access', basic: 'Basic 2PL', strict: 'Strict 2PL', rigorous: 'Rigorous 2PL' }
type Cure = 'none' | 'youngest' | Prevent
const CURES: Record<Cure, string> = { none: 'Nobody helps', youngest: 'Find it, roll one back', 'wait-die': 'Wait-die', 'wound-wait': 'Wound-wait' }

interface Manager {
  run: string
  /** One of them, or several for the reader to choose from. */
  protocol: Protocol | Protocol[]
  cure?: Cure | Cure[]
  upgrade?: boolean
  show?: Shown['show']
  money?: Money
  /** What an item is, for the table of values. */
  names?: Record<string, string>
  /** Offers the same programs with their items in a fixed order. */
  sorted?: boolean
  fine?: boolean
}
const many = <T,>(x: T | T[]) => (Array.isArray(x) ? x : [x])
/** The same transactions take turns as before, but each goes through its items in alphabetical order. */
export function inOrder(s: Schedule): Schedule {
  const left = Object.fromEntries(transactions(s).map((t) => [t, program(s, t).filter((o) => o.item).sort((a, b) => (a.item! < b.item! ? -1 : a.item! > b.item! ? 1 : 0))]))
  return s.map((o) => (o.item ? left[o.t].shift()! : o))
}

export const manager = view<Manager>({
  controls: (d) => [
    ...(Array.isArray(d.protocol) ? [{ kind: 'choice' as const, key: 'protocol', label: 'Rule', options: d.protocol.map((p) => [p, NAMES[p]] as [string, string]) }] : []),
    ...(Array.isArray(d.cure) ? [{ kind: 'choice' as const, key: 'cure', label: 'Against deadlock', options: d.cure.map((p) => [p, CURES[p]] as [string, string]) }] : []),
    ...(d.sorted ? [{ kind: 'choice' as const, key: 'order', label: 'Items are asked for', options: [['any', 'In any order'], ['sorted', 'In the order A, B, C']] as [string, string][] }] : []),
  ],
  make: (d, input) => {
    const protocol = (input.protocol ?? many(d.protocol)[0]) as Protocol
    const cure = (input.cure ?? many(d.cure ?? 'none')[0]) as Cure
    const s = input.order === 'sorted' ? inOrder(parse(d.run)) : parse(d.run)
    const prevent = cure === 'wait-die' || cure === 'wound-wait' ? cure : undefined
    const run = manage(s, { protocol, upgrade: d.upgrade, prevent, circle: cure === 'youngest' ? 'youngest' : 'stop' })
    const show = (d.show ?? ['locks']).filter((k) => k !== 'locks' || protocol !== 'none')
    return play(NAMES[protocol], s, run, { show, money: d.money, names: d.names, fine: d.fine, free: protocol === 'none', each: protocol === 'each', prevent }, (n, panels) => {
      if (!d.money || run.stuck || items(s).length > 1) return verdict(n, run, panels)
      const { start, add } = d.money
      const x = items(s)[0]
      const [is, right] = [values(data(run.ran), d.money).base[x], start[x] + Object.values(add).reduce((a, b) => a + b, 0)]
      n.step(is === right ? `${x} is right` : `${x} is wrong: an update is lost`, is === right ? 'The second one read the value that the first one had written.' : `Both began from ${start[x]}. The second write covers the first one, as if it had never been.`, panels(), { result: `${x} = ${is}, should be ${right}` })
    })
  },
})

/** What one schedule becomes under each protocol: judged from the runs themselves. */
export const family = view<{ run: string; upgrade?: boolean; protocols?: Protocol[] }>({
  make: (d) => {
    const s = parse(d.run)
    const ps = d.protocols ?? ['none', 'each', 'basic', 'strict', 'rigorous']
    const runs = ps.map((p) => manage(s, { protocol: p, upgrade: d.upgrade }))
    const judge = (r: Run) => { const o = data(r.ran); return r.stuck ? ['-', '-', 'yes'] : [serializable(o) ? 'yes' : 'no', classOf(o).cascadeless ? 'no' : 'yes', 'no'] }
    const table = (upTo: number): TablePanel => ({ id: 'f', kind: 'table', beside: true, title: 'What each run shows', cols: ['Rule', 'Serializable', 'Dirty read', 'Deadlock'], rows: ps.map((p, i) => ({ id: p, cells: [NAMES[p], ...(i <= upTo ? judge(runs[i]) : ['?', '?', '?'])], tone: i === upTo ? 'now' : undefined })) })
    // A step for each protocol: the schedule changes its order in front of the reader.
    const n = db('One schedule, all rules')
    ps.forEach((p, i) => {
      const r = runs[i]
      const ran = data(r.ran)
      const [ser, dirty] = judge(r)
      const moved = write(ran) !== write(s)
      n.step(NAMES[p], r.stuck ? `${and([...r.stuck].sort())} wait for each other, and the schedule stops here.` : `${moved ? 'Somebody had to wait, so the steps stand in another order now.' : 'Nobody had to wait: the steps stay where they are.'} ${ser === 'no' ? 'The conflicts run in a circle.' : dirty === 'yes' ? 'It is serializable, but a value is read before its writer has committed.' : 'It is serializable, and nobody reads a value that may still be taken back.'}`,
        [track(transactions(s), ran), table(i)])
    })
    return n.done()
  },
})

/** Two or more transactions on one of the four isolation levels. */
export const levels = view<{ run: string; start?: Level; money?: Money; names?: Record<string, string> }>({
  controls: (d) => [{ kind: 'choice', key: 'level', label: 'Level', value: d.start ?? LEVELS[0], options: LEVELS.map((l) => [l, l[0].toUpperCase() + l.slice(1)]) }],
  make: (d, input) => {
    const level = (input.level ?? d.start ?? LEVELS[0]) as Level
    const s = parse(d.run)
    const run = runAt(s, level)
    return play(level, s, run, { show: d.money ? ['values', 'locks'] : ['locks'], money: d.money }, (n, panels) => {
      const found = troubles(run.ran)
      const table: TablePanel = { id: 'l', kind: 'table', title: 'Seen in this run', beside: true, cols: ['Trouble', 'Here'], rows: TROUBLES.map((t) => ({ id: t, cells: [t, found.includes(t) ? 'yes' : 'no'], tone: found.includes(t) ? 'bad' : undefined })) }
const gone = lostUpdate(run.ran)
      if (gone && !found.length) n.step(`The update of ${gone.lost} is lost`, `None of the three troubles is here. But ${gone.by} read ${gone.item} before ${gone.lost} wrote it, and then covered it with its own value.`, panels(table), { result: 'lost update' })
      else n.step(found.length ? `This level lets a ${found[0]} happen` : 'Nothing went wrong', found.length ? 'The locks of this level are not enough to stop it.' : 'The reader was kept away from the change, or read only what was committed.', panels(table), { result: found.length ? found.join(', ') : 'no trouble' })
    })
  },
})
