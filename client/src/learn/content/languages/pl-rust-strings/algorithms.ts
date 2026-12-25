import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed } from '../own'
import { stories } from './stories'

/*
 * String and &str: who owns the letters, how letters become bytes, building a
 * text in one buffer, and taking a line apart.
 */

const one = (all: string[]) => all[rint(0, all.length - 1)]
const word = (v: unknown) => typed(v, /^[A-Za-z]{2,4}$/, 'Type a word of 2 to 4 letters, a to z.')
const q = (s: string) => `"${s}"`

/* ───────────── Who has the letters? ───────────── */

export const owned: Algorithm = {
  id: 'pl-rust-str-owned',
  title: 'Who has the letters?',
  blurb: 'A String has a block of its own. A &str says where to look, and how far.',
  legend: { active: 'new', window: 'what w sees' },
  inputs: [
    { name: 'a', label: 'First word', type: 'string', default: 'good', hint: '2 to 4 letters' },
    { name: 'b', label: 'Second word', type: 'string', default: 'day', hint: '2 to 4 letters' },
  ],
  random: () => ({ a: one(['good', 'red', 'hot', 'my']), b: one(['day', 'tea', 'rice', 'om']) }),
  code: {},
  run: (inp) => {
    const a = word(inp.a)
    const b = word(inp.b)
    const text = [...`${a} ${b}`]
    const from = a.length + 1
    return trace((t) => {
      const H = t.array('heap', text, { label: 'heap', dense: true, index: false })
      const G = t.grid('g', [[500, text.length, text.length], [' ', ' ', ' '], [' ', ' ', ' ']], { rowLabels: ['s', 'w', 't'], colLabels: ['address', 'len', 'room'] })
      const row = (r: number, address: number, len: number) => {
        G.clear()
        G.set(r, 0, address)
        G.set(r, 1, len)
        G.set(r, 2, '–')
        G.role(r, 0, 'active')
      }
      G.role(0, 0, 'active')
      t.step('own', 's owns a block on the heap. It knows where, how long, and how much room there is.')
      t.ask({ q: `How many letters does &s[${from}..] copy?`, answer: 'None', wrong: [String(b.length), String(text.length)], why: 'A &str is only an address and a length.' })
      row(1, 500 + from, b.length)
      H.range([{ from, to: text.length - 1, role: 'window', label: 'w' }])
      t.step('look', `w looks into the same block: ${b.length} letters from address ${500 + from} on.`)
      t.print(b)
      t.step('read', 'It has no room of its own, so nothing can be added to it.')
      row(2, 90, 3)
      H.range([])
      t.step('file', 't leads to a text inside the program file. That is a &str too.')
      G.clear()
      t.step('after', 'So &str reads any text, wherever it is. String is for a text you keep or change.')
    }, { snug: true })
  },
}

/* ───────────── Letters and bytes ───────────── */

const size = (c: string) => new TextEncoder().encode(c).length

