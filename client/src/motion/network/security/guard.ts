/*
  The pictures of digests, signatures, firewalls, TLS and tunnels. Every value comes from rules/guard.ts and rules/keys.ts.
*/
import type { Lesson } from '../../model.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { exchange, type Message } from '../app/exchange.ts'
import { net, type FormulaPanel, type MapNode, type MapPacket, type Panel, type Tone } from '../picture.ts'
import { ASHA, check, clash, digest, DIGESTS, EVE, first, fits, guard, half, httpsTrips, inner, nearly, onWire, sign, total, type Lock, type Packet, type Rule, type Segment } from '../rules/guard.ts'
import { three } from './keys.ts'

type Lines = FormulaPanel['lines']
const formula = (lines: Lines, beside = false): Panel => ({ id: 'f', kind: 'formula', beside, lines })
const table = (cols: string[], rows: { cells: string[]; tone?: Tone }[], beside = false): Panel => ({ id: 't', kind: 'table', beside, cols, rows: rows.map((r, i) => ({ id: `r${i}`, ...r })) })
const pick = (key: string, label: string, options: [string, string][]): Control => ({ kind: 'choice', key, label, options })
const num = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })
const whole = (i: Input, key: string, or: number, min: number, max: number) => {
  const n = Number(i[key] ?? or)
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`Choose ${min} to ${max}.`)
  return n
}
const round = (x: number, d = 2) => String(Number(x.toFixed(d)))

/* -------------------------------------------------------------- digests */

function digestSteps(texts: string[], values: number): Lesson {
  const n = net('Long messages, few values')
  const boxes: number[] = Array(values).fill(0)
  const rows: { cells: string[]; tone?: Tone }[] = []
  const show = (now = -1, bad = false): Panel[] => [
    { id: 'b', kind: 'bits', heads: boxes.map((_, i) => String(i)), rows: [{ id: 'c', cells: boxes.map((c, i) => ({ v: c ? String(c) : '·', tone: i === now ? (bad ? ('bad' as const) : ('now' as const)) : c ? ('done' as const) : undefined })) }] },
    table(['Message', 'Length', 'Digest'], rows.map((r, i) => ({ ...r, tone: i === rows.length - 1 && now >= 0 ? (bad ? 'bad' : 'now') : undefined }))),
  ]
  n.step(`A digest of ${Math.log2(values)} bits`, `There are ${values} values, 0 to ${values - 1}. This toy hash adds the codes of all characters and takes the rest by ${values}.`, show())
  const at = new Map<number, string>()
  for (const t of texts) {
    const d = digest(t, values)
    boxes[d]++
    rows.push({ cells: [t, String(t.length), String(d)] })
    const other = at.get(d)
    at.set(d, other ?? t)
    n.step(`“${t}” gives ${d}`, other ? `The sum of the codes is ${total(t)}. But “${other}” is there already: a collision.` : `The sum of the codes is ${total(t)}, and ${total(t)} mod ${values} = ${d}. The digest has the same size whatever the length.`, show(d, !!other))
    if (other) {
      n.step('It had to happen', `Message ${values + 1} at the latest finds no free value. So no hash function is one-to-one. A good one only makes it hopeless to find two such messages.`, show(), { result: `“${other}” and “${t}” share ${d}` })
      break
    }
  }
  return n.done()
}

