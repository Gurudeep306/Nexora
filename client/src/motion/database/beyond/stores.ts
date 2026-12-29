/* Key-value stores: a key with a time limit, and changes that gather in memory and are merged later (LSM trees). The answers of `hold` are those of Redis 7 and PostgreSQL (postgres.data.ts). */
import { view, type Goal, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Page, type Tone } from '../picture.ts'
import { find, lsm, type Lsm } from '../rules/beyond.ts'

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
      n.step(`${d.keys.length} rows change`, `The rows ${d.keys.join(', ')} get new values, in this order. They stand far from each other, as the seats of many trains do.`, show(0))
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
  /** A seat is held for ten minutes: one key with a time limit, or a row in a table. */
  hold: view<{ key: string; limit: number; again: number; way?: 'key' | 'row'; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'way', label: 'Kept as', options: [['key', 'a key'], ['row', 'a row of a table']], value: d.way ?? 'key' }, { kind: 'number', key: 'again', label: 'Ravi tries after (minutes)', min: 1, max: 15, value: d.again }]),
    goals: (d): Goal[] => (d.fixed ? [] : [
      { ask: `Find the first minute at which Ravi gets the seat.`, why: `The limit is ${d.limit} minutes. The key is gone at that moment, without anybody deleting it.`, solution: { again: `${d.limit}` }, met: (i) => Number(i.again) === d.limit },
    ]),
    make: (d, input) => {
      const key = (input.way ?? d.way ?? 'key') === 'key'
      const at = Number(input.again ?? d.again)
      const free = at >= d.limit
      const n = db(key ? 'One key with a time limit' : 'The same as a row')
      const did: [string, string, string][] = key
        ? [['0', `SET ${d.key} 1 NX EX ${d.limit * 60}`, 'OK'], [`${at}`, `SET ${d.key} 2 NX EX ${d.limit * 60}`, free ? 'OK' : 'nil']]
        : [['0', 'INSERT … ON CONFLICT … WHERE until <= now()', '1 row'], [`${at}`, 'the same for passenger 2', free ? '1 row' : '0 rows']]
      const show = (k: number, now: number, who?: number, stale?: boolean): AnyPanel[] => [
        { id: 'c', kind: 'table', title: 'What was sent', cols: ['Min', key ? 'Command' : 'Statement', 'Answer'], rows: did.slice(0, k).map((c, i) => ({ id: `c${i}`, cells: c, tone: i === k - 1 ? 'now' as const : undefined })) },
        { id: 's', kind: 'relations', title: `After ${now} minutes`, tables: [{ id: 'h', name: key ? 'The store' : 'hold', cols: key ? ['key', 'value', 'min left'] : [{ name: 'seat', mark: 'key' }, 'pid', 'until'], rows: who === undefined ? [] : [{ id: d.key, cells: [d.key, who, key ? (who === 1 ? d.limit - now : d.limit) : `10:${String((who === 1 ? 0 : at) + d.limit).padStart(2, '0')}`], tone: stale ? 'bad' as const : 'now' as const }] }] },
      ]
      n.step('Nobody has the seat', key ? 'The store knows keys and values. It does not know what a seat is.' : 'A table has a primary key, so one seat cannot stand there twice.', show(0, 0))
      n.step('Asha holds it at 10:00', key ? `NX: only if the key does not exist. EX: throw it away after ${d.limit * 60} seconds. Both in one step, so nobody can come in between.` : 'The insert must say what happens if the row is there: replace it, but only if its time is over.', show(1, 0, 1), { result: `held for ${d.limit} minutes` })
      n.step(`Ravi tries at 10:${String(at).padStart(2, '0')}`, free ? (key ? 'The key went away by itself. For the store, it is as if it had never been there.' : 'The old row is still there, but its time is over. So it is replaced.') : key ? 'The key exists, so nothing is changed. “nil” means: not done.' : 'The row is there, and its time is not over. No row is changed.', show(2, at, free ? 2 : 1), { result: free ? 'Ravi has the seat' : 'refused' })
      n.step('What is the difference?', key ? 'One key in, one answer out, and nothing to tidy up. But the store cannot say which seats Asha holds, and after a power cut a hold may be missing.' : 'The same rule needs more words, and rows whose time is over stay until somebody deletes them. In return, any question can be asked, and a booking can take the hold in the same transaction.', show(2, at, free ? 2 : 1), { result: key ? 'simple and fast' : 'more work, more questions' })
      return n.done()
    },
  }),
}
