/*
  The pictures of the session and presentation layers: a transfer that breaks, bytes in the wrong order, one character in
  UTF-8, packing before locking, and where each job is done today. The work comes from rules/present.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { plural, sheet } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { net, type FormulaPanel, type Panel, type Tone } from '../picture.ts'
import { bytesOf, load, lock, pack, resume, store, utf8 } from '../rules/present.ts'

const num = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })
const whole = (v: string | undefined, or: number, min: number, max: number, what: string) => {
  const n = Number(v ?? or)
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${what}: choose ${min} to ${max}.`)
  return n
}

export interface ResumeData { pages: number; broke: number; every: number }
function resumeSteps(pages: number, broke: number, every: number): Lesson {
  const r = resume(pages, broke, every)
  const n = net('After the break')
  const show = (tone: (page: number) => Tone | undefined, marks: number, lines: FormulaPanel['lines']): Panel[] => [
    { id: 'p', kind: 'bits', title: 'Pages at the receiver', rows: [{ id: 'r', cells: Array.from({ length: pages }, (_, i) => ({ v: String(i + 1), tone: tone(i + 1) })) }],
      ranges: every ? Array.from({ length: Math.floor(marks / every) }, (_, i) => ({ id: `c${i}`, row: 'r', from: i * every, to: (i + 1) * every - 1, label: every > 1 || i === Math.floor(marks / every) - 1 ? 'safe' : '' })) : [] },
    { id: 'f', kind: 'formula', lines },
  ]
  n.step('A long transfer', `${pages} pages are to be sent. ${every ? `After every ${every === 1 ? 'page' : `${every} pages`} both sides note a checkpoint: “safe up to here”.` : 'Nobody notes how far they have come.'}`, show(() => 'gone', 0, []))
  n.step(`The line breaks after page ${broke}`, 'The transport connection is gone. A new one can be opened, but TCP does not know what a page is.', show((p) => (p <= broke ? 'seen' : 'gone'), broke, [{ id: 'b', tex: String.raw`b = \now{${broke}}` }]))
  n.step(r.from ? `Safe up to page ${r.from}` : 'Nothing is safe', r.from ? `${Math.floor(broke / every)} whole stretches of ${every} fit into ${broke}. ${r.again ? `${plural(r.again, 'page')} after the last checkpoint must be sent again.` : 'Nothing was lost after them.'}` : `Without a checkpoint${every ? ' before the break' : ''} all ${broke} pages count as lost.`, show((p) => (p <= r.from ? 'done' : p <= broke ? 'bad' : 'gone'), broke, [{ id: 'b', tex: every ? String.raw`${broke} = ${Math.floor(broke / every)} \cdot ${every} + \now{${r.again}}` : String.raw`\text{lost} = b = \now{${broke}}` }]))
  n.step(`Go on from page ${r.from + 1}`, `The remainder is what has to be sent again. ${broke} pages before the break and ${pages - r.from} after it.`, show((p) => (p <= r.from ? 'done' : 'now'), broke, [{ id: 'b', tex: every ? String.raw`\text{again} = b \bmod k = ${broke} \bmod ${every} = \now{${r.again}}` : String.raw`\text{again} = b = \now{${broke}}` }, { id: 's', tex: String.raw`\text{sent} = ${pages} + ${r.again} = ${r.sent}` }]), { result: `${plural(r.sent, 'page')} sent, ${r.again} twice` })
  return n.done()
}

const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, '0')
function orderSteps(n: number, agreed: boolean): Lesson {
  const m = motion({ id: 'present-order', eyebrow: 'Presentation layer', title: 'Which byte comes first?' })
  const mine = store(n, 'little')
  const wire = agreed ? store(n, 'big') : mine
  const t = sheet(m, 't', ['Byte', 'Laptop', 'Wire', 'Server'], `The number ${n}`)
  const rows = mine.map((_, i) => t.add([i + 1, '', '', '']))
  const fill = (col: string, bytes: number[]) => {
    m.calm(false)
    bytes.forEach((b, i) => t.set(rows[i], col, hex(b)).mark(rows[i], 'active', col))
  }
  m.step('A number needs four bytes', 'A 32-bit number is stored in four bytes. The laptop puts the smallest part first (little endian), the server the biggest (big endian).')
  fill('Laptop', mine)
  m.step('In the laptop', `${n} = ${store(n, 'big').map(hex).join(' ')} in hexadecimal, stored from the small end.`)
  fill('Wire', wire)
  m.step(agreed ? 'Turn it for the network' : 'Send it as it is', agreed ? 'All agree on one order for the wire: the big part first. This is network byte order, and htonl() makes it.' : 'The bytes leave in the order in which they lie in memory.')
  fill('Server', wire)
  const got = load(wire, 'big')
  m.step('The server reads', agreed ? 'It takes the first byte as the biggest part, and this is what was meant.' : 'It takes the first byte as the biggest part. Every bit has arrived, and the number is still wrong.', { result: `${got}${got === n ? '' : ` instead of ${n}`}` })
  return m.done()
}

function charSteps(text: string): Lesson {
  const chars = [...text]
  if (chars.length !== 1 || text < ' ') throw new Error('Type exactly one character.')
  const code = text.codePointAt(0)!
  if (code >= 0xd800 && code <= 0xdfff) throw new Error('This is only half a character. Try another one.')
  const parts = utf8(code)
  const bytes = bytesOf(code)
  const n = net('UTF-8')
  const free = parts.map((p) => p.bits.length)
  const show = (k: number, lines: FormulaPanel['lines']): Panel[] => [
    { id: 't', kind: 'table', title: `${text === ' ' ? 'A space' : text}, number ${code}`, cols: ['Byte', 'Starts', 'Bits', 'Hex'], rows: k ? parts.map((p, i) => ({ id: `b${i}`, cells: [String(i + 1), p.lead, k > 1 ? p.bits : '', k > 2 ? hex(bytes[i]) : ''], tones: [undefined, k === 1 ? 'now' : undefined, k === 2 ? 'now' : undefined, k === 3 ? 'now' : undefined] })) : [] },
    { id: 'f', kind: 'formula', lines },
  ]
  const need = Math.max(1, code.toString(2).length)
  n.step('Every character has a number', `Unicode gives this one the number ${code}. In binary: ${code.toString(2)}, that is ${plural(need, 'bit')}.`, show(0, [{ id: 'n', tex: String.raw`\text{needed: } \now{${need}} \text{ bits}` }]))
  n.step(plural(parts.length, 'byte'), parts.length === 1 ? 'Up to 7 bits fit into one byte that begins with 0. So plain English text looks as it always did.' : `The first byte begins with ${parts[0].lead}: ${parts.length} ones for ${parts.length} bytes. Every further byte begins with 10, so nobody mistakes it for a beginning.`, show(1, [{ id: 'n', tex: String.raw`\text{free: } \now{${free.join(' + ')}}${free.length > 1 ? ` = ${free.reduce((a, b) => a + b)}` : ''} \ge ${need}` }]))
  n.step('Fill in the number', 'The number is written into the free places from the right, with zeros in front.', show(2, [{ id: 'n', tex: String.raw`\text{free: } ${free.join(' + ')}${free.length > 1 ? ` = ${free.reduce((a, b) => a + b)}` : ''} \ge ${need}` }]))
  n.step('On the wire', parts.length === 1 ? 'Old programs that know only ASCII read it correctly.' : `A program that takes each byte for a letter of its own shows ${plural(parts.length, 'wrong sign')} here. The kind of text must be named: charset=utf-8.`, show(3, []), { result: bytes.map(hex).join(' ') })
  return n.done()
}

/** Sending a file of L bits packed or as it is, for every speed of the link. */
export interface WorthData { pack: number; left: number }
function worthSteps(C: number, left: number): Lesson {
  const r = left / 100
  const edge = C * (1 - r)
  const n = net('Is packing worth it?')
  const L = 100
  const top = 5
  const xs = Array.from({ length: 131 }, (_, i) => 20 + i)
  const curve = (f: (x: number) => number) => xs.filter((x) => f(x) <= top).map((x): [number, number] => [x, f(x)])
  const plain = curve((R) => L / R)
  const packed = curve((R) => L / C + (r * L) / R)
  const show = (k: number, lines: FormulaPanel['lines']): Panel[] => [
    { id: 'p', kind: 'plot', x: { label: 'Speed of the link R, Mbps', min: 0, max: 150 }, y: { label: 'Time for 100 Mbit, s', min: 0, max: top },
      lines: [{ id: 'plain', name: 'as it is', points: plain, tone: k === 0 ? 'now' : 'seen' }, ...(k > 0 ? [{ id: 'packed', name: 'packed', points: packed, tone: k === 1 ? ('now' as const) : ('done' as const) }] : [])],
      points: k > 1 && edge >= 20 ? [{ id: 'edge', x: edge, y: L / edge, label: `R = ${edge}`, tone: 'now' }] : [] },
    { id: 'f', kind: 'formula', beside: true, lines },
  ]
  const a = { id: 'a', tex: String.raw`T_1 = \frac{L}{R}` }
  const b = { id: 'b', tex: String.raw`T_2 = \frac{L}{C} + \frac{rL}{R}` }
  n.step('Send it as it is', 'All L bits cross the link. On a fast link this takes hardly any time.', show(0, [{ id: 'a', tex: String.raw`T_1 = \now{\frac{L}{R}}` }]))
  n.step('Pack first', `The processor reads L bits at ${C} Mbit a second. Then only ${left}% of them cross the link.`, show(1, [a, { id: 'b', tex: String.raw`T_2 = \now{\frac{L}{C}} + \frac{\now{r}L}{R}` }]))
  n.step('Where are both equal?', 'The packing time must be won back on the link. L stands in every term and cancels: the size of the file does not matter.', show(2, [a, b, { id: 'c', tex: String.raw`\frac{1}{C} = \frac{1-r}{R}` }]))
  n.step(`Up to ${edge} Mbps`, `On a slower link the bits that are saved cost more time than the packing. To the right of the point packing loses.`, show(3, [{ id: 'c', tex: String.raw`T_2 < T_1 \iff \now{C > \frac{R}{1-r}}` }, { id: 'd', tex: String.raw`R < ${C} \cdot ${Math.round((1 - r) * 10) / 10} = ${edge}` }]), { result: `worth it below ${edge} Mbps` })
  return n.done()
}

