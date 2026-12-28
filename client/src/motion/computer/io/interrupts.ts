/* The interrupt, who is served first, and how the processor finds out who called. */
import { view, type Views } from '../../compiler/view.ts'
import { computer, type BoardPart, type BoardWire, type Drawing, type MemoryPanel, type Tone } from '../picture.ts'
import { HANDLER, interrupt, serve, type Moment, type Request } from '../rules/io.ts'
import { assemble } from '../rules/n16.ts'

interface Chain { devices: string[]; start: string[] }
const CHAIN = (names: string[], wide: boolean): Drawing => {
  const n = names.length
  const parts: BoardPart[] = [{ id: 'cpu', shape: 'box', name: 'Processor', hue: 'register', at: wide ? [0, 5, 12, 6] : [3, 0, 26, 4.4] }]
  const wires: BoardWire[] = []
  const at = (i: number): [number, number] => (wide ? [19 + i * 15.4, 5] : [9, 9 + i * 8])
  names.forEach((name, i) => {
    const [x, y] = at(i)
    parts.push({ id: `d${i}`, shape: 'box', name, hue: 'io', at: [x, y, wide ? 10.5 : 14, wide ? 6 : 4.4] })
    if (wide) {
      wires.push({ id: `g${i}`, pts: [[i ? x - 4.9 : 12, 8], [x, 8]], arrow: 'end' }, { id: `r${i}`, pts: [[x + 5, 5], [x + 5, 1.6], [6, 1.6], [6, 5]], arrow: 'end' }, { id: `v${i}`, pts: [[x + 5, 11], [x + 5, 14.6], [6, 14.6], [6, 11]], arrow: 'end' })
    } else {
      wires.push({ id: `g${i}`, pts: [[16, i ? y - 3.6 : 4.4], [16, y]], arrow: 'end' }, { id: `r${i}`, pts: [[23, y + 2.2], [27.5, y + 2.2], [27.5, 4.4]], arrow: 'end' }, { id: `v${i}`, pts: [[9, y + 2.2], [4.5, y + 2.2], [4.5, 4.4]], arrow: 'end' })
    }
  })
  return { cols: wide ? 60.4 : 32, rows: wide ? 16 : 6 + n * 8, parts, wires }
}

const REASON: Record<Moment['kind'], (m: Moment, all: Moment[]) => [string, string]> = {
  before: (m) => [`The key is pressed during ${m.line.split(' ')[0]}`, `The request wire goes up while the instruction at ${m.at} is at work. The processor does not drop it halfway: nobody could finish it later.`],
  finish: (m) => ['The instruction is finished first', `Between two instructions everything is in order. Only here does the processor look at the request wire. PC holds ${m.state.pc}, the instruction that would come next.`],
  'save-pc': (m) => [`PC is saved: ${m.saved[1]}`, 'PC is about to be overwritten. Without this copy the way back would be lost.'],
  'save-status': () => ['Status is saved, interrupts go off', 'The flags belong to the interrupted program. Further requests must wait, or the handler itself could be interrupted before it is ready.'],
  vector: () => [`PC becomes ${HANDLER}`, 'The device has said which handler belongs to it. The next fetch simply takes place there. To the processor it is a jump that no instruction asked for.'],
  handler: (m) => [m.line, m.line.startsWith('STORE') ? 'The hardware saved PC and status only. A handler that needs R1 has to put the old value aside itself.' : m.line.startsWith('LOAD') && !m.line.includes('-1') ? 'R1 gets back what the program had in it. The program will never know.' : m.line.startsWith('OUT') ? 'The letter goes to the screen. This is the real work, everything else is only care.' : 'The keyboard answers at the last address of all, here written −1. It gives 75, the code of K. From here on R1 no longer holds the number of the program.'],
  return: (m) => ['RETI: status and PC come back', `One instruction restores both together and allows interrupts again. PC is ${m.state.pc}, just as if nothing had happened.`],
  end: (m) => { const ok = m.state.out.at(-1) === 6; return [`The program prints ${m.state.out.at(-1)}`, ok ? 'It should print 3 + 2 + 1 = 6, and it does. The interrupted program did not notice anything.' : 'It should print 6. The handler left its own value in R1, and the loop counted with that. The program itself has no mistake in it.'] },
}

