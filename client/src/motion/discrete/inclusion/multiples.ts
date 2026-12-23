/* Nexora Motion, discrete, chapter 9: multiples struck out of 1 to n. */
import type { GridApi, Motion } from '../../record.ts'
import { motion } from '../../record.ts'
import { boundAnd, gcd, lcm, list, phi, plural, primesOf, range, whole } from './text.ts'

const COLS = 6
/** 1 to n in rows of six. */
function numbers(m: Motion, n: number, title: string): { g: GridApi; at: (k: number) => string; all: number[] } {
  const rows = Math.ceil(n / COLS)
  const g = m.grid('n', range(rows).map((r) => range(COLS).map((c) => (r * COLS + c + 1 <= n ? r * COLS + c + 1 : null))), { title })
  g.s.dense = true
  for (let k = n + 1; k <= rows * COLS; k++) {
    m.removeBlock(g.at(rows - 1, (k - 1) % COLS))
    g.s.cells![rows - 1][(k - 1) % COLS] = null
  }
  return { g, at: (k) => g.at(Math.floor((k - 1) / COLS), (k - 1) % COLS), all: range(n, 1) }
}

/** The multiples of each divisor are struck, the ones struck twice are given back. */
export function strike(text: string) {
  const [n, ds] = boundAnd(text, 42, 3)
  const m = motion({ id: 'inclusion-strike', eyebrow: 'Inclusion–exclusion', title: `1 to ${n} without the multiples of ${list(ds)}` })
  const { at, all } = numbers(m, n, `1 to ${n}`)
  const hit = Object.fromEntries(all.map((k) => [k, 0]))
  m.step(`All ${n} numbers`, `We strike out every multiple of ${list(ds, 'or')} and count the strikes. A number that is struck twice will need a correction.`)
  let count = 0
  const calm = () => all.forEach((k) => m.mark(at(k), hit[k] ? 'muted' : null))
  for (const d of ds) {
    calm()
    const now = all.filter((k) => k % d === 0)
    const again = now.filter((k) => hit[k])
    now.forEach((k) => hit[k]++)
    count += now.length
    m.mark(now.map(at), 'active').set({ strikes: count })
    m.step(`Multiples of ${d}: ${now.length} strikes`, `⌊${n}/${d}⌋ = ${now.length}.${again.length ? ` ${again.length > 5 ? `${again.length} of them were` : `${list(again)} ${again.length === 1 ? 'was' : 'were'}`} struck before, so ${again.length === 1 ? 'it is' : 'they are'} counted too often.` : ''}`)
  }
  const pairs = ds.flatMap((a, i) => ds.slice(i + 1).map((b) => [a, b, lcm(a, b)]))
  for (const [a, b, l] of pairs) {
    calm()
    const both = all.filter((k) => k % l === 0)
    count -= both.length
    if (both.length) m.mark(both.map(at), 'focus')
    m.set({ strikes: count })
    m.step(`Of ${a} and ${b}: give ${both.length} back`, `These are the multiples of ${l}, the lcm of ${a} and ${b}. Each had one strike too many: ⌊${n}/${l}⌋ = ${both.length}.`)
  }
  if (ds.length > 2) {
    calm()
    const l = ds.reduce(lcm)
    const every = all.filter((k) => k % l === 0)
    count += every.length
    if (every.length) m.mark(every.map(at), 'active')
    m.set({ strikes: count })
    m.step(`Of all three: take ${every.length} again`, `Multiples of ${l} got three strikes and lost three. Each must count once: ⌊${n}/${l}⌋ = ${every.length}.`)
  }
  calm()
  const free = all.filter((k) => !hit[k])
  if (free.length) m.mark(free.map(at), 'done')
  m.set({ strikes: undefined, struck: n - free.length, free: free.length })
  m.step(`${n - free.length} struck, ${free.length} free`, `The corrected count ${count} is the number of struck numbers. The rest is divisible by none: ${n} − ${count} = ${free.length}.`)
  return m.done()
}

