/* Chapter 10, an index and its file: which way the entries point, dense and sparse, an index of the index, several columns. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Block, type BlocksPanel, type Row, type Tone, type Value } from '../picture.ts'
import { blocksOf, indexLevels, lg, perBlock } from '../rules/storage.ts'
import { more, num } from '../storage/say.ts'

const T = String.raw
export const chunk = <X>(xs: X[], n: number): X[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, (i + 1) * n))
const less = (a: Value, b: Value) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0)

interface Entries {
  rows: Value[][]
  /** The column with a different value in each row. */
  id: number
  /** The indexed column, and its name. */
  by: number
  field: string
  per: number
  want: Value
  /** The order of the file when the reader opens the figure; the choice is left out when `fixed`. */
  sorted: boolean
  fixed?: boolean
}
interface Struck { keys: number[]; per: number; find: number; sorted?: boolean; fixed?: boolean }
interface Listed { cols: string[]; rows: Value[][]; list: number[]; start?: string }
interface Sizes { records: number; record: number; block: number; entry: number; kind: 'dense' | 'sparse'; fixed?: boolean }
interface Small { keys: number[]; per: number; fan: number; find: number }
interface Composite { cols: string[]; rows: Value[][]; asks: { name: string; first?: Value; second?: [Value, Value] }[]; start?: string }