export const interrupts: Views = {
  /** A running program, a key, the handler, and the way back. */
  interrupt: view<{ program: string[]; handlers: { name: string; lines: string[] }[] }>({
    controls: (d) => [
      { kind: 'number', key: 'during', label: 'Key pressed during instruction', min: 1, max: 10, value: 3 },
      { kind: 'choice', key: 'h', label: 'Handler', options: d.handlers.map((h, i): [string, string] => [String(i), h.name]) },
    ],
    make: (d, input) => {
      const src = d.program.join('\n')
      const p = assemble(src)
      const h = d.handlers[Number(input.h)].lines
      const all = interrupt(src, h, Number(input.during))
      const c = computer('An interrupt')
      for (const m of all) {
        const inside = m.state.pc >= HANDLER
        const pointer = [{ id: 'pc', name: 'PC', at: String(m.state.pc), tone: 'now' as Tone }]
        const lit = (a: number): Tone | undefined => (m.kind !== 'end' && a === m.at ? (['before', 'handler', 'return'].includes(m.kind) ? 'now' : 'seen') : undefined)
        const code: MemoryPanel = { id: 'main', kind: 'memory', title: 'The program', cells: p.source.map((v, a) => ({ addr: String(a), v, tone: lit(a) })), pointers: inside || m.kind === 'end' ? [] : pointer }
        const handler: MemoryPanel = { id: 'h', kind: 'memory', title: 'The handler', beside: true, cells: h.map((v, i) => ({ addr: String(HANDLER + i), v, tone: lit(HANDLER + i) })), pointers: inside ? pointer : [] }
        const regs: MemoryPanel = { id: 'r', kind: 'memory', title: 'Registers and saved words', cells: [
          { addr: 'R1', v: String(m.state.regs[1]) }, { addr: 'R2', v: String(m.state.regs[2]) },
          { addr: 'saved PC', v: m.saved[1] === null ? '' : String(m.saved[1]), tone: m.kind === 'save-pc' ? 'done' : undefined },
          { addr: 'saved status', v: m.saved[0] === null ? '' : 'on', tone: m.kind === 'save-status' ? 'done' : undefined },
          { addr: 'interrupts', v: m.enabled ? 'on' : 'off' },
        ] }
        const [title, why] = REASON[m.kind](m, all)
        c.step(title, why, [code, handler, regs], m.kind === 'end' ? { result: m.state.out.at(-1) === 6 ? 'Right: 6' : 'Wrong: a register was not saved' } : {})
      }
      return c.done()
    },
  }),
  /** Requests on one wire, one grant that is handed on. */
  daisy: view<Chain>({
    controls: (d) => d.devices.map((name, i) => ({ kind: 'tap' as const, key: `d${i}`, label: name, options: ['0', '1'], value: d.start.includes(name) ? '1' : '0' })),
    make: (d, input) => {
      const asks = d.devices.map((_, i) => input[`d${i}`] === '1')
      const [wide, narrow] = [CHAIN(d.devices, true), CHAIN(d.devices, false)]
      const taps = Object.fromEntries(d.devices.map((name, i) => [`d${i}`, { set: { key: `d${i}`, value: asks[i] ? '0' : '1' }, label: `${name} ${asks[i] ? 'asks' : 'is quiet'}. Tap to change it.` }]))
      const c = computer('The daisy chain')
      const first = asks.indexOf(true)
      const b = (tones: Record<string, Tone>, cpu: string, token?: { name: string; via: string }) => [{ id: 'chain', kind: 'board' as const, wide, narrow, taps, tones: { ...Object.fromEntries(asks.flatMap((a, i) => (a ? [[`r${i}`, 'seen' as Tone]] : []))), ...tones }, values: { cpu, ...Object.fromEntries(asks.map((a, i) => [`d${i}`, a ? 'asks' : 'quiet'])) }, tokens: token ? [{ id: 't', name: token.name, via: [token.via] }] : [] }]
      if (first < 0) {
        c.step('Nobody asks', 'Tap one or more devices to let them ask for an interrupt.', b({}, 'works'))
        return c.done()
      }
      const names = d.devices.filter((_, i) => asks[i])
      c.step(`${names.join(' and ')} ask${names.length > 1 ? '' : 's'}`, 'All devices pull the same request wire. So the processor sees that somebody calls, but neither who nor how many.', b({}, 'request'))
      for (let i = 0; i <= first; i++) c.step(i ? `${d.devices[i - 1]} hands the grant on` : 'The processor sends a grant', i ? `It has not asked, so the grant is not for it. Every device passes it on at once, and only this wire leads to ${d.devices[i]}.` : 'It finishes its instruction and then sends one signal. The signal reaches only the first device in the row.', b({ [`g${i}`]: 'now' }, 'grant', { name: 'grant', via: `g${i}` }))
      c.step(`${d.devices[first]} keeps it and says who it is`, `It asked, so it does not hand the grant on. It puts its own number on the data wires, the vector, and the processor finds the handler with it.`, b({ [`v${first}`]: 'now', [`d${first}`]: 'done' }, `vector ${first + 1}`, { name: String(first + 1), via: `v${first}` }), { result: names.length > 1 ? `${names.slice(1).join(' and ')} must wait: further from the processor` : `${d.devices[first]} is served` })
      return c.done()
    },
  }),
  /** How many questions until the caller is known? */
  identify: view<{ devices: string[] }>({
    controls: (d) => [
      { kind: 'choice', key: 'way', label: 'Way', options: [['ask', 'the handler asks round'], ['vector', 'the device sends a vector']] },
      { kind: 'choice', key: 'who', label: 'Caller', options: d.devices.map((n): [string, string] => [n, n]), value: d.devices.at(-1) },
    ],
    make: (d, input) => {
      const c = computer('Who called?')
      const k = d.devices.indexOf(input.who)
      const t = (upTo: number, tone: Tone) => [{ id: 't', kind: 'table' as const, cols: ['Device', 'Asked?', 'Handler at'], rows: d.devices.map((n, i) => ({ id: n, cells: [n, i > upTo ? '' : input.way === 'vector' ? (i === k ? 'says it' : '') : i === k ? 'yes, me' : 'no', i === k && upTo >= k ? String(400 + i * 40) : ''], tone: i === upTo || (upTo >= k && i === k) ? tone : undefined })) }]
      c.step('An interrupt arrives', 'The processor stops between two instructions. It knows that a device called, but not yet which one.', t(-1, 'now'))
      if (input.way === 'vector') c.step(`${input.who} sends its number`, 'The vector is an index into a table of start addresses. One look into this table, and PC holds the right one.', t(k, 'done'), { result: '1 step, whoever calls' })
      else for (let i = 0; i <= k; i++) c.step(`Was it ${d.devices[i]}?`, i === k ? 'Its status bit is set. Now, and not before, the real handler can start.' : 'Its status bit is 0, so the program has to ask the next one.', t(i, i === k ? 'done' : 'now'), { result: `${i + 1} question${i ? 's' : ''} so far` })
      return c.done()
    },
  }),
  /** Requests of different urgency on one line of time. */
  nested: view<{ requests: Request[]; until: number }>({
    controls: () => [{ kind: 'choice', key: 'n', label: 'A more urgent request', options: [['1', 'breaks in'], ['0', 'waits']] }],
    make: (d, input) => {
      const nested = input.n === '1'
      const runs = serve(d.requests, d.until, nested)
      const order = [...d.requests].sort((a, b) => a.level - b.level)
      const c = computer('Several requests')
      const p = (n: number) => [{ id: 'l', kind: 'line' as const, max: d.until, ticks: Array.from({ length: Math.floor(d.until / 5) + 1 }, (_, i) => ({ at: i * 5, label: String(i * 5) })), rows: [...order.map((r) => r.id), 'main'].map((id) => ({ id, name: id === 'main' ? 'Program' : id, bars: runs.slice(0, n).flatMap((s, i) => (s.id === id ? [{ id: `s${i}`, from: s.from, to: s.to, label: '', tag: '', tone: i === n - 1 ? ('now' as const) : undefined }] : [])) })) }]
      runs.forEach((s, i) => {
        const now = d.requests.filter((r) => r.at === s.from && r.id === s.id)[0]
        const over = i ? runs[i - 1].id : ''
        const again = runs.slice(0, i).some((x) => x.id === s.id)
        const broken = now && over !== 'main' && over
        c.step(s.id === 'main' ? (i ? 'The program goes on' : 'The program runs') : again ? `Back to ${s.id}` : `${s.id} is served`, s.id === 'main' ? (i ? 'No request is left, so the program continues at the saved address.' : 'Nobody asks for anything.') : again ? 'The more urgent handler is done. The saved address leads back into the handler that was interrupted.' : broken ? `It is more urgent than ${over}, so it breaks into that handler. A second return address is saved on top of the first.` : now ? 'It asked just now, and nothing more urgent is running.' : `It asked at ${d.requests.find((r) => r.id === s.id)!.at} and had to wait until ${s.from}.`, p(i + 1), { result: `${s.from} to ${s.to}` })
      })
      return c.done()
    },
  }),
}
