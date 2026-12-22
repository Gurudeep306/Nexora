/* Computer Networks: predicted question families. */
import { F, pool, k, code, tbl, range, sum, C, fx, frac, bin, rawFig, T, graphFig, circlePts } from '../lib.mjs'
const s = 'cn'
const dp1 = (v) => ({ v, dp: 1 })
const dp2 = (v) => ({ v, dp: 2 })
const dp3 = (v) => ({ v, dp: 3 })
const f2 = (v) => fx(v, 2)
/** 2000000 → "2 Mbps" (decimal prefixes). */
const rate = (b) => (b >= 1e9 ? `${fx(b / 1e9, 3)} Gbps` : b >= 1e6 ? `${fx(b / 1e6, 3)} Mbps` : b >= 1e3 ? `${fx(b / 1e3, 3)} kbps` : `${b} bps`)
const DEC = '($1\\text{k} = 10^3$, $1\\text{M} = 10^6$, $1\\text{G} = 10^9$)'
/** 2500000 → "2.5 \\times 10^{6}" */
const sci = (n) => { const e = Math.floor(Math.log10(n) + 1e-9); const m = fx(n / 10 ** e, 3); return e < 4 ? String(n) : m === '1' ? `10^{${e}}` : `${m} \\times 10^{${e}}` }
/* IPv4 addresses as plain numbers */
const ip = (n) => [24, 16, 8, 0].map((x) => Math.floor(n / 2 ** x) % 256).join('.')
const num = (a, b, c, d) => a * 2 ** 24 + b * 2 ** 16 + c * 256 + d
const size = (p) => 2 ** (32 - p)
const base = (a, p) => a - (a % size(p))
const cidr = (a, p) => `${ip(a)}/${p}`
const mask = (p) => ip(2 ** 32 - size(p))
const bits32 = (a) => a.toString(2).padStart(32, '0')
const NET = (r) => r.pick([() => num(10, r.int(0, 255), 0, 0), () => num(172, r.int(16, 31), 0, 0), () => num(r.int(192, 203), r.int(1, 250), 0, 0), () => num(r.int(128, 150), r.int(1, 250), 0, 0)])()
/** Hosts (squares) and routers (circles) in a row, with labels on the links. */
function pathFig(names, labels, title, gap = 130) {
  const w = 80 + gap * (names.length - 1)
  const o = []
  names.forEach((n, i) => {
    const x = 40 + i * gap
    const host = i === 0 || i === names.length - 1
    o.push(host ? `<rect x="${x - 22}" y="38" width="44" height="34"/>` : `<circle cx="${x}" cy="55" r="20"/>`, T(x, 61, n))
    if (i) o.push(`<line x1="${x - gap + (i === 1 ? 22 : 20)}" y1="55" x2="${x - (host ? 22 : 20)}" y2="55"/>`)
    if (i && labels[i - 1]) [].concat(labels[i - 1]).forEach((l, z) => o.push(T(x - gap / 2, z ? 84 : 42, l, 'font-size="13"')))
  })
  return rawFig(w, 100, title, o.join('\n'))
}

/* ── IPv4: fragmentation ── */
/** Cuts datagrams { off, len, mf } (payload bytes) for a link with this MTU. */
function cut(list, mtu, h = 20) {
  const out = []
  for (const d of list) {
    if (d.len + h <= mtu) { out.push(d); continue }
    const per = Math.floor((mtu - h) / 8) * 8
    let o = 0
    while (d.len - o > per) { out.push({ off: d.off + o, len: per, mf: 1 }); o += per }
    out.push({ off: d.off + o, len: d.len - o, mf: d.mf })
  }
  return out
}
/** True when the last piece would not fit between the 8-byte limit and the MTU: every method agrees. */
const clean = (list, mtu, h = 20) => list.every((d) => { const per = Math.floor((mtu - h) / 8) * 8; const last = d.len % per; return d.len + h <= mtu || (last > 0 && !(last + per <= mtu - h)) })
/** The same thing byte by byte, for checking. */
function byteCut(D, mtus, h = 20) {
  let fr = [Array.from({ length: D - h }, (_, i) => i)]
  for (const m of mtus) fr = fr.flatMap((b) => {
    if (b.length + h <= m) return [b]
    const o = []
    let c = []
    for (let i = 0; i < b.length; i += 8) {
      const u = b.slice(i, i + 8)
      if (c.length + u.length + h > m) { o.push(c); c = [] }
      c.push(...u)
    }
    o.push(c)
    return o
  })
  return fr
}
const fragRows = (l) => { const R_ = l.map((x, i) => [i + 1, x.len, x.len + 20, x.off / 8, x.mf]); return R_.length > 7 ? [...R_.slice(0, 4), ['…', '…', '…', '…', '…'], ...R_.slice(-2)] : R_ }
const FH = ['Fragment', 'Data bytes', 'Total length', 'Offset field', 'MF']
F({
  id: 'cn-frag-one', s, tp: 'ip', m: 2, w: 1.2, tpl: 'cn.frag', tags: ['fragmentation', 'mtu', 'fragment-offset'], basis: ['cse-2016-1-cs-53', 'cse-2018-cs-54', 'cse-2021-1-cs-45'],
  gen(r) {
    const h = r.pick([20, 20, 20, 24, 32])
    const D = r.int(24, 90) * 100 + r.pick([0, 20, 40, 60])
    const M = r.pick([520, 576, 620, 756, 820, 996, 1000, 1200, 1300, 1420, 1500])
    const whole = [{ off: 0, len: D - h, mf: 0 }]
    if (D < 2 * M || !clean(whole, M, h)) return this.gen(r)
    const fr = cut(whole, M, h)
    const n = fr.length
    const per = fr[0].len
    const j = r.int(3, n)
    const ask = r.pick(['n', 'last', 'off', 'offk', 'bytes'])
    if (ask === 'offk' && j === n) return this.gen(r)
    const [q, v, fin] = {
      n: ['The number of fragments created by the router is', n, `The router creates **${n}** fragments.`],
      last: ['The value of the Total Length field in the last fragment is', fr[n - 1].len + h, `Last fragment: $${fr[n - 1].len} + ${h} = ${fr[n - 1].len + h}$ bytes.`],
      off: ['The value in the Fragment Offset field of the last fragment is', fr[n - 1].off / 8, `The last fragment starts at data byte ${fr[n - 1].off}, so its offset field holds $${fr[n - 1].off}/8 = ${fr[n - 1].off / 8}$.`],
      offk: [`The value in the Fragment Offset field of fragment number ${j}, counting the first fragment as number 1, is`, fr[j - 1].off / 8, `Fragment ${j} starts at data byte $${j - 1} \\times ${per} = ${fr[j - 1].off}$, so its offset field holds $${fr[j - 1].off}/8 = ${fr[j - 1].off / 8}$.`],
      bytes: ['The total number of bytes that the router sends on this link for the datagram, counting IP headers and data only, is', D - h + n * h, `Every fragment carries its own header: $${D - h} + ${n} \\times ${h} = ${D - h + n * h}$ bytes.`],
    }[ask]
    return {
      t: `${r.pick([`An IPv4 datagram of total length ${D} bytes, including a header of ${h} bytes, reaches a router.`, `A host sends an IPv4 datagram of ${D} bytes in all, of which ${h} bytes are the header. It arrives at a router.`])} The router must forward it on a link whose maximum transmission unit (MTU) is ${M} bytes, and the DF bit is 0. Every fragment has a header of ${h} bytes, and every fragment except the last carries as much data as possible. ${q} ______.`,
      nat: v,
      ap: 'Take the header off, round the data that fits in one fragment down to a multiple of 8, then cut the data into pieces of that size.',
      con: ['IPv4 fragmentation', 'Offset in units of 8 bytes'],
      st: [
        ['Data in the datagram', `$${D} - ${h} = ${D - h}$ bytes of data have to be carried.`],
        ['Data in one fragment', `One fragment can hold $${M} - ${h} = ${M - h}$ bytes, but every fragment except the last must carry a multiple of 8. $\\lfloor ${M - h}/8 \\rfloor \\times 8 = ${per}$ bytes.`],
        ['Cut the data', `$\\lceil ${D - h}/${per} \\rceil = ${n}$ fragments; the last one carries $${D - h} - ${n - 1} \\times ${per} = ${fr[n - 1].len}$ bytes.\n\n${tbl(FH, fragRows(fr).map((x) => [x[0], x[1], x[1] === '…' ? '…' : x[1] + h, x[3], x[4]]))}`],
        ['Answer', fin],
      ],
      pit: ['The MTU includes the IP header. Take the header off before dividing.', 'The offset field counts blocks of 8 bytes, not bytes.'],
      chk: () => { const b = byteCut(D, [M], h); return { n: b.length, last: b.at(-1).length + h, off: b.at(-1)[0] / 8, offk: b[j - 1]?.[0] / 8, bytes: sum(b.map((x) => x.length + h)) }[ask] },
    }
  },
})
F({
  id: 'cn-frag-two', s, tp: 'ip', m: 2, w: 1.1, lv: 3, tpl: 'cn.frag', tags: ['fragmentation', 'mtu', 'ipv4'], basis: ['cse-2025-1-cs-47', 'cse-2024-1-cs-55', 'cse-2014-3-cs-28'],
  gen(r) {
    const D = r.int(30, 80) * 100 + r.pick([0, 20])
    const A = r.pick([1500, 1400, 1300, 1220, 2020, 1820])
    const B = r.pick([500, 520, 576, 620, 700, 820, 900, 1000])
    const w = [{ off: 0, len: D - 20, mf: 0 }]
    if (A <= B + 100 || D < A + 300 || !clean(w, A)) return this.gen(r)
    const f1 = cut(w, A)
    if (!clean(f1, B)) return this.gen(r)
    const f = cut(f1, B)
    const p1 = f1[0].len
    const p2 = Math.floor((B - 20) / 8) * 8
    const small = f.filter((x) => x.len < p2).length
    const ask = r.pick(['n', 'n', 'off', 'bytes', 'less'])
    const direct = Math.ceil((D - 20) / p2)
    const parts = cut([f1[0]], B).length
    const lastParts = cut([f1.at(-1)], B).length
    const [q, v, fin] = {
      n: ['The number of fragments delivered to the destination host is', f.length, `The destination receives **${f.length}** fragments.`],
      off: ['The value in the Fragment Offset field of the fragment with MF = 0 that reaches the destination host is', f.at(-1).off / 8, `The last fragment starts at data byte ${f.at(-1).off}: the offset field is $${f.at(-1).off}/8 = ${f.at(-1).off / 8}$.`],
      bytes: ['The total number of bytes, counting IP headers and data only, that arrive at the destination host is', D - 20 + 20 * f.length, `Data plus one header per fragment: $${D - 20} + ${f.length} \\times 20 = ${D - 20 + 20 * f.length}$ bytes.`],
      less: [`The number of fragments delivered to the destination host that carry fewer than ${p2} bytes of data is`, small, `Count the pieces smaller than ${p2} bytes in the table: **${small}**.`],
    }[ask]
    return {
      t: `A host S sends an IPv4 datagram of total length ${D} bytes, including a 20-byte header, to a host D through two routers R1 and R2, as shown in the figure. The MTU of each link, including the IP header, is written on it. Each router fragments a datagram only when it does not fit the next link, and fills every fragment except the last one of each cut as far as possible. The DF bit is 0 and every fragment has a 20-byte header. ${q} ______.`,
      fig: pathFig(['S', 'R1', 'R2', 'D'], ['MTU 9000', `MTU ${A}`, `MTU ${B}`], 'Host S joined to host D through routers R1 and R2, with the MTU of each link', 150),
      nat: v,
      ap: 'Fragment for the first small link, then fragment each of those pieces again for the second link. Pieces are never joined again before the destination.',
      con: ['IPv4 fragmentation', 'Reassembly only at the destination'],
      st: [
        ['At R1', `Data: $${D} - 20 = ${D - 20}$ bytes. One fragment holds $\\lfloor (${A}-20)/8 \\rfloor \\times 8 = ${p1}$ bytes, so R1 makes ${f1.length} fragments with ${f1.map((x) => x.len).join(', ')} bytes of data.`],
        ['At R2', `One fragment now holds $\\lfloor (${B}-20)/8 \\rfloor \\times 8 = ${p2}$ bytes. A full fragment of ${p1} bytes is cut into ${parts}; the last one, with ${f1.at(-1).len} bytes, ${lastParts === 1 ? 'passes unchanged' : `is cut into ${lastParts}`}. In all: $${f1.length - 1} \\times ${parts} + ${lastParts} = ${f.length}$.\n\n${tbl(FH, fragRows(f))}`],
        ['Answer', fin],
      ],
      pit: [direct !== f.length ? `Cutting the original data directly for the MTU of ${B} gives ${direct} pieces. That is wrong here, because R1 has already cut the data at other places.` : 'Do the two cuts one after the other. The total need not equal the count from a single cut for the smallest MTU.', 'The offset always counts from the start of the original datagram.'],
      chk: () => { const b = byteCut(D, [A, B]); return { n: b.length, off: b.at(-1)[0] / 8, bytes: sum(b.map((x) => x.length + 20)), less: b.filter((x) => x.length < p2).length }[ask] },
    }
  },
})
F({
  id: 'cn-frag-field', s, tp: 'ip', m: 1, w: 0.8, tpl: 'cn.frag', tags: ['fragmentation', 'fragment-offset', 'ipv4-header'], basis: ['cse-2013-cs-37', 'cse-2015-2-cs-52', 'cse-2025-2-cs-13'],
  gen(r) {
    const HL = r.pick([5, 5, 6, 8, 10])
    const data = 8 * r.int(20, 150)
    const L = data + 4 * HL
    const off = r.int(20, 700)
    const mf = r.pick([0, 1])
    const a = 8 * off
    const b = a + data - 1
    const given = `The header of an IPv4 fragment has HLEN = ${HL}, Total Length = ${L}, MF = ${mf} and Fragment Offset = ${off}.`
    const work = [['Header and data', `HLEN counts words of 4 bytes, so the header is $4 \\times ${HL} = ${4 * HL}$ bytes and the data is $${L} - ${4 * HL} = ${data}$ bytes.`], ['Position of the data', `The offset counts blocks of 8 bytes. First data byte: $8 \\times ${off} = ${a}$. Last data byte: $${a} + ${data} - 1 = ${b}$.`]]
    if (r.bool(0.45)) {
      const next = r.bool()
      return {
        t: `${given} The data bytes of the original datagram are numbered from 0. ${next ? 'The value that the Fragment Offset field has in the fragment carrying the data byte that comes just after this fragment is, assuming that byte exists and is the first of its fragment,' : 'The number of the last data byte carried by this fragment is'} ______.`.replace(given, next ? given.replace('MF = 0', 'MF = 1') : given),
        nat: next ? (b + 1) / 8 : b, ap: 'Turn HLEN into bytes by multiplying by 4 and the offset into bytes by multiplying by 8.', con: ['HLEN in 4-byte words', 'Offset in 8-byte blocks'],
        st: [...work, ['Answer', next ? `The next fragment starts at byte ${b + 1}, so its offset field is $${b + 1}/8 = ${(b + 1) / 8}$.` : `The last data byte is number **${b}**.`]],
        chk: () => { let z = off * 8; for (let i = 0; i < L - 4 * HL; i++) z++; return next ? z / 8 : z - 1 },
      }
    }
    const pos = mf ? 'more fragments follow' : 'this is the last fragment'
    const o = (x, y, p) => `Bytes ${x} to ${y}; ${p}`
    return {
      t: `${given} The data bytes of the original datagram are numbered from 0. Which one of the following gives the data bytes in this fragment and its place in the datagram?`,
      mcq: { c: [o(a, b, pos), `The data starts at $8 \\times ${off}$ and is ${data} bytes long. MF = ${mf} means that ${pos}.`], w: [[o(a, a + L - 1, pos), 'The Total Length includes the header, which carries no data of the datagram.'], [o(off, off + data - 1, pos), 'The offset was read in bytes. It counts blocks of 8 bytes.'], [o(a, b, mf ? 'this is the last fragment' : 'more fragments follow'), `The MF bit is read the wrong way round. MF = 1 means that more fragments follow.`]] },
      ap: 'Turn HLEN into bytes by multiplying by 4 and the offset into bytes by multiplying by 8. MF tells whether more fragments follow.', con: ['HLEN in 4-byte words', 'Offset in 8-byte blocks', 'MF bit'],
      st: [...work, ['The MF bit', `MF = ${mf}, so ${pos}.`]], chk: () => b - a + 1 + 4 * HL === L && a / 8 === off,
    }
  },
})
F({
  id: 'cn-frag-gap', s, tp: 'ip', m: 2, w: 0.7, lv: 3, tpl: 'cn.frag', tags: ['fragmentation', 'fragment-offset', 'mtu'], basis: ['cse-2015-2-cs-52', 'cse-2024-1-cs-55', 'cse-2025-1-cs-47'],
  gen(r) {
    const n = r.int(4, 6)
    const len = range(1, n).map((i) => (i === n ? r.int(30, 700) : 8 * r.int(25, 130)))
    let o = 0
    const fr = len.map((l, i) => { const x = { off: o, len: l, mf: i < n - 1 ? 1 : 0 }; o += l; return x })
    const lost = r.int(1, n - 2)
    const got = r.shuffle(fr.filter((_, i) => i !== lost))
    const L = fr[lost]
    const ask = r.pick(['miss', 'total', 'off'])
    const total = o + 20
    const v = { miss: L.len, total, off: L.off / 8 }[ask]
    const srt = [...got].sort((x, y) => x.off - y.off)
    return {
      t: `A destination host has received these fragments of one IPv4 datagram, in this order. Every header is 20 bytes long.\n\n${tbl(['Total Length', 'MF', 'Fragment Offset'], got.map((x) => [x.len + 20, x.mf, x.off / 8]))}\n\n${ask === 'total' ? 'The original datagram also had a 20-byte header. The total length of the original datagram, in bytes, is' : ask === 'miss' ? 'The number of data bytes of the original datagram that have not arrived yet is' : 'Exactly one fragment is still missing. The value in the Fragment Offset field of the missing fragment is'} ______.`,
      nat: v, ap: 'Sort the fragments by offset, turn each into a range of data bytes, and look for the gap. The fragment with MF = 0 fixes the end of the data.', con: ['Reassembly', 'Offset in 8-byte blocks', 'MF bit'],
      st: [
        ['Data range of each fragment', tbl(['Offset × 8', 'Data bytes', 'Covers bytes', 'MF'], srt.map((x) => [x.off, x.len, `${x.off} to ${x.off + x.len - 1}`, x.mf]))],
        ['Find the gap and the end', `The fragment with offset ${L.off / 8} is not there: bytes ${L.off} to ${L.off + L.len - 1} are missing, which is ${L.len} bytes. The fragment with MF = 0 ends at byte ${o - 1}, so the datagram has ${o} data bytes.`],
        ['Answer', { miss: `Missing data: **${L.len}** bytes.`, total: `$${o} + 20 = ${total}$ bytes.`, off: `The gap starts at byte ${L.off}: $${L.off}/8 = ${L.off / 8}$.` }[ask]],
      ],
      pit: ['The missing part does not hide the length: the fragment with MF = 0 gives it. The order of arrival does not matter.'],
      chk: () => { const seen = new Set(); let end = 0; for (const x of got) { for (let i = 0; i < x.len; i++) seen.add(x.off + i); if (!x.mf) end = x.off + x.len } let first = -1; let c = 0; for (let i = 0; i < end; i++) if (!seen.has(i)) { if (first < 0) first = i; c++ } return { miss: c, total: end + 20, off: first / 8 }[ask] },
    }
  },
})
pool({
  id: 'cn-pool-frag', s, tp: 'ip', m: 1, w: 0.7, tpl: 'cn.frag', tags: ['ipv4', 'fragmentation', 'mtu'], basis: ['cse-2024-2-cs-18', 'cse-2025-2-cs-13'],
  stem: 'Which of the following statements about fragmentation in IPv4 is/are TRUE?',
  idea: 'Any router may cut a datagram that is too long for the next link. Only the destination host joins the pieces, using Identification, offset and MF.',
  items: [
    ['A router may fragment a fragment again.', true, 'If the next link has a smaller MTU, a fragment is cut like any other datagram.'],
    ['Fragments are reassembled at the first router whose outgoing link has a larger MTU.', false, 'Reassembly takes place only at the destination host.'],
    ['Fragments of one datagram may reach the destination by different paths.', true, 'Each fragment is an independent datagram and is routed on its own.'],
    ['If one fragment is lost, the destination asks the last router to send that fragment again.', false, 'IP has no retransmission. The whole datagram is discarded after a timer ends.'],
    ['Every fragment except the last must carry a number of data bytes that is a multiple of 8.', true, 'The offset field can only describe starting positions that are multiples of 8.'],
    ['The offset field of the first fragment is always 0.', true, 'The first fragment starts at the first data byte of the datagram.'],
    ['MF = 0 with a non-zero offset marks the last fragment of a datagram.', true, 'No fragments follow it, and it does not start at byte 0.'],
    ['MF = 0 with offset 0 means that the first of several fragments has arrived.', false, 'Offset 0 with no more fragments means that the datagram is not fragmented.'],
    ['A router that sees DF = 1 on a datagram larger than the MTU of the next link fragments it and sets DF to 0.', false, 'DF forbids fragmentation, so the router discards the datagram.'],
    ['All fragments of one datagram carry the same value in the Identification field.', true, 'The destination uses this value to know which fragments belong together.'],
    ['Fragmentation lowers the total number of header bytes sent for a datagram.', false, 'Every fragment has its own header, so the total overhead grows.'],
    ['The destination can put the fragments in order even when they arrive out of order.', true, 'The offset field gives the place of each fragment.'],
    ['In IPv4, only the source host is allowed to fragment a datagram.', false, 'Any router on the path may fragment an IPv4 datagram when DF = 0.'],
    ['The Total Length field of a fragment holds the length of the original datagram.', false, 'It holds the length of that fragment alone, header included.'],
  ],
})

