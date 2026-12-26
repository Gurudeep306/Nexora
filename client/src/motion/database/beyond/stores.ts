/* How bytes are laid down: changes gathered in memory and merged later (LSM trees), and tables kept column by column. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Page, type Tone, type Value } from '../picture.ts'
import { columnBlocks, find, lsm, rowBlocks, runLength, type Lsm } from '../rules/beyond.ts'

const say = (x: number) => x.toLocaleString('en-US')
const plural = (n: number, w: string) => `${say(n)} ${w}${n === 1 ? '' : 's'}`

/** An entry as it is drawn: "7 b", or "7 ×" for a deleted key. */
const cell = ([k, v]: [number, string], tone?: Tone, from?: string) => ({ id: `e${k}`, v: `${k} ${v}`, tone, from })
/** Files in pages of `size` entries. */
const files = (level: number, fs: [number, string][][], size: number, total: number, lit?: (file: number, key: number) => Tone | undefined, from?: (key: number) => string | undefined): Page[] =>
  fs.flatMap((f, i) => Array.from({ length: Math.ceil(f.length / size) }, (_, p): Page => ({
    id: `f${level}-${level ? total : fs.length - i + total}-${p}`, name: level ? `Part ${p + 1}` : i === 0 && fs.length > 1 ? 'newest' : i === fs.length - 1 && fs.length > 1 ? 'oldest' : 'File',
    cells: f.slice(p * size, (p + 1) * size).map((e) => cell(e, lit?.(i, e[0]), from?.(e[0]))),
  })))
const stage = (s: Lsm, size: number, o: { memory?: (key: number) => Tone | undefined; l0?: (file: number, key: number) => Tone | undefined; l1?: (key: number) => Tone | undefined } = {}): AnyPanel[] => [{
  id: 'p', kind: 'pages', size, places: [
    { id: 'mem', name: 'Memory', frames: 1, pages: s.memory.length ? [{ id: 'm', cells: s.memory.map((e) => cell(e, o.memory?.(e[0]))) }] : [] },
    { id: 'l0', name: 'Level 0: files as they came', pages: files(0, s.levels[0], size, s.merges * 10, o.l0) },
    { id: 'l1', name: 'Level 1: one sorted run', pages: files(1, s.levels[1], size, s.merges, (_, k) => o.l1?.(k)) },
  ],
}]

