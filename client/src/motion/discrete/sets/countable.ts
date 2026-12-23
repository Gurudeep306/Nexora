/* Nexora Motion, discrete: lesson 3.4. Lists of infinite sets, the diagonal, and unions. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { Net, type Places } from '../net/net.ts'

/* ── The grid, walked along its diagonals ────────────────────────────────── */

const D = 5
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** The cells in the order of the walk, [row, column]; diagonal s holds row + column = s. */
export const walkOrder = (diagonals: number) => Array.from({ length: diagonals }, (_, s) => Array.from({ length: s + 1 }, (_, c): [number, number] => [s - c, c]))

export const walk = view<{ kind: 'pairs' | 'fractions'; tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: d.kind === 'pairs' ? 'Your own pair, such as 1 2' : 'Your own fraction, such as 3/2', tries: d.tries, max: 7 }],
  make(d, { w }) {
    const frac = d.kind === 'fractions'
    const p = w.trim().replace(/[()]/g, '').split(/[\s,/]+/).map(Number)
    const low = frac ? 1 : 0
    if (p.length !== 2 || p.some((x) => !Number.isInteger(x) || x < low)) throw new Error(frac ? 'Write a positive fraction such as 3/2.' : 'Write two natural numbers, such as 1 2.')
    const k = frac ? gcd(p[0], p[1]) : 1
    const goal: [number, number] = [p[0] / k - low, p[1] / k - low]
    if (goal[0] + goal[1] >= D) throw new Error(`The grid shows ${D} diagonals. Choose smaller numbers; the walk reaches the others later.`)
    const m = motion({ id: 'sets-walk', eyebrow: 'Countable sets', title: frac ? 'Every positive fraction gets a number' : 'Every pair gets a number' })
    const heads = Array.from({ length: D }, (_, i) => `${i + low}`)
    const g = m.grid('g', heads.map(() => heads.map(() => '')), { rowHeads: heads, colHeads: heads })
    g.s.dense = true
    m.step('An endless grid', frac ? 'Row p, column q holds the fraction p/q. The grid goes on for ever in both directions.' : 'Row i, column j holds the pair (i, j). Going along row 0 first would never end, and row 1 would never come.')
    let at = 0
    for (const diag of walkOrder(D)) {
      m.calm(false)
      const s = diag[0][0]
      let skipped = 0
      for (const [r, c] of diag) {
        if (frac && gcd(r + 1, c + 1) > 1) {
          g.set(r, c, '·').mark(r, c, 'muted')
          skipped++
          continue
        }
        g.set(r, c, `${at++}`).mark(r, c, 'active')
      }
      const here = diag.some(([r, c]) => r === goal[0] && c === goal[1])
      if (here) g.mark(goal[0], goal[1], 'done')
      const name = frac ? `p + q = ${s + 2}` : `i + j = ${s}`
      if (here) {
        m.step(`${frac ? `${goal[0] + 1}/${goal[1] + 1}` : `(${goal[0]}, ${goal[1]})`} gets number ${g.get(...goal)}`, `It stands on the diagonal ${name}. Every ${frac ? 'fraction' : 'pair'} stands on some diagonal, and only finitely many come before it. So the set is countable.`)
        break
      }
      m.step(`Diagonal ${name}: ${diag.length} ${diag.length === 1 ? 'cell' : 'cells'}`, skipped ? 'A dot marks a value that already has a number, such as 2/2 = 1/1. Skip it.' : 'A diagonal is finite. So the finger finishes it and goes on to the next one.')
    }
    return m.done()
  },
})

/* ── Finite subsets as binary numbers ────────────────────────────────────── */

