/* Conflicts, swaps, precedence graphs, serial orders, and counting mixes. Everything is worked out by ../rules/schedule.ts. */
import { view, type Task, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type LatticePanel, type Tone } from '../picture.ts'
import { conflict, conflicts, countMixes, cycle, mixes, name, orders, parse, precedence, serial, swaps, transactions, write, type Edge, type Schedule } from '../rules/schedule.ts'
import { ways } from '../rules/ways.ts'
import { and, columns, did, graphOf, onCircle, order, plural, table } from './words.ts'

interface Cases { cases: { name: string; schedule: string }[] }
const pick = (d: Cases) => (d.cases.length > 1 ? [{ kind: 'choice' as const, key: 'case', label: 'Schedule', options: d.cases.map((c, i): [string, string] => [String(i), c.name]) }] : [])
const chosen = (d: Cases, input: Record<string, string>) => d.cases[Number(input.case ?? 0)]
const someOrders = (all: string[][]) => (all.length > 3 ? `${all.length} serial orders` : all.map(order).join(' or '))

/** The graph grows, one arrow for each pair of transactions that conflicts in this direction. */
export function grow(title: string, s: Schedule) {
  const n = db(title)
  const ts = transactions(s)
  const edges = precedence(s)
  const at = (k: number, tone?: (e: Edge) => Tone | undefined): AnyPanel[] => {
    const now = tone ? undefined : edges[k - 1]
    return [
      columns(s, { tones: new Map(now?.pairs.flatMap(([a, b], i) => [a, b].map((p) => [p, i ? 'seen' : 'now'] as [number, Tone])).reverse()), arrows: now?.pairs.map(([a, b], i) => [a, b, i ? undefined : 'now']) }, ts),
      graphOf(ts, edges.slice(0, k).map((e) => ({ ...e, tone: tone ? tone(e) : e === now ? 'now' : undefined })), 'Who must come first'),
    ]
  }
  n.step('Look for conflicts', `Two steps of different transactions on the same item conflict when at least one of them writes. ${ts.length > 1 ? 'Each conflict gives an arrow from the earlier one to the later one.' : ''}`, at(0))
  edges.forEach((e, k) => {
    const [i, j] = e.pairs[0]
    n.step(`${name(s[i])} stands before ${name(s[j])}`, `${did(s[i])} ${s[i].item} before ${did(s[j]).replace(/ \S+$/, '')} it, so ${e.a} must come before ${e.b}.${e.pairs.length > 1 ? ` ${plural(e.pairs.length - 1, 'more conflict')} ${e.pairs.length > 2 ? 'say' : 'says'} the same.` : ''}`.replace(`${s[i].item} ${s[i].item}`, s[i].item!), at(k + 1), { result: `${e.a} → ${e.b}` })
  })
  const c = cycle(s)
  if (c) n.step('The arrows run in a circle', `${[...c, c[0]].slice(0, -1).map((t, i) => `${t} before ${c[(i + 1) % c.length]}`).join(', ')}. No serial order can keep all of these, so the schedule is not conflict serializable.`, at(edges.length, (e) => (onCircle(c, e) ? 'bad' : undefined)), { result: 'not conflict serializable' })
  else {
    const all = orders(s)
    n.step(edges.length ? 'No circle' : 'No arrow at all', `${edges.length ? 'All arrows can point forward in one line' : 'Nobody is in the way of anybody'}: ${all.length > 3 ? `there are ${all.length} serial orders for it` : and(all.map(order).map((o) => `(${o})`))}. The schedule is conflict serializable.`, at(edges.length, () => 'done'), { result: someOrders(all) })
  }
  return n.done()
}

