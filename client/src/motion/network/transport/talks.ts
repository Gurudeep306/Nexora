/*
  Figures in which two hosts open, close, lose and break a connection. The run comes from rules/connection.ts; this file finds the
  words for each segment and the panels beside the wire: both sides' numbers, the list of segments, or the state diagram.
*/
import { view, type Control, type Input, type View } from '../../compiler/view.ts'
import { net, type Panel, type StatesPanel, type TablePanel, type TimePanel, type Tone } from '../picture.ts'
import { other, talk, type Deed, type Moment, type Script, type Segment, type Side, type Talk } from '../rules/connection.ts'
import { STATES, type TcpName } from '../rules/tcp.ts'

const NAME: Record<Side, string> = { client: 'Client', server: 'Server' }
const the = (s: Side, start = false) => `${start ? 'The' : 'the'} ${s}`

export interface TalkData extends Omit<Script, 'deeds'> {
  deeds?: Deed[]
  /** Begins here; what came before is taken as known. */
  from?: number
  /** Beside the wire: the numbers of both sides, the list of segments, the state diagram. */
  show?: ('numbers' | 'segments' | 'states')[]
  /** What the reader may set. */
  set?: ('client' | 'server' | 'bytes' | 'lose' | 'close')[]
  /** Said in the first step, and its title. */
  start?: { title: string; text: string }
  result?: string
}
const OPEN: Deed[] = [{ at: 0, who: 'server', do: 'listen' }, { at: 0, who: 'client', do: 'connect' }]
/** The ways to close, each beginning at 200 on an open connection. */
const CLOSE: Record<string, { name: string; deeds: Deed[]; together?: Side }> = {
  four: { name: 'the server has more to send', deeds: [{ at: 200, who: 'client', do: 'close' }, { at: 320, who: 'server', do: 'send', bytes: 300 }, { at: 440, who: 'server', do: 'close' }] },
  three: { name: 'the server closes at once', deeds: [{ at: 200, who: 'client', do: 'close' }], together: 'server' },
  both: { name: 'both close at the same time', deeds: [{ at: 200, who: 'client', do: 'close' }, { at: 200, who: 'server', do: 'close' }] },
}
const LOSE = ['no segment', 'the SYN', 'the SYN+ACK', 'the ACK']

/* ------------------------------------------------------------- the words */

const flags = (s: Segment) => s.flags.filter((f, i) => !(f === 'ACK' && i > 0 && s.flags[0] === 'FIN')).join('+')
/** On the wire: what a book writes on the arrow. */
const label = (s: Segment) => {
  if (s.flags.includes('RST')) return 'RST'
  if (s.flags.includes('SYN')) return `${flags(s)} ${s.seq}${s.ack === undefined ? '' : `, ack ${s.ack}`}`
  if (s.flags.includes('FIN')) return `FIN ${s.seq}, ack ${s.ack}`
  return s.bytes ? `${s.bytes} bytes, seq ${s.seq}` : `ACK ${s.ack}`
}

