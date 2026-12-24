/*
  The pictures of the application layer: DNS and HTTP. Each is a View of the
  compiler figures' shell (docs/ui/compiler-figures.md): it takes what the reader
  set and returns the steps, written with the recorder. Who asks whom, and when,
  comes from rules/dns.ts, http.ts and webcache.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { plural, sheet } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { follow, lookup, pairs, readName, reverseName, visits, zonesOf, type Mode, type Record_ } from '../rules/dns.ts'
import { net, type FormulaPanel, type Panel } from '../picture.ts'
import { exchange, type Message } from './exchange.ts'
import { fetchPage, type Fetch } from '../rules/http.ts'
import { serve, type Outcome, type Want } from '../rules/webcache.ts'

const num = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })
/** A number the reader may have typed: whole, and inside its range. */
function whole(input: Input, key: string, min: number, max: number, what: string) {
  const n = Number(input[key])
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${what}: choose ${min} to ${max}.`)
  return n
}
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/* ------------------------------------------------------------------- DNS */

const SERVER = (z: string) => (z === '.' ? 'root' : z)

/** `zones`: for a try whose name has fewer zones than dots. */
export interface WalkData { names: string[]; zones?: Record<string, string[]>; modes?: Mode[]; known?: number[] }

function walk(name: string, zones: string[], mode: Mode, known: number): Lesson {
  if (known > zones.length) known = zones.length
  const asks = lookup(zones, mode, known)
  const used = zones.slice(known).map(SERVER)
  const id = (x: string) => (x === '.' ? 'root' : x)
  const held = !known ? 'Its cache is empty. It only knows the root servers.' : known === zones.length ? 'It has asked for this name before, and the answer is still in its cache.' : `Its cache already holds the server of ${SERVER(zones[known])}, so it can start there.`
  let count = 0
  const messages = asks.map((a): Message => {
    const query = a.kind === 'query'
    const own = a.from === 'host' || a.to === 'host'
    if (query && !own) count++
    const [title, why] =
      a.from === 'host' ? ['The host asks its resolver', 'This question says: do the whole work for me. From here on the host only waits.']
      : a.to === 'host' ? ['The host gets the address', known === zones.length ? 'Nobody else was asked. This lasts until the TTL of the entry has run out.' : 'The resolver keeps a copy of all it has learned, so the next question will be shorter.']
      : query && mode === 'iterative' ? [`Ask ${SERVER(a.to)}`, `The resolver sends the full name. The server of ${SERVER(a.to)} answers only for its own zone.`]
      : a.kind === 'referral' ? [`${SERVER(a.from)} names the next server`, `It does not know the address. It knows who is responsible for ${a.next}, and that is all it says.`]
      : a.kind === 'answer' && mode === 'iterative' ? [`${SERVER(a.from)} has the address`, 'This server is responsible for the name, so its answer is authoritative.']
      : query ? [`${SERVER(a.from)} asks ${SERVER(a.to)}`, a.from === 'resolver' ? 'In recursive mode it hands the whole question on and waits.' : `The server of ${SERVER(a.from)} takes the work over: it asks the next one itself and has to wait.`]
      : [`The answer goes back to ${SERVER(a.to)}`, 'It returns the way the question came, through every server that is waiting.']
    return { from: id(a.from), to: id(a.to), text: query ? '?' : a.kind === 'answer' ? 'address' : 'ask next', title, why, ...(query && !own ? { row: [String(count), SERVER(a.from), SERVER(a.to)] } : {}) }
  })
  const n = pairs(asks)
  const how = mode === 'iterative' ? `one for each zone: ${n} ${n === 1 ? 'pair' : 'pairs'} by the resolver.` : `as many as in iterative mode, but the resolver sent only one of the ${n}.`
  // The servers stand under each other, the root on top. Whoever may talk to each other is linked.
  const middle = Math.max(0, (used.length - 1) / 2)
  return exchange({
    title: `Find ${name}`,
    turn: false,
    nodes: [
      { id: 'host', part: 'laptop', name: 'host', at: [0, middle] },
      { id: 'resolver', part: 'dns', name: 'resolver', at: [1, middle] },
      ...used.map((z, i) => ({ id: z, part: 'server' as const, name: z.length > 12 ? `${z.split('.')[0]}.…` : z, at: [2, i] as [number, number] })),
    ],
    links: [{ a: 'host', b: 'resolver' }, ...used.map((z, i) => ({ a: mode === 'iterative' || !i ? 'resolver' : used[i - 1], b: z }))],
    cols: ['Pair', 'Asks', 'Is asked'],
    begin: ['The host knows only a name', `It asks one machine: its resolver. ${held}`],
    messages,
    end: ['Count', n ? `Questions after the host's own: ${n}, ${how}` : 'No question left the resolver.', plural(n, 'query-response pair')],
  })
}