export const views: Views = {
  /** Changes at scattered places: each block at its home, or all of them behind each other. */
  updates: view<{ blocks: number; per: number; keys: number[] }>({
    controls: () => [{ kind: 'choice', key: 'way', label: 'A change is written', options: [['home', 'at its place'], ['log', 'at the end']] }],
    make: (d, input) => {
      const home = input.way !== 'log'
      const n = db(home ? 'Every change at its place' : 'Changes one behind the other')
      const of = (k: number) => Math.floor(k / d.per)
      const show = (done: number): AnyPanel[] => {
        const now = d.keys.slice(0, done)
        const hit = new Set(now.map(of))
        const disk: Page[] = Array.from({ length: d.blocks }, (_, b) => ({ id: `b${b}`, name: `Block ${b + 1}`, tone: home && hit.has(b) ? 'now' : undefined, cells: Array.from({ length: d.per }, (_, i) => ({ id: `k${b * d.per + i}`, v: b * d.per + i, tone: home && now.includes(b * d.per + i) ? 'now' as const : undefined })) }))
        const log: Page[] = Array.from({ length: Math.ceil(now.length / d.per) }, (_, p) => ({ id: `n${p}`, name: `New ${p + 1}`, tone: 'now' as const, cells: now.slice(p * d.per, (p + 1) * d.per).map((k) => ({ id: `n${k}`, v: k, tone: 'now' as const })) }))
        return [{ id: 'p', kind: 'pages', size: d.per, places: [{ id: 'd', name: 'The table on the disk', pages: disk }, ...(home ? [] : [{ id: 'l', name: 'New blocks at the end', frames: Math.ceil(d.keys.length / d.per), pages: log }])] }]
      }
      const blocks = new Set(d.keys.map(of)).size
      const ends = Math.ceil(d.keys.length / d.per)
      n.step(`${d.keys.length} rows change`, `The rows ${d.keys.join(', ')} get new values, in this order. They stand far from each other, as orders of customers do.`, show(0))
      if (home) {
        n.step('The first one', `Its block is read, one value is changed, and the whole block is written back. ${plural(d.per - 1, 'row')} beside it ${d.per === 2 ? 'was' : 'were'} written for nothing.`, show(1), { result: '1 block written' })
        n.step('All of them', 'The head jumps to a new place nearly every time. This is what a B+ tree does with changes at random places.', show(d.keys.length), { result: `${plural(blocks, 'block')} written, each at another place` })
      } else {
        n.step('Gather, then write', `The first ${d.per} new values wait in memory, and then they fill one block at the end.`, show(d.per), { result: '1 block written' })
        n.step('All of them', 'New blocks stand one behind the other, so nothing has to jump. But the old values are still in the table. Whoever reads must now know which one is newer.', show(d.keys.length), { result: `${plural(ends, 'block')} written in one go` })
      }
      return n.done()
    },
  }),
  /** Writes into memory, files at level 0, and merges into level 1. */
  lsm: view<{ writes: [number, string][]; size: number; files: number }>({
    make: (d) => {
      const n = db('An LSM tree at work')
      const run = lsm(d.writes, d.size, d.files)
      const empty: Lsm = { memory: [], levels: [[], []], flushes: 0, merges: 0, written: 0 }
      n.step('Three places', `New entries wait in memory, up to ${d.size} of them. On the disk there are sorted files, which are never changed.`, stage(empty, d.size))
      let w = 0
      let prev = empty
      for (const { at, did } of run) {
        if (did === 'write') {
          const [k, v] = d.writes[w++]
          const again = prev.memory.some(([x]) => x === k)
          const old = prev.levels.flat(2).some(([x]) => x === k)
          const last = run[run.findIndex((r) => r.at === at) + 1]?.did === 'flush'
          n.step(v === '×' ? `Delete ${k}` : `Write ${k} ${v}`, v === '×' ? 'A file cannot be changed, so nothing can be rubbed out. A mark is written instead: this key is gone. It is called a tombstone.' : `${again ? 'The key is here already, so its value is simply replaced.' : `It goes to its sorted place in memory.${old ? ' An older value lies on the disk. It is not touched.' : ''}`}${last ? ' Now memory is full.' : ''}`, stage(at, d.size, { memory: (x) => (x === k ? 'now' : undefined) }), { result: '0 blocks written now' })
        } else if (did === 'flush') n.step('Memory goes to the disk', 'It is sorted already, so it is written as one new file, from its first entry to its last. Memory is empty again.', stage(at, d.size, { l0: (f) => (f === 0 ? 'now' : undefined) }), { result: `${plural(at.written, 'entry').replace('entrys', 'entries')} written so far` })
        else n.step('Merge in the background', `${d.files} files are too many places to look at. They are read side by side like sorted runs. For each key only the newest value stays, and deleted keys disappear.`, stage(at, d.size, { l1: () => 'now' }), { result: `${say(at.written)} entries written for ${w} changes` })
        prev = at
      }
      return n.done()
    },
  }),
  /** Where is this key? Memory, then the files from the newest to the oldest. */
  lookup: view<{ writes: [number, string][]; size: number; files: number; key: number; from: number; to: number }>({
    controls: (d) => [{ kind: 'number', key: 'key', label: 'Key', min: d.from, max: d.to, value: d.key }],
    make: (d, input) => {
      const key = Number(input.key ?? d.key)
      const s = lsm(d.writes, d.size, d.files).at(-1)!.at
      const n = db(`Looking for ${key}`)
      const all = s.levels.flat()
      const got = find(s, key)
      const hit = (f: number, k: number, upTo: number): Tone | undefined => (f > upTo ? undefined : k === key && f === upTo ? 'now' : f <= upTo ? 'seen' : undefined)
      const inMem = s.memory.some(([k]) => k === key)
      const at = (upTo: number): AnyPanel[] => stage(s, d.size, { memory: (k) => (upTo >= 0 || inMem ? (k === key ? 'now' : 'seen') : undefined), l0: (f, k) => hit(f, k, upTo), l1: (k) => hit(s.levels[0].length, k, upTo) })
      const tell = (v: string) => (v === '×' ? 'The newest word about it is a tombstone: it was deleted. Older files may still hold a value, but nobody may look there.' : 'Here it is. This is the newest value, because newer places were asked first. The search ends.')
      n.step('First memory', inMem ? tell(got.value!) : `${key} is not in memory. That cost nothing.`, stage(s, d.size, { memory: (k) => (k === key ? 'now' : 'seen') }), { result: inMem ? '0 files opened' : 'not here' })
      for (let i = 0; i < got.opened; i++) {
        const found = all[i].some(([k]) => k === key)
        const name = i < s.levels[0].length ? `file ${i + 1} of level 0` : 'level 1'
        n.step(`Then ${name}`, found ? tell(got.value!) : i === got.opened - 1 && got.value === undefined ? 'Not here either, and there is no older place. The key was never written, and finding that out was the most expensive of all.' : 'It is not in here. The next older place must be opened.', at(i), { result: `${plural(i + 1, 'file')} opened${found ? '' : ', not found'}` })
      }
      return n.done()
    },
  }),
  /** One small table, laid down row by row and column by column; one sum and one whole row. */
  layout: view<{ cols: string[]; rows: Value[][]; sum: string; per: number; ask: number }>({
    problems: (d) => (d.rows.every((r) => r.length === d.cols.length) ? [] : ['every row has a value for each column']),
    controls: () => [{ kind: 'choice', key: 'way', label: 'Stored', options: [['rows', 'row by row'], ['columns', 'column by column']] }],
    make: (d, input) => {
      const byCol = input.way === 'columns'
      const at = d.cols.indexOf(d.sum)
      const order = byCol ? d.cols.flatMap((_, c) => d.rows.map((_, r) => [r, c])) : d.rows.flatMap((_, r) => d.cols.map((_, c) => [r, c]))
      // In a column store every column begins its own block.
      const chunks: number[][][] = []
      for (const [r, c] of order) {
        const last = chunks.at(-1)
        if (!last || last.length === d.per || (byCol && last[0][1] !== c)) chunks.push([[r, c]])
        else last.push([r, c])
      }
      const n = db(byCol ? 'Column by column' : 'Row by row')
      const show = (want?: (r: number, c: number) => boolean): AnyPanel[] => [{ id: 'p', kind: 'pages', size: d.per, places: [{ id: 'd', name: 'Blocks on the disk', pages: chunks.map((ch, i) => ({
        id: `b${i}`, name: byCol ? d.cols[ch[0][1]] : undefined, tone: want && ch.some(([r, c]) => want(r, c)) ? 'seen' as const : undefined, cells: ch.map(([r, c]) => ({ id: `r${r}c${c}`, v: d.rows[r][c], tone: want?.(r, c) ? 'now' as const : undefined })),
      })) }] }]
      const reads = (want: (r: number, c: number) => boolean) => chunks.filter((ch) => ch.some(([r, c]) => want(r, c))).length
      const [a, b] = [(_: number, c: number) => c === at, (r: number) => r === d.ask]
      n.step(byCol ? 'One column after the other' : 'One row after the other', byCol ? `First all values of ${d.cols[0]}, then all values of ${d.cols[1]}, and so on. The third value of each column belongs to the third row.` : `The values of one sale stand side by side: ${d.cols.join(', ')}.`, show(), { result: `${chunks.length} blocks` })
      n.step(`The sum of ${d.sum}`, byCol ? `Only the blocks of ${d.sum} are read, and every value in them is needed.` : `Every block must be read, because each holds some values of ${d.sum}. The other values come along for nothing.`, show(a), { result: `${reads(a)} of ${chunks.length} blocks` })
      n.step(`Sale ${d.rows[d.ask][0]}, complete`, byCol ? 'Its values are spread over all columns: a block for each of them. To add a sale, just as many must be changed.' : 'It stands in one block. To add a sale is just as cheap.', show(b), { result: `${plural(reads(b), 'block')} read` })
      return n.done()
    },
  }),
  /** Equal neighbours are written once with a number. */
  runs: view<{ column: string; values: string[] }>({
    controls: () => [{ kind: 'choice', key: 'order', label: 'Order', options: [['came', 'as they came'], ['sorted', 'sorted']] }],
    make: (d, input) => {
      const xs = input.order === 'sorted' ? d.values.toSorted() : d.values
      const rs = runLength(xs)
      const n = db('Runs of equal values')
      const show = (k: number): AnyPanel[] => {
        const upTo = rs.slice(0, k).reduce((a, r) => a + r[1], 0)
        const last = k ? upTo - rs[k - 1][1] : 0
        return [
          { id: 'b', kind: 'bits', wrap: 6, rows: [{ id: 'v', name: d.column, cells: xs.map((v, i) => ({ v, tone: i < last ? 'done' : i < upTo ? 'now' : undefined })) }] },
          { id: 't', kind: 'table', cols: ['Value', 'How often'], rows: rs.slice(0, k).map(([v, c], i) => ({ id: `r${i}`, cells: [v, String(c)], tone: i === k - 1 ? 'now' : undefined })) },
        ]
      }
      n.step(`${xs.length} values of one column`, 'All are of one kind, and many are equal. In a row store, other columns would stand between them.', show(0))
      n.step('The first run', `${rs[0][0]} stands here ${rs[0][1] === 1 ? 'once' : `${rs[0][1]} times in a row`}. It is written once, with the number beside it.`, show(1), { result: '1 pair' })
      n.step('To the end', rs.length * 2 < xs.length ? `${xs.length} values became ${rs.length} pairs. Counting them no longer needs the values at all: just add the numbers.` : `${rs.length} pairs for ${xs.length} values: nothing was won, because equal values do not stand together. Sort the table by this column.`, show(rs.length), { result: `${xs.length} values, ${rs.length} pairs` })
      return n.done()
    },
  }),
  /** Blocks for some of the columns: a flat line for rows, a climbing one for columns. */
  scan: view<{ rows: number; cols: number; width: number; block: number; want: number }>({
    controls: (d) => [{ kind: 'number', key: 'c', label: 'Columns that are read', min: 1, max: d.cols, value: d.want }],
    make: (d, input) => {
      const c = Number(input.c ?? d.want)
      const [row, col] = [rowBlocks(d.rows, Array(d.cols).fill(d.width), d.block), (k: number) => columnBlocks(d.rows, Array(k).fill(d.width), d.block)]
      const n = db('Rows or columns?')
      const show = (two: boolean, point: boolean): AnyPanel[] => [{ id: 'p', kind: 'plot', x: { label: 'columns read', min: 0, max: d.cols }, y: { label: 'blocks', min: 0, max: row * 1.25 }, lines: [{ id: 'r', name: 'rows', points: [[0, row], [d.cols, row]], tone: two ? 'seen' : 'now' }, ...(two ? [{ id: 'c', name: 'columns', points: [[0, 0], [d.cols, col(d.cols)]] as [number, number][], tone: 'now' as const }] : [])], points: point ? [{ id: 'x', x: c, y: col(c), label: say(col(c)), tone: 'now', drag: 'c' }] : [] }]
      n.step('A row store reads everything', `${say(d.rows)} rows with ${d.cols} columns of ${d.width} bytes. ${Math.floor(d.block / (d.cols * d.width))} rows fit into a block of ${d.block} bytes. All blocks are read, for one column or for all.`, show(false, false), { result: `${say(row)} blocks` })
      n.step('A column store reads what is asked for', `${Math.floor(d.block / d.width)} values of one column fit into a block, so each column costs ${say(col(1))} blocks.`, show(true, false), { result: `${say(col(1))} blocks for each column` })
      n.step(`${plural(c, 'column')} of ${d.cols}`, `${say(col(c))} blocks against ${say(row)}. ${c * 2 <= d.cols ? 'And this is before the columns are compressed.' : 'The more columns are read, the smaller the gain.'}`, show(true, true), { result: `${say(col(c))} against ${say(row)}` })
      return n.done()
    },
  }),
}
