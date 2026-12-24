/*
  One link, the protocols: both windows of a run (rules/window.ts), the ring of sequence
  numbers, the pipe being filled, and the time of one cycle. Views of the
  compiler figures' shell, as in pictures.ts. The space-time drawing of the same
  runs is the shared piece of the course and reads rules/window.ts too.
*/
import type { Lesson, Tone } from '../../model.ts'
import { motion, type ArrayApi } from '../../record.ts'
import { plural } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { efficiency, run, type Note, type Setup } from '../rules/window.ts'

const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const counts = (text: string) => {
  if (/[^\d\s,]/.test(text)) throw new Error('Write which sendings are lost as numbers, such as 2 or 2, 5.')
  return [...new Set((text.match(/\d+/g) ?? []).map(Number))].filter((n) => n > 0)
}
const tidy = (n: number) => String(Math.round(n * 1000) / 1000)
const percent = (x: number) => `${tidy(Math.round(x * 1000) / 10)}%`

/* ----------------------------------------------------- both windows, a run */

export interface RunData {
  protocol: 'gbn' | 'sr'
  frames: number
  window: number
  numbers: number
  receive?: number
  tp?: number
  timeout?: number
  namedAnswers?: false
  /** Ready-made losses, as the reader would type them. */
  frameLoss?: string[]
  answerLoss?: string[]
}

const MOST = 40
function runSteps(d: RunData, loseFrames: number[], loseAnswers: number[]): Lesson {
  const sr = d.protocol === 'sr'
  const setup: Setup = { protocol: d.protocol, frames: d.frames, window: d.window, numbers: d.numbers, receive: d.receive, tt: 1, tp: d.tp ?? 1, timeout: d.timeout, namedAnswers: d.namedAnswers, loseFrames, loseAnswers }
  const r = run(setup)
  const WR = d.receive ?? (sr ? d.window : 1)
  const no = (i: number) => (d.numbers === 1 ? '?' : String(((i % d.numbers) + d.numbers) % d.numbers))
  const name = (i: number) => (d.numbers === 1 ? 'the frame' : `frame ${no(i)}`)
  const m = motion({ id: 'link-run', eyebrow: 'One link', title: sr ? 'Selective Repeat' : d.window === 1 ? 'Stop-and-Wait' : 'Go-Back-N' })
  const faces = Array.from({ length: d.frames }, (_, i) => no(i))
  const row = (id: string, title: string): ArrayApi => {
    const a = m.array(id, faces, { title, index: false })
    a.s.dense = true
    return a
  }
  const A = row('A', 'A: sender’s window')
  const B = row('B', 'B: receiver’s window')
  const frame = (a: ArrayApi, from: number, size: number, tone: Tone) => {
    const to = Math.min(d.frames, from + size) - 1
    a.s.ranges = from <= to ? [{ id: `${a.s.id}-w`, r0: 0, r1: 0, c0: from, c1: to, tone }] : []
  }
  const show = (at: number) => {
    const w = r.windows.filter((x) => x.at <= at + 1e-9).at(-1)!
    for (let i = 0; i < d.frames; i++) {
      A.mark(i, i < w.base || w.settled.includes(i) ? 'done' : i < w.next ? 'focus' : null)
      B.mark(i, i < w.wanted ? 'done' : w.kept.includes(i) ? 'focus' : null)
    }
    frame(A, w.base, d.window, 'active')
    frame(B, w.wanted, WR, 'active')
  }
  frame(A, 0, d.window, 'active')
  frame(B, 0, WR, 'active')
  m.set({ time: 0, sendings: 0 })
  m.step('Before the first frame', `A may have ${plural(d.window, 'frame')} on the way without an answer. B takes ${WR === 1 ? 'only the next frame in order' : `any of the next ${WR} frames`}.`)
  const times = [...new Set([...r.sendings.filter((s) => s.kind === 'frame').map((s) => s.from), ...r.notes.map((n) => n.at)])].sort((a, b) => a - b)
  let sent = 0
  const say: Record<Note['what'], (i: number) => string> = {
    accept: (i) => `B takes ${name(i)} and hands it up`,
    keep: (i) => `B keeps ${name(i)}: an earlier one is missing`,
    copy: (i) => `B already has ${name(i)}: it drops the copy and answers again`,
    refuse: (i) => `B drops ${name(i)}: it is not the next one`,
    wrong: (i) => `B takes the old ${name(i)} for a new one`,
    settle: (i) => (sr ? `the answer for ${name(i)} is here` : d.namedAnswers === false || d.numbers === 1 ? 'an answer is here' : `answer ${no(i)}: all before it have arrived`),
    ignore: () => 'an old answer changes nothing',
    timeout: (i) => (sr || d.window === 1 ? `A’s timer for ${name(i)} runs out` : `A’s timer runs out: back to ${name(i)}`),
  }
  const titles: [Note['what'], string][] = [['wrong', 'An old frame is taken for new'], ['timeout', 'The timer runs out'], ['refuse', 'Out of order: dropped'], ['keep', 'Out of order: kept'], ['copy', 'A copy arrives'], ['settle', 'The window moves on'], ['accept', 'In order: accepted'], ['ignore', 'An old answer']]
  for (const t of times) {
    const here = r.notes.filter((n) => n.at === t)
    const out = r.sendings.filter((s) => s.kind === 'frame' && s.from === t)
    const back = r.sendings.filter((s) => s.kind === 'answer' && s.from === t && s.lost)
    sent += out.length
    show(t)
    for (const f of out) A.mark(f.index, f.lost ? 'error' : 'active')
    for (const n of here) if (n.who === 'B') B.mark(n.index, n.what === 'refuse' || n.what === 'wrong' ? 'error' : 'active')
    m.set({ time: tidy(t), sendings: sent })
    const parts = [
      ...here.map((n) => say[n.what](n.index)),
      ...back.map(() => 'B’s answer is lost on the way'),
      ...out.map((f) => `A sends ${name(f.index)}${f.again ? ' again' : ''}${f.lost ? ', and it is lost' : ''}`),
    ]
    const text = parts.map((p) => p[0].toUpperCase() + p.slice(1)).join('. ')
    const title = out.some((f) => f.lost) ? `Sending ${sent} is lost` : back.length ? 'An answer is lost' : (titles.find(([w]) => here.some((n) => n.what === w))?.[1] ?? 'The window lets one more go')
    m.step(title, `${text}.`)
  }
  m.calm(false)
  A.s.ranges = []
  B.s.ranges = []
  for (let i = 0; i < d.frames; i++) {
    A.mark(i, 'done')
    B.mark(i, i < r.delivered.length && r.delivered[i] === i ? 'done' : 'error')
  }
  m.step(r.right ? 'Everything arrived once, in order' : 'The data is wrong', r.right ? `${plural(d.frames, 'frame')} took ${plural(sent, 'sending')}.` : `B handed up the data of frames ${list(r.delivered.map((i) => i + 1))}, counted from 1. A believes that all is well.`, { result: r.right ? `${sent} sendings` : 'wrong data' })
  const l = m.done()
  if (l.frames.length > MOST) throw new Error('That is a very long run. Lose fewer frames.')
  return l
}

