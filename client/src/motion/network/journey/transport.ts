/*
  The finale, acts 17 to 21: a TCP connection, the window, congestion, HTTPS, mail and files.
*/
import type { Lesson } from '../../model.ts'
import { view, type Views } from '../../compiler/view.ts'
import { exchange } from '../app/exchange.ts'
import { net, type Panel, type Seg, type Send, type Tone } from '../picture.ts'
import { onWire, type Lock } from '../rules/guard.ts'
import { rounds } from '../rules/tcp.ts'
import { cycle, efficiency, run, type Setup } from '../rules/window.ts'
import { world, type Name } from '../world.ts'
import { formula, table, trip, TRIP, upTo } from './common.ts'

/* ------------------------------------------------------- 17: connection */

function connect(): Lesson {
  const n = net('Connect, ask, answer')
  // One row a trip. The picture is a sketch: one unit from line to line, two units on the way.
  const ALL = [TRIP.syn, TRIP.synAck, TRIP.open, TRIP.get, TRIP.page, TRIP.page + 1, TRIP.page + 2, TRIP.done, TRIP.fin, TRIP.finToo, TRIP.last]
  const AT = [0, 3, 6, 7, 10, 11, 12, 15, 18, 21, 24]
  const heads = ALL.map((t) => trip(t).at(-1)!.open.ip!)
  const NAME = ['SYN', 'SYN+ACK', 'ACK', 'GET /', '200 OK', 'page', 'page', 'ACK', 'FIN', 'FIN', 'ACK']
  const fromLaptop = ALL.map((t) => trip(t)[0].from === 'laptop')
  const rows = heads.map((h, i) => [NAME[i], String(h.seq), h.flags!.includes('ACK') ? String(h.ack) : '–', h.data ? `${h.data} B` : '–'])
  const show = (k: number, notes: [string, string]): Panel[] => [
    { id: 'time', kind: 'time', span: 27, lanes: [{ id: 'L', name: 'Laptop', x: 0, note: notes[0] }, { id: 'S', name: 'Server', x: 1, note: notes[1] }], sends: ALL.slice(0, k).map((_, i): Send => ({ id: `s${i}`, from: fromLaptop[i] ? 'L' : 'S', to: fromLaptop[i] ? 'S' : 'L', at: AT[i], tt: 0, tp: 2, name: NAME[i], tone: i === k - 1 ? 'now' : undefined })) },
    table('t', ['Segment', 'seq', 'ack', 'Data'], rows.slice(Math.max(0, k - 5), k).map((cells, i, all) => ({ cells, tone: i === all.length - 1 ? 'now' : undefined })), { beside: true }),
  ]
  const [x, y] = [heads[0].seq!, heads[1].seq!]
  const open: [string, string] = ['connected', 'connected']
  n.step('Two sockets', `The server program has opened a socket, bound it to port 80 and waits: listen, then accept. The browser opens its own and calls connect.`, show(0, ['closed', 'listens']))
  n.step('SYN', `“My bytes are counted from ${x}.” Each side picks its own start, so that old segments cannot be taken for new ones.`, show(1, ['SYN sent', 'listens']))
  n.step('SYN and ACK', `“Mine are counted from ${y}, and I wait for ${x + 1}.” A SYN uses up one number.`, show(2, ['SYN sent', 'SYN received']))
  n.step('Connected', `The third segment tells the server that its number arrived. Now both know both numbers.`, show(3, open))
  n.step('The question', `${heads[3].data} bytes of HTTP text travel as numbers ${heads[3].seq} to ${heads[3].seq! + heads[3].data - 1}.`, show(4, open))
  n.step('The page', `It is cut into segments of at most ${heads[4].data} bytes, the largest that fit in one frame. The ACK inside says: the question is here.`, show(7, open))
  n.step('One ACK for all', `${heads[7].ack} means: every byte before this number is here. If it did not come, the server would send again.`, show(8, open))
  n.step('The end', 'Each direction is closed on its own, with a FIN and an ACK. The server closed first, so it waits a while before it forgets.', show(11, ['closed', 'TIME-WAIT']), { result: 'every byte, once and in order' })
  return n.done()
}