const KEY = [3, 1, 4, 1, 5, 9, 2, 6]
function packSteps(text: string, first: 'pack' | 'lock'): Lesson {
  if (!/^[A-Z]{1,16}$/.test(text)) throw new Error('Type 1 to 16 capital letters, such as AAAAAABBBB.')
  const m = motion({ id: 'present-pack', eyebrow: 'Presentation layer', title: 'Smaller and secret' })
  const t = sheet(m, 't', ['Step', 'Text', 'Size'], 'On the way to the wire')
  t.s.textMode = 'wrap'
  t.s.wrapMax = 88
  const put = (name: string, s: string) => {
    m.calm(false)
    t.mark(t.add([name, s, s.length]), 'active')
  }
  put('text', text)
  m.step('The text', 'It has runs of equal letters. Compressing means to write such patterns shorter.')
  const go = (what: 'pack' | 'lock', s: string, second: boolean) => {
    const out = what === 'pack' ? pack(s) : lock(s, KEY)
    put(what === 'pack' ? 'packed' : 'locked', out)
    if (what === 'pack') m.step('Compress', out.length < s.length ? 'Each run becomes its length and its letter.' : second ? 'A good cipher leaves no pattern. There are no runs any more, so writing lengths makes it longer.' : 'This text has too few runs, so it does not get shorter.')
    else m.step('Encrypt', 'Each letter moves by the next number of the key. Equal letters become different ones, and the length stays.')
    return out
  }
  const end = first === 'pack' ? go('lock', go('pack', text, false), true) : go('pack', go('lock', text, false), true)
  m.calm(false)
  m.step('What is sent', first === 'pack' ? 'Compress first, while the patterns are still there. Then encrypt.' : 'Encrypted first, nothing is left to compress.', { result: `${end.length} instead of ${text.length} letters` })
  return m.done()
}