/* ------------------------------------------------------- the ring of numbers */

function ringSteps(k: number, WS: number, WR: number): Lesson {
  const N = 2 ** k
  if (WS > N || WR > N) throw new Error(`With ${plural(k, 'bit')} there are only ${N} numbers.`)
  const m = motion({ id: 'link-ring', eyebrow: 'Sequence numbers', title: 'When may a number come back?' })
  const at = (i: number): [number, number] => {
    const t = (2 * Math.PI * i) / N - Math.PI / 2
    const r = N > 4 ? 1.2 : 1
    return [r + r * Math.cos(t), r + r * Math.sin(t)]
  }
  const nodes = Object.fromEntries(Array.from({ length: N }, (_, i) => [String(i), at(i)]))
  const ring = Array.from({ length: N === 2 ? 1 : N }, (_, i) => [String(i), String((i + 1) % N)] as [string, string])
  m.graph('ring', nodes, ring)
  const old = Array.from({ length: WS }, (_, i) => String(i % N))
  const want = Array.from({ length: WR }, (_, i) => String((WS + i) % N))
  const both = old.filter((x) => want.includes(x))
  m.step(`${plural(k, 'bit')}: ${N} numbers`, `After ${N - 1} comes 0 again. So a number means a frame only if its last frame is out of the way.`)
  for (const x of old) m.mark(x, 'focus')
  m.step(`R1 sends ${WS === 1 ? 'frame 0' : `frames ${old[0]} to ${old.at(-1)}`}`, `That is a full window of ${WS}. All of them arrive. R2 answers each one, and every ACK is lost.`)
  m.calm(false)
  for (const x of want) m.mark(x, 'done')
  m.step(`R2 now waits for ${WR === 1 ? want[0] : `${want[0]} to ${want.at(-1)}`}`, `It has everything before that. Its window of ${WR} has moved on, and it takes these numbers for new frames.`)
  for (const x of old) m.mark(x, both.includes(x) ? 'error' : 'focus')
  m.step('R1 knows nothing and repeats', both.length ? `${both.length > 1 ? `The old frames ${list(both)} carry numbers` : `The old frame ${both[0]} carries a number`} that R2 waits for. R2 takes old data for new.` : 'No old number is among those R2 waits for. R2 sees that they are copies, drops them and sends the ACKs again.')
  m.step(both.length ? 'One frame too many' : WS + WR === N ? 'It just fits' : 'It fits', `${WS} + ${WR} = ${WS + WR}, and there are ${N} numbers. The two windows must fit side by side: W_S + W_R ≤ 2^k.`.replace('W_S + W_R ≤ 2^k', 'sender’s window + receiver’s window ≤ 2ᵏ'), { result: both.length ? 'goes wrong' : 'safe' })
  return m.done()
}

