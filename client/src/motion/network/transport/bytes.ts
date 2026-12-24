/*
  Figures of the byte stream: writes that become segments, numbers that count bytes, what the ACK says after a hole, and a header read
  from its hex dump. Everything is worked out here from the sizes and numbers of the figure.
*/
import { view, type View } from '../../compiler/view.ts'
import { net, type Bar, type BitsPanel, type HeaderPanel, type LinePanel, type Panel, type TablePanel, type Tone } from '../picture.ts'

const now = (on: boolean): Tone | undefined => (on ? 'now' : undefined)
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/* ----------------------------------------------------- writes and segments */

/** The program's writes run together into one stream; TCP cuts it by its own rule. */
export const pieces: View = view<{ writes: number[]; mss?: number }>({
  problems: (d) => (d.writes?.length ? [] : ['no writes']),
  controls: (d) => [
    { kind: 'number', key: 'first', label: 'First write, bytes', min: 100, max: 1500, step: 100, value: d.writes[0] },
    { kind: 'choice', key: 'mss', label: 'MSS', options: [['536', '536'], ['1000', '1000'], ['1460', '1460']], value: String(d.mss ?? 1000) },
  ],
  make: (d, input) => {
    const writes = [Number(input.first ?? d.writes[0]), ...d.writes.slice(1)]
    const mss = Number(input.mss ?? d.mss ?? 1000)
    const total = writes.reduce((a, b) => a + b, 0)
    const cut: [number, number][] = []
    for (let a = 0; a < total; a += mss) cut.push([a, Math.min(total, a + mss)])
    let at = 0
    const w: Bar[] = writes.map((n, i) => ({ id: `w${i}`, from: at, to: (at += n), label: `${n} bytes`, tag: n / total < 0.2 ? '' : String(n) }))
    const line = (k: number, segs: number, read = false): LinePanel => ({
      kind: 'line', id: 'line', max: total, ticks: [{ at: 0, label: '0' }, { at: total, label: String(total) }],
      rows: [
        { id: 'writes', name: 'Writes', bars: w.map((b) => ({ ...b, tone: k === 0 ? 'now' : undefined })) },
        { id: 'stream', name: 'Stream', bars: k > 0 ? [{ id: 'all', from: 0, to: total, label: `${total} bytes, no borders`, tag: String(total), tone: now(k === 1 && segs === 0) }] : [] },
        { id: 'segments', name: 'Segments', bars: cut.slice(0, segs).map(([a, z], i) => ({ id: `s${i}`, from: a, to: z, label: `${z - a} bytes`, tag: (z - a) / total < 0.2 ? '' : String(z - a), tone: now(i === segs - 1 && !read) })) },
        { id: 'read', name: 'Read', bars: read ? [{ id: 'r', from: 0, to: total, label: `${total} bytes, no borders`, tag: String(total), tone: 'now' }] : [] },
      ],
    })
    const n = net('A stream of bytes')
    n.step(`The program writes ${plural(writes.length, 'time')}`, 'It may hand over as much as it likes, in pieces of any size. TCP sets no limit for a write.', [line(0, 0)])
    n.step('The borders are forgotten', 'TCP puts the bytes one behind the other. Nothing in the stream says where one write ended and the next one began.', [line(1, 0)])
    cut.forEach(([a, z], i) =>
      n.step(i === 0 ? `Cut after ${z} bytes` : z === total && z - a < mss ? `The rest: ${z - a} bytes` : `Another ${z - a} bytes`,
        i === 0 ? `A segment holds at most MSS = ${mss} bytes of data. That number comes from the link, not from the program.` : z === total && z - a < mss ? 'The last segment takes what is left. It need not be full.' : `This segment does not care that a write may end inside it.`, [line(1, i + 1)]))
    n.step('The reader gets a stream too', `On the other side the bytes come out in the same order. How the reader takes them is its own affair: one read of ${total}, or many small ones. The writes cannot be seen any more.`, [line(1, cut.length, true)], { result: `${plural(writes.length, 'write')}, ${plural(cut.length, 'segment')}` })
    return n.done()
  },
})