/* ── IPv4: CIDR and subnets ── */
const ipScene = (rows, caption) => ({ kind: 'bits', rows, caption })
F({
  id: 'cn-cidr-agg', s, tp: 'ip', m: 2, w: 0.8, tpl: 'cn.cidr', tags: ['cidr', 'route-aggregation', 'ip-addressing'], basis: ['cse-2024-2-cs-28', 'cse-2022-cs-45', 'cse-2026-1-cs-46'],
  gen(r) {
    const q = r.int(22, 26)
    const p = q - r.int(2, 3)
    const n = 2 ** (q - p)
    const b = base(NET(r) + r.int(0, 2 ** 16 - 1), p)
    const ix = r.sample(range(0, n - 1), r.int(3, Math.min(5, n))).sort((x, y) => x - y)
    // The /p must really be needed: both halves are used.
    if (!(ix[0] < n / 2 && ix.at(-1) >= n / 2)) return this.gen(r)
    const bl = ix.map((i) => b + i * size(q))
    const last = bl.at(-1) + size(q) - 1
    const extra = size(p) - ix.length * size(q)
    const nat = r.bool(0.4) && extra > 0
    const st = [
      ['Lowest and highest address', `The blocks run from ${ip(bl[0])} to ${ip(last)}.`],
      ['Common leading bits', `The two addresses agree in their first ${p} bits and differ in bit ${p + 1}, so no prefix longer than /${p} covers both.`, ipScene([['lowest', bl[0]], ['highest', last]].map(([l, a]) => ({ label: l, fields: [{ bits: bits32(a).slice(0, p), label: `common ${p}`, tone: 'accent' }, { bits: bits32(a).slice(p), label: 'other bits' }], value: ip(a) })), 'The common prefix gives the aggregate')],
      ['The aggregate', `Keep these ${p} bits and set the rest to 0: ${cidr(b, p)}, with $2^{${32 - p}} = ${size(p)}$ addresses.`],
    ]
    const t0 = `A router has routes to the following address blocks, all through the same next hop.\n\n${bl.map((x) => `- ${cidr(x, q)}`).join('\n')}\n\nThe router replaces them by one CIDR block, the smallest that contains all of them.`
    const chk = () => { let c = 32; while (base(bl[0], c) !== base(last, c)) c--; return c }
    if (nat) return {
      t: `${t0} The number of addresses in this block that do not belong to any of the listed blocks is ______.`, nat: extra,
      ap: 'Find the longest prefix shared by the lowest and the highest address, then compare the size of that block with the sizes of the listed blocks.', con: ['Route aggregation', 'Common prefix'],
      st: [...st, ['Addresses that were not listed', `The ${ix.length} blocks have $${ix.length} \\times ${size(q)} = ${ix.length * size(q)}$ addresses. $${size(p)} - ${ix.length * size(q)} = ${extra}$.`]], chk: () => size(chk()) - ix.length * size(q),
    }
    const half = base(bl[0], p + 1)
    return {
      t: `${t0} Which one of the following is that block?`,
      mcq: { c: [cidr(b, p), `It is aligned, contains every listed block, and no /${p + 1} block does.`], w: [[cidr(half, p + 1), `It ends at ${ip(half + size(p + 1) - 1)}, so ${cidr(bl.at(-1), q)} is outside.`], [cidr(base(b, p - 1), p - 1), 'It contains all the blocks but it is twice as large as needed.'], [cidr(base(bl[0], q), q), 'This is only the first block.'], [cidr(base(b, p - 2), p - 2), 'It is four times as large as needed.']] },
      ap: 'Write the lowest and the highest address in binary. The bits they share from the left are the prefix of the smallest common block.', con: ['Route aggregation', 'Common prefix'], st, chk: () => chk() === p,
      pit: ['A block of size $2^k$ must start at a multiple of $2^k$. Adding up the sizes is not enough.'],
    }
  },
})
F({
  id: 'cn-cidr-valid', s, tp: 'ip', m: 2, w: 0.9, tpl: 'cn.cidr', tags: ['cidr', 'subnetting', 'ip-addressing'], basis: ['cse-2026-1-cs-46', 'cse-2020-cs-38', 'cse-2026-2-cs-23'],
  gen(r) {
    const P = r.int(15, 18)
    const q = P + r.int(3, 5)
    const N = r.int(size(q) / 2 + 60, size(q) - 40)
    const b = base(NET(r) + r.int(0, 3) * 2 ** 14, P)
    const n = 2 ** (q - P)
    const used = r.int(0, n / 2 - 1) * 2
    const U = b + used * size(q)
    const ok = r.sample(range(0, n - 1).filter((i) => i !== used && i !== used + 1), 3).map((i) => [cidr(b + i * size(q), q), true, `It starts at a multiple of ${size(q)}, lies inside ${cidr(b, P)} and does not touch the block in use.`])
    const mis = b + r.int(2, n - 3) * size(q) + size(q) / 2
    if (mis + size(q) > U && mis < U + 2 * size(q)) return this.gen(r)
    const bad = [
      [cidr(mis, q), false, `${ip(mis)} has a 1 among its last ${32 - q} bits, so it cannot be the first address of a /${q} block.`],
      [cidr(b + size(P) + r.int(0, 2) * size(q), q), false, `It lies after the last address of the ISP, ${ip(b + size(P) - 1)}.`],
      [cidr(U + r.pick([0, 1]) * size(q), q), false, `It is part of ${cidr(U, q - 1)}, which is already in use.`],
      [cidr(b + r.int(0, n - 1) * size(q), q + 1), false, `A /${q + 1} block has only ${size(q + 1)} addresses, fewer than ${N}.`],
    ]
    const nT = r.pick([1, 2, 2, 3])
    const op = [...ok.slice(0, nT), ...r.sample(bad, 4 - nT)]
    if (new Set(op.map((x) => x[0])).size < 4) return this.gen(r)
    return {
      t: `An Internet service provider (ISP) owns the address block ${cidr(b, P)}. It has already given ${cidr(U, q - 1)} to one customer. Another customer needs a single CIDR block with at least ${N} addresses. Which of the following blocks can the ISP assign to this customer?`,
      msq: op, ap: 'A block must be large enough, start at a multiple of its own size, lie inside the ISP block and not overlap a block already given.', con: ['CIDR allocation', 'Block alignment'],
      st: [['Size needed', `${size(q + 1)} < ${N} ≤ ${size(q)}, so the block must have at least $2^{${32 - q}}$ addresses, which is a /${q} or a shorter prefix.`], ['Range of the ISP and the used part', `The ISP owns ${ip(b)} to ${ip(b + size(P) - 1)}. The addresses ${ip(U)} to ${ip(U + size(q - 1) - 1)} are used.`], ['Test the options', op.map((x) => `- ${x[0]}: ${x[2]}`).join('\n')]],
      pit: ['A block of size $2^k$ can start only where the last $k$ bits are 0.'],
      chk: () => op.every(([o, t]) => { const [a, x] = o.split('/'); const A = num(...a.split('.').map(Number)); const z = 2 ** (32 - x); return t === (z >= N && A % z === 0 && A >= b && A + z <= b + size(P) && (A + z <= U || A >= U + size(q - 1))) }),
    }
  },
})
F({
  id: 'cn-cidr-split', s, tp: 'ip', m: 2, w: 0.8, lv: 3, tpl: 'cn.cidr', tags: ['cidr', 'subnetting', 'subnet-mask'], basis: ['cse-2012-cs-34', 'cse-2019-cs-28', 'cse-2022-cs-45'],
  gen(r) {
    const P = r.int(20, 23)
    const b = base(NET(r) + r.int(0, 200) * 256, P)
    const hosts = r.sample(range(20, Math.floor(size(P) / 2) - 3), r.int(3, 4)).map((h) => Math.max(h, 20))
    const pre = (h) => { let p = 30; while (size(p) - 2 < h) p--; return p }
    const nm = ['Alpha', 'Beta', 'Gamma', 'Delta']
    const dept = hosts.map((h, i) => ({ n: nm[i], h, p: pre(h) }))
    if (new Set(dept.map((d) => d.p)).size < dept.length || sum(dept.map((d) => size(d.p))) > size(P)) return this.gen(r)
    const o = [...dept].sort((x, y) => x.p - y.p)
    let at = b
    for (const d of o) { d.a = at; at += size(d.p) }
    const left = b + size(P) - at
    const used = o.length === 3 ? 'three' : 'four'
    const d = r.pick(o.slice(1))
    const ask = r.pick(['left', 'bc', 'net', 'waste'])
    if (ask === 'left' && !left) return this.gen(r)
    const waste = sum(dept.map((x) => size(x.p) - 2 - x.h))
    const work = [
      ['Size of each subnet', tbl(['Department', 'Hosts', 'Smallest block (hosts + 2)', 'Prefix'], o.map((x) => [x.n, x.h, size(x.p), `/${x.p}`]))],
      ['Place them, largest first', tbl(['Department', 'Subnet address', 'Broadcast address'], o.map((x) => [x.n, cidr(x.a, x.p), ip(x.a + size(x.p) - 1)]))],
    ]
    const t0 = `An organisation owns the block ${cidr(b, P)} and divides it among ${used} departments, which need addresses for these numbers of hosts.\n\n${tbl(['Department', ...dept.map((x) => x.n)], [['Hosts', ...dept.map((x) => x.h)]])}\n\nEach department gets the smallest CIDR block that is enough. In each block, the first address (network) and the last address (broadcast) are not given to hosts. The blocks are assigned one after another from the lowest address, in decreasing order of size.`
    const base_ = { ap: 'Round hosts + 2 up to a power of two for each department, then place the blocks from the largest to the smallest.', con: ['Variable-length subnets', 'Block alignment'], pit: ['Add the network and the broadcast address before rounding up to a power of two.', 'Largest first keeps every block aligned.'] }
    if (ask === 'left' || ask === 'waste') return {
      t: `${t0} ${ask === 'left' ? 'The number of addresses of the organisation that are not in any department block is' : 'The total number of host addresses that are left unused inside the department blocks is'} ______.`, nat: ask === 'left' ? left : waste, ...base_,
      st: [...work, ['Answer', ask === 'left' ? `$${size(P)} - (${o.map((x) => size(x.p)).join(' + ')}) = ${left}$.` : `Unused host addresses: $${o.map((x) => `(${size(x.p) - 2} - ${x.h})`).join(' + ')} = ${waste}$.`]],
      chk: () => { const z = dept.map((x) => { let c = 4; while (c < x.h + 2) c *= 2; return c }); return ask === 'left' ? size(P) - sum(z) : sum(z) - 2 * z.length - sum(hosts) },
    }
    const bc = ask === 'bc'
    const ans = bc ? d.a + size(d.p) - 1 : d.a
    let inOrder = b
    for (const x of dept) { if (x === d) break; inOrder += size(x.p) }
    return {
      t: `${t0} Which one of the following is the ${bc ? 'broadcast' : 'network'} address of department ${d.n}?`,
      mcq: { c: [ip(ans), `${d.n} gets ${cidr(d.a, d.p)}, whose ${bc ? 'last' : 'first'} address this is.`], w: [...o.filter((x) => x !== d).map((x) => [ip(bc ? x.a + size(x.p) - 1 : x.a), `This belongs to the block of department ${x.n}.`]), [ip(bc ? d.a + size(d.p) - 2 : d.a + 1), bc ? 'This is the last host address, one before the broadcast address.' : 'This is the first host address, one after the network address.'], [ip(bc ? d.a + size(d.p + 1) - 1 : d.a + size(d.p + 1)), 'This lies in the middle of the block.']] },
      ...base_, st: [...work, ['Answer', `Department ${d.n} has ${cidr(d.a, d.p)}, so its ${bc ? 'broadcast' : 'network'} address is ${ip(ans)}.`]],
      chk: () => { let c = b; for (const h of [...hosts].sort((x, y) => y - x)) { let z = 4; while (z < h + 2) z *= 2; if (h === d.h) return ans === (bc ? c + z - 1 : c); c += z } return false },
    }
  },
})
F({
  id: 'cn-subnet-host', s, tp: 'ip', m: 1, w: 0.6, tpl: 'cn.cidr', tags: ['subnetting', 'subnet-mask', 'ip-address'], basis: ['cse-2010-cs-47', 'cse-2012-cs-23', 'cse-2022-cs-12'],
  gen(r) {
    const p = r.pick([18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29])
    const a = NET(r) + r.int(1000, 65000)
    const n = base(a, p)
    const e = n + size(p) - 1
    if (a === n || a === e || a % 256 === 0) return this.gen(r)
    const form = r.bool() ? `The IP address of a host is ${ip(a)} and its subnet mask is ${mask(p)}.` : `A host has the address ${cidr(a, p)}.`
    const ask = r.pick(['bc', 'net', 'cnt', 'lasthost'])
    const st = [['Split the address', `The mask has ${p} ones, so the last ${32 - p} bits are the host part. A block has $2^{${32 - p}} = ${size(p)}$ addresses.`, ipScene([{ label: 'host', fields: [{ bits: bits32(a).slice(0, p), label: `network ${p}`, tone: 'accent' }, { bits: bits32(a).slice(p), label: `host ${32 - p}` }], value: ip(a) }], 'The mask separates the network part from the host part')], ['First and last address', `Host bits all 0: ${ip(n)}. Host bits all 1: ${ip(e)}.`]]
    if (ask === 'cnt') { const v = e - 1 - a; return { t: `${form} The first and the last address of the subnet are not given to hosts. The number of host addresses of this subnet that are numerically larger than the address of this host is ______.`, nat: v, ap: 'Find the broadcast address of the subnet. The largest host address is one less.', con: ['Subnet mask', 'Broadcast address'], st: [...st, ['Count', `The largest host address is ${ip(e - 1)}. From ${ip(a)} to it there are **${v}** larger addresses.`]], chk: () => { let c = 0; for (let x = a + 1; base(x, p) === n; x++) c++; return c - 1 } } }
    const [nm, ans] = { bc: ['directed broadcast address', e], net: ['network address', n], lasthost: ['largest address that can be given to a host', e - 1] }[ask]
    const w = [[e, 'This is the broadcast address of the subnet.'], [n, 'This is the network address of the subnet.'], [e - 1, 'This is the largest host address.'], [n + 1, 'This is the smallest host address.'], [base(a, 24) + 255 === e ? base(a, 16) + 65535 : base(a, 24) + 255, 'This ignores the given mask and uses a boundary between bytes.'], [n + size(p) * 2 - 1, 'This lies in the next block.']].filter((x) => x[0] !== ans).map((x) => [ip(x[0]), x[1]])
    return {
      t: `${form} ${ask === 'lasthost' ? 'The first and the last address of the subnet are not given to hosts. ' : ''}Which one of the following is the ${nm}${ask === 'lasthost' ? ' in the same subnet' : ' of its subnet'}?`,
      mcq: { c: [ip(ans), { bc: 'All host bits are 1.', net: 'All host bits are 0.', lasthost: 'It is one less than the broadcast address.' }[ask]], w: [...w.slice(0, 1), ...r.shuffle(w.slice(1))] },
      ap: 'Use the mask to split the address. Host bits all 0 give the network address, all 1 give the broadcast address.', con: ['Subnet mask', 'Broadcast address'], st, chk: () => { const m = (0xffffffff << (32 - p)) >>> 0; const N = (a & m) >>> 0; const B = (N | (~m >>> 0)) >>> 0; return ans === { bc: B, net: N, lasthost: B - 1 }[ask] },
    }
  },
})
F({
  id: 'cn-subnet-same', s, tp: 'ip', m: 1, w: 0.6, tpl: 'cn.cidr', tags: ['subnetting', 'subnet-mask', 'cidr'], basis: ['cse-2010-cs-47', 'cse-2015-3-cs-38', 'cse-2026-2-cs-23'],
  gen(r) {
    const p = r.pick([19, 20, 21, 22, 25, 26, 27, 28])
    const n = base(NET(r) + r.int(2000, 50000), p)
    const a = n + r.int(2, size(p) - 3)
    const nT = r.pick([1, 2, 2, 3])
    const inn = r.sample([1, 2, 3], nT).map(() => n + r.int(1, size(p) - 2))
    const out = [n + size(p) + r.int(1, 20), n - r.int(2, 20), n + 2 * size(p) + r.int(1, size(p) - 2)].slice(0, 4 - nT)
    const all = [...inn, ...out]
    if (new Set([a, ...all]).size < 5) return this.gen(r)
    const v = r.bool()
    return {
      t: v ? `Host H has the IP address ${ip(a)} and the subnet mask ${mask(p)}. Which of the following addresses does H treat as belonging to its own subnet?` : `The network interface of a router is configured as ${cidr(a, p)}. Hosts with which of the following addresses belong to the subnet of this interface?`,
      msq: all.map((x) => [ip(x), base(x, p) === n, `ANDed with the mask it gives ${ip(base(x, p))}, which is ${base(x, p) === n ? 'the same subnet' : 'a different subnet'}.`]),
      ap: 'Two addresses are in the same subnet when their bitwise AND with the mask gives the same network address.', con: ['Subnet mask'],
      st: [['Subnet of the given address', `${ip(a)} AND ${mask(p)} = ${ip(n)}, so the subnet is ${cidr(n, p)}: ${ip(n)} to ${ip(n + size(p) - 1)}.`], ['Compare each option with this range', all.map((x) => `- ${ip(x)}: ${base(x, p) === n ? 'inside' : 'outside'}`).join('\n')]],
      chk: () => all.every((x) => { const m = (0xffffffff << (32 - p)) >>> 0; return ((x & m) >>> 0 === (a & m) >>> 0) === inn.includes(x) }),
    }
  },
})

