/*
  The pictures of email and FTP. Who sends what comes from rules/mail.ts and rules/ftp.ts. `talk` draws a conversation
  that a lesson writes down, message by message; other lessons of the chapter use it too.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { plural, sheet } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { net, type FormulaPanel, type MapNode, type Panel, type Tone } from '../picture.ts'
import { exchange, type Message } from './exchange.ts'
import { base64, legs, popSession, type PopState, type Reader, type Writer } from '../rules/mail.ts'
import { connections, download, readSix, type FtpMode } from '../rules/ftp.ts'

const pick = (key: string, label: string, options: [string, string][]): Control => ({ kind: 'choice', key, label, options })

/* ----------------------------------------------------------------- email */

export interface MailData { writers?: Writer[]; readers?: Reader[] }
function mailSteps(writer: Writer, reader: Reader): Lesson {
  const [first, , last] = legs(writer, reader)
  const pushed = (from: string, to: string, text: string, n: number, title: string, why: string): Message => ({ from, to, text, row: [String(n), text, 'push'], title, why })
  return exchange({
    title: 'A mail on its way',
    nodes: [
      { id: 'asha', part: 'laptop', name: 'Asha', at: [0, 0] },
      { id: 'a', part: 'server', name: 'Server A', at: [1, 0] },
      { id: 'b', part: 'server', name: 'Server B', note: 'Ben’s mailbox', at: [2, 0] },
      { id: 'ben', part: 'phone', name: 'Ben', at: [3, 0] },
    ],
    links: [{ a: 'asha', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'ben' }],
    cols: ['Leg', 'Protocol', 'Way'],
    begin: ['Asha presses Send', 'Ben’s phone may be off, so nobody sends to it. The mail goes from server to server and waits in Ben’s mailbox.'],
    messages: [
      pushed('asha', 'a', first.protocol, 1, `First leg: ${first.protocol}`, first.protocol === 'HTTP' ? 'She writes in a web page, so her browser sends the text as a form, with HTTP.' : 'Her mail program has the mail and hands it over. Handing over is SMTP.'),
      pushed('a', 'b', 'SMTP', 2, 'Between the servers: SMTP', 'Server A asks DNS for the MX record of Ben’s domain and pushes the mail there. This leg is SMTP in every case. SMTP cannot go further: Ben must come and ask.'),
      { from: 'ben', to: 'b', text: `${last.protocol}?`, row: ['3', last.protocol, 'pull'], title: 'Ben asks', why: last.protocol === 'HTTP' ? 'He opens his mail in a browser, so he asks with HTTP.' : `His mail program asks with ${last.protocol}. The one who wants the mail opens the connection: a pull.` },
      { from: 'b', to: 'ben', text: 'mail', title: `Last leg: ${last.protocol}`, why: last.protocol === 'POP3' ? 'POP3 brings the mail to this one device. It knows no folders on the server.' : last.protocol === 'IMAP' ? 'IMAP shows what is on the server. Folders and marks stay there, the same for all his devices.' : 'The mail arrives as a part of a web page. It stays on the server.' },
    ],
    end: ['Leg by leg', 'Push, push, pull. Only the two ends can change; the middle is always SMTP.', `${first.protocol}, SMTP, ${last.protocol}`],
  })
}

export interface PopData { mails: string[]; commands: string[] }
const BOX: Record<PopState, string> = { there: 'there', marked: 'marked', gone: '–' }
function popSteps(d: PopData, end: 'QUIT' | 'cut'): Lesson {
  const m = motion({ id: 'mail-pop', eyebrow: 'Email', title: 'A POP3 session' })
  const t = sheet(m, 't', ['Mail', 'Server', 'Ben’s PC'], 'Where the mail is')
  const rows = d.mails.map((x) => t.add([x, 'there', '–']))
  m.step('Ben has logged in', `${plural(d.mails.length, 'mail')} in the box. From now on the server remembers who is asking: POP3 keeps state.`)
  for (const s of popSession(d.mails.length, d.commands, end)) {
    m.calm(false)
    const [verb, n] = s.says.split(' ')
    s.server.forEach((x, i) => t.set(rows[i], 'Server', BOX[x]).set(rows[i], 'Ben’s PC', s.copies[i] ? 'copy' : '–'))
    if (n) t.mark(rows[Number(n) - 1], 'active')
    if (verb === 'RETR') m.step(s.says, 'The server sends the mail and keeps its own copy.')
    else if (verb === 'DELE') m.step(s.says, 'The server only writes a mark. Nothing is deleted yet.')
    else if (verb === 'QUIT') m.step('QUIT', 'Now the marked mails are really deleted. The session is closed in order.', { result: `${plural(s.server.filter((x) => x !== 'gone').length, 'mail')} left on the server` })
    else m.step('The cable is pulled', 'No QUIT came, so the server forgets its marks. A mail that is fetched and not deleted is better than one that is lost.', { result: `${plural(s.server.length, 'mail')} left on the server` })
  }
  return m.done()
}

