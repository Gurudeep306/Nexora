import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Enums count, declarations are read from the name outwards, a union keeps
 * several types in one place, and a tag says which one is in there.
 */

const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]

/* ───────────── An enum counts ───────────── */

export const enums: Algorithm = {
  id: 'pl-c-uni-enum',
  title: 'Names that count for you',
  blurb: 'Each name gets the number of the one before it, plus one.',
  legend: { active: 'numbered now' },
  inputs: [{ name: 's', label: 'Names', type: 'string', default: 'LOW, MID = 5, HIGH', hint: 'two to four names; a number may follow with =' }],
  random: () => ({ s: pick(['LOW, MID = 5, HIGH', 'RED, GREEN, BLUE', 'MON = 1, TUE, WED', 'OK, WARN = 10, BAD']) }),
  code: {},
  run: (inp) => {
    let r: (readonly [string, string | undefined])[] = String(inp.s ?? '').split(',').map((x) => x.match(/^\s*([A-Za-z_]\w{0,5})\w*\s*(?:=\s*(\d{1,3}))?\s*$/)).filter((x): x is RegExpMatchArray => !!x).slice(0, 4).map((m) => [m[1], m[2]] as const)
    if (r.length < 2) r = [['LOW', undefined], ['MID', '5'], ['HIGH', undefined]]
    return trace((t) => {
      const G = t.grid('g', r.map((x) => [x[0], '']), { colLabels: ['name', 'number'] })
      t.step('start', 'An enum is a list of names. The compiler gives each one a number.')
      let v = -1
      r.forEach(([n, set], i) => {
        if (i === r.length - 1) t.ask({ q: `Which number does ${n} get?`, answer: String(set ?? v + 1), wrong: [set ? v + 1 : i, i + 1, v + 2].map(String).filter((x, k, a) => x !== String(set ?? v + 1) && a.indexOf(x) === k).slice(0, 2), why: set ? 'It is written there.' : `One more than ${r[i - 1][0]}.` })
        G.clear().role(i, 1, 'active')
        const old = v
        v = set ? Number(set) : v + 1
        G.set(i, 1, v)
        t.step('name', set ? `${n} is told: ${v}.` : i ? `${n} says nothing, so it gets ${old} + 1.` : `The first one gets 0.`)
      })
      G.clear()
      t.step('after', 'In the program the names are just these ints. You write the name, and it reads well.')
    }, { snug: true })
  },
}

/* ───────────── Read a declaration ───────────── */

const DECL = ['int *a[3]', 'int (*a)[3]', 'int (*a)(int)', 'int *a(int)']

export const read: Algorithm = {
  id: 'pl-c-uni-read',
  title: 'Start at the name',
  blurb: 'Look right first, then left. Brackets hold you back.',
  legend: { active: 'read now', done: 'read' },
  inputs: [{ name: 's', label: 'Declaration', type: 'string', default: 'int *a[3]', hint: 'int *a[3], int (*a)[3], int (*a)(int) or int *a(int)' }],
  random: () => ({ s: pick(DECL) }),
  code: {},
  run: (inp) => {
    const clean = (x: string) => x.replace(/[\s;]/g, '')
    const s = DECL.find((x) => clean(x) === clean(String(inp.s ?? ''))) ?? DECL[0]
    const k = s.match(/int|\(int\)|\[3\]|[*()a]/g)!
    const name = k.indexOf('a')
    const right: Record<string, string> = { '[3]': 'an array of 3', '(int)': 'a function that takes an int and gives' }
    return trace((t) => {
      const A = t.array('d', k, { label: 'the declaration', index: false })
      const W = t.array('w', ['a is …'], { label: 'in words', index: false })
      const seen = new Set([name])
      const look = (i: number[], w: string, id: string, note: string) => {
        A.clear()
        for (const x of seen) A.role(x, 'done')
        for (const x of i) A.role(x, 'active')
        i.forEach((x) => seen.add(x))
        W.set(0, w)
        t.step(id, note)
      }
      look([name], 'a is …', 'name', 'Find the name.')
      const held = s.includes('(*a)')
      const last = k[k.length - 1]
      const first = held ? 'a pointer' : last === '[3]' ? 'an array' : 'a function'
      t.ask({ q: 'What is a, first of all?', answer: first, wrong: ['a pointer', 'an array', 'a function'].filter((x) => x !== first), why: held ? 'The brackets keep the star with the name.' : 'Right comes before left, and nothing is in the way.' })
      if (held) {
        look([name - 2, name - 1, name + 1], 'a pointer to', 'star', 'On the right a bracket closes. So stay inside, and look left: a star.')
        look([k.length - 1], right[last], 'right', last === '[3]' ? 'Out of the brackets, and right again: an array of 3.' : 'Out of the brackets, and right again: a function that takes an int.')
      } else {
        look([k.length - 1], right[last], 'right', last === '[3]' ? 'Look right: an array of 3.' : 'Look right: a function that takes an int.')
        look([name - 1], last === '[3]' ? 'pointers to' : 'a pointer to', 'star', 'Now left: a star.')
      }
      look([0], 'int', 'type', 'And what is left over: int.')
      A.clear()
      const all = { [DECL[0]]: 'an array of 3 int pointers', [DECL[1]]: 'a pointer to an array of 3 ints', [DECL[2]]: 'a pointer to a function', [DECL[3]]: 'a function, gives an int *' }[s]!
      W.set(0, all)
      t.step('after', 'Give such a type a name with typedef, and nobody has to read it twice.')
    }, { snug: true })
  },
}

