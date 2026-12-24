/*
  Figures of flow control and of numbers that come round: what may leave now, a buffer that a slow program empties, one window against
  the length of the path, the window scale, tiny segments, the lap of the byte numbers and the first number of a connection.
*/
import { view, type View } from '../../compiler/view.ts'
import { sender } from '../panels/ruler.ts'
import { net, type BitsPanel, type LinePanel, type Panel, type PlotPanel, type Tone } from '../picture.ts'
import { advertise, fieldBits, nagle, scaleFor, wrapSeconds } from '../rules/tcp.ts'

const now = (on: boolean): Tone | undefined => (on ? 'now' : undefined)
const r1 = (n: number) => String(Math.round(n * 10) / 10)
const r2 = (n: number) => String(Math.round(n * 100) / 100)
const spaced = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ')
const speed = (bps: number) => (bps >= 1e9 ? `${r2(bps / 1e9)} Gbps` : bps >= 1e6 ? `${r2(bps / 1e6)} Mbps` : `${r2(bps / 1e3)} kbps`)
const formula = (id: string, ...tex: string[]): Panel => ({ kind: 'formula', id, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) })

/* --------------------------------------------------- how much may leave now */

export const usable: View = view<{ acked: number; sent: number; cwnd: number; rwnd: number; unit?: number; fixed?: boolean }>({
  problems: (d) => (d.sent >= d.acked && d.cwnd >= 0 && d.rwnd >= 0 ? [] : ['sent must not lie before acked']),
  controls: (d) => { const u = d.unit ?? 1024; return d.fixed ? [] : [{ kind: 'number', key: 'cwnd', label: 'cwnd, KB', min: 1, max: 8, value: d.cwnd / u }, { kind: 'number', key: 'rwnd', label: 'rwnd, KB', min: 0, max: 8, value: d.rwnd / u }] },
  make: (d, input) => {
    const u = d.unit ?? 1024
    const cwnd = input.cwnd ? Number(input.cwnd) * u : d.cwnd
    const rwnd = input.rwnd ? Number(input.rwnd) * u : d.rwnd
    const flight = d.sent - d.acked
    const small = Math.min(cwnd, rwnd)
    const free = Math.max(0, small - flight)
    const range = { from: d.acked - u, to: d.acked + 8 * u, step: u }
    const ruler = (stage: number): Panel => {
      const base = sender(range, { id: 'bytes', acked: d.acked, next: d.sent, limit: stage < 3 ? d.acked + 8 * u : d.acked + small, names: ['acked', 'sent', stage < 3 ? '' : 'limit'], window: 'w', name: () => '' })
      const w = [
        ...(stage >= 2 ? [{ id: 'cwnd', from: d.acked, to: d.acked + cwnd, label: 'cwnd', tone: now(stage >= 3 && cwnd <= rwnd) }] : []),
        ...(stage >= 2 ? [{ id: 'rwnd', from: d.acked, to: d.acked + rwnd, label: 'rwnd', tone: now(stage >= 3 && rwnd < cwnd) }] : []),
      ]
      return { ...base, windows: stage === 4 && free ? [...w.map((x) => ({ ...x, tone: undefined })), { id: 'free', from: d.sent, to: d.acked + small, label: 'may leave', tone: 'now' as const }] : w }
    }
    const n = net('What may leave now?')
    n.step(`Bytes before ${d.acked} are acknowledged`, 'They are finished. Every window begins here, at the first byte without an ACK.', [ruler(0), formula('f', String.raw`\text{LastByteAcked} = ${d.acked}`)])
    n.step(flight ? `${flight} bytes are in flight` : 'Nothing is in flight', 'Sent, but not acknowledged. They use up a part of the window already.', [ruler(1), formula('f', String.raw`${d.sent} - ${d.acked} = \now{${flight}}`)])
    n.step('Two windows lie over the same bytes', `The network allows ${cwnd} bytes, the receiver ${rwnd}. Both begin at the first byte without an ACK, not at the last byte sent.`, [ruler(2), formula('f', String.raw`\text{cwnd} = ${cwnd}`, String.raw`\text{rwnd} = ${rwnd}`)])
    n.step(`The smaller one decides: ${small}`, 'More than cwnd could overload the network, more than rwnd the receiver.', [ruler(3), formula('f', String.raw`\min(${cwnd},\, ${rwnd}) = \now{${small}}`)])
    n.step(free ? `${free} bytes may leave now` : 'Nothing may leave now', free ? 'The window minus what is already in flight.' : flight > small ? 'More is in flight than the window allows now: it became smaller after those bytes had left. The sender waits for ACKs.' : 'The window is full. The sender waits for the next ACK.', [ruler(4), formula('f', String.raw`${small} - ${flight} = \now{${small - flight}}`)], { result: `Usable window: ${free} bytes` })
    return n.done()
  },
})

