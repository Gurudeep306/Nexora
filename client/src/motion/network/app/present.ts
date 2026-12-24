/*
  The pictures of the session and presentation layers: a transfer that breaks, bytes in the wrong order, one character in
  UTF-8, packing before locking, and where each job is done today. The work comes from rules/present.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { plural, sheet } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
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
  const m = motion({ id: 'session-resume', eyebrow: 'Session layer', title: 'After the break' })
  const g = m.grid('g', [Array.from({ length: Math.ceil(pages / 2) }, (_, i) => i + 1), Array.from({ length: Math.floor(pages / 2) }, (_, i) => Math.ceil(pages / 2) + i + 1)], { title: 'Pages at the receiver' })
  const cells = g.s.cells!.flat() as string[]
  const paint = (from: number, to: number, tone: 'done' | 'active' | 'error' | null) => m.mark(cells.slice(from, to), tone)
  m.set({ 'pages sent': 0 })
  m.step('A long transfer', `${pages} pages are to be sent. ${every ? `After every ${every === 1 ? 'page' : `${every} pages`} both sides note a checkpoint: “safe up to here”.` : 'Nobody notes how far they have come.'}`)
  paint(0, broke, 'active')
  m.set({ 'pages sent': broke })
  m.step(`The line breaks after page ${broke}`, 'The transport connection is gone. A new one can be opened, but TCP does not know what a page is.')
  m.calm(false)
  paint(0, r.from, 'done')
  paint(r.from, broke, 'error')
  m.step(r.from ? `Safe up to page ${r.from}` : 'Nothing is safe', r.from ? `The last checkpoint was after page ${r.from}. ${r.again ? `${plural(r.again, 'page')} after it must be sent again.` : 'Nothing was lost after it.'}` : `Without a checkpoint${every ? ' before the break' : ''} all ${broke} pages count as lost.`)
  m.calm(false)
  paint(0, r.from, 'done')
  paint(r.from, pages, 'active')
  m.set({ 'pages sent': r.sent })
  m.step(`Go on from page ${r.from + 1}`, `${broke} before the break and ${pages - r.from} after it.`, { result: `${plural(r.sent, 'page')} sent, ${r.again} twice` })
  return m.done()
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
  const m = motion({ id: 'present-utf8', eyebrow: 'Presentation layer', title: 'UTF-8' })
  const t = sheet(m, 't', ['Byte', 'Starts', 'Bits', 'Hex'], 'One character')
  m.set({ character: text === ' ' ? 'space' : text, number: code })
  m.step('Every character has a number', `Unicode gives this one the number ${code}. In binary: ${code.toString(2)}, that is ${plural(code.toString(2).length, 'bit')}.`)
  const rows = parts.map((p, i) => t.add([i + 1, p.lead, '', '']))
  rows.forEach((r) => t.mark(r, 'active', 'Starts'))
  m.step(plural(parts.length, 'byte'), parts.length === 1 ? 'Up to 7 bits fit into one byte that begins with 0. So plain English text looks as it always did.' : `The first byte begins with ${parts[0].lead}: ${parts.length} ones for ${parts.length} bytes. Every further byte begins with 10, so nobody mistakes it for a beginning.`)
  m.calm(false)
  parts.forEach((p, i) => t.set(rows[i], 'Bits', p.bits).mark(rows[i], 'active', 'Bits'))
  m.step('Fill in the number', `The free places take ${plural(parts.reduce((s, p) => s + p.bits.length, 0), 'bit')}. The number is written into them from the right, with zeros in front.`)
  m.calm(false)
  bytes.forEach((b, i) => t.set(rows[i], 'Hex', hex(b)).mark(rows[i], 'active', 'Hex'))
  m.step('On the wire', parts.length === 1 ? 'Old programs that know only ASCII read it correctly.' : `A program that takes each byte for a letter of its own shows ${plural(parts.length, 'wrong sign')} here. The kind of text must be named: charset=utf-8.`, { result: bytes.map(hex).join(' ') })
  return m.done()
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
    m.step(job, why)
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
