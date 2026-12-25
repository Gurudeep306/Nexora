import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * The number headers of C: four ways to round, what fits into which type,
 * strtol walking over a text, seconds taken apart, and a seed.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const show = (n: number) => String(n === 0 ? 0 : n).replace('-', '−')
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]

/* ───────────── Four ways to round ───────────── */

export const round: Algorithm = {
  id: 'pl-c-num-round',
  title: 'One number, four answers',
  blurb: 'Each function goes its own way to a whole number.',
  legend: { active: 'worked out now' },
  inputs: [{ name: 'x', label: 'x', type: 'string', default: '-2.5', hint: 'like 2.5 or -0.7' }],
  random: () => ({ x: pick(['2.5', '-2.5', '3.2', '-3.8', '0.7', '-0.2']) }),
  code: {},
  run: (inp) => {
    const v = Number(inp.x)
    const x = Number.isFinite(v) ? Math.max(-99, Math.min(99, Math.round(v * 10) / 10)) : -2.5
    const near = Math.sign(x) * Math.round(Math.abs(x))
    return trace((t) => {
      const X = t.array('x', [show(x)], { label: 'x', index: false })
      const G = t.grid('g', [[''], [''], [''], ['']], { rowLabels: ['floor', 'ceil', 'round', '(int)'] })
      t.step('start', `x is ${show(x)}. Which whole number is that?`)
      const put = (r: number, n: number, id: string, note: string) => {
        G.clear().role(r, 0, 'active')
        G.set(r, 0, show(n))
        t.step(id, note)
      }
      const [lo, hi] = [Math.floor(x), Math.ceil(x)]
      const other = lo === hi ? [show(lo - 1), show(lo + 1)] : [show(hi), show(x)]
      t.ask({ q: `What does floor(${show(x)}) give?`, answer: show(lo), wrong: other, why: 'floor always goes down, also below zero.' })
      put(0, lo, 'floor', `floor goes down, to ${show(lo)}.`)
      put(1, hi, 'ceil', `ceil goes up, to ${show(hi)}.`)
      put(2, near, 'round', Math.abs(x % 1) === 0.5 ? `Just in the middle: round goes away from zero, to ${show(near)}.` : `round takes the nearest one, ${show(near)}.`)
      put(3, Math.trunc(x), 'cast', `A cast to int cuts off everything after the point: ${show(Math.trunc(x))}.`)
      G.clear()
      X.clear()
      t.step('after', 'floor, ceil and round still give a double. Only the cast gives an int.')
    }, { snug: true })
  },
}

/* ───────────── What fits ───────────── */

export const fit: Algorithm = {
  id: 'pl-c-num-fit',
  title: 'Does it fit?',
  blurb: 'The same number is put into four types, from small to large.',
  legend: { active: 'fits', removed: 'too big' },
  inputs: [{ name: 'v', label: 'Number', type: 'number', default: '300', min: 0, max: 5000000000 }],
  random: () => ({ v: String(pick([100, 200, 300, 40000, 70000, 3000000000])) }),
  code: {},
  run: (inp) => {
    const v = num(inp.v, 300, 0, 5e9)
    const T = [['int8_t', 8, '127'], ['int16_t', 16, '32767'], ['int32_t', 32, '2147483647'], ['int64_t', 64, '9 × 10¹⁸']] as const
    return trace((t) => {
      const G = t.grid('g', T.map((x) => [x[2], '']), { rowLabels: T.map((x) => x[0]), colLabels: ['largest', 'holds'] })
      t.step('start', `Each type has a largest number. Where does ${v} fit?`)
      T.forEach(([, bits], r) => {
        const got = Number(BigInt.asIntN(bits, BigInt(v)))
        const ok = got === v
        if (r === 0) t.ask({ q: `What does an int8_t hold after = ${v}?`, answer: ok ? String(v) : show(got), wrong: ok ? ['127', 'nothing'] : ['127', String(v)], why: ok ? 'It is not above 127.' : 'It keeps only the lowest 8 bits.' })
        G.clear().role(r, 1, ok ? 'active' : 'removed')
        G.set(r, 1, show(got))
        t.step(`t${r}`, ok ? `${v} fits into ${bits} bits.` : `Too big. Only the lowest ${bits} bits are kept, and they say ${show(got)}.`)
      })
      G.clear()
      t.step('after', 'No error, no message. You have to know the limits, or ask limits.h.')
    }, { snug: true })
  },
}

/* ───────────── strtol ───────────── */