const walkView = view<WalkData>({
  controls: (d) => [
    { kind: 'text', key: 'name', label: 'Your own name', tries: d.names, max: 28 },
    ...((d.modes?.length ?? 0) > 1 ? [{ kind: 'choice', key: 'mode', label: 'Mode', options: d.modes!.map((x): [string, string] => [x, x[0].toUpperCase() + x.slice(1)]) } as Control] : []),
    ...((d.known?.length ?? 0) > 1 ? [{ kind: 'choice', key: 'known', label: 'In the cache', options: d.known!.map((k): [string, string] => [String(k), ['Nothing', 'Server of the top level', 'Server of the next zone', 'The answer'][k]]) } as Control] : []),
  ],
  make: (d, i) => {
    const name = readName(i.name)
    const zones = d.zones?.[name] ?? zonesOf(name)
    const k = Number(i.known ?? d.known?.[0] ?? 0)
    // "The answer" is always the last choice, however many zones the name has.
    return walk(name, zones, (i.mode ?? d.modes?.[0] ?? 'iterative') as Mode, k === 3 ? zones.length : Math.min(k, zones.length - 1))
  },
})

export interface VisitData { visits: { at: number; name: string }[]; ttl: { ns: number; a: number }; ttls?: number[] }
function cacheSteps(d: VisitData, a: number): Lesson {
  const m = motion({ id: 'dns-cache', eyebrow: 'DNS', title: 'What the resolver remembers' })
  const t = sheet(m, 'cache', ['Name', 'Type', 'Left (s)'], 'Cache of the resolver')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 92
  const run = visits(d.visits, { ns: d.ttl.ns, a })
  m.step('An empty cache', `Each entry will carry a TTL, the seconds it may be used. Here a server entry lives ${d.ttl.ns} s and an address ${a} s.`)
  let total = 0
  for (const v of run) {
    m.calm(false)
    for (const r of t.ids()) t.remove(r)
    for (const e of v.cache) {
      const r = t.add([e.of, e.type, e.until - v.at])
      const fresh = e.until === v.at + (e.type === 'A' ? a : d.ttl.ns)
      if (v.found && e.of === v.found.of && e.type === v.found.type) t.mark(r, 'active')
      else if (fresh && v.asked.length) t.mark(r, 'focus')
    }
    total += v.asked.length
    m.set({ 'time (s)': v.at, 'queries so far': total })
    const why = !v.asked.length ? `The address is still in the cache for ${v.found!.until - v.at} s. No query leaves the resolver.`
      : v.found ? `The address is not there, but the server of ${v.found.of} is. So only ${list(v.asked.map(SERVER))} must be asked: ${plural(v.asked.length, 'query', 'queries')}.`
      : `Nothing helps, so start at the root: ${list(v.asked.map(SERVER))}. That is ${plural(v.asked.length, 'query', 'queries')}, and all they said is kept.`
    m.step(`t = ${v.at}: ${v.name}`, why)
  }
  m.calm(false)
  m.step('In total', `Without a cache it would have been ${run.reduce((s, v) => s + zonesOf(v.name).length, 0)} queries. Entries near the root serve many names, so the root is asked very rarely.`, { result: plural(total, 'query', 'queries') })
  return m.done()
}

