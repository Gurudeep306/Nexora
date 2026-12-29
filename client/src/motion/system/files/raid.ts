/* Four drives as one. The reader lets drives die, puts in new ones, and writes a byte; every byte that is shown again was worked out. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type BlocksPanel, type NetLesson, type PicksPanel, type SharedPanel, type Tone } from '../picture.ts'
import { DRIVES, fill, known, layout, trips, type Cell, type Level } from '../rules/raid.ts'

/** 0 to 3: that drive dies. n: new drives. a, b, …: byte 0, 1, … is written. */
export interface Told { bytes: string[]; go: string; level: Level }
const MOST = 14
export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'level', label: 'RAID', options: [['0', '0'], ['10', '10'], ['4', '4'], ['5', '5'], ['6', '6']], value: d.level },
  { kind: 'tap', key: 'go', label: 'What happens', options: [d.go, '', '02', '01', '0n', 'a'], value: d.go },
]
const hex = (v: number) => v.toString(16).toUpperCase().padStart(2, '0')
const bits = (v: number | null) => (v === null ? '????????' : v.toString(2).padStart(8, '0'))
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const ABOUT: Record<Level, string> = {
  '0': 'The bytes are spread over all four drives. That is fast, and nothing is kept twice.',
  '10': 'Drives 1 and 2 hold the same, and so do drives 3 and 4.',
  '4': 'Drive 4 holds the parity P: the XOR of the three bytes beside it.',
  '5': 'Each row has a parity byte P, the XOR of the other three. It lies on another drive in each row.',
  '6': 'Each row has two sums: P is the plain XOR, Q is worked out in another way. So there are two equations for each row.',
}
const LIVES: Record<Level, string> = { '0': 'no drive may die', '10': 'one of each pair may die', '4': 'any one drive may die', '5': 'any one drive may die', '6': 'any two drives may die' }