/** What is left of a packet for data: the MTU without the two headers. */
export const mssView: View = view<{ mtu?: number }>({
  controls: (d) => [{ kind: 'number', key: 'mtu', label: 'MTU, bytes', min: 576, max: 9000, step: 4, value: d.mtu ?? 1500 }],
  make: (d, input) => {
    const mtu = Number(input.mtu ?? d.mtu ?? 1500)
    const ip = { id: 'ip', layer: 'network' as const, name: 'IP', note: '20 B', size: 1 }
    const tcp = { id: 'tcp', layer: 'transport' as const, name: 'TCP', note: '20 B', size: 1 }
    const panels = (k: number, ...tex: string[]): Panel[] => [
      {
        kind: 'unit', id: 'u',
        rows: [
          { id: 'mtu', name: 'What the link takes', segs: [{ id: 'all', layer: 'link', name: 'MTU', note: `${mtu} B`, size: 6, tone: now(k === 0) }] },
          ...(k > 0 ? [{ id: 'ip', name: 'IP packet', segs: [{ ...ip, tone: now(k === 1) }, { id: 'rest', layer: 'network' as const, name: 'left', note: `${mtu - 20} B`, size: 5 }] }] : []),
          ...(k > 1 ? [{ id: 'tcp', name: 'TCP segment in it', segs: [ip, { ...tcp, tone: now(k === 2) }, { id: 'data', layer: 'app' as const, name: 'data', note: `${mtu - 40} B`, size: 4, tone: now(k === 3) }] }] : []),
        ],
      },
      { kind: 'formula', id: 'f', beside: true, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) },
    ]
    const n = net('Where MSS comes from')
    n.step('The link sets the limit', `One frame carries at most ${mtu} bytes for the network layer. A packet that is larger would be cut into fragments.`, panels(0, String.raw`\text{MSS} = \now{\text{MTU}} - \,?`))
    n.step('IP takes 20 bytes', 'The smallest IPv4 header. It travels inside those bytes, not beside them.', panels(1, String.raw`\text{MSS} = \text{MTU} \now{- 20} - \,?`))
    n.step('TCP takes 20 more', 'Its header is also at least 20 bytes. Options would take their room from the data.', panels(2, String.raw`\text{MSS} = \text{MTU} - 20 \now{- 20}`))
    n.step('The rest is data', 'MSS counts data only: no header belongs to it. Each side names its MSS in its SYN.', panels(3, String.raw`\text{MSS} = \text{MTU} - 40`, String.raw`= ${mtu} - 40 = ${mtu - 40}`), { result: `MSS = ${mtu - 40} bytes` })
    return n.done()
  },
})

/* -------------------------------------------------- numbers count the bytes */

/** One segment after the other lies on the line of byte numbers; from the picture come ACK = SEQ + data and data = next SEQ − SEQ. */
export const count: View = view<{ first: number; sizes: number[] }>({
  problems: (d) => (d.sizes?.length === 3 ? [] : ['give three sizes']),
  controls: (d) => [
    { kind: 'number', key: 'first', label: 'First byte has number', min: 0, max: 9000, step: 1, value: d.first },
    { kind: 'number', key: 'size', label: 'Bytes in the first segment', min: 50, max: 1000, step: 10, value: d.sizes[0] },
  ],
  make: (d, input) => {
    const first = Number(input.first ?? d.first)
    const sizes = [Number(input.size ?? d.sizes[0]), ...d.sizes.slice(1)]
    const total = sizes.reduce((a, b) => a + b, 0)
    let at = 0
    const segs = sizes.map((n) => ({ n, a: at, z: (at += n) }))
    const line = (k: number, hot: number, pointer?: number): LinePanel => ({
      kind: 'line', id: 'line', max: total,
      ticks: [{ at: 0, label: String(first) }, ...segs.slice(0, k).map((s) => ({ at: s.z, label: String(first + s.z) }))],
      rows: [{ id: 'sent', name: 'Sent', bars: segs.slice(0, k).map((s, i) => ({ id: `s${i}`, from: s.a, to: s.z, label: `${s.n} bytes`, tag: String(s.n), tone: now(i === hot) })) }],
      ...(pointer === undefined ? {} : { pointer: { at: pointer, label: `ACK ${first + pointer}` } }),
    })
    const table = (k: number, acked: number): TablePanel => ({
      kind: 'table', id: 't', beside: true, cols: ['Segment', 'SEQ', 'Data', 'Answer'],
      rows: segs.map((s, i) => ({ id: `s${i}`, cells: i < k ? [String(i + 1), String(first + s.a), String(s.n), i < acked ? `ACK ${first + s.z}` : ''] : ['', '', '', ''], tones: [undefined, now(i === k - 1 && acked < k), undefined, now(i === acked - 1 && acked === k)] })),
    })
    const f = (...tex: string[]): Panel => ({ kind: 'formula', id: 'f', beside: true, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) })
    const [s1, s2, s3] = segs
    const n = net('Every byte has a number')
    n.step(`SEQ is the number of the first byte`, `The first segment carries ${s1.n} bytes. The header names only the first of them: ${first}. The others follow by counting.`, [line(1, 0), table(1, 0), f(String.raw`\text{SEQ} = \now{${first}}`)])
    n.step('The last byte is one less than you think', `Counting from ${first}, ${s1.n} bytes end at ${first + s1.n - 1}. So the first number that is still free is ${first + s1.z}.`, [line(1, 0), table(1, 0), f(String.raw`\text{last} = ${first} + ${s1.n} \now{- 1} = ${first + s1.n - 1}`)])
    n.step('ACK names the next byte wanted', `The receiver asks for the first number it does not have. That is SEQ plus the bytes that came.`, [line(1, -1, s1.z), table(1, 1), f(String.raw`\text{ACK} = \text{SEQ} + \now{\text{data}}`, String.raw`= ${first} + ${s1.n} = ${first + s1.z}`)])
    n.step('The next segment begins there', `Its SEQ is ${first + s2.a}, the same number that the ACK named. Between two SEQ numbers lies the data of the first one.`, [line(2, 1), table(2, 1), f(String.raw`\text{data} = \now{\text{SEQ}_{\text{next}} - \text{SEQ}}`, String.raw`= ${first + s2.a} - ${first} = ${s1.n}`)])
    n.step('Segments of any size', `The third one starts at ${first + s3.a}. Numbers grow by bytes, never by 1 for a segment.`, [line(3, 2), table(3, 2), f(String.raw`\text{SEQ}_3 = ${first + s2.a} + ${s2.n} = ${first + s3.a}`)])
    n.step('One ACK can answer for all', `ACK ${first + total} says that everything before ${first + total} is here, all ${total} bytes.`, [line(3, -1, total), table(3, 3), f(String.raw`\text{ACK} = ${first} + ${total} = ${first + total}`)], { result: `ACK ${first + total}` })
    return n.done()
  },
})