export const utf8: Algorithm = {
  id: 'pl-rust-str-utf8',
  title: 'Letters and bytes',
  blurb: 'Every text is kept in UTF-8. One letter takes 1 to 4 bytes.',
  legend: { window: 'one letter', removed: 'cut here' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'aé₹', hint: 'one of them not plain: é, ₹' }],
  random: () => ({ s: one(['aé₹', '₹5', 'né', 'oñ1', 'य5']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[^\s"\\\p{M}\u200d]{2,4}$/u, 'Type 2 to 4 letters.')
    const letters = [...s]
    const bytes = [...new TextEncoder().encode(s)]
    if (bytes.length === letters.length || bytes.length > 8) throw new Error('Type 2 to 4 letters, one or two of them not plain, such as é or ₹.')
    return trace((t) => {
      const B = t.array('b', bytes.map((x) => x.toString(16).toUpperCase()), { label: `bytes of ${s}`, dense: true })
      t.step('make', `${letters.length} letters. This is how they lie in memory.`)
      t.print(String(bytes.length))
      t.step('len', 'len counts bytes, not letters.')
      let at = 0
      const cut = letters.findIndex((c) => size(c) > 1)
      let bad = 0
      letters.forEach((c, i) => {
        if (i === cut) bad = at + 1
        B.range([{ from: at, to: at + size(c) - 1, role: 'window', label: c }])
        t.print(c)
        t.step('chars', `${c} takes ${size(c)} byte${size(c) === 1 ? '' : 's'}.`)
        at += size(c)
      })
      B.range([])
      t.ask({ q: `What does &s[..${bad}] do?`, answer: 'It panics', wrong: ['It gives a broken letter', 'It gives the whole letter'], why: `Place ${bad} is in the middle of ${letters[cut]}.` })
      B.role(bad, 'removed')
      t.step('cut', `A cut before byte ${bad} would split ${letters[cut]}. Rust stops the program instead.`)
      B.clear()
      t.step('after', 'To count or pick letters, go through chars(). There is no s[0].')
    }, { snug: true })
  },
}

/* ───────────── One buffer that grows ───────────── */

export const build: Algorithm = {
  id: 'pl-rust-str-build',
  title: 'Building a text',
  blurb: 'Adding to a String, joining with +, and format!.',
  legend: { active: 'now', dim: 'moved away' },
  inputs: [{ name: 'w', label: 'Word', type: 'string', default: 'tea', hint: '2 to 4 letters' }],
  random: () => ({ w: one(['tea', 'rice', 'om', 'milk']) }),
  code: {},
  run: (inp) => {
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('h', 'heap', [q(w)]).ref('s', 'h').role('s', 'active')
      t.step('make', 's owns a text.')
      S.clear().put('h', 0, q(`${w}s`))
      t.step('push', 'push adds one letter to its end, in the same block if there is room.')
      S.clear().put('h', 0, q(`${w}s, hot`))
      t.step('str', 'push_str adds a whole &str.')
      t.ask({ q: 'let t = s + "!"; What about s after that?', answer: 'It is moved away', wrong: ['It is unchanged', 'It has the ! too'], why: '+ takes s, adds to its block, and hands it to t.' })
      S.clear().put('h', 0, q(`${w}s, hot!`), 'pick').ref('t', 'h').role('t', 'active').set('s', '–').role('s', 'dim')
      t.step('plus', 'No new block: the text of s was used, and now belongs to t.')
      S.clear().forget('s').object('g', 'heap', [q(`2 ${w}s, hot!`)]).ref('f', 'g').role('f', 'active')
      t.step('format', 'format! only looks, and builds a new text. t is still there.')
      S.clear()
      t.print(`2 ${w}s, hot!`)
      t.step('after', 'push_str for a loop, format! for everything with values in it.')
    }, { snug: true })
  },
}

/* ───────────── Taking a line apart ───────────── */

export const apart: Algorithm = {
  id: 'pl-rust-str-apart',
  title: 'Taking a line apart',
  blurb: 'Split at the commas, cut off the spaces, then try to read a number.',
  legend: { active: 'now', done: 'read', dim: 'not a number' },
  inputs: [{ name: 'l', label: 'Line', type: 'string', default: '8, x7, 40', hint: 'three parts with commas' }],
  random: () => ({ l: one(['8, x7, 40', '12, 5, om', 'tea, 3, 9', '1, 2, 3k']) }),
  code: {},
  run: (inp) => {
    const line = typed(inp.l, /^[\w -]{1,4},[\w -]{1,4},[\w -]{1,4}$/, 'Type three parts with commas between them, each up to 4 letters.')
    const parts = line.split(',')
    const read = (p: string) => (/^[+-]?\d+$/.test(p.trim()) ? Number(p.trim()) : null)
    const show = (p: string) => (read(p) === null ? 'Err(…)' : `Ok(${read(p)})`)
    return trace((t) => {
      const G = t.grid('g', parts.map(() => [' ', ' ', ' ']), { colLabels: ['part', 'trim', 'parse'] })
      let sum = 0
      t.step('line', `The line is ${q(line)}.`, { sum })
      parts.forEach((p, i) => {
        G.set(i, 0, q(p))
        G.role(i, 0, 'active')
        t.step('split', p.startsWith(' ') ? 'The part up to the next comma. The space is still in it.' : 'The part up to the comma.', { sum })
        G.keep('done', 'dim')
        if (i === 2) t.ask({ q: `What does parse make of ${q(p.trim())}?`, answer: show(p), wrong: read(p) === null ? ['0', 'A crash'] : [String(read(p)), 'Err(…)'], why: read(p) === null ? 'It says so with an Err, and you decide what to do.' : 'The number comes wrapped, since it could have failed.' })
        G.set(i, 1, q(p.trim()))
        G.set(i, 2, show(p))
        G.role(i, 2, 'active')
        const v = read(p)
        if (v !== null) sum += v
        t.step('parse', v === null ? `${q(p.trim())} is no number, so it is passed over.` : `trim cuts the spaces off, parse reads ${v}.`, { sum })
        G.role(i, 2, v === null ? 'dim' : 'done')
      })
      t.print(String(sum))
      t.step('after', 'split and trim only look at the line. Not one letter was copied.', { sum })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, owned, utf8, build, apart]