interface Told { title: string; text: string }
/** What one segment says, why it is sent and what it changes. */
function tell(run: Talk, s: Segment): Told {
  const me = the(s.from)
  const Me = the(s.from, true)
  const you = the(other(s.from))
  const You = the(other(s.from), true)
  const lost = s.arrives === undefined
  const change = run.moments.find((m) => 'segment' in m.by && m.by.segment === s.id)
  const origin = run.segments.find((o) => o.id === s.of)
  const again = s.why === 'timer' || (origin && origin.why === 'timer' && !lost && run.segments.some((o) => o.id < s.id && o.from === s.from && o.seq === s.seq && o.flags.join() === s.flags.join()))
  const has = (f: Segment['flags'][number]) => s.flags.includes(f)
  if (has('RST'))
    return origin?.flags.includes('SYN')
      ? { title: 'RST: I never asked for this', text: `${Me} has not opened anything with ${origin.ack! - 1}. It refuses, and ${you} forgets the half-open connection.` }
      : { title: 'RST: I know no such connection', text: `${Me} has no state for this segment, so it cannot even say what it wants next. ${You} learns only now that the connection is dead.` }
  if (s.why === 'old') return { title: 'An old SYN arrives', text: `This copy of SYN ${s.seq} was delayed in the network, and its connection ended long ago. ${You} cannot see that. It looks like any other request.` }
  if (has('SYN') && !has('ACK')) {
    if (lost) return { title: 'The SYN is lost', text: `${Me} sent its first number, ${s.seq}. Nobody is told that it was lost. ${Me} waits, and ${you} knows nothing.` }
    if (again) return { title: 'No answer: the same SYN again', text: `The timer of ${me} ran out. It sends ${s.seq} once more, not a new number, because it is still the same request.` }
    return { title: `SYN: my first number is ${s.seq}`, text: `${Me} picked ${s.seq}. SYN uses up one number, so the first byte of data will be ${s.seq + 1}. There is no ACK in it: nothing has come from ${you} yet.` }
  }
  if (has('SYN')) {
    if (lost) return { title: 'The SYN+ACK is lost', text: `${Me} did its part and waits for an ACK. ${You} hears nothing. From its side, a lost SYN and a lost SYN+ACK look the same.` }
    if (again) return { title: 'The same SYN+ACK again', text: `${Me} sends the same numbers once more, ${s.seq} and ack ${s.ack}. ${change?.before === 'ESTABLISHED' ? `${You} has heard them before, and sees that its ACK did not arrive.` : `Now ${you} hears them.`}` }
    return { title: `SYN+ACK: ${s.ack! - 1} arrived, mine is ${s.seq}`, text: `ack ${s.ack} is the next number ${me} wants: one more than the SYN. Its own first number ${s.seq} has nothing to do with ${s.ack! - 1}.` }
  }
  if (has('FIN')) {
    const joined = s.why === 'answer'
    const both = run.segments.some((o) => o !== s && o.flags.includes('FIN') && o.leaves === s.leaves)
    if (lost) return { title: 'The FIN is lost', text: `${Me} waits for an ACK of its FIN. ${You} still thinks that the connection is open.` }
    if (again) return { title: 'The FIN comes again', text: `${Me} heard no ACK for it, so its timer sends FIN ${s.seq} once more. Somebody must still be there to answer.` }
    if (both) return { title: 'Two FINs cross', text: `Both programs closed before they heard of each other. Each side gets a FIN while it waits for an ACK, and goes to CLOSING.` }
    if (joined) return { title: 'ACK and FIN in one segment', text: `${Me} has nothing left to send and closes at once. ack ${s.ack} confirms the other FIN, and FIN ${s.seq} ends its own direction.` }
    if (run.segments.some((o) => o.id < s.id && o.flags.includes('FIN'))) return { title: `${NAME[s.from]}: FIN as well`, text: `Now ${me} is done too. Its FIN has the number ${s.seq}, and ${you} answers it.` }
    return { title: `${NAME[s.from]}: FIN, nothing more from me`, text: `FIN uses one number, ${s.seq}. It ends one direction only: ${you} may go on sending.` }
  }
  if (s.bytes) {
    const early = change?.before === 'SYN-RECEIVED'
    return { title: `${s.bytes} bytes of data`, text: `They have the numbers ${s.seq} to ${s.seq + s.bytes - 1}. ${early ? `Every segment after the SYN carries an ACK number as well. This one says ${s.ack}, so now ${you} is ESTABLISHED too.` : change?.before === 'LISTEN' || change?.before === 'CLOSED' ? `But ${you} does not know this connection any more.` : `The segment also repeats ack ${s.ack}.`}` }
  }
  const to = origin
  if (to?.flags.includes('SYN')) {
    if (lost) return { title: 'The ACK is lost', text: `${Me} does not notice: nobody confirms a bare ACK. It is ESTABLISHED, while ${you} still waits in SYN-RECEIVED.` }
    return { title: `ACK ${s.ack}: yours arrived too`, text: `ack ${s.ack} confirms ${s.ack! - 1}. ${Me} was sure as soon as the SYN+ACK came; ${you} is sure now. A bare ACK uses up no number.` }
  }
  if (to?.flags.includes('FIN')) {
    const last = change?.state === 'CLOSED'
    if (lost) return { title: 'The last ACK is lost', text: `${You} does not know if its FIN arrived. It stays in LAST-ACK and will send the FIN again.` }
    if (last) return { title: `ACK ${s.ack}: closed`, text: `${You} has its answer and forgets the connection. ${Me} cannot know that this ACK arrived, so it waits for 2 MSL.` }
    if (change?.state === 'TIME-WAIT') return { title: `ACK ${s.ack}: the FIN arrived`, text: `Each side has now sent a FIN and has it confirmed. Both wait for 2 MSL, because both have sent a last ACK.` }
    return { title: `ACK ${s.ack}: one direction is closed`, text: `The FIN counted as one number, so the ACK is ${s.ack}. ${You} is in FIN-WAIT-2 and waits for the other FIN.` }
  }
  return { title: `ACK ${s.ack}`, text: `All bytes up to ${s.ack! - 1} have arrived. ${s.ack} is the next one wanted.` }
}

