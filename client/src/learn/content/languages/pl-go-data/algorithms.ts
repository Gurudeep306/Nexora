import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed } from '../own'
import { stories } from './stories'

/*
 * In and out: a Read that fills a small buffer, a writer that waits, a date
 * written after a pattern, and records on their way to JSON and back.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const seen = (c: string) => (c === ' ' ? '·' : c)

/* ───────────── Read, piece by piece ───────────── */

export const reader: Algorithm = {
  id: 'pl-go-da-reader',
  title: 'Three bytes at a time',
  blurb: 'Read fills your slice and says how much it put in. The rest of the slice keeps what it had. A dot stands for a space.',
  legend: { window: 'came in now', dim: 'left from before', done: 'read' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'hello go', hint: '2 to 9 letters or spaces' }],
  random: () => ({ s: pick(['hello go', 'tea', 'gopher', 'go', 'milk']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[a-z][a-z ]{0,7}[a-z]$/i, 'Type 2 to 9 letters or spaces.')
    return trace((t) => {
      const S = t.array('s', [...s].map(seen), { label: 'the reader', dense: true, index: false })
      const B = t.array('b', ['0', '0', '0'], { label: 'buf', index: false })
      const N = t.array('n', ['–'], { label: 'n', index: false })
      let buf = ['0', '0', '0']
      t.step('start', 'buf has room for 3 bytes. Now they are all 0.')
      const reads = Math.ceil(s.length / 3)
      for (let k = 0; k < reads; k++) {
        const piece = [...s.slice(k * 3, k * 3 + 3)].map(seen)
        const old = buf
        buf = [...piece, ...buf.slice(piece.length)]
        if (k === reads - 1) {
          const now = buf.join(' ')
          const short = piece.length < 3
          t.ask(short
            ? { q: `${piece.length === 1 ? 'One byte is' : 'Two bytes are'} left. What is in buf after the next Read?`, answer: now, wrong: [piece.join(' '), old.join(' ')], why: 'Read overwrites only as many bytes as it has. The rest of buf stays.' }
            : { q: 'Three bytes are left. Does this Read say that it was the last?', answer: 'no', wrong: ['yes', 'it stops with an error'], why: 'It gives n = 3 and no error. The end comes with one more Read.' })
        }
        S.clear()
        for (let i = 0; i < Math.min(s.length, k * 3 + 3); i++) S.role(i, 'done')
        B.clear()
        piece.forEach((c, i) => B.set(i, c))
        B.range([{ from: 0, to: piece.length - 1, role: 'window' }])
        for (let i = piece.length; i < 3; i++) B.role(i, 'dim')
        N.set(0, piece.length)
        t.print(s.slice(k * 3, k * 3 + 3).replaceAll(' ', '·'))
        t.step('read', piece.length === 3 ? `n is 3: buf is full. Use buf[:n].` : `n is ${piece.length}. Only buf[:${piece.length}] is new${k ? ', the rest is from before' : ''}.`)
      }
      B.clear().range([])
      N.set(0, 0)
      for (let i = 0; i < 3; i++) B.role(i, 'dim')
      t.step('end', 'Nothing left: n is 0, and err is io.EOF, “end of file”. The loop ends.')
    }, { snug: true })
  },
}

/* ───────────── A writer that waits ───────────── */

export const writer: Algorithm = {
  id: 'pl-go-da-writer',
  title: 'A writer that waits',
  blurb: 'A bufio.Writer collects what you write. It passes it on when it is full, or when you say Flush.',
  legend: { write: 'written now', done: 'waiting' },
  inputs: [{ name: 'w', label: 'Three words', type: 'string', default: 'tea milk egg', hint: 'up to 5 letters each' }],
  random: () => ({ w: pick(['tea milk egg', 'go is fast', 'a b c', 'one two three', 'salt rice oil']) }),
  code: {},
  run: (inp) => {
    const ws = typed(inp.w, /^[a-z]{1,5}( [a-z]{1,5}){2}$/i, 'Type three words with one space between, up to 5 letters each.').split(' ')
    return trace((t) => {
      const B = t.array('b', Array(8).fill('') as string[], { label: 'the buffer: 8 bytes', dense: true, index: false })
      const O = t.grid('o', [['']], { rowLabels: ['screen'], colLabels: [''] })
      let held = ''
      let out = ''
      const show = (n: number) => {
        B.clear()
        for (let i = 0; i < 8; i++) B.set(i, i < held.length ? seen(held[i]) : '')
        for (let i = 0; i < held.length; i++) B.role(i, 'done')
        if (n) B.range([{ from: held.length - n, to: held.length - 1, role: 'write' }])
        else B.range([])
      }
      t.step('start', 'The buffer is empty, and so is the screen.')
      ws.forEach((word, k) => {
        const text = `${word} `
        const room = 8 - held.length
        if (text.length > room) {
          const [now, rest] = [text.slice(0, room), text.slice(room)]
          held += now
          out += held
          held = rest
          show(rest.length)
          O.set(0, 0, out.trimEnd().replaceAll(' ', '·'))
          t.step('write', `${word} does not fit. The full buffer goes to the screen, and the rest starts a new one.`)
        } else {
          held += text
          show(text.length)
          t.step('write', `${word}· goes into the buffer. ${k ? 'The screen does not change.' : 'The screen shows nothing yet.'}`)
        }
      })
      show(0)
      const cut = out.trimEnd().replaceAll(' ', '·')
      const all = (out + held).trimEnd().replaceAll(' ', '·')
      t.ask({ q: 'If the program ended here, what would the screen show?', answer: out ? cut : 'nothing', wrong: [all, out ? 'nothing' : ws[0]], why: 'What still waits in the buffer is lost when the program ends.' })
      out += held
      held = ''
      show(0)
      O.set(0, 0, all)
      t.print(out.trimEnd())
      t.step('flush', 'Flush passes on what is left. Now nothing waits any more.')
    }, { snug: true })
  },
}