export const views: Views = {
  /** One entry for each record, and the arrows run side by side or cross. */
  entries: view<Entries>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'file', label: 'The file is in the order of', options: [['own', d.field], ['other', 'something else']], value: d.sorted ? 'own' : 'other' }]),
    make: (d, input) => {
      const own = (input.file ?? (d.sorted ? 'own' : 'other')) === 'own'
      const rows = own ? [...d.rows].sort((a, b) => less(a[d.by], b[d.by])) : d.rows
      const file = chunk(rows, d.per)
      const where = new Map(file.flatMap((b, i) => b.map((r) => [r[d.id], i] as const)))
      const entries = [...rows].sort((a, b) => less(a[d.by], b[d.by]))
      const hit = (r: Value[]) => r[d.by] === d.want
      const blocks = [...new Set(entries.filter(hit).map((r) => where.get(r[d.id])!))]
      const n = db(own ? 'Side by side' : 'The arrows cross')
      const at = (stage: 0 | 1 | 2): AnyPanel[] => {
        const lit = (r: Value[]): Tone | undefined => (stage === 2 && hit(r) ? 'now' : undefined)
        const p: BlocksPanel = {
          id: 'x', kind: 'blocks',
          cols: [
            { id: 'i', name: `Index on ${d.field}`, blocks: chunk(entries, entries.length).map((b): Block => ({ id: 'b', size: entries.length, rows: stage ? b.map((r) => ({ id: String(r[d.id]), cells: [r[d.by]], tone: lit(r), from: `f.b${where.get(r[d.id])}.${r[d.id]}` })) : [] })) },
            { id: 'f', name: 'File', blocks: file.map((b, i): Block => ({ id: `b${i}`, name: `Block ${i + 1}`, tone: stage === 2 && blocks.includes(i) ? 'now' : undefined, rows: b.map((r) => ({ id: String(r[d.id]), cells: r, tone: lit(r) })) })) },
          ],
          arrows: stage ? entries.map((r) => ({ from: `i.b.${r[d.id]}`, to: `f.b${where.get(r[d.id])}.${r[d.id]}`, tone: lit(r) })) : [],
        }
        return [p]
      }
      n.step(own ? `The file is sorted by ${d.field}` : `The file is not sorted by ${d.field}`, own ? `Rows with the same ${d.field} are neighbours, and so they share blocks.` : `The rows stand in another order. Rows with the same ${d.field} are spread over the file.`, at(0))
      n.step('An entry for each row', `The ${d.field} of each row is copied into the index, with a pointer to the row. The index itself is always sorted.`, at(1), { result: own ? 'clustered: arrows side by side' : 'unclustered: arrows cross' })
      n.step(`All rows with ${d.field} = ${d.want}`, `The entries are neighbours in the index. ${own ? 'Their rows are neighbours too, so few blocks are read.' : 'But their rows are not, so nearly every row costs a block of its own.'}`, at(2), { result: `${more(entries.filter(hit).length, 'row')} from ${more(blocks.length, 'block')}` })
      return n.done()
    },
  }),
  /** Entries are struck out until only the first key of each block is left, and then a key is looked for. */
  strike: view<Struck>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'find', label: 'Find', min: 1, max: 99, value: d.find }, { kind: 'choice', key: 'file', label: 'File', options: [['yes', 'sorted'], ['no', 'not sorted']], value: d.sorted === false ? 'no' : 'yes' }]),
    make: (d, input) => {
      const find = Number(input.find ?? d.find)
      const sorted = (input.file ?? (d.sorted === false ? 'no' : 'yes')) === 'yes'
      const file = chunk(sorted ? [...d.keys].sort((a, b) => a - b) : d.keys, d.per)
      const home = (k: number) => file.findIndex((b) => b.includes(k))
      const all = [...d.keys].sort((a, b) => a - b)
      const kept = file.map((b) => b[0]).sort((a, b) => a - b)
      const n = db('From dense to sparse')
      const at = (o: { gone?: number[]; only?: boolean; entry?: number; block?: number; hit?: boolean }): AnyPanel[] => [{
        id: 'x', kind: 'blocks',
        cols: [
          { id: 'i', name: 'Index', blocks: [{ id: 'b', size: all.length, rows: (o.only ? kept : all).map((k) => ({ id: `${k}`, cells: [k], tone: k === o.entry ? 'now' as const : o.gone?.includes(k) ? 'gone' as const : undefined })) }] },
          { id: 'f', name: 'File', blocks: file.map((b, i) => ({ id: `b${i}`, name: `Block ${i + 1}`, tone: i === o.block ? 'now' as const : undefined, rows: b.map((k) => ({ id: `${k}`, cells: [k], tone: o.hit && k === find ? 'now' as const : undefined })) })) },
        ],
        arrows: (o.only ? kept : all).filter((k) => !o.gone?.includes(k)).map((k) => ({ from: `i.b.${k}`, to: o.only ? `f.b${home(k)}` : `f.b${home(k)}.${k}`, tone: k === o.entry ? 'now' as const : undefined })),
      }]
      n.step('Dense: an entry for each record', `${d.keys.length} records, so ${d.keys.length} entries. Every key can be looked up, whatever the order of the file.`, at({}), { result: `${d.keys.length} entries` })
      n.step('Strike all but the first of each block', 'A block is read as a whole. So perhaps one entry for each block is enough.', at({ gone: all.filter((k) => !kept.includes(k)) }))
      n.step('Sparse: an entry for each block', `${more(kept.length, 'entry', 'entries')} are left. Each one says: my block begins with this key.`, at({ only: true }), { result: `${kept.length} entries` })
      const entry = kept.filter((k) => k <= find).at(-1)
      if (entry === undefined) {
        n.step(`Look for ${find}`, sorted ? `${find} is smaller than the first entry, so it is not in the file at all.` : `${find} is smaller than every entry. In an unsorted file this says nothing: it may still stand somewhere.`, at({ only: true }), { result: sorted ? 'not there' : 'no way to know' })
        return n.done()
      }
n.step(`Look for ${find}: take ${entry}`, kept.includes(find) ? `${find} is the first key of a block, so it has an entry of its own.` : `${find} has no entry of its own. Take the largest entry that is not above it.`, at({ only: true, entry }))
      const b = home(entry)
      const there = file[b].includes(find)
      n.step(`Read block ${b + 1}`, there ? `${find} stands in this block. ${sorted ? 'The order of the file promised it.' : 'This was luck: the file is not sorted, so nothing promised it.'}` : sorted ? `If ${find} were in the file, it would stand here, between ${entry} and the next entry. It does not, so it is nowhere.` : d.keys.includes(find) ? `${find} is not here. It stands in block ${home(find) + 1}, and the index cannot know. Without the order a sparse index loses keys.` : `${find} is not here, and nobody can say whether it stands elsewhere.`, at({ only: true, entry, block: b, hit: there }), { result: there ? 'found' : sorted ? 'not in the file' : d.keys.includes(find) ? 'lost' : 'no way to know' })
      return n.done()
    },
  }),
  /** An index lists only record numbers: put the records in that order and see which column runs sorted. */
  listed: view<Listed>({
    problems: (d) => (d.list.length === d.rows.length ? [] : ['the list names every record once']),
    controls: (d) => [{ kind: 'choice', key: 'col', label: 'Try the column', options: d.cols.slice(1).map((c) => [c, c]), value: d.start ?? d.cols[1] }],
    make: (d, input) => {
      const col = input.col ?? d.start ?? d.cols[1]
      const c = d.cols.indexOf(col)
      const order = d.list.map((r) => d.rows.find((x) => x[0] === r)!)
      const n = db(`Is it built on ${col}?`)
      const at = (rows: Value[][], lit: number, bad = -1): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [{ id: 'r', cols: d.cols, rows: rows.map((r, i): Row => ({ id: String(r[0]), cells: r, tones: r.map((_, k) => (k === c && i <= lit ? (i === bad || i === bad - 1 ? 'bad' : 'now') : undefined)) })) }] }]
      n.step('The file, by record number', `The index lists only record numbers: ${d.list.join(', ')}. On which column was it built?`, at(d.rows, -1))
      n.step('Put the records in this order', 'An index is sorted by its column. So in the order of the index, that column must run from small to large.', at(order, -1))
      const bad = order.findIndex((r, i) => i > 0 && less(order[i - 1][c], r[c]) > 0)
      n.step(`Read down ${col}`, bad < 0 ? 'Each value is as large as the one above it or larger. Equal values may stand in any order.' : `${order[bad][c]} comes after ${order[bad - 1][c]}: this is not sorted. One wrong pair is enough.`, at(order, bad < 0 ? order.length - 1 : bad, bad), { result: bad < 0 ? `sorted: ${col} fits` : `${col} is out` })
      return n.done()
    },
  }),
  /** Entries poured into blocks, and an index of the index until one block is left. */
  pour: view<Sizes>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'records', label: 'Records', min: 1000, max: 1000000, step: 1000, value: d.records }, { kind: 'choice', key: 'kind', label: 'First level', options: [['sparse', 'sparse'], ['dense', 'dense']], value: d.kind }]),
    make: (d, input) => {
      const records = Number(input.records ?? d.records)
      const kind = (input.kind ?? d.kind) as 'dense' | 'sparse'
      const file = blocksOf(records, d.record, d.block)
      const fan = perBlock(d.block, d.entry)
      const first = kind === 'dense' ? records : file
      const levels = indexLevels(first, fan)
      const n = db('Pour the entries into blocks')
      const rows = [['File', num(records), num(file)], ...levels.map((b, i) => [`Level ${i + 1}`, num(i ? levels[i - 1] : first), num(b)])]
      const at = (k: number, tex: [string, string][]): AnyPanel[] => [
        { id: 't', kind: 'table', cols: ['', 'Records or entries', 'Blocks'], rows: rows.slice(0, k).map((cells, i) => ({ id: `l${i}`, cells, tone: i === k - 1 ? 'now' : undefined })) },
        ...(tex.length ? [{ id: 'f', kind: 'formula' as const, lines: tex.map(([id, t]) => ({ id, tex: t })) }] : []),
      ]
      const bfr = perBlock(d.block, d.record)
      n.step('The file itself', `A block of ${num(d.block)} bytes holds ${bfr} records of ${d.record} bytes.`, at(1, [['a', T`\lceil ${records} / ${bfr} \rceil = \now{${file}}`]]), { result: more(file, 'block') })
      n.step(`${fan} entries in a block`, `An entry has ${d.entry} bytes: a key and a pointer. ${kind === 'dense' ? 'Dense means one entry for each record.' : 'Sparse means one entry for each block of the file.'}`, at(1, [['b', T`\lfloor ${d.block} / ${d.entry} \rfloor = \now{${fan}}`]]), { result: `${num(first)} entries` })
      levels.forEach((b, i) => n.step(i ? `Level ${i + 1}: an index of level ${i}` : 'Level 1', i ? `Level ${i} is sorted, so one entry for each of its ${more(levels[i - 1], 'block')} is enough.` : `${num(first)} entries are poured into blocks of ${fan}.`, at(i + 2, [['b', T`\lceil ${i ? levels[i - 1] : first} / ${fan} \rceil = \now{${b}}`]]), { result: more(b, 'block') }))
      const sum = levels.reduce((a, b) => a + b, 0)
      n.step('One block is left: stop', `The way to a record is one block on each level, and then the block of the file: ${levels.length} + 1.`, at(rows.length, [['s', T`${levels.join(' + ')} = \now{${sum}}\ \text{index blocks}`], ['w', T`${levels.length} + 1 = \now{${levels.length + 1}}\ \text{accesses}`]]), { result: more(levels.length + 1, 'access', 'accesses') })
      return n.done()
    },
  }),
  /** A small file with a real index of two levels, and the way of one search through it. */
  levels: view<Small>({
    controls: (d) => [{ kind: 'number', key: 'find', label: 'Find', min: 1, max: Math.max(...d.keys), value: d.find }],
    make: (d, input) => {
      const find = Number(input.find ?? d.find)
      const file = chunk([...d.keys].sort((a, b) => a - b), d.per)
      const one = chunk(file.map((b) => b[0]), d.fan)
      const two = one.map((b) => b[0])
      const n = db('An index of the index')
      const at = (made: number, o: { top?: number; mid?: number; file?: number; hit?: boolean } = {}): AnyPanel[] => [{
        id: 'x', kind: 'blocks',
        cols: [
          { id: 't', name: 'Level 2', blocks: [{ id: 'b0', size: two.length, tone: o.top !== undefined ? 'now' : undefined, rows: made > 1 ? two.map((k, i) => ({ id: `${k}`, cells: [k], tone: i === o.top ? 'now' as const : undefined, from: `m.b${i}.${k}` })) : [] }] },
          { id: 'm', name: 'Level 1', blocks: one.map((b, i) => ({ id: `b${i}`, size: d.fan, tone: i === o.top && o.mid !== undefined ? 'now' as const : undefined, rows: made ? b.map((k, j) => ({ id: `${k}`, cells: [k], tone: i * d.fan + j === o.mid ? 'now' as const : undefined, from: `f.b${i * d.fan + j}.${k}` })) : [] })) },
          { id: 'f', name: 'File', blocks: file.map((b, i) => ({ id: `b${i}`, tone: i === o.file ? 'now' as const : undefined, rows: b.map((k) => ({ id: `${k}`, cells: [k], tone: o.hit && k === find ? 'now' as const : undefined })) })) },
        ],
        arrows: [
          ...(made > 1 ? two.map((k, i) => ({ from: `t.b0.${k}`, to: `m.b${i}`, tone: i === o.top ? 'now' as const : undefined })) : []),
          ...(made ? file.map((b, i) => ({ from: `m.b${Math.floor(i / d.fan)}.${b[0]}`, to: `f.b${i}`, tone: i === o.mid ? 'now' as const : undefined })) : []),
        ],
      }]
      n.step('A sorted file', `${file.length} blocks with ${d.per} records each.`, at(0))
      n.step('Level 1: the first key of each block', `${file.length} entries. They fill ${one.length} blocks, so searching the index is work too.`, at(1), { result: `${one.length} index blocks` })
      n.step('Level 2: the first key of each index block', `The index is a sorted file itself. So it gets an index of its own, with ${two.length} entries in one block.`, at(2), { result: '1 block on top' })
      const pick = (keys: number[]) => keys.reduce((a, k, i) => (k <= find ? i : a), -1)
      const top = pick(two)
      if (top < 0) {
        n.step(`Find ${find}`, `${find} is smaller than the smallest key. One look at the top is enough.`, at(2), { result: 'not there, 1 access' })
        return n.done()
      }
      n.step(`Find ${find}: start at the top`, `The largest entry that is not above ${find} is ${two[top]}. Follow it.`, at(2, { top }), { result: '1 access' })
      const mid = pick(file.map((b) => b[0]))
      n.step('One block of level 1', `Again the largest entry that is not above ${find}: ${file[mid][0]}.`, at(2, { top, mid }), { result: '2 accesses' })
      n.step('One block of the file', file[mid].includes(find) ? `${find} is there. One block for each level, and one for the record.` : `${find} would have to stand here. It does not, so it is nowhere.`, at(2, { top, mid, file: mid, hit: true }), { result: file[mid].includes(find) ? 'found, 3 accesses' : 'not there, 3 accesses' })
      return n.done()
    },
  }),
  /** The ways to one record, in block accesses. */
  ways: view<Omit<Sizes, 'kind'>>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'records', label: 'Records', min: 1000, max: 5000000, step: 1000, value: d.records }]),
    make: (d, input) => {
      const records = Number(input.records ?? d.records)
      const file = blocksOf(records, d.record, d.block)
      const fan = perBlock(d.block, d.entry)
      const [dense, sparse] = [indexLevels(records, fan), indexLevels(file, fan)]
      const rows: [string, string, number, string][] = [
        ['Read the file', num(file), file, `In the worst case the record stands in the last of ${more(file, 'block')}.`],
        ['Halve the sorted file', `⌈log₂ ${num(file)}⌉`, lg(file), 'Each look into the middle removes half of the blocks. This needs a file sorted by the key.'],
        ['Halve a dense index', `⌈log₂ ${num(dense[0])}⌉ + 1`, lg(dense[0]) + 1, `The index has only ${more(dense[0], 'block')}, because its entries are small. One more access fetches the record.`],
        ['Halve a sparse index', `⌈log₂ ${num(sparse[0])}⌉ + 1`, lg(sparse[0]) + 1, `One entry for each block of the file: ${more(sparse[0], 'index block')}. Then the record.`],
        ['Levels, dense', `${dense.length} + 1`, dense.length + 1, 'No halving any more: one block on each level names the next block exactly.'],
        ['Levels, sparse', `${sparse.length} + 1`, sparse.length + 1, `With ${fan} entries in a block, each level divides the work by ${fan}, not by 2.`],
      ]
      const n = db(`One of ${num(records)} records`)
      rows.forEach((r, i) => n.step(r[0], r[3], [{ id: 't', kind: 'table', cols: ['Way', 'Work', 'Accesses'], rows: rows.slice(0, i + 1).map((x, k) => ({ id: `w${k}`, cells: [x[0], x[1], num(x[2])], tone: k === i ? 'now' : undefined })) }], { result: more(r[2], 'access', 'accesses') }))
      return n.done()
    },
  }),
  /** Entries sorted by two columns, and what a condition on one or both of them must read. */
  composite: view<Composite>({
    controls: (d) => [{ kind: 'choice', key: 'ask', label: 'WHERE', options: d.asks.map((a) => [a.name, a.name]), value: d.start ?? d.asks[0].name }],
    make: (d, input) => {
      const ask = d.asks.find((a) => a.name === (input.ask ?? d.start)) ?? d.asks[0]
      const rows = [...d.rows].sort((a, b) => less(a[0], b[0]) || less(a[1], b[1]))
      const first = (r: Value[]) => ask.first === undefined || r[0] === ask.first
      const second = (r: Value[]) => !ask.second || (less(ask.second[0], r[1]) <= 0 && less(r[1], ask.second[1]) <= 0)
      // The stretch that the order allows: bounded by the first column, and inside it by the second.
      const stretch = (r: Value[]) => (ask.first === undefined ? true : first(r) && second(r))
      const n = db(ask.name)
      const at = (stage: 0 | 1 | 2): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [{ id: 'i', name: `Index on (${d.cols[0]}, ${d.cols[1]})`, cols: d.cols, rows: rows.map((r, i) => ({ id: `r${i}`, cells: r, tone: stage === 0 ? undefined : stretch(r) ? (stage === 2 && first(r) && second(r) ? 'now' : 'seen') : undefined })) }] }]
      const [read, hits] = [rows.filter(stretch).length, rows.filter((r) => first(r) && second(r)).length]
      n.step('Sorted by the first column, then by the second', `The second column is sorted only inside one value of ${d.cols[0]}. Taken alone it jumps up and down.`, at(0))
      n.step(ask.first === undefined ? 'Nowhere to begin' : 'Where may the hits stand?', ask.first === undefined ? `The question says nothing about ${d.cols[0]}. Hits may stand in every part, so every entry must be read.` : `${d.cols[0]} = ${ask.first} is one stretch of neighbours${ask.second ? `, and inside it ${d.cols[1]} is sorted, so the stretch gets shorter` : ''}. The search goes to its beginning.`, at(1), { result: `${more(read, 'entry', 'entries')} read` })
      n.step('The hits', hits === read ? 'Every entry that was read is a hit. Nothing was read in vain.' : `Only ${hits} of the ${read} entries that were read are hits.`, at(2), { result: `${more(read, 'entry', 'entries')} read, ${more(hits, 'hit')}` })
      return n.done()
    },
  }),
  /** A question that the index answers alone, and one that it does not. */
  cover: view<{ rows: Value[][]; cols: string[]; keep: [number, number]; id: number; first: Value; per: number; asks: { name: string; inside: boolean }[]; start?: string }>({
    controls: (d) => [{ kind: 'choice', key: 'ask', label: 'SELECT', options: d.asks.map((a) => [a.name, a.name]), value: d.start ?? d.asks[0].name }],
    make: (d, input) => {
      const ask = d.asks.find((a) => a.name === (input.ask ?? d.start)) ?? d.asks[0]
      const file = chunk(d.rows, d.per)
      const [a, b] = d.keep
      const entries = [...d.rows].sort((x, y) => less(x[a], y[a]) || less(x[b], y[b]))
      const hit = (r: Value[]) => r[a] === d.first
      const home = (r: Value[]) => file.findIndex((x) => x.includes(r))
      const blocks = [...new Set(entries.filter(hit).map(home))]
      const n = db(`SELECT ${ask.name}`)
      const at = (stage: 0 | 1 | 2): AnyPanel[] => [{
        id: 'x', kind: 'blocks',
        cols: [
          { id: 'i', name: `(${d.cols[a]}, ${d.cols[b]})`, blocks: [{ id: 'b', rows: entries.map((r) => ({ id: String(r[d.id]), cells: [r[a], r[b]], tone: stage && hit(r) ? 'now' as const : undefined })) }] },
          { id: 'f', name: 'File', blocks: file.map((x, i) => ({ id: `b${i}`, name: `Block ${i + 1}`, tone: stage === 2 && !ask.inside && blocks.includes(i) ? 'now' as const : undefined, rows: x.map((r) => ({ id: String(r[d.id]), cells: r, tone: stage === 2 && !ask.inside && hit(r) ? 'now' as const : undefined })) })) },
        ],
        arrows: stage === 2 && !ask.inside ? entries.filter(hit).map((r) => ({ from: `i.b.${r[d.id]}`, to: `f.b${home(r)}.${r[d.id]}`, tone: 'now' as const })) : [],
      }]
      n.step('An index with two columns', `Each entry holds ${d.cols[a]} and ${d.cols[b]}, and a pointer to the row.`, at(0))
      n.step(`${d.cols[a]} = ${d.first}`, 'The entries that are wanted stand side by side.', at(1), { result: more(entries.filter(hit).length, 'entry', 'entries') })
      n.step(ask.inside ? 'The answer is here already' : 'Now the file is needed', ask.inside ? 'Every column that is asked for stands in the entry. The file is not touched at all: an index-only scan.' : 'The entry does not hold what is asked for. Each pointer must be followed to its row.', at(2), { result: ask.inside ? '0 blocks of the file' : `${more(blocks.length, 'block')} of the file` })
      return n.done()
    },
  }),
  /** One row of bits for each value; conditions become AND and OR. */
  bitmap: view<{ names: string[]; maps: { id: string; name: string; bits: string }[]; asks: { name: string; a: string; op: 'and' | 'or' | 'not'; b?: string }[]; start?: string }>({
    problems: (d) => d.maps.filter((m) => m.bits.length !== d.names.length).map((m) => `${m.name} has another length`),
    controls: (d) => [{ kind: 'choice', key: 'ask', label: 'WHERE', options: d.asks.map((a) => [a.name, a.name]), value: d.start ?? d.asks[0].name }],
    make: (d, input) => {
      const ask = d.asks.find((a) => a.name === (input.ask ?? d.start)) ?? d.asks[0]
      const map = (id?: string) => d.maps.find((m) => m.id === id)
      const [a, b] = [map(ask.a)!, map(ask.b)]
      const out = [...a.bits].map((x, i) => (ask.op === 'not' ? 1 - Number(x) : ask.op === 'and' ? Number(x) & Number(b!.bits[i]) : Number(x) | Number(b!.bits[i])))
      const n = db(ask.name)
      const row = (id: string, name: string, bits: (string | number)[], lit?: Tone, rule?: boolean) => ({ id, name, rule, cells: bits.map((v, i) => ({ id: `${id}${i}`, v: String(v), tone: Number(v) ? lit : undefined })) })
      const at = (maps: typeof d.maps, end: boolean): AnyPanel[] => [{ id: 'b', kind: 'bits', heads: d.names, rows: [...maps.map((m) => row(m.id, m.name, [...m.bits], maps.length < d.maps.length ? 'seen' : undefined)), ...(end ? [row('out', 'result', out, 'now', true)] : [])] }]
      n.step('One row of bits for each value', 'Bit number i belongs to record number i. It is 1 when that record has the value.', at(d.maps, false))
      n.step(b ? 'Only two rows are needed' : 'Only one row is needed', `The condition ${ask.name} names ${b ? 'two values' : 'one value'}. All other rows of bits stay on the disk.`, at([a, ...(b ? [b] : [])], false))
      n.step({ and: 'AND, bit by bit', or: 'OR, bit by bit', not: 'NOT, bit by bit' }[ask.op], `${{ and: 'A 1 stays where both rows have a 1.', or: 'A 1 comes where at least one row has a 1.', not: 'Each bit is turned over.' }[ask.op]} A processor does this for 64 records at once.`, at([a, ...(b ? [b] : [])], true), { result: more(out.filter(Boolean).length, 'record') })
      const hits = d.names.filter((_, i) => out[i])
      n.step('Read off the records', hits.length ? `The ones stand at ${hits.join(', ')}. Only now blocks of the file are read, and only for these records.` : 'There is no 1, so no record fits, and the file is not read at all.', at([a, ...(b ? [b] : [])], true), { result: hits.length ? hits.join(', ') : 'none' })
      return n.done()
    },
  }),
}
