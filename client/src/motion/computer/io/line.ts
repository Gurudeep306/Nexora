/* Reaching a device and keeping in step with it: addresses, the handshake, a serial line, polling. */
import { view, type Views } from '../../compiler/view.ts'
import { computer, type Drawing, type Signal, type Tone } from '../picture.ts'
import { foundAt, frame, frameBits } from '../rules/io.ts'

const DEVICES = ['memory', 'keyboard', 'screen']
const MAP = (wide: boolean): Drawing => {
  // On a phone the decoder stands under the processor.
  const [x, w, out] = wide ? [47, 13, 35] : [13, 10.6, 9.4]
  return {
    cols: x + w, rows: 17,
    parts: [
      { id: 'cpu', shape: 'box', name: 'Processor', hue: 'register', at: wide ? [0, 5.5, 13, 5] : [0, 0.6, 9.4, 4.8] },
      { id: 'dec', shape: 'box', name: 'Decoder', hue: 'control', at: wide ? [24, 5.5, 11, 5] : [0, 10, 9.4, 4.8] },
      ...DEVICES.map((id, i) => ({ id, shape: 'box' as const, name: id[0].toUpperCase() + id.slice(1), hue: id === 'memory' ? ('memory' as const) : ('io' as const), at: [x, i * 6, w, 4.4] as [number, number, number, number] })),
    ],
    wires: [
      { id: 'ask', pts: wide ? [[13, 8], [24, 8]] : [[4.7, 5.4], [4.7, 10]], arrow: 'end', bus: true },
      ...DEVICES.map((id, i) => ({ id: `to-${id}`, pts: [[out, wide ? 8 : 12], [x - 1.8, wide ? 8 : 12], [x - 1.8, i * 6 + 2.2], [x, i * 6 + 2.2]] as [number, number][], arrow: 'end' as const })),
    ],
  }
}
/** Three devices on 16 address bits: everything below F000 is memory. */
const WHO = { '0040': 'memory', F000: 'keyboard', F001: 'screen' } as const

