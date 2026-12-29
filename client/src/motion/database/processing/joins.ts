/* Joins of chapter 11: nested loops seen block by block, probes into an index, two sorted lists, buckets, and the race between them. */
import { view, type Goal, type Input, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type GridPanel, type KeysPanel, type Page, type Relation, type Value } from '../picture.ts'
import { sheet } from '../rules/plans.ts'
import { blockLoop, hashJoin, indexLoop, mergeJoin, sortCost, splits, tupleLoop, ways, type Size } from '../rules/cost.ts'

const say = (x: number) => x.toLocaleString('en-US')
interface Named extends Size { name: string }

const up = (a: number, b: number) => Math.ceil(a / b - 1e-9)

export const views: Views = {
  /** The inner table runs past, once for every row, block or load of the outer one. Every cell of the field is one block that is read. */
  nested: view<{ r: Named; s: Named; way: 'row' | 'block' | 'load'; m?: number; fixed?: boolean }>({
    problems: (d) => (d.r.n % d.r.b || d.s.n % d.s.b ? ['rows must fill the blocks evenly'] : []),
    controls: (d) => [
      { kind: 'choice', key: 'outer', label: 'Outer table', options: [['r', d.r.name], ['s', d.s.name]] },
      ...(d.fixed ? [] : [{ kind: 'choice' as const, key: 'way', label: 'Inner table is read for each', options: [['row', 'row'], ['block', 'block'], ...(d.m ? [['load', `${d.m - 2} blocks`]] : [])] as [string, string][], value: d.way }]),
    ],
    make: (d, input) => {
      const [out, inn] = input.outer === 's' ? [d.s, d.r] : [d.r, d.s]
      const way = input.way ?? d.way
      const m = way === 'load' ? d.m! : 3
      const per = out.n / out.b
      const units = way === 'row' ? out.n : up(out.b, m - 2)
      const n = db(`${out.name} outside, ${inn.name} inside`)
      let reads = 0
      const word = way === 'row' ? 'rows' : way === 'block' ? 'blocks' : 'loads'
      const at = (done: number, line: string, last = false): AnyPanel[] => [
        { id: 'g', kind: 'grid', cols: { name: `${inn.b} blocks of ${inn.name}`, n: inn.b }, rows: { name: `${units} ${word} of ${out.name}`, n: units }, areas: Array.from({ length: done }, (_, i): GridPanel['areas'][number] => ({ id: `u${i}`, c: [0, inn.b], r: [i, i + 1], tone: last || i === done - 1 ? 'now' : 'seen', label: `+${inn.b}`, tag: '' })) },
        { id: 'f', kind: 'formula', beside: true, lines: [{ id: 's', tex: line }] },
      ]
      n.step('Three things need a place', `One frame for ${inn.name}, one for the result, ${m - 2 === 1 ? 'one' : `${m - 2} frames`} for ${out.name}. Nothing is read yet.`, at(0, String.raw`\text{blocks read} = 0`), { result: '0 blocks read' })
      // Several rows or loads are told in one step when there are many.
      const group = up(units, 9)
      for (let i = 0; i < units; i += group) {
        const to = Math.min(units, i + group)
        let own = 0
        for (let k = i; k < to; k++) own += way === 'row' ? (k % per === 0 ? 1 : 0) : Math.min(m - 2, out.b - k * (m - 2))
        reads += own + (to - i) * inn.b
        const which = way === 'row' ? `Row ${i + 1}${to - i > 1 ? ` to ${to}` : ''}` : way === 'block' ? `Block ${i + 1}${to - i > 1 ? ` to ${to}` : ''}` : `Load ${i + 1}${to - i > 1 ? ` to ${to}` : ''}`
        const why = way === 'row'
          ? `${own ? `${own === 1 ? 'A new block' : `${own} new blocks`} of ${out.name} ${own === 1 ? 'is' : 'are'} read.` : 'This row is in memory already.'} ${inn.name} is read from its first block again, ${to - i > 1 ? 'once for each row' : 'for this one row'}.`
          : `${own === 1 ? `One block of ${out.name} comes` : `${own} blocks of ${out.name} come`} into memory. ${to - i > 1 ? 'For each of them ' : ''}${inn.name} runs past once, and all rows in memory are compared with it.`
        n.step(which, why, at(to, String.raw`\text{blocks read} = ${reads}`), { result: `${say(reads)} blocks read` })
      }
      const other = way === 'row' ? tupleLoop(inn, out) : blockLoop(inn, out, m)
      n.step('Add it up', `${out.name} is read once: ${out.b}. ${inn.name} is read ${units} times: ${units} · ${inn.b}. With the tables swapped it would be ${say(other)}.`, at(units, String.raw`${out.b} + ${units} \cdot ${inn.b} = \now{${reads}}`, true), { result: `${say(reads)} blocks read` })
      return n.done()
    },
  }),
  /** The formulas with the reader's own numbers, both ways round. */
  costs: view<{ r: Named; s: Named; m: number }>({
    goals: (d): Goal[] => {
      const at = (i: Input) => ({ r: { n: Number(i.nr ?? d.r.n), b: Number(i.br ?? d.r.b) }, s: { n: Number(i.ns ?? d.s.n), b: Number(i.bs ?? d.s.b) }, m: Number(i.m ?? d.m) })
      return [
        { ask: 'Row by row, let the table with more blocks be the better one outside.', why: 'Row by row, only the rows in a block decide. Many blocks with few rows in each belong outside.', solution: { br: '500' }, met: (i) => { const { r, s } = at(i); const [a, b] = [tupleLoop(r, s), tupleLoop(s, r)]; return a !== b && (a < b ? r.b > s.b : s.b > r.b) } },
        { ask: 'Give the last line so much room that each table is read only once.', why: 'The smaller table fits into the frames as a whole, so there is a single load.', solution: { br: '100', m: '102' }, met: (i) => { const { r, s, m } = at(i); return Math.min(blockLoop(r, s, m), blockLoop(s, r, m)) === r.b + s.b } },
      ]
    },
    controls: (d) => [
      { kind: 'number', key: 'nr', label: `Rows of ${d.r.name}`, min: 100, max: 50000, step: 100, value: d.r.n },
      { kind: 'number', key: 'br', label: `Blocks of ${d.r.name}`, min: 10, max: 1000, step: 10, value: d.r.b },
      { kind: 'number', key: 'ns', label: `Rows of ${d.s.name}`, min: 100, max: 50000, step: 100, value: d.s.n },
      { kind: 'number', key: 'bs', label: `Blocks of ${d.s.name}`, min: 10, max: 1000, step: 10, value: d.s.b },
      { kind: 'number', key: 'm', label: 'Frames', min: 3, max: 102, value: d.m },
    ],
    make: (d, i) => {
      const r = { name: d.r.name, n: Number(i.nr ?? d.r.n), b: Number(i.br ?? d.r.b) }
      const s = { name: d.s.name, n: Number(i.ns ?? d.s.n), b: Number(i.bs ?? d.s.b) }
      const m = Number(i.m ?? d.m)
      const n = db(`${r.name} ⋈ ${s.name}`)
      const lines: { id: string; cells: string[] }[] = []
      const add = (id: string, name: string, a: number, b: number, title: string, why: string, tex: [string, string]) => {
        lines.push({ id, cells: [name, say(a), say(b)] })
        n.step(title, why, [
          { id: 't', kind: 'table', cols: ['For each', `${r.name} outside`, `${s.name} outside`], rows: lines.map((l) => ({ ...l, tones: l.id === id ? [undefined, a <= b ? 'now' : undefined, b < a ? 'now' : undefined] : undefined })) },
          { id: 'f', kind: 'formula', lines: tex.map((t, k) => ({ id: `l${k}`, tex: t })) },
        ], { result: `at best ${say(Math.min(a, b))}` })
      }
      const [t1, t2] = [tupleLoop(r, s), tupleLoop(s, r)]
      add('row', 'row', t1, t2, 'For each row', 'The outer table is read once, the inner one as often as the outer one has rows. The table with fewer rows in a block belongs outside.', [String.raw`${r.b} + ${r.n} \cdot ${s.b} = ${t1}`, String.raw`${s.b} + ${s.n} \cdot ${r.b} = ${t2}`])
      const [b1, b2] = [blockLoop(r, s), blockLoop(s, r)]
      add('block', 'block', b1, b2, 'For each block', 'The product is the same both ways. Only the first term differs, so the table with fewer blocks goes outside.', [String.raw`${r.b} + ${r.b} \cdot ${s.b} = ${b1}`, String.raw`${s.b} + ${s.b} \cdot ${r.b} = ${b2}`])
      const [c1, c2] = [blockLoop(r, s, m), blockLoop(s, r, m)]
      add('load', `${m - 2} blocks`, c1, c2, `With ${m} frames`, `${m - 2} frames hold blocks of the outer table, so the inner one is read that many times less often. A load that is not full still costs a whole scan: round up.`, [String.raw`${r.b} + \left\lceil \tfrac{${r.b}}{${m - 2}} \right\rceil \cdot ${s.b} = ${c1}`, String.raw`${s.b} + \left\lceil \tfrac{${s.b}}{${m - 2}} \right\rceil \cdot ${r.b} = ${c2}`])
      return n.done()
    },
  }),
  /** One dive into a tree for every row of the outer table. */
  probe: view<{ outer: string; cols: string[]; inner: string; on: string; rows?: string[] }>({
    make: (d) => {
      const O = sheet(d.outer, { cols: d.cols, rows: d.rows })
      const I = sheet(d.inner)
      const at = I.cols.findIndex((c) => (typeof c === 'string' ? c : c.name) === d.on)
      const ks = [...new Set(I.rows.map((r) => r.cells[at]))].filter((v): v is number | string => v !== null).toSorted((a, b) => (a < b ? -1 : 1))
      const per = ks.length > 8 ? 4 : 2
      const leaves = Array.from({ length: up(ks.length, per) }, (_, i) => ks.slice(i * per, (i + 1) * per))
      const tree: KeysPanel['nodes'] = [
        { id: 'r', keys: leaves.slice(1).map((l, i) => ({ id: `up${i}`, v: l[0] })), children: leaves.map((_, i) => `l${i}`) },
        ...leaves.map((l, i) => ({ id: `l${i}`, keys: l.map((v) => ({ v })), next: i < leaves.length - 1 ? `l${i + 1}` : undefined })),
      ]
      const oc = d.cols.indexOf(d.on)
      const n = db(`${d.outer} ⋈ ${d.inner} with an index`)
      let [reads, found] = [1, 0]
      const show = (k?: number, leaf?: number, hit?: Value): AnyPanel[] => [
        { id: 'o', kind: 'relations', tables: [{ ...O, rows: O.rows.map((r, i) => ({ ...r, tone: i === k ? 'now' : k !== undefined && i < k ? 'seen' : undefined })) }] },
        { id: 'tree', kind: 'keys', beside: true, title: `Index on ${d.inner}(${d.on})`, slots: Math.max(per, leaves.length - 1), root: 'r', path: leaf === undefined ? undefined : [`r>l${leaf}`], nodes: tree.map((t) => ({ ...t, tone: t.id === `l${leaf}` ? 'seen' : undefined, keys: t.keys.map((key) => ({ ...key, tone: t.id === `l${leaf}` && key.v === hit ? 'now' : undefined })) })) },
      ]
      n.step(`One block of ${d.outer}`, `It is read once. ${d.inner} is never read as a whole: its index says where the partners of a row stand.`, show(), { result: '1 block read' })
      O.rows.forEach((r, i) => {
        const v = r.cells[oc]
        if (v === null) { n.step('No value, no partner', 'NULL is equal to nothing, so there is nothing to look for.', show(i), { result: `${reads} blocks read, ${found} rows` }); return }
        const leaf = Math.max(0, leaves.findLastIndex((l) => l[0] <= v))
        const hits = I.rows.filter((x) => x.cells[at] === v).length
        reads += 2 + (hits ? 1 : 0)
        found += hits
        n.step(`${d.on} = ${v}`, hits ? `Root, leaf, and then the block with the ${hits === 1 ? 'row' : `${hits} rows`}. They stand together, because ${d.inner} is stored in the order of ${d.on}.` : 'Root and leaf are read, and the value is not there. The way down was paid all the same.', show(i, leaf, v), { result: `${reads} blocks read, ${found} rows` })
      })
      return n.done()
    },
  }),
  /** How many outer rows may an index join have before a full scan is cheaper? */
  cross: view<{ outer: Named; inner: Named; probe: number; m: number; max: number; step: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: `Rows of ${d.outer.name} that are left`, min: 0, max: d.max, step: d.step, value: d.step * 4 }],
    make: (d, input) => {
      const left = Number(input.n ?? d.step * 4)
      const scan = hashJoin(d.outer, d.inner, d.m)
      const cost = (k: number) => indexLoop({ n: k, b: d.outer.b }, d.probe)
      const turn = (scan - d.outer.b) / d.probe
      const n = db('Index or scan?')
      const y = Math.max(cost(d.max), scan * 1.4)
      const at = (lines: number, point: boolean, mark: boolean): AnyPanel[] => [{
        id: 'p', kind: 'plot', x: { label: `rows of ${d.outer.name}`, min: 0, max: d.max }, y: { label: 'blocks', min: 0, max: y },
        lines: [...(lines > 0 ? [{ id: 'i', name: 'index', points: [[0, cost(0)], [d.max, cost(d.max)]] as [number, number][], tone: 'now' as const }] : []), ...(lines > 1 ? [{ id: 's', name: 'hash', points: [[0, scan], [d.max, scan]] as [number, number][], tone: 'seen' as const }] : [])],
        points: point ? [{ id: 'x', x: left, y: cost(left), label: say(cost(left)), tone: 'now', drag: 'n' }] : [],
        marks: mark ? [{ id: 'm', axis: 'x', at: turn, label: say(Math.floor(turn)) }] : [],
      }]
      n.step('Each row costs a dive', `${d.outer.name} is read once: ${d.outer.b} blocks. Every row that is left costs ${d.probe} more. A straight line that climbs.`, at(1, false, false), { result: `${d.outer.b} + ${d.probe} · rows` })
      n.step('A scan costs the same for all', `A hash join reads both tables completely, however few rows are left: ${say(scan)} blocks.`, at(2, false, false), { result: `${say(scan)} blocks` })
      n.step('They cross', `Up to ${say(Math.floor(turn))} rows the index is cheaper. Beyond that it touches so many blocks that reading everything is better.`, at(2, false, true), { result: `the turn is at ${say(Math.floor(turn))} rows` })
      n.step(`With ${say(left)} rows`, `The index join reads ${say(cost(left))} blocks, the hash join ${say(scan)}. ${cost(left) < scan ? 'Take the index.' : cost(left) > scan ? 'Leave the index alone.' : 'Both are the same.'} Pull the point.`, at(2, true, true), { result: `${say(Math.min(cost(left), scan))} blocks` })
      return n.done()
    },
  }),
  /** Two sorted lists and two fingers. */
  merge: view<{ r: string; s: string; on: string; left: number[]; right: number[] }>({
    problems: (d) => ([d.left, d.right].every((x) => x.every((v, i) => !i || x[i - 1] <= v)) ? [] : ['both lists must be sorted']),
    make: (d) => {
      const n = db(`Merging ${d.r} and ${d.s}`)
      const out: { id: string; cells: Value[]; from: string[] }[] = []
      let [i, j] = [0, 0]
      const T = (id: string, name: string, vs: number[], at: number, to: number): Relation => ({ id, name, cols: [{ name: d.on }, { name: 'row' }], rows: vs.map((v, k) => ({ id: `${k}`, cells: [v, `${id}${k + 1}`], tone: k >= at && k < to ? 'now' : k < at ? 'gone' : undefined })) })
      const show = (a: number, b: number, fresh = 0): AnyPanel[] => [{ id: 'm', kind: 'relations', tables: [T('r', d.r, d.left, i, a), T('s', d.s, d.right, j, b), { id: 'out', name: 'result', cols: [d.on, 'r', 's'], rows: out.map((o, k) => ({ ...o, from: k >= out.length - fresh ? o.from : undefined, tone: k >= out.length - fresh ? 'now' : undefined })) }] }]
      n.step('Two sorted lists', `A finger on the first row of each. Both lists are sorted by ${d.on}, so nobody ever has to go back to the beginning.`, show(0, 0))
      while (i < d.left.length && j < d.right.length) {
        const [a, b] = [d.left[i], d.right[j]]
        if (a !== b) {
          const small = a < b
          const [list, from] = small ? [d.left, i] : [d.right, j]
          let k = from
          while (k < list.length && list[k] < Math.max(a, b)) k++
          n.step(`${Math.min(a, b)} is smaller than ${Math.max(a, b)}`, `Everything that is still to come on the other side is at least ${Math.max(a, b)}. So ${k - from > 1 ? `these ${k - from} rows find` : 'this row finds'} no partner, and the finger moves on.`, show(small ? k : i + 1, small ? j + 1 : k), { result: `${out.length} rows` })
          if (small) i = k
          else j = k
          continue
        }
        let [p, q] = [i, j]
        while (d.left[p] === a) p++
        while (d.right[q] === a) q++
        for (let x = i; x < p; x++) for (let y = j; y < q; y++) out.push({ id: `${x}-${y}`, cells: [a, `r${x + 1}`, `s${y + 1}`], from: [`r.${x}`, `s.${y}`] })
        const made = (p - i) * (q - j)
        n.step(`${a} meets ${a}`, made === 1 ? 'Equal: the two rows become one row of the result, and both fingers move on.' : `${p - i} equal ${p - i === 1 ? 'row' : 'rows'} here and ${q - j} there: every pair is a result, so ${p - i} · ${q - j} = ${made} rows. Equal rows must be kept in memory for this.`, show(p, q, made), { result: `${out.length} ${out.length === 1 ? 'row' : 'rows'}` })
        i = p
        j = q
      }
      n.step('One list is at its end', 'What is left on the other side finds no partner. Every block was read once.', show(i, j), { result: `${out.length} ${out.length === 1 ? 'row' : 'rows'}` })
      return n.done()
    },
  }),
  /** Both tables are split by the same rule, so partners always land in buckets with the same number. */
  hash: view<{ r: string; s: string; left: number[]; right: number[]; parts: number; per: number }>({
    controls: (d) => [{ kind: 'number', key: 'parts', label: 'Buckets', min: 2, max: 4, value: d.parts }],
    make: (d, input) => {
      const k = Number(input.parts ?? d.parts)
      const n = db(`${d.r} ⋈ ${d.s} by hashing`)
      const size = Math.max(d.per, ...[d.left, d.right].flatMap((xs) => Array.from({ length: k }, (_, i) => xs.filter((x) => x % k === i).length)))
      const files = (xs: number[]): Page[] => Array.from({ length: up(xs.length, d.per) }, (_, i) => ({ id: `b${i}`, name: `Block ${i + 1}`, cells: xs.slice(i * d.per, (i + 1) * d.per).map((v, q) => ({ id: `v${i * d.per + q}`, v })) }))
      const split = (id: string, xs: number[], now?: number, hits: number[] = [], fly = false): Page[] => Array.from({ length: k }, (_, i) => ({
        id: `h${i}`, name: `Bucket ${i}`, tone: now === undefined ? undefined : i === now ? 'now' : i < now ? 'seen' : undefined,
        cells: xs.flatMap((v, q) => (v % k === i ? [{ id: `v${q}`, v, from: fly ? `${id}.b${Math.floor(q / d.per)}.v${q}` : undefined, tone: i === now && hits.includes(v) ? 'now' as const : undefined }] : [])),
      }))
      const show = (r: Page[], s: Page[]): AnyPanel[] => [{ id: 'p', kind: 'pages', size, places: [{ id: 'r', name: d.r, pages: r }, { id: 's', name: d.s, pages: s }] }]
      n.step('Two files in no order', 'A row could have its partner in any block of the other file. We want to know in advance where to look.', show(files(d.left), files(d.right)))
      n.step(`Split ${d.r}`, `Divide the value by ${k}: the rest is the number of the bucket. Each bucket is written to the disk.`, show(split('r', d.left, undefined, [], true), files(d.right)))
      n.step(`Split ${d.s} by the same rule`, 'Equal values have equal rests. So partners are always in buckets with the same number, and other pairs of buckets need never be compared.', show(split('r', d.left), split('s', d.right, undefined, [], true)))
      let found = 0
      for (let i = 0; i < k; i++) {
        const [a, b] = [d.left, d.right].map((xs) => xs.filter((x) => x % k === i))
        const hits = a.filter((x) => b.includes(x))
        found += a.reduce((c, x) => c + b.filter((y) => y === x).length, 0)
        n.step(`Bucket ${i} with bucket ${i}`, `Bucket ${i} of ${d.r} is loaded into a table in memory. The rows of the other bucket run past, and each finds its partner at once. ${hits.length ? `Here ${[...new Set(hits)].join(', ').replace(/, (\d+)$/, ' and $1')} ${new Set(hits).size > 1 ? 'find partners' : 'finds a partner'}.` : 'Nobody meets here: the same rest does not mean the same value.'}`, show(split('r', d.left, i, hits), split('s', d.right, i, hits)), { result: `${found} ${found === 1 ? 'row' : 'rows'} found` })
      }
      return n.done()
    },
  }),
  /** Three joins on one pair of tables while the memory shrinks. */
  race: view<{ r: Named; s: Named; m: number; max: number }>({
    controls: (d) => [{ kind: 'number', key: 'm', label: 'Frames', min: 3, max: d.max, value: d.m }],
    make: (d, input) => {
      const m = Number(input.m ?? d.m)
      const n = db(`${d.r.name} ⋈ ${d.s.name}: which join?`)
      const all = d.r.b + d.s.b
      const y = all * 12
      const f = { hash: (x: number) => hashJoin(d.r, d.s, x), sort: (x: number) => mergeJoin(d.r, d.s, x), loop: (x: number) => Math.min(blockLoop(d.r, d.s, x), blockLoop(d.s, d.r, x)) }
      /** Only what fits under the top of the picture. */
      const pts = (g: (x: number) => number) => Array.from({ length: d.max - 2 }, (_, i): [number, number] => [i + 3, g(i + 3)]).filter((p) => p[1] <= y)
      const rank = ways(d.r, d.s, m)
      const at = (k: number, tone?: string): AnyPanel[] => [
        { id: 'p', kind: 'plot', x: { label: 'frames of memory', min: 3, max: d.max }, y: { label: 'blocks', min: 0, max: y },
          lines: (['loop', 'sort', 'hash'] as const).slice(0, k).map((w) => ({ id: w, name: w, points: pts(f[w]), tone: w === tone ? 'now' : 'seen', dash: w === 'sort' })),
          marks: k > 3 || tone === undefined ? [{ id: 'm', axis: 'x', at: m, label: `${m} frames`, tone: 'now' }] : [] },
        { id: 't', kind: 'table', beside: true, cols: ['Join', 'Blocks'], rows: [['block nested loop', f.loop(m)], ['sort-merge', f.sort(m)], ['hash', f.hash(m)]].slice(0, k).map(([w, c]) => ({ id: String(w).split(' ')[0], cells: [String(w), say(Number(c))], tone: tone === undefined && w === rank[0].name ? 'now' : undefined })) },
      ]
      n.step('Block nested loop', `Only it falls all the way: when the smaller table fits into memory, both tables are read once, ${say(all)} blocks. With little memory it leaves the picture at the top.`, at(1, 'loop'))
      n.step('Sort-merge', `It goes down in steps, whenever one pass of sorting is saved. The dashed curve. It needs both files sorted: ${say(sortCost(d.r.b, m))} and ${say(sortCost(d.s.b, m))} blocks with ${m} frames.`, at(2, 'sort'))
      n.step('Hash join', `Split both files (read and write), then read them again: 3 · ${say(all)} = ${say(3 * all)}, as long as each bucket of the smaller table fits into memory.`, at(3, 'hash'))
      n.step(`With ${m} frames: ${rank[0].name}`, `${say(rank[0].cost)} blocks against ${say(rank[1].cost)} and ${say(rank[2].cost)}.${rank[0].cost === rank[1].cost ? ' The first two cost the same here.' : ''} Now change the memory.`, at(3), { result: `${say(rank[0].cost)} blocks` })
      return n.done()
    },
  }),
  /** Where 3(b_r + b_s) comes from. */
  parts: view<{ r: Named; s: Named; m: number }>({
    controls: (d) => [{ kind: 'number', key: 'm', label: 'Frames', min: 5, max: 60, value: d.m }],
    make: (d, input) => {
      const m = Number(input.m ?? d.m)
      const [small, big] = d.r.b <= d.s.b ? [d.r, d.s] : [d.s, d.r]
      const n = db(`Hash join of ${small.name} and ${big.name}`)
      const deep = splits(small.b, m)
      let part = small.b
      const lines: { id: string; cells: string[] }[] = []
      let sum = 0
      const all = small.b + big.b
      const step = (title: string, why: string, what: string, cost: number, tex: string) => {
        sum += cost
        lines.push({ id: `l${lines.length}`, cells: [what, say(cost), say(sum)] })
        n.step(title, why, [{ id: 't', kind: 'table', cols: ['Work', 'Blocks', 'So far'], rows: lines.map((l, i) => ({ ...l, tone: i === lines.length - 1 ? 'now' : undefined })) }, { id: 'f', kind: 'formula', lines: [{ id: 'x', tex }] }], { result: `${say(sum)} blocks` })
      }
      for (let i = 0; i < deep; i++) {
        const next = up(part, m - 1)
        const again = i ? ' again' : ''
        step(`Read both files${again}`, `One frame takes the input, so ${m - 1} frames are left: one for each bucket.`, `read${again}`, all, String.raw`${small.b} + ${big.b} = ${all}`)
        step(`Write the buckets${again}`, `${small.name} falls into ${m - 1} buckets of about ${next} blocks. ${next <= m - 2 ? `That fits into the ${m - 2} frames that are free later.` : `That does not fit into ${m - 2} frames, so the buckets are split once more.`}`, `write${again}`, all, String.raw`\left\lceil \tfrac{${part}}{${m} - 1} \right\rceil = ${next} \;${next <= m - 2 ? String.raw`\le` : '>'}\; ${m - 2}`)
        part = next
      }
      step('Join bucket by bucket', deep ? 'Each bucket of the smaller table is loaded into memory, and the same bucket of the other table runs past. Every block is read once more.' : `The whole smaller table fits into ${m - 2} frames. No bucket is written at all.`, 'read to join', all, String.raw`${2 * deep + 1} \cdot (${small.b} + ${big.b}) = \now{${hashJoin(small, big, m)}}`)
      return n.done()
    },
  }),
}