/* ----------------------------------------------------------- a slow reader */

export interface Beat { got: number; read: number; kept: number; rwnd: number; probe: boolean }
/** Each round: the sender sends what the last window allowed (at most `burst`), the program reads `read` segments from round `wake` on. */
export function tank(size: number, burst: number, read: number, wake: number, rounds: number): Beat[] {
  const out: Beat[] = []
  let [kept, rwnd] = [0, size]
  for (let i = 1; i <= rounds; i++) {
    const got = Math.min(burst, rwnd)
    kept += got
    const taken = i >= wake ? Math.min(read, kept) : 0
    kept -= taken
    out.push({ got, read: taken, kept, rwnd: size - kept, probe: got === 0 })
    rwnd = size - kept
  }
  return out
}
export const reader: View = view<{ size?: number; burst?: number; read?: number; wake?: number; rounds?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'read', label: 'Program reads per round', min: 0, max: 3, value: d.read ?? 1 }, { kind: 'number', key: 'wake', label: 'It starts in round', min: 1, max: 6, value: d.wake ?? 1 }]),
  make: (d, input) => {
    const [size, burst] = [d.size ?? 4, d.burst ?? 2]
    const read = Number(input.read ?? d.read ?? 1)
    const wake = Number(input.wake ?? d.wake ?? 1)
    const run = tank(size, burst, read, wake, d.rounds ?? 6)
    const panels = (k: number): Panel[] => {
      const b = run[k - 1]
      const kept = b?.kept ?? 0
      return [
        { kind: 'bits', id: 'buf', rows: [{ id: 'b', name: 'Buffer', cells: Array.from({ length: size }, (_, i) => ({ v: i < kept ? '1000' : '', tone: (i < kept ? (b && i >= kept - b.got ? 'now' : 'done') : 'gone') as Tone })) }], ranges: size - kept > 0 ? [{ id: 'free', row: 'b', from: kept, to: size - 1, label: `rwnd ${(size - kept) * 1000}`, side: 'under' }] : [{ id: 'free', row: 'b', from: 0, to: size - 1, label: 'rwnd 0', tone: 'bad', side: 'under' }] },
        { kind: 'table', id: 't', cols: ['Round', 'Arrives', 'Read', 'New rwnd'], rows: run.slice(0, k).map((x, i) => ({ id: `r${i}`, cells: [String(i + 1), x.probe ? 'probe' : String(x.got * 1000), String(x.read * 1000), String(x.rwnd * 1000)], tone: now(i === k - 1) })) },
      ]
    }
    const n = net('A slow reader')
    n.step(`An empty buffer of ${size * 1000} bytes`, `The receiver offers all of it. The sender could send ${burst * 1000} bytes in each round trip.`, panels(0))
    run.forEach((b, i) => {
      const last = run.slice(-3).every((x) => x.got === run.at(-1)!.got) ? run.at(-1)!.got : null
      const end = i === run.length - 1 ? { result: last === null ? `The sender follows the reader` : last === 0 ? 'The sender stands still, but keeps asking' : `The sender now sends ${last * 1000} bytes per round` } : {}
      if (b.probe) n.step(b.rwnd ? 'A probe finds an open window' : 'Window 0: only a probe', b.rwnd ? `The program has read, and the answer to the probe says ${b.rwnd * 1000}. Without the probe both sides would wait for ever if the news of the open window got lost.` : 'Nothing may be sent. A small probe asks now and then, and the answer repeats the window.', panels(i + 1), end)
      else if (!b.rwnd) n.step('The buffer is full: window 0', `${b.got * 1000} bytes came, ${b.read ? `only ${b.read * 1000} were read` : 'none was read'}. The ACK is normal, but it says: send nothing more.`, panels(i + 1), end)
      else n.step(`${b.got * 1000} in, ${b.read * 1000} out`, b.got > b.read ? 'More comes than goes, so the free part shrinks. The next ACK tells the sender.' : 'Now the sender is just as fast as the program. The window brought it there.', panels(i + 1), end)
    })
    return n.done()
  },
})