function birthdaySteps(N: number): Lesson {
  const n = net('When do two messages clash?')
  const h = half(N)
  const top = Math.ceil((3 * Math.sqrt(N)) / 10) * 10
  const line = (f: (k: number) => number): [number, number][] => Array.from({ length: 41 }, (_, i) => [Math.round((top * i) / 40), 0] as [number, number]).map(([k]) => [k, f(k)])
  const show = (k: number, lines: Lines): Panel[] => [
    { id: 'p', kind: 'plot', x: { label: 'Messages k', min: 0, max: top }, y: { label: 'Chance of a clash', min: 0, max: 1 },
      lines: [{ id: 'real', points: line((x) => clash(x, N)), tone: k === 0 ? 'now' : 'seen' }, ...(k > 1 ? [{ id: 'near', points: line((x) => nearly(x, N)), dash: true, tone: 'done' as const }] : [])],
      points: k > 2 ? [{ id: 'h', x: h, y: clash(h, N), label: `k = ${h}`, tone: 'now' }] : [] },
    formula(lines, true),
  ]
  const b = { id: 'b', tex: String.raw`P_0 \approx e^{-k^2/2N}` }
  n.step('No clash so far', `The second message must miss 1 of N = ${N} values, the third must miss 2, and so on. The curve shows the chance of the opposite: a clash.`, show(0, [{ id: 'a', tex: String.raw`P_0 = \left(1 - \tfrac{\now{1}}{N}\right)\left(1 - \tfrac{\now{2}}{N}\right) \cdots` }]))
  n.step('Add up the small parts', 'For small x, 1 − x is close to e to the −x. A product of powers adds the exponents: 1 + 2 + … + (k − 1), about k²/2.', show(1, [{ id: 'a', tex: String.raw`P_0 \approx e^{-\frac{1 + 2 + \cdots + (k-1)}{N}}` }, { id: 'b', tex: String.raw`P_0 \approx \now{e^{-k^2/2N}}` }]))
  n.step('How good is it?', 'The dashed line is this short formula. It lies almost on the exact curve.', show(2, [b]))
  n.step('One half', `Set P₀ = ½ and solve for k. For N = ${N} this is ${round(Math.sqrt(2 * Math.LN2 * N), 1)}; counted exactly, ${h} messages are needed.`, show(3, [b, { id: 'c', tex: String.raw`k = \sqrt{2 \ln 2 \cdot N} \approx \now{1.18\sqrt{N}}` }]))
  n.step('Half of the bits', 'A digest of n bits has N = 2ⁿ values. The root halves the exponent. So 128 bits give only the strength of 64 against someone who may choose both messages.', show(3, [{ id: 'c', tex: String.raw`k \approx 1.18\sqrt{2^n} = 1.18 \cdot \now{2^{n/2}}` }]), { result: `${h} messages for ${N} values` })
  return n.done()
}

/* ----------------------------------------------------------- signatures */

type Trick = 'none' | 'change' | 'clash' | 'own'
const TRICKS: [Trick, string][] = [['none', 'Nobody interferes'], ['change', 'Eve changes it'], ['clash', 'Eve finds a clash'], ['own', 'Eve signs herself']]
function signSteps(trick: Trick): Lesson {
  const n = net('Sign and check')
  const text = 'Pay 100'
  const other = trick === 'clash' ? 'Pay 010' : trick === 'none' ? text : 'Pay 900'
  const s = sign(text, ASHA)
  const sent = trick === 'own' ? sign(other, EVE) : s
  const c = check(other, sent, ASHA)
  const rows: { cells: string[]; tone?: Tone }[] = []
  const show = (o: Parameters<typeof three>[0], lines: Lines): Panel[] => [three(o), table(['Who', 'What', 'Value'], rows.map((r, i) => ({ ...r, tone: r.tone ?? (i === rows.length - 1 ? ('now' as const) : undefined) })), true), formula(lines)]
  rows.push({ cells: ['Asha', 'digest', String(digest(text, DIGESTS))] })
  n.step('Asha makes the digest', `“${text}” has the sum ${total(text)}, which leaves ${digest(text, DIGESTS)} by ${DIGESTS}. She will sign this short number, not the whole message.`, show({ tones: { Asha: 'now' } }, [{ id: 'a', tex: String.raw`h = H(m) = \now{${digest(text, DIGESTS)}}` }]))
  rows.push({ cells: ['Asha', 'signature', String(s)] })
  n.step('She locks it', 'With her own private key, 7. Only she can do this.', show({ tones: { Asha: 'now' } }, [{ id: 'a', tex: String.raw`s = h^{d} \bmod n = ${digest(text, DIGESTS)}^{7} \bmod 33 = \now{${s}}` }]))
  if (trick === 'none') n.step('Message and signature travel', 'The message itself is open here. A signature hides nothing.', show({ packet: { id: 'm', at: 'Eve', name: `${text} | ${s}`, tone: 'now' } }, [{ id: 'a', tex: String.raw`\{\, m,\; s \,\}` }]))
  else {
    rows.push({ cells: ['Eve', 'signature', String(sent)], tone: 'bad' })
    n.step(trick === 'own' ? 'Eve writes and signs anew' : 'Eve writes another amount', trick === 'own' ? `She has only her own private key. With it “${other}” gets the signature ${sent}.` : trick === 'clash' ? `She found that “${other}” has the same digest. The old signature still fits.` : `She changes the message to “${other}”, but she cannot make a new signature for it. So she leaves the old one.`, show({ packet: { id: 'm', at: 'Eve', name: `${other} | ${sent}`, tone: 'bad' } }, [{ id: 'a', tex: String.raw`\{\, m',\; s \,\}` }]))
  }
  const at: MapPacket = { id: 'm', at: 'Ben', name: `${other} | ${sent}`, tone: 'now' }
  rows.push({ cells: ['Ben', 'digest', String(c.mine)] })
  n.step('Ben makes the digest himself', `From what he got: “${other}”.`, show({ packet: at }, [{ id: 'a', tex: String.raw`H(m) = \now{${c.mine}}` }]))
  rows.push({ cells: ['Ben', 'opened', String(c.opened)], tone: c.good ? 'done' : 'bad' })
  n.step("He opens the signature", "With Asha's public key, 3. Everybody has it.", show({ packet: at }, [{ id: 'a', tex: String.raw`H(m) = ${c.mine}` }, { id: 'b', tex: String.raw`s^{e} \bmod n = ${sent}^{3} \bmod 33 = \now{${c.opened}}` }]))
  n.step(c.good ? 'Both are equal' : 'They differ', c.good ? (trick === 'clash' ? 'Ben is deceived. The keys were fine, the hash was weak. That is why MD5 and SHA-1 are no longer used for signatures.' : 'So the message is the one that was signed, and only the owner of the private key can have signed it. Asha cannot deny it later.') : 'Ben refuses the message. He knows that something is wrong, but not what.', show({ packet: { ...at, tone: c.good && trick === 'none' ? 'done' : 'bad' } }, [{ id: 'a', tex: String.raw`${c.mine} ${c.good ? '=' : String.raw`\ne`} ${c.opened}` }]), { result: c.good ? 'accepted' : 'refused' })
  return n.done()
}

