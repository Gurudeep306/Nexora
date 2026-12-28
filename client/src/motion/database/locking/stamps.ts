/* Timestamp ordering with and without Thomas' rule, and what each protocol promises (lesson timestamp-ordering). */
import { view } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { manage, type Protocol } from '../rules/locks.ts'
import { classOf, items, mixes, parse, serializable, transactions, type Schedule, type Step } from '../rules/schedule.ts'
import { ages, stamped, type Stamped, type Stamps } from '../rules/stamps.ts'
import { and, track } from './parts.ts'

interface Order {
  run: string
  ts?: Stamps
  thomas?: boolean | 'choose'
  /** The value of each item at the start, and what each write leaves ("w1A": 39): shown beside the stamps. */
  start?: Record<string, number>
  writes?: Record<string, number>
}
/** The values in the database after these steps, without the writes of those that were rolled back. */
export function valuesAt(d: Order, m: Stamped[]): Record<string, number> {
  const dead = m.filter((q) => q.fate === 'late').map((q) => q.step.t)
  const out = { ...d.start }
  for (const q of m) if (q.step.act === 'w' && q.fate === 'ok' && !dead.includes(q.step.t)) out[q.step.item!] = d.writes?.[q.step.id] ?? out[q.step.item!]
  return out
}
export const stamps = view<Order>({
  problems: (d) => (d.start && parse(d.run).some((o) => (o.act === 'w' && d.writes?.[o.id] === undefined) || (o.item && d.start![o.item] === undefined)) ? ['start needs a value for every item, writes one for every write'] : []),
  controls: (d) => (d.thomas === 'choose' ? [{ kind: 'choice', key: 'thomas', label: 'A write that comes too late', options: [['no', 'Roll back (basic)'], ['yes', 'Leave it out (Thomas)']] }] : []),
  make: (d, input) => {
    const s = parse(d.run)
    const thomas = d.thomas === 'choose' ? input.thomas === 'yes' : !!d.thomas
    const all = stamped(s, { ts: d.ts, thomas })
    const age = ages(s, d.ts)
    const [ts, xs] = [transactions(s), items(s)]
    const own = ts.every((t) => age[t] === Number(t.slice(1)))
    const names = Object.fromEntries(ts.map((t) => [t, own ? t : `${t} (${age[t]})`]))
    const n = db('Timestamp ordering')
    const at = (upTo: number, now?: Stamped): AnyPanel[] => {
      const m = all[upTo]
      const shown = all.slice(0, upTo + 1).filter((q) => q.fate !== 'gone')
      const dead = shown.filter((q) => q.fate === 'late').map((q) => q.step.t)
      const lit = now?.lost ? { read: 1, write: 2 }[now.lost.to] : now?.step.act === 'r' ? 1 : now?.step.act === 'w' ? 2 : 0
      return [track(ts, shown.map((q) => q.step), (o, i) => (shown[i].fate === 'late' ? 'bad' : shown[i].fate === 'skip' || dead.includes(o.t) ? 'gone' : o === now?.step ? 'now' : undefined), names), {
        id: 'w', kind: 'table', beside: true, title: 'Largest stamp so far', cols: ['Item', 'Has read it', 'Has written it', ...(d.start ? ['Value'] : [])],
        rows: xs.map((x) => ({ id: x, cells: [x, String(m?.read[x] ?? 0), String(m?.write[x] ?? 0), ...(d.start ? [String(valuesAt(d, all.slice(0, upTo + 1))[x])] : [])], tones: [0, 1, 2].map((c) => (now?.step.item === x && c === lit ? (now.lost ? 'bad' : 'now') as Tone : undefined)) })),
      }]
    }
    n.step('Every transaction has a stamp', `${own ? 'The number is the stamp' : 'The stamp stands in brackets'}: smaller means older. The wanted result is that of ${[...ts].sort((a, b) => age[a] - age[b]).join(', then ')}.`, at(-1))
    all.forEach((m, i) => {
      const { step: { t, act, item: x }, fate, lost } = m
      const me = age[t]
      if (fate === 'gone') return
      if (act === 'c' || act === 'a') n.step(`${t} ${act === 'c' ? 'commits' : 'is rolled back'}`, 'Nobody has to wait for this.', at(i, m))
      else if (fate === 'ok') n.step(`${t} ${act === 'r' ? 'reads' : 'writes'} ${x}`, act === 'r' ? `Has a younger one written ${x}? The write stamp is ${all[i - 1]?.write[x!] ?? 0}, not larger than ${me}. So the read is in time.` : `Has a younger one read or written ${x}? The stamps are ${all[i - 1]?.read[x!] ?? 0} and ${all[i - 1]?.write[x!] ?? 0}, not larger than ${me}. So the write is in time.`, at(i, m))
      else if (fate === 'skip') n.step(`${t} comes too late: its write is left out`, `Stamp ${lost!.stamp} has written ${x} already. In the order of the stamps this write would have been covered at once, and nobody would have seen it.`, at(i, m))
      else n.step(`${t} comes too late and is rolled back`, act === 'r' ? `It wants to read ${x}, but stamp ${lost!.stamp} has written it. The value that ${t} should have read is gone.` : lost!.to === 'read' ? `It wants to write ${x}, but stamp ${lost!.stamp} has read it already, and should have seen this write.` : `It wants to write ${x}, but stamp ${lost!.stamp} has written it already. The older value must not cover the newer one.`, at(i, m))
    })
    const dead = all.filter((m) => m.fate === 'late').map((m) => m.step.t)
    const skipped = all.some((m) => m.fate === 'skip')
    n.step(dead.length ? `${and(dead)} ${dead.length > 1 ? 'have' : 'has'} to start again` : 'Everybody got through', dead.length ? 'It gets a new, larger stamp. With the old one it would be too late again.' : skipped ? 'What is left gives the result of the order of the stamps. With the left-out write in place, the conflicts would run in a circle.' : 'Nobody waited, and the result is that of the order of the stamps.', at(all.length - 1), { result: dead.length ? `rolled back: ${dead.join(', ')}` : skipped ? 'one write left out' : 'nobody rolled back' })
    return n.done()
  },
})