/* ----------------------------------------------------------- after a hole */

export interface HoleData {
  first: number
  sizes: number[]
  /** Which one is lost, from 1; or several, which come again in this order. */
  lost: number | number[]
  /** The receiver names the blocks it holds behind the hole. */
  sack?: boolean
  fixed?: boolean
}
/** The receiver's side: what is here, what it answers, and the jump when the hole is closed. */
export const hole: View = view<HoleData>({
  problems: (d) => ([d.lost].flat().length && [d.lost].flat().every((k) => k >= 1 && k <= d.sizes?.length) ? [] : ['lost: a segment that exists']),
  controls: (d) => (d.fixed || Array.isArray(d.lost) ? [] : [{ kind: 'choice', key: 'lost', label: 'Lost is segment', options: d.sizes.map((_, i): [string, string] => [String(i + 1), String(i + 1)]), value: String(d.lost) }]),
  make: (d, input) => {
    const lost = (input.lost ? [Number(input.lost)] : [d.lost].flat()).map((k) => k - 1)
    const names = lost.map((k) => k + 1).join(' and ')
    const back = new Set<number>()
    let at = 0
    const segs = d.sizes.map((n) => ({ n, a: at, z: (at += n) }))
    const total = at
    const here = new Set<number>()
    const answers: { id: number; text: string; dup: boolean }[] = []
    const edge = () => {
      let k = 0
      while (here.has(k)) k++
      return k === segs.length ? total : segs[k].a
    }
    const blocks = () => {
      const out: [number, number][] = []
      for (const [k, s] of segs.entries()) if (here.has(k) && s.a >= edge()) {
        const end = out.at(-1)
        if (end?.[1] === s.a) end[1] = s.z
        else out.push([s.a, s.z])
      }
      return out
    }
    const N = (x: number) => String(d.first + x)
    const panels = (hot: number): Panel[] => [
      {
        kind: 'line', id: 'line', max: total, ticks: [{ at: 0, label: N(0) }, ...segs.map((s) => ({ at: s.z, label: N(s.z) }))],
        rows: [
          { id: 'sent', name: 'Sent', bars: segs.map((s, k) => ({ id: `s${k}`, from: s.a, to: s.z, label: String(k + 1), tone: lost.includes(k) && !back.has(k) ? 'gone' : undefined })) },
          { id: 'here', name: 'Received', bars: segs.flatMap((s, k): Bar[] => (here.has(k) ? [{ id: `h${k}`, from: s.a, to: s.z, label: String(k + 1), tone: k === hot ? 'now' : 'done' }] : [])) },
        ],
        pointer: { at: edge(), label: `ACK ${N(edge())}` },
      },
      { kind: 'table', id: 't', beside: true, cols: ['Arrives', 'Answer', ...(d.sack ? ['SACK'] : [])], rows: segs.map((_, i) => ({ id: `a${i}`, cells: answers[i] ? [String(answers[i].id), ...answers[i].text.split('|')] : ['', '', ...(d.sack ? [''] : [])], tone: i === answers.length - 1 ? ('now' as const) : undefined })) },
    ]
    const n = net('After a hole')
    n.step(lost.length > 1 ? `Segments ${names} are lost` : `Segment ${names} is lost`, `The sender has sent ${segs.length} segments. The receiver has nothing yet and wants byte ${N(0)}.`, panels(-1))
    const arrive = (k: number, again = false) => {
      const before = edge()
      if (again) back.add(k)
      here.add(k)
      const e = edge()
      const b = blocks()
      answers.push({ id: k + 1, text: `ACK ${N(e)}${d.sack ? `|${b.map(([a, z]) => `${N(a)}–${N(z)}`).join(', ') || '–'}` : ''}`, dup: e === before })
      const s = segs[k]
      if (again && e < total) return n.step(`One hole is closed: ACK ${N(e)}`, `Segment ${k + 1} came again. The ACK jumps over what was kept, and stops at the next hole.`, panels(k))
      if (again) return n.step(`${lost.length > 1 ? 'The last' : 'The'} hole is closed: ACK ${N(e)}`, k === segs.length - 1 ? `Segment ${k + 1} came again. It was the last one, so nothing stood behind it. No duplicate ACK ever told the sender: only its timer did.` : `Segment ${k + 1} came again. Everything behind it was kept, so the ACK jumps over all of it, not over ${s.n} bytes only.`, panels(k), { result: `ACK ${N(e)}` })
      if (e === before) return n.step(`Segment ${k + 1} arrives: still ACK ${N(e)}`, d.sack ? `The ACK stays at the hole. The SACK option adds what is here behind it: ${b.map(([a, z]) => `${N(a)} to ${N(z - 1)}`).join(' and ')}. The end that it writes is again the next number, ${N(b.at(-1)![1])}.` : `Bytes ${N(s.a)} to ${N(s.z - 1)} are kept, but they cannot be confirmed. ACK ${N(e)} would claim more if it moved: it means that nothing is missing before it.`, panels(k))
      n.step(`Segment ${k + 1} arrives: ACK ${N(e)}`, `No gap before it. The next byte wanted is ${N(e)}.`, panels(k))
    }
    segs.forEach((_, k) => !lost.includes(k) && arrive(k))
    lost.forEach((k) => arrive(k, true))
    return n.done()
  },
})