/* ------------------------------------------------------------ fill the pipe */

function pipeSteps(W: number, a: number): Lesson {
  const c = 1 + 2 * a
  const m = motion({ id: 'link-pipe', eyebrow: 'Efficiency', title: 'Fill the pipe' })
  const t = m.timeline('t', { lanes: ['first frame', 'R1 sends'] })
  const first = t.bar('Tt', 0, 1, { lane: 0 })
  m.mark(first, 'focus')
  m.step('One frame takes 1 unit to send', 'Measure all times in Tt, the time to send one frame. That keeps one number: a = Tp ÷ Tt.')
  t.bar('there and back', 1, c, { lane: 0 })
  m.step(`The ACK is back at 1 + 2a = ${tidy(c)}`, `The last bit needs a = ${tidy(a)} to get there, and the ACK needs ${tidy(a)} to come back. Until then nothing tells R1 that the frame arrived.`)
  m.mark(t.bar('1', 0, 1, { lane: 1 }), 'done')
  m.step('With a window of 1, R1 now waits', `It sends for 1 and stands still for ${tidy(2 * a)}. It works ${percent(1 / c)} of the time.`)
  const inside = Math.min(W, Math.ceil(c))
  for (let i = 1; i < inside; i++) m.mark(t.bar(String(i + 1), i, i + 1, { lane: 1 }), 'done')
  if (inside > 1) m.step(`A window of ${W} sends on`, W >= c ? 'Before the last frame of the window is out, the first ACK is here. R1 never has to stop.' : `R1 sends ${W} frames one after another. Then the window is empty and R1 waits for the first ACK.`)
  const e = efficiency(W, c)
  m.step(`R1 is busy ${percent(e)} of the time`, W >= c ? `${W} is at least ${tidy(c)}, so the pipe is full. A larger window cannot make it more than full.` : `${W} units of work in a cycle of ${tidy(c)}: W ÷ (1 + 2a). A full pipe needs a window of ${Math.ceil(c)}.`, { result: percent(e) })
  return m.done()
}

/* ------------------------------------------------------- the time of a cycle */

export interface CycleData {
  /** Data bits, header bits, bits a second, one way in ms; answer bits, handling time in ms. */
  tries: { name: string; bits: number; rate: number; tp: number; ack?: number; work?: number; head?: number }[]
}
const KEYS = ['bits', 'rate', 'tp', 'ack', 'work', 'head'] as const
const LABELS = ['Data bits', 'Bits per second', 'One way, ms', 'Bits of the ACK', 'Handling, ms', 'Header bits']
const cycleLines = (t: CycleData['tries'][number]) => KEYS.flatMap((k, i) => (t[k] === undefined ? [] : [`${LABELS[i]}: ${t[k]}`]))