/** Signed inside, locked outside. */
function sealSteps(): Lesson {
  const n = net('Signed and secret')
  const rows: { cells: string[] }[] = []
  const show = (packet: MapPacket | undefined, tones: Record<string, Tone>, lines: Lines): Panel[] => [three({ packet, tones }), table(['Step', "Whose key", 'Kind'], rows.map((r, i) => ({ ...r, tone: i === rows.length - 1 ? 'now' : undefined })), true), formula(lines)]
  rows.push({ cells: ['sign', 'Asha', 'private'] })
  n.step('Sign first', 'Only Asha can do this: her private key.', show({ id: 'm', at: 'Asha', name: 'm, s' }, { Asha: 'now' }, [{ id: 'a', tex: String.raw`s = \now{K_A^-}(H(m))` }]))
  rows.push({ cells: ['lock', 'Ben', 'public'] })
  n.step('Then lock both', "Only Ben may open it. So the lock is his public key.", show({ id: 'm', at: 'Asha', name: 'locked' }, { Asha: 'now' }, [{ id: 'a', tex: String.raw`c = \now{K_B^+}(m, s)` }]))
  n.step('Eve sees noise', "She has both public keys, but Ben's private key is needed.", show({ id: 'm', at: 'Eve', name: 'locked' }, { Eve: 'now' }, [{ id: 'a', tex: String.raw`c = K_B^+(m, s)` }]))
  rows.push({ cells: ['open', 'Ben', 'private'] })
  n.step('The outer layer comes off first', 'Last on, first off. Ben opens the lock with his private key.', show({ id: 'm', at: 'Ben', name: 'm, s' }, { Ben: 'now' }, [{ id: 'a', tex: String.raw`(m, s) = \now{K_B^-}(c)` }]))
  rows.push({ cells: ['check', 'Asha', 'public'] })
  n.step('Then he checks', "With Asha's public key.", show({ id: 'm', at: 'Ben', name: 'm', tone: 'done' }, { Ben: 'now' }, [{ id: 'a', tex: String.raw`\now{K_A^+}(s) = H(m)\ ?` }]), { result: 'A private, B public, B private, A public' })
  return n.done()
}

/* ------------------------------------------------- the box in the middle */