export interface ZoneData { zone: Record_[]; asks: [name: string, type: Record_['type']][] }
function zoneSteps(d: ZoneData, k: number): Lesson {
  const [name, type] = d.asks[k]
  const m = motion({ id: 'dns-records', eyebrow: 'DNS', title: 'Records' })
  const t = sheet(m, 'zone', ['Name', 'Type', 'Value'], 'Zone file')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 66
  const rows = d.zone.map((r) => t.add([r.name, r.type, r.value]))
  const { hits, answer } = follow(d.zone, name, type)
  const MEANS: Record<string, string> = { A: 'an IPv4 address', AAAA: 'an IPv6 address', CNAME: 'the real name of an alias', MX: 'the mail server of a domain', NS: 'the server responsible for a zone', PTR: 'the name of an address' }
  m.step(`Question: ${type} of ${name}`, `A question has a name and a type. ${type} asks for ${MEANS[type]}.`)
  let now = name
  for (const h of hits) {
    const r = d.zone[h]
    m.calm()
    t.mark(rows[h], 'active')
    if (r.type === type) m.step('This row answers', `Name and type both fit. ${r.name} has the ${type} value ${r.value}.`)
    else {
      m.step(`${now} is an alias`, `There is no ${type} row for it, but a CNAME row. Look for ${type} of ${r.value} now.`)
      now = r.value
    }
    m.calm()
    t.mark(rows[h], 'done')
  }
  if (answer.length) t.mark(rows[hits.at(-1)!], 'active')
  if (!answer.length) m.step('No such row', `${now} has no ${type} record here. The server says so, and that is an answer too.`, { result: 'no record' })
  else m.step('The answer', `${hits.length > 1 ? `${plural(hits.length, 'row')} are sent back together` : 'One row is sent back'}, and its TTL says how long it may be kept.`, { result: answer.join(', ') })
  return m.done()
}

function reverseSteps(address: string): Lesson {
  const name = reverseName(address)
  const parts = address.trim().split('.')
  const m = motion({ id: 'dns-reverse', eyebrow: 'DNS', title: 'From an address back to a name' })
  const a = m.array('a', parts, { title: 'Address', index: false })
  m.step('The big part stands first', `In an address the network comes first: ${parts[0]} says the most. In a name the big part stands last: www.example.com ends in com.`)
  a.swap(0, 3)
  a.swap(1, 2)
  m.step('Turn the four numbers round', 'Now the big part stands last, as in every name. The tree of names can be walked as usual.')
  const labels = name.split('.')
  const zones = ['root', 'arpa', 'in-addr.arpa', ...[1, 2, 3].map((n) => labels.slice(4 - n).join('.'))]
  const t = sheet(m, 't', ['Step', 'Zone'], `PTR of ${name}`)
  t.s.textMode = 'wrap'
  t.s.wrapMax = 150
  zones.forEach((z, i) => {
    m.calm()
    const r = t.add([i + 1, z])
    t.mark(r, 'active')
    if (i > 2) a.mark(6 - i, 'focus')
    const why = i < 3 ? ['Every walk begins here.', 'A top level zone made for the network itself.', 'Addresses of version 4 hang below this one.'][i] : `One number further left: ${labels[6 - i]}. ${i === 5 ? 'The zone of a whole /24 holds the PTR record of the host.' : 'Its owner knows whom the next number belongs to.'}`
    m.step(z === 'root' ? 'Start at the root' : `Then ${z}`, why)
  })
  m.calm()
  m.step('Read the PTR record', 'PTR gives a name for an address, as A gives an address for a name. Not every zone on the way must be a server of its own.', { result: name })
  return m.done()
}

/* --------------------------------------------------------- time of a page */

export type HttpMode = 'close' | 'open' | 'pipe'
const MODE: Record<HttpMode, string> = { close: 'New connection each time', open: 'Connection stays open', pipe: 'Stays open, with pipelining' }
export interface TimeData { objects?: number; connections?: number; dns?: number; modes?: HttpMode[]; fixed?: ('objects' | 'connections' | 'dns')[] }
const fetchOf = (mode: HttpMode, objects: number, connections: number, dns: number): Fetch => ({ objects, connections: mode === 'pipe' ? 1 : connections, dns, persistent: mode !== 'close', pipelining: mode === 'pipe' })

