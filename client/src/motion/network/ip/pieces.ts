/*
  Fragments seen as numbers: the formula for how many, one header read backwards, and what the headers cost on a slow
  link. The cuts themselves are drawn in addressing.ts. Everything is worked out by ../rules/ip.ts.
*/
import { net, type HeaderPanel, type LinePanel, type NetLesson, type Panel, type Seg, type UnitPanel } from '../picture.ts'
import { fragment, type Piece } from '../rules/ip.ts'

const n = (x: number) => x.toLocaleString('en-US')
const tex = (x: number) => String(x)
const formula = (lines: [string, string][]): Panel => ({ id: 'sum', kind: 'formula', lines: lines.map(([id, t]) => ({ id, tex: t })) })
const whole = (data: number, header: number): Piece => ({ start: 0, data, more: false, header })

/** How the number of fragments comes about, one term at a time. */
export function countLesson(total: number, mtu: number, header = 20): NetLesson {
  const D = total - header, room = mtu - header, s = Math.floor(room / 8) * 8
  if (!Number.isInteger(total) || D < 1 || total > 65535) throw new Error(`Choose a packet of ${header + 1} to 65,535 bytes.`)
  if (s < 8) throw new Error('The MTU needs room for the header and 8 bytes.')
  const ps = fragment(whole(D, header), mtu)
  if (ps.length > 14) throw new Error(`That makes ${ps.length} pieces. Choose numbers that make at most 14.`)
  const line = (upto: number, from = 0): LinePanel => ({ id: 'line', kind: 'line', max: D, rows: [{ id: 'all', name: `Data: ${n(D)} bytes`, bars: [{ id: 'all', from: 0, to: D, label: n(D), tone: 'seen' }] }, { id: 'cut', name: 'Pieces', bars: ps.slice(0, upto).map((p, i) => ({ id: `p${i}`, from: p.start, to: p.start + p.data, label: n(p.data), tag: '', tone: i >= from ? 'now' as const : undefined })) }] })
  const fD: [string, string] = ['d', String.raw`D = ${tex(total)} - ${header} = ${tex(D)}`]
  const fR: [string, string] = ['r', String.raw`M - H = ${tex(mtu)} - ${header} = ${tex(room)}`]
  const fS: [string, string] = ['s', String.raw`s = 8 \lfloor ${tex(room)}/8 \rfloor = ${tex(s)}`]
  const l = net('How many fragments?')
  l.step('Take the header off', 'D is the data. The old header is not cut: every piece gets a new one.', [line(0), formula([['d', String.raw`D = ${tex(total)} - \now{${header}} = ${tex(D)}`]])])
  l.step('Room in one piece', 'The MTU M counts the header H as well. So this much data fits behind a header.', [line(0), formula([fD, ['r', String.raw`M - H = ${tex(mtu)} - \now{${header}} = ${tex(room)}`]])])
  if (ps.length === 1) return l.step('It fits', 'D is not larger than the room. Nothing is cut.', [line(1), formula([fD, fR, ['n', String.raw`n = 1`]])], { result: '1 fragment' }).done()
  l.step(room % 8 ? 'Down to a multiple of 8' : 'A multiple of 8', `The next piece must say where it starts, and the offset counts in steps of 8 bytes. So a piece that is followed by another holds ${n(s)} bytes.`, [line(1), formula([fD, fR, ['s', String.raw`s = 8 \lfloor ${tex(room)}/\now{8} \rfloor = ${tex(s)}`]])])
  l.step('The last piece may use the whole room', `Nothing starts after it, so no multiple of 8 is needed. Take away what the last piece can hold: ${n(room)}.`, [line(ps.length, ps.length - 1), formula([fS, ['c', String.raw`D - \now{${tex(room)}} = ${tex(D - room)}`]])])
  const before = Math.ceil((D - room) / s)
  l.step('Count the pieces before it', `${n(D - room)} bytes in pieces of ${n(s)}: round up to ${before}. Then add the last one.`, [line(ps.length), formula([['n', String.raw`n = 1 + \lceil ${tex(D - room)} / ${tex(s)} \rceil = 1 + \now{${before}} = ${1 + before}`]])], { result: `${ps.length} fragments` })
  const quick = Math.ceil(D / s)
  l.step('The quick formula', quick === ps.length ? 'Exams use D / s, rounded up. Here it gives the same number.' : `D / s rounded up gives ${quick}: one too many. The last piece may hold up to ${room - s} bytes more than s.`, [line(ps.length), formula([['n', String.raw`n = 1 + \left\lceil \frac{D - (M - H)}{s} \right\rceil = ${ps.length}`], ['q', String.raw`\lceil D/s \rceil = \lceil ${tex(D)}/${tex(s)} \rceil = ${quick}`]])], { result: quick === ps.length ? `${ps.length} fragments, both ways` : `${ps.length}, not ${quick}` })
  return l.done()
}