/* ------------------------------------------------------------ the panels */

const BOXES: StatesPanel['boxes'] = [
  { id: 'CLOSED', at: [1, 0] }, { id: 'LISTEN', at: [0, 1] }, { id: 'SYN-SENT', at: [2, 1] },
  { id: 'SYN-RECEIVED', short: 'SYN-RCVD', at: [0, 2] }, { id: 'ESTABLISHED', short: 'ESTAB', at: [1, 3] },
  { id: 'FIN-WAIT-1', short: 'FIN-W-1', at: [0, 4] }, { id: 'CLOSE-WAIT', short: 'CLOSE-W', at: [2, 4] },
  { id: 'FIN-WAIT-2', short: 'FIN-W-2', at: [0, 5] }, { id: 'CLOSING', at: [1, 5] }, { id: 'LAST-ACK', at: [2, 5] },
  { id: 'TIME-WAIT', short: 'TIME-W', at: [0, 6] },
]
const END = 'CLOSED again'
const WAYS = (Object.keys(STATES) as TcpName[]).flatMap((a) =>
  [...new Set(Object.values(STATES[a]).map((x) => x![1]))].map((b) => ({ a, b: b === 'CLOSED' ? END : b })))

/** The diagram, with each side's marker in its state, and the arrows it has taken. */
export function diagram(upto: Moment[], from: number, beside = true): StatesPanel {
  const box = (m: Moment) => (m.state === 'CLOSED' && m.before !== 'CLOSED' ? END : m.state)
  const here = (s: Side) => upto.filter((m) => m.who === s).at(-1)
  const last = Math.max(0, ...upto.map((m) => m.at))
  const taken = upto.filter((m) => m.state !== m.before && m.at >= from)
  const tone = (a: string, b: string): Tone | undefined => {
    const hits = taken.filter((m) => m.before === a && box(m) === b)
    return hits.some((m) => m.at === last) ? 'now' : hits.length ? 'seen' : undefined
  }
  const markers = (['client', 'server'] as const).map((s) => ({ id: s, name: s[0].toUpperCase(), at: here(s) ? box(here(s)!) : 'CLOSED', side: s === 'client' ? ('left' as const) : ('right' as const) }))
  return {
    kind: 'states', id: 'states', beside, title: 'C: client, S: server',
    boxes: [...BOXES, { id: END, short: 'CLOSED', at: [2, 6] as [number, number] }].map((b) => ({ ...b, tone: markers.some((m) => m.at === b.id) ? ('seen' as const) : undefined })),
    arrows: WAYS.map((w) => ({ ...w, bend: w.a === 'FIN-WAIT-1' && w.b === 'TIME-WAIT', tone: tone(w.a, w.b) })),
    markers,
  }
}

