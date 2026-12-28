/* Which access misses, and whose fault it is: the distance between two uses, and the three kinds of misses. */
import type { Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { computer, type NetLesson } from '../picture.ts'
import { between, kinds, reads, run } from '../rules/cache.ts'
import { int, numbers, plural } from './common.ts'

export interface Distance { tries: string[]; ways: number }
/** For every block that comes back: how many different others were used in between? */
export function distance(d: Distance, input: Input): NetLesson {
  const ways = int(input, 'ways', d.ways)
  const blocks = numbers(input.list, 12, 99)
  const es = run(reads(blocks), { sets: 1, ways })
  const c = computer('Count the others in between')
  const row = (upto: number): BitsPanel['rows'][number] => ({ id: 'say', name: 'result', cells: blocks.map((_, i) => ({ v: i <= upto ? (es[i].hit ? 'H' : 'M') : '', tone: i > upto ? undefined : es[i].hit ? 'done' : 'bad' })) })
  const line = (tones: (Tone | undefined)[]): BitsPanel['rows'][number] => ({ id: 'ask', name: 'asked', cells: blocks.map((b, i) => ({ v: String(b), tone: tones[i] })) })
  const back = blocks.map((_, i) => i).filter((i) => between(blocks, i))
  const first = back[0] ?? blocks.length
  c.step('First uses always miss', `A block that was never here before cannot be here now. The question is only what happens when a block comes back. The cache has ${ways} lines, all in one set, and uses LRU.`, [{ id: 'l', kind: 'bits', wrap: 7, rows: [line([]), row(first - 1)] }], { result: `${plural(new Set(blocks).size, 'different block')}` })
  for (const i of back) {
    const others = between(blocks, i)!
    const from = blocks.lastIndexOf(blocks[i], i - 1)
    const told = new Set<number>()
    const tones = blocks.map((b, k): Tone | undefined => {
      if (k === i || k === from) return 'now'
      if (k < from || k > i) return undefined
      if (told.has(b)) return 'gone'
      told.add(b)
      return 'seen'
    })
    const hit = es[i].hit
    // A bracket needs at least one place between the two uses.
    const ranges: BitsPanel['ranges'] = i - from > 1 ? [{ id: 'gap', row: 'ask', from: from + 1, to: i - 1, label: plural(others.length, 'different other'), tone: 'now' }] : []
    c.step(`Block ${blocks[i]} comes back: ${hit ? 'hit' : 'miss'}`, `${others.length ? `In between came ${others.join(', ')}: ${plural(others.length, 'different block')}, repeats count once.` : 'Nothing came in between.'} ${hit ? `Fewer than ${ways}, so ${blocks[i]} never became the oldest of ${ways} and is still there.` : `Every one of them is younger than ${blocks[i]}. That fills all ${ways} lines, and ${blocks[i]} was pushed out.`}`, [{ id: 'l', kind: 'bits', wrap: 7, rows: [line(tones), row(i)], ranges }], { result: `${others.length} ${hit ? '<' : '≥'} ${ways}: ${hit ? 'hit' : 'miss'}` })
  }
  return c.done()
}

export interface Kinds { tries: string[]; lines: number; ways: number; waysOf?: number[] }
const NAME = { hit: '', first: 'F', capacity: 'C', conflict: 'X' }
/** The same list on the real cache and on one of the same size with free choice. */
export function kindsLesson(d: Kinds, input: Input): NetLesson {
  const ways = int(input, 'ways', d.ways)
  const sets = d.lines / ways
  const blocks = numbers(input.list, 14, 999)
  const real = run(reads(blocks), { sets, ways })
  const free = run(reads(blocks), { sets: 1, ways: d.lines })
  const ks = kinds(blocks, { sets, ways })
  const c = computer('Whose fault is a miss?')
  const mark = (es: typeof real, on: boolean) => es.map((e) => ({ v: on ? (e.hit ? 'H' : 'M') : '', tone: (on ? (e.hit ? 'done' : 'seen') : undefined) as Tone | undefined }))
  const panel = (n: number): BitsPanel => ({
    id: 't', kind: 'bits', wrap: 7,
    rows: [
      { id: 'ask', name: 'asked', cells: blocks.map((b, i) => ({ v: String(b), tone: n === 1 && blocks.indexOf(b) === i ? 'now' : undefined })) },
      { id: 'real', name: sets === 1 ? 'this cache' : `${sets} sets`, cells: mark(real, n >= 2) },
      { id: 'free', name: 'free choice', cells: mark(free, n >= 3) },
      { id: 'kind', name: 'kind', cells: ks.map((k) => ({ v: (n >= 1 && k === 'first') || n >= 4 ? NAME[k] : '', tone: k === 'hit' ? undefined : (n >= 1 && k === 'first') || n >= 4 ? (k === 'conflict' ? 'bad' : k === 'capacity' ? 'now' : 'seen') : undefined })) },
    ],
  })
  const n = (k: string) => ks.filter((x) => x === k).length
  c.step('One list of blocks', `The real cache has ${d.lines} lines in ${plural(sets, 'set')} of ${ways}. For comparison we give the same list to a cache of the same size in which every block may stand anywhere.`, [panel(0)])
  c.step('The first use of a block: F', 'It was never here, so no cache of any shape could have it. These are first misses, also called compulsory or cold.', [panel(1)], { result: plural(n('first'), 'first miss') })
  c.step('The real cache', 'Now we play the list with its sets and LRU. Every M that is not yet marked F needs a reason.', [panel(2)], { result: plural(real.filter((e) => !e.hit).length, 'miss') })
  c.step('The same size with free choice', 'Here no block is ever sent to a crowded set. What still misses, misses because there are too few lines at all.', [panel(3)], { result: plural(free.filter((e) => !e.hit).length, 'miss') })
  c.step('Compare the two rows', 'Both miss: the size is to blame, C for capacity. Only the real cache misses: the sets are to blame, X for conflict. More ways cure X, only more lines cure C.', [panel(4)], { result: `${n('first')} first, ${n('capacity')} capacity, ${n('conflict')} conflict` })
  return c.done()
}