/** One fragment's header, read backwards. */
export function readLesson(hlen: number, total: number, offset: number, more: boolean): NetLesson {
  const header = hlen * 4, data = total - header, first = offset * 8, last = first + data - 1
  if (hlen < 5 || hlen > 15 || data < 1) throw new Error('HLEN is 5 to 15, and the packet must be longer than its header.')
  if (more && data % 8) throw new Error(`A piece with MF = 1 holds a multiple of 8 bytes, and ${n(data)} is none.`)
  const where = !offset && !more ? 'the whole datagram' : !offset ? 'the first piece' : more ? 'a middle piece' : 'the last piece'
  const head = (...hot: string[]): HeaderPanel => ({ id: 'header', kind: 'header', layer: 'network', fields: [{ id: 'version', name: 'Version', short: 'Ver', bits: 4, value: '4' }, { id: 'hlen', name: 'HLEN', bits: 4, value: `${hlen}` }, { id: 'tos', name: 'Service', bits: 8, value: '0' }, { id: 'total', name: 'Total length', bits: 16, value: n(total) }, { id: 'id', name: 'Identification', bits: 16, value: '7,238' }, { id: 'flags', name: 'Flags', short: 'F', bits: 3, value: more ? 'MF' : '0' }, { id: 'offset', name: 'Fragment offset', short: 'Offset', bits: 13, value: n(offset) }].map((f) => ({ ...f, tone: hot.includes(f.id) ? 'now' as const : undefined })) })
  const done: [string, string][] = []
  const l = net('Reading one fragment')
  const step = (title: string, why: string, field: string, key: string, t: string, plain: string, result?: string) => {
    l.step(title, why, [head(field), formula([...done, [key, t]])], result ? { result } : {})
    done.push([key, plain])
  }
  step('Which piece is it?', `MF is ${more ? 1 : 0}: ${more ? 'more pieces follow' : 'nothing follows'}. The offset is ${n(offset)}: ${offset ? 'something came before' : 'nothing came before'}.`, 'flags', 'w', String.raw`\text{MF} = \now{${more ? 1 : 0}},\ \text{offset} = ${offset}`, String.raw`\text{MF} = ${more ? 1 : 0},\ \text{offset} = ${offset}`, where)
  step('How long is the header?', 'HLEN counts words of 4 bytes. Only when it is 5 the header has 20 bytes.', 'hlen', 'h', String.raw`H = \now{${hlen}} \times 4 = ${header}`, String.raw`H = ${header}`)
  step('How much data?', 'Total length counts bytes, and the header is part of it.', 'total', 'd', String.raw`\text{data} = \now{${total}} - ${header} = ${data}`, String.raw`\text{data} = ${data}`)
  step('First byte', 'The offset counts steps of 8 bytes from the start of the first datagram’s data. Counting begins at 0.', 'offset', 'f', String.raw`\text{first} = \now{${offset}} \times 8 = ${first}`, String.raw`\text{first} = ${first}`)
  l.step('Last byte', `The first one is counted too, so subtract 1.`, [head(), formula([...done.slice(1), ['l', String.raw`\text{last} = ${first} + ${data} - \now{1} = ${last}`]])], { result: `${where}, bytes ${n(first)} to ${n(last)}` })
  return l.done()
}

/** One application message in a TCP segment, cut for a narrow network: what the slow link really carries. */
export function costLesson(app: number, mtu: number, kbps: number, tcp = 20, header = 20): NetLesson {
  const seg = app + tcp, ps = fragment(whole(seg, header), mtu), wire = seg + ps.length * header
  if (ps.length > 6) throw new Error(`That makes ${ps.length} pieces. Choose numbers that make at most 6.`)
  const units = (upto: number, hot: boolean): UnitPanel => ({
    id: 'units', kind: 'unit',
    rows: upto === 0 ? [{ id: 'w', name: 'Before', segs: [{ id: 'ip', layer: 'network', name: 'IP', note: `${header} B`, size: header }, { id: 'tcp', layer: 'transport', name: 'TCP', note: `${tcp} B`, size: tcp }, { id: 'data', layer: 'app', name: 'Data', note: `${app} B`, size: app }] }]
      : ps.slice(0, upto).map((p, i) => ({ id: `r${i}`, name: `Piece ${i + 1}`, segs: [{ id: `ip${i}`, layer: 'network' as const, name: 'IP', note: `${header} B`, size: header, tone: hot ? 'now' as const : undefined }, ...(i === 0 ? [{ id: 'tcp', layer: 'transport' as const, name: 'TCP', note: `${tcp} B`, size: tcp }] : []), { id: `data${i}`, layer: 'app' as const, name: 'Data', note: `${p.data - (i === 0 ? tcp : 0)} B`, size: p.data - (i === 0 ? tcp : 0) }].filter((x) => x.size > 0) as Seg[] })),
  })
  if (tcp >= ps[0].data) throw new Error('The TCP header must fit into the first piece.')
  const l = net('What the headers cost')
  const rate = Math.round((kbps * app * 10) / wire) / 10
  l.step('One message, one segment', `${app} bytes of data and ${tcp} of TCP header: ${seg} bytes for IP to carry.`, [units(0, false), formula([['s', String.raw`${app} + ${tcp} = ${seg}`]])])
  l.step(`Cut for an MTU of ${n(mtu)}`, `Room for ${Math.floor((mtu - header) / 8) * 8} bytes: ${ps.map((p) => p.data).join(' + ')} = ${seg}. The TCP header is only in the first piece.`, [units(ps.length, false), formula([['s', String.raw`${app} + ${tcp} = ${seg}`], ['n', String.raw`n = ${ps.length}`]])])
  l.step('Every piece pays a header', `The routers behind do not join the pieces. So all ${ps.length} headers travel to the target.`, [units(ps.length, true), formula([['w', String.raw`${seg} + \now{${ps.length} \times ${header}} = ${wire}`]])], { result: `${wire} bytes on the slow link` })
  l.step('Only the data counts', `In the time of ${wire} bytes, ${app} useful ones arrive. The share times the rate of the slowest link is what the program sees.`, [units(ps.length, false), formula([['w', String.raw`${seg} + ${ps.length} \times ${header} = ${wire}`], ['r', String.raw`\tfrac{${app}}{${wire}} \times ${kbps} = \now{${rate}}`]])], { result: `${rate} kbps for the program` })
  return l.done()
}
