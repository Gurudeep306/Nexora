import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed } from '../own'
import { stories } from './stories'

/*
 * Text: letters made of bytes, strings.Cut with its three results, a parse
 * that can fail in two ways, and what a format does to each value.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── Bytes and letters ───────────── */

export const runes: Algorithm = {
  id: 'pl-go-tx-runes',
  title: 'Letters made of bytes',
  blurb: 'A Go text is a row of bytes. range puts them together into letters again.',
  legend: { active: 'this letter', done: 'read' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'café', hint: 'up to 7 bytes, like né or नम' }],
  random: () => ({ s: pick(['café', 'été', 'über', 'नम', 'tea', '5 €']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[^\s"\\]([^"\\]*[^\s"\\])?$/u, 'Type a short text, without quotes.')
    const enc = new TextEncoder()
    const all = [...s].map((c) => ({ c, b: [...enc.encode(c)] }))
    const total = all.reduce((n, x) => n + x.b.length, 0)
    if (total > 7) throw new Error(`This text has ${total} bytes. Type one with at most 7.`)
    return trace((t) => {
      const G = t.grid('g', [all.flatMap((x) => x.b.map((_, i) => (i ? '' : x.c))), all.flatMap((x) => x.b.map((b) => b.toString(16)))], {
        rowLabels: ['letter', 'byte'],
        colLabels: Array.from({ length: total }, (_, i) => String(i)),
        dense: true,
      })
      t.step('start', 'Each letter has one byte or more. The numbers above are places.')
      t.ask({ q: 'What is len(s)?', answer: String(total), wrong: total === all.length ? [String(total + 1), String(total - 1 || 3)] : [String(all.length), String(total + 1)], why: total === all.length ? 'Every letter here has one byte.' : 'len counts bytes, not letters.' })
      t.print(String(total))
      t.step('len', `${total} bytes, ${all.length} letter${all.length === 1 ? '' : 's'}.`)
      let at = 0
      for (const { c, b } of all) {
        G.clear()
        for (let k = 0; k < at; k++) G.role(1, k, 'done')
        for (let k = 0; k < b.length; k++) G.role(1, at + k, 'done')
        G.role(0, at, 'active')
        t.print(`${at} ${c}`)
        t.step('rune', b.length === 1 ? `Place ${at}: ${c === ' ' ? 'a space' : c}, one byte.` : `Place ${at}: ${c}, put together from ${b.length} bytes. The next letter is ${b.length} places on.`)
        at += b.length
      }
      G.clear()
      t.step('after', total === all.length ? 'With one byte each, places and letters agree. Try é.' : 'range jumps from letter to letter. s[i] would give a single byte.')
    }, { snug: true })
  },
}

/* ───────────── Cut ───────────── */

export const cut: Algorithm = {
  id: 'pl-go-tx-cut',
  title: 'One cut, three results',
  blurb: 'strings.Cut looks for the first separator and gives back what is before it and after it.',
  legend: { active: 'looked at now', window: 'before', done: 'after' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'pin=2=0', hint: 'up to 9 characters, with = or without' }],
  random: () => ({ s: pick(['pin=2=0', 'a=b', 'help', '=x', 'n=']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[a-z0-9=]{1,9}$/i, 'Type 1 to 9 letters, digits or = signs.')
    const at = s.indexOf('=')
    const before = at < 0 ? s : s.slice(0, at)
    const after = at < 0 ? '' : s.slice(at + 1)
    return trace((t) => {
      const A = t.array('s', [...s], { label: 's', dense: true })
      const G = t.grid('r', [['–'], ['–'], ['–']], { rowLabels: ['k', 'v', 'ok'], colLabels: [''] })
      t.step('start', 'Where is the first = sign?')
      const last = at < 0 ? s.length - 1 : at
      for (let i = 0; i <= last; i++) {
        A.clear().role(i, 'active')
        t.step('look', i === at ? `Place ${i}: here it is.` : `Place ${i}: ${s[i]}, not the sign.`)
      }
      A.clear()
      const q = (x: string) => `"${x}"`
      t.ask({ q: at < 0 ? 'There is no = at all. What is k?' : 'What does v get?', answer: at < 0 ? q(s) : q(after), wrong: at < 0 ? ['""', 'an error'] : [q(before), q(s.slice(at))], why: at < 0 ? 'Without a cut, the whole text is “before”.' : 'Everything after the first sign, other signs included.' })
      if (at > 0) A.range([{ from: 0, to: at - 1, role: 'window' }])
      else if (at < 0) A.range([{ from: 0, to: s.length - 1, role: 'window' }])
      for (let i = at < 0 ? s.length : at + 1; i < s.length; i++) A.role(i, 'done')
      if (at >= 0) A.role(at, 'dim')
      G.set(0, 0, q(before))
      G.set(1, 0, q(after))
      G.set(2, 0, String(at >= 0))
      t.step('cut', at < 0 ? 'No sign: k is the whole text, v is empty, and ok is false.' : `k is what stands before it, v what comes after. The sign itself is gone.`)
      t.print(`${q(before)} ${q(after)} ${at >= 0}`)
      t.step('after', at < 0 ? 'ok tells you that this line had no value.' : 'One call instead of a search and two slices.')
    }, { snug: true })
  },
}

/* ───────────── A parse that can fail ───────────── */

export const parse: Algorithm = {
  id: 'pl-go-tx-parse',
  title: 'From text to number, digit by digit',
  blurb: 'ParseInt reads into 8 bits here, so the largest number is 127. It can fail in two ways.',
  legend: { active: 'read now', done: 'used', removed: 'stops here' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: '200', hint: 'like 42, 200 or 1x' }],
  random: () => ({ s: pick(['42', '200', '1x', '127', '9o', '128']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[a-z0-9]{1,5}$/i, 'Type 1 to 5 letters or digits.')
    return trace((t) => {
      const A = t.array('s', [...s], { label: 'text', index: false })
      const N = t.array('n', [0], { label: 'n, at most 127', index: false })
      t.step('start', 'Nothing read yet, so n is 0.')
      let n = 0
      let bad: 'syntax' | 'range' | null = null
      let asked = false
      const ask = (i: number) => {
        if (asked || (i !== s.length - 1 && /^\d$/.test(s[i]) && n * 10 + Number(s[i]) <= 127)) return
        asked = true
        const isNum = /^\d$/.test(s[i])
        const next = isNum ? n * 10 + Number(s[i]) : -1
        const good = isNum && next <= 127
        t.ask({ q: `n is ${n}, and next comes ${s[i]}.`, answer: good ? `n is ${next}` : 'an error', wrong: [good ? 'an error' : isNum ? `n is ${next}` : 'it is skipped', isNum ? `n is ${n + Number(s[i])}` : `n stays ${n}`], why: good ? 'Ten times the old n, plus the digit.' : isNum ? `${next} does not fit into 8 bits.` : 'A letter is not a digit, and nothing is skipped.' })
      }
      for (let i = 0; i < s.length && !bad; i++) {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        ask(i)
        if (!/^\d$/.test(s[i])) {
          bad = 'syntax'
          A.role(i, 'removed')
          N.set(0, 0)
          t.step('stop', `${s[i]} is not a digit. The result is 0, and err says: invalid syntax.`)
        } else if (n * 10 + Number(s[i]) > 127) {
          bad = 'range'
          A.role(i, 'removed')
          const next = n * 10 + Number(s[i])
          n = 127
          N.set(0, 127)
          t.step('stop', `${next} is too large. The result is the largest that fits, 127, and err says: out of range.`)
        } else {
          n = n * 10 + Number(s[i])
          A.role(i, 'active')
          N.set(0, n)
          t.step('digit', i ? `Ten times the old n, plus ${s[i]}: ${n}.` : `The first digit: n is ${n}.`)
        }
      }
      if (bad === 'syntax') n = 0
      A.clear()
      t.print(`${n} ${bad ? 'false' : 'true'}`)
      t.step('after', bad ? `${n} looks like a good number. Only err tells that it is not.` : 'All digits read, and err is nil.')
    }, { snug: true })
  },
}

/* ───────────── A format at work ───────────── */

export const verbs: Algorithm = {
  id: 'pl-go-tx-verbs',
  title: 'One verb for each value',
  blurb: 'Printf goes through the format. Each % takes the next value and gives it a shape. A dot stands for a space.',
  legend: { active: 'at work now' },
  inputs: [
    { name: 'w', label: 'Name', type: 'string', default: 'tea', hint: 'up to 8 letters' },
    { name: 'p', label: 'Price', type: 'string', default: '4.5', hint: 'like 4.5 or 120.0' },
  ],
  random: () => ({ w: pick(['tea', 'rice', 'biscuits', 'egg']), p: pick(['4.5', '12.25', '120.0', '0.999']) }),
  code: {},
  run: (inp) => {
    const w = typed(inp.w, /^[a-z]{1,8}$/i, 'Type 1 to 8 letters.')
    const p = typed(inp.p, /^\d{1,4}\.\d{1,3}$/, 'Type a price with a point, such as 4.5 or 120.0. A whole 120 is an int, and %f does not take that.')
    const a = w.padEnd(6)
    // toFixed on the exact decimal text would round as Go does for these short numbers.
    const b = Number(p).toFixed(2).padStart(7)
    const dots = (x: string) => x.replaceAll(' ', '·')
    return trace((t) => {
      const G = t.grid('g', [['%-6s', w, ''], ['%7.2f', p, ''], ['%03d', '7', '']], { rowLabels: ['1st', '2nd', '3rd'], colLabels: ['verb', 'value', 'gives'] })
      t.step('start', 'Three verbs in the format, three values behind it.')
      G.role(0, 2, 'active').set(0, 2, dots(a))
      t.step('s', w.length >= 6 ? `6 is the least width, not the most. ${w} is not cut.` : `At least 6 wide. The minus puts the text on the left, and spaces fill up the rest.`)
      t.ask({ q: `%7.2f gets ${p}. What comes out?`, answer: dots(b), wrong: [dots(p.padStart(7)), dots(Number(p).toFixed(2).padEnd(7))], why: 'Two digits after the point, 7 wide in all, on the right.' })
      G.clear().set(1, 2, dots(b))
      G.role(1, 2, 'active')
      t.step('f', `.2 means two digits after the point. 7 is the whole width, with the point.`)
      G.clear().set(2, 2, '007')
      G.role(2, 2, 'active')
      t.step('d', 'The 0 before the width fills up with zeros, not spaces.')
      G.clear()
      t.print(`${a}|${b}|007`)
      t.step('after', 'The | signs are no verbs, so they come out as they are.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, runes, cut, parse, verbs]