export const code = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 's', label: 'Your own finite set, such as 0 2 3', tries: d.tries, max: 12, empty: '∅' }],
  make(_, { s }) {
    const set = [...new Set(s.split(/[\s,]+/).filter(Boolean).map(Number))].sort((a, b) => a - b)
    if (set.some((x) => !Number.isInteger(x) || x < 0 || x > 5)) throw new Error('Use numbers from 0 to 5; the picture has 6 places.')
    const m = motion({ id: 'sets-code', eyebrow: 'Countable sets', title: 'A finite set is a binary number' })
    const n = 6
    const g = m.grid('g', [Array.from({ length: n }, (_, i) => `${2 ** i}`), Array<string>(n).fill('0')], { rowHeads: ['Worth', 'In?'], colHeads: Array.from({ length: n }, (_, i) => `${i}`) })
    g.s.dense = true
    const text = set.length ? `{${set.join(', ')}}` : '∅'
    m.step(`${text}: one place for each number`, 'Place i is worth 2^i. The places go on for ever, but a finite set fills only finitely many of them.')
    let sum = 0
    for (const x of set) {
      m.calm()
      sum += 2 ** x
      g.set(1, x, '1').mark(1, x, 'active').mark(0, x, 'focus')
      m.step(`${x} is in the set: add ${2 ** x}`, `The sum so far is ${sum}.`)
    }
    m.calm()
    m.step(`${text} has number ${sum}`, `Every finite set gives one number, and every number is the sum of one choice of powers of 2. So the finite subsets of ℕ stand in one list: ∅, {0}, {1}, {0, 1}, {2}, …`)
    return m.done()
  },
})

/* ── A list in rows: integers, strings ───────────────────────────────────── */

const LISTS: Record<string, { name: string; items: string[]; bad: string; rows: string; read: (t: string) => string; rowText: (r: string[]) => string }> = {
  integers: {
    name: 'the integers',
    items: ['0', ...Array.from({ length: 7 }, (_, i) => [`${i + 1}`, `−${i + 1}`]).flat()],
    bad: 'Write an integer from −7 to 7.',
    rows: 'All positive numbers first would never end, and −1 would never come. So take turns: one positive, one negative.',
    read: (t) => t.replace('-', '−'),
    rowText: () => 'Next to each positive number stands its negative.',
  },
  strings: {
    name: 'the strings over {a, b}',
    items: ['ε', 'a', 'b', 'aa', 'ab', 'ba', 'bb', 'aaa', 'aab', 'aba', 'abb', 'baa', 'bab', 'bba', 'bbb'],
    bad: 'Write at most 3 letters a and b, or ε.',
    rows: 'In dictionary order a, aa, aaa, … would never end. So list the shorter strings first.',
    read: (t) => (t === '' ? 'ε' : t),
    rowText: () => 'There are 2^n strings of length n: finitely many, so each length is finished.',
  },
}
export const list = view<{ kind: string; tries: string[] }>({
  problems: (d) => (LISTS[d.kind] ? [] : [`there is no list “${d.kind}”`]),
  controls: (d) => [{ kind: 'text', key: 'x', label: 'Where does yours stand?', tries: d.tries, max: 4 }],
  make(d, { x }) {
    const l = LISTS[d.kind]
    const goal = l.items.indexOf(l.read(x.trim()))
    if (goal < 0) throw new Error(l.bad)
    const cols = 4
    const m = motion({ id: 'sets-list', eyebrow: 'Countable sets', title: `A list of ${l.name}` })
    const g = m.grid('g', Array.from({ length: 4 }, () => Array<string>(cols).fill('')))
    m.step('A list must reach everything', l.rows)
    for (let r = 0; r * cols <= goal; r++) {
      m.calm(false)
      const row = l.items.slice(r * cols, r * cols + cols)
      row.forEach((t, c) => g.set(r, c, t).corner(r, c, `${r * cols + c}`).mark(r, c, r * cols + c === goal ? 'done' : 'active'))
      if (goal < (r + 1) * cols) m.step(`${l.items[goal]} has number ${goal}`, `The small number is the place in the list. Every member of ${l.name} gets one, and no number is given twice: countable.`)
      else m.step(`Numbers ${r * cols} to ${r * cols + row.length - 1}`, l.rowText(row))
    }
    return m.done()
  },
})

/* ── The diagonal argument ───────────────────────────────────────────────── */