/** The signed table for any bound: ⌊n/lcm⌋ for each choice of divisors. */
export function floors(text: string, want: string) {
  const [n, ds] = boundAnd(text, 100000, 3, 999)
  const m = motion({ id: 'inclusion-floors', eyebrow: 'Inclusion–exclusion', title: `Up to ${n}, divisible by ${list(ds, 'or')}` })
  const t = m.table('t', ['multiples of', 'how many'], [], { title: `1 to ${n}` })
  t.s.tight = true
  let total = 0
  const row = (l: number, plus: boolean) => {
    const k = Math.floor(n / l)
    total += plus ? k : -k
    const id = t.add([l, `${plus ? '+' : '−'} ${k}`])
    t.mark(id, 'active')
    return k
  }
  const singles = ds.map((d) => row(d, true))
  m.set({ total })
  m.step(`Each divisor alone: ${total}`, `⌊${n}/d⌋ numbers are divisible by d: ${singles.join(' + ')} = ${total}. Round down: the last multiple may lie before ${n}.`)
  const pairs = ds.flatMap((a, i) => ds.slice(i + 1).map((b) => [a, b] as const))
  if (pairs.length) {
    m.calm()
    pairs.forEach(([a, b]) => row(lcm(a, b), false))
    m.set({ total })
    const odd = pairs.find(([a, b]) => gcd(a, b) > 1)
    m.step(`Pairs use the lcm: ${total}`, odd ? `Both ${odd[0]} and ${odd[1]} divide a number exactly when ${lcm(...odd)} does. Their product ${odd[0] * odd[1]} would miss some, because they share a factor.` : `${pairs.map(([a, b]) => `${a} and ${b}`).join(', ')}: no common factor, so the lcm is the product. Subtract what was counted twice.`)
  }
  if (ds.length > 2) {
    m.calm()
    row(ds.reduce(lcm), true)
    m.set({ total })
    m.step(`All three: ${total}`, `Multiples of ${ds.reduce(lcm)} were added three times and taken off three times. Add them once.`)
  }
  m.calm()
  m.set({ total: undefined, divisible: total, ...(want === 'none' ? { free: n - total } : {}) })
  m.step(want === 'none' ? `Divisible by none: ${n - total}` : `Divisible by at least one: ${total}`, want === 'none' ? `${n} − ${total} = ${n - total}. “None” is everything minus “at least one”.` : `The signs go + − +, and every number is counted once. By none of them: ${n} − ${total} = ${n - total}.`)
  return m.done()
}

/** The free numbers repeat with the lcm: one block, times the blocks, plus the rest. */
export function blocks(text: string) {
  const [n, ds] = boundAnd(text, 100000, 3)
  const l = ds.reduce(lcm)
  if (l > 60) throw new Error(`The block would have ${l} numbers. Choose divisors whose lcm is at most 60.`)
  const isFree = (k: number) => ds.every((d) => k % d)
  const free = range(l, 1).filter(isFree)
  if (!free.length || free.length > 16) throw new Error('One block should have 1 to 16 free numbers.')
  const m = motion({ id: 'inclusion-blocks', eyebrow: 'Inclusion–exclusion', title: `Free numbers repeat every ${l}` })
  const g = m.grid('b', range(Math.ceil(free.length / 4)).map((r) => range(4).map((c) => free[r * 4 + c] ?? null)), { title: `Free in 1 to ${l}` })
  g.s.dense = true
  const cells = free.map((_, i) => g.at(Math.floor(i / 4), i % 4))
  range(4 * g.rows).slice(free.length).forEach((i) => {
    m.removeBlock(g.at(Math.floor(i / 4), i % 4))
    g.s.cells![Math.floor(i / 4)][i % 4] = null
  })
  m.mark(cells, 'done')
  m.step(`One block of ${l}: ${free.length} free`, `lcm(${ds.join(', ')}) = ${l}. After ${l} numbers the same pattern starts again, because k and k + ${l} have the same divisors among ${list(ds)}.`)
  const whole = Math.floor(n / l)
  m.set({ blocks: whole, counted: whole * free.length })
  m.step(`${plural(whole, 'whole block')}: ${whole * free.length}`, `${n} = ${whole} × ${l} + ${n - whole * l}. The whole blocks give ${whole} × ${free.length} = ${whole * free.length}.`)
  const left = n - whole * l
  const more = free.filter((k) => k <= left)
  m.calm(false)
  free.forEach((k, i) => m.mark(cells[i], k <= left ? 'active' : 'muted'))
  m.set({ blocks: whole, counted: whole * free.length + more.length })
  m.step(`${left ? `The last ${left}` : 'Nothing is left over'}: ${more.length} more`, left ? `The last ${left} numbers behave like 1 to ${left}. Free there: ${more.length ? list(more) : 'none'}. Total ${whole * free.length} + ${more.length} = ${whole * free.length + more.length}.` : `${n} is a multiple of ${l}, so the count is exact: ${whole * free.length}.`, { result: String(whole * free.length + more.length) })
  return m.done()
}