function codeSteps(text: string): Lesson {
  if (!text || text.length > 6 || [...text].some((c) => c < ' ' || c > '~')) throw new Error('Type 1 to 6 plain letters, digits or signs.')
  const run = base64([...text].map((c) => c.charCodeAt(0)))
  const n = net('Base64')
  const letters: { id: string; cells: string[]; tone?: Tone }[] = []
  const show = (lit: number, made: number, lines: FormulaPanel['lines']): Panel[] => [
    { id: 'a', kind: 'table', title: 'What is to be sent', cols: ['Byte', '8 bits'], rows: [...text].map((c, i) => ({ id: `b${i}`, cells: [c === ' ' ? '␣' : c, c.charCodeAt(0).toString(2).padStart(8, '0')], tone: Math.floor(i / 3) === lit ? ('now' as const) : undefined })) },
    { id: 'b', kind: 'table', beside: true, title: 'What travels', cols: ['6 bits', 'Value', 'Letter'], rows: letters.map((r, i) => (Math.floor(i / 4) === made ? { ...r, tone: 'now' as const } : r)) },
    { id: 'f', kind: 'formula', lines },
  ]
  n.step('Any bytes at all', `Here ${plural(text.length, 'byte')}. SMTP was made for text, so a picture must be written with harmless letters. 64 letters are enough for 6 bits each.`, show(-1, -1, []))
  run.forEach((g, k) => {
    n.step(k ? 'The next three bytes' : 'Take three bytes', g.bytes.length === 3 ? '3 · 8 = 24 = 4 · 6 bits. This is the smallest number that both 8 and 6 divide.' : `Only ${plural(g.bytes.length, 'byte')} left: ${8 * g.bytes.length} bits. Zeros fill the last piece.`, show(k, -1, [{ id: 'g', tex: String.raw`\text{groups} = \now{${k + 1}}` }]))
    g.six.forEach((s, i) => letters.push({ id: `l${4 * k + i}`, cells: [s.bits || '–', String(s.value ?? '–'), s.letter] }))
    n.step('Cut into four pieces of 6 bits', g.bytes.length === 3 ? 'Each piece is a number from 0 to 63, and each number has its letter. 3 bytes have become 4 letters.' : `Each piece gets its letter. ${g.bytes.length === 1 ? 'Two = signs fill' : 'One = sign fills'} the group, so it still has 4.`, show(-1, k, [{ id: 'g', tex: String.raw`\text{letters} = 4 \cdot \now{${k + 1}}` }]))
  })
  n.step('The rule behind it', `Every group of 3 bytes is 4 letters, and a group that is not full counts as a whole one. Hence the rounding up.`, show(-1, -1, [{ id: 'g', tex: String.raw`\text{letters} = 4\left\lceil \tfrac{n}{3} \right\rceil` }, { id: 'v', tex: String.raw`= 4\left\lceil \tfrac{${text.length}}{3} \right\rceil = \now{${4 * run.length}}` }]), { result: `${run.flatMap((g) => g.six).map((s) => s.letter).join('')}, ${4 * run.length} letters` })
  return n.done()
}

/* ------------------------------------------------------------------- FTP */