/* ───────────── One place, two views ───────────── */

export const bytes: Algorithm = {
  id: 'pl-c-uni-bytes',
  title: 'Two names for the same four bytes',
  blurb: 'n sees one int. c sees four single bytes.',
  legend: { write: 'written now', active: 'seen through it' },
  inputs: [
    { name: 'n', label: 'n', type: 'number', default: '300', min: 0, max: 100000 },
    { name: 'b', label: 'then c[0]', type: 'number', default: '1', min: 0, max: 255 },
  ],
  random: () => ({ n: String(rint(256, 70000)), b: String(rint(0, 255)) }),
  code: {},
  run: (inp) => {
    const clamp = (v: unknown, d: number, hi: number) => Math.max(0, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
    const n = clamp(inp.n, 300, 100000)
    const b = clamp(inp.b, 1, 255)
    const c = [n & 255, (n >> 8) & 255, (n >> 16) & 255, 0]
    const m = n - c[0] + b
    return trace((t) => {
      const N = t.array('n', [''], { label: 'n', index: false })
      const C = t.array('c', ['', '', '', ''], { label: 'c' })
      t.step('start', 'All fields of a union start at the same byte. Together they need 4, not 8.')
      N.set(0, n)
      N.role(0, 'write')
      t.step('n', `n = ${n} fills all four bytes.`)
      t.ask({ q: `256 fits into ${n} ${c[1] + c[2] * 256} ${c[1] + c[2] * 256 === 1 ? 'time' : 'times'}. What is c[0]?`, answer: String(c[0]), wrong: [n > 255 ? 255 : n + 1, 0, c[0] + 1].filter((x, i, a) => x !== c[0] && a.indexOf(x) === i).slice(0, 2).map(String), why: 'The first byte holds what is left over. Most computers put it first.' })
      N.clear()
      c.forEach((x, i) => {
        C.set(i, x)
        C.role(i, 'active')
      })
      t.step('c', `Read as bytes: ${c[0]} + ${c[1]} × 256${c[2] ? ` + ${c[2]} × 65536` : ''} is ${n}.`)
      C.clear()
      C.set(0, b)
      C.role(0, 'write')
      N.set(0, m)
      t.step('write', `c[0] = ${b} changes one byte, and with it n.`)
      C.clear()
      N.role(0, 'active')
      t.print(String(m))
      t.step('after', `n is ${m} now. There was only ever one place.`)
    }, { snug: true })
  },
}

/* ───────────── A tag ───────────── */

export const tag: Algorithm = {
  id: 'pl-c-uni-tag',
  title: 'The tag says what is inside',
  blurb: 'Each value carries a kind. Look at it first, then at the union.',
  legend: { compare: 'looked at first', active: 'then used' },
  inputs: [{ name: 's', label: 'Values', type: 'string', default: '42 tea 7', hint: 'one to four numbers or short words' }],
  random: () => ({ s: pick(['42 tea 7', 'asha 20', 'pen 10 cap 90', '1 2 go']) }),
  code: {},
  run: (inp) => {
    let w = String(inp.s ?? '').replace(/["\\]/g, '').split(/[\s,]+/).filter(Boolean).slice(0, 4).map((x) => x.slice(0, 5))
    if (!w.length) w = ['42', 'tea', '7']
    const isNum = (x: string) => /^\d+$/.test(x)
    return trace((t) => {
      const G = t.grid('g', w.map((x) => [isNum(x) ? 'NUMBER' : 'TEXT', x]), { colLabels: ['kind', 'the union'], rowLabels: w.map((_, i) => `v[${i}]`) })
      t.step('start', 'The union has room for a number or a text. Only kind knows which it is.')
      w.forEach((x, i) => {
        G.clear().role(i, 0, 'compare')
        t.step('look', `v[${i}] is a ${isNum(x) ? 'NUMBER' : 'TEXT'}.`)
        if (i === 0) t.ask({ q: 'Which field may be read now?', answer: isNum(x) ? 'v.n' : 'v.s', wrong: [isNum(x) ? 'v.s' : 'v.n', 'both'], why: 'Only the one that was written last. The kind tells you.' })
        G.clear().role(i, 1, 'active')
        t.print(x)
        t.step(isNum(x) ? 'num' : 'text', isNum(x) ? `So read it as an int: ${x}.` : `So read it as a text: ${x}.`)
      })
      G.clear()
      t.step('after', 'Set the kind whenever you set the value, and you can always tell.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, enums, read, bytes, tag]
