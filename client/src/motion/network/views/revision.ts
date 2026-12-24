/* The figures of chapter 14, Revision (docs/ui/network-figures.md). They bring rules of several chapters into one picture. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel, type PlotPanel, type TablePanel, type Tone } from '../picture.ts'
import { minFrame, pureAloha, slottedAloha } from '../rules/access.ts'
import { blockSize, broadcastOf, ipBits, maskOf, networkOf, parseIp, showIp, usableHosts } from '../rules/ip.ts'
import { bitsFor, efficiency, windowFor } from '../rules/window.ts'

const short = (x: number, digits = 3) => String(Number(x.toPrecision(digits)))
const percent = (x: number) => `${short(x * 100)}%`
const group = (x: number) => x.toLocaleString('en-US')

/* ---------------------------------------------- what the question shows */

/** The signs in the order they are tried; the first that the words of the question hold names the topic. */
const SIGNS: { sign: string; test: RegExp; topic: string; move: string }[] = [
  { sign: 'an address', test: /\b\d+\.\d+\.\d+\.\d+|\/\d\d\b|subnet mask/, topic: 'IP addressing', move: 'write the octet in which the mask ends in bits' },
  { sign: 'cwnd, ssthresh, segments', test: /cwnd|ssthresh|congestion window|\bMSS\b/, topic: 'TCP', move: 'make a table with one row for each round trip' },
  { sign: 'routers with costs', test: /distance vector|link state|\bcosts?\b|routing table of/, topic: 'Routing', move: 'draw the graph and mark what each router knows' },
  { sign: 'a rate and a time', test: /[kMG]bps|\bms\b|\bkm\b|µs/, topic: 'One link', move: 'work out Tt, Tp and a before anything else' },
  { sign: 'a string of bits', test: /\b[01]{4,}\b|polynomial|parity/, topic: 'Errors and codes', move: 'write the bits in a row and number the places' },
  { sign: 'only words', test: /./, topic: 'Layers and protocols', move: 'ask which machine reads this, and on which layer' },
]

/* ----------------------------------------- a formula you are not sure of */

