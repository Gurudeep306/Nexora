/* Work without read locks: validation at the end, many versions, write skew; and rows that appear in a range (lessons optimistic, mvcc, isolation-levels). */
import { view } from '../../compiler/view.ts'
import type { LanesPanel, LinePanel, TablePanel } from '../../network/picture.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { cycle, items, parse, precedence, transactions } from '../rules/schedule.ts'
import { gapsOf, snapshots, validate, type Phases, type Seen, type Version } from '../rules/versions.ts'
import { and, graph, track } from './parts.ts'

/* ------------------------------------------------------- validation */

const NAME = { before: 'was over before', apart: 'wrote nothing that we read', clash: 'clash', overlap: 'still writing' }
interface Check { all: Phases[]; /** The reader moves the start of this one. */ move?: { t: string; by: number } }
export const validation = view<Check>({
  controls: (d) => (d.move ? [{ kind: 'number', key: 'late', label: `${d.move.t} begins later by`, min: 0, max: d.move.by, value: 0 }] : []),
  make: (d, input) => {
    const by = Number(input.late ?? 0)
    const all = d.all.map((p) => (p.t === d.move?.t ? { ...p, start: p.start + by, check: p.check + by, end: p.end + by } : p))
    const span = Math.max(...d.all.map((p) => p.end + (p.t === d.move?.t ? d.move.by : 0))) + 1
    const out = validate(all)
    const n = db('Work first, check later')
    const set = (a: string[]) => a.join(', ') || '-'
    const at = (now: number, done: number, pair?: { a: Phases; b: Phases; bad: boolean }): AnyPanel[] => {
      const lanes: LanesPanel = {
        id: 'p', kind: 'lanes', span, now, rows: all.map((p) => ({ id: p.t, name: p.t })),
        bars: all.flatMap((p) => { const v = out.findIndex((o) => o.t === p.t); const dead = v < done && !out[v].ok; const lit = pair && (p === pair.a || p === pair.b); return [{ id: `r${p.t}`, row: p.t, from: p.start, to: p.check, name: 'works on copies', short: 'copies', tone: pair?.b === p ? 'now' as Tone : undefined }, ...(dead || (v >= done && now < span) ? [] : [{ id: `w${p.t}`, row: p.t, from: p.check, to: p.end, name: 'writes', short: 'w', tone: (lit && pair.a === p ? (pair.bad ? 'bad' : 'now') : 'done') as Tone }])] }),
      }
      const table: TablePanel = { id: 't', kind: 'table', cols: ['', 'Has read', 'Will write', 'Check'], rows: all.map((p) => { const v = out.findIndex((o) => o.t === p.t); return { id: p.t, cells: [p.t, set(p.reads), set(p.writes), v < done ? (out[v].ok ? 'passes' : 'fails') : '?'], tone: v < done && !out[v].ok ? 'bad' as Tone : undefined } }) }
      return [lanes, table]
    }
    n.step('Everybody works on copies', 'No locks. Each one reads, notes what it has read, and keeps its writes to itself. Before writing for real it is checked.', at(Math.min(...all.map((p) => p.check)) - 0.5, 0))
    out.forEach((v, i) => {
      const me = all.find((p) => p.t === v.t)!
      if (!v.against.length) n.step(`${v.t} is checked first`, 'Nobody has passed before it, so there is nothing to compare. It writes its values into the database.', at(me.check, i + 1), { result: `${v.t} passes` })
      for (const [k, a] of v.against.entries()) {
        const last = k === v.against.length - 1
        const ok = a.case === 'before' || a.case === 'apart'
        const o = all.find((p) => p.t === a.other)!
        const why = a.case === 'before' ? `${a.other} had written everything before ${v.t} began. So ${v.t} saw all of it.` : a.case === 'apart' ? `They overlap, but ${a.other} wrote ${set(o.writes)} and ${v.t} read ${set(me.reads)}. Nothing in common.` : a.case === 'clash' ? `${a.other} wrote ${and(a.items)} while ${v.t} was working, and ${v.t} has read it. Its copy may be old.` : `${a.other} is still writing. Nobody can say yet what ${v.t} should have seen.`
        n.step(`${v.t} against ${a.other}: ${ok ? NAME[a.case] : a.case === 'clash' ? `both touch ${and(a.items)}` : NAME[a.case]}`, why, at(me.check, last ? i + 1 : i, { a: o, b: me, bad: !ok }), last ? { result: `${v.t} ${v.ok ? 'passes' : 'fails and starts again'}` } : {})
      }
    })
    const [yes, no] = [out.filter((o) => o.ok).map((o) => o.t), out.filter((o) => !o.ok).map((o) => o.t)]
    n.step(no.length ? `${and(no)} worked for nothing` : 'All of them got through', no.length ? 'It throws its copies away and begins again. That is the price when many want the same items.' : `The result is that of the order of the checks: ${yes.join(', ')}.`, at(span, out.length), { result: `in order: ${yes.join(', ')}` })
    return n.done()
  },
})

