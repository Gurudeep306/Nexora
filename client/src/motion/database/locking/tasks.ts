/* Your turn: small questions about locks, phases, deadlocks, stamps and checks. The answer is worked out by the rules, never typed. */
import { firstInput, view, type Input, type Task, type View } from '../../compiler/view.ts'
import type { Lesson } from '../../model.ts'
import { circle, inColumn, parse } from '../rules/schedule.ts'
import { judge, manage, parseLocks } from '../rules/locks.ts'
import { refused, stamped, type Stamps } from '../rules/stamps.ts'
import { LEVELS, runAt, snapshots, troubles, validate, type Phases } from '../rules/versions.ts'
import { phases } from './modes.ts'
import { stamps } from './stamps.ts'
import { snap, validation } from './versions.ts'

const set = (a: string[]) => [...new Set(a)].sort().join(', ') || 'nobody'
/** A finished figure as the answer to a wrong try. */
const film = (v: View, data: object, input: Input = {}): Lesson => { const d = data as Record<string, unknown>; return v.make!(d, { ...firstInput(v.controls?.(d) ?? []), ...input }) }
interface One { ask: string; lines: string[]; label: string; options: string[]; right: string; clue: string; yes: string; no: string; show?: () => Lesson }
const one = (o: One): Task => ({
  ask: o.ask, lines: o.lines, clue: o.clue, gaps: [{ key: 'x', label: o.label, options: o.options }], answer: { x: o.right },
  check: (g) => (g.x === o.right ? { ok: true, say: o.yes } : { ok: false, say: o.no, show: o.show?.() }),
})
const lines = (text: string) => parseLocks(text).map((o, i) => `${i + 1}  ${o.t}  ${inColumn(o)}`)

/** Requests in the order they come. Who waits at the end? */
export const waiting = view<{ run: string; ask: string; options: string[] }>({
  task: (d) => {
    const m = manage(parseLocks(d.run), { protocol: 'none' }).moments.at(-1)!
    const right = set(Object.values(m.queue).flat().map((l) => l.t))
    return one({ ask: d.ask, lines: lines(d.run), label: 'Waiting', options: d.options, right, clue: 'Write down for each item who holds it, and with which mode. Then go through the requests one by one.', yes: `Yes: ${right}.`, no: 'Not yet. Two S locks go together. An X lock goes with nothing.' })
  },
})
/** One program: which of the three rules does it keep? */
export const family = view<{ run: string; ask: string }>({
  task: (d) => {
    const s = parseLocks(d.run)
    const v = judge(s, s[0].t)
    const yes = (b: boolean) => (b ? 'yes' : 'no')
    const answer = { two: yes(v.twoPhase), strict: yes(v.strict), rigorous: yes(v.rigorous) }
    return {
      ask: d.ask, lines: s.map((o, i) => `${i + 1}  ${inColumn(o)}`), clue: 'First look for a lock after an unlock. Then see which unlocks stand before the commit.',
      gaps: [{ key: 'two', label: 'Two-phase', options: ['yes', 'no'] }, { key: 'strict', label: 'Strict', options: ['yes', 'no'] }, { key: 'rigorous', label: 'Rigorous', options: ['yes', 'no'] }], answer,
      check: (g) => (Object.entries(answer).every(([k, x]) => g[k] === x) ? { ok: true, say: 'Yes. Two questions were enough: a lock after an unlock, and an unlock before the commit.' } : { ok: false, say: 'Not yet. Strict asks only for the X locks, rigorous for all of them.', show: film(phases, { runs: [{ name: s[0].t, run: d.run }] }) }),
    }
  },
})
/** Who waits for whom, in words. Is there a circle? */
export const stuck = view<{ waits: [string, string][]; ask: string; options: string[] }>({
  task: (d) => {
    const ring = circle(d.waits.map(([a, b]) => ({ a, b })))
    const right = set(ring ?? [])
    return one({ ask: d.ask, lines: d.waits.map(([a, b]) => `${a} waits for ${b}`), label: 'In the deadlock', options: d.options, right, clue: 'Begin anywhere and follow the arrows. Do you come back?', yes: ring ? `Yes: ${[...ring, ring[0]].join(', ')} closes the circle. The others only wait behind it.` : 'Yes. Every path ends at somebody who does not wait.', no: 'Not yet. Who waits for a member of a circle is stuck too, but is not part of it.' })
  },
})
/** A schedule under timestamp ordering: who has to go? */
export const late = view<{ run: string; ts?: Stamps; thomas?: boolean; ask: string; options: string[] }>({
  task: (d) => {
    const right = set(refused(stamped(parse(d.run), d)))
    return one({ ask: d.ask, lines: parse(d.run).map((o, i) => `${i + 1}  ${o.t}  ${inColumn(o)}`), label: 'Rolled back', options: d.options, right, clue: 'Keep two numbers for each item: the largest stamp that has read it, and the largest that has written it.', yes: `Yes: ${right}.`, no: 'Not yet. A read looks at the write stamp. A write looks at both.', show: () => film(stamps, d) })
  },
})
/** Three transactions with their sets. Who passes? */
export const passes = view<{ all: Phases[]; ask: string; options: string[] }>({
  task: (d) => {
    const right = set(validate(d.all).filter((v) => v.ok).map((v) => v.t))
    return one({ ask: d.ask, lines: d.all.map((p) => `${p.t}  reads ${p.reads.join(', ') || 'nothing'}; writes ${p.writes.join(', ') || 'nothing'}; time ${p.start} to ${p.check}, writes until ${p.end}`), label: 'Pass', options: d.options, right, clue: 'Compare what one has read with what the others wrote while it was working. Who failed has written nothing.', yes: `Yes: ${right}.`, no: 'Not yet. Only the reads of the later one count, against the writes of those that passed before.', show: () => film(validation, d) })
  },
})
/** The weakest level at which nothing goes wrong. */
export const weakest = view<{ run: string; ask: string }>({
  task: (d) => {
    const s = parse(d.run)
    const right = LEVELS.find((l) => !troubles(runAt(s, l).ran).length)!
    return one({ ask: d.ask, lines: s.map((o, i) => `${i + 1}  ${o.t}  ${inColumn(o)}`), label: 'Level', options: [...LEVELS], right, clue: 'What does the reader see twice? Or does it see something that is not committed?', yes: `Yes: ${right}.`, no: 'Not yet. Name the trouble first, then take the first level that stops it.' })
  },
})
/** Under snapshot isolation: what does the last read of the schedule see? */
export const seen = view<{ run: string; start: Record<string, number>; writes: Record<string, number>; ask: string; options: string[] }>({
  task: (d) => {
    const s = parse(d.run)
    const right = String(snapshots(s, d.start, d.writes).findLast((m) => m.step.act === 'r')!.value)
    return one({ ask: d.ask, lines: s.map((o, i) => `${i + 1}  ${o.t}  ${inColumn(o)}${o.act === 'w' ? ` := ${d.writes[o.id]}` : ''}`), label: 'It reads', options: d.options, right, clue: 'When did this transaction begin? Only what was committed before that counts.', yes: `Yes: ${right}.`, no: 'Not yet. Neither a write without a commit nor a commit after its beginning is visible.', show: () => film(snap, d) })
  },
})