export interface FtpData { modes?: FtpMode[]; walls?: boolean[] }
function ftpSteps(mode: FtpMode, wall: boolean): Lesson {
  const middle = wall ? ['wall'] : []
  const messages = download('a.txt', mode, wall).map((x): Message => {
    const [title, why] =
      x.what === 'open' && x.on === 'control' ? ['The control connection', 'The client opens it to port 21. It stays open until the end and carries only commands and short answers.']
      : x.what === 'login' ? ['Log in', 'From now on the server remembers who this is and in which folder. FTP keeps state.']
      : x.says === 'PASV' ? ['Passive mode', '“You wait, I will come.” The client asks where it should connect to.']
      : x.what === 'port' && mode === 'passive' ? ['The server names a port', 'A free port, chosen for this one transfer. The server listens there.']
      : x.what === 'port' ? ['Active mode', '“I wait, you come.” The client listens on port 5001 and says so.']
      : x.what === 'ask' ? ['Bring this file', 'The command goes over the control connection. The file will not.']
      : x.lost ? ['The server knocks in vain', 'It opens the data connection from port 20. For the firewall this is a stranger who wants to come in.']
      : x.what === 'open' ? ['The data connection', mode === 'active' ? 'The server opens it, from its port 20 to the port of the client.' : 'The client opens this one too. To a firewall in front of it, both look like normal connections going out.']
      : x.what === 'file' ? ['The file', 'Pure bytes, no header. Its length was never sent, so the server closes the connection to say: that was all.']
      : x.what === 'end' ? ['Finished', 'The answer comes on the control connection, which is still open for the next command.']
      : ['It cannot be done', 'The control connection still works, so the server can say so. Passive mode would help.']
    const other = x.from === 'client' ? 'server' : 'client'
    return { from: x.from, to: x.lost ? 'wall' : other, via: x.lost ? [] : middle, text: x.says, row: [x.on, `${x.from[0].toUpperCase()}: ${x.says}`], title, why, bad: x.lost || x.what === 'fail', ...(x.what === 'end' ? { result: 'the file has arrived' } : x.what === 'fail' ? { result: 'no file' } : {}) }
  })
  return exchange({
    title: 'Two connections',
    nodes: [
      { id: 'client', part: 'laptop', name: 'Client', at: [0, 0] },
      ...(wall ? [{ id: 'wall', part: 'router' as const, name: 'Firewall', at: [1, 0] as [number, number] }] : []),
      { id: 'server', part: 'server', name: 'Server', at: [wall ? 2 : 1, 0] },
    ],
    links: wall ? [{ a: 'client', b: 'wall' }, { a: 'wall', b: 'server' }] : [{ a: 'client', b: 'server' }],
    cols: ['Connection', 'Message'],
    begin: ['A file is wanted', `FTP keeps its talk and its files apart: two connections.${wall ? ' The client is behind a firewall. It lets connections out, but none in.' : ''}`],
    messages,
  })
}

export interface SessionData { transfers: string[]; most?: number }
function sessionSteps(transfers: string[]): Lesson {
  const m = motion({ id: 'ftp-count', eyebrow: 'FTP', title: 'The connections of a session' })
  const t = sheet(m, 't', ['TCP', 'Carries', 'Now'], 'Connections')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 96
  connections(transfers).forEach((c, i) => {
    m.calm(false)
    if (i > 1) t.set(t.ids()[i - 1], 'Now', 'closed')
    const r = t.add([i + 1, c.carries, 'open'])
    t.mark(r, 'active')
    m.set({ connections: i + 1 })
    if (!i) m.step('Log in', 'One connection for the commands. It is there from the first moment to the last.')
    else m.step(c.carries, c.carries === 'LIST' ? 'The list of a folder is data too. It gets a connection of its own.' : i > 1 ? 'The last data connection was closed to mark the end of its data. This file needs a new one.' : 'A file gets a connection of its own.')
  })
  m.calm(false)
  t.ids().slice(1).forEach((r) => t.set(r, 'Now', 'closed'))
  m.step('Count', `One for control, one for each of the ${plural(transfers.length, 'transfer')}: 1 + ${transfers.length}.`, { result: plural(transfers.length + 1, 'connection') })
  return m.done()
}

function portSteps(text: string): Lesson {
  const p = readSix(text)
  const m = motion({ id: 'ftp-port', eyebrow: 'FTP', title: 'Six numbers' })
  const a = m.array('a', text.split(',').map((x) => String(Number(x))), { title: 'PORT', index: false })
  m.step('Six numbers', 'Each is one byte, from 0 to 255. Together they say where a connection may go.')
  a.mark([0, 1, 2, 3], 'active')
  m.set({ address: p.ip })
  m.step('Four for the address', 'The four bytes of an IPv4 address, with commas instead of dots.')
  m.calm(false)
  a.mark([4, 5], 'active')
  m.step('Two for the port', 'A port has 16 bits, so it needs two bytes. The first is the high one: it counts how many times 256.')
  m.calm(false)
  m.set({ port: p.port })
  m.step('Put them together', `${p.high} · 256 + ${p.low} = ${p.port}. The first number of the pair weighs 256 times as much.`, { result: `port ${p.port}` })
  return m.done()
}