export const flip = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own list, such as 010 110 001', tries: d.tries, max: 29 }],
  make(_, { w }) {
    const rows = w.trim().split(/\s+/)
    const k = rows.length
    if (k < 3 || k > 5 || rows.some((r) => r.length !== k || !/^[01]+$/.test(r))) throw new Error('Write 3 rows of 3 bits, 4 rows of 4, or 5 rows of 5.')
    const m = motion({ id: 'sets-flip', eyebrow: 'Countable sets', title: 'A row that is on no list' })
    const g = m.grid('g', [...rows.map((r) => [...r]), Array<string>(k).fill('')], { rowHeads: [...rows.map((_, i) => `s${i}`), 'new'], colHeads: Array.from({ length: k }, (_, i) => `${i}`) })
    g.s.dense = true
    m.step('Suppose this is the whole list', 'Each row is one endless row of 0 and 1: a function from ℕ to {0, 1}, or a subset of ℕ. We see its beginning.')
    let out = ''
    for (let i = 0; i < k; i++) {
      m.calm()
      const b = rows[i][i] === '1' ? '0' : '1'
      out += b
      g.mark(i, i, 'active').set(k, i, b).mark(k, i, 'done')
      m.step(`Place ${i}: s${i} has ${rows[i][i]}, so write ${b}`, `Now the new row differs from s${i} in place ${i}, whatever stands elsewhere.`)
    }
    m.calm(false)
    for (let i = 0; i < k; i++) g.mark(i, i, 'active').mark(k, i, 'done')
    m.step(`${out}… is not on the list`, 'If it were row n, it would differ from itself in place n. This works against every list, so no list is complete: uncountable.')
    return m.done()
  },
})

/* ── An endless supply into finitely many boxes ──────────────────────────── */

export const pour = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own sizes, such as 2 ∞ 3', tries: d.tries, max: 11 }],
  make(_, { w }) {
    const sizes = w.trim().split(/[\s,]+/).map((x) => (/^(∞|inf|\*)$/i.test(x) ? Infinity : Number(x)))
    if (sizes.length < 1 || sizes.length > 4 || sizes.some((x) => !(x === Infinity || (Number.isInteger(x) && x >= 0 && x <= 4)))) throw new Error('Write 1 to 4 sizes, each from 0 to 4 or ∞ (type inf).')
    const m = motion({ id: 'sets-pour', eyebrow: 'Countable sets', title: 'Finitely many boxes, endless numbers' })
    const at: Places = {}
    const cols = 4
    sizes.forEach((_, i) => (at[`S${i + 1}`] = [0, i * 0.5]))
    const n = new Net(m, at)
    sizes.forEach((s, i) => {
      for (let c = 0; c < Math.min(s, cols); c++) n.add(`${i}.${c}`, [0.55 + c * 0.45, i * 0.5], { label: '' })
    })
    n.step('0, 1, 2, … all want a place', `Each row is one set S${sizes.length > 1 ? '1, S2, …' : '1'} with its places. ${sizes.includes(Infinity) ? 'A set of size ∞ always has a free place; we draw four of them.' : 'All sizes are finite.'}`)
    const fill = sizes.map(() => 0)
    let next = 0
    for (let round = 0; round < cols; round++) {
      n.calm(true)
      const got: string[] = []
      sizes.forEach((s, i) => {
        if (fill[i] >= Math.min(s, cols)) return
        const id = `${i}.${fill[i]++}`
        n.label(id, `${next++}`).mark(id, 'now')
        got.push(`S${i + 1}`)
      })
      if (!got.length) break
      n.step(`Round ${round + 1}: ${got.join(', ')} ${got.length === 1 ? 'takes' : 'take'} one more`, `${next} ${next === 1 ? 'number has' : 'numbers have'} a place now.${sizes.some((s, i) => fill[i] >= s) ? ` Full: ${sizes.flatMap((s, i) => (fill[i] >= s ? [`S${i + 1}`] : [])).join(', ')}.` : ''}`)
    }
    n.calm(true)
    const inf = sizes.flatMap((s, i) => (s === Infinity ? [i] : []))
    for (const i of inf) n.mark(`S${i + 1}`, 'ok')
    if (!inf.length) n.mark(sizes.map((_, i) => `S${i + 1}`), 'bad')
    if (inf.length) n.step(`${inf.map((i) => `S${i + 1}`).join(', ')} never ${inf.length === 1 ? 'gets' : 'get'} full`, 'Full sets drop out, and the rest of the endless supply goes to the others. At least one set must be infinite. The others may be finite or infinite.')
    else n.step(`${next} places in all: number ${next} has none`, `${sizes.join(' + ')} = ${next} is finite. Finitely many finite sets never cover an infinite set.`)
    return n.done()
  },
})