/* ── IPv4: longest prefix match ── */
F({
  id: 'cn-lpm-hops', s, tp: 'ip', m: 2, w: 1.4, tpl: 'cn.lpm', tags: ['longest-prefix-match', 'forwarding-table', 'cidr'], basis: ['cse-2025-1-cs-30', 'cse-2024-1-cs-48', 'cse-2014-3-cs-26'],
  gen(r) {
    const p0 = r.int(12, 16)
    const b = base(NET(r), p0)
    const ps = [p0, p0 + r.int(1, 2), p0 + r.int(3, 5), p0 + r.int(6, 8)]
    const inner = b + r.int(1, 2 ** (ps[3] - p0) - 1) * size(ps[3])
    const E = [b, base(inner, ps[1]), base(inner, ps[2]), inner].map((a, i) => ({ a, p: ps[i] }))
    // One more entry in another part of the outer block.
    const x5 = b + r.int(1, 2 ** (ps[2] - p0) - 1) * size(ps[2])
    if (E.some((e) => e.p === ps[2] && e.a === x5)) return this.gen(r)
    E.push({ a: x5, p: ps[2] })
    const ifs = r.shuffle(['P', 'Q', 'R', 'S', 'T'])
    E.forEach((e, i) => { e.i = ifs[i] })
    const look = (d, f = (m) => m.sort((x, y) => y.p - x.p)[0]) => f(E.filter((e) => base(d, e.p) === e.a))?.i ?? 'U'
    const cand = [inner + r.int(1, size(ps[3]) - 2), base(inner, ps[2]) + r.int(1, size(ps[2]) - 2), base(inner, ps[1]) + r.int(1, size(ps[1]) - 2), b + r.int(1, size(p0) - 2), x5 + r.int(1, size(ps[2]) - 2), b + size(p0) + r.int(1, 9999), x5 + size(ps[2]) + r.int(1, 99)]
    const D = r.sample(cand, 3)
    const ans = D.map((d) => look(d))
    if (new Set(ans).size < 2 || !D.some((d) => E.filter((e) => base(d, e.p) === e.a).length > 1)) return this.gen(r)
    const show = r.shuffle(E)
    const J = (x) => x.join(', ')
    const first = D.map((d) => show.find((e) => base(d, e.p) === e.a)?.i ?? 'U')
    const short = D.map((d) => look(d, (m) => m.sort((x, y) => x.p - y.p)[0]))
    const other = r.shuffle(range(0, 2)).map((z) => ans.map((x, i) => (i === z ? r.pick(['P', 'Q', 'R', 'S', 'T', 'U'].filter((y) => y !== x)) : x)))
    const wh = (o) => { const i = o.findIndex((x, z) => x !== ans[z]); return `${ip(D[i])} goes to ${ans[i]}, not to ${o[i]}.` }
    const byMask = r.bool(0.4)
    return {
      t: `The forwarding table of a router is given below. The router uses longest prefix matching.\n\n${tbl(byMask ? ['Network address', 'Subnet mask', 'Next hop'] : ['Destination prefix', 'Next hop'], [...show.map((e) => (byMask ? [ip(e.a), mask(e.p), e.i] : [cidr(e.a, e.p), e.i])), byMask ? ['Default', '', 'U'] : ['Default', 'U']])}\n\nPackets arrive for the destinations ${ip(D[0])}, ${ip(D[1])} and ${ip(D[2])}. Which one of the following gives their next hops, in this order?`,
      mcq: { c: [J(ans), 'Each address follows the longest prefix that matches it.'], w: [[J(short), short.join() === ans.join() ? '' : `This picks the shortest matching prefix. ${wh(short.join() === ans.join() ? other[0] : short)}`], [J(first), first.join() === ans.join() ? '' : `This stops at the first matching row. ${wh(first.join() === ans.join() ? other[0] : first)}`], ...other.map((o) => [J(o), wh(o)])] },
      ap: 'For each destination, find every prefix that matches it and keep the longest one. Use the default only when nothing matches.', con: ['Longest prefix match'],
      st: [['Range of each entry', tbl(['Prefix', 'From', 'To', 'Next hop'], [...E].sort((x, y) => y.p - x.p).map((e) => [cidr(e.a, e.p), ip(e.a), ip(e.a + size(e.p) - 1), e.i]))], ['Match each destination', D.map((d) => { const m = E.filter((e) => base(d, e.p) === e.a).sort((x, y) => y.p - x.p); return `- ${ip(d)}: ${m.length ? `matches ${m.map((e) => `/${e.p}`).join(', ')}; the longest is ${cidr(m[0].a, m[0].p)}, next hop **${m[0].i}**` : 'matches no entry, so the default is used, next hop **U**'}`; }).join('\n')], ['Answer', J(ans)]],
      pit: ['The order of the rows does not matter. Only the length of the matching prefix does.'],
      chk: () => D.every((d, i) => { const s32 = bits32(d); let bl = -1; let h = 'U'; for (const e of E) if (s32.startsWith(bits32(e.a).slice(0, e.p)) && e.p > bl) { bl = e.p; h = e.i } return h === ans[i] }),
    }
  },
})
F({
  id: 'cn-lpm-count', s, tp: 'ip', m: 2, w: 0.9, lv: 3, tpl: 'cn.lpm', tags: ['longest-prefix-match', 'forwarding-table', 'routing-table'], basis: ['cse-2023-cs-55', 'cse-2015-2-cs-41', 'cse-2024-1-cs-48'],
  gen(r) {
    const p = r.int(18, 21)
    const b = base(NET(r) + r.int(0, 3) * 2 ** 14, p)
    const p2 = p + r.int(1, 2)
    const p3 = p2 + r.int(1, 3)
    const p4 = p + r.int(2, 4)
    const a2 = b + r.int(0, 2 ** (p2 - p) - 1) * size(p2)
    const a3 = a2 + r.int(0, 2 ** (p3 - p2) - 1) * size(p3)
    const a4 = b + r.int(0, 2 ** (p4 - p) - 1) * size(p4)
    if (!(a4 + size(p4) <= a2 || a4 >= a2 + size(p2))) return this.gen(r)
    const back = r.bool(0.6)
    const E = [{ a: b, p, i: 'I1' }, { a: a2, p: p2, i: 'I2' }, { a: a3, p: p3, i: back ? 'I1' : 'I3' }, { a: a4, p: p4, i: r.pick(['I2', 'I3']) }]
    const cnt = { I1: size(p) - size(p2) - size(p4), I2: size(p2) - size(p3), I3: 0 }
    cnt[E[2].i] += size(p3)
    cnt[E[3].i] += size(p4)
    const q = r.pick(['I1', 'I1', 'I2'])
    return {
      t: `A router uses longest prefix matching with this forwarding table.\n\n${tbl(['Destination prefix', 'Interface'], [...r.shuffle(E).map((e) => [cidr(e.a, e.p), e.i]), ['Default', 'I4']])}\n\nThe number of distinct destination IP addresses for which the router forwards packets through interface ${q} is ______.`,
      nat: cnt[q], ap: 'Longer prefixes take their addresses away from the shorter prefix that contains them. Draw the blocks as nested ranges and add or subtract sizes.', con: ['Longest prefix match', 'Nested CIDR blocks'],
      st: [['Sizes of the blocks', tbl(['Prefix', 'Addresses', 'Interface'], E.map((e) => [cidr(e.a, e.p), size(e.p), e.i]))], ['How they are nested', `${cidr(a2, p2)} and ${cidr(a4, p4)} lie inside ${cidr(b, p)} and do not overlap each other. ${cidr(a3, p3)} lies inside ${cidr(a2, p2)}.`], ['Addresses that really use each entry', `- ${cidr(b, p)}: $${size(p)} - ${size(p2)} - ${size(p4)} = ${size(p) - size(p2) - size(p4)}$ (${E[0].i})\n- ${cidr(a2, p2)}: $${size(p2)} - ${size(p3)} = ${size(p2) - size(p3)}$ (${E[1].i})\n- ${cidr(a3, p3)}: ${size(p3)} (${E[2].i})\n- ${cidr(a4, p4)}: ${size(p4)} (${E[3].i})`], ['Add for the interface', `Interface ${q} gets **${cnt[q]}** addresses.`]],
      pit: ['An address inside a longer prefix never uses the shorter one, even when both point to the same interface.'],
      chk: () => { let c = 0; for (let x = b; x < b + size(p); x++) { let bl = 0; let h; for (const e of E) if (e.p > bl && base(x, e.p) === e.a) { bl = e.p; h = e.i } if (h === q) c++ } return c },
    }
  },
})

