/*
  The pictures of the lesson on application protocols: which protocol says this, what each one keeps, giving out
  a file, and asking for the time. What is true comes from rules/apps.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { sheet } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { net, type FormulaPanel, type Panel } from '../picture.ts'
import { askTime, giveOut, PROTOCOLS, WORDS, type Protocol } from '../rules/apps.ts'

const num = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })

export interface GuessData { sets: { name: string; words: string[] }[] }
function guessSteps(words: string[]): Lesson {
  const m = motion({ id: 'app-guess', eyebrow: 'Applications', title: 'Who says this?' })
  const t = sheet(m, 't', ['On the wire', 'Protocol'], 'Heard on the network')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 104
  const rows = words.map((w) => t.add([w, '?']))
  m.step('Guess first', 'Read each line and name its protocol. Then go on and compare.')
  words.forEach((w, i) => {
    m.calm()
    const [protocol, why] = WORDS[w]
    t.set(rows[i], 'Protocol', protocol).mark(rows[i], 'active')
    m.step(`${w}: ${protocol}`, why)
    m.calm()
    t.mark(rows[i], 'done')
  })
  return m.done()
}

type Question = 'transport' | 'port' | 'state' | 'many'
const QUESTION: Record<Question, { label: string; column: string; begin: [string, string]; answer: (p: Protocol) => [string, string]; end: [string, string, string] }> = {
  transport: {
    label: 'TCP or UDP?',
    column: 'Transport',
    begin: ['TCP or UDP?', 'Ask what a lost packet would do. A file with a hole is useless; a short question can simply be asked again.'],
    answer: (p) => [p.transport, p.transport === 'UDP' ? 'One small question, one small answer. A handshake would cost more than the question. Only long answers use TCP.' : p.name === 'Telnet' ? 'Every key pressed must arrive, and in order.' : 'Whole files or mails: nothing may be missing.'],
    end: ['One stands out', 'All that carry files, mails or a login use TCP.', 'only DNS uses UDP'],
  },
  port: {
    label: 'Which port?',
    column: 'Port',
    begin: ['Which port?', 'The IP address finds the machine, the port finds the program. Servers wait on fixed, known ports.'],
    answer: (p) => [p.port, p.name === 'FTP' ? '21 for the commands. In active mode the data comes from port 20.' : p.name === 'DNS' ? '53, for UDP and for TCP.' : `The server waits on port ${p.port}. The client takes any free port of its own.`],
    end: ['Learn these', 'HTTPS has a port of its own: 443. DHCP uses 67 and 68, SNMP 161 and SSH 22.', '80, 21, 25, 110, 143, 23, 53'],
  },
  state: {
    label: 'Does it remember?',
    column: 'Remembers',
    begin: ['Does the server remember?', 'Send the same request twice. If the second one depends on what was said before, the server keeps state.'],
    answer: (p) => [p.state ? 'yes' : 'no', p.state ? `It keeps ${p.state}.` : 'Every request says all that is needed. The server may forget it at once.'],
    end: ['Login means state', 'A protocol with a login or an order of commands is stateful.', 'stateless: HTTP and DNS'],
  },
  many: {
    label: 'Several connections?',
    column: 'Several',
    begin: ['Several TCP connections at once?', 'Between the same client and the same server, for one user.'],
    answer: (p) => [p.many ? 'yes' : 'no', p.many ? `Yes: ${p.many}.` : p.transport === 'UDP' ? 'A normal question needs no connection at all.' : 'One talk, one connection.'],
    end: ['Two of them', 'HTTP to be faster, FTP to keep talk and files apart.', 'HTTP and FTP'],
  },
}
function factSteps(names: string[], q: Question): Lesson {
  const Q = QUESTION[q]
  const m = motion({ id: 'app-facts', eyebrow: 'Applications', title: Q.label })
  const list = names.map((n) => PROTOCOLS.find((p) => p.name === n)!)
  const t = sheet(m, 't', ['Protocol', Q.column], 'One question to all')
  const rows = list.map((p) => t.add([p.name, '?']))
  m.step(...Q.begin)
  list.forEach((p, i) => {
    m.calm()
    const [says, why] = Q.answer(p)
    t.set(rows[i], 1, says).mark(rows[i], 'active')
    m.step(`${p.name}: ${says}`, why)
    m.calm()
    t.mark(rows[i], 'done')
  })
  if (names.length === PROTOCOLS.length) {
    m.calm(false)
    m.step(Q.end[0], Q.end[1], { result: Q.end[2] })
  }
  return m.done()
}

/** Bits in Mbit, rates in Mbps, so times are in seconds. */
export interface ShareData { file: number; server: number; up: number; down: number; n: number; most?: number; only?: 'server' | 'peers' }
const short = (x: number) => String(Math.round(x * 10) / 10)
function shareSteps(d: ShareData, N: number, peers: boolean): Lesson {
  const n = net('One file for many')
  const run = giveOut(N, d.file, d.server, d.up, d.down, peers)
  const few = Math.min(N, 3)
  const got = Array.from({ length: few }, (_, i) => ({ id: `r${i}`, part: 'laptop' as const, name: i === few - 1 && N > few ? `… ${N}` : String(i + 1), at: [i, 1] as [number, number] }))
  const tex: Record<string, [general: string, value: string]> = peers
    ? { server: ['F / u_s', `${d.file} / ${d.server}`], client: ['F / d', `${d.file} / ${d.down}`], 'all uploads': [String.raw`\frac{NF}{u_s + Nu}`, String.raw`\frac{${N * d.file}}{${d.server} + ${N * d.up}}`] }
    : { server: ['NF / u_s', `${N * d.file} / ${d.server}`], client: ['F / d', `${d.file} / ${d.down}`] }
  const show = (k: number, lines: FormulaPanel['lines'], pass = false): Panel[] => [
    {
      id: 'map', kind: 'map', turn: false,
      nodes: [{ id: 'server', part: 'server', name: 'Server', at: [(few - 1) / 2, 0], tone: run.limits[k]?.who === 'server' ? 'now' : undefined }, ...got],
      links: [...got.map((g) => ({ a: 'server', b: g.id })), ...(peers ? got.slice(1).map((g, i) => ({ a: `r${i}`, b: g.id })) : [])],
      packets: k < 0 ? [] : pass && few > 1 ? got.slice(1).map((g, i) => ({ id: `q${i}`, via: [`r${i}`], at: g.id, name: peers ? 'piece' : 'copy', tone: 'seen' as const })) : got.map((g, i) => ({ id: `p${i}`, via: ['server'], at: g.id, name: peers ? 'piece' : 'copy', tone: 'seen' as const })),
    },
    { id: 't', kind: 'table', cols: ['Who', 'Mbit', 'Mbps', 's'], rows: run.limits.slice(0, Math.max(0, k + 1)).map((l, i) => ({ id: `l${i}`, cells: [l.who, short(l.bits), short(l.rate), short(l.time)], tone: i === k || (k >= run.limits.length && l.time === run.time) ? 'now' : undefined })) },
    { id: 'f', kind: 'formula', lines },
  ]
  n.step('What must be done', `${N} receivers want a file of ${d.file} Mbit. The server sends at ${d.server} Mbps, a receiver takes in ${d.down} Mbps${peers ? ` and can pass on ${d.up} Mbps` : ''}.`, show(-1, []))
  const why: Record<string, string> = peers
    ? { server: 'Each bit must leave the server at least once. More is not needed, for the others can pass it on.', client: 'Each receiver must take in the whole file, at its own speed.', 'all uploads': `N copies must be sent by somebody. The server and all receivers send together, ${d.server} + ${N} · ${d.up} Mbps.` }
    : { server: `The server sends every copy itself: ${N} · ${d.file} Mbit.`, client: 'Each receiver must take in the whole file, at its own speed.' }
  run.limits.forEach((l, k) => n.step(`${l.who[0].toUpperCase()}${l.who.slice(1)}: ${short(l.time)} s`, why[l.who], show(k, [{ id: `f${k}`, tex: String.raw`T \ge \now{${tex[l.who][0]}} = ${tex[l.who][1]}` }], l.who === 'all uploads')))
  n.step('The slowest decides', peers ? 'All this happens at the same time, so the longest time counts. With more receivers there is more to send, but also more hands.' : 'All this happens at the same time, so the longest time counts. For many receivers it is the server, and it grows with N.', show(run.limits.length, [{ id: 'max', tex: String.raw`T = \max(${run.limits.map((l) => short(l.time)).join(String.raw`,\ `)}) = \now{${short(run.time)}}` }]), { result: `${short(run.time)} s` })
  return n.done()
}