const table = (upto: Moment[], segment?: Segment): TablePanel => {
  const h = (s: Side) => upto.filter((m) => m.who === s).at(-1)
  const [c, s] = [h('client'), h('server')]
  const cell = (n?: number) => (n === undefined ? '?' : String(n))
  const now = segment ? other(segment.from) : undefined
  const tones = (hot: boolean) => [undefined, hot && now === 'client' ? 'now' : undefined, hot && now === 'server' ? 'now' : undefined] as (Tone | undefined)[]
  return {
    kind: 'table', id: 'numbers', beside: true, cols: ['', 'Client', 'Server'],
    rows: [
      { id: 'state', cells: ['State', c?.state ?? 'CLOSED', s?.state ?? 'CLOSED'], tones: tones(segment?.arrives !== undefined) },
      { id: 'next', cells: ['Next to send', cell(c?.next), cell(s?.next)] },
      { id: 'wants', cells: ['Wants next', cell(c?.wants), cell(s?.wants)] },
    ],
  }
}

const list = (run: Talk, from: number, upto: number): TablePanel => ({
  kind: 'table', id: 'segments', cols: ['From', 'Flags', 'seq', 'ack', 'Data'],
  rows: run.segments.filter((s) => s.leaves >= from && s.id <= upto).map((s) => ({
    id: `s${s.id}`, cells: [NAME[s.from], s.flags.join(', '), String(s.seq), s.ack === undefined ? '–' : String(s.ack), String(s.bytes)],
    tone: s.id === upto ? ('now' as const) : s.arrives === undefined ? ('gone' as const) : undefined,
  })),
})

function wire(run: Talk, from: number, now: number, msl: number): TimePanel {
  const waits = run.moments.filter((m) => m.state === 'TIME-WAIT' && m.at <= now)
  const crash = run.moments.filter((m) => 'deed' in m.by && ['crash', 'listen'].includes(m.by.deed) && m.at > 0)
  const seen = (['client', 'server'] as const).flatMap((s) => waits.filter((m) => m.who === s).slice(-1))
  return {
    kind: 'time', id: 'wire', span: run.end - from + 12, now: now - from, unit: '',
    lanes: [{ id: 'client', name: NAME.client, x: 0 }, { id: 'server', name: NAME.server, x: run.oneWay }],
    sends: run.segments.filter((s) => s.leaves >= from).map((s) => ({
      id: `s${s.id}`, from: s.from, to: other(s.from), at: s.leaves - from, tt: 0, tp: run.oneWay, name: label(s), layer: 'transport' as const,
      ...(s.arrives === undefined ? { lost: 0.55, tone: 'bad' as const } : {}),
    })),
    braces: seen.map((m) => ({ id: `msl-${m.who}`, lane: m.who, from: m.at - from, to: m.at + 2 * msl - from, label: '2 MSL', side: m.who === 'client' ? ('left' as const) : ('right' as const) })),
    moments: crash.map((m) => ({ id: `d${m.at}`, lane: m.who, at: m.at - from, label: 'deed' in m.by && m.by.deed === 'crash' ? 'crash' : 'back', side: 'right' as const, tone: 'deed' in m.by && m.by.deed === 'crash' ? ('bad' as const) : undefined })),
  }
}

/* -------------------------------------------------------------- the view */

/** The script of a figure with what the reader has set. */
export function scriptOf(d: TalkData, input: Input): Script {
  const first = { client: 1000, server: 5000, ...d.first }
  if (input.client) first.client = Number(input.client)
  if (input.server) first.server = Number(input.server)
  const close = input.close ? CLOSE[input.close] : undefined
  const deeds = [...(d.deeds ?? OPEN)]
  if (close) deeds.push(...close.deeds)
  if (input.bytes && Number(input.bytes) > 0) deeds.push({ at: 130, who: 'client', do: 'send', bytes: Number(input.bytes) })
  return { ...d, deeds, first, lose: input.lose ? (input.lose === '0' ? [] : [Number(input.lose)]) : d.lose, together: close ? close.together : d.together }
}