/* ── IPv4 header and NAT ── */
const HDR = {
  router: { q: 'A router forwards an IPv4 datagram to the next router. The header has no options, the datagram is not fragmented, and the router does no address translation. Which of the following header fields does the router change?', id: 'An ordinary router lowers TTL by 1. The checksum covers TTL, so it is computed again. Nothing else changes.', it: [['Time to Live', 1, 'Every router lowers it by at least 1.'], ['Header Checksum', 1, 'TTL has changed, so the checksum over the header must be computed again.'], ['Source IP address', 0, 'It names the sending host and stays the same without address translation.'], ['Destination IP address', 0, 'It names the final host, not the next router.'], ['Identification', 0, 'Only the source sets it.'], ['Total Length', 0, 'It changes only when the datagram is fragmented.'], ['Protocol', 0, 'It names the protocol of the data, which stays the same.'], ['Fragment Offset', 0, 'It changes only when the datagram is fragmented.']] },
  natout: { q: 'A TCP segment travels in an IPv4 datagram from a private network to the Internet through a NAT router that maps many private hosts to one public address by using port numbers. Which of the following fields does the NAT router change in this outgoing packet?', id: 'On the way out, NAT replaces the source address and the source port. TTL falls as at any router, and the IP and TCP checksums are computed again.', it: [['Source IP address in the IP header', 1, 'The private address is replaced by the public one.'], ['Source port number in the TCP header', 1, 'It is replaced by the port that the NAT table keeps for this connection.'], ['Header Checksum in the IP header', 1, 'It covers the source address and TTL, which have changed.'], ['Time to Live in the IP header', 1, 'A NAT router is a router, so it lowers TTL.'], ['Checksum in the TCP header', 1, 'It covers the port numbers and the IP addresses.'], ['Destination IP address in the IP header', 0, 'The packet still goes to the same outside server.'], ['Destination port number in the TCP header', 0, 'It names the server process and is left alone.'], ['Sequence number in the TCP header', 0, 'Address translation does not touch the byte numbering.'], ['Total Length in the IP header', 0, 'Addresses and ports are replaced by values of the same size.'], ['Protocol in the IP header', 0, 'The packet still carries a TCP segment.']] },
  natin: { q: 'A server on the Internet answers a client that is behind a NAT router. The router maps many private hosts to one public address by using port numbers. Which of the following fields does the NAT router change in the incoming packet before it sends it into the private network?', id: 'On the way in, NAT looks up the destination port and replaces the destination address and port by the private ones. The checksums and TTL change as well.', it: [['Destination IP address in the IP header', 1, 'The public address is replaced by the private address of the client.'], ['Destination port number in the TCP header', 1, 'It is replaced by the port that the client process uses.'], ['Header Checksum in the IP header', 1, 'It covers the destination address and TTL, which have changed.'], ['Time to Live in the IP header', 1, 'Every router lowers TTL.'], ['Source IP address in the IP header', 0, 'It is the address of the outside server and stays.'], ['Source port number in the TCP header', 0, 'It is the port of the server process and stays.'], ['Acknowledgement number in the TCP header', 0, 'NAT does not change the byte numbering.'], ['Identification in the IP header', 0, 'It is set by the sending host.'], ['Total Length in the IP header', 0, 'The replaced fields keep their size.']] },
  same: { q: 'A router splits an IPv4 datagram, which itself is not a fragment, into three fragments. Which of the following header fields must have the same value in all three fragments?', id: 'Fields that say who sent the datagram, to whom and which datagram it is are copied. Fields that describe the piece differ.', it: [['Identification', 1, 'The destination uses it to group the fragments.'], ['Source IP address', 1, 'It is copied from the original header.'], ['Destination IP address', 1, 'All fragments go to the same host.'], ['Protocol', 1, 'It is copied from the original header.'], ['Version', 1, 'It is 4 in every fragment.'], ['Fragment Offset', 0, 'It gives the place of each piece, so it is different in each.'], ['The MF (more fragments) bit', 0, 'It is 1 in the first two fragments and 0 in the last.'], ['The pair (MF, Fragment Offset)', 0, 'It is different in each fragment.']] },
  reasm: { q: 'The destination host reassembles an IPv4 datagram from its fragments, which arrive out of order. Which of the following header fields does it need to find out which fragments belong together, where each one goes, or whether all the data has arrived?', id: 'Belonging together: source, destination, Protocol and Identification. Place: offset. Completeness: MF and the lengths.', it: [['Identification', 1, 'It is the same in all fragments of one datagram.'], ['Fragment Offset', 1, 'It gives the place of the data.'], ['The MF (more fragments) bit', 1, 'The fragment with MF = 0 shows where the data ends.'], ['Total Length', 1, 'With HLEN it gives the amount of data in the fragment.'], ['Source IP address', 1, 'Two hosts may use the same Identification value.'], ['Time to Live', 0, 'It only limits the number of routers visited.'], ['Type of Service', 0, 'It describes how the datagram should be handled by routers.'], ['Version', 0, 'It only gives the format of the header.']] },
  field: { q: 'Which of the following are fields of the IPv4 header?', id: 'The IPv4 header describes the datagram for routers and for the destination host. Ports, sequence numbers and windows belong to TCP.', it: [['Time to Live', 1, 'It is an 8-bit field of the IPv4 header.'], ['Protocol', 1, 'It names the protocol whose data the datagram carries.'], ['Header Checksum', 1, 'It protects the header, not the data.'], ['Identification', 1, 'It is a 16-bit field used in reassembly.'], ['Header length (HLEN)', 1, 'It is a 4-bit field that counts words of 4 bytes.'], ['Source port number', 0, 'It is in the TCP header.'], ['Sequence number', 0, 'It is in the TCP header. IP does not number bytes.'], ['Window size', 0, 'It is a TCP field, used for flow control.'], ['Subnet mask', 0, 'The mask is never carried in a datagram. It is part of the configuration and the routing tables.'], ['Acknowledgement number', 0, 'It is in the TCP header.']] },
}
F({
  id: 'cn-iphdr-fields', s, tp: 'ip', m: 1, w: 1.1, tpl: 'cn.iphdr', tags: ['ipv4-header', 'nat', 'header-checksum'], basis: ['cse-2024-1-cs-21', 'cse-2014-3-cs-25', 'cse-2015-1-cs-22', 'cse-2020-cs-15'],
  gen(r) {
    const X = HDR[r.pick(Object.keys(HDR))]
    const g = X.it.filter((x) => x[1])
    const nT = Math.min(g.length, r.pick([1, 2, 2, 3]))
    let bad = X.it.filter((x) => !x[1])
    if (bad.some((x) => /pair/.test(x[0]))) bad = r.bool() ? bad.filter((x) => !/pair/.test(x[0])) : bad.filter((x) => /pair|Offset$/.test(x[0]))
    if (bad.length < 4 - nT) return this.gen(r)
    const all = [...r.sample(g, nT), ...r.sample(bad, 4 - nT)]
    return {
      t: X.q, msq: all.map((x) => [x[0], !!x[1], x[2]]), ap: X.id, con: ['IPv4 header'],
      st: [['The rule', X.id], ['Check each field', all.map((x) => `- **${x[0]}**: ${x[1] ? 'yes' : 'no'}. ${x[2]}`).join('\n')]],
    }
  },
})
F({
  id: 'cn-iphdr-num', s, tp: 'ip', m: 1, w: 0.6, tpl: 'cn.iphdr', tags: ['ipv4-header', 'ttl', 'ipv4'], basis: ['cse-2014-2-cs-25', 'cse-2015-1-cs-22', 'cse-2024-2-cs-22'],
  gen(r) {
    const H = r.int(6, 15)
    const P = r.int(100, 1400)
    const L = 4 * H + P
    const ask = r.pick(['data', 'opt', 'ttl', 'hlen', 'tcp'])
    const con = ['HLEN in 4-byte words', 'Total Length']
    const t1 = `The HLEN field of an IPv4 datagram holds the binary value ${bin(H, 4)}`
    const s1 = ['Header length', `HLEN = ${bin(H, 4)} in binary $= ${H}$. It counts words of 4 bytes, so the header has $${H} \\times 4 = ${4 * H}$ bytes.`]
    if (ask === 'data') return { t: `${t1} and its Total Length field holds the hexadecimal value ${L.toString(16).toUpperCase().padStart(4, '0')}. The number of data bytes in this datagram is ______.`, nat: P, ap: 'HLEN counts 4-byte words. Total Length counts bytes and includes the header.', con, st: [s1, ['Data', `Total Length $= ${L}$ in decimal. Data: $${L} - ${4 * H} = ${P}$ bytes.`]], chk: () => parseInt(L.toString(16), 16) - parseInt(bin(H, 4), 2) * 4 }
    if (ask === 'opt') return { t: `${t1}. The number of bytes that the options, with their padding, take in this header is ______.`, nat: 4 * H - 20, ap: 'The fixed part of the IPv4 header has 20 bytes. Everything after it is options and padding.', con: ['HLEN in 4-byte words', 'IPv4 options'], st: [s1, ['Options', `$${4 * H} - 20 = ${4 * H - 20}$ bytes.`]], chk: () => (H - 5) * 4 }
    if (ask === 'hlen') { const o = 4 * r.int(1, 9); return { t: `An IPv4 datagram carries ${P} bytes of data and its header has ${o} bytes of options, padding included. The value of its Total Length field, in decimal, is ______.`, nat: 20 + o + P, ap: 'The Total Length counts the 20 fixed header bytes, the options and the data.', con, st: [['Header', `$20 + ${o} = ${20 + o}$ bytes.`], ['Total length', `$${20 + o} + ${P} = ${20 + o + P}$ bytes.`]], chk: () => (5 + o / 4) * 4 + P } }
    if (ask === 'tcp') { const D = r.int(5, 15); const h = r.int(5, 8); const x = r.int(50, 1300); const tot = 4 * h + 4 * D + x; return { t: `An IPv4 datagram has HLEN = ${h} and Total Length = ${tot}. It carries one complete TCP segment whose data offset (header length) field is ${D}. The number of bytes of application data in the segment is ______.`, nat: x, ap: 'Both header length fields count 4-byte words. Take both headers off the Total Length.', con: ['HLEN in 4-byte words', 'TCP data offset'], st: [['The two headers', `IP header: $4 \\times ${h} = ${4 * h}$ bytes. TCP header: $4 \\times ${D} = ${4 * D}$ bytes.`], ['Application data', `$${tot} - ${4 * h} - ${4 * D} = ${x}$ bytes.`]], chk: () => tot - 4 * (h + D) } }
    const n = r.int(4, 14)
    const T0 = r.pick([32, 64, 128, 255])
    return { t: `A source host sends an IPv4 datagram with Time to Live (TTL) ${T0}. The datagram passes through ${n} routers and reaches the destination host. Each router lowers the TTL by 1. The TTL value in the datagram that reaches the destination host is ______.`, nat: T0 - n, ap: 'Only routers lower the TTL. The destination host does not count.', con: ['Time to Live'], st: [['Who lowers the TTL', `Each of the ${n} routers lowers it by 1. The two hosts do not.`], ['Value on arrival', `$${T0} - ${n} = ${T0 - n}$.`]], chk: () => { let x = T0; for (let i = 0; i < n; i++) x--; return x } }
  },
})
const h4 = (x) => x.toString(16).toUpperCase().padStart(4, '0')
F({
  id: 'cn-iphdr-dump', s, tp: 'ip', m: 2, w: 0.6, lv: 3, tpl: 'cn.iphdr', tags: ['ipv4-header', 'fragment-offset', 'ttl'], basis: ['cse-2015-1-cs-22', 'cse-2013-cs-37', 'cse-2014-3-cs-25'],
  gen(r) {
    const H = r.pick([5, 5, 6, 7])
    const L = 8 * r.int(20, 180) + 4 * H
    const id = r.int(256, 65535)
    const [df, mf, off] = r.pick([[0, 1, r.int(10, 900)], [0, 0, r.int(10, 900)], [1, 0, 0], [0, 1, 0]])
    const ttl = r.int(3, 200)
    const S = num(192, 168, r.int(1, 200), r.int(2, 250))
    const D = num(r.int(11, 150), r.int(1, 250), r.int(1, 250), r.int(2, 250))
    const w = [0x4000 + H * 256, L, id, df * 16384 + mf * 8192 + off, ttl * 256 + 6, r.int(4096, 65535), Math.floor(S / 65536), S % 65536, Math.floor(D / 65536), D % 65536]
    const data = L - 4 * H
    const bad = r.bool()
    const fake = ttl + r.int(2, 9)
    const mk = [
      r.bool() ? [`The datagram carries ${data} bytes of data.`, true, `Total Length ${L} minus the header of ${4 * H} bytes.`] : [`The datagram carries ${L} bytes of data.`, false, `${L} is the Total Length, which includes the header of ${4 * H} bytes. The data is ${data} bytes.`],
      r.bool() ? ['The header contains options.', H > 5, `HLEN is ${H}, so the header has ${4 * H} bytes${H > 5 ? ', more than the fixed 20' : ', which is only the fixed part'}.`] : [`The source address is ${ip(bad ? D : S)}.`, !bad, bad ? `That is the destination address. The source address is ${ip(S)}.` : 'Words 7 and 8 hold the source address.'],
      r.bool() ? [`After this datagram, at most ${ttl - 1} more routers can forward it.`.replace('After this datagram, at most', 'At most'), true, `TTL is ${ttl}. A router that lowers it to 0 discards the datagram, so ${ttl - 1} routers can forward it.`] : [`The TTL value is ${bad ? fake : ttl}.`, !bad, `The first byte of the fifth word is ${(ttl).toString(16).toUpperCase().padStart(2, '0')} in hexadecimal, which is ${ttl}.`],
      off ? (r.bool() ? [`The first data byte of this datagram is byte number ${8 * off} of the original data, counting from 0.`, true, `The offset field is ${off}, in units of 8 bytes.`] : [`This is ${bad ? 'the last' : 'not the last'} fragment of a datagram.`, bad ? !mf : !!mf, `MF = ${mf}, so ${mf ? 'more fragments follow' : 'no fragment follows'}.`]) : [mf ? 'This is the first fragment of a fragmented datagram.' : 'A router is allowed to fragment this datagram.', !!mf, mf ? 'The offset is 0 and MF = 1.' : 'DF = 1 forbids fragmentation.'],
    ]
    if (!mk.some((x) => x[1])) return this.gen(r)
    return {
      t: `The first 20 bytes of the header of an IPv4 datagram, written as ten 16-bit words in hexadecimal, are\n\n${code(`${w.slice(0, 5).map(h4).join(' ')}\n${w.slice(5).map(h4).join(' ')}`, 'text')}\n\nWhich of the following statements about this datagram is/are TRUE?`,
      msq: mk, ap: 'Cut the words into the header fields in order: version and HLEN, Total Length, Identification, flags and offset, TTL and Protocol, checksum, then the two addresses.', con: ['IPv4 header layout'],
      st: [['Read the fields', tbl(['Word', 'Value', 'Meaning'], [['1', h4(w[0]), `version 4, HLEN ${H} (${4 * H} bytes)`], ['2', h4(w[1]), `Total Length ${L}`], ['3', h4(w[2]), `Identification ${id}`], ['4', h4(w[3]), `DF ${df}, MF ${mf}, offset ${off}`], ['5', h4(w[4]), `TTL ${ttl}, Protocol 6 (TCP)`], ['7, 8', `${h4(w[6])} ${h4(w[7])}`, `source ${ip(S)}`], ['9, 10', `${h4(w[8])} ${h4(w[9])}`, `destination ${ip(D)}`]])], ['The flags word', `${h4(w[3])} is ${bin(w[3], 16).slice(0, 3)} ${bin(w[3], 16).slice(3)} in binary. The three flag bits are 0, DF, MF; the other 13 bits are the offset.`], ['Test the statements', mk.map((x) => `- ${x[0]} **${x[1] ? 'True' : 'False'}.** ${x[2]}`).join('\n')]],
      chk: () => ((w[0] >> 8) & 15) === H && (w[3] & 8191) === off && ((w[3] >> 13) & 1) === mf && ((w[3] >> 14) & 1) === df && w[4] >> 8 === ttl,
    }
  },
})
F({
  id: 'cn-checksum', s, tp: 'datalink', m: 2, w: 0.6, tpl: 'cn.iphdr', tags: ['checksum', 'error-detection', 'header-checksum'], basis: ['cse-2017-2-cs-20', 'cse-2014-3-cs-25', 'cse-2024-2-cs-22'],
  gen(r) {
    const w = range(1, r.int(3, 4)).map(() => r.int(0x3000, 0xffff))
    const S = sum(w)
    const c = S >> 16
    const f = (S & 0xffff) + c
    if (!c || f > 0xffff) return this.gen(r)
    const ck = 0xffff - f
    const ttl = r.bool(0.4)
    if (ttl) {
      // A router lowers TTL by one: the TTL word falls by 0100, so the checksum rises by 0100.
      const C0 = r.int(0x0200, 0xf0ff)
      const v = C0 + 0x100
      const T_ = r.int(5, 120)
      return {
        t: `An IPv4 datagram arrives at a router with TTL = ${T_} and Header Checksum = ${h4(C0)} in hexadecimal. The checksum is correct. The router lowers the TTL by 1, changes no other field, and computes the Header Checksum again. TTL is the high-order byte of a 16-bit word of the header. Which one of the following is the new Header Checksum in hexadecimal?`,
        mcq: { c: [h4(v), 'The sum of the other words falls by 0100, so its complement rises by 0100.'], w: [[h4(C0 - 0x100), 'The checksum is the complement of the sum. When the sum falls, the checksum rises.'], [h4(C0 + 1), 'TTL is the high-order byte of its word, so the word falls by 0100, not by 0001.'], [h4(C0), 'The checksum covers the TTL, so it must change.'], [h4(C0 - 1), 'Both the direction and the size of the change are wrong.']] },
        ap: 'The checksum is the ones complement of the ones complement sum of the other header words. Follow what a change of one word does to the sum.', con: ['Internet checksum', 'Time to Live'],
        st: [['Change of the word', `The word with the TTL goes from ${h4(T_ * 256)} + Protocol to ${h4((T_ - 1) * 256)} + Protocol: it falls by 0100 in hexadecimal.`], ['Change of the checksum', `The sum of the other words is FFFF − ${h4(C0)} = ${h4(0xffff - C0)}. It becomes ${h4(0xffff - C0 - 0x100)}, and its complement is ${h4(v)}.`]],
        chk: () => { const o1 = (a, b) => { const z = a + b; return (z & 0xffff) + (z >> 16) }; const p = T_ * 256 + 6; const rest = 0xffff - o1(C0, p); return o1(o1(rest, p - 256), v) === 0xffff },
      }
    }
    return {
      t: `A sender computes a 16-bit Internet checksum, as in the IPv4 header, over the following ${w.length === 3 ? 'three' : 'four'} 16-bit words given in hexadecimal.\n\n${w.map((x) => k(h4(x))).join(', ')}\n\nWhich one of the following is the checksum in hexadecimal?`,
      mcq: { c: [h4(ck), 'It is the ones complement of the sum after the carry has been added back.'], w: [[h4(f), 'The final complement was left out.'], [h4(0xffff - (S & 0xffff)), 'The carry out of the top bit was thrown away instead of being added back.'], [h4((0x10000 - f) & 0xffff), 'This is the twos complement, one more than the right value.'], [h4(S & 0xffff), 'Neither the carry nor the complement was used.']] },
      ap: 'Add the words, add the carry out of the 16th bit back to the result, then flip all the bits.', con: ['Internet checksum', 'Ones complement sum'],
      st: [['Add the words', `${w.map(h4).join(' + ')} = ${S.toString(16).toUpperCase()} in hexadecimal.`], ['Add the carry back', `${h4(S & 0xffff)} + ${c} = ${h4(f)}.`], ['Take the complement', `FFFF − ${h4(f)} = ${h4(ck)}.`]],
      ver: `The receiver adds all the words and the checksum and gets FFFF, which means no error was found.`,
      chk: () => { let x = 0; for (const y of [...w, ck]) { x += y; if (x > 0xffff) x = (x & 0xffff) + 1 } return x === 0xffff },
    }
  },
})
const natFig = (priv, pub, srv) => rawFig(520, 215, 'Private hosts joined to a NAT router, which is joined to a server through the Internet', [...priv.map((a, i) => { const y = 38 + i * 68; return `<rect x="12" y="${y - 20}" width="118" height="40"/>${T(71, y + 5, a, 'font-size="14"')}<line x1="130" y1="${y}" x2="212" y2="106"/>` }), `<circle cx="236" cy="106" r="25"/>`, T(236, 111, 'NAT', 'font-size="14"'), `<line x1="261" y1="106" x2="392" y2="106"/>`, T(326, 94, pub, 'font-size="13"'), `<rect x="392" y="84" width="116" height="44"/>`, T(450, 111, srv, 'font-size="14"')].join('\n'))
F({
  id: 'cn-nat-table', s, tp: 'support', m: 2, w: 1, lv: 3, tpl: 'cn.iphdr', tags: ['nat', 'ipv4-header', 'ip-addresses'], basis: ['cse-2024-1-cs-21', 'cse-2014-3-cs-25'],
  gen(r) {
    const net = r.pick([num(10, 0, r.int(0, 20), 0), num(192, 168, r.int(0, 50), 0), num(172, r.int(16, 31), 1, 0)])
    const H = r.sample(range(2, 60), 3).map((x) => ip(net + x))
    const pub = ip(num(r.pick([138, 203, 128, 150]), r.int(10, 200), r.int(1, 200), r.int(1, 250)))
    const srv = ip(num(r.pick([93, 52, 142, 104]), r.int(10, 200), r.int(1, 200), r.int(1, 250)))
    const p = r.int(3000, 6000)
    const rows = [[H[0], p], [H[1], p], [H[2], p + r.int(1, 40)], [H[0], p + r.int(50, 90)]]
    const P0 = r.int(20000, 60000)
    const pp = r.shuffle([0, 1, 2, 3]).map((x) => P0 + x)
    const i = r.int(0, 3)
    const out = r.bool()
    const [ha, hp] = rows[i]
    const e = (a, b, c, d) => `Source ${a}:${b}, destination ${c}:${d}`
    const other = rows.findIndex(([a, q], z) => z !== i && (a === ha || q === hp))
    const table = tbl(['Private side', 'Public side'], rows.map(([a, q], z) => [`${a}:${q}`, `${pub}:${pp[z]}`]))
    const c = out ? e(pub, pp[i], srv, 80) : e(srv, 80, ha, hp)
    return {
      t: `The three hosts in the figure share the public address ${pub} through a NAT router. The router has this translation table, where every entry is written as address:port.\n\n${table}\n\n${out ? `The process at ${ha}:${hp} sends a TCP segment to port 80 of the server ${srv}. Which one of the following does the server see in the packet that arrives?` : `The server ${srv} sends a TCP segment from its port 80 to ${pub}:${pp[i]}. Which one of the following describes the packet that the NAT router sends into the private network?`}`,
      fig: natFig(H, pub, srv),
      mcq: { c: [c, out ? 'The source pair is replaced by the public pair of the table; the destination stays.' : 'The destination pair is replaced by the private pair of the table; the source stays.'], w: out ? [[e(ha, hp, srv, 80), 'Private addresses are never sent into the Internet. The router replaces them.'], [e(pub, hp, srv, 80), 'The port must be replaced as well. Otherwise two hosts that use the same port could not be told apart.'], [e(pub, pp[other < 0 ? (i + 1) % 4 : other], srv, 80), 'This is the public port of another entry of the table.'], [e(srv, 80, pub, pp[i]), 'This is the packet in the opposite direction.']] : [[e(srv, 80, pub, pp[i]), 'The router must replace the public pair, or no private host would accept the packet.'], [e(srv, 80, ha, pp[i]), 'The port must be replaced as well. The process uses its own private port.'], [e(srv, 80, ...rows[other < 0 ? (i + 1) % 4 : other]), 'This is the private side of another entry.'], [e(pub, pp[i], ha, hp), 'The source stays the server. NAT changes only the destination of incoming packets.']] },
      ap: `Find the entry in the table by its ${out ? 'private' : 'public'} side. Then replace the ${out ? 'source' : 'destination'} address and port, and leave the other end alone.`, con: ['NAT translation table', 'Port numbers'],
      st: [['Find the entry', out ? `The packet comes from ${ha}:${hp}. The table maps it to ${pub}:${pp[i]}.` : `The packet is for ${pub}:${pp[i]}. The table maps it to ${ha}:${hp}.`], [out ? 'Change the source' : 'Change the destination', out ? `Source ${ha}:${hp} becomes ${pub}:${pp[i]}. The destination ${srv}:80 is not changed.` : `Destination ${pub}:${pp[i]} becomes ${ha}:${hp}. The source ${srv}:80 is not changed.`]],
      pit: [`Hosts ${H[0]} and ${H[1]} both use port ${p}. Only the public port keeps their connections apart.`],
      chk: () => { const m = new Map(rows.map((x, z) => (out ? [x.join(':'), `${pub}:${pp[z]}`] : [`${pub}:${pp[z]}`, x.join(':')]))); return m.size === 4 && c.includes(out ? `Source ${m.get(`${ha}:${hp}`)},` : `destination ${m.get(`${pub}:${pp[i]}`)}`) },
    }
  },
})
pool({
  id: 'cn-pool-nat', s, tp: 'support', m: 1, w: 0.7, tpl: 'cn.iphdr', tags: ['nat', 'ipv4', 'ip-addressing'], basis: ['cse-2024-1-cs-21', 'cse-2024-2-cs-22'],
  stem: 'A NAT router lets many hosts with private IPv4 addresses share one public address by using port numbers. Which of the following statements about it is/are TRUE?',
  idea: 'NAT keeps a table that maps (private address, private port) to (public address, public port). It rewrites the source on the way out and the destination on the way in.',
  items: [
    ['Two hosts inside may use the same source port number at the same time.', true, 'The router gives them different public ports.'],
    ['Hosts in two different private networks may have the same private address.', true, 'Private addresses need to be unique only inside their own network.'],
    ['The server outside sees the private address of the client in the IP header.', false, 'It sees the public address of the NAT router.'],
    ['The router can send a reply to the right host because it remembers the public port it chose.', true, 'The destination port of the reply selects the entry of the table.'],
    ['Every private host needs its own public address while it is using the Internet.', false, 'Port numbers let them share one public address.'],
    ['Without any configured entry, a new connection started from outside cannot reach a private host.', true, 'There is no entry in the table that says which host should get it.'],
    ['Only the IP header is read and changed, so a NAT router works at the network layer alone.', false, 'It also reads and changes port numbers, which belong to the transport layer.'],
    ['The IP header checksum must be computed again when the source address is replaced.', true, 'The checksum covers the addresses in the header.'],
    ['Routers in the Internet forward packets whose destination is a private address such as 10.1.2.3.', false, 'Private addresses are not unique, so they are not routed in the public Internet.'],
    ['On an outgoing packet the router replaces the destination address by its own address.', false, 'It replaces the source address. The destination must stay, or the packet would not reach the server.'],
    ['NAT slows down the use of the IPv4 address space.', true, 'A whole network needs only one or a few public addresses.'],
    ['If the NAT router loses its table, the existing connections through it can break.', true, 'Replies can no longer be mapped to the private hosts.'],
    ['The address block 192.168.0.0/16 is reserved for private networks.', true, 'It is one of the three private blocks, with 10.0.0.0/8 and 172.16.0.0/12.'],
    ['The private address must be numerically smaller than the public address.', false, 'There is no such rule. The table can map any private address.'],
  ],
})