/* ------------------------------------------- one window against the path */

export const pipe: View = view<{ rate: number; window: number; rtt: number; top: number; step?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'rtt', label: 'RTT, ms', min: d.step ?? 100, max: d.top, step: d.step ?? 100, value: d.rtt }]),
  make: (d, input) => {
    const rtt = Number(input.rtt ?? d.rtt)
    const { rate, window: W, top } = d
    const send = ((W * 8) / rate) * 1000
    const got = Math.min(rate, (W * 8 * 1000) / rtt)
    const short = send < rtt - 1e-9
    const line = (stage: number): LinePanel => ({ kind: 'line', id: 'time', max: Math.max(top, send), ticks: [{ at: 0, label: '0' }, { at: rtt, label: `${r1(rtt)} ms` }], rows: [
      { id: 'rtt', name: 'RTT', bars: [{ id: 'rtt', from: 0, to: rtt, label: 'first ACK is back', tag: 'RTT', tone: 'seen' }] },
      { id: 'send', name: 'Sending', bars: stage < 1 ? [] : [{ id: 'w', from: 0, to: send, label: 'one window', tag: 'W', tone: stage === 1 ? 'now' : 'done' }, ...(stage > 1 && short ? [{ id: 'idle', from: send, to: rtt, label: 'idle', tag: '', tone: 'gone' as const }] : [])] },
    ] })
    const plot = (on: boolean): PlotPanel => {
      const xs = Array.from({ length: 41 }, (_, i) => (top * (i + 1)) / 41)
      const u = rate >= 1e9 ? 1e9 : rate >= 1e6 ? 1e6 : 1e3
      return { kind: 'plot', id: 'p', x: { label: 'RTT, ms', min: 0, max: top, ticks: [0, top / 2, top] }, y: { label: u === 1e9 ? 'Gbps' : u === 1e6 ? 'Mbps' : 'kbps', min: 0, max: (rate / u) * 1.1, ticks: [0, rate / u] }, lines: [{ id: 'l', points: xs.concat(send < top ? [send] : []).sort((a, b) => a - b).map((x) => [x, Math.min(rate, (W * 8 * 1000) / x) / u] as [number, number]) }], points: on ? [{ id: 'here', x: rtt, y: got / u, tone: 'now', ...(d.fixed ? {} : { drag: 'rtt' }) }] : [] }
    }
    const n = net('Is one window enough?')
    n.step('One round trip', `The first ACK comes ${r1(rtt)} ms after the first byte. Until then the sender may use one window, not more.`, [line(0), plot(false), formula('f', String.raw`R = \text{${speed(rate)}}, \quad W = ${W}\text{ bytes}`)])
    n.step(`Sending one window takes ${r1(send)} ms`, 'Bytes to bits, then divided by the speed.', [line(1), plot(false), formula('f', String.raw`\frac{8W}{R} = \frac{8 \cdot ${W}}{${rate}} = \now{${r1(send)}\text{ ms}}`)])
    if (short) n.step(`Idle for ${r1(rtt - send)} ms in each round`, `The window is used up before the ACK comes. Per round trip only one window gets through.`, [line(2), plot(false), formula('f', String.raw`\text{throughput} = \frac{W}{\text{RTT}} = \now{\text{${speed(got)}}}`)])
    else n.step('ACKs come back in time', `Before the window is used up, the first ACK opens it further. The link never waits, and only its own speed limits.`, [line(2), plot(false), formula('f', String.raw`\text{throughput} = R = \now{\text{${speed(got)}}}`)])
    n.step('For every RTT', 'Flat as long as one window fills the path. Then twice the RTT means half the speed.', [line(2), plot(true), formula('f', String.raw`\text{throughput} = \min\left(R,\ \frac{W}{\text{RTT}}\right)`)], { result: `${speed(got)}${short ? ` of ${speed(rate)}` : ': the full speed'}` })
    return n.done()
  },
})