/** From one schedule towards another, one swap at a time. */
export function walk(title: string, s: Schedule, to: Schedule, goal: string) {
  const n = db(title)
  const ts = transactions(s)
  n.step('Neighbours may change places', `Only neighbours of different transactions, and only when they do not conflict. Then every read still sees the same value. The goal: ${goal}.`, [columns(s, {}, ts)])
  const all = swaps(s, to)
  for (const { pair: [a, b], after, ok } of all) {
    const [i, j] = [after.indexOf(a), after.indexOf(b)]
    const why = a.item !== b.item ? `${a.item} and ${b.item} are different items, so neither notices the change.` : 'Both only read, and reading changes nothing.'
    if (ok) n.step(`${name(a)} and ${name(b)} change places`, why, [columns(after, { tones: new Map([[i, 'now'], [j, 'now']]) }, ts)])
    else n.step(`${name(a)} and ${name(b)} may not`, `Both touch ${a.item}, and ${a.act === 'w' && b.act === 'w' ? 'both write' : 'one of them writes'}. Changing them would change ${a.act === 'w' && b.act === 'w' ? 'which value stays' : 'the value that is read'}. No other swap leads around it.`, [columns(after, { tones: new Map([[i, 'bad'], [j, 'bad']]) }, ts)], { result: 'not conflict equivalent' })
  }
  if (all.every((x) => x.ok)) n.step(`${goal[0].toUpperCase()}${goal.slice(1)} is reached`, all.length ? `${plural(all.length, 'swap')}, and no conflict was turned round. The two schedules are conflict equivalent.` : 'Nothing had to be changed: the two are the same.', [columns(to, { tones: new Map(to.map((_, i) => [i, 'done'])) }, ts)], { result: 'conflict equivalent' })
  return n.done()
}
/** "T2, T1" is a serial order; anything else is a schedule. */
const target = (s: Schedule, to: string) => (/^\s*T/.test(to) ? serial(s, to.split(',').map((t) => t.trim())) : parse(to))