const DEVICES: [name: string, depth: number, decides: string][] = [['Switch', 1, 'MAC addresses'], ['Router', 2, 'IP addresses'], ['Layer-4 firewall', 3, 'ports, SYN, ACK'], ['Proxy', 4, 'URL, content']]
function lookSteps(secure: boolean): Lesson {
  const n = net('How deep does it look?')
  const segs = [['Ethernet', 'link'], ['IP', 'network'], ['TCP', 'transport'], [secure ? 'TLS' : 'HTTP', 'app']] as const
  const show = (k: number): Panel[] => [
    { id: 'u', kind: 'unit', rows: [{ id: 'u', name: '', segs: segs.map(([name, layer], i) => ({ id: name, name, layer, tone: k < 0 ? undefined : i === DEVICES[k][1] - 1 ? (secure && i === 3 ? ('bad' as const) : ('now' as const)) : i < DEVICES[k][1] ? ('seen' as const) : ('gone' as const) })) }] },
    table(['Device', 'Decides by'], DEVICES.slice(0, k + 1).map(([name, , by], i) => ({ cells: [name, secure && i === 3 ? 'site name only' : by], tone: i === k ? 'now' : undefined }))),
  ]
  n.step('One frame, four devices', 'Every header is for one layer. A device opens the frame up to its own layer; the rest is only data for it.', show(-1))
  n.step('A switch', 'It reads the Ethernet header and nothing else.', show(0))
  n.step('A router', 'It takes the Ethernet header off and reads the IP header: address, TTL, protocol.', show(1))
  n.step('A layer-4 firewall', 'It also reads the ports and the flags. It can block port 80, ICMP or an address, at certain hours. A user name stands in no header up to here.', show(2))
  n.step('A proxy', secure ? 'It would read the request, but TLS has locked it. It sees which site is called, not which page.' : 'It is an application itself. It reads the URL, the header lines and the page.', show(3), { result: secure ? 'the lock ends its view' : 'deeper look, finer rules' })
  return n.done()
}

const PEER = 'server'
const TALK: Segment[] = [{ from: 'in', peer: PEER, flag: 'SYN' }, { from: 'out', peer: PEER, flag: 'SYN, ACK' }, { from: 'in', peer: PEER, flag: 'ACK' }, { from: 'out', peer: PEER, flag: 'ACK' }, { from: 'out', peer: 'Eve', flag: 'SYN' }, { from: 'out', peer: 'Eve', flag: 'ACK' }]
const TITLES = ['Asha opens a connection', 'The answer comes in', 'The handshake ends', 'Data come in', 'Eve wants to open one', 'Eve pretends it is open']
function firewallSteps(remembers: boolean): Lesson {
  const n = net('Out is free, in is not')
  const nodes: MapNode[] = [{ id: 'asha', part: 'laptop', name: 'Asha', at: [0, 0.5] }, { id: 'fw', part: 'router', name: 'Firewall', at: [1, 0.5] }, { id: PEER, part: 'server', name: 'Server', at: [2, 0] }, { id: 'Eve', part: 'host', name: 'Eve', at: [2, 1] }]
  const links = [{ a: 'asha', b: 'fw' }, { a: 'fw', b: PEER }, { a: 'fw', b: 'Eve' }]
  const rows: { cells: string[]; tone?: Tone }[] = []
  const show = (packets: MapPacket[] = [], bad = false): Panel[] => [
    { id: 'map', kind: 'map', turn: false, nodes: nodes.map((x) => (bad && x.id === 'fw' ? { ...x, tone: 'bad' as const } : x)), links, packets },
    table(['From', 'Flags', 'Passes?'], rows.map((r, i) => ({ ...r, tone: r.tone ?? (i === rows.length - 1 ? ('now' as const) : undefined) })), true),
  ]
  n.step('The wish', remembers ? 'Hosts inside may open TCP connections, hosts outside may not. This firewall keeps a list of the open connections.' : 'Hosts inside may open TCP connections, hosts outside may not. This firewall keeps no list. Its rule for packets from outside: the ACK bit must be 1.', show())
  guard(TALK, remembers).forEach((g, i) => {
    const wrong = i === 5 && g.pass
    rows.push({ cells: [g.from === 'in' ? 'inside' : g.peer, g.flag, g.pass ? 'yes' : 'no'], ...(g.pass && !wrong ? {} : { tone: 'bad' as const }) })
    const start = g.from === 'in' ? 'asha' : g.peer
    const end = g.pass ? (g.from === 'in' ? g.peer : 'asha') : 'fw'
    const why = g.from === 'in' ? (g.flag === 'SYN' && remembers ? 'It passes, and the firewall notes the connection: state “opening”.' : 'From inside everything passes.')
      : g.flag === 'SYN' ? 'A SYN without ACK from outside means: a new connection. It is thrown away.'
        : remembers ? (g.pass ? 'It belongs to a connection on the list.' : 'No connection with Eve is on the list. It is thrown away.')
          : g.pass && i === 5 ? 'The ACK bit is 1, so it passes, though there never was a connection. No connection can be opened like this, but Eve can probe which hosts answer.' : 'Every packet of an open connection has ACK = 1.'
    n.step(TITLES[i], why, show([{ id: `p${i}`, at: end, via: end === 'fw' ? [start] : [start, 'fw'], name: g.flag, tone: g.pass && !wrong ? 'now' : 'bad' }], !g.pass))
  })
  n.step('How much memory?', remembers ? 'A few states for each connection, and a table of fixed size: a finite automaton. It never has to count without limit, so no stack is needed.' : 'None. Each packet is judged alone. That is fast, but it cannot tell a real answer from a false one.', show(), { result: remembers ? 'finite states are enough' : 'one packet slipped through' })
  return n.done()
}