export const tol: Algorithm = {
  id: 'pl-c-num-strtol',
  title: 'How far did it get?',
  blurb: 'strtol reads digits, and tells you where it stopped.',
  legend: { active: 'read now', done: 'part of the number', removed: 'no digit' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: '42kg', hint: 'at most 6 characters' }],
  random: () => ({ s: pick(['42kg', '700', '-15', 'tea', '7up', '3.5']) }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').replace(/["\\\s]/g, '').slice(0, 6) || '42kg'
    return trace((t) => {
      const S = t.array('s', [...s, '\\0'], { label: 's', dense: true, index: false })
      S.ptr('end', 0)
      t.step('start', 'strtol starts at the first character.')
      let i = 0
      let n = 0
      const minus = s[0] === '-' && /\d/.test(s[1] ?? '')
      const val = () => show(minus ? -n : n)
      const paint = () => {
        S.clear()
        for (let k = 0; k < i; k++) S.role(k, 'done')
      }
      if (minus) {
        S.role(0, 'active').ptr('end', 1)
        t.step('read', 'A minus in front is fine.')
        i = 1
      }
      while (/\d/.test(s[i] ?? '')) {
        paint()
        n = n * 10 + Number(s[i])
        S.role(i, 'active').ptr('end', i + 1)
        t.step('read', `${s[i]} is a digit. So far: ${val()}.`, { n: val() })
        i++
      }
      paint()
      const all = i === s.length && i > 0
      if (!all) S.role(i, 'removed')
      t.ask({ q: 'It stops here. What is *end now?', answer: all ? 'the end mark' : `the character ${s[i]}`, wrong: all ? [`the character ${s[i - 1]}`, 'NULL'] : ['the end mark', 'NULL'], why: 'end points to the first character that was not used.' })
      t.step('stop', all ? 'The end mark is no digit. Everything was used.' : `${s[i]} is no digit, so it stops, and leaves end here.`, { n: val() })
      if (all) {
        paint()
        t.print(val())
        t.step('good', 'end is at the end mark: the whole text was a number.', { n: val() })
      } else {
        paint()
        t.print('not a number')
        t.step('bad', i ? `The ${val()} is right, but something is left. You decide if that is an error.` : 'end is still at the start: there was no number at all.', { n: val() })
      }
    }, { snug: true })
  },
}

/* ───────────── Seconds taken apart ───────────── */

export const secs: Algorithm = {
  id: 'pl-c-num-time',
  title: 'From seconds to a clock',
  blurb: 'time() counts the seconds since the start of 1970. gmtime takes them apart like this.',
  legend: { active: 'worked out now' },
  inputs: [{ name: 't', label: 'Seconds since 1970', type: 'number', default: '100000', min: 0, max: 2500000 }],
  random: () => ({ t: String(rint(100, 2500000)) }),
  code: {},
  run: (inp) => {
    const s = num(inp.t, 100000, 0, 2500000)
    const d = Math.floor(s / 86400)
    const r = s % 86400
    const h = Math.floor(r / 3600)
    const m = Math.floor((r % 3600) / 60)
    return trace((t) => {
      const L = t.array('left', [s], { label: 'left', index: false })
      const G = t.grid('g', [['', '', '', '']], { colLabels: ['days', 'hours', 'min', 'sec'] })
      const put = (c: number, v: number, left: number, id: string, note: string) => {
        G.clear().role(0, c, 'active')
        G.set(0, c, v)
        L.set(0, left)
        t.step(id, note)
      }
      t.step('start', `${s} seconds after midnight, 1 January 1970.`)
      put(0, d, r, 'days', `A day has 86400 seconds. ${d} ${d === 1 ? 'day fits' : 'days fit'} in, and ${r} seconds are left.`)
      t.ask({ q: `${r} seconds are left. How many full hours?`, answer: String(h), wrong: [h + 1, Math.floor(r / 60)].filter((x, i, a) => x !== h && a.indexOf(x) === i).concat(h + 2).slice(0, 2).map(String), why: 'An hour has 3600 seconds.' })
      put(1, h, r % 3600, 'hours', `${h} full hours, and ${r % 3600} seconds are left.`)
      put(2, m, r % 60, 'min', `${m} full minutes.`)
      put(3, r % 60, 0, 'sec', `And ${r % 60} seconds.`)
      G.clear()
      t.step('after', `So it is ${d + 1} January 1970, ${[h, m, r % 60].map((x) => String(x).padStart(2, '0')).join(':')} in London.`)
    }, { snug: true })
  },
}

/* ───────────── The seed ───────────── */

export const seed: Algorithm = {
  id: 'pl-c-num-seed',
  title: 'Random, but the same again',
  blurb: 'A tiny rand: each number is worked out from the one before it.',
  legend: { active: 'made now', compare: 'the same as above' },
  inputs: [{ name: 's', label: 'Seed', type: 'number', default: '1', min: 0, max: 15 }],
  random: () => ({ s: String(rint(0, 15)) }),
  code: {},
  run: (inp) => {
    const s = num(inp.s, 1, 0, 15)
    const next = (x: number) => (x * 5 + 3) % 16
    const row: number[] = []
    for (let i = 0, x = s; i < 4; i++) row.push((x = next(x)))
    return trace((t) => {
      const X = t.array('x', [s], { label: 'x', index: false })
      const G = t.grid('g', [['', '', '', ''], ['', '', '', '']], { rowLabels: ['1st run', '2nd run'] })
      t.step('seed', `srand(${s}) sets x to ${s}. Nothing random so far.`)
      row.forEach((v, i) => {
        const old = i ? row[i - 1] : s
        G.clear().role(0, i, 'active')
        G.set(0, i, v)
        X.set(0, v)
        t.step('next', `${old} × 5 + 3 is ${old * 5 + 3}, and the rest by 16 is ${v}.`)
      })
      G.clear()
      X.set(0, s)
      t.step('seed', `The program is started again, with the same seed ${s}.`)
      t.ask({ q: 'What is the first number of the second run?', answer: String(row[0]), wrong: [String(next(row[3]) === row[0] ? (row[0] + 1) % 16 : next(row[3])), 'nobody can know'], why: 'The same seed and the same sum give the same number.' })
      row.forEach((v, i) => G.set(1, i, v))
      for (const r of [0, 1]) G.role(r, 0, 'compare')
      X.set(0, row[3])
      t.step('next', 'The same four numbers again.')
      G.clear()
      t.step('after', 'Useful to find a mistake. For a game, use a new seed: srand(time(NULL)).')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, round, fit, tol, secs, seed]