/** One row for each connection that is open at the same time, one cell for each RTT; the formula grows out of the cells. */
function timeSteps(f: Fetch): Lesson {
  const run = fetchPage(f)
  const lanes = Math.max(...run.messages.map((x) => x.lane))
  const n = net('Time of a page, in RTT')
  const base = f.dns + 2
  const k = f.connections
  const show = (until: number, from: number, lines: FormulaPanel['lines'], named: string[] = []): Panel[] => [
    {
      id: 'time', kind: 'bits', heads: Array.from({ length: run.time }, (_, i) => String(i + 1)),
      rows: Array.from({ length: Math.max(1, lanes) }, (_, i) => ({
        id: `c${i + 1}`,
        name: lanes > 1 ? `TCP ${i + 1}` : 'TCP',
        cells: Array.from({ length: run.time }, (_, at) => {
          const mine = run.messages.filter((x) => x.up && x.leaves === at && (x.lane === i + 1 || (!i && !x.lane)))
          if (at >= until || !mine.length) return { v: '', tone: 'gone' as const }
          const says = mine[0].says
          const v = says.startsWith('DNS') ? 'D' : says === 'SYN' ? '·' : says === 'GET page' ? 'P' : mine.length > 1 ? `1–${mine.length}` : says.replace(/\D+/, '')
          return { v, tone: at >= from ? ('now' as const) : undefined }
        }),
      })),
      ranges: [
        ...(f.dns && named.includes('dns') ? [{ id: 'dns', row: 'c1', from: 0, to: f.dns - 1, label: 'DNS' }] : []),
        ...(named.includes('page') ? [{ id: 'page', row: 'c1', from: f.dns, to: base - 1, label: 'page' }] : []),
        ...(named.includes('objects') && run.time > base ? [{ id: 'objects', row: 'c1', from: base, to: run.time - 1, label: 'objects' }] : []),
      ],
    },
    { id: 'f', kind: 'formula', lines },
  ]
  const dns = f.dns ? `${f.dns} + ` : ''
  const line = (tex: string, from?: string) => [{ id: 'T', tex, ...(from ? { from } : {}) }]
  n.step('The click', `One cell is one RTT: a message there and one back. A dot opens a connection, P is the page, numbers are its ${plural(f.objects, 'object')}.`, show(0, 0, []))
  if (f.dns) n.step(`DNS: ${f.dns} RTT`, 'No connection can be opened to a name. First comes the address, one RTT for each server asked.', show(f.dns, 0, line(String.raw`T = \now{${f.dns}}`), ['dns']))
  n.step('The page itself: 2 RTT', `SYN and SYN+ACK take one. The request travels with the last ACK of the handshake, so the page arrives after one more.${f.objects ? ' Only now does the browser know which objects it needs.' : ''}`, show(base, f.dns, line(String.raw`T = ${dns}\now{2}`), ['dns', 'page']))
  // The rest, one batch at a time: what ends together is one step.
  const ends = [...new Set(run.messages.filter((x) => /^200 \d/.test(x.says)).map((x) => x.arrives))].sort((a, b) => a - b)
  ends.forEach((end, i) => {
    const got = run.messages.filter((x) => /^200 \d/.test(x.says) && x.arrives === end).map((x) => x.says.slice(4))
    const names = got.length > 3 ? `Objects ${got[0]} to ${got.at(-1)}` : `Object${got.length > 1 ? 's' : ''} ${list(got)}`
    const why = !f.persistent ? `Every object needs its own connection: one RTT to open it, one to ask. ${k > 1 ? `Up to ${k} of them run at the same time.` : 'The next one starts when this one has ended.'}`
      : f.pipelining ? 'All requests leave one after the other without waiting. The answers come back in the same order.'
      : k > 1 ? (i ? 'Every open connection carries one request at a time.' : 'The first connection is open already, so it can ask at once. The others are being opened meanwhile.')
      : 'The connection is open already, so only the request costs time. The next one waits for this answer.'
    n.step(`${names} at ${end}`, why, show(end, i ? ends[i - 1] : base, line(String.raw`T = ${dns}2 + \now{${end - base}}`), ['dns', 'page']))
  })
  if (f.objects) {
    const N = f.objects
    const [general, now, why] = !f.persistent ? (k > 1 ? [String.raw`2 + 2\left\lceil \tfrac{N}{k} \right\rceil`, String.raw`2 + 2\left\lceil \tfrac{${N}}{${k}} \right\rceil`, `${plural(Math.ceil(N / k), 'batch', 'batches')} of at most ${k}, 2 RTT each. A batch that is not full takes as long as a full one.`] : ['2 + 2N', `2 + 2 \\cdot ${N}`, 'Each of the N objects pays 2 RTT.'])
      : f.pipelining ? ['2 + 1', '2 + 1', 'All N objects share one RTT, whatever N is.']
      : k > 1 && N > 1 ? [String.raw`3 + \left\lceil \tfrac{N-1}{k} \right\rceil`, String.raw`3 + \left\lceil \tfrac{${N - 1}}{${k}} \right\rceil`, 'One object travels while the other connections open. The rest goes k at a time.']
      : ['2 + N', `2 + ${N}`, 'Each of the N objects pays 1 RTT: the connection is open.']
    n.step('The rule behind it', why, show(run.time, run.time, [{ id: 'T', tex: `T = ${f.dns ? 'D + ' : ''}${general}` }, { id: 'v', tex: String.raw`= ${dns}${now} = \now{${run.time}}` }], ['dns', 'page', 'objects']), { result: `${run.time} RTT, ${plural(run.requests, 'request')}, ${plural(run.opened, 'connection')}` })
  } else n.step('Nothing else to fetch', 'A page without objects is complete now.', show(run.time, run.time, line(String.raw`T = ${dns}2 = \now{${run.time}}`), ['dns', 'page']), { result: `${run.time} RTT, 1 request, 1 connection` })
  return n.done()
}

