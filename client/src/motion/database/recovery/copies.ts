/* When the disk itself is gone, and the way without a log: backups and shadow paging (lesson backups). */
import { view } from '../../compiler/view.ts'
import type { Bar, TablePanel } from '../../network/picture.ts'
import { db, type AnyPanel, type Relation, type RelationsPanel, type Tone, type Value } from '../picture.ts'
import { restore, type Copy } from '../rules/backup.ts'
import { and } from './parts.ts'

const LONG = { full: 'the full copy', inc: 'the incremental copy', diff: 'the differential copy' } as const
interface Backups {
  /** Hours on the line. */
  max: number
  copies: Copy[]
  /** The log archive reaches up to this hour. */
  log?: number
  want: number
  /** Ticks of the line, in hours, with their names. */
  days: [number, string][]
  /** The reader may move the moment. */
  free?: boolean
  unit?: string
}
export const copies = view<Backups>({
  controls: (d) => (d.free ? [{ kind: 'number', key: 'want', label: `Go back to hour`, min: d.copies[0].at, max: d.max, step: 6, value: d.want }] : []),
  make: (d, input) => {
    const want = Number(input.want ?? d.want)
    const r = restore(d.copies, want, d.log)
    if (!r) throw new Error('There is no full copy before this hour.')
    const W = d.max / 26
    const n = db('Back to one moment')
    const at = (on: Copy[], replay: Tone | undefined, lost: boolean, now?: Copy): AnyPanel[] => {
      const bars = (of: Copy[]): Bar[] => of.map((c) => ({ id: `c${c.at}`, from: Math.max(0, Math.min(d.max - W, c.at - W / 2)), to: Math.max(W, Math.min(d.max, c.at + W / 2)), label: '', tone: c === now ? 'now' : on.includes(c) ? 'done' : 'seen' }))
      const more = d.copies.filter((c) => c.kind !== 'full')
      return [{
        id: 'x', kind: 'line', max: d.max, ticks: d.days.map(([at_, label]) => ({ at: at_, label })), pointer: { at: want, label: 'wanted' },
        rows: [
          { id: 'full', name: 'Full copies', bars: bars(d.copies.filter((c) => c.kind === 'full')) },
          ...(more.length ? [{ id: 'more', name: more[0].kind === 'inc' ? 'Incremental copies' : 'Differential copies', bars: bars(more) }] : []),
          ...(d.log !== undefined ? [{ id: 'log', name: 'Log archive', bars: [{ id: 'all', from: 0, to: d.log, label: '', tone: 'seen' as const }, ...(replay && r.to > r.from ? [{ id: 'replay', from: r.from, to: r.to, label: 'replay', tag: '', tone: replay }] : [])] }] : []),
          { id: 'lost', name: 'Lost work', bars: lost && r.lost ? [{ id: 'lost', from: r.to, to: want, label: 'lost', tag: '', tone: 'bad' as const }] : [] },
        ],
      }]
    }
    n.step('The disk is gone', `The files of the database cannot be read any more. The state of hour ${want} is wanted. What do we have?`, at([], undefined, false))
    r.chain.forEach((c, i) => n.step(`Load ${LONG[c.kind]} of hour ${c.at}`, c.kind === 'full' ? 'The youngest full copy that is not too young. A later one would hold work that must not be there.' : c.kind === 'diff' ? 'It has everything that changed since the full copy, so the ones between are not needed.' : 'It has only what changed since the copy before it, so none may be missing in the chain.', at(r.chain.slice(0, i), undefined, false, c), { result: `state of hour ${c.at}` }))
    if (d.log !== undefined) n.step(r.to > r.from ? `Replay the log from ${r.from} to ${r.to}` : 'No log to replay', r.to > r.from ? 'It is a redo on a copy: every committed change is made again, in order. Then it stops.' : 'The copy is the wanted state already.', at(r.chain, 'now', false), { result: `state of hour ${r.to}` })
    n.step(r.lost ? `${r.lost} hours are lost` : 'Nothing is lost', r.lost ? `No copy and no log knows what happened after hour ${r.to}.` : 'The database stands as it was at the wanted moment.', at(r.chain, 'done', true), { result: `${r.chain.length} ${r.chain.length > 1 ? 'copies' : 'copy'} loaded` })
    return n.done()
  },
})