export interface RulesData { rules: Rule[]; packets: Packet[] }
function rulesSteps(rules: Rule[], p: Packet): Lesson {
  const n = net('The first rule that fits')
  const at = first(rules, p)
  const show = (k: number): Panel[] => [table(['', 'Way', 'Kind', 'From', 'Port', 'Do'], rules.map((r, i) => ({ cells: [String(i + 1), r.way ?? 'any', r.proto ?? 'any', r.src ?? 'any', r.port ? String(r.port) : 'any', r.act], tone: i === k ? (i === at ? (r.act === 'deny' ? 'bad' : 'done') : 'now') : i < k ? 'gone' : undefined })))]
  n.step('A packet arrives', `${p.name}: ${p.way === 'in' ? 'from outside' : 'from inside'}, ${p.proto}, from ${p.src}${p.port ? `, to port ${p.port}` : ''}.`, show(-1))
  rules.slice(0, at + 1).forEach((r, i) => {
    const miss = r.way && r.way !== p.way ? 'the way' : r.proto && r.proto !== p.proto ? 'the kind' : r.src && r.src !== p.src ? 'the sender' : 'the port'
    n.step(`Rule ${i + 1} ${i === at ? 'fits' : 'does not fit'}`, i === at ? `${r.act === 'allow' ? 'The packet passes.' : 'The packet is thrown away.'} The rules below are not read any more.` : `It differs in ${miss}. Go on to the next.`, show(i), i === at ? { result: r.act === 'allow' ? 'allowed' : 'denied' } : {})
  })
  const later = rules.findIndex((r, i) => i > at && r.act !== rules[at].act && r.src === p.src && fits(r, p))
  if (later > 0) n.step(`Rule ${later + 1} came too late`, `It was written for exactly this sender. Because rule ${at + 1} stands above it, it never gets its turn. Put the special rules first.`, show(at), { result: `move rule ${later + 1} up` })
  return n.done()
}

const PATH = ['Q', 'R1', 'R2', 'R3', 'H']
function sniffSteps(at: string): Lesson {
  const n = net('What does one router see?')
  const map = (k: number): Panel => ({ id: 'map', kind: 'map', nodes: PATH.map((id, i) => ({ id, name: id, part: i === 0 ? 'laptop' : i === 4 ? 'server' : 'router', at: [i, 0], tone: id === at ? 'now' : undefined })), links: PATH.slice(1).map((b, i) => ({ a: PATH[i], b })), packets: k >= 0 ? [{ id: 'p', at: PATH[k + 1], via: [PATH[k]], name: 'frame', tone: 'now' }] : [] })
  const hop = PATH.slice(1).map((b, i) => [`${PATH[i]}–${b}`, `${PATH[i]} → ${b}`, 'Q → H'])
  const seen = (i: number) => PATH[i] === at || PATH[i + 1] === at
  const show = (k: number, end = false): Panel[] => [map(end ? -1 : k), table(['Link', 'MAC', 'IP'], hop.slice(0, k + 1).map((cells, i) => ({ cells, tone: end ? (seen(i) ? 'now' : 'gone') : i === k ? 'now' : undefined })), true)]
  n.step('An encrypted page passes', `Q loads a page from H. The session is encrypted above TCP. Somebody listens at ${at}.`, show(-1))
  PATH.slice(1).forEach((b, i) => n.step(`From ${PATH[i]} to ${b}`, i ? `${PATH[i]} took the old frame off and made a new one. New MAC addresses, the same IP addresses.` : 'The frame is addressed to the next router, the packet in it to H.', show(i)))
  const mac = at === 'R1' ? 'only that of Q' : at === 'R3' ? 'only that of H' : 'neither that of Q nor that of H'
  n.step(`What ${at} knows`, `The two frames at ${at}: IP addresses Q and H, and the ports, since TCP is not encrypted. Of the link addresses of Q and H ${mac}. The URL stands in the encrypted part.`, show(3, true), { result: 'IP addresses and ports' })
  return n.done()
}