/** With DNS steps in front there is less room for objects on a phone. */
const most = (d: TimeData) => (d.fixed?.includes('dns') && !d.dns ? 8 : 6)
const timeView = view<TimeData>({
  controls: (d) => [
    ...((d.modes?.length ?? 3) > 1 ? [{ kind: 'choice', key: 'mode', label: 'HTTP', options: (d.modes ?? (['close', 'open', 'pipe'] as HttpMode[])).map((x): [string, string] => [x, MODE[x]]) } as Control] : []),
    ...(d.fixed?.includes('objects') ? [] : [num('objects', 'Objects', 0, most(d), d.objects ?? 3)]),
    ...(d.fixed?.includes('connections') ? [] : [num('connections', 'Connections at a time', 1, 4, d.connections ?? 1)]),
    ...(d.fixed?.includes('dns') ? [] : [num('dns', 'DNS steps', 0, 3, d.dns ?? 0)]),
  ],
  make: (d, i) => {
    const get = (k: 'objects' | 'connections' | 'dns', min: number, max: number, or: number, what: string) => (i[k] === undefined ? (d[k] ?? or) : whole(i, k, min, max, what))
    return timeSteps(fetchOf((i.mode ?? d.modes?.[0] ?? 'close') as HttpMode, get('objects', 0, most(d), 3, 'Objects'), get('connections', 1, 4, 1, 'Connections'), get('dns', 0, 3, 0, 'DNS steps')))
  },
})

/* ----------------------------------------------- requests and connections */

export interface PageData { page: string; pages: { name: string; objects: { name: string; server: string }[] }[] }
/** Who is asked for what, and over which connection. */
function countSteps(objects: { name: string; server: string }[], home: string, keep: boolean): Lesson {
  const m = motion({ id: 'http-count', eyebrow: 'HTTP', title: 'Requests and connections' })
  const t = sheet(m, 't', ['File', 'Server', 'TCP'], 'One GET for each file')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 96
  const open = new Map<string, number>()
  let connections = 0
  const all = [{ name: 'the page', server: home }, ...objects]
  const rows = all.map((o) => t.add([o.name, o.server, '']))
  m.set({ requests: 0, connections: 0 })
  m.step('Everything the page needs', `The HTML file with its text is one file. It names ${plural(objects.length, 'object')} more, each a file of its own.`)
  all.forEach((o, i) => {
    m.calm()
    const has = keep && open.has(o.server)
    if (!has) open.set(o.server, ++connections)
    t.set(rows[i], 'TCP', open.get(o.server)!).mark(rows[i], 'active')
    m.set({ requests: i + 1, connections })
    const why = !keep ? 'The server closes the connection after each answer, so this file needs a new one.' : has ? `The connection to ${o.server} is still open. It is used again.` : i ? `A TCP connection has exactly two ends. The open one does not lead to ${o.server}.` : 'Nothing is open yet.'
    m.step(`GET ${o.name}`, why)
    m.calm()
    t.mark(rows[i], 'done')
  })
  m.calm(false)
  m.step('Count', `${plural(all.length, 'file')}, so ${plural(all.length, 'request')}. ${keep ? 'One connection for each server is enough.' : 'One connection for each file.'}`, { result: `${plural(connections, 'connection')}` })
  return m.done()
}