export function tell(d: Told, input: Input): NetLesson {
  const level = input.level as Level
  const cells = layout(level)
  const size = cells.filter((x) => x.kind === 'data').length
  const letter = (i: number) => String.fromCharCode(97 + i)
  let data = d.bytes.slice(0, size).map((x) => parseInt(x, 16))
  let dead: number[] = []
  let look = 0
  const c = system('Four drives as one')
  let done = ''
  const show = (o: { hide?: boolean; lit?: (x: Cell) => Tone | undefined } = {}): [BlocksPanel, SharedPanel, PicksPanel] => {
    const bytes = fill(cells, data)
    const now = known(cells, bytes, dead)
    const lost = now.some((v, k) => v === null && cells[k].kind !== 'copy')
    const set = (m: string) => (done.length < MOST ? { key: 'go', value: done + m } : undefined)
    const tag = (x: Cell) => (x.kind === 'p' ? 'P' : x.kind === 'q' ? 'Q' : `D${x.i}`)
    return [
      {
        id: 'set', kind: 'blocks',
        heads: Array.from({ length: DRIVES }, (_, i) => ({ id: `d${i}`, name: `Drive ${i + 1}`, tone: dead.includes(i) ? ('bad' as const) : undefined, tap: dead.includes(i) || !set('x') ? undefined : { label: `Drive ${i + 1} dies`, set: set(String(i))! } })),
        cells: cells.map((x, k) => {
          const gone = dead.includes(x.drive)
          const v = gone && o.hide ? null : now[k]
          return { id: `c${x.row}${x.drive}`, no: tag(x), name: v === null ? (o.hide ? undefined : '??') : hex(v), tone: o.lit?.(x) ?? (gone ? (v === null && !o.hide ? 'bad' : 'gone') : x.kind === 'data' ? undefined : 'seen'), tap: x.kind === 'data' && !dead.length && set('x') ? { label: `Write D${x.i}`, set: set(letter(x.i))! } : undefined }
        }),
      },
      {
        id: 'row', kind: 'shared', title: `Row ${look + 1}, bit by bit`,
        cells: cells.filter((x) => x.row === look).map((x) => { const k = cells.indexOf(x); const gone = dead.includes(x.drive); return { id: `b${x.drive}`, name: tag(x), note: `drive ${x.drive + 1}`, v: bits(gone && o.hide ? null : now[k]), tone: o.lit?.(x) ?? (gone ? (now[k] === null || o.hide ? ('bad' as const) : ('now' as const)) : undefined), own: x.kind !== 'data' } }),
      },
      {
        id: 'do', kind: 'picks',
        rows: [
          { id: 'n', name: 'Put in new drives', say: !dead.length ? 'none has died' : lost ? 'they stay empty, only a backup helps' : 'and work everything out again', tone: dead.length && !lost ? undefined : 'gone', set: dead.length && !lost ? set('n') : undefined },
          { id: 'room', name: 'Room for data', say: LIVES[level], v: `${size} of ${cells.length}` },
        ],
      },
    ]
  }
  c.step(`RAID ${level}: four drives, ${size} bytes of data`, `${ABOUT[level]} Tap the name of a drive to let it die, or a byte to write it.`, show())
  let result = `Room for ${size} of ${cells.length} bytes`
  for (const m of [...input.go].slice(0, MOST)) {
    if (/[0-3]/.test(m)) {
      const x = Number(m)
      if (dead.includes(x)) continue
      done += m
      dead = [...dead, x]
      look = 0
      const names = and(dead.map((i) => String(i + 1)))
      c.step(`Drive ${x + 1} dies`, dead.length > 1 ? `Now drives ${names} are gone. Is there still enough to know everything?` : 'Everything on it is gone. Is it really gone?', show({ hide: true }))
      const now = known(cells, fill(cells, data), dead)
      const lost = cells.filter((x2, k) => now[k] === null && x2.kind === 'data').length
      const row = cells.filter((y) => y.row === 0 && dead.includes(y.drive))
      if (lost) {
        const bad = cells.findIndex((y, k) => now[k] === null && y.kind === 'data')
        look = cells[bad].row
        result = `${lost} of ${size} bytes are lost`
        c.step(`${lost} bytes are lost`, level === '0' ? 'Nothing was kept twice, so nothing can be worked out. With four drives this happens four times as often as with one.' : level === '10' ? 'Both drives of one pair are gone, and with them both copies.' : `One row has ${dead.length} unknown bytes, but only ${level === '6' ? 'two equations' : 'one equation'}. Many answers would fit.`, show(), { result })
      } else {
        result = `Drive${dead.length > 1 ? 's' : ''} ${names} dead, and nothing is lost`
        const y = row[0]
        c.step('Nothing is lost', level === '10' ? `The other drive of the pair has the same bytes. Reading goes on without a pause.` : dead.length > 1 ? 'Two unknown bytes in a row, and two equations, P and Q. Only one pair of bytes fits both.' : y.kind === 'data' ? 'In every place of a row the number of 1s is even. So the three bytes that are left give the missing one: it is their XOR.' : 'Here only a sum is missing. It is simply worked out once more.', show(), { result })
      }
    } else if (m === 'n') {
      const lost = known(cells, fill(cells, data), dead).some((v) => v === null)
      if (!dead.length || lost) continue
      done += m
      const back = dead
      dead = []
      look = 0
      result = 'All drives are whole again'
      const from = level === '10' ? 'from the other drive of the pair' : `from ${DRIVES - back.length} other drives`
      c.step(`New drive${back.length > 1 ? 's' : ''}: everything is written again`, `Each byte is worked out ${from}, row after row. With real drives this takes hours, and if ${level === '10' ? 'the other one of the pair' : level === '6' ? 'too many others' : 'one more'} died in that time, data would be lost.`, show({ lit: (x) => (back.includes(x.drive) ? 'now' : undefined) }), { result })
    } else {
      const i = m.charCodeAt(0) - 97
      const x = cells.find((y) => y.kind === 'data' && y.i === i)
      if (!x || dead.length) continue
      done += m
      look = x.row
      const [read, write] = trips(level)
      const sums = (y: Cell) => y.row === x.row && (y === x || y.kind === 'p' || y.kind === 'q')
      if (read) c.step(`To write D${i}, first read`, `The old D${i} and the old ${level === '6' ? 'P and Q' : 'P'}: ${read} reads. New P = old P XOR old D${i} XOR new D${i}. The other data bytes are not needed.`, show({ lit: (y) => (sums(y) ? 'seen' : undefined) }))
      data = data.map((v, k) => (k === i ? (v + 0x5b) & 255 : v))
      result = `${read + write} trip${read + write > 1 ? 's' : ''} for one small write`
      c.step(`D${i} is written: ${write} write${write > 1 ? 's' : ''}`, level === '0' ? 'One byte, one drive. Nothing else has to change.' : level === '10' ? 'Both drives of the pair get it, at the same time.' : `D${i} and ${level === '6' ? 'both sums' : 'the parity'}. Together ${read + write} trips for one small change. This is the price of the parity.`, show({ lit: (y) => (level === '10' ? y.i === i && 'now' : sums(y) && 'now') || undefined }), { result })
    }
  }
  const out = c.done()
  if (out.frames.length === 1) out.frames[0].note.result = result
  if (input.go !== d.go) out.at = out.frames.length - 1
  return out
}