/* ------------------------------------------------------- TLS and tunnels */

const T = (parts: string[], sum?: number) => String.raw`T = ${parts.map((p, i) => (i === parts.length - 1 ? String.raw`\now{${p}}` : p)).join(' + ')}${sum ? String.raw` = ${sum}\ \text{RTT}` : ''}`
function tlsSteps(version: '1.2' | '1.3'): Lesson {
  const c = 'laptop'
  const s = 'server'
  const up = (text: string, what: string, wire: string, title: string, why: string): Message => ({ from: c, to: s, text, row: ['browser', what, wire], title, why })
  const down = (text: string, what: string, wire: string, title: string, why: string, tex?: string): Message => ({ from: s, to: c, text, row: ['server', what, wire], title, why, tex })
  const open = [up('SYN', 'SYN', 'open', 'TCP first', 'TLS needs an ordered stream of bytes. TCP gives it.'), down('SYN, ACK', 'SYN, ACK', 'open', 'One round trip', 'The connection stands.', T(['1_{TCP}']))]
  const page = [up('GET /', 'GET /', 'locked', 'Ask for the page', 'From here on a secret key locks everything. Public keys would be too slow for it.'), down('200 OK', 'page', 'locked', 'The page', `First the connection, then the keys, then the page.`, T(['1_{TCP}', `${version === '1.3' ? 1 : 2}_{TLS}`, '1_{page}'], httpsTrips(version)))]
  const hello13 = [
    up('hello, gᵃ', 'hello, gᵃ', 'open', 'Hello, and half a key', 'The browser guesses the method and sends its Diffie-Hellman number at once. The name of the site is in here too.'),
    down('hello, gᵇ', 'hello, gᵇ', 'open', 'The other half', 'Now both can work out gᵃᵇ, the shared key. Nobody on the way can.'),
    down('certificate', 'certificate, signature', 'locked', 'Who is this?', "The certificate holds the server's public key, signed by an authority the browser trusts. With the private key the server signs the talk so far. This stops a stranger in the middle.", T(['1_{TCP}', '1_{TLS}'])),
  ]
  const hello12 = [
    up('hello', 'hello', 'open', 'Hello', 'The browser lists the methods it knows.'),
    down('gᵇ, signed', 'certificate, gᵇ signed', 'open', 'Certificate and half a key', 'The signature proves that gᵇ comes from the owner of the certificate.', T(['1_{TCP}', '1_{TLS}'])),
    up('gᵃ', 'gᵃ, finished', 'open', 'The other half', 'Only now does the server get the number of the browser.'),
    down('finished', 'finished', 'locked', 'A second round trip', 'The browser waits for this before it asks for the page. TLS 1.3 saves this one.', T(['1_{TCP}', '2_{TLS}'])),
  ]
  return exchange({
    title: 'The handshake of HTTPS', turn: false,
    nodes: [{ id: c, part: 'laptop', name: 'Browser', at: [0, 0] }, { id: s, part: 'server', name: 'Server', at: [1, 0] }], links: [{ a: c, b: s }],
    cols: ['From', 'What', 'On the wire'], begin: ['Everything of this chapter', 'Diffie-Hellman gives the key, a signature proves the server, a hash guards every piece, and a secret key does the long work.'],
    messages: [...open, ...(version === '1.3' ? hello13 : hello12), ...page.slice(0, 1), { ...page[1], result: `${httpsTrips(version)} RTT to the first byte` }],
  })
}

