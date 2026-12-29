/* Chapter 9, storage: the disk, records in blocks, file organisations, the buffer. Worked out by ../rules/storage.ts. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type HardwareMark, type Page, type Tone } from '../picture.ts'
import { views as buffers } from '../storage/buffer.ts'
import { angle, head, HUB, PIVOT, radius } from '../storage/hardware.ts'
import { more, ms, num } from '../storage/say.ts'
import { access, asks, binary, blocksOf, buffer, compact, freeIn, intBytes, organise, perBlock, slotIn, slotOut, slotted, touches, type FileOp, type Org, type Policy, type Slotted } from '../rules/storage.ts'

const T = String.raw

interface Disk { seek: number; rpm: number; /** MB per second */ rate: number; /** bytes */ block: number }

/** A time in words a person can feel. */
function felt(seconds: number): string {
  for (const [name, size] of [['days', 86400], ['hours', 3600], ['minutes', 60]] as const) if (seconds >= size * 1.2) return `${Math.round(seconds / size)} ${name}`
  return more(Math.round(seconds), 'second')
}

const ORG: Record<Org, string> = { heap: 'Heap', sorted: 'Sorted', hash: 'Hashed' }

export const views: Views = {
  /** A booking is wanted: what the parts of a hard disk do for it. */
  disk: view<Disk & { row: number; neighbour: number }>({
    make: (d) => {
      const t = access(d)
      const n = db('A hard disk reads one block')
      const at = (track: number, away: number, marks: HardwareMark[] = [], lit = true): AnyPanel[] => [{ id: 'disk', kind: 'hardware', of: 'disk', head: track, away, marks: [...(lit ? [{ id: 's', track: 3, sector: true, tone: 'now' as const }] : []), ...marks] }]
      /** A place on the wanted track, by its angle from the hub. */
      const on = (deg: number): [number, number, number] => [HUB[0] + radius(3) * Math.cos((deg * Math.PI) / 180), HUB[1] + radius(3) * Math.sin((deg * Math.PI) / 180), 1.62]
      n.step(`Booking ${d.row} is wanted`, 'The database looks into memory first, which takes 100 nanoseconds. The row is not there. So this machine must work: discs that turn, and an arm that moves.', at(0, 0, [
        { id: 'p', name: 'platter', at: [2.4, 9.3, 1.62], to: [3, 7.6, 1.62] },
        { id: 'a', name: 'arm', at: [12.9, 5.2, 1.78], to: [(head(0)[0] + PIVOT[0]) / 2, (head(0)[1] + PIVOT[1]) / 2, 1.9] },
        { id: 'h', name: 'head', at: [7.6, 0.2, 1.62], to: [head(0)[0], head(0)[1], 1.8] },
      ], false))
      n.step('A track, and a sector on it', 'The data lies in circles on the platter: the tracks. Each track is cut into sectors. The bright piece holds our booking.', at(0, 235, [{ id: 't', name: 'track', at: [2.6, 9.2, 1.62], to: on(132) }]))
      n.step('The arm swings to the track', `This is the seek. The arm is a piece of metal, and it must stop exactly over the track. About ${ms(d.seek)} milliseconds.`, at(3, 130), { result: `${ms(d.seek)} ms` })
      n.step('The platter brings the sector', `The head cannot go to it. It waits until the sector comes round: half a turn on average, ${ms(t.wait)} ms at ${num(d.rpm)} turns a minute.`, at(3, 0), { result: `${ms(d.seek + t.wait)} ms` })
      n.step('The block passes under the head', `Now ${num(d.block)} bytes are read, in only ${ms(t.transfer)} ms. It is always a whole block: booking ${d.row} and 19 others.`, at(3, -24, [{ id: 'b', name: '20 bookings', at: [HUB[0] - 2, 1.2, 1.62], to: on(angle(3) + 30), tone: 'now' }]), { result: `${ms(t.total)} ms` })
      n.step(`Booking ${d.neighbour} is wanted next`, 'It came with the same block and still stands in memory. The disk has nothing to do.', at(3, -24), { result: '100 ns' })
      return n.done()
    },
  }),
  /** The same request to an SSD: no moving part, but its own rule for changes. */
  flash: view({
    make: () => {
      const n = db('An SSD reads one page')
      const board = (marks: HardwareMark[]): AnyPanel[] => [{ id: 'x', kind: 'hardware', of: 'ssd', marks }]
      const chip = (marks: HardwareMark[]): AnyPanel[] => [{ id: 'x', kind: 'hardware', of: 'flash', marks }]
      n.step('Nothing moves here', 'An SSD is a board with chips. The controller takes the request. The data lies in the flash chips.', board([
        { id: 'c', chip: 'controller', quiet: true, name: 'controller', at: [2.35, -0.1, 0.4] }, { id: 'f', chip: 'flash1', quiet: true, name: 'flash chips', at: [9.2, -0.1, 0.4] }, { id: 'g', chip: 'flash2', quiet: true },
      ]))
      n.step('Inside a flash chip', 'Pages lie on top of each other in blocks. A page has 4 to 16 KB. A real block has hundreds of pages, here there are six.', chip([
        { id: 'b', pages: [0, 0, 5], quiet: true, name: 'a block', at: [1.8, -0.2, -0.4] }, { id: 'p', pages: [3, 2, 2], name: 'a page', at: [11.2, -0.2, -0.4], tone: 'now' },
      ]))
      n.step('Read a page', 'The controller turns the address into a chip, a block and a page. There is no arm to move and nothing to wait for.', chip([{ id: 'p', pages: [1, 3, 3], tone: 'now' }]), { result: 'about 0.1 ms' })
      n.step('Read one far away', 'Another block, the same time. So scattered pages cost far less here than on a hard disk.', chip([{ id: 'p', pages: [3, 5, 5], tone: 'now' }]), { result: 'about 0.1 ms' })
      n.step('Change a page', 'A page cannot be written twice. The new version goes to a free page, and the old one only counts as deleted.', chip([
        { id: 'old', pages: [1, 3, 3], tone: 'gone', name: 'old', at: [4.9, -0.2, -0.4] }, { id: 'new', pages: [2, 0, 0], tone: 'done', name: 'new', at: [8, -0.2, -0.4] },
      ]))
      n.step('Erase a block', 'Old pages are cleared later, and only a whole block at a time. The controller first copies away what is still needed.', chip([{ id: 'b', pages: [1, 0, 5], tone: 'bad', name: 'erased as a whole', at: [4.9, -0.2, -0.4] }]), { result: 'a few ms' })
      return n.done()
    },
  }),
  /** One access of a disk: the arm, the turn, the block. */
  access: view<Disk>({
    controls: (d) => [
      { kind: 'number', key: 'seek', label: 'Seek, ms', min: 1, max: 15, value: d.seek },
      { kind: 'number', key: 'rpm', label: 'Turns per minute', min: 5400, max: 15000, step: 600, value: d.rpm },
    ],
    make: (d, input) => {
      const o = { ...d, seek: Number(input.seek ?? d.seek), rpm: Number(input.rpm ?? d.rpm) }
      const t = access(o)
      const n = db('One access of a disk')
      const at = (head: number, away: number, now: number, tone: Tone | undefined, lines: [string, string][]): AnyPanel[] => [
        { id: 'disk', kind: 'hardware', of: 'disk', head, away: away * 360, marks: [{ id: 's', track: 3, sector: true, tone }] },
        {
          id: 'time', kind: 'lanes', title: 'The clock, in ms', rows: [{ id: 'd', name: '' }], span: Math.ceil(t.total * 1.05), now,
          bars: [
            { id: 'seek', row: 'd', from: 0, to: o.seek, name: 'seek', tone: now > 0 && now <= o.seek ? 'now' : 'seen' },
            { id: 'wait', row: 'd', from: o.seek, to: o.seek + t.wait, name: 'wait', tone: now > o.seek && now < t.total ? 'now' : 'seen' },
            { id: 'copy', row: 'd', from: o.seek + t.wait, to: t.total, tone: 'now' },
          ],
        },
        ...(lines.length ? [{ id: 'sum', kind: 'formula' as const, lines: lines.map(([id, tex]) => ({ id, tex })) }] : []),
      ]
      const S: [string, string] = ['s', T`T_{seek} = ${ms(o.seek)}`]
      const W: [string, string] = ['w', T`T_{wait} = \tfrac12 \cdot \tfrac{60000}{${o.rpm}} = ${ms(t.wait)}`]
      const C: [string, string] = ['c', T`T_{copy} = \tfrac{${o.block}\,\text{B}}{${o.rate}\,\text{MB/s}} = ${ms(t.transfer)}`]
      n.step('The block is elsewhere', 'The head stands over one track. The wanted block is the bright sector on another track, somewhere on the turning platter.', at(1, 0.75, 0, undefined, []))
      n.step('The arm moves: seek', `The arm swings to the right track. That is a mechanical movement: ${ms(o.seek)} ms on average.`, at(3, 0.5, o.seek, undefined, [S]))
      n.step('The platter turns: wait', `Now the head waits until the block comes round. With luck it is there at once, without luck a full turn is needed. On average it is half a turn: ${ms(t.wait)} ms.`, at(3, 0, o.seek + t.wait, 'now', [S, W]))
      n.step('The block passes: copy', `Only now data flows, and ${num(o.block)} bytes are through in ${ms(t.transfer)} ms. The bar is so thin that you hardly see it.`, at(3, -0.03, t.total, 'now', [S, W, C]), { result: `${ms(t.total)} ms in all` })
      n.step('Almost all of it is waiting', `Of ${ms(t.total)} ms, only ${ms((t.transfer / t.total) * 100)}% moves data. So a disk never hands out one byte: once it is there, it gives a whole block.`, at(3, -0.03, t.total, 'now', [['t', T`T = T_{seek} + T_{wait} + T_{copy}`], ['v', T`= ${ms(o.seek)} + ${ms(t.wait)} + ${ms(t.transfer)} = \now{${ms(t.total)}\ \text{ms}}`]]), { result: `${ms(t.total)} ms for one block` })
      return n.done()
    },
  }),
  /** Many blocks: scattered over the disk, or one after another. */
  sequential: view<Disk & { n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Blocks', min: 2, max: 10, value: d.n }],
    make: (d, input) => {
      const k = Number(input.n ?? d.n)
      const t = access(d)
      const first = d.seek + t.wait
      const [apart, along] = [k * t.total, first + k * t.transfer]
      const n = db('Scattered or in a row')
      const at = (now: number, done: boolean): AnyPanel[] => [
        {
          id: 'time', kind: 'lanes', title: 'The clock, in ms', span: Math.ceil(apart), now,
          rows: [{ id: 'a', name: 'scattered' }, { id: 'b', name: 'in a row' }],
          bars: [
            ...Array.from({ length: k }, (_, i) => [{ id: `w${i}`, row: 'a', from: i * t.total, to: i * t.total + first, name: 'seek, wait', short: `${i + 1}`, tone: 'seen' as const }, { id: `c${i}`, row: 'a', from: i * t.total + first, to: (i + 1) * t.total, tone: 'now' as const }]).flat(),
            { id: 'w', row: 'b', from: 0, to: first, name: 'seek, wait', short: '1', tone: 'seen' }, { id: 'c', row: 'b', from: first, to: along, tone: 'now' },
          ],
        },
        ...(done ? [{ id: 'sum', kind: 'formula' as const, lines: [{ id: 'a', tex: T`${k}\,(T_{seek} + T_{wait} + T_{copy}) = ${ms(apart)}` }, { id: 'b', tex: T`T_{seek} + T_{wait} + ${k}\,T_{copy} = \now{${ms(along)}}` }] }] : []),
      ]
      n.step('The first block costs the same', 'In both cases the arm must move and the platter must turn once.', at(t.total, false))
      n.step(`The other ${k - 1} are there already`, 'In a row, the next block passes under the head right after the first one. The arm does not move. The scattered blocks need a new seek and a new wait each.', at(Math.min(apart, 2 * t.total), false), { result: `in a row: ${ms(along)} ms` })
      n.step('The scattered ones arrive', `${more(k, 'block')} scattered take ${ms(apart)} ms, in a row ${ms(along)} ms. The seek and the wait are paid once in place of ${k} times.`, at(apart, true), { result: `${ms(apart / along)} times as long` })
      return n.done()
    },
  }),
  /** Memory, SSD, disk: the same request, in times a person can feel. */
  ladder: view<{ rows: { name: string; ns: number }[] }>({
    make: (d) => {
      const n = db('If memory took one second')
      const unit = (ns: number) => (ns >= 1e6 ? `${ns / 1e6} ms` : ns >= 1000 ? `${ns / 1000} µs` : `${ns} ns`)
      const at = (k: number): AnyPanel[] => [{ id: 't', kind: 'table', cols: ['Place', 'One access', 'As if'], rows: d.rows.slice(0, k + 1).map((r, i) => ({ id: r.name, cells: [r.name, unit(r.ns), felt(r.ns / d.rows[0].ns)], tone: i === k ? 'now' : undefined })) }]
      d.rows.forEach((r, i) => n.step(i ? `${r.name}: ${felt(r.ns / d.rows[0].ns)}` : `${r.name}: we call it one second`, i ? `It is ${num(Math.round(r.ns / d.rows[0].ns))} times slower than memory. While one block comes, the processor could look into memory that many times.` : 'Nobody can feel a nanosecond. So stretch the clock: one look into memory shall take one second.', at(i)))
      return n.done()
    },
  }),
  /** A number as text and as an integer. */
  values: view<{ digits: number; signed: boolean }>({
    controls: (d) => [{ kind: 'number', key: 'digits', label: 'Digits', min: 1, max: 10, value: d.digits }, { kind: 'choice', key: 'signed', label: 'Sign', options: [['yes', 'with a sign'], ['no', 'without']], value: d.signed ? 'yes' : 'no' }],
    make: (d, input) => {
      const k = Number(input.digits ?? d.digits)
      const signed = (input.signed ?? (d.signed ? 'yes' : 'no')) === 'yes'
      const chars = k + (signed ? 1 : 0)
      const need = intBytes(k, signed)
      const most = 10 ** k - 1
      const n = db('A number in two forms')
      const at = (c: number, b: number, tone?: Tone): AnyPanel[] => [{ id: 'b', kind: 'bits', rows: [
        { id: 'text', name: 'as text', cells: Array.from({ length: c }, (_, i) => ({ id: `c${i}`, v: signed && c > k ? (i ? '9' : '−') : '9', tone: tone ? undefined : 'now' as const })) },
        { id: 'int', name: 'as integer', cells: Array.from({ length: b }, (_, i) => ({ id: `i${i}`, v: `b${i + 1}`, tone })) },
      ] }]
      n.step('Digit by digit', `Written as text, each digit is one character, and a character takes one byte: ${more(k, 'byte')}.`, at(k, 0), { result: more(k, 'byte') })
      if (signed) n.step('The sign is a character too', 'The number may be negative, so one more place must be kept for the sign.', at(chars, 0), { result: more(chars, 'byte') })
      for (const b of [1, 2, 4, 8].filter((x) => x <= need)) {
        const top = 2 ** (8 * b - (signed ? 1 : 0)) - 1
        n.step(`${more(b, 'byte')}: up to ${num(top)}`, b < need ? `As an integer the bits count. But the largest value here is ${num(most)}, and that does not fit in ${more(b, 'byte')}.` : `The largest value here is ${num(most)}, and it fits. So ${more(b, 'byte')} hold every value.`, at(chars, b, b < need ? 'bad' : 'now'), { result: b < need ? 'too small' : more(b, 'byte') })
      }
      const save = ((chars - need) / chars) * 100
      n.step('Compare', `${more(chars, 'byte')} as text, ${need} as an integer. The change is measured against the text form.`, at(chars, need, 'done'), { result: save >= 0 ? `${ms(save)}% saved` : `${ms(-save)}% more` })
      return n.done()
    },
  }),
  /** The columns of one row as bytes: every column at its full width, or only the bytes that are used. */
  record: view<{ cols: { name: string; max: number; used?: number }[]; mark: number }>({
    controls: () => [{ kind: 'choice', key: 'form', label: 'Length', options: [['fixed', 'fixed'], ['free', 'as long as needed']], value: 'fixed' }],
    make: (d, input) => {
      const free = input.form === 'free'
      const extra = free ? d.mark * d.cols.filter((c) => c.used !== undefined).length : 0
      const width = (c: (typeof d.cols)[number]) => (free ? (c.used ?? c.max) : c.max)
      const all = d.cols.reduce((a, c) => a + c.max, 0)
      const n = db('One row as bytes')
      const starts = d.cols.map((_, i) => extra + d.cols.slice(0, i).reduce((a, c) => a + width(c), 0))
      const total = extra + d.cols.reduce((a, c) => a + width(c), 0)
      const at = (k: number, now = k - 1): AnyPanel[] => [
        { id: 'l', kind: 'line', max: all, ticks: [{ at: 0, label: '0' }, { at: all, label: `${all} B` }], rows: [{ id: 'r', name: '', bars: [
          ...(extra ? [{ id: 'marks', from: 0, to: extra, label: 'lengths', tag: '', tone: 'done' as const }] : []),
          ...d.cols.slice(0, k).map((c, i) => ({ id: c.name, from: starts[i], to: starts[i] + width(c), label: c.name, tag: '', tone: i === now ? ('now' as const) : ('seen' as const) })),
        ] }] },
        { id: 't', kind: 'table', cols: ['Column', 'Begins at', 'Bytes'], rows: d.cols.slice(0, k).map((c, i) => ({ id: c.name, cells: [c.name, `${starts[i]}`, `${width(c)}`], tone: i === now ? 'now' : undefined })) },
      ]
      d.cols.forEach((c, i) => n.step(`${c.name}: ${more(width(c), 'byte')}`, c.used === undefined ? 'This column needs the same room in every row.' : free ? `Only the letters that are there are stored. A mark of ${more(d.mark, 'byte')} at the front says how many.` : `The longest value may have ${c.max} letters, so ${c.max} bytes are kept, although this one has ${c.used}.`, at(i + 1), { result: `${starts[i] + width(c)} bytes so far` }))
      n.step(`${total} bytes for this row`, free ? 'The row is short, but the next row will have another length. Where a column begins must be worked out for each row.' : 'Every row has this length, so each column always begins at the same place. The price is the empty room.', at(d.cols.length, -1), { result: more(total, 'byte') })
      return n.done()
    },
  }),
  /** Records go into a block until the next one does not fit. */
  fill: view<{ block: number; record: number; n: number; spanned?: boolean }>({
    controls: (d) => [{ kind: 'number', key: 'record', label: 'Record, bytes', min: 60, max: Math.floor(d.block / 2), step: 20, value: d.record }, { kind: 'choice', key: 'spanned', label: 'A record that does not fit', options: [['no', 'goes to the next block'], ['yes', 'is cut']], value: d.spanned ? 'yes' : 'no' }],
    make: (d, input) => {
      const r = Number(input.record ?? d.record)
      const spanned = (input.spanned ?? (d.spanned ? 'yes' : 'no')) === 'yes'
      const per = perBlock(d.block, r)
      const left = d.block - per * r
      const cut = spanned && left > 0
      const n = db('Records drop into a block')
      const at = (k: number, end: 'open' | 'test' | 'free' | 'cut', lines: string[] = []): AnyPanel[] => {
        const bar = (i: number, from: number, to: number, id = `r${i}`) => ({ id, from, to, label: `Record ${i + 1}`, tag: to - from > d.block * 0.12 ? `${i + 1}` : '', tone: i === k - 1 && end !== 'free' ? ('now' as const) : ('done' as const) })
        const one = Array.from({ length: Math.min(k, per) }, (_, i) => bar(i, i * r, (i + 1) * r))
        const two = end === 'cut' ? [bar(per, per * r, d.block)] : end !== 'open' && left ? [{ id: 'free', from: per * r, to: d.block, label: `${left} free`, tag: left > d.block * 0.12 ? `${left}` : '', tone: end === 'test' ? ('bad' as const) : ('gone' as const) }] : []
        const next = end === 'cut' ? [bar(per, 0, r - left, 'rest')] : end === 'free' ? [bar(per, 0, r)] : []
        return [
          { id: 'l', kind: 'line', max: d.block, rows: [{ id: 'b1', name: 'Block 1', bars: [...one, ...two] }, { id: 'b2', name: 'Block 2', bars: next }], ticks: [{ at: 0, label: '0' }, { at: d.block, label: `${d.block} B` }] },
          ...(lines.length ? [{ id: 'f', kind: 'formula' as const, lines: lines.map((tex, i) => ({ id: `l${i}`, tex })) }] : []),
        ]
      }
      const shown = Math.min(per, 3)
      for (let k = 1; k <= shown; k++) n.step(k === 1 ? 'The first record' : k === shown && per > shown ? `And so on: ${per} records` : `Record ${k}`, k === 1 ? `It takes ${r} of the ${d.block} bytes.` : `${(k === shown ? per : k) * r} bytes are used now.`, at(k === shown ? per : k, 'open'), { result: `${(k === shown ? per : k) * r} of ${d.block} B` })
      const f = cut ? T`\text{blocks} = \lceil \tfrac{${d.n} \cdot ${r}}{${d.block}} \rceil = ${blocksOf(d.n, r, d.block, true)}` : T`b = \lceil \tfrac{n}{\text{bfr}} \rceil = \lceil \tfrac{${d.n}}{${per}} \rceil = ${blocksOf(d.n, r, d.block)}`
      if (left) n.step(`${left} bytes are left`, `The next record needs ${r} bytes. It does not fit in one piece.`, at(per, 'test'), { result: `${left} B left` })
      if (cut) {
        n.step('The record is cut', `${left} bytes stand here, the other ${r - left} at the beginning of the next block. Nothing is wasted, but reading this record takes two blocks.`, at(per + 1, 'cut'))
        n.step(`${num(d.n)} records`, 'All bytes stand one after another, so the total is divided by the size of a block, and a part of a block counts as a block.', at(per + 1, 'cut', [f]), { result: more(blocksOf(d.n, r, d.block, true), 'block') })
      } else {
        n.step(left ? 'It goes to the next block' : 'The block is full', left ? `The ${left} bytes stay empty in every block. So a block holds ${per} records: round down.` : `Here nothing is left over. A block holds exactly ${per} records.`, at(per + 1, 'free', [T`\text{bfr} = \lfloor \tfrac{B}{R} \rfloor = \lfloor \tfrac{${d.block}}{${r}} \rfloor = \now{${per}}`]), { result: `bfr = ${per}` })
        n.step(`${num(d.n)} records`, `Every ${per} records need a block. The last block may be nearly empty, but it is a block: round up.`, at(per + 1, 'free', [T`\text{bfr} = \lfloor \tfrac{${d.block}}{${r}} \rfloor = ${per}`, f]), { result: more(blocksOf(d.n, r, d.block), 'block') })
      }
      return n.done()
    },
  }),
  /** A slotted page: "+Asha 60" puts a record in, "-1" deletes slot 1, "press" closes the holes. */
  slotted: view<{ size: number; head: number; slot: number; ops: string[] }>({
    problems: (d) => d.ops.filter((o) => !/^(\+\w+ \d+|-\d+|press)$/.test(o)).map((o) => `“${o}” is no operation`),
    make: (d) => {
      let p = slotted(d.size, d.head, d.slot)
      const n = db('Inside a page')
      const at = (now?: number): AnyPanel[] => {
        const slots = p.slots.map((_, i) => ({ id: `s${i}`, from: p.head + i * p.slot, to: p.head + (i + 1) * p.slot, label: `${i}`, tag: '', tone: i === now ? ('now' as const) : ('seen' as const) }))
        const end = p.head + p.slots.length * p.slot
        return [
          { id: 'page', kind: 'line', max: p.size, rows: [{ id: 'p', name: '', bars: [
            { id: 'head', from: 0, to: p.head, label: 'head', tag: '', tone: 'done' }, ...slots,
            ...(p.low > end ? [{ id: 'free', from: end, to: p.low, label: `${p.low - end} B free`, tag: 'free', tone: 'gone' as const }] : []),
            ...p.slots.flatMap((s, i) => (s.at === undefined ? [] : [{ id: s.name, from: s.at, to: s.at + s.size, label: s.name, tag: '', tone: i === now ? ('now' as const) : ('done' as const) }])),
          ] }], ticks: [{ at: 0, label: '0' }, { at: p.size, label: `${p.size} B` }] },
          { id: 'slots', kind: 'table', cols: ['Slot', 'Begins at', 'Bytes'], rows: p.slots.map((s, i) => ({ id: `s${i}`, cells: [`${i}`, s.at === undefined ? 'empty' : `${s.at}`, s.at === undefined ? '' : `${s.size}`], tone: i === now ? 'now' : undefined })) },
        ]
      }
      const room = (q: Slotted) => `${freeIn(q)} B free in the middle`
      n.step('An empty page', 'The head of the page says how many slots there are and where the free space ends. Everything else is free.', at())
      for (const op of d.ops) {
        if (op === 'press') {
          p = compact(p)
          n.step('Push the records together', 'The records slide to the end of the page and the holes join the free space. Only the numbers in the slots change. No slot changes its own number.', at(), { result: room(p) })
        } else if (op[0] === '-') {
          const i = Number(op.slice(1))
          const name = p.slots[i].name
          p = slotOut(p, i)
          n.step(`${name} is deleted`, `Slot ${i} is marked empty, and a hole stays where the record was. Slot ${i} itself stays, so the slots behind it keep their numbers.`, at(i), { result: room(p) })
        } else {
          const [name, size] = [op.slice(1).split(' ')[0], Number(op.split(' ')[1])]
          const q = slotIn(p, name, size)
          if (q.slot < 0) n.step(`${name} does not fit`, `${size} bytes are asked for, and ${freeIn(p)} are free in one piece. The holes between the records do not help as they are.`, at(), { result: room(p) })
          else {
            const again = q.slot < p.slots.length
            p = q.page
            n.step(`${name}: ${size} bytes`, again ? `The empty slot ${q.slot} is used again. The record itself goes to the end of the free space.` : `The record goes to the end of the free space, and a new slot ${q.slot} at the front says where it begins.`, at(q.slot), { result: room(p) })
          }
        }
      }
      return n.done()
    },
  }),
  /** One operation on a heap, a sorted and a hashed file, block by block. */
  files: view<{ keys: number[]; per: number; find: number; range: [number, number]; add: number; op?: FileOp; org?: Org; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [
      { kind: 'choice', key: 'op', label: 'Do', options: [['scan', 'read all'], ['find', `find ${d.find}`], ['range', `${d.range[0]} to ${d.range[1]}`], ['insert', `insert ${d.add}`]], value: d.op ?? 'scan' },
      { kind: 'choice', key: 'org', label: 'File', options: [['heap', 'heap'], ['sorted', 'sorted'], ['hash', 'hashed']], value: d.org ?? 'heap' },
    ]),
    make: (d, input) => {
      const op = (input.op ?? d.op ?? 'scan') as FileOp
      const org = (input.org ?? d.org ?? 'heap') as Org
      const [a, b] = op === 'range' ? d.range : op === 'insert' ? [d.add, d.add] : [d.find, d.find]
      const blocks = organise(d.keys, d.per, org)
      const way = touches(blocks, org, op, a, b)
      const n = db(`${ORG[org]} file`)
      const wanted = (v: number) => (op === 'scan' ? true : op === 'range' ? v >= a && v <= b : v === a)
      const at = (k: number): AnyPanel[] => {
        const now = way[k - 1]
        const seen = new Set(way.slice(0, k).map((t) => t.block))
        // An insert is written when its first block is written.
        const put = op === 'insert' && way.slice(0, k).some((t) => t.how === 'write')
        const here = put ? organise(org === 'heap' ? [...d.keys, a] : org === 'sorted' ? [...d.keys, a] : [...d.keys, a], d.per, org) : blocks
        const show = org === 'hash' && put ? blocks.map((x, i) => (i === a % blocks.length ? [...x, a] : x)) : here
        return [
          { id: 'p', kind: 'pages', size: d.per, places: [{ id: 'f', name: `${ORG[org]} file`, pages: show.map((x, i): Page => ({
            id: `b${i}`, name: org === 'hash' ? `rest ${i}` : `Block ${i + 1}`, tone: now?.block === i ? 'now' : seen.has(i) ? 'seen' : undefined,
            cells: x.map((v) => ({ id: `k${v}`, v, tone: seen.has(i) && op !== 'scan' && wanted(v) ? 'now' : undefined })),
          })) }] },
          { id: 't', kind: 'table', cols: ['Blocks', 'read', 'written'], rows: [{ id: 'n', cells: ['so far', `${way.slice(0, k).filter((t) => t.how === 'read').length}`, `${way.slice(0, k).filter((t) => t.how === 'write').length}`], tone: 'now' }] },
        ]
      }
      const starts: Record<Org, string> = {
        heap: 'The records stand in the order in which they came. Nothing says where a key is.', sorted: 'The records are sorted by their key, inside each block and from block to block.',
        hash: `The rest of key ÷ ${blocks.length} names the block. The blocks themselves are in no useful order.`,
      }
      n.step(`${ORG[org]}: ${op === 'scan' ? 'read all records' : op === 'find' ? `find ${a}` : op === 'range' ? `all keys from ${a} to ${b}` : `insert ${a}`}`, starts[org], at(0))
      const say: Record<string, string> = {
        look: op === 'range' ? 'A wanted key may stand in any block, so every block must be read.' : op === 'scan' ? 'A scan wants every record, so every block is read once.' : 'Not here. Nothing tells where to look, so go on.',
        half: 'The middle of what is left. The wanted key is not here, and the order says on which side it lies.', hit: org === 'hash' ? `${a} mod ${blocks.length} = ${a % blocks.length}: only this block can hold it.` : op === 'range' || op === 'insert' ? 'This is where the search ends.' : 'Here it is.',
        on: 'The file is sorted, so the next keys stand in the next block.', end: op === 'insert' && org === 'heap' ? 'A heap puts a new record where there is room: at the end.' : 'The block is changed and goes back to the disk.', shift: 'To keep the order, the records behind the new one move along by one place, block after block.',
      }
      way.forEach((t, i) => n.step(`${t.how === 'read' ? 'Read' : 'Write'} ${org === 'hash' ? `the block for rest ${t.block}` : `block ${t.block + 1}`}`, t.how === 'write' && t.why === 'end' ? 'The changed block goes back to the disk.' : say[t.why], at(i + 1), { result: `${more(i + 1, 'access', 'accesses')}` }))
      return n.done()
    },
  }),
  /** The same four operations as numbers, for a file of any size. */
  costs: view<{ blocks: number }>({
    controls: (d) => [{ kind: 'number', key: 'b', label: 'Blocks in the file', min: 10, max: 500000, step: 10, value: d.blocks }],
    make: (d, input) => {
      const b = Number(input.b ?? d.blocks)
      const g = Math.ceil(Math.log2(b))
      const rows: [string, string, string, string][] = [['read all', num(b), num(b), num(b)], ['find one', num(b / 2), num(g), '1'], ['a range', num(b), `${g} + more`, num(b)], ['insert', '2', `${g} + ${num(b)}`, '2']]
      const why = ['Every record is wanted, so every block is read. No order and no hash function can change that.', 'A heap is read until the key turns up: half of it on average. The sorted file is halved again and again. Hashing goes straight to one block.',
        'Only the sorted file has neighbours beside each other: find the first one, then read on.', 'A heap and a hashed file change one block: read it, write it. The sorted file must move records to make room: about half of the blocks, each read and written.']
      const n = db(`A file of ${num(b)} blocks`)
      rows.forEach((r, i) => n.step(r[0][0].toUpperCase() + r[0].slice(1), why[i], [{ id: 't', kind: 'table', cols: ['', 'Heap', 'Sorted', 'Hashed'], rows: rows.slice(0, i + 1).map((x, k) => ({ id: x[0], cells: x, tone: k === i ? 'now' : undefined })) }]))
      return n.done()
    },
  }),
  /** Binary search over the blocks of a sorted file. */
  binary: view<{ blocks: number; per: number; step: number; key: number }>({
    controls: (d) => [{ kind: 'number', key: 'key', label: 'Find', min: 1, max: d.blocks * d.per * d.step, value: d.key }],
    make: (d, input) => {
      const key = Number(input.key ?? d.key)
      const file = Array.from({ length: d.blocks }, (_, b) => Array.from({ length: d.per }, (__, i) => (b * d.per + i + 1) * d.step))
      const { reads, found } = binary(file, key)
      const n = db(`Find ${key}`)
      const at = (lo: number, hi: number, now?: number, end?: boolean): AnyPanel[] => [{ id: 'p', kind: 'pages', size: d.per, places: [{ id: 'f', name: 'Sorted file', pages: file.map((x, i) => ({ id: `b${i}`, tone: i === now ? 'now' as const : i < lo || i > hi ? 'gone' as const : undefined, cells: x.map((v, k) => ({ id: `k${k}`, v, tone: end && i === now && v === key ? 'now' as const : i !== now && (i < lo || i > hi) ? undefined : undefined })) })) }] }]
      n.step(`${d.blocks} blocks, all possible`, 'The whole file is sorted. One look into the middle tells which half cannot hold the key.', at(0, d.blocks - 1), { result: `${d.blocks} blocks left` })
      reads.forEach((r, i) => {
        const x = file[r.block]
        const side = key < x[0] ? 'before' : key > x.at(-1)! ? 'behind' : ''
        const left = side === 'before' ? r.block - r.lo : r.hi - r.block
        n.step(`Read ${i + 1}: ${x[0]} to ${x.at(-1)}`, side ? `${key} lies ${side} these keys. This block and everything on its other side drop out.` : found ? 'The key lies in this block, and there it is.' : 'The key would have to stand in this block. It does not, so it is nowhere.', at(r.lo, r.hi, r.block, !side), { result: side ? (left ? `${more(left, 'block')} left` : 'nothing left') : found ? `found after ${more(i + 1, 'read')}` : `not there, after ${more(i + 1, 'read')}` })
      })
      return n.done()
    },
  }),
  ...buffers,
  /** A task on one of the figures above: the number is worked out, and a wrong answer is shown the way. */
  ask: view<{ ask: string; lines?: string[]; clue?: string; label: string; options: string[]; what: 'bfr' | 'blocks' | 'reads' | 'accesses' | 'free'; run: string; data: Record<string, unknown> }>({
    problems: (d) => (views[d.run]?.make ? [] : [`there is no view ${d.run}`]),
    task: (d) => {
      const x = d.data as never as { block: number; record: number; n: number; spanned?: boolean; asks: string; frames: number; policy: Policy; keys: number[]; per: number; org: Org; op: FileOp; find: number; range: [number, number]; add: number }
      const right = String(
        d.what === 'bfr' ? perBlock(x.block, x.record) : d.what === 'free' ? x.block - perBlock(x.block, x.record) * x.record : d.what === 'blocks' ? blocksOf(x.n, x.record, x.block, x.spanned)
          : d.what === 'reads' ? buffer(asks(x.asks), x.frames, x.policy).reads : touches(organise(x.keys, x.per, x.org), x.org, x.op, ...((x.op === 'range' ? x.range : x.op === 'insert' ? [x.add] : [x.find]) as [number])).length,
      )
      return {
        ask: d.ask, lines: d.lines, clue: d.clue, gaps: [{ key: 'x', label: d.label, options: d.options }], answer: { x: right },
        check: (g) => (g.x === right ? { ok: true, say: `Yes, ${right}.` } : { ok: false, say: 'Not yet. Watch it happen.', show: views[d.run].make!(d.data, {}) }),
      }
    },
  }),
}