export interface TimeData { ahead: number; there: number; back: number; think: number }
function timeSteps(d: TimeData): Lesson {
  const r = askTime(100, d.ahead, d.there, d.back, d.think)
  const n = net('What time is it?')
  // True time from the moment of sending; what stands beside a lane is what that machine's own clock shows.
  const [arrives, leaves, home] = [d.there, d.there + d.think, d.there + d.think + d.back]
  const show = (now: number, k: number, terms: FormulaPanel['lines']): Panel[] => [
    {
      id: 'st', kind: 'time', span: home, now, unit: 'ms',
      lanes: [{ id: 'us', name: 'Laptop', x: 0 }, { id: 'ts', name: 'Time server', x: 1 }],
      sends: [{ id: 'q', from: 'us', to: 'ts', at: 0, tt: 0, tp: d.there, name: 'question', layer: 'app', tone: k === 1 ? 'now' : undefined }, { id: 'a', from: 'ts', to: 'us', at: leaves, tt: 0, tp: d.back, name: 'answer', layer: 'app', tone: k === 3 ? 'now' : undefined }],
      moments: [
        { id: 't1', lane: 'us', at: 0, label: `t1 = ${r.t1}`, side: 'left' },
        { id: 't2', lane: 'ts', at: arrives, label: `t2 = ${r.t2}`, side: 'right' },
        { id: 't3', lane: 'ts', at: leaves, label: `t3 = ${r.t3}`, side: 'right' },
        { id: 't4', lane: 'us', at: home, label: `t4 = ${r.t4}`, side: 'left' },
      ],
    },
    { id: 'f', kind: 'formula', beside: true, lines: terms },
  ]
  const first = { id: 'there', tex: String.raw`t_2 - t_1 = \text{way} + \text{error} = ${r.t2 - r.t1}`, from: 'st.state.t2' }
  const second = { id: 'back', tex: String.raw`t_3 - t_4 = \text{error} - \text{way} = ${r.t3 - r.t4}`, from: 'st.state.t4' }
  const both = { id: 'sum', tex: String.raw`\text{offset} = \tfrac{${r.t2 - r.t1} ${r.t3 < r.t4 ? '-' : '+'} ${Math.abs(r.t3 - r.t4)}}{2} = \now{${r.offset}}` }
  n.step('Two clocks', `The server's clock is right, ours is ${d.ahead} ms behind. We do not know that yet. We write our own time t1 into a question.`, show(0, 0, []))
  n.step('The question arrives', `The server notes t2 on its clock. The difference t2 − t1 holds the way and the error of our clock, mixed.`, show(arrives, 1, [first]))
  n.step('The answer', `It leaves at t3 and carries t2 and t3. We note t4 on our own clock. In t3 − t4 the error has the same sign, but the way has the other one.`, show(home, 3, [first, second]))
  n.step('Add both and halve', d.there === d.back ? 'The ways are equal and cancel. Twice the error is left. We set our clock forward by half the sum.' : `The ways are not equal, so they do not cancel: we are wrong by half their difference, ${Math.abs(d.there - d.back) / 2} ms. NTP cannot see this.`, show(home, 4, [first, second, both]), { result: `offset ${r.offset} ms` })
  n.step('And the way itself', `Out for t4 − t1 = ${r.t4 - r.t1} ms, of which the server kept ${r.t3 - r.t2}. The rest is the RTT.`, show(home, 5, [{ id: 'rtt', tex: String.raw`\text{RTT} = (t_4 - t_1) - (t_3 - t_2)` }, { id: 'rtt2', tex: String.raw`= ${r.t4 - r.t1} - ${r.t3 - r.t2} = \now{${r.delay}}` }]), { result: `RTT ${r.delay} ms` })
  return n.done()
}