interface Shadow { pages: number[]; change: { page: number; value: number }[] }
/** Shadow paging: new pages beside the old ones, and one pointer that is switched. */
export const shadow = view<Shadow>({
  controls: () => [{ kind: 'choice', key: 'crash', label: 'The power fails', options: [['no', 'Not at all'], ['before', 'Just before the switch'], ['after', 'Just after the switch']] }],
  make: (d, input) => {
    const n = db('Shadow paging')
    const k = d.pages.length
    const blocks: Value[] = [...d.pages]
    const old = d.pages.map((_, i) => i)
    const cur = [...old]
    const dir = (id: string, name: string, to: number[], now?: number, tone?: Tone): Relation => ({ id, name, cols: ['page', 'block'], tone, rows: to.map((b, i) => ({ id: String(i + 1), cells: [i + 1, `b${b + 1}`], tone: i === now ? 'now' : tone })) })
    const at = (o: { root: 'old' | 'new'; copy?: boolean; now?: number; lost?: boolean; free?: number[] }): AnyPanel[] => {
      const tables: Relation[] = [
        dir('old', 'Old page table', old, undefined, o.root === 'new' ? 'gone' : undefined),
        { id: 'root', name: 'Root', cols: ['in use'], rows: [{ id: 'r', cells: [o.root], tone: o.now === -1 ? 'now' : undefined }] },
        // Its place is there from the start, so that nothing moves when it is filled.
        o.copy && !o.lost ? dir('new', 'New page table', cur, o.now) : { ...dir('new', 'New page table', []), tone: 'gone' },
        { id: 'disk', name: 'Blocks', cols: ['block', 'value'], rows: blocks.map((v, i) => ({ id: `b${i + 1}`, cells: [`b${i + 1}`, v], tone: o.free?.includes(i) ? 'gone' : i === cur[o.now ?? -2] ? 'now' : undefined })) },
      ]
      const p: RelationsPanel = { id: 'x', kind: 'relations', tables, arrows: [{ id: 'root', from: 'root.r', to: `${o.root}.1`, tone: o.now === -1 ? 'now' : undefined }] }
      return [p]
    }
    n.step('The root names the page table in use', `The table says in which block each page stands. ${k} pages, ${k} blocks.`, at({ root: 'old' }))
    n.step('A transaction starts: copy the table', 'The old table is the shadow. It is not touched any more, so the old state stays whole.', at({ root: 'old', copy: true }))
    for (const c of d.change) {
      blocks.push(c.value)
      cur[c.page - 1] = blocks.length - 1
      n.step(`Page ${c.page} gets the value ${c.value}`, `The old block b${old[c.page - 1] + 1} is not overwritten. The new value goes to the free block b${blocks.length}, and only the new table knows it.`, at({ root: 'old', copy: true, now: c.page - 1 }))
    }
    const fresh = d.change.map((c) => cur[c.page - 1])
    const stale = d.change.map((c) => old[c.page - 1])
    if (input.crash === 'before') {
      n.step('The power fails before the switch', 'The root still names the old table. The new blocks belong to nobody.', at({ root: 'old', lost: true, free: fresh }), { result: 'the old state, whole' })
      n.step('Nothing to undo', 'The restart reads the root and works on. Somebody has to collect the blocks that nobody uses.', at({ root: 'old', lost: true, free: fresh }))
      return n.done()
    }
    n.step('Commit: the root is switched', 'First all new blocks and the new table go to the disk. Then one single block, the root, is written. That is the commit.', at({ root: 'new', copy: true, now: -1 }))
    n.step(input.crash === 'after' ? 'The power fails after the switch' : 'The old blocks are free', input.crash === 'after' ? 'The root names the new table, and all of it is on the disk. Nothing to redo.' : `${and(stale.map((b) => `b${b + 1}`))} can be used again. The pages do not stand beside each other any more: that is the price.`, at({ root: 'new', copy: true, free: stale }), { result: 'the new state, whole' })
    return n.done()
  },
})

interface Places {
  /** Memory and disk, or a server and its copy: tables with the same columns, side by side. */
  places: { id: string; title: string }[]
  cols: string[]
  /** What each place holds from this step on; [] is an empty table. `lit` marks rows by their first cell. */
  steps: { title: string; why: string; rows?: Record<string, string[][]>; lit?: Record<string, Record<string, Tone>>; result?: string }[]
}
/** The same rows in two places, step by step. */
export const places = view<Places>({
  problems: (d) => d.steps.flatMap((s) => Object.keys({ ...s.rows, ...s.lit }).filter((k) => !d.places.some((p) => p.id === k)).map((k) => `“${s.title}”: there is no place ${k}`)),
  make: (d) => {
    const n = db('Two places')
    const now: Record<string, string[][]> = {}
    for (const s of d.steps) {
      Object.assign(now, s.rows)
      n.step(s.title, s.why, d.places.map((p, i): TablePanel => ({
        id: p.id, kind: 'table', title: p.title, beside: i > 0, cols: d.cols,
        rows: now[p.id]?.length ? now[p.id].map((r) => ({ id: r[0], cells: r, tone: s.lit?.[p.id]?.[r[0]] })) : [{ id: 'none', cells: ['no rows', ...d.cols.slice(1).map(() => '')], tone: 'bad' }],
      })), s.result ? { result: s.result } : undefined)
    }
    return n.done()
  },
})