export const line: Views = {
  /** One address goes out; exactly one of the parts answers. */
  address: view<{ way?: 'one' | 'two'; to?: keyof typeof WHO }>({
    controls: (d) => [
      { kind: 'choice', key: 'way', label: 'Devices', options: [['one', 'share the addresses of memory'], ['two', 'have their own numbers']], value: d.way ?? 'one' },
      { kind: 'choice', key: 'to', label: 'Talk to', options: ['0040', 'F000', 'F001'].map((a): [string, string] => [a, WHO[a as keyof typeof WHO]]), value: d.to ?? 'F000' },
    ],
    make: (_, input) => {
      const who = WHO[input.to as keyof typeof WHO]
      const mapped = input.way === 'one'
      const device = who !== 'memory'
      const port = who === 'keyboard' ? '0' : '1'
      const op = mapped || !device ? (who === 'screen' ? 'STORE' : 'LOAD') : who === 'screen' ? 'OUT' : 'IN'
      const addr = mapped || !device ? input.to : port
      const c = computer('Who answers?')
      const [wide, narrow] = [MAP(true), MAP(false)]
      const tone = (id: string, others: Record<string, Tone> = {}) => ({ [id]: 'now' as Tone, ...others })
      const b = (values: Record<string, string>, tones: Record<string, Tone>, via?: string) => [{ id: 'map', kind: 'board' as const, wide, narrow, values: { cpu: op, ...values }, tones, tokens: via ? [{ id: 'a', name: addr, via: [via] }] : [] }]
      c.step(`The program says ${op}`, mapped || !device ? 'To the program this is an ordinary memory instruction with an ordinary address. It does not see who stands behind the address.' : 'Here a device is reached by a special instruction. It carries a port number, and an extra wire says: this number is not a memory address.', b({}, tone('cpu')))
      c.step(`${addr} goes out on the bus`, 'Every part on the bus could hear it. A decoder looks at the number and decides whom it concerns.', b({ dec: addr }, tone('ask', { dec: 'seen' }), 'ask'))
      c.step(`${who[0].toUpperCase()}${who.slice(1)} answers`, device ? (mapped ? `The address begins with F, and such addresses belong to devices. Memory stays silent, although the number looks like one of its own.` : `The extra wire has switched memory off. So port ${port} and memory word ${port} do not disturb each other.`) : 'The address lies in the range of memory, so memory is switched on and the devices stay silent.', b({ dec: addr, [who]: addr }, tone(`to-${who}`, { [who]: 'done' }), `to-${who}`), { result: `${addr} is the ${who}` })
      return c.done()
    },
  }),
  /** Request and acknowledge, one after the other. */
  handshake: view<{ slow: number }>({
    controls: (d) => [{ kind: 'number', key: 'slow', label: 'The receiver needs', min: 1, max: 4, value: d.slow }],
    make: (_, input) => {
      const slow = Number(input.slow)
      // data out, ready up, (receiver works) accepted up, ready down, accepted down
      const [a, b, x, y, z] = [1, 2, 2 + slow, 3 + slow, 4 + slow]
      const signals = (now?: string): Signal[] => [
        { id: 'data', name: 'Data', kind: 'bus', points: [[0, ''], [a, 'K'], [y + 0.5, '']], tone: now === 'data' ? 'now' : undefined },
        { id: 'req', name: 'Ready', kind: 'bit', points: [[0, '0'], [b, '1'], [y, '0']], tone: now === 'req' ? 'now' : undefined },
        { id: 'ack', name: 'Accepted', kind: 'bit', points: [[0, '0'], [x, '1'], [z, '0']], tone: now === 'ack' ? 'now' : undefined },
      ]
      const c = computer('Asking and answering')
      const step = (now: number, on: string, title: string, why: string, result?: string) => c.step(title, why, [{ id: 'w', kind: 'wave', span: 9.5, now, signals: signals(on) }], { result })
      step(a + 0.6, 'data', 'The sender puts the letter on the wires', 'The receiver must not read yet: the wires need a moment until all bits are right.')
      step(b + 0.4, 'req', 'Ready goes up', 'Now the letter stands still. This wire says: you may take it.')
      step(x + 0.4, 'ack', 'Accepted goes up', `The receiver took ${slow} unit${slow > 1 ? 's' : ''} of time. The sender simply waited. No clock had to be agreed on.`)
      step(y + 0.4, 'req', 'Ready goes down', 'The sender has seen the answer. Only now may it take the letter away.')
      step(9.5, 'ack', 'Accepted goes down', 'Both wires are back at 0, and the next letter can start. Each move was the answer to the one before it.', 'For every item the sender waits for an answer')
      return c.done()
    },
  }),
  /** One character on a serial line, and how many bits a second that takes. */
  serial: view<{ rate: number; bits?: 7 | 8; parity?: '0' | '1'; stop?: number }>({
    controls: (d) => [
      { kind: 'text', key: 'char', label: 'Letter', tries: ['A', 'z', '7'], max: 1 },
      { kind: 'choice', key: 'parity', label: 'Parity', options: [['1', 'with parity'], ['0', 'without']], value: d.parity ?? '1' },
      { kind: 'number', key: 'stop', label: 'Stop bits', min: 1, max: 2, value: d.stop ?? 2 },
      { kind: 'number', key: 'rate', label: 'Letters a second', min: 50, max: 960, step: 10, value: d.rate },
    ],
    make: (d, input) => {
      const data = d.bits ?? 8
      const code = input.char.codePointAt(0) ?? 65
      if (code > 127) throw new Error('Take a letter, a digit or a sign from a plain keyboard.')
      const [parity, stop, rate] = [input.parity === '1', Number(input.stop), Number(input.rate)]
      const f = frame(code, data, parity, stop)
      const n = frameBits(data, parity, stop)
      const c = computer('One letter on one wire')
      const points: [number, string][] = [[0, '1'], ...f.map((b, i): [number, string] => [i + 1, String(b.bit)]), [n + 1, '1']]
      const names: [number, string][] = [[0, ''], [1, 'S'], [2, 'data'], ...(parity ? [[data + 2, 'P'] as [number, string]] : []), [data + 2 + Number(parity), stop === 2 ? 'E E' : 'E'], [n + 1, '']]
      const w = (now: number, tex?: string[]) => [{ id: 'w', kind: 'wave' as const, span: 14, now, signals: [{ id: 'l', name: 'Line', kind: 'bit' as const, points, tone: 'now' as Tone }, { id: 'n', name: 'Part', kind: 'bus' as const, points: names }] }, ...(tex ? [{ id: 'f', kind: 'formula' as const, lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) }] : [])]
      const bits = f.slice(1, data + 1).map((b) => b.bit).join('')
      c.step('The line rests at 1', 'There is only one wire and no clock beside it. As long as nothing is sent, it stays at 1.', w(1))
      c.step('It falls to 0: a letter begins', 'This is the start bit, S. It carries no data. It tells the receiver to start counting time.', w(2))
      c.step(`${data === 8 ? 'Eight' : 'Seven'} bits of “${input.char}”`, `The code of “${input.char}” is ${code}. The lowest bit goes first, so the line shows ${bits}.`, w(data + 2))
      if (parity) c.step('The parity bit P', `The data has ${bits.split('1').length - 1} ones. The parity bit makes their number even, so one wrong bit is noticed.`, w(data + 3))
      c.step(`${stop === 2 ? 'Two stop bits' : 'One stop bit'}, E`, 'The line goes back to 1, so that the next start bit can be seen as a fall.', w(14))
      c.step('Count what was on the wire', `Only ${data} of these bits are data, but the line has to carry all of them.`, w(14, [String.raw`\text{bits per letter} = 1 + ${data} + ${Number(parity)} + ${stop} = \now{${n}}`, String.raw`${rate} \times ${n} = \now{${rate * n}}\ \text{bits/s}`]), { result: `${rate * n} bits a second for ${rate} letters` })
      return c.done()
    },
  }),
  /** A loop that looks at a key again and again. */
  polling: view<{ look: number; work: number }>({
    controls: () => [
      { kind: 'number', key: 'every', label: 'Look every (ms)', min: 5, max: 25, step: 5, value: 10 },
      { kind: 'number', key: 'key', label: 'Key pressed at (ms)', min: 1, max: 49, value: 23 },
    ],
    make: (d, input) => {
      const [every, key] = [Number(input.every), Number(input.key)]
      const found = foundAt(key, every)
      const looks = Math.floor(found / every) + 1
      const c = computer('Looking again and again')
      const p = (to: number, pressed: boolean, tex?: string[]) => [
        { id: 'l', kind: 'line' as const, max: 50, ticks: [0, 10, 20, 30, 40, 50].map((at) => ({ at, label: String(at) })), rows: [
          { id: 'look', name: 'Processor looks', bars: Array.from({ length: Math.floor(50 / every) + 1 }, (_, i) => i * every).filter((t) => t <= to && t < 50).map((t) => ({ id: `b${t}`, from: t, to: t + 1, label: '', tag: '', tone: t === found && pressed ? ('done' as const) : undefined })) },
          { id: 'key', name: 'Key waits', bars: pressed ? [{ id: 'k', from: key, to: Math.max(key + 0.6, Math.min(to, found)), label: '', tag: '', tone: 'now' as const }] : [] },
        ] },
        ...(tex ? [{ id: 'f', kind: 'formula' as const, lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) }] : []),
      ]
      const n = 1000 / every
      const us = n * d.look + d.work
      c.step('Is there a key? No.', `Every ${every} ms the processor stops its work, asks the keyboard and goes on. The keyboard itself says nothing.`, p(Math.max(0, found - every), false))
      c.step(`A key is pressed at ${key} ms`, key === found ? 'By chance the processor looks at just this moment.' : 'Nobody notices. The key has to wait until the processor looks again.', p(Math.max(0, found - every), true))
      c.step(`Found at ${found} ms`, `It was the look number ${looks}. All looks before it found nothing, but they cost just as much time.`, p(found, true), { result: `The key waited ${found - key} ms` })
      c.step('What one second costs', `One look takes ${d.look} µs, and there are ${n} of them, whether a key comes or not. One key more adds ${d.work} µs.`, p(50, true, [String.raw`${n} \times ${d.look} + ${d.work} = \now{${us}}\ \mu\text{s}`, String.raw`\frac{${us}}{1\,000\,000} = \now{${+(us / 1e4).toFixed(2)}\%}`]), { result: `${us} µs of every second` })
      return c.done()
    },
  }),
}