/* ----------------------------------------------------------- 18: windows */

function windows(): Lesson {
  const n = net('Do not wait')
  const base = { tt: 1, tp: 2, numbers: 8 }
  const SPAN = 20
  const wait: Setup = { ...base, protocol: 'gbn', frames: 9, window: 1 }
  const four: Setup = { ...base, protocol: 'gbn', frames: 9, window: 4 }
  const lost: Setup = { ...four, loseFrames: [3] }
  const single: Setup = { ...lost, protocol: 'sr' }
  const c = cycle(base)
  const share = (w: number) => `${Math.round(100 * efficiency(w, c))} %`
  const sends = (s: Setup, again?: boolean): Send[] =>
    run(s).sendings.filter((x) => x.there <= SPAN).map((x): Send => ({
      id: `${x.kind[0]}${x.count}`, from: x.kind === 'frame' ? 'A' : 'B', to: x.kind === 'frame' ? 'B' : 'A', at: x.from, tt: x.to - x.from, tp: base.tp,
      name: x.kind === 'frame' ? String(x.number) : undefined, tone: x.lost ? 'bad' : again && x.again ? 'now' : undefined, lost: x.lost ? 0.6 : undefined,
    }))
  const show = (s: Setup, k: number, tex: string, again = false): Panel[] => [
    { id: 'time', kind: 'time', span: SPAN, lanes: [{ id: 'A', name: 'Sender', x: 0 }, { id: 'B', name: 'Receiver', x: 1 }], sends: sends(s, again) },
    table('t', ['Way', 'Line in use', 'One loss costs'], upTo([['one at a time', share(1), '1 frame'], ['Go-Back-N', share(4), `${resent(lost)} frames`], ['Selective Repeat', share(4), `${resent(single)} frame`]].map((r, i) => (i > k ? ['', '', ''] : r)).slice(0, k + 1), k), { beside: true }),
    formula(tex),
  ]
  n.step('One at a time', 'Send a frame, wait for its ACK, send the next. Safe, but the line stands empty most of the time.', show(wait, 0, String.raw`\eta = \frac{T_t}{T_t + 2\,T_p} = \frac{1}{1 + 2 \cdot 2} = \now{\tfrac{1}{5}}`))
  n.step('Four on the way', 'A window lets four frames travel before the first ACK must be back. Each ACK lets one more go.', show(four, 1, String.raw`\eta = \frac{\now{N}\,T_t}{T_t + 2\,T_p} = \now{\tfrac{4}{5}}`))
  n.step('How large should it be?', `When the first ACK comes, ${c} frames could have left. With a window of ${c} the line is never empty.`, show(four, 1, String.raw`N \ge 1 + 2a = \now{${c}}, \quad a = \tfrac{T_p}{T_t}`))
  n.step('One is lost: Go-Back-N', 'The receiver takes frames only in order. So it throws away all after the hole, and the sender goes back and sends them again.', show(lost, 1, String.raw`N \le 2^k - 1`, true))
  n.step('One is lost: Selective Repeat', 'The receiver keeps what came after the hole. Only the lost frame travels again. But it needs a buffer, and more numbers for the same window.', show(single, 2, String.raw`N \le \now{2^{k-1}}`, true))
  n.step('And TCP?', 'It counts bytes, not frames. Its ACK names the next byte wanted, as in Go-Back-N, but most receivers keep what comes after the hole. In every ACK the receiver writes how much room it still has.', show(single, 2, String.raw`\text{sent, not acknowledged} \le \now{rwnd}`, true), { result: 'the window protects the receiver' })
  return n.done()
}
const resent = (s: Setup) => run(s).sendings.filter((x) => x.kind === 'frame' && x.again).length

/* -------------------------------------------------------- 19: congestion */