/* ------------------------------------------------------ the promises */

const TRY: [string, string][] = [['r1(A) w1(B) c1', 'r2(B) w2(A) c2'], ['w1(A) w1(B) c1', 'r2(A) w2(B) c2'], ['r1(A) w1(A) c1', 'w2(A) c2'], ['w1(A) r1(B) c1', 'r2(A) c2']]
type Rule = Protocol | 'order' | 'stamps' | 'thomas'
const RULES: [Rule, string][] = [['basic', 'Basic 2PL'], ['strict', 'Strict 2PL'], ['order', 'All locks first, in order'], ['stamps', 'Timestamps'], ['thomas', 'Timestamps, Thomas']]
/** The history that a rule lets through: what was done, with the write that Thomas leaves out still in its place. */
function under(s: Schedule, rule: Rule): { ran: Step[]; stuck: boolean } {
  if (rule === 'stamps' || rule === 'thomas') {
    const m = stamped(s, { thomas: rule === 'thomas' })
    return { stuck: false, ran: m.flatMap((x): Step[] => (x.fate === 'ok' || x.fate === 'skip' ? [x.step] : x.fate === 'late' ? [{ id: `a${x.step.t.slice(1)}`, t: x.step.t, act: 'a' }] : [])) }
  }
  if (rule === 'order') {
    // Everything is locked before the first step, item by item in one order, and kept to the end.
    const steps = s.flatMap((o, i): Step[] => {
      const mine = s.filter((q) => q.t === o.t)
      const xs = items(mine)
      const lock = (x: string, act: 'x' | 'u'): Step => ({ id: `${act}${o.t.slice(1)}${x}`, t: o.t, act, item: x })
      return [...(s.findIndex((q) => q.t === o.t) === i ? xs.map((x) => lock(x, 'x')) : []), o, ...(o.act === 'c' ? xs.map((x) => lock(x, 'u')) : [])]
    })
    const r = manage(steps, { protocol: 'none' })
    return { stuck: !!r.stuck, ran: r.ran.filter((o) => 'rwca'.includes(o.act)) }
  }
  const r = manage(s, { protocol: rule })
  return { stuck: !!r.stuck, ran: r.ran.filter((o) => 'rwca'.includes(o.act)) }
}
/** Every mix of some small pairs of programs under one rule: what never went wrong, and a run where it did. */
export function promises(rule: Rule) {
  const all = TRY.flatMap((p) => mixes(p.map((x) => parse(x)))).map((s) => under(s, rule))
  const kept = (s: Step[]) => s.filter((o) => !s.some((e) => e.act === 'a' && e.t === o.t))
  return { circle: all.find((r) => !r.stuck && !serializable(kept(r.ran))), late: all.find((r) => !r.stuck && !classOf(r.ran).recoverable), stuck: all.find((r) => r.stuck) }
}
export const compare = view({
  make: () => {
    const n = db('Which rule promises what?')
    const found = RULES.map(([r]) => promises(r))
    const table = (upTo: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Rule', 'Conflict serializable', 'Recoverable', 'No deadlock'], rows: RULES.map(([r, name], i) => ({ id: r, cells: [name, ...(i > upTo ? ['?', '?', '?'] : [found[i].circle, found[i].late, found[i].stuck].map((x) => (x ? 'no' : 'yes')))], tone: i === upTo ? 'now' : undefined })) })
    const show = (r?: { ran: Step[] }): AnyPanel => track(['T1', 'T2'], r?.ran ?? [])
    const why: Record<string, [string, string]> = {
      basic: ['T1 and T2 each hold what the other one wants. Here both stand still.', 'stuck'],
      strict: ['X locks stay until the commit, so nobody reads what may be taken back. The standstill is still possible.', 'stuck'],
      order: ['Nobody holds a later item while asking for an earlier one. So no circle can close, and all three hold.', ''],
      stamps: ['Nobody ever waits. But T2 has read from T1 and commits first. If T1 were rolled back now, T2 could not be.', 'late'],
      thomas: ['One late write is left out. With this write in its place the conflicts run in a circle, and still the result is that of a serial order.', 'circle'],
    }
    RULES.forEach(([r, name], i) => {
      const [text, k] = why[r]
      const run = k ? found[i][k as 'stuck' | 'late' | 'circle'] : undefined
      n.step(name, text, [show(run ?? under(mixes(TRY[0].map((x) => parse(x)))[5], r)), table(i)])
    })
    return n.done()
  },
})