const LOCKS: [Lock, string, string, string][] = [
  ['none', 'No lock', 'Everybody on the way reads every header and the page.', 'all of it'],
  ['tls', 'TLS', 'The lock sits above TCP. Only the application is hidden; ports and flags stay open, so firewalls and NAT still work.', 'addresses, ports'],
  ['transport', 'IPsec, host to host', 'The lock sits above IP. TCP is hidden as well. Every program is protected, without knowing it.', 'both addresses'],
  ['tunnel', 'IPsec tunnel: a VPN', 'The whole packet is locked and put into a new one, from gateway to gateway. Eve does not even learn which hosts talk.', 'the gateways'],
]
function whereSteps(): Lesson {
  const n = net('Where does the lock sit?')
  const show = (k: number, all = false): Panel[] => [
    { id: 'u', kind: 'unit', rows: LOCKS.slice(0, k + 1).map(([lock, name]) => ({ id: lock, name: name.split(',')[0].split(':')[0], segs: onWire(lock).map((h) => ({ id: h.name, name: h.name, layer: h.layer, tone: h.locked ? ('gone' as const) : undefined })) })) },
    table(['Lock', 'Eve still reads'], LOCKS.slice(0, k + 1).map(([, name, , reads], i) => ({ cells: [name, reads], tone: i === k && !all ? 'now' : undefined }))),
  ]
  LOCKS.forEach(([, name, why], k) => n.step(name, why, show(k)))
  n.step('The lower, the more is hidden', 'A lock hides everything to its right. What the routers need must stay readable: always one IP header.', show(3, true), { result: 'one open IP header in every row' })
  return n.done()
}

function tunnelSteps(mtu: number, esp: number): Lesson {
  const n = net('Room for a tunnel')
  const x = inner(mtu, esp)
  const unit = (k: number): Panel => ({ id: 'u', kind: 'unit', rows: [{ id: 'p', name: '', segs: [
    ...(k > 1 ? [{ id: 'ip', layer: 'network' as const, name: 'new IP', note: '20 B', size: 2, tone: k === 2 ? ('now' as const) : undefined }] : []),
    ...(k > 0 ? [{ id: 'esp', layer: 'network' as const, name: 'ESP', note: `${esp} B`, size: 2, tone: k === 1 ? ('now' as const) : undefined }] : []),
    { id: 'in', layer: 'app' as const, name: 'packet', note: k > 2 ? `${x} B` : 'x', size: 5, tone: k > 0 ? ('done' as const) : ('now' as const) }] }] })
  const f = (tex: string) => formula([{ id: 'a', tex }])
  n.step('A packet of x bytes', 'It comes from a host that knows nothing of the tunnel.', [unit(0), f(String.raw`\now{x}`)])
  n.step('Lock it', `The IPsec header and trailer add ${esp} bytes here. The exact number depends on the method.`, [unit(1), f(String.raw`x + \now{${esp}}`)])
  n.step('Give it a new address', 'A new IP header leads from gateway to gateway: 20 bytes.', [unit(2), f(String.raw`x + ${esp} + \now{20} \le ${mtu}`)])
  n.step('What is left for x', `The link takes ${mtu} bytes. A host that sends full packets of ${mtu} would have them cut.`, [unit(3), f(String.raw`x \le ${mtu} - 20 - ${esp} = \now{${x}}`)], { result: `at most ${x} bytes` })
  return n.done()
}