interface Doubt {
  name: string
  ask: string
  /** Its two readings, the right one first. */
  tex: [string, string]
  tests: { name: string; why: string; seen: string; gives: [string, string] }[]
}
const DOUBTS: Record<string, Doubt> = {
  wait: {
    name: 'Stop-and-Wait', ask: 'Is it 1 + 2a or 1 + a?', tex: [String.raw`\frac{1}{1+2a}`, String.raw`\frac{1}{1+a}`],
    tests: [
      { name: 'A link of length 0', why: 'With a = 0 the sender never waits. The efficiency must be 1. Both pass, so this case cannot decide.', seen: '1', gives: [short(efficiency(1, 1)), short(1 / 1)] },
      { name: 'Draw the smallest real case', why: 'Take Tt = 1 and Tp = 1. One unit of sending, one there, one back: three units in the cycle, one of them useful.', seen: '1/3', gives: ['1/3', '1/2'] },
    ],
  },
  window: {
    name: 'Selective Repeat', ask: 'Is it 2^(k−1) or 2^k − 1?', tex: ['2^{k-1}', '2^k - 1'],
    tests: [
      { name: 'One bit', why: 'With k = 1 there are the numbers 0 and 1, and one frame may be out. Both readings say 1. Take a larger case.', seen: '1', gives: [String(2 ** 0), String(2 ** 1 - 1)] },
      { name: 'Two bits, all ACKs lost', why: 'Send 0, 1, 2. All arrive, so the receiver now waits for 3, 0, 1. The ACKs are lost and 0 comes again: it is taken for a new frame. Three is too many.', seen: '2', gives: [String(2 ** 1), String(2 ** 2 - 1)] },
    ],
  },
  hosts: {
    name: 'Hosts in a block', ask: 'Is it 2^h − 2 or 2^h?', tex: ['2^h - 2', '2^h'],
    tests: [
      { name: 'Write out the smallest block', why: 'h = 2 gives .0, .1, .2 and .3. The first names the network, the last means everybody. Two are left for hosts.', seen: '2', gives: [String(usableHosts(30)), String(2 ** 2)] },
    ],
  },
  frame: {
    name: 'CSMA/CD frame', ask: 'Is it 2 Tp R or Tp R?', tex: [String.raw`2\,T_p R`, String.raw`T_p R`],
    tests: [
      { name: 'Check the units', why: 'Seconds times bits per second are bits. Both readings give bits, so the units cannot decide.', seen: 'bits', gives: ['bits', 'bits'] },
      { name: 'The worst collision', why: 'Tp is 5 µs and R is 10 Mbps. The far host starts after almost 5 µs, and its signal needs 5 µs back. The sender must still be sending at 10 µs.', seen: '100', gives: [short(minFrame({ rate: 1e7, length: 1000, speed: 2e8 })), short(minFrame({ rate: 1e7, length: 1000, speed: 2e8 }) / 2)] },
    ],
  },
  baud: {
    name: 'Bits from symbols', ask: 'Is it S × M or S log₂ M?', tex: [String.raw`S \log_2 M`, String.raw`S \times M`],
    tests: [{ name: 'Two levels', why: 'High and low can say 1 and 0, and nothing more. So one symbol is one bit, and the bit rate must be S.', seen: '1 S', gives: [`${Math.log2(2)} S`, `${2} S`] }],
  },
  pipe: {
    name: 'A pipeline', ask: 'Is it N + h − 1 or N + h?', tex: [String.raw`(N + h - 1)\,T_t`, String.raw`(N + h)\,T_t`],
    tests: [
      { name: 'One packet, one link', why: 'It is sent once, and that is all: one Tt.', seen: '1 Tt', gives: [`${1 + 1 - 1} Tt`, `${1 + 1} Tt`] },
      { name: 'Two packets, two links', why: 'The first crosses link 1, then link 2. The second follows one step behind. Together three steps.', seen: '3 Tt', gives: [`${2 + 2 - 1} Tt`, `${2 + 2} Tt`] },
    ],
  },
  ack: {
    name: 'An ACK with a size', ask: 'Trick: η = k / (k + 2) for a = 1 / k', tex: [String.raw`\frac{T_t}{T_t + 2T_p + T_{ack}}`, String.raw`\frac{k}{k+2}`],
    tests: [
      { name: 'The ACK takes no time', why: 'Tt = 8, Tp = 1, so k = 8. The cycle is 8 + 1 + 1 = 10. The trick is right.', seen: '8/10', gives: [`8/${8 + 2}`, `8/${8 + 2}`] },
      { name: 'Now the ACK takes 1', why: 'One word of the question changed. The cycle is 8 + 1 + 1 + 1 = 11, and the trick still says 10.', seen: '8/11', gives: [`8/${8 + 2 + 1}`, `8/${8 + 2}`] },
    ],
  },
  hole: {
    name: 'A block with a hole', ask: 'Trick: a route owns 2^(32−p) addresses', tex: [String.raw`2^{32-p} - \text{blocks inside}`, String.raw`2^{32-p}`],
    tests: [
      { name: 'One route alone', why: 'Only 10.0.0.0/24 is in the table. All 256 addresses go its way.', seen: '256', gives: [String(blockSize({ first: 0, length: 24 })), String(blockSize({ first: 0, length: 24 }))] },
      { name: 'A longer prefix inside', why: '10.0.0.64/26 joins the table with another next hop. Its 64 addresses now leave there: the longest prefix wins.', seen: '192', gives: [String(blockSize({ first: 0, length: 24 }) - blockSize({ first: 0, length: 26 })), String(blockSize({ first: 0, length: 24 }))] },
    ],
  },
  switch: {
    name: 'Switch or router', ask: 'Trick: frames = machines between + 1', tex: [String.raw`\text{routers} + 1`, String.raw`\text{machines} + 1`],
    tests: [
      { name: 'Three routers in a row', why: 'Each opens the frame and builds a new one: four frames. Both counts agree.', seen: '4', gives: ['4', '4'] },
      { name: 'One of them is a switch', why: 'Two routers and a switch. The switch passes the frame on as it is, so there are only three.', seen: '3', gives: ['3', '4'] },
    ],
  },
}

/* ------------------------------------------------- one link, every number */

const linkNumbers = (L: number, R: number, tp: number) => {
  const tt = L / (R * 1000)
  const a = tp / tt
  return { tt, a, one: efficiency(1, 1 + 2 * a), full: windowFor(1, 1 + 2 * a) }
}