export const scale: View = view<{ rate: number; rtt: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'rate', label: 'Speed', options: [['10000000', '10 Mbps'], ['100000000', '100 Mbps'], ['1000000000', '1 Gbps'], ['10000000000', '10 Gbps']], value: String(d.rate) }, { kind: 'choice', key: 'rtt', label: 'RTT', options: [['10', '10 ms'], ['40', '40 ms'], ['200', '200 ms']], value: String(d.rtt) }]),
  make: (d, input) => {
    const rate = Number(input.rate ?? d.rate)
    const rtt = Number(input.rtt ?? d.rtt)
    const need = (rate * rtt) / 1000 / 8
    const s = scaleFor(rate, rtt / 1000)
    const rows = [...new Set([0, 1, 2, s - 1, s].filter((x) => x >= 0 && x <= s))]
    const table = (k: number): Panel => ({ kind: 'table', id: 't', cols: ['Shift', 'Largest window', 'Enough?'], rows: rows.slice(0, k).map((x) => ({ id: `s${x}`, cells: [String(x), spaced(65535 * 2 ** x), 65535 * 2 ** x >= need ? 'yes' : 'no'], tone: now(x === rows[k - 1]) })) })
    const word = (shift: number): BitsPanel => ({ kind: 'bits', id: 'w', wrap: 16, rows: [{ id: 'w', cells: [...Array.from({ length: 16 }, () => ({ v: '1', tone: 'done' as const })), ...Array.from({ length: shift }, () => ({ v: '0', tone: 'now' as const }))] }] })
    const n = net('How far must the window be shifted?')
    n.step(`The path holds ${spaced(need)} bytes`, `${speed(rate)} for ${rtt} ms. A sender that wants to keep going needs a window of this size.`, [formula('f', String.raw`W = \frac{R \cdot \text{RTT}}{8} = \now{${spaced(need).replace(/ /g, String.raw`\,`)}\text{ bytes}}`), word(0), table(0)])
    rows.forEach((x, i) => {
      const ok = 65535 * 2 ** x >= need
      const end = x === s ? { result: ok ? `Shift ${s}` : 'Not even the largest window is enough' } : {}
      n.step(x === 0 ? 'The field alone: 65535 bytes' : i && x > rows[i - 1] + 1 ? `… up to shift ${x}` : `Shift ${x}: ${x === 1 ? 'twice' : `${2 ** x} times`} as much`, x === 0 ? `Sixteen bits, all ones. ${ok ? 'It is enough, so no scaling is needed.' : 'Too small.'}` : ok ? `${spaced(65535 * 2 ** x)} is more than ${spaced(need)}.` : x === 14 ? 'More than 14 is not allowed.' : 'Each place to the left doubles the window. Still too small.', [formula('f', String.raw`65535 \cdot 2^{${x}} = ${spaced(65535 * 2 ** x).replace(/ /g, String.raw`\,`)}`), word(x), table(i + 1)], end)
    })
    return n.done()
  },
})

/* ------------------------------------------------------------ tiny segments */