/* ------------------------------------------------------- a header in hex */

const FLAGS = ['URG', 'ACK', 'PSH', 'RST', 'SYN', 'FIN']
/** The fields of a TCP header, read from its bytes. */
export function readHeader(hex: string) {
  const b = hex.trim().split(/\s+/).map((x) => parseInt(x, 16))
  const n = (at: number, len: number) => b.slice(at, at + len).reduce((a, x) => a * 256 + x, 0)
  const words = b[12] >> 4
  return {
    bytes: b, from: n(0, 2), to: n(2, 2), seq: n(4, 4), ack: n(8, 4), words, length: words * 4,
    flags: FLAGS.filter((_, i) => b[13] & (32 >> i)), window: n(14, 2), checksum: n(16, 2), urgent: n(18, 2), data: b.length - words * 4,
  }
}
export const dump: View = view<{ dumps: { name: string; hex: string }[] }>({
  problems: (d) => (d.dumps ?? []).flatMap((x) => { const h = readHeader(x.hex); return h.bytes.length < 20 || h.bytes.some(Number.isNaN) || h.data < 0 ? [`${x.name}: not a TCP header`] : [] }),
  controls: (d) => (d.dumps.length > 1 ? [{ kind: 'choice', key: 'which', label: 'Segment', options: d.dumps.map((x, i): [string, string] => [String(i), x.name]), value: '0' }] : []),
  make: (d, input) => {
    const { hex } = d.dumps[Number(input.which ?? 0)]
    const h = readHeader(hex)
    const raw = hex.trim().split(/\s+/)
    const order = ['from', 'to', 'seq', 'ack', 'hlen', 'flags', 'window', 'sum', 'urg'] as const
    type F = (typeof order)[number]
    const place: Record<F, [number, number]> = { from: [0, 2], to: [2, 4], seq: [4, 8], ack: [8, 12], hlen: [12, 13], flags: [13, 14], window: [14, 16], sum: [16, 18], urg: [18, 20] }
    const value: Record<F, string> = { from: String(h.from), to: String(h.to), seq: String(h.seq), ack: String(h.ack), hlen: String(h.words), flags: h.flags.join(' '), window: String(h.window), sum: `0x${raw[16]}${raw[17]}`, urg: String(h.urgent) }
    const name: Record<F, [string, string, number]> = { from: ['Source port', 'Source', 16], to: ['Destination port', 'Dest.', 16], seq: ['Sequence number', 'SEQ', 32], ack: ['Acknowledgement number', 'ACK number', 32], hlen: ['Length', 'HLEN', 4], flags: ['Flags', 'Flags', 6], window: ['Window', 'Window', 16], sum: ['Checksum', 'Checksum', 16], urg: ['Urgent pointer', 'Urgent', 16] }
    const seen = new Set<F>()
    const panels = (...hot: F[]): Panel[] => {
      hot.forEach((f) => seen.add(f))
      const lit = (i: number) => hot.some((f) => i >= place[f][0] && i < place[f][1])
      const bits: BitsPanel = {
        kind: 'bits', id: 'hex', title: 'The bytes',
        rows: Array.from({ length: Math.ceil(h.length / 4) }, (_, r) => ({ id: `r${r}`, name: String(r * 4), cells: raw.slice(r * 4, r * 4 + 4).map((v, c) => ({ v, tone: lit(r * 4 + c) ? ('now' as const) : [...seen].some((f) => r * 4 + c >= place[f][0] && r * 4 + c < place[f][1]) ? ('done' as const) : undefined })) })),
      }
      const field = (f: F) => ({ id: f, name: name[f][0], short: name[f][1], bits: name[f][2], value: seen.has(f) ? value[f] : undefined, tone: now(hot.includes(f)) })
      const header: HeaderPanel = {
        kind: 'header', id: 'h', layer: 'transport', title: 'What they mean',
        fields: [field('from'), field('to'), field('seq'), field('ack'), field('hlen'), { id: 'rest', name: 'Reserved', short: '', bits: 6 }, field('flags'), field('window'), field('sum'), field('urg'), ...(h.words > 5 ? [{ id: 'opt', name: 'Options', bits: (h.words - 5) * 32, value: raw.slice(20, h.length).join(' ') }] : [])],
      }
      return [bits, header]
    }
    const n = net('Reading a header')
    const p = (a: number, z: number) => raw.slice(a, z).join('')
    n.step('Bytes 0 to 3: the ports', `Two bytes each. 0x${p(0, 2)} = ${h.from} and 0x${p(2, 4)} = ${h.to}. The IP header has the addresses, so this one needs none.`, panels('from', 'to'))
    n.step('Bytes 4 to 7: the sequence number', `0x${p(4, 8)} = ${h.seq}. ${h.flags.includes('SYN') ? 'With SYN set, this is the first number of this side.' : 'It is the number of the first data byte behind this header.'}`, panels('seq'))
    n.step('Bytes 8 to 11: the ACK number', h.flags.includes('ACK') ? `0x${p(8, 12)} = ${h.ack}. All bytes of the other side up to ${h.ack - 1} have arrived.` : 'The field is always there. Without the ACK flag nobody reads it.', panels('ack'))
    n.step('The first 4 bits of byte 12: the length', `The digit is ${h.words}. It counts words of 4 bytes: ${h.words} × 4 = ${h.length} bytes of header. ${h.words === 5 ? 'That is the smallest one: no options.' : `${h.length - 20} bytes of options stand at the end.`}`, panels('hlen'))
    n.step('The last 6 bits of byte 13: the flags', `0x${p(13, 14)} = ${b8(h.bytes[13])}. From the left the last six are URG, ACK, PSH, RST, SYN, FIN. Set: ${h.flags.join(' and ')}.`, panels('flags'))
    n.step('Bytes 14 and 15: the window', `0x${p(14, 16)} = ${h.window} bytes. So much room has this side for data that comes to it.`, panels('window'))
    n.step('Bytes 16 to 19: checksum and urgent', `The checksum covers header, data and the addresses. The urgent pointer counts only with URG.`, panels('sum', 'urg'), { result: `${h.length} bytes of header, flags ${h.flags.join(' and ')}` })
    return n.done()
  },
})
const b8 = (x: number) => x.toString(2).padStart(8, '0').replace(/(.{2})(.{6})/, '$1 $2')
