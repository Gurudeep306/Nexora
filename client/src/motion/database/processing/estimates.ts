/* Estimates of chapter 11: the share of rows that a condition keeps, seen as an area, and the pairs that a join keeps. */
import { view, type Input, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type GridPanel, type Tone } from '../picture.ts'
import { both, either, joinRows, kept, passes, share, values, type Range } from '../rules/cost.ts'

const say = (x: number) => (Math.round(x * 100) / 100).toLocaleString('en-US')
const tex = (x: number) => String(Math.round(x * 100) / 100)
type Cond = Range & { name: string }

/** The stretches of neighbouring values that pass, as [from, to) on the axis. */
function stretches(c: Range): [number, number][] {
  const out: [number, number][] = []
  for (let x = c.min; x <= c.max; x++) {
    if (!passes(c.op, x, c.v)) continue
    const at = x - c.min
    if (out.at(-1)?.[1] === at) out[out.length - 1][1]++
    else out.push([at, at + 1])
  }
  return out
}
const axis = (c: Cond) => {
  const edges = stretches(c).flat()
  const shown = [c.min, ...edges.flatMap((e) => [c.min + e - 1, c.min + e]), c.max].filter((x) => x >= c.min && x <= c.max)
  return { name: c.name, n: values(c), ticks: [...new Set(shown)].toSorted((a, b) => a - b).map((x) => ({ at: x - c.min + 0.5, label: String(x) })) }
}
const cond = (c: Cond) => `${c.name} ${c.op} ${c.v}`
const frac = (c: Range) => String.raw`\tfrac{${kept(c)}}{${values(c)}}`