export const tiny: View = view<{ writes?: number[]; bytes?: number; every?: number; rtt?: number; mss?: number; mode?: 'off' | 'on'; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'mode', label: 'Nagle’s rule', options: [['off', 'off'], ['on', 'on']], value: d.mode ?? 'on' }]),
  make: (d, input) => {
    const [every, rtt, mss] = [d.every ?? 20, d.rtt ?? 100, d.mss ?? 1000]
    const sizes = d.writes ?? Array.from({ length: 10 }, () => d.bytes ?? 1)
    const on = (input.mode ?? d.mode ?? 'on') === 'on'
    const writes = sizes.map((b, i): [number, number] => [i * every, b])
    const segs = nagle(writes, mss, rtt, on)
    const span = Math.max(...segs.map((s) => s[0]), writes.at(-1)![0]) + rtt + 10
    const total = sizes.reduce((a, b) => a + b, 0)
    const wire = segs.reduce((a, s) => a + s[1] + 40, 0)
    const panels = (t: number, k: number): Panel[] => [
      { kind: 'time', id: 'wire', span, now: t, unit: 'ms', lanes: [{ id: 's', name: 'Sender', x: 0 }, { id: 'r', name: 'Receiver', x: rtt / 2 }], sends: segs.flatMap(([at, b], i) => [{ id: `d${i}`, from: 's', to: 'r', at, tt: 0, tp: rtt / 2, name: `${b} B`, layer: 'transport' as const }, { id: `a${i}`, from: 'r', to: 's', at: at + rtt / 2, tt: 0, tp: rtt / 2, name: '', layer: 'transport' as const }]) },
      { kind: 'table', id: 't', beside: true, cols: ['Leaves at', 'Data', 'On the wire'], rows: segs.slice(0, k).map(([at, b], i) => ({ id: `r${i}`, cells: [`${at} ms`, `${b}`, `${b + 40}`], tone: now(i === k - 1) })) },
    ]
    const n = net('Many small writes')
    n.step(`${sizes.length} writes, one every ${every} ms`, `The program hands over ${d.writes ? sizes.join(', ') : `${sizes[0]} byte${sizes[0] > 1 ? 's' : ''} each time`}. An ACK takes ${rtt} ms. Every packet also carries 40 bytes of headers.`, panels(0, 0))
    if (!on) {
      n.step('Without a rule: each write leaves at once', 'As many packets as writes, whatever the ACKs do.', panels(writes.at(-1)![0], segs.length))
    } else {
      const shown = segs.length > 5 ? segs.slice(0, 5) : segs
      shown.forEach(([at, b], i) => n.step(i === 0 ? 'The first one leaves at once' : b >= mss ? 'A full segment never waits' : `${b} byte${b > 1 ? 's' : ''} together`, i === 0 ? 'Nothing is in flight, so there is nothing to wait for.' : b >= mss ? `${mss} bytes are enough for a whole segment.` : segs[i - 1][1] >= mss && segs[i - 1][0] === at ? 'The rest goes along.' : 'The ACK for everything sent is here. What the program wrote in the meantime leaves in one segment.', panels(at + 1, i + 1)))
    }
    n.step('The bill', `${total} bytes of data, ${wire} bytes sent.`, panels(span, segs.length), { result: `${segs.length} packets, ${r1((total / wire) * 100)} % data` })
    return n.done()
  },
})