function controls(d: TalkData): Control[] {
  const has = (k: NonNullable<TalkData['set']>[number]) => d.set?.includes(k)
  return [
    ...(has('client') ? [{ kind: 'number' as const, key: 'client', label: 'Client starts at', min: 0, max: 9000, step: 100, value: d.first?.client ?? 1000 }] : []),
    ...(has('server') ? [{ kind: 'number' as const, key: 'server', label: 'Server starts at', min: 0, max: 9000, step: 100, value: d.first?.server ?? 5000 }] : []),
    ...(has('bytes') ? [{ kind: 'number' as const, key: 'bytes', label: 'Then the client sends, bytes', min: 0, max: 1400, step: 100, value: 0 }] : []),
    ...(has('lose') ? [{ kind: 'choice' as const, key: 'lose', label: 'The network loses', options: LOSE.map((n, i): [string, string] => [String(i), n]), value: String(d.lose?.[0] ?? 0) }] : []),
    ...(has('close') ? [{ kind: 'choice' as const, key: 'close', label: 'How it ends', options: Object.entries(CLOSE).map(([k, c]): [string, string] => [k, c.name]), value: 'four' }] : []),
  ]
}

const DEED: Partial<Record<Deed['do'], (who: Side) => Told>> = {
  crash: (w) => ({ title: `${NAME[w]}: crash`, text: `The machine restarts and forgets every connection. It sends nothing about this, so ${the(other(w))} notices nothing.` }),
  listen: (w) => ({ title: `${NAME[w]}: listening again`, text: `The program starts again and takes its port. It waits for new connections; of the old one nothing is left.` }),
}

export const talkView: View = view<TalkData>({
  problems: (d) => (d.show && d.show.length > 2 ? ['at most two panels beside the wire'] : []),
  controls,
  make: (d, input) => {
    const script = scriptOf(d, input)
    const run = talk(script)
    const from = d.from ?? 0
    const show = d.show ?? ['numbers']
    const n = net('A connection')
    const panels = (now: number, upto: Moment[], segment?: Segment): Panel[] => [
      wire(run, from, now, script.msl ?? 100),
      ...show.map((k): Panel => (k === 'numbers' ? table(upto, segment) : k === 'states' ? diagram(upto, from) : list(run, from, segment?.id ?? 0))),
    ]
    // What stands at the beginning: everything before `from`, and what the programs do at that very moment without a segment.
    const known = run.moments.filter((m) => m.at < from || (m.at === from && 'deed' in m.by && m.by.deed === 'listen'))
    const start = d.start ?? { title: 'Before the first segment', text: 'The server waits in LISTEN. The client is about to call. Neither side knows the other\'s first number.' }
    type Stop = { at: number; told: Told; upto: Moment[]; segment?: Segment }
    const stops: Stop[] = []
    const later = run.segments.filter((s) => s.leaves >= from)
    const before = (t: number, s?: Segment) => run.moments.filter((m) => m.at < t || (m.at === t && !('segment' in m.by && s && m.by.segment > s.id) && !(s && 'clock' in m.by)))
    for (const s of later) {
      const at = s.arrives ?? s.leaves + run.oneWay * 0.6
      const twin = stops.at(-1)
      const told = tell(run, s)
      // Two that cross are one step.
      if (twin?.segment && twin.segment.leaves === s.leaves && twin.segment.from !== s.from && twin.told.title === told.title.replace(String(s.ack), String(twin.segment.ack))) Object.assign(twin, { at, upto: before(at), told })
      else stops.push({ at, told, upto: before(at, s), segment: s })
    }
    for (const m of run.moments)
      if ('deed' in m.by && m.at > from && DEED[m.by.deed]) stops.push({ at: m.at, told: DEED[m.by.deed]!(m.who), upto: before(m.at) })
    const clock = run.moments.filter((m) => 'clock' in m.by).at(-1)
    if (clock) stops.push({ at: clock.at, upto: run.moments, told: { title: '2 MSL are over', text: 'No segment of this connection can still be on its way. Now the same two ports may be used again, and nothing old can be taken for new.' } })
    stops.sort((a, b) => a.at - b.at)
    n.step(start.title, start.text, panels(from, known.length ? known : run.moments.slice(0, 1)))
    stops.forEach((s, i) => n.step(s.told.title, s.told.text, panels(s.at, s.upto, s.segment ?? later.filter((x) => x.leaves < s.at).at(-1)), i === stops.length - 1 && d.result ? { result: d.result } : {}))
    return n.done()
  },
})