function full(): Lesson {
  const n = net('The road is full')
  const LAST = 17
  const all = rounds(LAST, { threshold: 8, events: { 8: 'dup3', 12: 'timeout' } })
  const only: Name[] = ['home', 'r1', 'r2']
  const show = (to: number, tex: string, note: string, tone: Tone = 'now', marks: { at: number; label: string }[] = []): Panel[] => [
    world({ only, notes: { r1: note }, tones: { r1: tone }, links: { 'home>r1': { label: '10 Mbps' }, 'r1>r2': { label: '2 Mbps' } } }),
    { id: 'p', kind: 'plot', x: { label: 'Round trip', min: 1, max: LAST, ticks: [1, 4, 8, 12, 17] }, y: { label: 'cwnd (segments)', min: 0, max: 14, ticks: [0, 4, 8, 12] }, lines: [{ id: 'c', tone: 'now', points: all.slice(0, to).map((r) => [r.round, r.window]) }], points: [{ id: 'x', x: to, y: all[to - 1].window, label: String(all[to - 1].window), tone }], marks: marks.map((m) => ({ id: 'half', axis: 'y' as const, at: m.at, label: m.label })) },
    formula(tex),
  ]
  const after = (r: number) => all[r].window
  n.step('Fast in, slow out', 'Many computers send through R1. More comes in than can go out, the queue grows, and then it overflows. Who slows down? Routers do not say it, so each sender must feel its way.', show(1, String.raw`\text{on the way} \le \min(\now{cwnd}, rwnd)`, 'queue: short'))
  n.step('Slow start', 'Begin with one segment. Each ACK allows one more, so the window doubles every round trip, up to a threshold.', show(4, String.raw`1, 2, 4, \now{8}: \quad \times 2`, 'queue: short', 'now', [{ at: 8, label: 'ssthresh 8' }]))
  n.step('Then carefully', 'From the threshold on, one more segment each round trip. This feels for the limit.', show(8, String.raw`9, 10, 11, \now{12}: \quad + 1`, 'queue: full', 'now', [{ at: 8, label: 'ssthresh 8' }]))
  n.step('A segment is lost', `R1 had no room. Later segments still arrive and bring three equal ACKs. So the road is not closed, only too full: cut the window in half.`, show(9, String.raw`\tfrac{${all[7].window}}{2} = \now{${after(8)}}`, 'queue: full', 'bad', [{ at: after(8), label: `ssthresh ${after(8)}` }]))
  n.step('Silence', 'Now no ACK comes at all, and the timer runs out. That is worse. Begin with one segment again, and use half of the old window as the threshold.', show(13, String.raw`cwnd = \now{1}, \quad ssthresh = \lfloor \tfrac{${all[11].window}}{2} \rfloor = ${all[12].threshold}`, 'queue: full', 'bad', [{ at: all[12].threshold, label: `ssthresh ${all[12].threshold}` }]))
  n.step('The saw', 'Up in small steps, down by half, again and again. When two senders share R1 and both do this, their shares move towards each other.', show(LAST, String.raw`\text{add } 1, \; \text{halve on loss}`, 'queue: half', 'now', [{ at: all[12].threshold, label: `ssthresh ${all[12].threshold}` }]), { result: 'cwnd protects the network' })
  return n.done()
}

/* ------------------------------------------------------------- 20: HTTPS */