export const silly: View = view<{ buffer?: number; mss?: number; read?: number; reads?: number; mode?: 'off' | 'on'; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'mode', label: 'Clark’s rule', options: [['off', 'off'], ['on', 'on']], value: d.mode ?? 'off' }]),
  make: (d, input) => {
    const [buffer, mss, read, reads] = [d.buffer ?? 4000, d.mss ?? 1000, d.read ?? 250, d.reads ?? 5]
    const clark = (input.mode ?? d.mode ?? 'off') === 'on'
    let free = 0
    const rows = Array.from({ length: reads }, () => {
      free += read
      const told = clark ? advertise(free, buffer, mss) : free
      const row = { free, told }
      free -= told
      return row
    })
    const panels = (k: number): Panel[] => {
      const r = rows[k - 1]
      const f = r?.free ?? 0
      return [
        { kind: 'line', id: 'buf', max: buffer, ticks: [{ at: 0, label: '0' }, { at: buffer - f, label: String(buffer - f) }], rows: [{ id: 'b', name: 'Buffer', bars: [{ id: 'full', from: 0, to: buffer - f, label: 'not read yet', tag: 'full', tone: 'done' }, ...(f ? [{ id: 'free', from: buffer - f, to: buffer, label: 'free', tag: '', tone: r.told ? ('now' as const) : ('gone' as const) }] : [])] }] },
        { kind: 'table', id: 't', cols: ['Free', 'Window told', 'Segment', 'With headers'], rows: rows.slice(0, k).map((x, i) => ({ id: `r${i}`, cells: [String(x.free), String(x.told), x.told ? String(x.told) : '–', x.told ? String(x.told + 40) : '–'], tone: now(i === k - 1) })) },
      ]
    }
    const n = net('Silly windows')
    n.step('The buffer is full', `The program reads ${read} bytes at a time, and the sender has much more to send.`, panels(0))
    rows.forEach((x, i) => n.step(x.told ? `Window ${x.told}: a segment of ${x.told}` : `${x.free} bytes free, but the window says 0`, x.told ? (clark ? 'Now a whole segment fits, so the window opens.' : i ? 'The same small hole again, and the same small segment.' : 'The sender fills the small hole at once, and the buffer is full again.') : `The receiver waits until a full segment or half of the buffer is free.`, panels(i + 1), i === rows.length - 1 ? { result: clark ? `${rows.filter((y) => y.told).length} segment${rows.filter((y) => y.told).length === 1 ? '' : 's'} for ${rows.reduce((a, y) => a + y.told, 0)} bytes` : `${reads} segments for ${reads * read} bytes` } : {}))
    return n.done()
  },
})

/* ------------------------------------------------------------ numbers that come round */