/* ------------------------------------------------------ reading a message */

export interface TalkData { talks: { name: string; from: string; lines: [text: string, title: string, why: string][] }[] }
/** A message line by line, each line with what it means. */
function readSteps(t: TalkData['talks'][number]): Lesson {
  const m = motion({ id: 'http-read', eyebrow: 'HTTP', title: t.name })
  const l = m.listing('l', t.lines.map((x) => x[0] || ' '), { title: t.from })
  m.step('Plain text, line by line', `${t.from} sends these ${plural(t.lines.length, 'line')}. Each ends with a line break, and an empty line ends the header.`)
  t.lines.forEach(([, title, why], i) => {
    m.calm(false)
    m.mark(l.at(i), 'active')
    m.step(title, why)
  })
  return m.done()
}

/* ------------------------------------------------------------- web cache */

export interface CacheData { wants: Want[]; edits?: Want[]; fresh: number; most?: number }
const SAID: Record<Outcome, [string, string]> = {
  miss: ['200', 'Not in the cache. The request goes on to the server, and a copy is kept on the way back.'],
  hit: ['hit', 'The copy is still fresh. The server hears nothing of this request.'],
  unchanged: ['304', 'The copy is too old to trust. The cache asks “changed since then?” and gets 304 Not Modified: a header, no file. The copy is good again.'],
  changed: ['200', 'The copy is too old, and the file was edited meanwhile. The server sends 200 with the new file.'],
}
function webCache(d: CacheData, fresh: number): Lesson {
  const run = serve(d.wants, fresh, d.edits)
  let files = 0
  const body = run.filter((s) => s.body).length
  return exchange({
    title: 'A cache between browser and server',
    nodes: [
      { id: 'browser', part: 'laptop', name: 'Browser', at: [0, 0] },
      { id: 'cache', part: 'host', name: 'Cache', at: [1, 0] },
      { id: 'server', part: 'server', name: 'Web server', at: [2, 0] },
    ],
    links: [{ a: 'browser', b: 'cache' }, { a: 'cache', b: 'server' }],
    cols: ['t (s)', 'File', 'Result', 'From server'],
    begin: ['The rule', `The server says how long a copy is fresh: max-age=${fresh}.${d.edits?.length ? ` On the server, ${list(d.edits.map((e) => `${e.file} is edited at ${e.at} s`))}.` : ''}`],
    messages: run.map((s): Message => {
      files += s.body ? 1 : 0
      const [code, why] = SAID[s.outcome]
      return { from: 'browser', via: s.asked ? ['cache', 'server', 'cache'] : ['cache'], to: 'browser', text: s.file, row: [String(s.at), s.file, code, s.body ? 'file' : s.asked ? 'header' : '–'], title: `t = ${s.at}: ${s.file}, ${s.outcome === 'hit' ? 'a hit' : code}`, why }
    }),
    end: ['What was saved', `${run.length - body} of ${run.length} requests did not need the file from the server. A 304 still costs one RTT; only the sending time is saved.`, `${files || body} of ${run.length} files sent`],
  })
}