/* -------------------------------------------------------- snapshots */

interface Snap {
  run: string
  start: Record<string, number>
  /** What each write leaves: "w1A": 0. */
  writes: Record<string, number>
  names?: Record<string, string>
  /** A rule that the items must keep together: their sum is at least `min`. */
  rule?: { text: string; min: number }
}
export const snap = view<Snap>({
  make: (d) => {
    const s = parse(d.run)
    const all = snapshots(s, d.start, d.writes)
    const [ts, xs] = [transactions(s), items(s)]
    const name = (x: string) => d.names?.[x] ?? x
    const end = s.length + 1
    const n = db('Many versions')
    const at = (upTo: number, m?: Seen): AnyPanel[] => {
      const versions: Version[] = m?.versions ?? xs.map((x) => ({ item: x, value: d.start[x], by: 'T0', from: 0 }))
      const since = m && m.step.act === 'r' && !m.own ? m.since[m.step.t] : undefined
      const line: LinePanel = {
        id: 'v', kind: 'line', title: 'Committed versions', beside: true, max: end, ticks: Array.from({ length: end }, (_, i) => ({ at: i, label: i ? String(i) : 'start' })),
        pointer: m ? { at: m.since[m.step.t], label: `${m.step.t} began` } : undefined,
        rows: xs.map((x) => ({ id: x, name: name(x), bars: versions.filter((v) => v.item === x).map((v) => ({ id: `${x}${v.by}`, from: v.from, to: v.to ?? end, label: String(v.value), tone: (m && m.step.item === x && since !== undefined && v.from <= since && (v.to ?? Infinity) > since ? 'now' : undefined) as Tone | undefined })) })),
      }
      return [track(ts, s.slice(0, upTo + 1), (o) => (all.some((q) => q.beaten && q.step === o && q.at <= upTo + 1) ? 'bad' : o === m?.step ? 'now' : undefined)), line]
    }
    n.step('One version of each item', `${xs.map((x) => `${name(x)} is ${d.start[x]}`).join(', ')}. ${d.rule ? d.rule.text : 'A new value will not cover an old one, it will stand beside it.'}`, at(-1))
    all.forEach((m, i) => {
      const { step: { t, act, item: x } } = m
      const first = !all.slice(0, i).some((q) => q.step.t === t)
      if (act === 'r') n.step(`${t} reads ${name(x!)}: ${m.value}`, m.own ? 'It sees its own write, which nobody else can see yet.' : `${first ? 'It begins now, and its snapshot is taken.' : `Its snapshot is from step ${m.since[t]}.`} It gets the version that was committed at that time${m.versions.some((v) => v.item === x && v.from > m.since[t]) ? '. The newer one is not for it.' : '.'} No lock, no waiting.`, at(i, m))
      else if (act === 'w') n.step(`${t} writes ${name(x!)}: ${d.writes[m.step.id]}`, 'The new version belongs to this transaction alone until it commits.', at(i, m))
      else if (act === 'c') {
        const made = m.versions.filter((v) => v.by === t).map((v) => name(v.item))
        if (m.beaten) n.step(`${t} may not commit`, `${name(m.beaten)} has a version that was committed after ${t} began. The first to commit wins, so ${t} starts again.`, at(i, m), { result: `${t} is rolled back` })
        else n.step(`${t} commits`, made.length ? `Its version of ${and(made)} is the current one now. The old one stays for those who still need it.` : 'It has only read. Nobody was disturbed.', at(i, m))
      } else n.step(`${t} is rolled back`, 'Its versions are thrown away.', at(i, m))
    })
    const last = all.at(-1)!
    if (d.rule) {
      const now = Object.fromEntries(last.versions.filter((v) => v.to === undefined).map((v) => [v.item, v.value]))
      const sum = xs.reduce((a, x) => a + now[x], 0)
      const out = all.filter((m) => m.beaten).map((m) => m.step.t)
      const kept = s.filter((o) => !out.includes(o.t))
      const ring = cycle(kept)
      n.step(sum < d.rule.min ? 'The rule is broken' : 'The rule holds', sum < d.rule.min ? 'Both saw the old state, and each changed another item. No item was written twice, so nobody was stopped. One after the other this could not happen.' : out.length ? `Both wrote the same row, so ${and(out)} was stopped. It begins again and sees the new state.` : 'One of them saw what the other had done.', [track(ts, s, (o) => (out.includes(o.t) ? 'bad' : undefined)), graph('Order of the conflicts', ts, precedence(kept), ring ?? [])], { result: `${xs.map((x) => `${name(x)} ${now[x]}`).join(', ')}` })
    }
    return n.done()
  },
})