/* ------------------------------------------------- a talk written down */

type Look = MapNode['part']
export interface Line { from: string; to: string; says: string; title: string; why: string; blocked?: boolean; result?: string; tex?: string }
export interface TalkData { talks: { name: string; actors: [name: string, look: Look][]; begin: [title: string, why: string]; lines: Line[]; end?: [title: string, why: string, result?: string] }[] }
function talkSteps(t: TalkData['talks'][number]): Lesson {
  return exchange({
    title: t.name,
    nodes: t.actors.map(([name, part], i) => ({ id: name, part, name, at: [i, 0] })),
    links: t.actors.slice(1).map(([b], i) => ({ a: t.actors[i][0], b })),
    cols: ['From', 'Message'],
    begin: t.begin,
    messages: t.lines.map((x) => ({ from: x.from, to: x.to, text: x.says, row: [x.from, x.says], title: x.title, why: x.why, result: x.result, tex: x.tex, bad: x.blocked })),
    end: t.end,
  })
}

const WRITER: Record<Writer, string> = { program: 'Asha uses a mail program', web: 'Asha uses a web page' }
const READER: Record<Reader, string> = { POP3: 'Ben: POP3', IMAP: 'Ben: IMAP', web: 'Ben: web page' }
export const views: Views = {
  mail: view<MailData>({
    controls: (d) => [
      ...((d.writers?.length ?? 2) > 1 ? [pick('writer', 'Writing', (d.writers ?? (['program', 'web'] as Writer[])).map((x) => [x, WRITER[x]]))] : []),
      ...((d.readers?.length ?? 3) > 1 ? [pick('reader', 'Reading', (d.readers ?? (['POP3', 'IMAP', 'web'] as Reader[])).map((x) => [x, READER[x]]))] : []),
    ],
    make: (d, i) => mailSteps((i.writer ?? d.writers?.[0] ?? 'program') as Writer, (i.reader ?? d.readers?.[0] ?? 'POP3') as Reader),
  }),
  pop: view<PopData>({
    controls: () => [pick('end', 'The end', [['QUIT', 'QUIT'], ['cut', 'Cable pulled']])],
    make: (d, i) => popSteps(d, (i.end ?? 'QUIT') as 'QUIT' | 'cut'),
  }),
  base64: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'text', label: 'Your own text', tries: d.tries, max: 6 }],
    make: (_, i) => codeSteps(i.text),
  }),
  ftp: view<FtpData>({
    controls: (d) => [
      ...((d.modes?.length ?? 2) > 1 ? [pick('mode', 'Mode', [['active', 'Active'], ['passive', 'Passive']])] : []),
      ...((d.walls?.length ?? 2) > 1 ? [pick('wall', 'Client', [['no', 'Open to the net'], ['yes', 'Behind a firewall']])] : []),
    ],
    make: (d, i) => ftpSteps((i.mode ?? d.modes?.[0] ?? 'active') as FtpMode, i.wall ? i.wall === 'yes' : !!d.walls?.[0]),
  }),
  session: view<SessionData>({
    controls: (d) => (d.most ? [{ kind: 'number', key: 'n', label: 'Transfers', min: 1, max: d.most, value: d.transfers.length }] : []),
    make: (d, i) => {
      const n = i.n === undefined ? d.transfers.length : Number(i.n)
      if (!Number.isInteger(n) || n < 1 || n > (d.most ?? 6)) throw new Error(`Choose 1 to ${d.most ?? 6} transfers.`)
      return sessionSteps(Array.from({ length: n }, (_, k) => d.transfers[k] ?? `RETR ${'abcdefgh'[k]}.txt`))
    },
  }),
  port: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'six', label: 'Your own six numbers', tries: d.tries, max: 23 }],
    make: (_, i) => portSteps(i.six),
  }),
  talk: view<TalkData>({
    controls: (d) => (d.talks.length > 1 ? [pick('talk', 'Talk', d.talks.map((t, k) => [String(k), t.name]))] : []),
    make: (d, i) => talkSteps(d.talks[Number(i.talk ?? 0)]),
  }),
}