/* ── TCP congestion control ── */
const GROW = 'In slow start the window doubles every RTT, but it is set to the threshold if doubling would take it past the threshold. From the threshold on it grows by 1 MSS per RTT.'
/** Window in each RTT, by the rule of the question. */
function grow(w, th, n) {
  const o = [w]
  while (o.length < n) { w = w < th ? Math.min(2 * w, th) : w + 1; o.push(w) }
  return o
}
/** The same thing one ACK at a time, for checking. */
function ackGrow(w, th, n) {
  const o = []
  let c = w
  for (let i = 0; i < n; i++) {
    const send = c
    o.push(send)
    let part = 0
    const ca = send >= th
    for (let a = 0; a < send; a++) if (ca) { if (++part === send) c++ } else if (c < th) c++
  }
  return o
}
const until = (w, th, W, f = grow) => f(w, th, 400).indexOf(W)
const winTbl = (xs, from = 1) => tbl(['RTT', ...xs.map((_, i) => i + from)], [['cwnd (MSS)', ...xs]])
const short = (xs) => (xs.length > 11 ? [...xs.slice(0, 9), '…', xs.at(-1)] : xs)
F({
  id: 'cn-tcp-recover', s, tp: 'transport', m: 2, w: 0.8, lv: 3, tpl: 'cn.tcpcong', tags: ['congestion-control', 'slow-start', 'timeout'], basis: ['cse-2018-cs-14', 'cse-2020-cs-55', 'cse-2012-cs-45'],
  gen(r) {
    const W = 2 * r.int(8, 30)
    const rtt = r.pick([10, 20, 40, 50, 80, 100])
    const kb = r.pick([1, 2])
    const th = W / 2
    const to = until(1, th, W)
    const dup = W - th
    const ws = grow(1, th, to + 1)
    const sent = sum(ws.slice(0, -1))
    const ask = r.pick(['time', 'rtts', 'diff', 'sent', 'reno'])
    const ev = `The congestion window (cwnd) of a TCP Reno sender is ${W} MSS`
    const s1 = ['After the timeout', `The threshold becomes $${W}/2 = ${th}$ MSS and cwnd becomes 1 MSS.`]
    const ss = ws.indexOf(th)
    const s2 = ['Slow start, then congestion avoidance', `cwnd at the start of successive RTTs: ${short(ws).join(', ')}.\n\nSlow start takes ${ss} RTTs to reach ${th}. Then cwnd needs $${W} - ${th} = ${W - th}$ more RTTs to reach ${W}. Total: ${to} RTTs.`]
    const d = ['After three duplicate ACKs', `The threshold and cwnd both become $${W}/2 = ${th}$ MSS. There is no slow start, so cwnd needs $${W} - ${th} = ${dup}$ RTTs to reach ${W}.`]
    const T_ = {
      time: [`${ev} when a timeout occurs. The sender sets the threshold to half of the current window and cwnd to 1 MSS. The round trip time (RTT) is ${rtt} ms and there is no further loss. ${GROW} The time from the moment when cwnd becomes 1 MSS until it becomes ${W} MSS again, in milliseconds, is`, to * rtt, [s1, s2, ['Time', `$${to} \\times ${rtt} = ${to * rtt}$ ms.`]]],
      rtts: [`${ev} when a timeout occurs. The sender sets the threshold to half of the current window and cwnd to 1 MSS. There is no further loss. ${GROW} The number of RTTs that pass from the moment when cwnd becomes 1 MSS until it becomes ${W} MSS again is`, to, [s1, s2]],
      diff: [`${ev} when a segment is lost. Consider two cases. In case 1 the loss is detected by a timeout: the threshold becomes half of the window and cwnd becomes 1 MSS. In case 2 the loss is detected by three duplicate ACKs: the threshold and cwnd both become half of the window, and congestion avoidance starts at once. There is no further loss. ${GROW} Case 1 needs more RTTs than case 2 before cwnd is ${W} MSS again. The number of extra RTTs is`, to - dup, [s1, s2, d, ['Difference', `$${to} - ${dup} = ${to - dup}$. The extra time is exactly the slow start phase.`]]],
      sent: [`${ev} when a timeout occurs. The sender sets the threshold to half of the current window and cwnd to 1 MSS. There is no further loss, the receiver window is never a limit, and the sender always sends a full window in every RTT. ${GROW} Counting from the first RTT, in which cwnd is 1 MSS, the total amount of data sent in the RTTs in which cwnd is less than ${W} MSS, for an MSS of ${kb} KB, in KB, is`, sent * kb, [s1, s2, ['Data sent', `${W - th} values from ${th} to ${W - 1} add up to $${sum(range(th, W - 1))}$, and slow start before them sends $${ws.slice(0, ss).join(' + ')} = ${sum(ws.slice(0, ss))}$. Total: $${sent}$ segments${kb > 1 ? `, or $${sent} \\times ${kb} = ${sent * kb}$ KB` : ` of 1 KB, which is ${sent} KB`}.`]]],
      reno: [`${ev} when it receives three duplicate ACKs for a lost segment. The threshold and cwnd both become half of the window, and congestion avoidance starts at once: cwnd grows by 1 MSS per RTT. The short rise of cwnd during fast recovery is ignored and there is no further loss. With an RTT of ${rtt} ms, the time until cwnd is ${W} MSS again, in milliseconds, is`, dup * rtt, [d, ['Time', `$${dup} \\times ${rtt} = ${dup * rtt}$ ms.`]]],
    }[ask]
    return {
      t: `${T_[0]} ______.`, nat: T_[1], ap: ask === 'reno' ? 'Three duplicate ACKs halve the window. After that it grows by one segment per RTT.' : 'A timeout halves the threshold and restarts from a window of 1. Count the doubling steps up to the threshold, then the steps of 1.', con: ['Slow start', 'Congestion avoidance', 'Threshold'], st: T_[2],
      pit: ['Count the RTTs between the two windows, not the number of windows in the list.', 'The last doubling may be cut short at the threshold.'],
      chk: () => { const g = ackGrow(1, th, 200); const x = g.indexOf(W); return { time: x * rtt, rtts: x, diff: x - ackGrow(th, th, 200).indexOf(W), sent: sum(g.slice(0, x)) * kb, reno: ackGrow(th, th, 200).indexOf(W) * rtt }[ask] },
    }
  },
})
F({
  id: 'cn-tcp-file', s, tp: 'transport', m: 2, w: 0.8, lv: 3, tpl: 'cn.tcpcong', tags: ['congestion-control', 'slow-start', 'flow-control'], basis: ['cse-2026-1-cs-34', 'cse-2026-2-cs-48', 'cse-2014-1-cs-27'],
  gen(r) {
    const iw = r.pick([1, 1, 2, 4])
    const th = r.pick([8, 12, 16, 20, 24, 32])
    const rw = th + r.int(-3, 8)
    const kb = r.pick([1, 2, 4])
    const n = r.int(6, 11)
    const cw = grow(iw, th, 60)
    const w = cw.map((x) => Math.min(x, rw))
    if (!w.slice(0, n).includes(rw) && r.bool(0.7)) return this.gen(r)
    const cum = w.map((_, i) => sum(w.slice(0, i + 1)))
    const ask = r.pick(['bytes', 'when', 'file', 'avoid'])
    const N = r.int(cum[n - 2] + 1, cum[n - 1])
    const chk = () => { const g = ackGrow(iw, th, 60).map((x) => Math.min(x, rw)); let left = N; let i = 0; while (left > 0) left -= g[i++]; return { bytes: sum(g.slice(0, n)) * kb, when: i, file: i, avoid: Math.ceil(Math.log2(th / iw)) }[ask] }
    const av = cw.indexOf(th)
    const t0 = `A new TCP connection has an initial congestion window of ${iw} MSS, a slow start threshold of ${th * kb} KB and an MSS of ${kb} KB. The receiver advertises a constant window of ${rw * kb} KB. No segment is lost, the sender always has data to send, and it sends the whole allowed window in every RTT. ${GROW} (1 KB = 1024 bytes)`
    const list = w.slice(0, n)
    const st = [['Work in segments', `Threshold: $${th * kb}/${kb} = ${th}$ MSS. Receiver window: $${rw * kb}/${kb} = ${rw}$ MSS. In each RTT the sender may send min(cwnd, receiver window).`], ['Window in each RTT', tbl(['RTT', 'cwnd', 'Sent', 'Total so far'], list.map((x, i) => [i + 1, cw[i], x, cum[i]]))]]
    const o = {
      bytes: [`The total amount of data sent in the first ${n} RTTs, in KB, is`, cum[n - 1] * kb, [...st, ['Total', `$${list.join(' + ')} = ${cum[n - 1]}$ segments${kb > 1 ? `, and $${cum[n - 1]} \\times ${kb} = ${cum[n - 1] * kb}$ KB` : ' of 1 KB each'}.`]]],
      when: [`The segments are numbered 1, 2, 3 and so on. Counting the first RTT as RTT 1, segment number ${N} is sent in RTT number`, n, [...st, ['Find the segment', `After RTT ${n - 1}, ${cum[n - 2]} segments have been sent; after RTT ${n}, ${cum[n - 1]}. Segment ${N} is therefore sent in RTT **${n}**.`]]],
      file: [`A file of ${N * kb} KB is sent over this connection. Counting from the start of the first data segment until the last segment is acknowledged, and ignoring transmission times, the transfer takes this many RTTs:`, n, [...st, ['Compare with the file', `The file has $${N * kb}/${kb} = ${N}$ segments. ${cum[n - 2]} segments are not enough for it and ${cum[n - 1]} are, so it takes **${n}** RTTs.`]]],
      avoid: ['The number of RTTs after which cwnd reaches the threshold for the first time is', av, [st[0], ['Double until the threshold', `cwnd at the start of successive RTTs: ${cw.slice(0, av + 1).join(', ')}. That is ${av} steps. The receiver window limits what is sent, not the value of cwnd in this rule.`]]],
    }[ask]
    if (ask === 'avoid' && rw < th) return this.gen(r)
    return { t: `${t0} ${o[0]} ______.`, nat: o[1], ap: 'List the congestion window for each RTT, cap what is sent by the receiver window, and add up.', con: ['Slow start', 'Receiver window'], st: o[2], pit: ['The sender uses the smaller of the congestion window and the receiver window.', 'The threshold is given in KB. Turn it into segments first.'], chk }
  },
})
/** A chart of cwnd against the number of the RTT. */
function cwChart(ws) {
  const top = Math.ceil(Math.max(...ws) / 4) * 4
  const X = (i) => 46 + (i * 440) / ws.length
  const Y = (v) => 222 - (v * 190) / top
  const o = [`<path d="M46,20 V222 H500"/>`]
  for (let v = 4; v <= top; v += 4) o.push(`<line x1="46" y1="${Y(v).toFixed(1)}" x2="496" y2="${Y(v).toFixed(1)}" stroke-width="0.4" stroke-dasharray="2 4"/>`, T(30, (Y(v) + 5).toFixed(1), v, 'font-size="13"'))
  ws.forEach((w, i) => o.push(T(X(i + 1).toFixed(1), 239, i + 1, 'font-size="12"'), `<circle cx="${X(i + 1).toFixed(1)}" cy="${Y(w).toFixed(1)}" r="3" fill="currentColor"/>`))
  o.push(`<polyline points="${ws.map((w, i) => `${X(i + 1).toFixed(1)},${Y(w).toFixed(1)}`).join(' ')}" stroke-width="1.2"/>`, T(272, 258, 'RTT number', 'font-size="14"'), T(96, 14, 'cwnd (in MSS)', 'font-size="14"'))
  return rawFig(510, 266, 'Congestion window of a TCP sender, in MSS, plotted against the number of the RTT', o.join('\n'))
}
F({
  id: 'cn-tcp-trace', s, tp: 'transport', m: 2, w: 0.7, lv: 3, tpl: 'cn.tcpcong', tags: ['congestion-control', 'slow-start', 'congestion-window'], basis: ['cse-2016-1-cs-54', 'cse-2024-2-cs-44', 'cse-2020-cs-55'],
  gen(r) {
    const th0 = r.pick([8, 12, 16])
    const n1 = r.int(7, 10)
    const a = grow(1, th0, n1)
    const W1 = a.at(-1)
    const first = r.bool() ? 'dup' : 'to'
    const t1 = Math.floor(W1 / 2)
    if (W1 % 2 || W1 < th0 + 2) return this.gen(r)
    const b = first === 'dup' ? grow(t1, t1, r.int(4, 6)) : grow(1, t1, r.int(6, 8))
    const W2 = b.at(-1)
    if (W2 % 2) return this.gen(r)
    const t2 = W2 / 2
    const c = first === 'dup' ? grow(1, t2, 5) : grow(t2, t2, 5)
    const ws = [...a, ...b, ...c]
    const e1 = n1
    const e2 = n1 + b.length
    const nm = { dup: 'three duplicate ACKs', to: 'a timeout' }
    const sec = first === 'dup' ? 'to' : 'dup'
    const fig = cwChart(ws)
    const intro = `The figure shows the congestion window (cwnd) of a TCP Reno sender at the start of each RTT. ${GROW} After a timeout the threshold becomes half of cwnd and cwnd becomes 1 MSS. After three duplicate ACKs the threshold and cwnd both become half of cwnd (the short rise of fast recovery is not shown).`
    const read = [['Read the values', `RTT 1 to ${ws.length}: ${ws.join(', ')}.`], ['The first fall', `Between RTT ${e1} and RTT ${e1 + 1}, cwnd goes from ${W1} to ${b[0]}. ${first === 'dup' ? 'It is halved, so three duplicate ACKs were received' : 'It falls to 1, so a timeout occurred'}. The threshold becomes $${W1}/2 = ${t1}$.`], ['The second fall', `Between RTT ${e2} and RTT ${e2 + 1}, cwnd goes from ${W2} to ${c[0]}. ${sec === 'dup' ? 'It is halved: three duplicate ACKs' : 'It falls to 1: a timeout'}. The threshold becomes $${W2}/2 = ${t2}$.`]]
    const common = { fig, ap: 'A fall to 1 is a timeout, a fall to one half is three duplicate ACKs. Doubling is slow start, steps of 1 are congestion avoidance.', con: ['TCP Reno', 'Slow start', 'Congestion avoidance'], chk: () => true }
    if (r.bool(0.4)) {
      const i = r.pick(['th2', 'ca', 'sent'])
      const ca = range(1, ws.length - 1).filter((x) => ws[x] === ws[x - 1] + 1 && !(ws[x - 1] < (x < e1 ? th0 : x < e2 ? t1 : t2))).length
      const z = r.int(e1 + 2, ws.length)
      const m = r.int(5, e1)
      const v = { th2: z <= e2 ? t1 : t2, ca, sent: sum(ws.slice(0, m)) }[i]
      const q = { th2: `The slow start threshold during RTT ${z}, in MSS, is`, ca: `The number of values of $i$, for $1 \\le i < ${ws.length}$, such that cwnd grows from RTT $i$ to RTT $i + 1$ by congestion avoidance is`, sent: `The sender sends a full window in each RTT. The number of segments sent in RTTs 1 to ${m} is` }[i]
      return { t: `${intro} ${q} ______.`, nat: v, ...common, st: [...read, ['Answer', { th2: `RTT ${z} comes after the ${z <= e2 ? 'first' : 'second'} loss${z <= e2 ? ' and not after the second' : ''}, so the threshold is **${v}** MSS.`, ca: `Congestion avoidance starts once cwnd has reached the threshold: ${th0} at first, then ${t1}, then ${t2}. Growth steps of this kind: ${e1 - 1 - a.indexOf(th0)} before the first loss, ${b.length - 1 - b.indexOf(t1)} between the losses and ${4 - c.indexOf(t2)} after the second. Total ${v}.`, sent: `$${ws.slice(0, m).join(' + ')} = ${v}$.` }[i]]], chk: () => ({ th2: v, ca: [[a, th0], [b, t1], [c, t2]].reduce((q_, [l, h]) => q_ + l.slice(0, -1).filter((x) => x >= h).length, 0), sent: sum(ackGrow(1, th0, m)) }[i]) }
    }
    const S = r.shuffle([
      r.bool() ? [`The loss after RTT ${e1} was detected by ${nm[first]}.`, true, `cwnd falls from ${W1} to ${b[0]}.`] : [`The loss after RTT ${e1} was detected by ${nm[sec]}.`, false, `cwnd falls from ${W1} to ${b[0]}, which is the mark of ${nm[first]}.`],
      r.bool() ? [`The threshold during RTT ${e1 + 2} is ${t1} MSS.`, true, `It is half of ${W1}.`] : [`The threshold during RTT ${e1 + 2} is ${t1 === th0 ? th0 + 2 : th0} MSS.`, false, `The loss changed it to half of ${W1}, which is ${t1}.`],
      r.bool() ? [`The threshold during RTT ${e2 + 2} is ${t2} MSS.`, true, `It is half of ${W2}.`] : [`The threshold during RTT ${e2 + 2} is still ${t1 === t2 ? t1 + 1 : t1} MSS.`, false, `The second loss changed it to half of ${W2}, which is ${t2}.`],
      r.bool() ? [`The threshold at the start of the connection was ${th0} MSS.`, true, `Doubling stops at ${th0} and steps of 1 follow.`] : [`From RTT ${a.indexOf(th0) + 1} to RTT ${e1} the sender is in slow start.`, false, `cwnd grows by 1 per RTT there, which is congestion avoidance.`],
      r.bool() ? [`From RTT ${e2 + 1} the sender is in slow start.`, sec === 'to', sec === 'to' ? 'cwnd restarts from 1 and doubles.' : 'After three duplicate ACKs it continues with congestion avoidance.'] : [`Exactly one of the two losses was detected by a timeout.`, true, `cwnd falls to 1 only once.`],
    ]).slice(0, 4)
    if (!S.some((x) => x[1])) return this.gen(r)
    return { t: `${intro} Which of the following statements is/are TRUE?`, msq: S, ...common, st: [...read, ['Test the statements', S.map((x) => `- ${x[0]} **${x[1] ? 'True' : 'False'}.** ${x[2]}`).join('\n')]], chk: () => ackGrow(1, th0, n1).join() === a.join() && ackGrow(b[0], t1, b.length).join() === b.join() && ackGrow(c[0], t2, 5).join() === c.join() }
  },
})
F({
  id: 'cn-tcp-event', s, tp: 'transport', m: 1, w: 0.5, tpl: 'cn.tcpcong', tags: ['congestion-control', 'congestion-window', 'timeout'], basis: ['cse-2018-cs-14', 'cse-2024-2-cs-44', 'cse-2012-cs-45'],
  gen(r) {
    const W = 4 * r.int(3, 15)
    const old = r.pick([W - 2, W - 4, W + 8].filter((x) => x > 4))
    const to = r.bool()
    const kb = r.pick([0, 0, 1, 2])
    const u = kb ? 'KB' : 'MSS'
    const f = (a, b) => `threshold = ${kb ? a * kb : a} ${u}, cwnd = ${kb ? b * kb : b} ${u}`
    const later = r.int(2, 3)
    const g = grow(1, W / 2, later + 1)[later]
    if (r.bool(0.35)) {
      const n = r.int(3, 6)
      const x = to ? grow(1, W / 2, n) : grow(W / 2, W / 2, n)
      return { t: `The congestion window (cwnd) of a TCP Reno sender is ${W} MSS when ${to ? 'its retransmission timer expires. The threshold becomes half of cwnd and cwnd becomes 1 MSS' : 'it receives three duplicate ACKs. The threshold and cwnd both become half of the old cwnd, and the short rise of fast recovery is ignored'}. ${GROW} All segments sent after this event are acknowledged. If the first RTT after the event is the one with cwnd = ${x[0]} MSS, the value of cwnd in RTT number ${n} after the event, in MSS, is ______.`, nat: x.at(-1), ap: 'Set the new threshold and window for the kind of loss, then apply the growth rule once per RTT.', con: ['Slow start', 'Congestion avoidance'], st: [['After the event', `Threshold $= ${W}/2 = ${W / 2}$ MSS and cwnd $= ${x[0]}$ MSS.`], ['Growth', winTbl(x)]], chk: () => ackGrow(x[0], W / 2, n).at(-1) }
    }
    return {
      t: `A TCP Reno sender is in ${old > W ? 'slow start' : 'congestion avoidance'} with a threshold of ${kb ? old * kb : old} ${u} and a congestion window (cwnd) of ${kb ? W * kb : W} ${u}${kb ? `. The MSS is ${kb} KB` : ''}. ${to ? 'The retransmission timer of a segment expires' : 'It receives three duplicate ACKs for the same segment'}. Which one of the following gives the threshold and cwnd with which the sender continues${to ? '' : ' once fast recovery is over'}?`,
      mcq: { c: [f(W / 2, to ? 1 : W / 2), `The threshold is half of cwnd, and cwnd ${to ? 'restarts from 1 MSS' : 'continues from the new threshold'}.`], w: [[f(W / 2, to ? W / 2 : 1), to ? 'That is the reaction to three duplicate ACKs. A timeout is taken as a sign of stronger congestion.' : 'That is the reaction to a timeout. Duplicate ACKs show that later segments still arrive, so Reno does not go back to 1.'], [f(old / 2, to ? 1 : old / 2), 'The new threshold is half of the current cwnd, not half of the old threshold.'], [f(old, to ? 1 : W / 2), 'The threshold must change as well.'], [f(W, 1), 'The threshold must be halved.']] },
      ap: 'Both kinds of loss set the threshold to half of the current window. Only a timeout sends the window back to 1 MSS.', con: ['TCP Reno', 'Loss events'],
      st: [['Threshold', `Half of the current cwnd: $${kb ? W * kb : W}/2 = ${(kb || 1) * W / 2}$ ${u}.`], ['Window', to ? `A timeout restarts slow start with cwnd = 1 MSS${kb ? ` = ${kb} KB` : ''}.` : `Three duplicate ACKs lead to fast retransmit and fast recovery, then cwnd = threshold = ${(kb || 1) * W / 2} ${u}.`]],
      ...(to ? { ver: `After ${later} more RTTs without loss cwnd would be ${g} MSS.` } : {}),
    }
  },
})
F({
  id: 'cn-tcp-aimd', s, tp: 'transport', m: 2, w: 0.5, tpl: 'cn.tcpcong', tags: ['congestion-control', 'throughput', 'congestion-window'], basis: ['cse-2020-cs-55', 'cse-2012-cs-45', 'cse-2018-cs-14'],
  gen(r) {
    const W = 4 * r.int(5, 25)
    const M = r.pick([500, 1000, 1250, 1500])
    const rtt = r.pick([20, 25, 40, 50, 80, 100, 200])
    const seg = (W / 2 + 1) * ((3 * W) / 4)
    const ask = r.pick(['thr', 'seg', 'W', 'time'])
    const avg = (0.75 * W * M * 8) / (rtt / 1000) / 1e6
    if (ask === 'W' && Math.abs(avg * 1000 - Math.round(avg * 1000)) > 1e-6) return this.gen(r)
    const t0 = `A long TCP Reno connection is always in congestion avoidance. ${ask === 'W' ? 'Each time cwnd reaches $W$ MSS' : `Each time the congestion window (cwnd) reaches ${W} MSS`}, one segment is lost in that RTT and is detected by three duplicate ACKs. In the next RTT cwnd is half of that value, and it then grows by 1 MSS per RTT. The sender sends a full window in every RTT. The MSS is ${M} bytes and the RTT is ${rtt} ms.`.replace('Each time cwnd', 'Each time the congestion window (cwnd)')
    const w1 = ['One cycle', ask === 'W' ? 'cwnd takes the values $W/2, W/2 + 1, \\dots, W$, one per RTT. The average of equally spaced values is the average of the first and the last: $\\frac{W/2 + W}{2} = 0.75W$.' : `cwnd takes the values ${W / 2}, ${W / 2 + 1}, …, ${W}, one per RTT, so a cycle has $${W}/2 + 1 = ${W / 2 + 1}$ RTTs. The average window is $\\frac{${W / 2} + ${W}}{2} = ${0.75 * W}$ MSS.`]
    const o = {
      thr: ['The average rate at which the sender sends data, in Mbps (1M = $10^6$), is', dp2(avg), [w1, ['Average rate', `$\\frac{${0.75 * W} \\times ${M} \\times 8}{${rtt / 1000}} = ${f2(avg)} \\times 10^6$ bits per second.`]], () => { let b = 0; let n = 0; let w = W / 2; for (let c = 0; c < 50;) { b += w * M * 8; n++; if (w === W) { w = W / 2; c++ } else w++ } return b / (n * rtt) / 1000 }],
      seg: ['The number of segments sent in one cycle, from an RTT with the halved window up to and including the RTT in which the loss occurs, is', seg, [w1, ['Segments', `$${W / 2 + 1} \\times ${0.75 * W} = ${seg}$. So one segment in ${seg} is lost.`]], () => sum(range(W / 2, W))],
      W: [`The average rate at which the sender sends data is ${fx(avg, 3)} Mbps (1M = $10^6$). The value of $W$ is`, W, [w1, ['Solve for W', `$\\frac{0.75W \\times ${M} \\times 8}{${rtt / 1000}} = ${fx(avg, 3)} \\times 10^6$, so $0.75W = ${0.75 * W}$ and $W = ${W}$.`]], () => { for (let x = 2; ; x += 2) { const v = range(x / 2, x); if (Math.abs((sum(v) / v.length) * M * 8 / rtt / 1000 - avg) < 1e-6) return x } }],
      time: ['The time between two successive losses, in milliseconds, is', (W / 2 + 1) * rtt, [w1, ['Time', `$${W / 2 + 1} \\times ${rtt} = ${(W / 2 + 1) * rtt}$ ms.`]], () => range(W / 2, W).length * rtt],
    }[ask]
    return { t: `${t0} ${o[0]} ______.`, nat: o[1], ap: 'The window rises in equal steps from half of the maximum to the maximum, so its average is three quarters of the maximum.', con: ['AIMD', 'Average window'], st: o[2], chk: o[3] }
  },
})
F({
  id: 'cn-tcp-flow', s, tp: 'transport', m: 2, w: 0.5, tpl: 'cn.tcpcong', tags: ['flow-control', 'tcp', 'window-size'], basis: ['cse-2026-2-cs-48', 'cse-2014-1-cs-27'],
  gen(r) {
    const B = r.pick([8000, 10000, 12000, 16000, 20000])
    const read = r.int(20, 90) * 100
    const un = r.int(5, Math.floor(B / 100) - 25) * 100
    const rcv = read + un
    const rw = B - un
    const fl = r.int(2, Math.floor(rw / 100) - 5) * 100
    const cw = r.pick([1, 2, 3, 4, 5, 6, 7, 8]) * 2000
    const eff = Math.min(cw, rw) - fl
    if (eff <= 0 || cw === rw) return this.gen(r)
    const ask = r.pick(['more', 'more', 'rwnd', 'last'])
    const t0 = `In a TCP connection the receiver has a buffer of ${B} bytes for this connection. The data bytes are numbered from 1. The receiver has received all bytes up to number ${rcv} in order, and the application has read all bytes up to number ${read}. The receiver now sends an ACK with its advertised window.`
    const s1 = ['Advertised window', `Bytes waiting in the buffer: $${rcv} - ${read} = ${un}$. Free space: $${B} - ${un} = ${rw}$ bytes.`]
    if (ask === 'rwnd') return { t: `${t0} The value of the advertised window in this ACK, in bytes, is ______.`, nat: rw, ap: 'The receiver advertises the free space: the buffer minus the bytes that have arrived but have not been read.', con: ['Flow control', 'Advertised window'], st: [['Data in the buffer', `$${rcv} - ${read} = ${un}$ bytes have arrived and have not been read.`], ['Free space', `$${B} - ${un} = ${rw}$ bytes.`]], chk: () => { let f = B; for (let i = read + 1; i <= rcv; i++) f--; return f } }
    const last = rcv + fl
    const lim = rcv + Math.min(cw, rw)
    return {
      t: `${t0} When the sender gets this ACK, its congestion window is ${cw} bytes and it has already sent all bytes up to number ${last}. ${ask === 'more' ? 'The number of further bytes that the sender may send before it gets another ACK is' : 'The number of the last byte that the sender may send before it gets another ACK is'} ______.`, nat: ask === 'more' ? eff : lim,
      ap: 'The data in flight may not exceed the smaller of the congestion window and the advertised window. Take away what is already in flight.', con: ['Flow control', 'Advertised window', 'Congestion window'],
      st: [s1, ['Usable window', `$\\min(${cw}, ${rw}) = ${Math.min(cw, rw)}$ bytes may be in flight after byte ${rcv}.`], ['Already in flight', `$${last} - ${rcv} = ${fl}$ bytes are sent but not acknowledged.`], ['Answer', ask === 'more' ? `$${Math.min(cw, rw)} - ${fl} = ${eff}$ more bytes.` : `$${rcv} + ${Math.min(cw, rw)} = ${lim}$.`]],
      pit: ['The advertised window counts from the acknowledged byte, not from the last byte sent.'],
      chk: () => { let x = last; while (x + 1 - rcv <= cw && x + 1 - read <= B) x++; return ask === 'more' ? x - last : x },
    }
  },
})