export interface HomeData { sets: { name: string; column: string; rows: [job: string, home: string, why: string][] }[] }
function homeSteps(d: HomeData['sets'][number]): Lesson {
  const m = motion({ id: 'present-home', eyebrow: 'Upper layers', title: 'Where is it done today?' })
  const t = sheet(m, 't', ['Job', d.column], d.name)
  t.s.textMode = 'wrap'
  t.s.wrapMax = 100
  const rows = d.rows.map((r) => t.add([r[0], '?']))
  m.step('The jobs are still there', 'TCP/IP has no layer of its own for them. Guess where each one went.')
  d.rows.forEach(([job, home, why], i) => {
    m.calm()
    t.set(rows[i], 1, home).mark(rows[i], 'active')
    m.step(job[0].toUpperCase() + job.slice(1), why)
    m.calm()
    t.mark(rows[i], 'done')
  })
  return m.done()
}

export const views: Views = {
  resume: view<ResumeData>({
    controls: (d) => [num('every', 'Checkpoint every (0: never)', 0, 5, d.every), num('broke', 'Break after page', 1, d.pages - 1, d.broke)],
    make: (d, i) => resumeSteps(d.pages, whole(i.broke, d.broke, 1, d.pages - 1, 'Break'), whole(i.every, d.every, 0, 5, 'Checkpoint')),
  }),
  order: view<{ tries: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'n', label: 'Your own number', tries: d.tries, max: 10 },
      { kind: 'choice', key: 'agreed', label: 'On the wire', options: [['no', 'As it lies in memory'], ['yes', 'Network order']] },
    ],
    make: (_, i) => {
      if (!/^\d{1,10}$/.test(i.n) || Number(i.n) > 4294967295) throw new Error('Type a whole number from 0 to 4294967295.')
      return orderSteps(Number(i.n), i.agreed === 'yes')
    },
  }),
  utf8: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'char', label: 'Your own character', tries: d.tries, max: 2 }],
    make: (_, i) => charSteps(i.char),
  }),
  worth: view<WorthData>({
    controls: (d) => [
      { kind: 'number', key: 'pack', label: 'Packing speed, Mbps', min: 40, max: 160, step: 20, value: d.pack },
      { kind: 'number', key: 'left', label: 'Size left, %', min: 10, max: 90, step: 10, value: d.left },
    ],
    make: (d, i) => {
      const [C, left] = [Number(i.pack ?? d.pack), Number(i.left ?? d.left)]
      if (!(C >= 40 && C <= 160) || !(left >= 10 && left <= 90) || left % 10 || C % 20) throw new Error('Choose a speed from 40 to 160 and a size from 10 to 90.')
      return worthSteps(C, left)
    },
  }),
  pack: view<{ tries: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'text', label: 'Your own capitals', tries: d.tries, max: 16 },
      { kind: 'choice', key: 'first', label: 'First', options: [['pack', 'Compress, then encrypt'], ['lock', 'Encrypt, then compress']] },
    ],
    make: (_, i) => packSteps(i.text, (i.first ?? 'pack') as 'pack' | 'lock'),
  }),
  homes: view<HomeData>({
    controls: (d) => (d.sets.length > 1 ? [{ kind: 'choice', key: 'set', label: 'Layer', options: d.sets.map((s, k): [string, string] => [String(k), s.name]) }] : []),
    make: (d, i) => homeSteps(d.sets[Number(i.set ?? 0)]),
  }),
}