function chainSteps(forged: boolean): Lesson {
  const n = net('Whom does the browser believe?')
  const top = forged ? "Eve's CA" : 'Root CA'
  const rows = [['www.example.com', 'Middle CA'], ['Middle CA', top], [top, 'itself']]
  const show = (k: number, end?: Tone): Panel[] => [
    { id: 'map', kind: 'map', turn: false, nodes: [{ id: 'b', part: 'laptop', name: 'Browser', at: [0, 0] }, { id: 's', part: 'server', name: 'Server', at: [1, 0] }], links: [{ a: 'b', b: 's' }], packets: [{ id: 'c', at: 'b', via: ['s'], name: 'certificates', tone: end ?? 'now' }] },
    table(['Certificate of', 'Signed by', 'Check'], rows.slice(0, Math.min(3, k + 1)).map((r, i) => ({ cells: [...r, i < 2 ? (i < k ? 'fits' : '?') : k > 2 ? (forged ? 'not known' : 'known') : '?'], tone: i === k ? 'now' : i === 2 && k > 2 ? end : undefined }))),
  ]
  n.step('The server shows its certificate', 'It says: this public key belongs to www.example.com. Eve could write such a line too. So look who signed it.', show(0))
  n.step('Who signed?', "The Middle CA. Its public key opens the signature, and the digest fits. But who vouches for the Middle CA?", show(1))
  n.step('One step up', `The next certificate answers: ${top}. Its key opens this signature.`, show(2))
  n.step(forged ? 'Nobody knows this one' : 'The end of the chain', forged ? 'It is not in the list that came with the browser. Signing itself proves nothing. The browser warns.' : 'It signed itself, and that proves nothing. But it is in the list that came with the browser. Trust starts there.', show(3, forged ? 'bad' : 'done'), { result: forged ? 'warning' : 'trusted' })
  return n.done()
}

export const views: Views = {
  digest: view<{ lists: { name: string; texts: string[] }[]; values: number }>({
    controls: (d) => (d.lists.length > 1 ? [pick('list', 'Messages', d.lists.map((l, i) => [String(i), l.name]))] : []),
    make: (d, i) => digestSteps(d.lists[Number(i.list ?? 0)].texts, d.values),
    problems: (d) => d.lists.filter((l) => new Set(l.texts.map((t) => digest(t, d.values))).size === l.texts.length).map((l) => `${l.name}: no two messages clash`),
  }),
  birthday: view<{ sizes: number[] }>({ controls: (d) => (d.sizes.length > 1 ? [pick('n', 'Values N', d.sizes.map((s) => [String(s), String(s)]))] : []), make: (d, i) => birthdaySteps(Number(i.n ?? d.sizes[0])) }),
  sign: view<{ only?: Trick }>({ controls: (d) => (d.only ? [] : [pick('trick', 'On the way', TRICKS)]), make: (d, i) => signSteps((i.trick as Trick) ?? d.only ?? 'none') }),
  seal: view<Record<string, never>>({ make: sealSteps }),
  look: view<{ secure?: boolean }>({ controls: (d) => (d.secure === undefined ? [pick('app', 'Application', [['http', 'HTTP'], ['https', 'HTTPS']])] : []), make: (d, i) => lookSteps(d.secure ?? i.app === 'https') }),
  firewall: view<{ remembers?: boolean }>({ controls: (d) => (d.remembers === undefined ? [pick('kind', 'The firewall', [['list', 'Keeps a list'], ['ack', 'Looks at ACK only']])] : []), make: (d, i) => firewallSteps(d.remembers ?? i.kind !== 'ack') }),
  rules: view<RulesData>({
    controls: (d) => [pick('packet', 'Packet', d.packets.map((p, i) => [String(i), p.name]))],
    make: (d, i) => rulesSteps(d.rules, d.packets[Number(i.packet ?? 0)]),
    problems: (d) => d.packets.filter((p) => first(d.rules, p) < 0).map((p) => `${p.name}: no rule fits`),
  }),
  sniff: view<Record<string, never>>({ controls: () => [pick('at', 'Eve listens at', [['R2', 'R2'], ['R1', 'R1'], ['R3', 'R3']])], make: (_, i) => sniffSteps(i.at ?? 'R2') }),
  tls: view<{ version?: '1.2' | '1.3' }>({ controls: (d) => (d.version ? [] : [pick('version', 'Version', [['1.3', 'TLS 1.3'], ['1.2', 'TLS 1.2']])]), make: (d, i) => tlsSteps((i.version as '1.2') ?? d.version ?? '1.3') }),
  where: view<Record<string, never>>({ make: whereSteps }),
  tunnel: view<{ mtu: number; esp: number }>({ controls: (d) => [num('mtu', 'MTU', 576, 9000, d.mtu), num('esp', 'IPsec bytes', 22, 80, d.esp)], make: (d, i) => tunnelSteps(whole(i, 'mtu', d.mtu, 576, 9000), whole(i, 'esp', d.esp, 22, 80)) }),
  chain: view<Record<string, never>>({ controls: () => [pick('top', 'At the top', [['root', 'Root CA'], ['eve', "Eve's CA"]])], make: (_, i) => chainSteps(i.top === 'eve') }),
}