/* ── TCP connections ── */
F({
  id: 'cn-tcp-hs', s, tp: 'transport', m: 1, w: 0.8, tpl: 'cn.tcpconn', tags: ['three-way-handshake', 'sequence-numbers', 'tcp'], basis: ['cse-2021-2-cs-7', 'cse-2024-1-cs-19', 'cse-2025-1-cs-12'],
  gen(r) {
    const x = r.int(100, 9000)
    const y = r.int(100, 9000)
    if (Math.abs(x - y) < 5) return this.gen(r)
    const n = r.int(50, 1400)
    const o = (f, a, b) => `${f}, sequence number ${a}${b === null ? '' : `, acknowledgement number ${b}`}`
    const q = r.pick(['second', 'third', 'third', 'data', 'swap'])
    const st0 = ['The first two segments', `Client: SYN, sequence number ${x}. Server: SYN and ACK, sequence number ${y}, acknowledgement number $${x} + 1 = ${x + 1}$, because a SYN uses up one sequence number.`]
    const t0 = `A TCP client opens a connection to a server. The initial sequence number of the client is ${x} and that of the server is ${y}. The segments of the handshake carry no data.`
    if (q === 'second') return {
      t: `${t0} Which one of the following describes the second segment of the three-way handshake?`,
      mcq: { c: [o('SYN = 1, ACK = 1', y, x + 1), 'The server sends its own initial number and expects the byte after the SYN of the client.'], w: [[o('SYN = 1, ACK = 1', y, x), 'The SYN uses up one sequence number, so the next number expected is one more.'], [o('SYN = 0, ACK = 1', y, x + 1), 'The server must set SYN as well to announce its own initial sequence number.'], [o('SYN = 1, ACK = 1', x + 1, y), 'The two numbers are exchanged. The sequence number belongs to the sender of the segment.'], [o('SYN = 1, ACK = 1', y + 1, x + 1), 'The SYN segment itself carries the initial sequence number, not the next one.']] },
      ap: 'A sequence number numbers the bytes of the sender. An acknowledgement number is the next number expected from the other side, and a SYN counts as one.', con: ['Three-way handshake'], st: [['First segment', `The client sends SYN with sequence number ${x}.`], ['Second segment', `The server sets SYN and ACK. Its sequence number is its own initial number ${y}. It acknowledges the SYN with $${x} + 1 = ${x + 1}$.`]], chk: () => true,
    }
    if (q === 'data') return {
      t: `${t0} After the handshake the client sends one segment with ${n} bytes of data, and the server answers with a segment that carries no data. Which one of the following gives the numbers in this answer?`,
      mcq: { c: [`Sequence number ${y + 1}, acknowledgement number ${x + 1 + n}`, 'The SYN of the server used number y, and the data of the client used the numbers after its SYN.'], w: [[`Sequence number ${y + 1}, acknowledgement number ${x + n}`, 'The SYN of the client also uses one sequence number.'], [`Sequence number ${y}, acknowledgement number ${x + 1 + n}`, `The SYN of the server used ${y}, so its next number is ${y + 1}.`], [`Sequence number ${y + 2}, acknowledgement number ${x + 1 + n}`, 'An ACK without data uses no sequence number.'], [`Sequence number ${x + 1 + n}, acknowledgement number ${y + 1}`, 'These are the numbers that the client would use.']] },
      ap: 'SYN uses one sequence number, each data byte uses one, and a pure ACK uses none.', con: ['Three-way handshake', 'Cumulative ACK'], st: [st0, ['Data from the client', `Its ${n} bytes have the numbers ${x + 1} to ${x + n}. The next one expected is ${x + 1 + n}.`], ['Answer of the server', `Sequence number $${y} + 1 = ${y + 1}$, acknowledgement number ${x + 1 + n}.`]], chk: () => { let nx = x; nx++; for (let i = 0; i < n; i++) nx++; return nx === x + 1 + n },
    }
    if (q === 'swap') return {
      t: `In the three-way handshake of a TCP connection, a client receives a segment with SYN = 1, ACK = 1, sequence number ${y} and acknowledgement number ${x + 1}. Which one of the following can be concluded?`,
      mcq: { c: [`The initial sequence number of the client was ${x}, and the client answers with acknowledgement number ${y + 1}`, 'The server acknowledged the SYN, which uses one number, and the client does the same.'], w: [[`The initial sequence number of the client was ${x + 1}, and the client answers with acknowledgement number ${y + 1}`, 'The acknowledgement number is one more than the number in the SYN of the client.'], [`The initial sequence number of the client was ${x}, and the client answers with acknowledgement number ${y}`, `The SYN of the server uses number ${y}, so the client expects ${y + 1}.`], [`The initial sequence number of the client was ${y}, and the client answers with acknowledgement number ${x + 2}`, 'The sequence number in this segment belongs to the server.']] },
      ap: 'The acknowledgement number is always the next sequence number expected, and a SYN uses up one number.', con: ['Three-way handshake'], st: [['What the server saw', `It expects ${x + 1} next, so the SYN of the client had number ${x}.`], ['Answer of the client', `The SYN of the server had number ${y}. The client expects $${y} + 1 = ${y + 1}$ next.`]], chk: () => true,
    }
    return {
      t: `${t0} Which one of the following describes the third segment of the three-way handshake?`,
      mcq: { c: [o('SYN = 0, ACK = 1', x + 1, y + 1), 'Each SYN has used up one sequence number.'], w: [[o('SYN = 0, ACK = 1', x, y + 1), `The SYN used number ${x}, so the next number of the client is ${x + 1}.`], [o('SYN = 0, ACK = 1', x + 1, y), `The client has received number ${y} and expects ${y + 1}.`], [o('SYN = 1, ACK = 1', x + 1, y + 1), 'SYN is set only in the first two segments.'], [o('SYN = 0, ACK = 1', y + 1, x + 1), 'The two numbers are exchanged.']] },
      ap: 'A SYN uses up one sequence number. The third segment uses the next number of the client and acknowledges the SYN of the server.', con: ['Three-way handshake'], st: [st0, ['Third segment', `The client sends ACK with sequence number $${x} + 1 = ${x + 1}$ and acknowledgement number $${y} + 1 = ${y + 1}$. SYN is 0.`]], chk: () => true,
    }
  },
})
F({
  id: 'cn-tcp-acks', s, tp: 'transport', m: 2, w: 0.9, lv: 3, tpl: 'cn.tcpconn', tags: ['sequence-numbers', 'tcp', 'retransmission'], basis: ['cse-2021-2-cs-7', 'cse-2024-1-cs-19', 'cse-2017-1-cs-14'],
  gen(r) {
    const x = r.int(200, 9000)
    const n = r.int(4, 6)
    const len = range(1, n).map(() => 100 * r.int(1, 14))
    const lost = r.int(2, n - 1)
    const at = len.map((_, i) => x + 1 + sum(len.slice(0, i)))
    const end = x + 1 + sum(len)
    const ask = r.pick(['dupno', 'after', 'fin', 'before', 'dups'])
    const dups = n - lost
    const v = { dupno: at[lost - 1], before: at[lost - 1], after: end, fin: end + 1, dups }[ask]
    const q = {
      dupno: `The acknowledgement number in the ACK that the receiver sends when segment ${n} arrives is`,
      before: `The sequence number of the segment that the sender must retransmit is`,
      after: `The sender then retransmits only segment ${lost}, and it arrives. The acknowledgement number in the ACK that the receiver sends for it is`,
      fin: `The sender then retransmits segment ${lost}, which arrives. Next, the sender closes its side with a FIN segment that carries no data, and this arrives too. The acknowledgement number in the ACK for the FIN is`,
      dups: `The number of duplicate ACKs that the receiver sends before segment ${lost} is retransmitted, not counting the ACK for segment ${lost - 1}, is`,
    }[ask]
    return {
      t: `A TCP sender has the initial sequence number ${x}. After the three-way handshake, in which its segments carried no data, it sends ${n} segments with the following numbers of data bytes.\n\n${tbl(['Segment', ...range(1, n)], [['Data bytes', ...len]])}\n\nSegment ${lost} is lost and the others arrive in order. The receiver keeps segments that arrive out of order and sends an ACK at once for every segment that arrives. ${q} ______.`,
      nat: v, ap: 'The SYN takes one number, so the first data byte is ISN + 1. An acknowledgement number is the first byte that is still missing.', con: ['Cumulative ACK', 'Duplicate ACK', 'Sequence numbers'],
      st: [['Sequence number of each segment', tbl(['Segment', 'First byte', 'Last byte'], len.map((l, i) => [i + 1, at[i], at[i] + l - 1]))], ['While the segment is missing', `The receiver has everything before byte ${at[lost - 1]}. ${dups === 1 ? `Segment ${n} causes a duplicate ACK` : `Segments ${lost + 1} to ${n} each cause a duplicate ACK`} with number ${at[lost - 1]}. That is ${dups} duplicate ACK${dups > 1 ? 's' : ''}.`], ['Answer', { dupno: `The ACK for segment ${n} still asks for byte **${v}**.`, before: `Segment ${lost} starts at byte **${v}**.`, dups: `**${v}** duplicate ACK${v > 1 ? 's' : ''}.`, after: `Segment ${lost} fills the gap. The buffered segments are now in order as well, so the ACK jumps to $${end - 1} + 1 = ${end}$.`, fin: `All data up to byte ${end - 1} is in order. The FIN takes number ${end}, so its ACK carries ${end + 1}.` }[ask]]],
      pit: ['A cumulative ACK names the next byte expected, not the last byte received.', 'SYN and FIN each use one sequence number.'],
      chk: () => { const got = new Set([x]); const next = () => { let z = x; while (got.has(z)) z++; return z }; const acks = []; const put = (i) => { for (let z = 0; z < len[i]; z++) got.add(at[i] + z); acks.push(next()) }; len.forEach((_, i) => { if (i !== lost - 1) put(i) }); const last = acks.at(-1); const du = acks.filter((z) => z === last).length - 1; put(lost - 1); const af = acks.at(-1); got.add(af); return { dupno: last, before: last, dups: du, after: af, fin: next() }[ask] },
    }
  },
})
pool({
  id: 'cn-pool-tcpconn', s, tp: 'transport', m: 1, w: 1.3, tpl: 'cn.tcpconn', tags: ['tcp', 'connection-states', 'three-way-handshake'], basis: ['cse-2026-1-cs-8', 'cse-2025-1-cs-12', 'cse-2017-1-cs-14', 'cse-2015-3-cs-22'],
  stem: 'Which of the following statements about TCP connections is/are TRUE?',
  idea: 'A connection is full duplex. Each side numbers its own bytes, opens with SYN and closes its own direction with FIN. RST ends the connection at once.',
  items: [
    ['After the client has sent a FIN and received its ACK, the server can still send data to the client.', true, 'The connection is half-closed: only the direction from client to server is closed.'],
    ['Only the client can start to close a connection.', false, 'Either side may send the first FIN.'],
    ['Both sides can send a FIN at the same time.', true, 'This is a simultaneous close, and TCP handles it.'],
    ['The side that sends the first FIN and closes normally, with no simultaneous close, passes through the TIME_WAIT state.', true, 'It waits so that it can answer a repeated FIN if its last ACK was lost.'],
    ['The initial sequence number of every connection is 0.', false, 'Each side chooses its own initial number, which changes from connection to connection.'],
    ['A SYN segment uses up one sequence number even if it carries no data.', true, 'That is why it can be acknowledged and retransmitted.'],
    ['An ACK segment without data uses up one sequence number.', false, 'Pure ACKs use no sequence number and are not acknowledged.'],
    ['A TCP connection is identified by two IP addresses and two port numbers.', true, 'These four values tell apart all connections of a host.'],
    ['One segment can carry data and an acknowledgement for the other direction together.', true, 'This is called piggybacking.'],
    ['A TCP connection can carry data in only one direction at a time.', false, 'TCP is full duplex: both sides can send at the same time.'],
    ['An RST segment must be acknowledged before the connection ends.', false, 'RST ends the connection at once and is not acknowledged.'],
    ['With cumulative acknowledgements, the loss of one ACK need not cause a retransmission.', true, 'A later ACK also covers the earlier bytes.'],
    ['The receiver can stop the sender by advertising a window of 0.', true, 'The sender then sends no new data except small probes until the window opens.'],
    ['TCP keeps the boundaries between the messages written by the application.', false, 'TCP delivers a stream of bytes. One read may return parts of several writes.'],
    ['Every router on the path keeps the state of the TCP connection.', false, 'The state is kept only in the two end hosts. Ordinary routers handle datagrams.'],
    ['The acknowledgement number is the number of the next byte that the receiver expects.', true, 'All bytes before it have been received in order.'],
  ],
})