export const lap: View = view<{ rate?: number; life?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'rate', label: 'Speed', options: [['100000000', '100 Mbps'], ['1000000000', '1 Gbps'], ['10000000000', '10 Gbps']], value: String(d.rate ?? 1e9) }, { kind: 'choice', key: 'life', label: 'A segment lives', options: [['20', '20 s'], ['60', '60 s'], ['120', '120 s']], value: String(d.life ?? 60) }]),
  make: (d, input) => {
    const rate = Number(input.rate ?? d.rate ?? 1e9)
    const life = Number(input.life ?? d.life ?? 60)
    const one = wrapSeconds(rate)
    const G = 1e9
    const full = 2 ** 32 / G
    const start = 0.25 * one
    const end = Math.max(1.6 * one, Math.min(start + 1.15 * life, 3 * one))
    const again = start + one
    const ok = life <= one
    const tick = [one, 2 * one, 3 * one].filter((t) => t <= end)
    const plot = (upto: number, stage: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'seconds', min: 0, max: end, ticks: [0, ...tick].map((t) => Number(t.toFixed(one < 10 ? 1 : 0))) }, y: { label: 'number, 10⁹', min: 0, max: full, ticks: [0, 1, 2, 3, 4] },
      lines: [
        ...Array.from({ length: Math.ceil(end / one) }, (_, i) => i).filter((i) => i * one < upto).map((i) => ({ id: `lap${i}`, points: [[i * one, 0], [Math.min(upto, (i + 1) * one), (Math.min(upto, (i + 1) * one) - i * one) / one * full]] as [number, number][] })),
        ...(stage >= 1 ? [{ id: 'old', points: [[start, full / 4], [Math.min(end, start + life), full / 4]] as [number, number][], tone: (stage >= 3 && !ok ? 'bad' : 'seen') as Tone, dash: true }] : []),
      ],
      points: [...(stage >= 1 ? [{ id: 'copy', x: start, y: full / 4, label: 'old copy' }] : []), ...(stage >= 3 ? [{ id: 'twice', x: again, y: full / 4, label: ok ? 'again' : 'clash', tone: (ok ? 'done' : 'bad') as Tone }] : [])],
    })
    const n = net('When does a number come again?')
    n.step('Every byte takes one number', `At ${speed(rate)} the numbers climb by ${spaced(rate / 8)} in each second.`, [plot(start, 0), formula('f', String.raw`\frac{R}{8} = ${spaced(rate / 8).replace(/ /g, String.raw`\,`)}\text{ bytes/s}`)])
    n.step('One copy gets stuck in the network', `It can stay alive for ${life} s, the dashed line. The transfer goes on with a second copy.`, [plot(start + 0.3 * one, 1), formula('f', String.raw`T = ${life}\text{ s}`)])
    n.step('After 2³² bytes the numbers begin again', 'The field has 32 bits. Bytes to bits, divided by the speed: that is one lap.', [plot(one, 2), formula('f', String.raw`T_{\text{wrap}} = \frac{8 \cdot 2^{32}}{R} = \now{${r1(one)}\text{ s}}`)])
    n.step(ok ? 'The old copy is dead by then' : 'The old copy is still alive', ok ? `Its number comes again ${r1(one)} s after it was sent. It lived ${life} s at most.` : `Its number comes again after ${r1(one)} s, but it lives ${life} s. If it arrives now, old bytes go into the new data.`, [plot(Math.min(end, again), 3), formula('f', String.raw`${r1(one)} \;${ok ? String.raw`\ge` : '<'}\; ${life}`)], { result: ok ? `Safe: one lap takes ${r1(one)} s` : `Not safe: one lap takes ${r1(one)} s` })
    return n.done()
  },
})

export const bitsFor: View = view<{ rate?: number; life?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'rate', label: 'Speed', options: [['100000000', '100 Mbps'], ['1000000000', '1 Gbps'], ['10000000000', '10 Gbps']], value: String(d.rate ?? 1e9) }, { kind: 'choice', key: 'life', label: 'A segment lives', options: [['30', '30 s'], ['60', '60 s'], ['120', '120 s']], value: String(d.life ?? 60) }]),
  make: (d, input) => {
    const rate = Number(input.rate ?? d.rate ?? 1e9)
    const life = Number(input.life ?? d.life ?? 60)
    const need = (rate * life) / 8
    const bits = fieldBits(rate, life)
    const B = (x: number) => `${r2(x / 1e9)} · 10⁹`
    const tries = [bits - 2, bits - 1, bits]
    const line = (k: number): LinePanel => ({ kind: 'line', id: 'l', max: Math.max(2 ** bits, need), pointer: { at: need, label: 'needed' }, rows: [
      { id: 'need', name: 'Sent in T', bars: [{ id: 'need', from: 0, to: need, label: B(need), tag: '', tone: 'seen' }] },
      ...tries.map((b, i) => ({ id: `b${i}`, name: `${b} bits`, bars: i < k ? [{ id: `b${i}`, from: 0, to: 2 ** b, label: B(2 ** b), tag: '', tone: (i === k - 1 ? 'now' : 'done') as Tone }] : [] })),
    ] })
    const n = net('How many bits must the number have?')
    n.step('What leaves while one segment lives', `${speed(rate)} for ${life} s, divided by 8 for bytes. All these bytes need different numbers.`, [line(0), formula('f', String.raw`\frac{R \cdot T}{8} = \now{${r2(need / 1e9)} \cdot 10^9}`)])
    tries.forEach((b, i) => n.step(i === 2 ? `${b} bits are enough` : `${b} bits: too few`, i === 2 ? 'The first power of two that reaches the line. Every larger field works too.' : 'One more bit doubles the count.', [line(i + 1), formula('f', String.raw`2^{${b}} = ${r2(2 ** b / 1e9)} \cdot 10^9 \;${i === 2 ? String.raw`\ge` : '<'}\; ${r2(need / 1e9)} \cdot 10^9`)], i === 2 ? { result: `${b} bits` } : {}))
    return n.done()
  },
})