export const conflictViews: Views = {
  /** The two ways to write a schedule down: in columns, and in one line. */
  notation: view<{ schedule: string }>({
    make: (d) => {
      const s = parse(d.schedule)
      const n = db('One schedule, written twice')
      const at = (k: number): AnyPanel[] => [columns(s, { tones: new Map([[k, 'now']]), until: k }), { id: 'l', kind: 'bits', wrap: 4, title: 'In one line', rows: [{ id: 'w', cells: s.map((o, i) => ({ id: o.id, v: i <= k ? name(o) : '·', tone: i === k ? 'now' : undefined })) }] }]
      const said = (o: Schedule[number]) => (o.act === 'c' ? `c${o.t.slice(1)} means that ${o.t} commits. After it, nothing of ${o.t} can come.` : `${o.act} is for ${o.act === 'r' ? 'read' : 'write'}, ${o.t.slice(1)} for ${o.t}, and in brackets stands the item ${o.item}.`)
      s.forEach((o, k) => n.step(`${did(o)}: ${name(o)}`, said(o), at(k)))
      n.step('Both say the same', 'In the columns time runs down, in the line it runs from the first step to the last. The computing in between is left out: only reads, writes and ends matter here.', at(s.length))
      return n.done()
    },
  }),
  /** Two steps try both orders: what is read, and what stays? */
  pair: view<{ first?: string; second?: string }>({
    controls: (d) => [
      { kind: 'choice', key: 'a', label: 'T1', options: [['r', 'reads X'], ['w', 'writes X']], value: d.first ?? 'w' },
      { kind: 'choice', key: 'b', label: 'T2', options: [['r', 'reads X'], ['w', 'writes X'], ['o', 'writes Y']], value: d.second ?? 'r' },
    ],
    make: (_, input) => {
      const s = parse(`${input.a}1(X) ${input.b === 'o' ? 'w2(Y)' : `${input.b}2(X)`}`)
      const writes: Record<string, number> = { T1: 5, T2: 7 }
      const effect = (o: Schedule) => {
        const store: Record<string, number> = { X: 1, Y: 1 }
        const out: Record<string, string> = {}
        for (const m of o) {
          if (m.act === 'w') store[m.item!] = writes[m.t]
          else out[`${m.t} reads`] = String(store[m.item!])
        }
        return { ...out, 'X stays': String(store.X), ...(input.b === 'o' ? { 'Y stays': String(store.Y) } : {}) } as Record<string, string>
      }
      const back = s.toReversed()
      const [one, two] = [effect(s), effect(back)]
      const differ = Object.keys(one).filter((k) => one[k] !== two[k])
      const n = db('May they change places?')
      const rows = (second: boolean, end = false) => Object.keys(one).map((k) => ({ id: k, cells: [k, one[k], second ? two[k] : ''], tones: end ? [undefined, ...(['', ''] as const).map(() => (differ.includes(k) ? 'bad' as const : 'done' as const))] : undefined }))
      const show = (o: Schedule, second: boolean, tone?: Tone, end = false): AnyPanel[] => [columns(o, { tones: new Map(o.map((_x, i) => [i, tone ?? 'now'])) }, ['T1', 'T2']), table('v', ['', 'T1 first', 'T2 first'], rows(second, end))]
      const what = s.map((m) => (m.act === 'w' ? `${m.t} writes ${writes[m.t]} into ${m.item}` : `${m.t} reads ${m.item}`)).join(', and ')
      n.step('T1 goes first', `X ${input.b === 'o' ? 'and Y are' : 'is'} 1 at the start. ${what}.`, show(s, false))
      n.step('T2 goes first', 'The same two steps from the same start, the other way round.', show(back, true))
      const c = conflict(s[0], s[1])
      n.step(c ? 'They conflict' : 'They do not conflict', c ? `The order can be seen: ${differ.map((k) => `“${k}” gives ${one[k]} or ${two[k]}`).join(', ')}. So these two may never change places.` : `Every read and every value left behind is the same. ${s[0].item === s[1].item ? 'Two reads disturb nobody' : 'They touch different items'}, so the order does not matter.`, show(back, true, c ? 'bad' : 'done', true), { result: c ? 'conflict' : 'no conflict' })
      return n.done()
    },
  }),
  /** Swaps of neighbours, from one schedule to another. */
  walk: view<{ schedule: string; to: string[] }>({
    problems: (d) => {
      const s = parse(d.schedule)
      return d.to.flatMap((t) => { const g = target(s, t); return write(serial(g, transactions(s))) !== write(serial(s, transactions(s))) ? [`“${t}” holds other steps`] : swaps(s, g).length > 12 ? [`“${t}” is more than 12 swaps away`] : [] })
    },
    controls: (d) => (d.to.length > 1 ? [{ kind: 'choice', key: 'to', label: 'Goal', options: d.to.map((t): [string, string] => [t, t]) }] : []),
    make: (d, input) => {
      const s = parse(d.schedule)
      const to = input.to ?? d.to[0]
      return walk('Swapping neighbours', s, target(s, to), /^\s*T/.test(to) ? `the serial order ${to}` : 'the other schedule')
    },
  }),
  /** All conflicts of a schedule, one after another, with their count. */
  list: view<Cases>({
    problems: (d) => d.cases.flatMap((c) => (conflicts(parse(c.schedule)).length > 11 ? [`${c.name}: too many conflicts for one figure`] : [])),
    controls: pick,
    make: (d, input) => {
      const s = parse(chosen(d, input).schedule)
      const n = db('Every conflict')
      const ts = transactions(s)
      const all = conflicts(s)
      const by = [...new Set(s.map((o) => o.item).filter(Boolean))].map((x) => ({ x: x!, n: (k: number) => all.slice(0, k).filter(([i]) => s[i].item === x).length }))
      const rows = (k: number) => [...by.map(({ x, n: count }) => ({ id: x, cells: [x, String(count(k))], tone: all[k - 1] && s[all[k - 1][0]].item === x ? 'now' as const : undefined })), { id: 'all', cells: ['Together', String(k)] }]
      n.step('Go through one item after another', 'Take a step, and look at every later step on the same item, not only at the next one.', [columns(s, {}, ts), table('c', ['Item', 'Conflicts'], rows(0))])
      const sorted = by.flatMap(({ x }) => all.filter(([i]) => s[i].item === x))
      all.splice(0, all.length, ...sorted)
      all.forEach(([i, j], k) => n.step(`${name(s[i])} and ${name(s[j])}`, `${s[i].t} and ${s[j].t} both touch ${s[i].item}, and ${s[i].act === 'w' && s[j].act === 'w' ? 'both write' : `${s[i].act === 'w' ? s[i].t : s[j].t} writes`}.`, [columns(s, { tones: new Map([[i, 'now'], [j, 'now']]), arrows: [[i, j, 'now']] }, ts), table('c', ['Item', 'Conflicts'], rows(k + 1))]))
      n.step(all.length ? plural(all.length, 'conflict') : 'No conflict', all.length ? 'Reads of the same item, and steps of one transaction among themselves, were passed over.' : 'No item is touched by two transactions with a write among them. Any order is as good as any other.', [columns(s, {}, ts), table('c', ['Item', 'Conflicts'], rows(all.length).map((r) => ({ ...r, tone: r.id === 'all' ? 'done' : undefined })))], { result: plural(all.length, 'conflict') })
      return n.done()
    },
  }),
  /** The precedence graph grows out of the schedule. */
  graph: view<Cases>({ controls: pick, make: (d, input) => { const c = chosen(d, input); return grow(c.name, parse(c.schedule)) } }),
  /** Any schedule of the reader. */
  lab: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Schedule', tries: d.tries, max: 90 }],
    make: (_, input) => {
      const s = parse(input.s)
      if (s.length > 14) throw new Error('At most 14 steps fit here.')
      if (transactions(s).length > 3) throw new Error('At most 3 transactions fit here.')
      return grow('Your own schedule', s)
    },
  }),
  /** The graph is taken apart: who has no arrow coming in may leave. */
  order: view<Cases>({
    controls: pick,
    make: (d, input) => {
      const s = parse(chosen(d, input).schedule)
      const n = db('Read the order from the graph')
      const ts = transactions(s)
      const edges = precedence(s)
      const out: string[] = []
      const at = (now?: string): AnyPanel[] => [
        { ...graphOf(ts, edges.map((e) => ({ ...e, tone: out.includes(e.a) ? 'gone' : undefined })), 'Who must come first', Object.fromEntries(ts.map((t) => [t, t === now ? 'now' : out.includes(t) ? 'done' : undefined]))), beside: undefined },
        { id: 'o', kind: 'bits', beside: true, title: 'Serial order', rows: [{ id: 'row', cells: ts.map((_, i) => ({ id: `p${i}`, v: out[i] ?? '·', tone: out[i] && out[i] === now ? 'now' : undefined })) }] },
      ]
      n.step('The finished graph', 'Every arrow says “before”. We look for somebody with no arrow coming in: nobody has to be before them.', at())
      while (out.length < ts.length) {
        const free = ts.filter((t) => !out.includes(t) && !edges.some((e) => e.b === t && !out.includes(e.a)))
        if (!free.length) {
          n.step('Nobody can go', `Each of ${and(ts.filter((t) => !out.includes(t)))} waits for another one. There is a circle, and no serial order.`, at(), { result: 'no serial order' })
          return n.done()
        }
        const t = free[0]
        out.push(t)
        const freed = edges.some((e) => e.a === t)
        n.step(`${t} may go`, `${free.length > 1 ? `${and(free)} have no arrow coming in. Any of them may go now; we take ${t}.` : out.length === ts.length ? `Only ${t} is left.` : `Only ${t} has no arrow coming in.`}${freed ? ` Its own arrows are done with.` : ''}`, at(t), { result: order(out) })
      }
      const all = orders(s)
      n.step(all.length > 1 ? `${all.length} orders are right` : 'Only this order is right', all.length > 1 ? `Where two could go, either one could. ${all.length <= 4 ? `All of them: ${all.map((o) => `(${order(o)})`).join(', ')}.` : 'Each choice gives another order, and all are right.'}` : 'At every step only one could go, so nothing else is possible.', at(), { result: someOrders(all) })
      return n.done()
    },
  }),
  /** Every mix of two small programs, with its graph. */
  mixes: view<{ programs: [string, string] }>({
    problems: (d) => { const p = d.programs.map((t) => parse(t)); return countMixes(p.map((x) => x.length)) > 10 ? ['at most 10 mixes fit'] : [] },
    make: (d) => {
      const p = d.programs.map((t) => parse(t))
      const all = mixes(p)
      const n = db('Every way to mix them')
      const ts = transactions(p.flat())
      let good = 0
      const count = (k: number) => table('n', ['Mixes seen', String(k)], [{ id: 'yes', cells: ['Serializable', String(good)], tone: 'done' }, { id: 'no', cells: ['Not', String(k - good)] }])
      n.step('Two small programs', `Each program keeps its own order, but the other one may come in between. That gives ${all.length} mixes.`, [columns(serial(p.flat(), ts), {}, ts), graphOf(ts, [], 'Who must come first'), count(0)])
      all.forEach((s, k) => {
        const c = cycle(s)
        const edges = precedence(s)
        if (!c) good++
        n.step(`Mix ${k + 1}: ${c ? 'a circle' : order(orders(s)[0])}`, c ? 'One conflict points each way, so no serial order fits.' : `${edges.length ? `All conflicts point from ${edges[0].a} to ${edges[0].b}.` : 'There is no conflict at all, so any order fits.'}${s.findIndex((o) => o.t !== s[0].t) === p[Number(s[0].t.slice(1)) - 1]?.length ? ' It is a serial run.' : ''}`, [columns(s, { arrows: conflicts(s).map(([a, b]) => [a, b, c ? 'bad' : undefined]) }, ts), graphOf(ts, edges.map((e) => ({ ...e, tone: c ? 'bad' : 'done' })), 'Who must come first'), count(k + 1)], { result: `${good} of ${k + 1} serializable` })
      })
      n.step(`${good} of ${all.length}`, good === 2 ? 'Only the two serial runs are left. As soon as the two are mixed, the conflicts point both ways.' : `${good} mixes can be put into a serial order, and ${all.length - good} cannot.`, [columns(all.at(-1)!, {}, ts), graphOf(ts, [], 'Who must come first'), count(all.length)], { result: `${good} serializable` })
      return n.done()
    },
  }),
  /** Mixes as ways through a grid: all of them, or only the conflict serializable ones. */
  ways: view<{ programs: [string, string]; count: 'all' | 'serializable' }>({
    make: (d) => {
      const [a, b] = d.programs.map((t) => parse(t))
      const [across, down] = [a.map(name), b.map(name)]
      const [m, k] = [a.length, b.length]
      const [A, B] = [a[0].t, b[0].t]
      const g = (o: Partial<LatticePanel>): AnyPanel[] => [{ id: 'g', kind: 'lattice', across, down, ...o }]
      const all = ways(a, b)
      const straight = (first: 'a' | 'b'): [number, number][] => (first === 'a' ? [...a.map((_, i): [number, number] => [i, 0]), ...Array.from({ length: k + 1 }, (_, j): [number, number] => [m, j])] : [...b.map((_, j): [number, number] => [0, j]), ...Array.from({ length: m + 1 }, (_, i): [number, number] => [i, k])])
      const corners = (w: number[][], tone?: (i: number, j: number) => Tone | undefined, only: (i: number, j: number) => boolean = () => true) => w.flatMap((col, i) => col.flatMap((v, j) => (v && only(i, j) ? [{ i, j, text: String(v), tone: tone?.(i, j) }] : [])))
      if (d.count === 'all') {
        const n = db('Mixes are ways')
        const stairs: [number, number][] = [[0, 0]]
        while (stairs.at(-1)![0] < m || stairs.at(-1)![1] < k) { const [i, j] = stairs.at(-1)!; stairs.push((i <= j && i < m) || j === k ? [i + 1, j] : [i, j + 1]) }
        n.step(`${A} first, then ${B}`, `Go across for a step of ${A}, and down for a step of ${B}. This way is the serial run ${A}, ${B}.`, g({ path: straight('a') }))
        n.step('A mixed run is another way', 'Every way from the first corner to the last one is one mix, and every mix is one way. So count the ways.', g({ path: stairs }))
        const edge = (i: number, j: number) => !i || !j
        n.step('Along the edges: 1', 'As long as only one of the two has run, there is a single way to get there.', g({ corners: corners(all.all, undefined, edge) }))
        n.step('A corner adds its two neighbours', `The last step came either from ${A} or from ${B}. So the ways to this corner are 1 + 1 = 2.`, g({ corners: corners(all.all, (i, j) => (i === 1 && j === 1 ? 'now' : i + j === 1 ? 'seen' : undefined), (i, j) => edge(i, j) || (i === 1 && j === 1)) }))
        const total = all.all[m][k]
        n.step('Fill the grid', `Every corner is the sum of its two neighbours. In the last corner stand ${total} ways.`, g({ corners: corners(all.all, (i, j) => (i === m && j === k ? 'now' : undefined)) }), { result: `${total} mixes` })
        n.step('The same as a choice', `There are ${m + k} places, and ${A} chooses ${m} of them for its steps. The other places belong to ${B}.`, [...g({ corners: corners(all.all, (i, j) => (i === m && j === k ? 'done' : undefined)) }), { id: 'f', kind: 'formula', lines: [{ id: 'f1', tex: `\\frac{(${m}+${k})!}{${m}!\\;${k}!} = \\frac{${m + k}!}{${m}!\\,${k}!} = \\now{${total}}` }] }], { result: `${total} mixes` })
        return n.done()
      }
      const n = db('Conflicts are walls')
      const walls = (tone?: Tone) => all.walls.map((w) => ({ ...w, tone }))
      const [x, y, sum] = [all.first[m][k], all.second[m][k], all.all[m][k]]
      n.step('Mark the pairs that conflict', `A field belongs to one step of ${A} and one of ${B}. The marked ones conflict. A way that passes above a field runs the step of ${A} first, below it the step of ${B}.`, g({ walls: walls('now') }))
      if (all.split) n.step('Walls on both sides: a circle', `This way runs ${A} first in one conflict and ${B} first in another. The arrows point both ways, so it does not count.`, g({ walls: walls(), path: all.split, pathTone: 'bad' }), { result: 'not serializable' })
      n.step(`${A} first in every conflict`, `The way must pass above all marked fields. Count as before, but only the steps that stay above.`, g({ walls: walls(), corners: corners(all.first, (i, j) => (i === m && j === k ? 'now' : undefined)) }), { result: plural(x, 'way') })
      n.step(`${B} first in every conflict`, 'Now the way must pass below all marked fields.', g({ walls: walls(), corners: corners(all.second, (i, j) => (i === m && j === k ? 'now' : undefined)) }), { result: plural(y, 'way') })
      n.step('Add the two', `No way is in both groups, because one conflict cannot point both ways. Of ${sum} mixes, ${x + y} are conflict serializable.`, [...g({ walls: walls() }), { id: 'f', kind: 'formula', lines: [{ id: 'f1', tex: `${x} + ${y} = \\now{${x + y}}` }] }], { result: `${x + y} of ${sum}` })
      return n.done()
    },
  }),
  /** Questions about a schedule. The answer is worked out, and a wrong one is shown the way. */
  ask: view<{ schedule: string; what: 'conflicts' | 'order'; ask: string }>({
    task: (d): Task => {
      const s = parse(d.schedule)
      if (d.what === 'conflicts') {
        const right = String(conflicts(s).length)
        return { ask: d.ask, lines: [write(s)], clue: 'One item at a time. Look at every later step, not only at the next one.', gaps: [{ key: 'n', label: 'Conflicts', max: 2 }], answer: { n: right }, check: (g) => (g.n.trim() === right ? { ok: true, say: `Yes, ${right}.` } : { ok: false, say: 'Not yet. Here they are, one by one.', show: conflictViews.list.make!({ cases: [{ name: '', schedule: d.schedule }] }, {}) }) }
      }
      const all = orders(s).map(order)
      if (all.length > 1) throw new Error('This schedule has more than one serial order')
      const right = all[0] ?? 'none'
      const ts = transactions(s)
      const options = [...(ts.length === 2 ? [ts, ts.toReversed()] : [ts, [ts[0], ts[2], ts[1]], [ts[1], ts[0], ts[2]], [ts[1], ts[2], ts[0]], [ts[2], ts[0], ts[1]], ts.toReversed()]).map(order), 'none']
      return { ask: d.ask, lines: [write(s)], clue: 'Draw an arrow for each conflict, then look for the one with no arrow coming in.', gaps: [{ key: 'o', label: 'Serial order', options }], answer: { o: right }, check: (g) => (g.o === right ? { ok: true, say: right === 'none' ? 'Yes. The graph has a circle.' : `Yes: ${right}.` } : { ok: false, say: 'Not yet. Watch the arrows.', show: grow('The graph of this schedule', s) }) }
    },
  }),
}
