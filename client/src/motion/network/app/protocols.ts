/*
  The pictures of the lesson on application protocols: which protocol says this, what each one keeps, giving out
  a file, and asking for the time. What is true comes from rules/apps.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { sheet } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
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
function shareSteps(d: ShareData, n: number, peers: boolean): Lesson {
  const m = motion({ id: 'app-share', eyebrow: 'Applications', title: 'One file for many' })
  const run = giveOut(n, d.file, d.server, d.up, d.down, peers)
  const t = sheet(m, 't', ['Who', 'Mbit', 'Mbps', 's'], 'Who has how much to do')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 62
  m.set({ N: n, F: d.file })
  m.step('What must be done', `${n} receivers want a file of ${d.file} Mbit. The server sends at ${d.server} Mbps, a receiver takes in ${d.down} Mbps${peers ? ` and can pass on ${d.up} Mbps` : ''}.`)
  const why: Record<string, string> = peers
    ? { server: 'Each bit must leave the server at least once: F/uₛ.', client: 'Each receiver must take in the whole file: F/d.', 'all uploads': `N·F bits must be sent by somebody. The server and all receivers send together: uₛ + N·u = ${d.server} + ${n} · ${d.up}.` }
    : { server: `The server sends every copy itself: N·F = ${n} · ${d.file} bits. N·F/uₛ.`, client: 'Each receiver must take in the whole file: F/d.' }
  const rows = run.limits.map((l) => {
    m.calm(false)
    const r = t.add([l.who, short(l.bits), short(l.rate), short(l.time)])
    t.mark(r, 'active')
    m.step(`${l.who[0].toUpperCase()}${l.who.slice(1)}: ${short(l.time)} s`, why[l.who])
    return r
  })
  m.calm(false)
  t.mark(rows[run.limits.findIndex((l) => l.time === run.time)], 'active')
  m.step('The slowest decides', peers ? 'All this happens at the same time, so the longest time counts. With more receivers there is more to send, but also more hands.' : 'All this happens at the same time, so the longest time counts. For many receivers it is the server, and it grows with N.', { result: `${short(run.time)} s` })
  return m.done()
}

export interface TimeData { ahead: number; there: number; back: number; think: number }
function timeSteps(d: TimeData): Lesson {
  const r = askTime(100, d.ahead, d.there, d.back, d.think)
  const m = motion({ id: 'app-time', eyebrow: 'NTP', title: 'What time is it?' })
  const w = m.wire('w', ['laptop', 'server'])
  m.step('Two clocks', `The server's clock is right, ours is ${d.ahead} ms behind. We do not know that yet.`)
  let id = w.send('laptop', 'server', { text: `t1 = ${r.t1}`, tone: 'active' })
  m.set({ t1: r.t1 })
  m.step('Ask, and note the time', 'We write our own time t1 into the question.')
  w.mark(id, 'base')
  m.set({ t2: r.t2 })
  m.step('It arrives', `The server notes t2 on its clock: ${r.t2}. The difference t2 − t1 = ${r.t2 - r.t1} holds the way and the error of our clock, mixed.`)
  id = w.send('server', 'laptop', { text: `t2, t3 = ${r.t3}`, tone: 'active' })
  m.set({ t3: r.t3, t4: r.t4 })
  m.step('The answer', `It leaves at t3 = ${r.t3} and we note t4 = ${r.t4} on our clock. In t3 − t4 the error has the same sign, but the way has the other one.`)
  m.step('Add both and halve', `The ways cancel: ((${r.t2} − ${r.t1}) + (${r.t3} − ${r.t4})) / 2 = ${r.offset}. ${d.there === d.back ? 'We set our clock forward by this.' : `Here the ways are not equal, so we are wrong by half their difference.`}`, { result: `offset ${r.offset} ms` })
  w.mark(id, 'base')
  m.step('And the way itself', `Out for t4 − t1 = ${r.t4 - r.t1} ms, of which the server kept ${r.t3 - r.t2}. The rest is the RTT.`, { result: `RTT ${r.delay} ms` })
  return m.done()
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