/** The mean time, counted on ten requests and then written with h. */
export interface MeanData { hits: number; hit: number; miss: number }
function meanSteps(d: MeanData, hits: number): Lesson {
  const n = net('The mean time of a request')
  const misses = 10 - hits
  const h = hits / 10
  const mean = (hits * d.hit + misses * d.miss) / 10
  const show = (lit: 'H' | 'M' | '', lines: FormulaPanel['lines']): Panel[] => [
    { id: 'ten', kind: 'bits', rows: [{ id: 'r', cells: Array.from({ length: 10 }, (_, i) => { const v = i < hits ? 'H' : 'M'; return { v, tone: v === lit ? 'now' : undefined } }) }],
      ranges: [...(hits ? [{ id: 'h', row: 'r', from: 0, to: hits - 1, label: `${d.hit} ms each` }] : []), ...(misses ? [{ id: 'm', row: 'r', from: hits, to: 9, side: 'under' as const, label: `${d.miss} ms each` }] : [])] },
    { id: 'f', kind: 'formula', lines },
  ]
  n.step('Ten requests', `With hit ratio ${h}, ${hits} of ten are answered by the cache (H) and ${misses} go on to the server (M).`, show('', []))
  n.step('Time of the hits', `${hits} requests of ${d.hit} ms.`, show('H', [{ id: 'sum', tex: String.raw`\now{${hits} \cdot ${d.hit}}`, from: 'ten.h' }]))
  n.step('Add the misses', `${misses} requests of ${d.miss} ms. This time holds the look into the cache too.`, show('M', [{ id: 'sum', tex: String.raw`${hits} \cdot ${d.hit} + \now{${misses} \cdot ${d.miss}} = ${10 * mean}` }]))
  n.step('Divide by ten', `${hits}/10 is the hit ratio h, and ${misses}/10 is 1 − h. So the number ten disappears.`, show('', [{ id: 'sum', tex: String.raw`T = \now{h}\,T_{hit} + \now{(1-h)}\,T_{miss}` }, { id: 'val', tex: String.raw`= ${h} \cdot ${d.hit} + ${Math.round((1 - h) * 10) / 10} \cdot ${d.miss} = ${mean}` }]), { result: `${mean} ms` })
  return n.done()
}

export const views: Views = {
  walk: walkView,
  remember: view<VisitData>({
    controls: (d) => (d.ttls ? [{ kind: 'choice', key: 'ttl', label: 'TTL of an address', options: d.ttls.map((x): [string, string] => [String(x), `${x} s`]) }] : []),
    make: (d, i) => cacheSteps(d, Number(i.ttl ?? d.ttl.a)),
  }),
  records: view<ZoneData>({
    controls: (d) => (d.asks.length > 1 ? [{ kind: 'choice', key: 'ask', label: 'Question', options: d.asks.map(([n, t], k): [string, string] => [String(k), `${t} of ${n}`]) }] : []),
    make: (d, i) => zoneSteps(d, Number(i.ask ?? 0)),
  }),
  reverse: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Your own address', tries: d.tries, max: 15 }],
    make: (_, i) => reverseSteps(i.address),
  }),
  time: timeView,
  count: view<PageData>({
    controls: (d) => [
      ...(d.pages.length > 1 ? [{ kind: 'choice', key: 'page', label: 'Page', options: d.pages.map((p, k): [string, string] => [String(k), p.name]) } as Control] : []),
      { kind: 'choice', key: 'keep', label: 'Connections', options: [['no', 'Non-persistent'], ['yes', 'Persistent']] },
    ],
    make: (d, i) => countSteps(d.pages[Number(i.page ?? 0)].objects, d.page, i.keep === 'yes'),
  }),
  read: view<TalkData>({
    controls: (d) => (d.talks.length > 1 ? [{ kind: 'choice', key: 'talk', label: 'Message', options: d.talks.map((t, k): [string, string] => [String(k), t.name]) }] : []),
    make: (d, i) => readSteps(d.talks[Number(i.talk ?? 0)]),
  }),
  mean: view<MeanData>({
    controls: (d) => [num('hits', 'Hits in ten', 0, 10, d.hits)],
    make: (d, i) => meanSteps(d, whole(i, 'hits', 0, 10, 'Hits')),
  }),
  cache: view<CacheData>({
    controls: (d) => [num('fresh', 'Fresh for (s)', 1, d.most ?? 60, d.fresh)],
    make: (d, i) => webCache(d, whole(i, 'fresh', 1, d.most ?? 60, 'Seconds')),
  }),
}