/* ───────────── A date after a pattern ───────────── */

const PIECES: [string, string, string][] = [
  ['2006', '2026', 'the year'],
  ['Jan', 'Mar', 'the month, in letters'],
  ['Mon', 'Sat', 'the day of the week'],
  ['01', '03', 'the month'],
  ['02', '07', 'the day'],
  ['15', '09', 'the hour'],
  ['04', '05', 'the minute'],
  ['05', '08', 'the second'],
  ['06', '26', 'the year, two digits'],
]

export const layout: Algorithm = {
  id: 'pl-go-da-layout',
  title: 'A date, written after an example',
  blurb: 'Go has no YYYY. You write how one certain moment would look: 2 January 2006, 15:04:05.',
  legend: { active: 'found in the pattern', done: 'written' },
  inputs: [{ name: 'l', label: 'Pattern', type: 'string', default: '02.01.2006', hint: 'like 15:04, 2006-01-02 or DD.MM' }],
  random: () => ({ l: pick(['02.01.2006', '15:04', '2006-01-02', '02 Jan 06', 'DD.MM', 'Mon 15:04']) }),
  code: {},
  run: (inp) => {
    const l = typed(inp.l, /^((2006|Jan|Mon|01|02|15|04|05|06|D+|M+(?!on)|Y+)|[.:/ -])+$/, 'Use the pieces 2006, Jan, Mon, 01, 02, 15, 04, 05, 06, or D, M, Y, with signs between.')
    const cut = l.match(/2006|Jan|Mon|01|02|15|04|05|06|D+|M+|Y+|[.:/ -]/g) ?? []
    if (cut.length > 5) throw new Error('Use at most three pieces, with one sign between.')
    return trace((t) => {
      const G = t.grid('g', [cut.map(seen), cut.map(() => '')], { rowLabels: ['asks', 'gives'], colLabels: cut.map(() => ''), dense: true })
      t.step('start', 'The moment is 7 March 2026, 9:05 and 8 seconds, a Saturday.')
      const words = cut.flatMap((c, i) => (/[A-Z0-9]/i.test(c) ? [i] : []))
      const gives = (c: string) => PIECES.find(([p]) => p === c)?.[1] ?? c
      words.forEach((i, k) => {
        const c = cut[i]
        const hit = PIECES.find(([p]) => p === c)
        if (k === words.length - 1) {
          const others = PIECES.filter(([p]) => p !== c && p.length === c.length).map(([, v]) => v).filter((v) => v !== gives(c))
          t.ask({ q: `What does ${c} give?`, answer: gives(c), wrong: hit ? [c, others[0] ?? '26'] : ['07', 'an error'], why: hit ? `${c} is ${hit[2]} of the example moment, so it stands for ${hit[2]}.` : 'Go knows no such piece, so it stays as it is.' })
        }
        G.clear()
        for (let q = 0; q < i; q++) {
          G.set(1, q, seen(gives(cut[q])))
          G.role(1, q, 'done')
        }
        G.set(1, i, gives(c))
        G.role(0, i, 'active')
        t.step('piece', hit ? `${c} stands for ${hit[2]}: ${hit[1]}.` : `${c} means nothing to Go. It is copied, letter by letter.`)
      })
      G.clear()
      cut.forEach((c, i) => { G.set(1, i, seen(gives(c))) })
      t.print(cut.map(gives).join(''))
      t.step('after', 'All other signs are copied as they are. The numbers to remember are 1 2 3 4 5 6.')
    }, { snug: true })
  },
}

/* ───────────── Out: a record becomes JSON ───────────── */