/** Old numbers after a crash: does the new connection meet any that are still alive? Clock and connection in numbers per second. */
export function clash(clock: number, rate: number, life: number, crash: number, back: number, zero: boolean): boolean {
  const first = zero ? 0 : clock * back
  for (let t = Math.max(0, back - life); t <= crash; t += 0.25) {
    const x = rate * t
    const when = back + (x - first) / rate
    if (when >= back - 1e-9 && when <= t + life + 1e-9) return true
  }
  return false
}
export const firstNumber: View = view<{ life?: number; from?: 'zero' | 'clock'; rate?: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'from', label: 'First number', options: [['zero', 'always 0'], ['clock', 'from the clock']], value: d.from ?? 'zero' }, { kind: 'choice', key: 'rate', label: 'Numbers used', options: [['500', '500 per second'], ['2000', '2000 per second']], value: String(d.rate ?? 500) }]),
  make: (d, input) => {
    const zero = (input.from ?? d.from ?? 'zero') === 'zero'
    const rate = Number(input.rate ?? d.rate ?? 500)
    const life = d.life ?? 64
    const [clock, crash, back, end] = [1000, 30, 40, 100]
    const K = 1000
    const isn = zero ? 0 : (clock * back) / K
    const top = 100
    const bad = clash(clock, rate, life, crash, back, zero)
    const plot = (stage: number): PlotPanel => ({
      kind: 'plot', id: 'p', x: { label: 'seconds', min: 0, max: end, ticks: [0, crash, back, end] }, y: { label: 'number, thousands', min: 0, max: top, ticks: [0, top / 2, top] },
      lines: [
        ...(zero ? [] : [{ id: 'clock', name: 'clock', points: [[0, 0], [end, (clock * end) / K]] as [number, number][], dash: true, tone: 'seen' as Tone }]),
        { id: 'one', name: stage ? undefined : 'first', points: [[0, 0], [crash, (rate * crash) / K]] },
        ...(stage >= 1 ? [0.25, 0.5, 0.75, 1].map((q) => ({ id: `life${q}`, points: [[crash * q, (rate * crash * q) / K], [crash * q + life, (rate * crash * q) / K]] as [number, number][], dash: true, tone: 'gone' as Tone })) : []),
        ...(stage >= 2 ? [{ id: 'two', name: 'second', points: [[back, isn], [Math.min(end, back + (top - isn) / (rate / K)), Math.min(top, isn + (rate * (end - back)) / K)]] as [number, number][], tone: (stage >= 3 ? (bad ? 'bad' : 'done') : 'now') as Tone }] : []),
      ],
    })
    const n = net('Where does a connection begin to count?')
    n.step('A connection uses its numbers', `${rate} in each second, from 0 on.${zero ? '' : ' The clock counts 1000 in each second, and it never stops.'}`, [plot(0)])
    n.step(`Crash after ${crash} s`, `All its segments may still travel for up to ${life} s: the dashed lines. The host has forgotten which numbers it used.`, [plot(1)])
    n.step(`After ${back} s it connects again`, zero ? 'The same two ends, and again from 0.' : 'The same two ends. It takes the first number from the clock, which went on running during the crash.', [plot(2)])
    n.step(bad ? 'The new line meets old numbers' : 'No old number is met', bad ? (zero ? 'An old segment with the same number can arrive now, and nobody can tell it from a new one.' : 'The first connection was faster than the clock. Its numbers lie above the new start, and some are still alive.') : 'The new numbers lie above all that were used before. Old segments are recognised and thrown away.', [plot(3)], { result: bad ? 'Old and new get mixed' : 'Old and new stay apart' })
    return n.done()
  },
})