interface Two { n: number; a: Cond; b: Cond; how: 'and' | 'or'; /** Two small tasks for the reader. */ goals?: { ask: string; why: string; solution: Input; least: number; most: number }[] }
const inside = (d: Two, i: Input) => {
  const [p, q] = [share({ ...d.a, v: Number(i.a ?? d.a.v) }), share(d.b)]
  return d.n * ((i.how ?? d.how) === 'or' ? either(p, q) : both(p, q))
}
export const views: Views = {
  /** All pairs of values as a field. Each condition paints its share; the part painted twice counts once. */
  share: view<Two>({
    controls: (d) => [
      { kind: 'choice', key: 'how', label: 'The two conditions', options: [['or', 'OR'], ['and', 'AND']], value: d.how },
      { kind: 'number', key: 'a', label: `${d.a.name} ${d.a.op}`, min: d.a.min, max: d.a.max - 1, value: d.a.v },
    ],
    goals: (d) => (d.goals ?? []).map((g) => ({ ask: g.ask, why: g.why, solution: g.solution, met: (i) => { const x = Math.round(inside(d, i)); return x >= g.least && x <= g.most } })),
    make: (d, input) => {
      const a: Cond = { ...d.a, v: Number(input.a ?? d.a.v) }
      const b = d.b
      const or = (input.how ?? d.how) === 'or'
      const [p, q] = [share(a), share(b)]
      const n = db(`How many rows pass ${cond(a)} ${or ? 'or' : 'and'} ${cond(b)}?`)
      const [as, bs] = [stretches(a), stretches(b)]
      const A = (tone: Tone): GridPanel['areas'] => as.map((c, i) => ({ id: `a${i}`, c, r: [0, values(b)], tone }))
      const B = (tone: Tone): GridPanel['areas'] => bs.map((r, i) => ({ id: `b${i}`, c: [0, values(a)], r, tone }))
      const AB = (tone: Tone): GridPanel['areas'] => as.flatMap((c, i) => bs.map((r, j) => ({ id: `ab${i}${j}`, c, r, tone })))
      const at = (areas: GridPanel['areas'], line: string): AnyPanel[] => [
        { id: 'g', kind: 'grid', cols: axis(a), rows: axis(b), areas },
        { id: 'f', kind: 'formula', beside: true, lines: [{ id: 's', tex: line }] },
      ]
      n.step('Every pair of values is one cell', `${a.name} has ${values(a)} values and ${b.name} has ${values(b)}. We know nothing more, so we assume that the ${say(d.n)} rows are spread evenly over all cells.`, at([], String.raw`${values(a)} \times ${values(b)} = ${values(a) * values(b)}\text{ cells}`), { result: `${say(d.n)} rows` })
      n.step(`${cond(a)}`, `${kept(a)} of ${values(a)} columns pass. That is the share of the rows that this condition keeps alone.`, at(A('now'), String.raw`p_{${a.name}} = \now{${frac(a)}}`), { result: `${say(d.n * p)} rows` })
      n.step(`${cond(b)}`, `${kept(b)} of ${values(b)} rows of the field ${kept(b) === 1 ? 'passes' : 'pass'}. The columns do not matter for it: we take the two attributes as independent.`, at([...A('seen'), ...B('now')], String.raw`p_{${b.name}} = \now{${frac(b)}}`), { result: `${say(d.n * q)} rows` })
      n.step('Where both hold', or ? 'These cells were painted twice. Added up, their rows would count two times, so they are taken away once.' : 'Only these cells pass both conditions. The two shares are multiplied.', at([...A('seen'), ...B('seen'), ...AB(or ? 'bad' : 'now')], String.raw`p_{${a.name}} \cdot p_{${b.name}} = ${frac(a)} \cdot ${frac(b)}`), { result: `${say(d.n * p * q)} rows` })
      const total = or ? either(p, q) : both(p, q)
      n.step('Count what is painted', or ? 'Both shares added, the part that was painted twice taken away once, times the number of rows.' : 'The share of the cells that pass, times the number of rows.', at(or ? [...A('now'), ...B('now')] : AB('now'), or ? String.raw`${d.n}\left(${frac(a)} + ${frac(b)} - ${frac(a)} \cdot ${frac(b)}\right)` : String.raw`${d.n} \cdot ${frac(a)} \cdot ${frac(b)}`), { result: `${say(d.n * total)} rows` })
      return n.done()
    },
  }),
  /** One condition on an interval of numbers: a length out of a length. */
  strip: view<{ n: number; column: string; min: number; max: number; v: number; step: number }>({
    controls: (d) => [{ kind: 'number', key: 'v', label: `${d.column} at most`, min: d.min, max: d.max, step: d.step, value: d.v }],
    make: (d, input) => {
      const v = Number(input.v ?? d.v)
      const w = d.max - d.min
      const n = db(`How many rows have ${d.column} up to ${v}?`)
      const at = (part: boolean, line: string): AnyPanel[] => [
        { id: 'l', kind: 'line', max: w, ticks: [...new Set([0, v - d.min, w])].map((x) => ({ at: x, label: String(d.min + x) })), rows: [{ id: 'all', name: 'All rows', bars: [{ id: 'b', from: 0, to: w, label: `${say(d.n)} rows`, tone: 'seen' }] }, { id: 'keep', name: 'Kept', bars: part && v > d.min ? [{ id: 'k', from: 0, to: v - d.min, label: `${say((d.n * (v - d.min)) / w)} rows`, tag: '', tone: 'now' }] : [] }] },
        { id: 'f', kind: 'formula', lines: [{ id: 's', tex: line }] },
      ]
      n.step('The rows lie evenly on a line', `The values go from ${d.min} to ${d.max}, a length of ${w}. Evenly spread means: equal lengths hold equally many rows.`, at(false, String.raw`${d.max} - ${d.min} = ${w}`))
      n.step(`Up to ${v}`, `The condition keeps a length of ${v - d.min}. Its share of the whole length is its share of the rows.`, at(true, String.raw`${d.n} \cdot \frac{\now{${v} - ${d.min}}}{${d.max} - ${d.min}} = ${tex((d.n * (v - d.min)) / w)}`), { result: `${say((d.n * (v - d.min)) / w)} rows` })
      return n.done()
    },
  }),
  /** The product of two tables, sorted by the join column: equal values meet in blocks on the diagonal. */
  match: view<{ r: string; s: string; on: string; nr: number; ns: number; vr: number; vs: number }>({
    controls: (d) => [
      { kind: 'number', key: 'vr', label: `Values in ${d.r}`, min: 2, max: 8, value: d.vr },
      { kind: 'number', key: 'vs', label: `Values in ${d.s}`, min: 2, max: 8, value: d.vs },
    ],
    make: (d, input) => {
      const [vr, vs] = [Number(input.vr ?? d.vr), Number(input.vs ?? d.vs)]
      const least = Math.min(vr, vs)
      const n = db(`How large is ${d.r} ⋈ ${d.s}?`)
      const at = (k: number, last: boolean, lines: { id: string; tex: string }[]): AnyPanel[] => [
        { id: 'g', kind: 'grid', cols: { name: `${d.nr} rows of ${d.r}`, n: vr }, rows: { name: `${d.ns} rows of ${d.s}`, n: vs }, areas: Array.from({ length: k }, (_, i) => ({ id: `d${i}`, c: [i, i + 1] as [number, number], r: [i, i + 1] as [number, number], tone: last || i === k - 1 ? 'now' as const : 'seen' as const })) },
        { id: 'f', kind: 'formula', beside: true, lines },
      ]
      const all = { id: 'all', tex: String.raw`${d.nr} \cdot ${d.ns} = ${d.nr * d.ns}\text{ pairs}` }
      const one = { id: 'one', tex: String.raw`\frac{${d.nr}}{${vr}} \cdot \frac{${d.ns}}{${vs}} = ${tex((d.nr / vr) * (d.ns / vs))}` }
      n.step('All pairs of rows', `A join looks at every pair in principle. Both tables are sorted by ${d.on} here, so equal values stand together: ${vr} groups in ${d.r}, ${vs} groups in ${d.s}.`, at(0, false, [all]), { result: `${say(d.nr * d.ns)} pairs` })
      n.step('The first value meets itself', `${say(d.nr / vr)} rows of ${d.r} carry it, and ${say(d.ns / vs)} rows of ${d.s}. Each pair of them becomes a row of the join.`, at(1, false, [all, one]), { result: `${say((d.nr / vr) * (d.ns / vs))} rows` })
      n.step(`${least} values meet`, vr === vs ? 'Every value finds its own group on the other side: one rectangle for each value.' : `${vr > vs ? d.r : d.s} has ${Math.abs(vr - vs)} more ${Math.abs(vr - vs) === 1 ? 'value' : 'values'}. We assume that the smaller set lies inside the larger one, so these find no partner.`, at(least, true, [all, { id: 'one', tex: String.raw`\now{${least}} \cdot \frac{${d.nr}}{${vr}} \cdot \frac{${d.ns}}{${vs}}` }]), { result: `${say(joinRows(d.nr, d.ns, vr, vs))} rows` })
      n.step('The smaller number cancels', `${least} stands above and below the line. What stays below is the larger number of values.`, at(least, true, [all, { id: 'one', tex: String.raw`\frac{${d.nr} \cdot ${d.ns}}{\now{\max(${vr}, ${vs})}} = ${tex(joinRows(d.nr, d.ns, vr, vs))}` }]), { result: `${say(joinRows(d.nr, d.ns, vr, vs))} rows` })
      return n.done()
    },
  }),
  /** Bars of a column: what “evenly spread” says, what is true, and what a histogram remembers. */
  bars: view<{ column: string; labels: string[]; counts: number[]; ask: number; buckets?: number[] }>({
    make: (d) => {
      const n = db(`How many rows have ${d.column} = ${d.labels[d.ask]}?`)
      const total = d.counts.reduce((a, b) => a + b, 0)
      const flat = total / d.counts.length
      const top = Math.max(...d.counts)
      const at = (hs: number[], lit: number, tone: Tone, old = false): AnyPanel[] => [{
        id: 'g', kind: 'grid', cols: { name: d.column, n: hs.length, ticks: d.labels.map((l, i) => ({ at: i + 0.5, label: l })) }, rows: { name: 'rows', n: top, ticks: [{ at: 0, label: String(top) }, { at: top - flat, label: say(flat) }, { at: top, label: '0' }] },
        areas: [...(old ? d.counts.map((_, i) => ({ id: `u${i}`, c: [i, i + 1] as [number, number], r: [top - flat, top] as [number, number], tone: 'gone' as const })) : []), ...hs.map((h, i) => ({ id: `v${i}`, c: [i + 0.12, i + 0.88] as [number, number], r: [top - h, top] as [number, number], tone: i === lit ? tone : 'seen' as const, label: say(h), tag: '' }))],
      }]
      n.step('The catalog knows two numbers', `${say(total)} rows and ${d.counts.length} different values. Evenly spread, each value has ${say(flat)} rows.`, at(d.counts.map(() => flat), d.ask, 'now'), { result: `estimate ${say(flat)}` })
      const off = Math.max(d.counts[d.ask] / flat, flat / d.counts[d.ask])
      n.step('The real rows', `${d.labels[d.ask]} has ${say(d.counts[d.ask])} rows. The estimate is wrong by a factor of ${say(off)}, and every plan built on it is wrong too.`, at(d.counts, d.ask, off > 1.5 ? 'bad' : 'now', true), { result: `${say(d.counts[d.ask])} rows` })
      n.step('So real systems count', 'They look at a sample from time to time and store how often the most frequent values occur: a histogram. The formulas stay, with better numbers in them.', at(d.counts, d.ask, 'now', true))
      return n.done()
    },
  }),
}