export const marshal: Algorithm = {
  id: 'pl-go-da-marshal',
  title: 'A record becomes JSON',
  blurb: 'Marshal walks through the fields. Only a field with a capital letter goes out, under the name in its tag.',
  legend: { active: 'looked at now', removed: 'stays inside' },
  inputs: [
    { name: 'n', label: 'Name', type: 'string', default: 'asha', hint: 'up to 6 letters' },
    { name: 'a', label: 'Age', type: 'number', default: '0', min: 0, max: 99 },
  ],
  random: () => ({ n: pick(['asha', 'ravi', 'mina']), a: String(pick([0, 11, 30])) }),
  code: {},
  run: (inp) => {
    const n = typed(inp.n, /^[a-z]{1,6}$/i, 'Type 1 to 6 letters.')
    const a = Number(typed(inp.a, /^\d{1,2}$/, 'Type a whole number from 0 to 99.'))
    return trace((t) => {
      const G = t.grid('g', [[n, '–'], [a, '–'], [1234, '–']], { rowLabels: ['Name', 'Age', 'pin'], colLabels: ['value', 'in JSON'], dense: true })
      t.step('start', 'Three fields. Two have a tag.')
      const q = `"name":"${n}"`
      G.set(0, 1, q)
      G.role(0, 1, 'active')
      t.step('name', 'Name has a capital letter, so it goes out. Its tag says: call it name.')
      G.clear().set(1, 1, a ? `"age":${a}` : 'left out')
      G.role(1, 1, a ? 'active' : 'removed')
      t.step('age', a ? `Age goes out as age. omitempty does nothing here, because ${a} is not 0.` : 'The tag says omitempty, and 0 counts as empty. So age is left out.')
      t.ask({ q: 'pin begins with a small letter. What happens?', answer: 'it stays inside', wrong: ['it goes out as "pin"', 'an error'], why: 'The package json cannot see a field with a small first letter.' })
      G.clear().set(2, 1, 'not seen')
      G.role(2, 1, 'removed')
      t.step('pin', 'pin belongs to your package only. json cannot even see it, and gives no error.')
      G.clear()
      t.print(`{${q}${a ? `,"age":${a}` : ''}}`)
      t.step('after', a ? 'Try the age 0.' : 'A short text, ready to be sent. Try another age.')
    }, { snug: true })
  },
}

/* ───────────── Back in ───────────── */

export const unmarshal: Algorithm = {
  id: 'pl-go-da-unmarshal',
  title: 'JSON finds its fields',
  blurb: 'Unmarshal takes each name in the JSON and looks for the field that fits.',
  legend: { active: 'read now', write: 'filled', removed: 'no place for it' },
  inputs: [{ name: 'p', label: 'Points in the JSON', type: 'string', default: '12', hint: 'like 12, or "12" with quotes' }],
  random: () => ({ p: pick(['12', '"12"', '7', '0']) }),
  code: {},
  run: (inp) => {
    const p = typed(inp.p, /^(\d{1,3}|"\d{1,3}")$/, 'Type a number such as 12, or the same in quotes: "12".')
    const text = p.startsWith('"')
    if (/^0\d/.test(p)) throw new Error('In JSON a number does not begin with 0.')
    return trace((t) => {
      const J = t.grid('j', [['"team"', '"red"'], ['"points"', p]], { rowLabels: ['', ''], colLabels: ['name', 'value'] })
      const F = t.grid('f', [['0'], ['1'], ['""']], { rowLabels: ['Points', 'Level', 'Name'], colLabels: ['p'] })
      t.step('start', 'p is a record. Its Level is 1 already.')
      J.role(0, 0, 'active')
      t.step('decode', 'team: p has no such field. It is skipped, without an error.')
      J.clear().role(1, 0, 'active')
      t.ask(text
        ? { q: `Points is an int, and the JSON has ${p}. What now?`, answer: 'an error', wrong: ['Points becomes 12', 'it is skipped quietly'], why: 'A text in quotes is never turned into a number by itself.' }
        : { q: 'The JSON says points, the field is called Points. Do they match?', answer: 'yes', wrong: ['no', 'only with a tag'], why: 'Without a tag, small and capital letters do not matter.' })
      if (!text) F.set(0, 0, p)
      J.clear()
      F.role(0, 0, text ? 'removed' : 'write')
      t.step('decode', text ? `${p} is a text, and Points is an int. Points stays 0, and err says so.` : `points fits Points: ${p} goes in.`)
      J.clear()
      F.clear().role(1, 0, 'active')
      t.step('decode', 'Level and Name are not in the JSON. They keep what they had: 1 and "".')
      F.clear()
      t.print(`${text ? 0 : p} 1 ${!text}`)
      t.step('after', text ? 'The record looks fine. Only err tells that something went wrong.' : 'err is nil, though two fields got nothing. Check them yourself.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, reader, writer, layout, marshal, unmarshal]