function locked(): Lesson {
  const n = net('Lock the letter')
  const only: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'server']
  const unit = (lock: Lock | 'hello'): Seg[] => (lock === 'hello' ? onWire('tls').slice(0, 3) : onWire(lock)).map((h) => ({ id: h.name, name: h.name, layer: h.layer, note: h.locked ? 'locked' : 'open', tone: h.locked ? 'done' : undefined }))
  const READS = [['HTTP', 'the page, all of it'], ['Keys', 'public ones only'], ['HTTPS', 'addresses, ports, sizes']]
  const show = (lock: Lock | 'hello', k: number, name: string, way: Name[], tone: Tone = 'now', at: Name = 'r1'): Panel[] => [
    world({ only, packets: [{ id: name, at: way.at(-1)!, via: way.slice(0, -1), name, tone }], tones: { [at]: tone } }),
    { id: 'u', kind: 'unit', rows: [{ id: 'u', name: '', segs: unit(lock) }] },
    table('t', ['On the wire', 'What R1 can read'], upTo(READS, k)),
  ]
  n.step('An open letter', 'Whoever sits at R1 can read our request and the page. They can even change it.', show('none', 0, 'GET /', ['laptop', 'switch', 'home', 'r1'], 'bad'))
  n.step('Who are you?', 'The server shows a certificate: its public key, signed by somebody the browser already trusts. Nobody else has the private key to it.', show('hello', 1, 'certificate', ['server', 'r2', 'r1', 'home', 'switch', 'laptop'], 'now', 'laptop'))
  n.step('One secret key', 'With the help of public keys both sides agree on a secret that never crosses the wire. Then they use it, because one shared key is far quicker.', show('hello', 1, 'keys', ['laptop', 'switch', 'home', 'r1', 'r2', 'server'], 'now', 'server'))
  n.step('Now it is locked', 'TLS sits between HTTP and TCP. R1 still reads the IP header, or it could not forward. The NAT router still reads the ports.', show('tls', 2, 'sealed', ['laptop', 'switch', 'home', 'r1']))
  n.step('And if one bit is changed?', 'Every piece carries a check made with the secret key. A changed one does not fit, and the browser ends the connection.', show('tls', 2, 'changed', ['r1', 'r2', 'server'], 'bad', 'server'))
  n.step('A guard at the door', 'The home router can also be a firewall: a list of rules says which packets may pass, by address, port and direction. It does not read sealed text either.', show('tls', 2, 'sealed', ['laptop', 'switch', 'home'], 'now', 'home'), { result: 'secret, unchanged, from the right one' })
  return n.done()
}

/* ------------------------------------------------------ 21: mail and files */

function others(): Lesson {
  return exchange({
    title: 'Mail and files',
    nodes: [
      { id: 'l', part: 'laptop', name: 'Laptop', at: [0, 0] },
      { id: 'a', part: 'server', name: 'Mail A', at: [1, 0] },
      { id: 'b', part: 'server', name: 'Mail B', at: [2, 0] },
      { id: 'p', part: 'phone', name: 'Friend', at: [2, 1] },
      { id: 'f', part: 'server', name: 'File server', at: [0, 1] },
    ],
    links: [{ a: 'l', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'p' }, { a: 'l', b: 'f' }],
    cols: ['Protocol', 'Server port', 'Does'],
    begin: ['The same network, other programs', 'Everything below stays as it was: TCP, IP, Ethernet. Only the language at the top changes.'],
    messages: [
      { from: 'l', to: 'a', text: 'mail', row: ['SMTP', '25', 'pushes mail'], title: 'Send a mail', why: 'The laptop hands the mail to its own mail server. SMTP pushes: the side that has the mail opens the connection.' },
      { from: 'a', to: 'b', text: 'mail', title: 'From server to server', why: 'Server A asks DNS for the mail server of the friend, an MX record. Then it pushes the mail there, with SMTP again. If B is off, A keeps it and tries later.' },
      { from: 'b', to: 'p', text: 'mail', row: ['IMAP', '143', 'fetches, keeps'], title: 'The friend reads it', why: 'A phone is not always on, so nobody can push to it. It fetches. IMAP leaves the mail on the server.' },
      { from: 'b', to: 'p', text: 'mail', row: ['POP3', '110', 'fetches, deletes'], title: 'The older way', why: 'POP3 usually takes the mail off the server. Then a second device does not find it.' },
      { from: 'l', to: 'f', text: 'RETR', row: ['FTP control', '21', 'commands'], title: 'Fetch a file', why: 'FTP keeps one connection open for commands: user, password, “give me this file”.' },
      { from: 'f', to: 'l', text: 'file', row: ['FTP data', '20', 'one file each'], title: 'A second connection', why: 'Each file has a connection of its own. In active mode the server opens it, from port 20. NAT and firewalls stop that, so in passive mode the client opens both.' },
    ],
    end: ['Who opens, who waits?', 'For HTTP, the browser. For SMTP, whoever has the mail. For FTP, there are two connections. All of them run on TCP. DNS mostly runs on UDP.', 'new language on top, same network below'],
  })
}

export const views: Views = { connect: view({ make: connect }), windows: view({ make: windows }), full: view({ make: full }), locked: view({ make: locked }), others: view({ make: others }) }
