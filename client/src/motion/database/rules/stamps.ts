/*
  Timestamp ordering, worked out: every item carries the largest stamp that has read it and the largest that has written it. An
  operation that comes too late is refused, or left out by Thomas' rule. tests/database-concurrency.test.js compares it with
  _checks/dbms/_lib_stamps.py.
*/
import { items, transactions, type Schedule, type Step } from './schedule.ts'

/** ok: done. skip: left out by Thomas' rule. late: its transaction is rolled back. gone: a step of one that was rolled back before. */
export type Fate = 'ok' | 'skip' | 'late' | 'gone'
export interface Stamped {
  step: Step
  fate: Fate
  /** Against which stamp it lost: the read stamp or the write stamp of the item, and its value. */
  lost?: { to: 'read' | 'write'; stamp: number }
  read: Record<string, number>
  write: Record<string, number>
}
export type Stamps = Record<string, number>
export const ages = (s: Schedule, ts: Stamps = {}): Stamps => Object.fromEntries(transactions(s).map((t) => [t, ts[t] ?? Number(t.slice(1))]))

export function stamped(s: Schedule, { ts = {}, thomas = false }: { ts?: Stamps; thomas?: boolean } = {}): Stamped[] {
  const age = ages(s, ts)
  const [read, write]: Stamps[] = [{}, {}]
  for (const x of items(s)) read[x] = write[x] = 0
  const gone = new Set<string>()
  return s.map((step) => {
    const [me, x] = [age[step.t], step.item!]
    let fate: Fate = 'ok'
    let lost: Stamped['lost']
    if (gone.has(step.t)) fate = 'gone'
    else if (step.act === 'r') {
      if (me < write[x]) [fate, lost] = ['late', { to: 'write', stamp: write[x] }]
      else read[x] = Math.max(read[x], me)
    } else if (step.act === 'w') {
      if (me < read[x]) [fate, lost] = ['late', { to: 'read', stamp: read[x] }]
      else if (me < write[x]) [fate, lost] = [thomas ? 'skip' : 'late', { to: 'write', stamp: write[x] }]
      else write[x] = me
    }
    if (fate === 'late') gone.add(step.t)
    return { step, fate, lost, read: { ...read }, write: { ...write } }
  })
}
/** The transactions that were rolled back. */
export const refused = (m: Stamped[]) => m.filter((x) => x.fate === 'late').map((x) => x.step.t)
/** What was really done, of those that came through. */
export const done = (m: Stamped[]) => m.filter((x) => x.fate === 'ok' && !refused(m).includes(x.step.t)).map((x) => x.step)