/* ── Sequence number size ── */
F({
  id: 'cn-seqwrap-time', s, tp: 'transport', m: 2, w: 0.8, tpl: 'cn.seqwrap', tags: ['wraparound', 'sequence-numbers', 'throughput'], basis: ['cse-2014-3-cs-27', 'cse-2018-cs-25', 'cse-2022-cs-50'],
  gen(r) {
    const n = r.pick([16, 20, 24, 28, 30, 32, 32, 32, 36])
    const R_ = r.pick([1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8, 2e8, 5e8, 1e9, 2e9, 2.5e9, 5e9, 1e10, 4e10])
    const seg = r.bool(0.35) ? r.pick([500, 1000, 1250, 1500]) : 0
    const unit = seg || 1
    const t = (2 ** n * unit * 8) / R_
    const eff = r.bool(0.3) ? r.pick([50, 60, 75, 80]) : 0
    const v = eff ? t / (eff / 100) : t
    if (r.bool(0.4)) {
      const L = r.pick([30, 60, 90, 120, 180, 240])
      const m = (2 ** n * unit * 8) / L / 1e6
      if (m < 0.5 || m > 9e4) return this.gen(r)
      return { t: `A transport protocol numbers ${seg ? `its segments. Every segment carries ${seg} bytes, and` : 'every byte that it sends, and'} the sequence number field has ${n} bits. A sequence number must not be used again within ${L} seconds. The largest rate at which the sender may send data without a break, in Mbps (1M = $10^6$), is ______.`, nat: dp2(m), ap: 'All sequence numbers together cover a fixed amount of data. Sending it must take at least the given time.', con: ['Sequence number wraparound'], st: [['Data covered by all numbers', `$2^{${n}}${seg ? ` \\times ${seg}` : ''} = ${2 ** n * unit}$ bytes, which is $${2 ** n * unit * 8}$ bits.`], ['Largest rate', `$\\frac{${2 ** n * unit * 8}}{${L}} \\approx ${f2(m)} \\times 10^6$ bits per second.`]], chk: () => (Number(2n ** BigInt(n) * BigInt(unit) * 8n) / L) * 1e-6 }
    }
    if (v < 0.5 || v > 40000) return this.gen(r)
    return {
      t: `A TCP-like protocol gives a sequence number to ${seg ? `each segment, and every segment carries ${seg} bytes of data` : 'every byte of data'}. The sequence number field has ${n} bits. ${eff ? `The link has a capacity of ${rate(R_)} and the sender uses ${eff}% of it for data, without a break.` : `The sender sends data without a break at ${rate(R_)}.`} Headers are ignored ${DEC}. The time after which the sequence numbers start to repeat, in seconds, is ______.`,
      nat: dp2(v), ap: 'Find how much data gets different sequence numbers, turn it into bits and divide by the sending rate.', con: ['Sequence number wraparound'],
      st: [['Data before the numbers repeat', `$2^{${n}}${seg ? ` \\times ${seg}` : ''} = ${2 ** n * unit}$ bytes $= ${2 ** n * unit * 8}$ bits.`], ['Sending rate', eff ? `$${eff / 100} \\times ${sci(R_)} = ${sci(R_ * eff / 100)}$ bits per second.` : `$${sci(R_)}$ bits per second.`], ['Time', `$\\frac{${2 ** n * unit * 8}}{${sci(R_ * (eff || 100) / 100)}} \\approx ${f2(v)}$ seconds.`]],
      pit: [seg ? 'Here one number covers a whole segment, not one byte.' : 'The numbers count bytes, while the rate is in bits per second.'],
      chk: () => { let b = 8 * unit; for (let i = 0; i < n; i++) b *= 2; return b / (R_ * (eff || 100) / 100) },
    }
  },
})
F({
  id: 'cn-seqwrap-bits', s, tp: 'transport', m: 2, w: 0.7, lv: 3, tpl: 'cn.seqwrap', tags: ['sequence-numbers', 'wraparound', 'bandwidth-delay-product'], basis: ['cse-2023-cs-40', 'cse-2009-cs-47', 'cse-2022-cs-50'],
  gen(r) {
    const R_ = r.pick([1e7, 2e7, 5e7, 1e8, 2e8, 4e8, 1e9, 2e9, 1e10])
    const L = r.pick([10, 20, 30, 60, 90, 120])
    const rtt = r.pick([20, 40, 50, 80, 100, 150, 200, 300])
    const by = (R_ / 8) * L
    const n = Math.ceil(Math.log2(by))
    const bd = (R_ / 8) * (rtt / 1000)
    const w = Math.ceil(Math.log2(bd))
    if (Math.abs(Math.log2(by) - Math.round(Math.log2(by))) < 0.02 || Math.abs(Math.log2(bd) - Math.round(Math.log2(bd))) < 0.02) return this.gen(r)
    const t0 = `A new reliable byte-stream protocol, similar to TCP, runs over a path with a bandwidth of ${rate(R_)} and a round trip time (RTT) of ${rtt} ms ${DEC}. It gives every byte its own sequence number. A segment can stay in the network for at most ${L} seconds, so a sequence number must not be used again within ${L} seconds, even when the sender uses the full bandwidth.`
    const s1 = ['Sequence number field', `Bytes sent in ${L} seconds: $\\frac{${sci(R_)} \\times ${L}}{8} = ${sci(by)}$. We need $2^n \\ge ${sci(by)}$. Since $2^{${n - 1}} = ${2 ** (n - 1)}$ is too small and $2^{${n}} = ${2 ** n}$ is enough, $n = ${n}$.`]
    const s2 = ['Window field', `To keep the path full, the sender must be able to have $\\frac{${sci(R_)} \\times ${rtt / 1000}}{8} = ${sci(bd)}$ bytes in flight. We need $2^w \\ge ${sci(bd)}$, so $w = ${w}$.`]
    const ap = 'The sequence numbers must cover all the bytes sent during the lifetime of a segment. The window must cover the bytes sent during one RTT.'
    const con = ['Sequence number wraparound', 'Bandwidth-delay product']
    const lo = (z) => { let b = 0; while (2 ** b < z) b++; return b }
    const ask = r.pick(['n', 'sum', 'msq', 'w'])
    if (ask === 'msq') {
      const o = [n - 2, n - 1, n, n + 1, n + 2, n + 4]
      const sh = r.int(0, 2)
      return { t: `${t0} Which of the following is/are valid lengths of the sequence number field?`, msq: o.slice(sh, sh + 4).map((b) => [`${b} bits`, b >= n, `$2^{${b}} = ${2 ** b}$ is ${b >= n ? 'at least' : 'less than'} $${sci(by)}$.`]), keep: true, ap, con, st: [s1, ['Valid lengths', `Every length of ${n} bits or more is valid.`]], pit: ['The RTT is not needed here. The lifetime of a segment decides.'], chk: () => lo(by) === n }
    }
    if (ask === 'sum') return { t: `${t0} The window field holds the window size in bytes, with no scaling, and must be able to hold the bandwidth-delay product of the path. Let $n$ be the least number of bits for the sequence number field and $w$ the least number of bits for the window field. The value of $n + w$ is ______.`, nat: n + w, ap, con, st: [s1, s2, ['Add', `$${n} + ${w} = ${n + w}$.`]], chk: () => lo(by) + lo(bd) }
    if (ask === 'w') return { t: `${t0.split(' A segment can stay')[0]} The window field in its header holds the window size in bytes, with no scaling. The receiver buffer is never a limit. The least number of bits in the window field that lets one connection use the full bandwidth is ______.`, nat: w, ap: 'To keep the path busy, one RTT of data must be allowed in flight. The window field must be able to hold that number.', con: ['Bandwidth-delay product', 'Window field'], st: [['Bytes in flight', `$\\frac{${sci(R_)} \\times ${rtt / 1000}}{8} = ${sci(bd)}$ bytes.`], ['Bits', `$2^{${w - 1}} - 1 = ${2 ** (w - 1) - 1}$ is too small and $2^{${w}} - 1 = ${2 ** w - 1}$ is enough, so ${w} bits are needed.`]], chk: () => { let b = 1; while (2 ** b - 1 < bd) b++; return b } }
    return { t: `${t0} The least number of bits in the sequence number field is ______.`, nat: n, ap, con, st: [['Bytes sent in the lifetime', `$\\frac{${sci(R_)} \\times ${L}}{8} = ${sci(by)}$ bytes.`], ['Bits needed', `$2^{${n - 1}} = ${2 ** (n - 1)}$ is too small and $2^{${n}} = ${2 ** n}$ is enough, so ${n} bits are needed.`]], pit: ['The RTT is not needed here.', 'Bytes are numbered, so divide the bit rate by 8.'], chk: () => lo(by) }
  },
})
F({
  id: 'cn-tcp-rwnd', s, tp: 'transport', m: 1, w: 0.6, tpl: 'cn.seqwrap', tags: ['bandwidth-delay-product', 'throughput', 'flow-control'], basis: ['cse-2015-2-cs-34', 'cse-2022-cs-50'],
  gen(r) {
    const kb = r.pick([8, 16, 32, 64, 128, 256])
    const rtt = r.pick([10, 20, 40, 50, 80, 100, 128, 160, 200, 250])
    const B = kb * 1024
    const m = (B * 8) / rtt / 1000
    const C_ = r.pick([10, 20, 50, 100, 200, 500, 1000])
    if (m >= C_ * 0.9) return this.gen(r)
    const ask = r.bool()
    const u = (100 * m) / C_
    if (!ask && u < 1) return this.gen(r)
    return {
      t: `A TCP sender and receiver are connected by a path with a bandwidth of ${C_ === 1000 ? '1 Gbps' : `${C_} Mbps`} and a round trip time of ${rtt} ms. The receiver always advertises a window of ${kb} KB (1 KB = 1024 bytes), and there is no loss. The congestion window is larger than this and segment transmission times are ignored. ${ask ? 'The largest throughput of the connection, in Mbps (1M = $10^6$), is' : 'The percentage of the bandwidth that the connection can use at most (1M = $10^6$) is'} ______.`,
      nat: dp2(ask ? m : u), ap: 'The sender can have at most one window of data in flight, so it delivers one window per round trip time.', con: ['Window-limited throughput'],
      st: [['Data in one window', `$${kb} \\times 1024 \\times 8 = ${B * 8}$ bits.`], ['Throughput', `$\\frac{${B * 8}}{${rtt / 1000}} \\approx ${f2(m)} \\times 10^6$ bits per second.`], ...(ask ? [] : [['Share of the bandwidth', `$\\frac{${fx(m, 4)}}{${C_}} \\times 100 \\approx ${f2(u)}\\%$.`]])],
      chk: () => { const bits = 1000 * B * 8; const t = (1000 * rtt) / 1000; return ask ? bits / t / 1e6 : (100 * bits) / t / (C_ * 1e6) },
    }
  },
})

