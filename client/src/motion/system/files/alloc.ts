/* A disk with 32 blocks and one file on it, kept in four ways: every trip for reading one block, or for putting one in between. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type BlocksPanel, type NetLesson, type SharedPanel, type Tone } from '../picture.ts'
import { insert, read, type Trip, type Way } from '../rules/alloc.ts'

export interface Told { row: number[]; spread: number[]; list: number; free: number; others: number[]; k: number }
export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'way', label: 'The file is kept', options: [['row', 'in a row'], ['linked', 'linked'], ['fat', 'with a FAT'], ['index', 'with an index block']] },
  { kind: 'choice', key: 'does', label: 'What to do', options: [['read', 'read block k'], ['add', 'put a new one after k blocks']] },
  { kind: 'number', key: 'k', label: 'k', min: 1, max: 5, value: d.k },
  { kind: 'tap', key: 'to', label: 'The block to read', options: ['', '4'], value: '' },
]
const DISK = 32
const NAME: Record<Way, string> = { row: 'start and length', linked: 'first block', fat: 'first block', index: 'index block' }

export function tell(d: Told, input: Input): NetLesson {
  const way = input.way as Way
  const add = input.does === 'add'
  const places = way === 'row' ? d.row : d.spread
  const n = places.length
  // A tap on a block of the file asks for it.
  const tapped = !add && input.to !== '' && Number(input.to) < n ? Number(input.to) : null
  const k = tapped ?? Number(input.k)
  const done = add ? insert(way, places, k, d.list, d.free) : { trips: read(way, places, k, d.list), places }
  const c = system('Trips to the disk')
  const others = d.others.filter((b) => !places.includes(b) && !(way !== 'row' && b === d.free))
  // What lies in each block: the file's own by their numbers.
  const now = new Map<number, string>(places.map((b, i) => [b, String(i)]))
  let ends = places
  const show = (t: number, trip?: Trip): (BlocksPanel | SharedPanel)[] => {
    const read = done.trips.slice(0, t).filter((x) => x.does === 'read').map((x) => x.block)
    const tone = (b: number): Tone | undefined => (trip?.block === b ? 'now' : read.includes(b) ? 'seen' : others.includes(b) ? 'gone' : undefined)
    const known = way === 'index' && read.includes(d.list)
    const ways = way === 'linked' ? ends.slice(1).map((b, i) => ({ a: `b${ends[i]}`, b: `b${b}`, tone: read.includes(ends[i]) || trip?.block === ends[i] ? undefined : ('gone' as const) })) : undefined
    const grid: BlocksPanel = {
      id: 'disk', kind: 'blocks', title: 'The disk; x is another file. Tap a block of yours', per: [8, 8], ways,
      cells: Array.from({ length: DISK }, (_, b) => {
        const mine = now.get(b)
        const list = b === d.list && (way === 'index' || way === 'fat')
        const i = places.indexOf(b)
        return { id: `b${b}`, no: String(b), name: list ? (way === 'fat' ? 'FAT' : 'idx') : mine ?? (others.includes(b) ? 'x' : undefined), tone: tone(b), tap: !add && i >= 0 ? { label: `Read block ${i} of the file`, set: { key: 'to', value: String(i) } } : undefined }
      }),
    }
    const table = way === 'fat' || way === 'index'
    const lines: BlocksPanel | null = table ? {
      id: 'list', kind: 'blocks', title: way === 'fat' ? 'The FAT, in memory: which block comes after this one' : 'The list in the index block', per: add ? [7, 7] : [6, 6],
      cells: [...ends, ...Array<number | null>(add ? n + 1 - ends.length : 0).fill(null)].map((b, i) => ({ id: `l${i}`, no: b === null ? ' ' : way === 'fat' ? String(b) : String(i), name: b === null || (way === 'index' && !known) ? undefined : way === 'fat' ? String(ends[i + 1] ?? 'end') : String(b), tone: !add && i === k && (way === 'index' ? known : true) ? ('now' as const) : way === 'fat' && !add && i < k ? ('seen' as const) : undefined })),
    } : null
    const facts: SharedPanel = { id: 'rec', kind: 'shared', cells: [
      { id: 'fcb', name: 'record of the file', note: NAME[way], v: way === 'row' ? `${places[0]}, ${ends.length}` : String(way === 'index' ? d.list : places[0]) },
      { id: 'want', name: add ? 'new one after' : 'wanted', v: add ? `${k} blocks` : `block ${k}`, own: true },
      { id: 'n', name: 'trips to the disk', v: String(t), tone: trip ? 'now' : undefined },
    ] }
    return [grid, ...(lines ? [lines] : []), facts]
  }
  const first: Record<Way, string> = {
    row: `All six lie next to each other. The record holds the start, ${places[0]}, and the length.`,
    linked: `They lie anywhere. The record knows only the first one, ${places[0]}. Each block ends with the number of the next.`,
    fat: `They lie anywhere. All “next” numbers stand together in one table, and this table is in memory.`,
    index: `They lie anywhere. Block ${d.list} is the index block: it holds the list of all their numbers.`,
  }
  c.step(add ? `A new block is to come after the first ${k === 1 ? 'one' : k}` : `Where is block ${k} of the file?`, `${first[way]} The record itself is in memory already.`, show(0))
  done.trips.forEach((t, i) => {
    if (t.does === 'write') {
      if (t.file !== undefined && !(way === 'linked' && t.file === k - 1)) { if (way === 'row') now.set(t.block, t.file === k ? 'new' : String(t.file)); else now.set(t.block, 'new') }
      if (way !== 'row' && t.file === undefined) ends = done.places
      if (way === 'linked' && t.file === k - 1) ends = done.places
      if (way === 'row' && i === done.trips.length - 1) ends = done.places
    }
    const at = `Block ${t.block}`
    const say = ((): [string, string] => {
      if (t.file === undefined) return t.does === 'read' ? ['The list is read', `${at} is full of block numbers, not of data. Now every block of the file can be found, wherever it is.`] : [way === 'fat' ? 'The table is written back' : 'The list is written back', `The new number stands after ${k === 1 ? 'the first one' : `the first ${k}`}. Nothing of the old data was moved.`]
      if (add && way === 'row') return t.does === 'read' ? [`Block ${t.file} is read, to make room`, `Everything behind the new place must move one block to the right, the last one first.`] : t.file === k ? ['Now the new block has its place', `${2 * (n - k)} trips only for moving, and one for the new block. And this works only because block ${places[n - 1] + 1} was free.`] : [`It is written into block ${t.block}`, 'One read and one write for each block that moves.']
      if (add && way === 'linked' && t.does === 'write') return t.file === k ? [`The new block goes to ${t.block}`, `Any free block will do. It already holds the number of the one that comes after it${places[k] === undefined ? ': none' : `, ${places[k]}`}.`] : [`${at} gets a new “next”`, 'It is written once more, only because a few bytes at its end have changed. Nothing was moved.']
      if (add && t.does === 'write') return [`The new block goes to ${t.block}`, 'Any free block will do.']
      if (way === 'linked') return [t.file === k && !add ? `${at}: here it is` : `${at} is read for its last bytes`, t.file === k && !add ? `To reach block ${k}, all ${k} before it had to be read.` : `This is block ${t.file} of the file. ${ends[t.file + 1] === undefined ? 'It is the last one.' : `At its end stands where the next one is: ${ends[t.file + 1]}.`}`]
      return [`${at}: here it is`, way === 'row' ? `${places[0]} + ${k} = ${t.block}. One sum, one trip, for any block.` : way === 'fat' ? `The table was followed ${k} times from ${places[0]}, but in memory. That needs no trip.` : `Line ${k} of the list says ${t.block}. Two trips for any block.`]
    })()
    c.step(say[0], say[1], show(i + 1, t), { result: i === done.trips.length - 1 ? `${done.trips.length} trip${done.trips.length > 1 ? 's' : ''} to the disk` : undefined })
  })
  const out = c.done()
  // A tapped block is looked for at once.
  if (tapped !== null) out.on = true
  return out
}