/** φ(n): the multiples of every prime factor leave, and the share that stays multiplies. */
export function totient(text: string) {
  const [n] = whole(text, 2, 48)
  if (!n) throw new Error('Write one number from 2 to 48.')
  const ps = primesOf(n)
  const m = motion({ id: 'inclusion-totient', eyebrow: "Euler's φ", title: `φ(${n}) = ${phi(n)}` })
  const { at, all } = numbers(m, n, `1 to ${n}`)
  m.step(`Which share no factor with ${n}?`, `The prime factors of ${n} are ${list(ps)}. A number is out as soon as one of these divides it.`)
  let left = all
  for (const p of ps) {
    const gone = left.filter((k) => k % p === 0)
    m.calm(false)
    all.filter((k) => !left.includes(k)).forEach((k) => m.mark(at(k), 'muted'))
    m.mark(gone.map(at), 'active')
    const was = left.length
    left = left.filter((k) => k % p)
    m.set({ left: left.length })
    m.step(`Multiples of ${p} leave: ${left.length} stay`, `One in ${p} of those still there leaves, so the share ${p - 1}/${p} stays: ${was} × ${p - 1}/${p} = ${left.length}.`)
  }
  m.calm(false)
  all.forEach((k) => m.mark(at(k), left.includes(k) ? 'done' : 'muted'))
  m.step(`φ(${n}) = ${left.length}`, `${n} × ${ps.map((p) => `${p - 1}/${p}`).join(' × ')} = ${left.length}. Each prime counts once, even when it divides ${n} several times.`)
  return m.done()
}

/** Every number up to m·n has its own place in the table of remainders, so the free rows and columns multiply. */
export function mesh(text: string) {
  const [a, b, c] = whole(text, 2, 6)
  if (!a || !b || c) throw new Error('Write two numbers from 2 to 6, such as 3 5.')
  if (gcd(a, b) > 1) throw new Error(`${a} and ${b} share a factor, so two numbers would land in one cell. Take numbers without a common factor.`)
  const m = motion({ id: 'inclusion-mesh', eyebrow: "Euler's φ", title: `φ(${a}) × φ(${b}) = φ(${a * b})` })
  const g = m.grid('g', range(a).map(() => range(b).map(() => null as number | null)), { title: `Remainders by ${a} and by ${b}`, rowHeads: range(a).map(String), colHeads: range(b).map(String) })
  g.s.dense = true
  const put = (k: number) => g.set(k % a, k % b, k)
  range(b, 1).forEach(put)
  range(b, 1).forEach((k) => g.mark(k % a, k % b, 'active'))
  m.step(`Put k at (k mod ${a}, k mod ${b})`, `1 to ${b} are placed. Every next number moves one row and one column further and starts again at the edge.`)
  range(a * b, 1).forEach(put)
  m.calm()
  m.step(`All ${a * b} cells are used once`, `${a} and ${b} share no factor, so no two numbers have the same two remainders.`)
  const bad = (x: number, n: number) => gcd(x, n) > 1
  for (let r = 0; r < a; r++) for (let k = 0; k < b; k++) if (bad(r, a)) g.mark(r, k, 'muted')
  m.step(`Rows that share a factor with ${a} leave`, `${phi(a)} of ${a} rows stay: φ(${a}) = ${phi(a)}. A multiple of ${a} stands in row 0.`)
  for (let r = 0; r < a; r++) for (let k = 0; k < b; k++) g.mark(r, k, bad(r, a) || bad(k, b) ? 'muted' : 'done')
  m.step(`${phi(a)} rows × ${phi(b)} columns = ${phi(a * b)}`, `The columns that share a factor with ${b} leave too. So φ(${a * b}) = φ(${a}) × φ(${b}) = ${phi(a)} × ${phi(b)}.`)
  return m.done()
}

/** 1 to n sorted by their gcd with n: each class is a smaller φ, and together they are n. */
export function gcds(text: string) {
  const [n] = whole(text, 2, 24)
  if (!n) throw new Error('Write one number from 2 to 24.')
  const ds = range(n, 1).filter((d) => n % d === 0)
  if (ds.length > 6) throw new Error(`${n} has ${ds.length} divisors; choose a number with at most 6.`)
  const m = motion({ id: 'inclusion-gcds', eyebrow: "Euler's φ", title: `1 to ${n}, sorted by gcd with ${n}` })
  const t = m.table('t', ['gcd', 'numbers', 'count'], [])
  t.s.tight = true
  t.s.textMode = 'wrap'
  t.s.wrapMax = 92
  let done = 0
  for (const d of ds) {
    m.calm(false)
    const ks = range(n, 1).filter((k) => gcd(k, n) === d)
    t.mark(t.add([d, ks.join(' '), ks.length]), 'active')
    done += ks.length
    m.step(`gcd ${d}: φ(${n / d}) = ${ks.length}`, d === 1 ? `These share no factor with ${n}. There are φ(${n}) = ${ks.length} of them.` : `Divide by ${d}, and what remains runs through the numbers up to ${n / d} that share no factor with ${n / d}.`)
  }
  m.calm(false)
  m.step(`${ds.map((d) => phi(n / d)).join(' + ')} = ${done}`, `Every number up to ${n} has exactly one gcd with ${n}. So the φ of all divisors of ${n} add up to ${n}.`)
  return m.done()
}