/* ── Socket API ── */
pool({
  id: 'cn-pool-sockets', s, tp: 'transport', m: 1, w: 0.6, tpl: 'cn.sockets', tags: ['sockets', 'tcp'], basis: ['cse-2014-2-cs-24', 'cse-2015-2-cs-20', 'cse-2017-2-cs-18', 'cse-2021-1-cs-44'],
  stem: 'Which of the following statements about the socket API with TCP (stream) sockets is/are TRUE?',
  idea: 'A server calls socket, bind, listen, accept. A client calls socket, connect. accept returns a new socket for each connection; the listening socket stays open.',
  items: [
    ['The call accept() returns a new socket, and the listening socket keeps waiting for other clients.', true, 'Each connection has its own socket.'],
    ['After listen(), the server uses the same listening socket to exchange data with every client.', false, 'Data goes through the sockets that accept() returns.'],
    ['A client can call connect() without calling bind() first.', true, 'The system then chooses a free local port.'],
    ['A blocking accept() returns at once with an error when no client is waiting.', false, 'It waits until a connection is ready.'],
    ['connect() on a TCP socket starts the three-way handshake.', true, 'It sends a SYN to the server.'],
    ['listen() blocks until the first client connects.', false, 'It only marks the socket as passive and sets the queue length. accept() is the call that waits.'],
    ['The sockets returned by accept() on one listening socket all use the same local port number.', true, 'They differ in the address and port of the client.'],
    ['bind() connects the socket of the client to the address of the server.', false, 'bind() gives a socket its local address and port. connect() names the remote end.'],
    ['One call of recv() may return fewer bytes than the peer sent with one send().', true, 'TCP is a byte stream and does not keep message boundaries.'],
    ['A return value of 0 from recv() with a non-zero buffer length means that the peer has closed its sending side.', true, 'It marks the end of the stream.'],
    ['A server must call connect() before it can send data to a client.', false, 'The connection already exists when accept() returns.'],
    ['Two server processes for different services on one host use different port numbers to be told apart.', true, 'The port number selects the process that gets the data.'],
    ['The handshake can be completed by the kernel of the server before the server process calls accept().', true, 'Finished connections wait in the queue of the listening socket.'],
    ['Without listen(), a stream socket that is only bound to a port accepts incoming connections.', false, 'A connection request to it is refused, because the socket is not passive.'],
  ],
})
const SRV = ['socket()', 'bind()', 'listen()', 'accept()', 'recv()', 'send()', 'close()']
const CLI = ['socket()', 'connect()', 'send()', 'recv()', 'close()']
F({
  id: 'cn-sock-order', s, tp: 'transport', m: 1, w: 0.5, tpl: 'cn.sockets', tags: ['sockets', 'tcp', 'three-way-handshake'], basis: ['cse-2015-2-cs-20', 'cse-2014-2-cs-24'],
  gen(r) {
    if (r.bool(0.35)) {
      const what = r.pick([['a TCP server that has just called listen() and now wants to wait for a client', 'accept()', 'It takes the first finished connection from the queue and waits if there is none.'], ['a TCP client that has created a socket and wants to start the three-way handshake with a server', 'connect()', 'It makes the client send a SYN to the address of the server.'], ['a TCP server that has created a socket and wants to give it a fixed port number', 'bind()', 'It gives the socket its local address and port.'], ['a TCP server that has bound a socket and wants the kernel to queue connection requests for it', 'listen()', 'It turns the socket into a passive one with a queue.'], ['a TCP server that wants to get a new socket for one particular client', 'accept()', 'It returns a new connected socket.'], ['a process that wants an end point for communication before anything else can be done', 'socket()', 'It creates the socket and returns its descriptor.']])
      const role = { 'accept()': 'accept() is called by a server to take a finished connection.', 'connect()': 'connect() is called by a client to open a connection.', 'bind()': 'bind() gives a socket its local address and port.', 'listen()': 'listen() turns a bound socket into a passive one.', 'socket()': 'socket() creates the end point.', 'send()': 'send() works only on a connected socket.' }
      const w = r.sample(Object.keys(role).filter((x) => x !== what[1]), 3)
      return { t: `Consider ${what[0]}. Which one of the following calls of the socket API does it need next?`, mcq: { c: [what[1], what[2]], w: w.map((x) => [x, role[x]]) }, ap: 'Remember what each call does: socket creates, bind names, listen makes passive, accept waits for a client, connect opens the connection.', con: ['Socket API'], st: [['Order of calls', 'Server: socket, bind, listen, accept, then data. Client: socket, connect, then data.'], ['Choose the call', `${what[1]}: ${what[2]}`]], chk: () => true }
    }
    const srv = r.bool(0.65)
    const full = srv ? SRV : CLI
    const kind = r.int(0, 2)
    const seq = srv ? [full, full.slice(0, 5), ['socket()', 'bind()', 'listen()', 'accept()', 'send()', 'close()']][kind] : [full, full.slice(0, 4), ['socket()', 'connect()', 'recv()', 'close()']][kind]
    const job = srv ? ['waits for one client, reads its request, answers it and closes the connection', 'waits for one client and reads its request', 'waits for one client, sends it the time of day without reading anything, and closes the connection'][kind] : ['sends a request to a server, reads the answer and closes the connection', 'sends a request to a server and reads the answer', 'connects to a time server, reads the time that the server sends without being asked, and closes the connection'][kind]
    const sw = (a, b) => { const x = [...seq]; [x[a], x[b]] = [x[b], x[a]]; return x }
    const A = ' → '
    const wr = srv
      ? [[sw(1, 2), 'listen() must come after bind(), so that clients can find the port that the socket listens on.'], [sw(2, 3), 'accept() works only on a listening socket.'], [seq.map((x) => (x === 'accept()' ? 'connect()' : x)), 'connect() is the call of the client. A server waits with accept().'], [[seq[0], seq[2], seq[3], seq[1], ...seq.slice(4)], 'bind() must be done before the socket listens and accepts.']]
      : [[sw(1, 2), 'No data can be exchanged before connect() has succeeded.'], [['socket()', 'listen()', 'accept()', ...seq.slice(2)], 'listen() and accept() are calls of a server.'], [seq.map((x) => (x === 'connect()' ? 'accept()' : x)), 'accept() waits for a client. The client itself must call connect().'], [['connect()', 'socket()', ...seq.slice(2)], 'The socket must exist before it can be connected.']]
    return {
      t: `A TCP ${srv ? 'server that listens on a fixed, well-known port' : 'client'} ${job}. All calls succeed. Which one of the following is a correct order of its socket calls?`,
      mcq: { c: [seq.join(A), srv ? 'Create, name, make passive, wait for the client, then use the connection.' : 'Create, connect, then use the connection.'], w: r.shuffle(wr).map(([x, y]) => [x.join(A), y]) },
      ap: srv ? 'A server creates a socket, gives it a port, makes it passive, and only then waits for a client.' : 'A client creates a socket and connects it. Only then can data flow.', con: ['Socket API'],
      st: [['Set up', srv ? 'socket() creates the end point, bind() gives it the fixed port, listen() makes it passive.' : 'socket() creates the end point. No bind() is needed: the system picks a local port.'], ['Connect', srv ? 'accept() waits for a client and returns a connected socket.' : 'connect() runs the three-way handshake with the server.'], ['Use the connection', `Then the program calls ${seq.slice(srv ? 4 : 2).join(', ')}.`]], chk: () => true,
    }
  },
})
F({
  id: 'cn-sock-count', s, tp: 'transport', m: 1, w: 0.4, tpl: 'cn.sockets', tags: ['sockets', 'tcp'], basis: ['cse-2017-2-cs-18', 'cse-2014-2-cs-24'],
  gen(r) {
    const a = r.int(3, 20)
    const c = r.int(1, a - 2)
    const h = r.int(2, 4)
    const per = r.int(2, 5)
    const port = r.pick([80, 5000, 7000, 8080, 9000])
    const ask = r.pick(['open', 'total', 'tuple', 'two'])
    const o = {
      open: [`A single-process TCP server creates one socket and listens on port ${port}. It has returned from accept() ${a} times, once for each client, and has closed the connected sockets of ${c} of these clients. The listening socket is still open. The number of sockets that the server process has open now is`, a - c + 1, [['Listening socket', 'One socket listens and stays open.'], ['Connected sockets', `accept() has returned ${a} new sockets and ${c} are closed: $${a} - ${c} = ${a - c}$ remain.`], ['Total', `$1 + ${a - c} = ${a - c + 1}$.`]], () => { const s_ = new Set(['L']); range(1, a).forEach((i) => s_.add(i)); range(1, c).forEach((i) => s_.delete(i)); return s_.size }],
      total: [`A TCP server listens on port ${port} with one socket. ${a} clients on different hosts are connected to it, each by one connection, and the server has accepted all of them. No socket has been closed. The total number of sockets that exist for this service at the server and at all the clients together is`, 2 * a + 1, [['At the server', `One listening socket and ${a} connected sockets: ${a + 1}.`], ['At the clients', `Each client has one socket: ${a}.`], ['Total', `$${a + 1} + ${a} = ${2 * a + 1}$.`]], () => 1 + range(1, a).reduce((z) => z + 2, 0)],
      tuple: [`Each of ${h} client hosts, with different IP addresses, has ${per} TCP connections open to port ${port} of the same server. The server has accepted all of them, and every connected socket at the server is still open. The number of different local port numbers used by these connected sockets at the server is`, 1, [['Sockets at the server', `There are $${h} \\times ${per} = ${h * per}$ connected sockets.`], ['Their local port', `All of them have the local port ${port}. They are told apart by the IP address and port of the client. So there is only **1** local port number.`]], () => new Set(range(1, h * per).map(() => port)).size],
      two: [`A TCP server process listens on two ports, ${port} and ${port + 1}, with one socket for each. It has accepted ${a} connections on the first port and ${c} connections on the second, and all of them are still open. The number of sockets that the server process has open is`, a + c + 2, [['Listening sockets', 'Two, one for each port.'], ['Connected sockets', `$${a} + ${c} = ${a + c}$, one for each accepted connection.`], ['Total', `$2 + ${a + c} = ${a + c + 2}$.`]], () => [a, c].reduce((z, x) => z + x + 1, 0)],
    }[ask]
    return { t: `${o[0]} ______.`, nat: o[1], ap: 'accept() returns a new socket for every connection. The listening socket is separate and all connected sockets share its port number.', con: ['Listening and connected sockets'], st: o[2], chk: o[3] }
  },
})