export const views: Views = {
  guess: view<GuessData>({
    controls: (d) => (d.sets.length > 1 ? [{ kind: 'choice', key: 'set', label: 'Lines', options: d.sets.map((s, k): [string, string] => [String(k), s.name]) }] : []),
    make: (d, i) => guessSteps(d.sets[Number(i.set ?? 0)].words),
  }),
  facts: view<{ names?: string[]; asks?: Question[] }>({
    controls: (d) => ((d.asks?.length ?? 4) > 1 ? [{ kind: 'choice', key: 'ask', label: 'Question', options: (d.asks ?? (Object.keys(QUESTION) as Question[])).map((q): [string, string] => [q, QUESTION[q].label]) }] : []),
    make: (d, i) => factSteps(d.names ?? PROTOCOLS.map((p) => p.name), (i.ask ?? d.asks?.[0] ?? 'transport') as Question),
  }),
  share: view<ShareData>({
    controls: (d) => [...(d.only ? [] : [{ kind: 'choice', key: 'who', label: 'Who sends', options: [['server', 'Server alone'], ['peers', 'Peers help']] } as Control]), num('n', 'Receivers N', 1, d.most ?? 50, d.n)],
    make: (d, i) => {
      const n = Number(i.n ?? d.n)
      if (!Number.isInteger(n) || n < 1 || n > (d.most ?? 50)) throw new Error(`Receivers: choose 1 to ${d.most ?? 50}.`)
      return shareSteps(d, n, (i.who ?? d.only ?? 'server') === 'peers')
    },
  }),
  clock: view<TimeData>({
    controls: (d) => [num('there', 'Way there (ms)', 1, 40, d.there), num('back', 'Way back (ms)', 1, 40, d.back)],
    make: (d, i) => {
      const way = (k: 'there' | 'back') => {
        const x = Number(i[k] ?? d[k])
        if (!Number.isInteger(x) || x < 1 || x > 40) throw new Error('A way takes 1 to 40 ms here.')
        return x
      }
      return timeSteps({ ...d, there: way('there'), back: way('back') })
    },
  }),
}