export const views: Views = {
  signs: view<{ questions: { name: string; text: string }[] }>({
    problems: (d) => d.questions.flatMap((q) => (SIGNS.some((s) => s.test.test(q.text)) ? [] : [`no sign in “${q.name}”`])),
    controls: (d) => [{ kind: 'choice', key: 'q', label: 'Question', options: d.questions.map((q, i) => [String(i), q.name]) }],
    make: (d, input) => {
      const q = d.questions[Number(input.q)]
      const hit = SIGNS.findIndex((s) => s.test.test(q.text))
      const table = (upTo: number): TablePanel => ({
        id: 'signs', kind: 'table', cols: ['Do you see …', '', 'Topic'],
        rows: SIGNS.map((s, i) => ({ id: `s${i}`, cells: [s.sign, i < upTo ? 'no' : i === upTo ? 'yes' : '', i === upTo ? s.topic : ''], tone: i === upTo ? 'now' : i < upTo ? 'gone' : undefined })),
      })
      const n = net(q.name)
      n.step('Read the numbers, not the story', `“${q.text}”`, [{ ...table(-1) }])
      if (hit > 0) n.step(hit === 1 ? 'The first sign is not there' : `The first ${hit} signs are not there`, `Go down the list and stop at the first yes. Here there is no ${SIGNS[0].sign.replace(/^an? /, '')}${hit > 1 ? `, and none of the next ${hit > 2 ? `${hit - 1} signs` : 'sign'} either` : ''}.`, [{ ...table(hit - 1), rows: SIGNS.map((s, i) => ({ id: `s${i}`, cells: [s.sign, i < hit ? 'no' : '', ''], tone: i < hit ? ('gone' as const) : undefined })) }])
      n.step(SIGNS[hit].topic, `You see ${SIGNS[hit].sign}. First move: ${SIGNS[hit].move}.`, [table(hit)], { result: SIGNS[hit].topic })
      return n.done()
    },
  }),

  doubt: view<{ about: string[] }>({
    problems: (d) => d.about.filter((k) => !DOUBTS[k]).map((k) => `there is no doubt “${k}”`),
    controls: (d) => (d.about.length > 1 ? [{ kind: 'choice', key: 'about', label: 'Formula', options: d.about.map((k) => [k, DOUBTS[k].name]) }] : []),
    make: (data, input) => {
      const d = DOUBTS[input.about ?? data.about[0]]
      const n = net(d.ask)
      const show = (upTo: number): Panel[] => [
        { id: 'f', kind: 'formula', lines: d.tex.map((tex, i) => ({ id: `t${i}`, tex, tone: upTo === d.tests.length ? (i ? 'bad' : 'done') : undefined })) },
        {
          id: 't', kind: 'table', cols: ['Test', 'True', '1st', '2nd'],
          rows: d.tests.slice(0, upTo).map((t, i) => ({ id: `r${i}`, cells: [`case ${i + 1}`, t.seen, ...t.gives], tones: [undefined, 'done', ...t.gives.map((g): Tone => (g === t.seen ? 'done' : 'bad'))] })),
        },
      ]
      n.step(d.ask, 'You remember two readings. Do not guess: ask a case so small that you can see the truth without a formula.', show(0))
      d.tests.forEach((t, i) => n.step(t.name, t.why, show(i + 1), t.gives[1] === t.seen ? {} : { result: `the first is right: ${t.gives[0]}` }))
      return n.done()
    },
  }),

  chain: view<{ asks: { name: string; text: string; parts: [string, string, string][] }[] }>({
    problems: (d) => d.asks.filter((q) => q.parts.length < 2).map((q) => `“${q.name}” has only one part`),
    controls: (d) => (d.asks.length > 1 ? [{ kind: 'choice', key: 'q', label: 'Question', options: d.asks.map((q, i) => [String(i), q.name]) }] : []),
    make: (d, input) => {
      const q = d.asks[Number(input.q ?? 0)]
      const table = (upTo: number): TablePanel => ({
        id: 'parts', kind: 'table', cols: ['Part', 'Chapter', 'Gives'],
        rows: q.parts.map(([chapter, , gives], i) => ({ id: `p${i}`, cells: [String(i + 1), upTo < 0 ? '?' : chapter, i < upTo ? gives : ''], tone: i === upTo - 1 ? ('now' as const) : i < upTo ? ('done' as const) : undefined })),
      })
      const n = net(q.name)
      n.step('One question, how many chapters?', `“${q.text}”`, [table(-1)])
      n.step('Cut it', 'Each part belongs to one chapter. What one part gives, the next one needs.', [table(0)])
      q.parts.forEach(([chapter, how, gives], i) => n.step(chapter, how, [table(i + 1)], i === q.parts.length - 1 ? { result: gives } : {}))
      return n.done()
    },
  }),

  link: view<{ bits: number; mbps: number; ms: number }>({
    controls: (d) => [
      { kind: 'number', key: 'bits', label: 'Frame, bits', min: 1000, max: 20000, step: 1000, value: d.bits },
      { kind: 'number', key: 'mbps', label: 'Rate, Mbps', min: 1, max: 10, value: d.mbps },
      { kind: 'number', key: 'ms', label: 'One way, ms', min: 1, max: 40, value: d.ms },
    ],
    make: (_, input) => {
      const [L, R, tp] = [Number(input.bits), Number(input.mbps), Number(input.ms)]
      const { tt, a, one, full } = linkNumbers(L, R, tp)
      const [gbn, sr] = [bitsFor(full + 1), bitsFor(2 * full)]
      const rows = [
        { id: 'tt', cells: ['Sending Tt', 'L / R', `${short(tt)} ms`] },
        { id: 'a', cells: ['a', 'Tp / Tt', short(a)] },
        { id: 'one', cells: ['Stop-and-Wait', '1 / (1 + 2a)', percent(one)] },
        { id: 'w', cells: ['Full window', '1 + 2a, up', String(full)] },
        { id: 'k', cells: ['Bits, Go-Back-N', 'W + 1 numbers', String(gbn)] },
        { id: 'k2', cells: ['Bits, Sel. Repeat', '2W numbers', String(sr)] },
        { id: 'min', cells: ['CSMA/CD frame', '2 Tp R', `${group(2 * tp * R * 1000)} bits`] },
      ]
      const n = net('One link, every number')
      const span = tt + 2 * tp
      const show = (upTo: number): Panel[] => [
        { id: 'time', kind: 'time', span, lanes: [{ id: 'a', name: 'A', x: 0 }, { id: 'b', name: 'B', x: 1 }], sends: [{ id: 'f', from: 'a', to: 'b', at: 0, tt, tp, tone: upTo ? 'seen' : 'now' }, { id: 'k', from: 'b', to: 'a', at: tt + tp, tt: 0, tp, tone: 'seen' }], now: upTo > 1 ? span : tt + tp },
        { id: 'n', kind: 'table', beside: true, cols: ['Asked', 'How', 'Here'], rows: rows.map((r, i) => ({ ...r, cells: i < upTo ? r.cells : [r.cells[0], r.cells[1], ''], tone: i === upTo - 1 ? ('now' as const) : undefined })) },
      ]
      n.step('Three numbers are given', `${group(L)} bits, ${R} Mbps, ${tp} ms one way. Everything else in the table comes from these.`, show(0))
      n.step('First the time to send', `${group(L)} bits at ${group(R * 1000)} bits a millisecond.`, show(1))
      n.step('Then a, the length of the link in frames', `${tp} ms on the way against ${short(tt)} ms of sending. From here on, only a counts.`, show(2))
      n.step('One frame at a time', `The cycle is 1 + 2a = ${short(1 + 2 * a)} sendings long, and one of them is useful.`, show(3))
      n.step('The window that never waits', `It must fill the whole cycle: ${short(1 + 2 * a)}, rounded up. A part of a frame cannot be sent.`, show(4))
      n.step('Its numbers in bits', `Go-Back-N needs one number more than the window, Selective Repeat twice the window: ${full + 1} and ${2 * full} numbers.`, show(6))
      n.step('The same link, shared', 'On a shared cable the sender must still be sending when the news of a collision comes back: 2 Tp, in bits.', show(7), { result: `a = ${short(a)} decides it all` })
      return n.done()
    },
  }),

  compare: view<{ a: number; window: number }>({
    controls: (d) => [{ kind: 'number', key: 'a', label: 'a in tenths', min: 1, max: 40, value: d.a }, { kind: 'number', key: 'w', label: 'Window', min: 2, max: 15, value: d.window }],
    make: (_, input) => {
      const [a0, W] = [Number(input.a) / 10, Number(input.w)]
      const xs = Array.from({ length: 41 }, (_, i) => i / 10)
      const ways: { id: string; name: string; f: (a: number) => number; why: string }[] = [
        { id: 'saw', name: 'Stop-and-Wait', f: (a) => efficiency(1, 1 + 2 * a), why: 'One frame for each cycle of 1 + 2a. It falls at once.' },
        { id: 'win', name: `Window ${W}`, f: (a) => efficiency(W, 1 + 2 * a), why: `${W} frames for each cycle. It stays at 1 until 1 + 2a is larger than ${W}, then it falls as well.` },
        { id: 'cd', name: 'CSMA/CD', f: (a) => 1 / (1 + 6.44 * a), why: 'Collisions cost about e turns of 2a, and the frame has to leave the cable. So a counts 6.44 times.' },
        { id: 'slot', name: 'Slotted ALOHA', f: () => slottedAloha(1), why: 'Nobody listens, so the length of the link does not matter. At its best 1/e of the slots carry a frame.' },
        { id: 'pure', name: 'Pure ALOHA', f: () => pureAloha(0.5), why: 'Without slots the dangerous time is twice as long, and half of that is left.' },
      ]
      const n = net('Five ways to use a link')
      const show = (upTo: number): Panel[] => {
        const plot: PlotPanel = {
          id: 'plot', kind: 'plot', x: { label: 'a = Tp / Tt', min: 0, max: 4 }, y: { label: 'efficiency', min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1] },
          lines: ways.slice(0, upTo).map((w, i) => ({ id: w.id, points: xs.map((x): [number, number] => [x, w.f(x)]), tone: i === upTo - 1 ? 'now' : 'seen', dash: i > 2 })),
          points: upTo ? [{ id: 'here', x: a0, y: ways[upTo - 1].f(a0), tone: 'now' }] : [],
          marks: [{ id: 'a', axis: 'x', at: a0, label: `a = ${short(a0)}` }],
        }
        return [plot, { id: 'v', kind: 'table', beside: true, cols: ['Way', `at a = ${short(a0)}`], rows: ways.map((w, i) => ({ id: w.id, cells: [w.name, i < upTo ? percent(w.f(a0)) : ''], tone: i === upTo - 1 ? ('now' as const) : undefined })) }]
      }
      ways.forEach((w, i) => n.step(w.name, w.why, show(i + 1), { result: percent(w.f(a0)) }))
      return n.done()
    },
  }),

  block: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ip', label: 'Address and prefix', tries: d.tries, max: 18 }],
    make: (_, input) => {
      const m = /^\s*([\d.]+)\s*\/\s*(\d+)\s*$/.exec(input.ip)
      if (!m || Number(m[2]) < 17 || Number(m[2]) > 30) throw new Error('Write an address and a prefix from /17 to /30, like 172.16.75.9/20.')
      const [ip, p] = [parseIp(m[1]), Number(m[2])]
      const [first, last] = [networkOf(ip, p), broadcastOf(ip, p)]
      const at = Math.floor((p - 1) / 8)
      const octet = (x: number) => (x >>> (24 - 8 * at)) & 255
      const step = 256 - octet(maskOf(p))
      const bits = (id: string, name: string, x: number, tone?: Tone) => ({ id, name, cells: [...ipBits(x)].slice(8 * at, 8 * at + 8).map((v, i) => ({ v, tone: 8 * at + i < p ? undefined : tone })) })
      const table = (upTo: number): Panel => ({
        id: 'r', kind: 'table', cols: ['Asked', 'Answer'],
        rows: [['Mask', showIp(maskOf(p))], ['Step', `${step} in octet ${at + 1}`], ['Network', showIp(first)], ['Broadcast', showIp(last)], ['Hosts', group(usableHosts(p))]].map(([k, v], i) => ({ id: k, cells: [k, i < upTo ? v : ''], tone: i === upTo - 1 ? 'now' : undefined })),
      })
      const rows = (k: number) => [bits('ip', `octet ${at + 1}`, ip, 'now'), ...(k > 1 ? [bits('net', 'network', first, k === 2 ? 'now' : 'seen')] : []), ...(k > 2 ? [bits('all', 'broadcast', last, k === 3 ? 'now' : 'seen')] : [])]
      const n = net('An address and its block')
      n.step('Find the octet in which the mask ends', `/${p} is ${at} whole octets and ${p - 8 * at} bits of the next. Only octet ${at + 1} needs work: ${octet(ip)}.`, [{ id: 'b', kind: 'bits', rows: rows(1) }, table(1)])
      n.step('Blocks begin every 256 − mask', `The mask octet is ${octet(maskOf(p))}, so the blocks begin at multiples of ${step}.`, [{ id: 'b', kind: 'bits', rows: rows(1) }, table(2)])
      n.step('Host bits to 0: the network', `The largest multiple of ${step} that is not above ${octet(ip)} is ${octet(first)}.`, [{ id: 'b', kind: 'bits', rows: rows(2) }, table(3)])
      n.step('Host bits to 1: the broadcast', `${octet(first)} + ${step} − 1 = ${octet(last)}${at < 3 ? ', and all octets behind it are 255' : ''}.`, [{ id: 'b', kind: 'bits', rows: rows(3) }, table(4)])
      n.step('What is between them', `2^${32 - p} addresses, without the first and the last.`, [{ id: 'b', kind: 'bits', rows: rows(4) }, table(5)], { result: `${group(usableHosts(p))} hosts` })
      return n.done()
    },
  }),
}
