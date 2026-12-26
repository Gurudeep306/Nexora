/* Multivalued dependencies, 4NF and 5NF, from a form to a schema, and what a copy costs. */
import { view, type Control, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone, type Value } from '../picture.ts'
import type { PlotPanel } from '../../network/picture.ts'
import { attrs, fd, keys, show, showFd } from '../rules/fd.ts'
import { swaps } from '../rules/rows.ts'
import { synthesis } from '../rules/nf.ts'
import { cases, chosen, fdsPanel, isAre, list, many, relation, setOf, tablePanel, type Given } from './words.ts'

export const views: Views = {
  /** Two rows that agree in X swap their halves; both swapped rows must be there. */
  swap: view<{ cases: { name: string; table: Given; x: string; y: string }[] }>({
    controls: (d) => cases('case', 'The table', d.cases),
    make: (d, input) => {
      const c = chosen(d.cases, input.case)
      const [x, y] = [attrs(c.x), attrs(c.y)]
      const t = c.table
      const z = t.cols.filter((a) => !x.includes(a) && !y.includes(a))
      const name = `${show(x)} →→ ${show(y)}`
      const n = db(`Does ${name} hold?`)
      const all = swaps(t, x, y)
      const pair = all.find((s) => s.at < 0) ?? all[0]
      const at = (cell: (i: number, k: string) => Tone | undefined, more = false): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', more ? { ...t, rows: [...t.rows, pair.row] } : t, { cell, row: (i) => (more && i === t.rows.length ? { tone: 'bad', from: [`t.r${pair.a}`, `t.r${pair.b}`] } : undefined) })] }]
      n.step(`${show(y)} and ${show(z)} say nothing about each other`, `That is the claim. For one ${show(x)}, each ${show(y)} must stand with each ${show(z)}.`, at((_, k) => (x.includes(k) ? 'seen' : undefined)))
      if (!pair) { n.step('No pair of rows can break it', `No two rows with the same ${show(x)} differ on both sides.`, at(() => undefined), { result: 'holds' }); return n.done() }
      const { a, b, row } = pair
      n.step(`Rows ${a + 1} and ${b + 1} agree in ${show(x)}`, `They differ in ${show(y)} and in ${show(z)}. Now let them swap their halves.`, at((i, k) => (i === a || i === b ? (x.includes(k) ? 'seen' : 'now') : undefined)))
      n.step(`Swapped: ${row.join(', ')}`, `${show(y)} from row ${a + 1}, ${show(z)} from row ${b + 1}. Is this row in the table?`, at((i, k) => (i === a && y.includes(k) ? 'now' : i === b && z.includes(k) ? 'now' : undefined)))
      if (pair.at < 0) { n.step('It is missing', `So ${show(y)} and ${show(z)} do depend on each other here. One missing swap breaks the claim.`, at(() => undefined, true), { result: `${name} is broken` }); return n.done() }
      n.step(`Yes, it is row ${pair.at + 1}`, 'The other half of the swap must be there as well, and so must the swap of every other pair.', at((i) => (i === pair.at ? 'done' : undefined)))
      n.step(`All ${all.length} swaps are there`, 'Every combination is written down. That is why the table is so long.', at((_, k) => (x.includes(k) ? 'seen' : 'done')), { result: `${name} holds` })
      return n.done()
    },
  }),
  /** Two independent lists: m · n rows in one table, m + n in two. */
  product: view<{ x: [string, Value]; left: [string, string[]]; right: [string, string[]]; m: number; n: number }>({
    controls: (d) => [{ kind: 'number', key: 'm', label: d.left[0], min: 1, max: 3, value: d.m }, { kind: 'number', key: 'n', label: d.right[0], min: 1, max: 3, value: d.n }] as Control[],
    make: (d, input) => {
      const ls = d.left[1].slice(0, Number(input.m)), rs = d.right[1].slice(0, Number(input.n))
      const rows = ls.flatMap((l) => rs.map((r) => [d.x[1], l, r] as Value[]))
      const n = db('Two lists in one table')
      const one = relation('t', { name: 'one table', cols: [d.x[0], d.left[0], d.right[0]], key: [d.x[0], d.left[0], d.right[0]], rows })
      const a = relation('left', { name: `${d.left[0]}s`, cols: [d.x[0], d.left[0]], key: [d.x[0], d.left[0]], rows: ls.map((l) => [d.x[1], l]) }, { row: (i) => ({ from: rs.map((_, k) => `t.r${i * rs.length + k}`) }) })
      const b = relation('right', { name: `${d.right[0]}s`, cols: [d.x[0], d.right[0]], key: [d.x[0], d.right[0]], rows: rs.map((r) => [d.x[1], r]) }, { row: (i) => ({ from: ls.map((_, k) => `t.r${k * rs.length + i}`) }) })
      n.step(`${many(ls.length, d.left[0])}, ${many(rs.length, d.right[0])}`, 'They have nothing to do with each other. Yet one table must write every pair, or it would say something false.', [{ id: 'x', kind: 'relations', tables: [one] }], { result: `${ls.length} · ${rs.length} = ${many(rows.length, 'row')}` })
      n.step('Two tables, one list each', 'Each list stands alone. Nothing has to be combined.', [{ id: 'x', kind: 'relations', tables: [one, a, b] }], { result: `${ls.length} + ${rs.length} = ${many(ls.length + rs.length, 'row')}` })
      n.step('One more in a list', `In one table it costs ${many(rs.length, 'row')} for a new ${d.left[0]}. In two tables it costs one.`, [{ id: 'x', kind: 'relations', tables: [one, { ...a, tone: 'done' }, { ...b, tone: 'done' }] }], { result: 'in 4NF' })
      return n.done()
    },
  }),
  /** Sentences of a description become arrows, the arrows become tables. */
  describe: view<{ attrs: string[]; sentences: { text: string; why: string; fd?: string }[]; names?: Record<string, string> }>({
    make: (d) => {
      const n = db('From sentences to tables')
      const fs = d.sentences.flatMap((s) => (s.fd ? [fd(s.fd)] : []))
      const at = (k: number, tone: (a: string) => Tone | undefined = () => undefined, end = false): AnyPanel[] => [fdsPanel(d.attrs, fs.slice(0, k), tone, (i) => (!end && i === k - 1 ? 'now' : undefined))]
      n.step('Write down the fields', 'First only names, one for each kind of value on the paper.', at(0))
      let k = 0
      d.sentences.forEach((s) => {
        if (s.fd) k++
        const f = s.fd ? fd(s.fd) : undefined
        n.step(`“${s.text}”`, s.why, at(k, (a) => (f?.left.includes(a) ? 'seen' : f?.right.includes(a) ? 'now' : undefined), !f), f ? { result: showFd(f) } : { result: 'no arrow' })
      })
      const ks = keys(d.attrs, fs)
      n.step(`${ks.length > 1 ? 'Keys' : 'Key'}: ${list(ks.map(setOf))}`, `${ks.length > 1 ? 'Each of them reaches' : 'It reaches'} every field. All the arrows whose left side is smaller will become tables of their own.`, at(k, (a) => (ks[0].includes(a) ? 'now' : 'done'), true))
      const { tables, groups } = synthesis(d.attrs, fs)
      n.step(`${tables.length} tables`, 'One table for each left side, and one for the key if no table holds it.', [tablePanel('t', ['table', 'key'], tables.map((t, i) => { const g = groups.find((x) => x.left.every((a) => t.includes(a)) && t.length === new Set([...x.left, ...x.right]).size); const key = show(g?.left ?? t); return { id: `t${i}`, cells: [show(t), key], tone: 'done' as const } }))], { result: many(tables.length, 'table') })
      return n.done()
    },
  }),
  /** Reads are cheaper with a copy, writes dearer: where do the lines cross? */
  mix: view<{ reads: [clean: number, copied: number]; writes: [clean: number, copied: number]; share: number }>({
    controls: (d) => [{ kind: 'number', key: 'share', label: 'Reads in 100', min: 0, max: 100, step: 5, value: d.share }],
    make: (d, input) => {
      const s = Number(input.share)
      const cost = (k: 0 | 1, x: number) => (x * d.reads[k] + (100 - x) * d.writes[k]) / 100
      const cross = (100 * (d.writes[1] - d.writes[0])) / (d.writes[1] - d.writes[0] + d.reads[0] - d.reads[1])
      const top = Math.max(...[0, 1].flatMap((k) => [cost(k as 0 | 1, 0), cost(k as 0 | 1, 100)]))
      const n = db('Is the copy worth it?')
      const round = (x: number) => String(Math.round(x * 100) / 100)
      const at = (lines: number, o: { point?: boolean; mark?: boolean } = {}): AnyPanel[] => [{
        id: 'c', kind: 'plot', x: { label: 'reads in 100 queries', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }, y: { label: 'blocks per query', min: 0, max: Math.ceil(top / 5) * 5, ticks: [0, Math.ceil(top / 5) * 5] },
        lines: [{ id: 'a', name: 'no copy', points: [[0, cost(0, 0)], [100, cost(0, 100)]] as [number, number][], tone: lines === 1 ? ('now' as const) : ('done' as const) }, { id: 'b', name: 'with a copy', points: [[0, cost(1, 0)], [100, cost(1, 100)]] as [number, number][], dash: true, tone: lines === 2 ? ('now' as const) : undefined }].slice(0, lines),
        points: o.point ? [{ id: 'pa', x: s, y: cost(0, s), drag: 'share', tone: 'now' as const }, { id: 'pb', x: s, y: cost(1, s), tone: 'now' as const }] : undefined,
        marks: o.mark ? [{ id: 'm', axis: 'x', at: cross, label: `${Math.round(cross)}` }] : undefined,
      } satisfies PlotPanel]
      n.step('Without a copy', `A read joins two tables: ${d.reads[0]} blocks. A write changes one row: ${d.writes[0]} blocks.`, at(1))
      n.step('With a copy', `A read finds all in one place: ${many(d.reads[1], 'block')}. A write has to change every copy: ${d.writes[1]} blocks.`, at(2))
      n.step(`They cross at ${Math.round(cross)} reads in 100`, 'To the left writes decide, and the clean design is cheaper. To the right reads decide.', at(2, { mark: true }), { result: `equal at ${Math.round(cross)}%` })
      const win = Math.abs(cost(0, s) - cost(1, s)) < 0.005 ? 'Both cost the same here.' : cost(0, s) < cost(1, s) ? 'Here the copy is not worth it.' : 'Here the copy pays, if you can keep it right.'
      n.step(`Your mix: ${s} reads, ${100 - s} writes`, win, at(2, { mark: true, point: true }), { result: `${round(cost(0, s))} against ${many(Number(round(cost(1, s))), 'block')}` })
      return n.done()
    },
  }),
  /** Which of these must be a table of its own? */
  own: view<{ ask: string; lines?: string[]; gaps: { label: string; options: string[]; is: string }[]; clue: string; yes: string; no: string }>({
    task: (d) => ({
      ask: d.ask, lines: d.lines, clue: d.clue, gaps: d.gaps.map((g, i) => ({ key: `g${i}`, label: g.label, options: g.options })), answer: Object.fromEntries(d.gaps.map((g, i) => [`g${i}`, g.is])),
      check: (v) => { const wrong = d.gaps.filter((g, i) => v[`g${i}`] !== g.is); return wrong.length ? { ok: false, say: `${list(wrong.map((g) => g.label))} ${isAre(wrong)} not right yet. ${d.no}` } : { ok: true, say: d.yes } },
    }),
  }),
}