/* ------------------------------------------------------------- gaps */

interface Gaps { keys: number[]; from: number; to: number; insert: number; max: number; what: string; /** Opens with the gaps locked. */ all?: boolean }
/** A range is read twice, and between the two reads a row wants to come in. */
export const gaps = view<Gaps>({
  controls: (d) => [
    { kind: 'choice', key: 'lock', label: 'T1 locks', value: d.all ? 'gaps' : 'rows', options: [['rows', 'The rows it found'], ['gaps', 'Rows and gaps']] },
    { kind: 'number', key: 'insert', label: 'T2 inserts', min: 1, max: d.max - 1, value: d.insert },
  ],
  make: (d, input) => {
    const [wide, x] = [(input.lock ?? (d.all ? 'gaps' : 'rows')) === 'gaps', Number(input.insert ?? d.insert)]
    if (d.keys.includes(x)) throw new Error(`There is a row with ${x} already. Choose another number.`)
    const found = d.keys.filter((k) => k >= d.from && k <= d.to)
    const g = gapsOf(d.keys, d.from, d.to, d.max)
    const W = d.max / 16
    const n = db('Rows that appear')
    const box = (k: number, tone?: Tone) => ({ id: `k${k}`, from: Math.max(0, k - W / 2), to: Math.min(d.max, k + W / 2), label: String(k), tone })
    const at = (o: { seen?: number[]; locked?: boolean; add?: Tone; inside?: boolean }): AnyPanel[] => [{
      id: 'k', kind: 'line', max: d.max, ticks: [0, ...d.keys, d.max].map((k) => ({ at: k, label: k === d.max ? 'end' : k ? '' : '0' })),
      rows: [
        { id: 'want', name: `T1 asks for ${d.from} to ${d.to}`, bars: [{ id: 'w', from: d.from, to: d.to, label: '', tone: 'seen' }] },
        { id: 'keys', name: d.what, bars: d.keys.map((k) => box(k, o.seen?.includes(k) ? 'now' : undefined)) },
        { id: 'lock', name: 'Locked by T1', bars: !o.locked ? [] : wide ? g.map(([a, b]) => ({ id: `g${a}`, from: a, to: b, label: '', tone: 'done' as Tone })) : found.map((k) => ({ ...box(k, 'done'), id: `l${k}` })) },
        { id: 'new', name: 'T2 inserts', bars: o.add ? [{ ...box(x, o.add), id: 'new' }] : [] },
      ],
    }]
    n.step(`T1 reads all from ${d.from} to ${d.to}`, `It finds ${found.length} rows and counts them.`, at({ seen: found }), { result: `${found.length} rows` })
    n.step(wide ? 'It locks the rows and the gaps before them' : 'It locks the rows that it found', wide ? 'In an index the keys stand in order. T1 locks each key of the range, the next key after it, and the gap in front of each.' : 'S locks on these rows. Nobody can change or delete them now.', at({ seen: found, locked: true }))
    const stop = wide && g.some(([a, b]) => x > a && x < b)
    const inside = x >= d.from && x <= d.to
    n.step(stop ? `T2 inserts ${x} and has to wait` : `T2 inserts ${x} and commits`, stop ? `The place for ${x} lies in a locked gap.${inside ? '' : ' It is outside the range, but the lock is on the whole gap.'}` : wide ? 'Its place lies in no locked gap, so nothing stops it.' : 'There was no row to put a lock on. How should T1 have locked something that is not there?', at({ locked: true, add: stop ? 'bad' : 'now' }))
    const again = found.length + (inside && !stop ? 1 : 0)
    n.step('T1 reads the range once more', again > found.length ? `${x} is in the range now: a phantom.` : inside ? 'The new row is still waiting outside. T1 finds the same rows.' : 'The new row is not in the range. T1 finds the same rows.', at({ seen: again > found.length ? [...found] : found, locked: true, add: again > found.length ? 'bad' : stop ? 'gone' : 'seen' }), { result: `${again} rows${again > found.length ? ': a phantom' : ''}` })
    return n.done()
  },
})