function cycleSteps(text: string): Lesson {
  const v: Partial<Record<(typeof KEYS)[number], number>> = {}
  for (const line of text.split('\n').filter((l) => l.trim())) {
    const [name, value] = line.split(':')
    const i = LABELS.findIndex((l) => l.toLowerCase() === name.trim().toLowerCase())
    if (i < 0 || !(Number(value) >= 0) || !value?.trim()) throw new Error(`Write each line as “${LABELS[0]}: 1000”.`)
    v[KEYS[i]] = Number(value)
  }
  if (!v.bits || !v.rate || v.tp === undefined) throw new Error('Give the data bits, the bits per second and the time of one way.')
  const ms = (bits: number) => (bits / v.rate!) * 1000
  const [head, work] = [v.head ?? 0, v.work ?? 0]
  const parts: [string, number, string][] = [
    ['send', ms(v.bits + head), `The frame has ${tidy(v.bits + head)} bits${head ? `, ${head} of them header` : ''}. At ${v.rate} bits per second that takes ${tidy(ms(v.bits + head))} ms.`],
    ['cross', v.tp, `The last bit travels ${tidy(v.tp)} ms. A bit's journey does not depend on the size of the frame.`],
    ...(work ? [['handle', work, `R2 needs ${tidy(work)} ms to look at the frame.`] as [string, number, string]] : []),
    ...(v.ack ? [['ACK', ms(v.ack), `The ACK has ${v.ack} bits: ${tidy(ms(v.ack))} ms.`] as [string, number, string]] : []),
    ['back', v.tp, `The ACK travels the same way back: ${tidy(v.tp)} ms.`],
    ...(work ? [['handle', work, `R1 needs ${tidy(work)} ms to look at the ACK.`] as [string, number, string]] : []),
  ]
  const total = parts.reduce((s, p) => s + p[1], 0)
  const m = motion({ id: 'link-cycle', eyebrow: 'Efficiency', title: 'One cycle of Stop-and-Wait' })
  const t = m.table('t', ['Part', 'Takes', 'Clock'], [], { title: 'Times in ms' })
  t.s.tight = true
  let clock = 0
  for (const [name, takes, why] of parts) {
    m.calm(false)
    clock += takes
    t.mark(t.add([name, tidy(takes), tidy(clock)]), 'active')
    m.step(name === 'send' ? 'Send the frame' : name === 'cross' ? 'Cross the link' : name === 'back' ? 'Come back' : name === 'ACK' ? 'Send the ACK' : 'Handle it', why)
  }
  m.calm(false)
  t.ids().forEach((id, i) => t.mark(id, i ? 'muted' : 'done'))
  const useful = ms(v.bits)
  m.step(`Useful: ${tidy(useful)} of ${tidy(total)} ms`, `Only sending ${head ? 'the data bits' : 'the frame'} moves data. The next frame starts when the clock shows ${tidy(total)}, so the efficiency is ${tidy(useful)} ÷ ${tidy(total)}.`, { result: percent(useful / total) })
  return m.done()
}

/* ------------------------------------------------------------------- views */

interface Ring { bits: number; sender: number; receiver: number }
interface Pipe { window: number; a: string[] }
const lossControl = (key: string, label: string, tries: string[]): Control => ({ kind: 'text', key, label, tries, max: 14, empty: 'none' })

export const views: Views = {
  run: view<RunData>({
    controls: (d) => [
      ...(d.frameLoss ? [lossControl('frames', 'Lost sendings', d.frameLoss)] : []),
      ...(d.answerLoss ? [lossControl('answers', 'Lost ACKs', d.answerLoss)] : []),
    ],
    make: (d, i) => runSteps(d, counts(i.frames ?? ''), counts(i.answers ?? '')),
  }),
  ring: view<Ring>({
    controls: (d) => [
      { kind: 'choice', key: 'k', label: 'Bits', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(d.bits) },
      { kind: 'number', key: 's', label: 'Sender’s window', min: 1, max: 2 ** d.bits, value: d.sender },
      { kind: 'number', key: 'r', label: 'Receiver’s window', min: 1, max: 2 ** d.bits, value: d.receiver },
    ],
    make: (_, i) => ringSteps(Number(i.k), Math.min(Number(i.s), 2 ** Number(i.k)), Math.min(Number(i.r), 2 ** Number(i.k))),
  }),
  pipe: view<Pipe>({
    controls: (d) => [
      { kind: 'number', key: 'w', label: 'Window', min: 1, max: 9, value: d.window },
      { kind: 'choice', key: 'a', label: 'a = Tp ÷ Tt', options: d.a.map((x) => [x, x] as [string, string]) },
    ],
    make: (_, i) => pipeSteps(Number(i.w), Number(i.a)),
  }),
  cycle: view<CycleData>({
    controls: (d) => [{ kind: 'lines', key: 'q', label: 'The numbers of the question', tries: d.tries.map((t) => ({ name: t.name, lines: cycleLines(t) })), max: 160 }],
    make: (_, i) => cycleSteps(i.q),
  }),
}
