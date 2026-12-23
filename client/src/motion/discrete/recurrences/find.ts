/* Nexora Motion, discrete, chapter 10: finding a recurrence by looking at the last step. */
import type { GridApi, Motion } from '../../record.ts'
import { motion } from '../../record.ts'
import { parseTree } from '../../compiler/draw.ts'
import { list, minus, plural, range, sub, sum, sup, whole } from '../inclusion/text.ts'
import { linearText, linearValues, readLinear, readRule, ruleText, values } from './rules.ts'

/** Columns of words, one column for each way to end or begin. */
function columns(m: Motion, heads: string[], groups: string[][], title: string): GridApi {
  const tall = Math.max(...groups.map((g) => g.length))
  const g = m.grid('w', range(tall).map((r) => groups.map((x) => x[r] ?? null)), { title, colHeads: heads })
  g.s.dense = true
  groups.forEach((x, c) => range(tall - x.length, x.length).forEach((r) => {
    m.removeBlock(g.at(r, c))
    g.s.cells![r][c] = null
  }))
  return g
}
const allWords = (n: number, abc: string): string[] => (n ? allWords(n - 1, abc).flatMap((w) => [...abc].map((c) => w + c)) : [''])

/** All good strings, sorted by how they end: each group is a shorter list with fixed letters behind it. */
export function endings(n: number, bad: string, abc: string) {
  const k = bad.length
  const x = bad[0]
  if (n < k) throw new Error(`Take n of at least ${k}, or nothing is forbidden yet.`)
  const good = (len: number) => (len < 0 ? 1 : allWords(len, abc).filter((w) => !w.includes(bad)).length)
  const others = [...abc].filter((c) => c !== x)
  const tails = range(k).flatMap((j) => others.map((c) => c + x.repeat(j)))
  const words = allWords(n, abc).filter((w) => !w.includes(bad))
  const groups = tails.map((t) => words.filter((w) => w.endsWith(t) || (w === x.repeat(n) && t === others[0] + x.repeat(n))))
  const m = motion({ id: 'recurrences-endings', eyebrow: 'Find the recurrence', title: `Strings of length ${n} without ${bad}` })
  const g = columns(m, tails.map((t) => `…${t}`), groups, 'Sorted by their ending')
  const col = (c: number) => groups[c].map((_, r) => g.at(r, c))
  m.step(`${words.length} strings, sorted by their ending`, `Ask what the string ends with, back to the last letter that is not ${x}. Every good string is in exactly one column.`)
  range(k).forEach((j) => {
    m.calm()
    const cs = range(others.length, j * others.length)
    cs.forEach((c) => groups[c].length && m.mark(col(c), 'active'))
    const each = groups[cs[0]].length
    m.step(`Ends in ${list(cs.map((c) => tails[c]), 'or')}: ${others.length > 1 ? `${others.length} × ${each}` : each}`, `Cut the ending off. What is left is any good string of length ${n - 1 - j}, and every one of them fits: a${sub(n - 1 - j).replace('-', '₋')} = ${each}.`)
  })
  m.calm()
  const f = others.length > 1 ? String(others.length) : ''
  m.step(`aₙ = ${range(k, 1).map((j) => `${f}aₙ₋${sub(j)}`).join(' + ')}`, `Here ${range(k, 1).map((j) => `${f ? `${f} × ` : ''}${good(n - j)}`).join(' + ')} = ${words.length}. The first values come from a list: ${range(k).map((i) => `a${sub(i)} = ${good(i)}`).join(', ')}.`)
  const a = m.grid('a', [range(6).map((i) => good(i))], { title: 'a₀ to a₅', colHeads: range(6).map(String) })
  a.s.dense = true
  if (n < 6) a.mark(0, n, 'done')
  m.step(`The row: ${range(6).map(good).join(', ')}`, `Each value is made from the ${k} before it. Check the first ones with a list before you go on.`)
  return m.done()
}

/** Strings that do hold the pattern, sorted by how they begin. */
export function holding(n: number, k: number) {
  const bad = '1'.repeat(k)
  if (n < k) throw new Error(`Take n of at least ${k}.`)
  const has = (len: number) => (len < 0 ? 0 : allWords(len, '01').filter((w) => w.includes(bad)).length)
  const words = allWords(n, '01').filter((w) => w.includes(bad))
  const heads = [...range(k).map((j) => `${'1'.repeat(j)}0`), bad]
  const groups = heads.map((h) => words.filter((w) => w.startsWith(h)))
  const m = motion({ id: 'recurrences-holding', eyebrow: 'Find the recurrence', title: `Strings of length ${n} that hold ${bad}` })
  const g = columns(m, heads.map((h) => `${h}…`), groups, 'Sorted by their beginning')
  m.step(`${words.length} strings, sorted by their beginning`, `Either a 0 comes before ${bad} is complete, or the string starts with ${bad}.`)
  range(k).forEach((j) => {
    m.calm()
    if (groups[j].length) m.mark(groups[j].map((_, r) => g.at(r, j)), 'active')
    m.step(`Starts with ${heads[j]}: ${groups[j].length}`, `The 0 breaks the run, so ${bad} must come later, in the other ${n - 1 - j}: a${sub(n - 1 - j).replace('-', '₋')} = ${has(n - 1 - j)}.`)
  })
  m.calm()
  m.mark(groups[k].map((_, r) => g.at(r, k)), 'active')
  m.step(`Starts with ${bad}: ${groups[k].length}`, `Done already, so the other ${plural(n - k, 'letter')} ${n - k === 1 ? 'is' : 'are'} free: 2${sup(n - k)} = ${2 ** (n - k)}.`)
  m.calm()
  m.step(`aₙ = ${range(k, 1).map((j) => `aₙ₋${sub(j)}`).join(' + ')} + 2ⁿ⁻${sup(k)}`, `Here ${range(k, 1).map((j) => has(n - j)).join(' + ')} + ${2 ** (n - k)} = ${words.length}. The free part is what “contains” adds to the rule for “does not contain”.`)
  return m.done()
}

/** Any forbidden pattern: count the good strings by how much of the pattern they end with. */
export function matched(bad: string) {
  if (!/^[01]{2,4}$/.test(bad)) throw new Error('Write a pattern of two to four bits, such as 101.')
  const k = bad.length
  const next = (have: number, c: string) => {
    const w = bad.slice(0, have) + c
    for (let l = Math.min(k, w.length); l; l--) if (w.endsWith(bad.slice(0, l))) return l
    return 0
  }
  const m = motion({ id: 'recurrences-matched', eyebrow: 'Find the recurrence', title: `No ${bad}: count by what the string ends with` })
  const t = m.table('t', ['n', ...range(k).map((i) => (i ? `…${bad.slice(0, i)}` : 'none')), 'all'], [])
  t.s.tight = true
  let now: number[] = range(k).map((i) => (i ? 0 : 1))
  t.mark(t.add([0, ...now, 1]), 'active')
  const arrows = range(k).map((i) => ['0', '1'].map((c) => (next(i, c) === k ? null : `${i ? `…${bad.slice(0, i)}` : 'none'} with ${c} goes to ${next(i, c) ? `…${bad.slice(0, next(i, c))}` : 'none'}`)).filter(Boolean))
  m.step(`${k} kinds of good string`, `A column says how much of ${bad} the string ends with. The empty string has none of it.`)
  for (let n = 1; n <= 5; n++) {
    m.calm()
    const to = range(k).map(() => 0)
    now.forEach((x, i) => ['0', '1'].forEach((c) => next(i, c) < k && (to[next(i, c)] += x)))
    now = to
    t.mark(t.add([n, ...now, sum(now)]), 'active')
    m.step(`Length ${n}: ${sum(now)}`, n <= k ? `${arrows[n - 1].join('. ')}.${arrows[n - 1].length < 2 ? ` The other bit would complete ${bad}.` : ''}` : 'Each column is filled from the row before by the same moves.')
  }
  m.calm()
  m.step(`${sum(now)} good strings of length 5`, `This works for every pattern, also when “look at the last letter” gives no short rule. Add the columns for the total.`)
  return m.done()
}

/** All tilings of a strip, sorted by the last tile. */
export function tiles(text: string) {
  const [a, b, c] = text.split(':')
  const [n, x] = whole(a, 1, 8)
  const sizes = b === undefined || c !== undefined ? [] : whole(b, 1, 8)
  if (!n || x || !sizes.length || new Set(sizes).size < sizes.length || sizes.length > 4) throw new Error('Write the length, a colon and up to four different tiles, such as 4: 1 2.')
  const ways = (l: number): number[][] => (l === 0 ? [[]] : sizes.filter((s) => s <= l).flatMap((s) => ways(l - s).map((w) => [...w, s])))
  const count = (l: number) => (l < 0 ? 0 : ways(l).length)
  const all = ways(n)
  if (!all.length) throw new Error('No tiling of this length exists with these tiles.')
  if (all.length > 8) throw new Error(`${all.length} tilings are too many to draw. Take a shorter strip.`)
  const m = motion({ id: 'recurrences-tiles', eyebrow: 'Find the recurrence', title: `A strip of ${n} from tiles of ${list(sizes, 'and')}` })
  const t = m.timeline('t', { title: `${plural(all.length, 'way')} to fill ${n}`, lanes: all.map((_, i) => String(i + 1)) })
  const last: string[] = []
  all.forEach((w, i) => {
    let at = 0
    w.forEach((s, j) => {
      const id = t.bar(String(s), at, at + s, { lane: i })
      at += s
      if (j === w.length - 1) last.push(id)
    })
  })
  m.step(`${plural(all.length, 'way')}, one in each line`, `The order of the tiles matters: 1 then 2 is not 2 then 1. The lines are sorted by the last tile.`)
  for (const s of sizes.filter((v) => v <= n)) {
    m.calm()
    const mine = last.filter((_, i) => all[i].at(-1) === s)
    if (mine.length) m.mark(mine, 'active')
    m.step(`Last tile ${s}: ${mine.length}`, `Take it away. What is left is any filling of ${n - s}, so there are a${sub(n - s)} = ${count(n - s)} of them.`)
  }
  m.calm()
  m.step(`aₙ = ${sizes.map((s) => `aₙ₋${sub(s)}`).join(' + ')}`, `Here ${sizes.map((s) => count(n - s)).join(' + ')} = ${all.length}. a₀ = 1: the empty strip is filled in one way, with nothing.`)
  return m.done()
}

/** A table that grows by its own rule. */
export function run(text: string, upto: number, from: number, name?: string) {
  const two = text.includes(',')
  const m = motion({ id: 'recurrences-run', eyebrow: 'Recurrences', title: two ? linearText(readLinear(text)) : ruleText(readRule(text)) })
  const t = m.table('t', ['n', 'from', name ?? 'aₙ'], [])
  t.s.tight = true
  const l = two ? readLinear(text) : null
  const r = two ? null : readRule(text)
  const a = l ? linearValues(l, upto - from + 1) : values(r!, upto - from + 1, from)
  if (a.some((x) => Math.abs(x) > 9999)) throw new Error('These values grow past 9999. Take smaller factors.')
  const base = l ? 2 : 1
  range(base).forEach((i) => t.mark(t.add([from + i, 'given', minus(a[i])]), 'done'))
  m.step(`${base === 1 ? 'The first value is' : 'The first two values are'} given`, `The rule needs ${base === 1 ? 'one term' : 'two terms'} before it, so it cannot start by itself.`)
  for (let i = base; i < a.length; i++) {
    m.calm()
    const k = (c: number, v: number) => (c === 1 ? minus(v) : c === -1 ? `(−${v})` : `${minus(c)}·${v < 0 ? `(${minus(v)})` : v}`)
    const g = l ? 0 : a[i] - r!.c * a[i - 1]
    const how = l ? [l.p && k(l.p, a[i - 1]), k(l.q, a[i - 2])].filter(Boolean).join(' + ').replace(/\+ −/g, '− ') : `${k(r!.c, a[i - 1])}${g ? (g < 0 ? ` − ${-g}` : ` + ${g}`) : ''}`
    t.mark(t.add([from + i, how, minus(a[i])]), 'active')
    m.step(`Term ${from + i}: ${minus(a[i])}`, i === base ? `Put the ${l ? 'two values' : 'value'} before it into the rule.` : `The same rule again: ${how} = ${minus(a[i])}.`)
  }
  return m.done()
}

/** A function whose loop calls itself: the loop's count and its step give the rule. */
export function loops(op: string, bound: string, start: number) {
  const add = op === 'add'
  const code = [`f(n):`, `  if n = 1: return ${start}`, `  r = ${add ? 0 : 1}`, `  for i = 1 to ${bound}:`, `    r = r ${add ? '+' : '×'} f(n − 1)`, `  return r`]
  const m = motion({ id: 'recurrences-loops', eyebrow: 'From a program', title: 'Read the rule from the loop', code: { lang: 'Pseudocode', lines: code } })
  const f = (n: number): number => (n === 1 ? start : add ? (bound === 'n' ? n : 2) * f(n - 1) : f(n - 1) ** (bound === 'n' ? n : 2))
  const t = m.table('t', ['n', 'f(n)'], [])
  t.s.tight = true
  t.mark(t.add([1, start]), 'done')
  m.step(`f(1) = ${start}`, 'The first line gives the starting value of the recurrence.', { line: 2 })
  t.add([2, f(2)])
  m.calm()
  m.step(`f(2) = ${f(2)}`, `The loop runs 2 times, and f(1) = ${start} each time: ${add ? `${start} + ${start}` : `${start} × ${start}`} = ${f(2)}.`, { line: 5 })
  let r = add ? 0 : 1
  const times = bound === 'n' ? 3 : 2
  m.set({ n: 3, r })
  m.step(`f(3): r starts at ${r}`, `Every call of f(2) in the loop returns the same ${f(2)}. We do not follow it again.`, { line: 3 })
  for (let i = 1; i <= times; i++) {
    r = add ? r + f(2) : r * f(2)
    m.set({ i, r })
    m.step(`i = ${i}: r = ${r}`, `${add ? 'Add' : 'Multiply by'} f(2) = ${f(2)} once more.`, { line: 5 })
  }
  m.set({ i: undefined, r: undefined, n: undefined })
  t.mark(t.add([3, f(3)]), 'active')
  const count = bound === 'n' ? 'n times' : 'twice'
  const rule = add ? `f(n) = ${bound === 'n' ? 'n' : '2'} · f(n − 1)` : `f(n) = f(n − 1)${bound === 'n' ? 'ⁿ' : '²'}`
  m.step(rule, `The loop ${add ? 'adds' : 'multiplies by'} f(n − 1) ${count}. ${add ? 'Equal terms added are a product' : 'Equal factors are a power'}. With f(1) = ${start} the recurrence is complete.`)
  m.calm()
  const closed = add ? (bound === 'n' ? `f(n) = ${start} · n!` : `f(n) = ${start} · 2ⁿ⁻¹`) : bound === 'n' ? `f(n) = ${start} to the power n!` : `f(n) = ${start} to the power 2ⁿ⁻¹`
  m.step(closed, `Unroll: ${add ? 'the factors' : 'the exponents'} ${bound === 'n' ? 'n, n − 1, …, 2 multiply to n!' : '2, 2, …, 2 multiply to 2ⁿ⁻¹'}. Check with n = 3: ${f(3)}.`)
  return m.done()
}

/** How many calls a recursive function makes: a tree whose parts are smaller trees. */
export function calls(n: number, back: number[]) {
  const m = motion({ id: 'recurrences-calls', eyebrow: 'From a program', title: `How many calls does g(${n}) make?` })
  const t = parseTree(m, 't', `The calls of g(${n})`)
  t.s.dense = true
  const least = Math.max(...back)
  const C = (k: number): number => (k < least ? 1 : 1 + sum(back.map((b) => C(k - b))))
  const under: string[][] = back.map(() => [])
  const grow = (k: number, into: string[]): string => {
    const id = t.node(k)
    into.push(id)
    if (k >= least) back.forEach((b, i) => t.attach(id, grow(k - b, into), i))
    return id
  }
  const root = t.node(n)
  t.setRoot(root)
  back.forEach((b, i) => t.attach(root, grow(n - b, under[i]), i))
  m.step(`g(${n}) calls ${back.map((b) => `g(${n - b})`).join(' and ')}`, `One node for each call, with its argument. A call with n below ${least} returns at once.`)
  back.forEach((b, i) => {
    m.calm()
    m.mark(under[i], 'active')
    m.step(`${i ? 'The other' : 'One'} part is the tree of g(${n - b}): ${C(n - b)}`, `Everything below this call is exactly what g(${n - b}) does by itself.`)
  })
  m.calm()
  m.mark(root, 'done')
  m.step(`${C(n)} calls: ${back.map((b) => C(n - b)).join(' + ')} + 1`, `C(n) = ${back.map((b) => `C(n − ${b})`).join(' + ')} + 1. The 1 is the call itself. For the value of g, use g's own rule; for the work, use this one.`)
  return m.done()
}

/** Three pegs: the moves split into a smaller tower, one disc, and the smaller tower again. */
export function hanoi(n: number) {
  const m = motion({ id: 'recurrences-hanoi', eyebrow: 'From a program', title: `${n} discs, one at a time` })
  const g = m.grid('g', range(n).map((r) => [r + 1, null, null]), { title: 'A bigger number is a bigger disc', colHeads: ['A', 'B', 'C'] })
  g.s.dense = true
  const pegs: number[][] = [range(n, 1).reverse(), [], []]
  const draw = () => pegs.forEach((p, c) => range(n).forEach((r) => g.set(n - 1 - r, c, p[r] ?? null)))
  m.step('Move the tower from A to C', 'One disc at a time, and never a bigger disc on a smaller one.')
  let k = 0
  const move = (size: number, a: number, b: number, via: number) => {
    if (!size) return
    move(size - 1, a, via, b)
    pegs[b].push(pegs[a].pop()!)
    draw()
    m.calm()
    g.mark(n - pegs[b].length, b, 'active')
    m.set({ moves: ++k })
    m.step(`Disc ${size} from ${'ABC'[a]} to ${'ABC'[b]}`, size === n ? `The big disc moves once. It needs all ${n - 1} smaller ones out of its way, on ${'ABC'[via]}.` : k < 2 ** (n - 1) ? `Part 1: the ${n - 1} smaller discs go to B.` : `Part 3: the ${n - 1} smaller discs go on top of the big one.`)
    move(size - 1, via, b, a)
  }
  move(n, 0, 2, 1)
  m.calm()
  m.step(`T(n) = 2 T(n − 1) + 1`, `${2 ** (n - 1) - 1} + 1 + ${2 ** (n - 1) - 1} = ${2 ** n - 1} moves. So T(n) = 2ⁿ − 1.`)
  return m.done()
}

/** Fibonacci numbers in rows: the remainders repeat, so one column holds all multiples. */
export function fibonacciRows(d: number) {
  const f = linearValues({ p: 1, q: 1, s: [1, 1] }, 18)
  const w = f.findIndex((x) => x % d === 0) + 1
  const m = motion({ id: 'recurrences-fibonacci-rows', eyebrow: 'Induction', title: `Which Fibonacci numbers are divisible by ${d}?` })
  const g = m.grid('g', range(3).map(() => range(w).map(() => null as number | null)), { title: `Rows of ${w}` })
  g.s.dense = true
  range(w).forEach((c) => g.set(0, c, f[c]))
  g.mark(0, w - 1, 'active')
  const odd = (x: number) => (d === 2 ? (x % 2 ? 'odd' : 'even') : String(x % d))
  m.step(`${f.slice(0, w).join(', ')}`, `The base case. ${d === 2 ? 'Odd, odd, even' : `Remainders by ${d}: ${f.slice(0, w).map(odd).join(', ')}`}. Number ${w} is the first one divisible by ${d}.`)
  for (const r of [1, 2]) {
    range(w).forEach((c) => g.set(r, c, f[r * w + c]))
    m.calm()
    g.mark(r, w - 1, 'active')
    m.step(`Row ${r + 1}: ${range(w).map((c) => odd(f[r * w + c])).join(', ')}`, `${f[r * w - 1]} counts as 0, so the row starts with ${f[r * w - 2]} twice, as row 1 started with 1 twice. The same steps lead to a multiple of ${d} at its end.`)
  }
  m.calm()
  range(3).forEach((r) => g.mark(r, w - 1, 'done'))
  m.step(`Every ${w}${w === 3 ? 'rd' : 'th'} number, and only those`, `The step of the induction goes from one row to the next, ${w} numbers at a time, not from n to n + 1.`)
  return m.done()
}

/** sₙ = 1 + min or max of the values before it. */
export function least(back: number, op: string) {
  const m = motion({ id: 'recurrences-least', eyebrow: 'Induction', title: `sₙ = 1 + ${op} of the ${back} values before it` })
  const N = 7
  const g = m.grid('g', [range(N).map((i) => (i < back ? 1 : null))], { title: `s₁ to s${sub(N)}`, colHeads: range(N, 1).map(String) })
  g.s.dense = true
  range(back).forEach((i) => g.mark(0, i, 'done'))
  m.step(`${back} starting values: 1`, `The rule looks ${back} places back, so the first ${back} values must be given.`)
  const s = range(back).map(() => 1)
  for (let i = back; i < N; i++) {
    const seen = s.slice(-back)
    const best = op === 'min' ? Math.min(...seen) : Math.max(...seen)
    s.push(best + 1)
    m.calm(false)
    range(back, i - back).forEach((j) => g.mark(0, j, 'focus'))
    g.set(0, i, best + 1).mark(0, i, 'active')
    m.step(`s${sub(i + 1)} = 1 + ${best} = ${best + 1}`, `The ${op === 'min' ? 'smallest' : 'largest'} of ${list(seen)} is ${best}. The values never fall, so it is always the ${op === 'min' ? `oldest one, ${back} places back` : 'one just before'}.`)
  }
  m.calm(false)
  m.step(op === 'min' ? `sₙ = ⌈n/${back}⌉` : `sₙ = n − ${back - 1} from n = ${back} on`, op === 'min' ? `So sₙ = 1 + sₙ₋${sub(back)}: the value grows by 1 every ${back} places. That is what the induction step proves.` : 'So sₙ = 1 + sₙ₋₁: the value grows by 1 at every place.')
  return m.done()
}

/** Which claims are proved: the step needs some claims before it, the base cases give the first ones. */
export function reach(text: string, bases: number) {
  const back = whole(text, 1, 4)
  if (!back.length || back.length > 3 || new Set(back).size < back.length) throw new Error('Write how far back the step looks, such as 1 2.')
  back.sort((a, b) => a - b)
  const N = 7
  const m = motion({ id: 'recurrences-reach', eyebrow: 'Induction', title: 'How many base cases are enough?' })
  const g = m.grid('g', [range(N, 1).map((i) => `P${sub(i)}`)], { title: 'Claims P₁, P₂, …' })
  g.s.dense = true
  const need = back.map((b) => `P(n − ${b})`)
  const ok = new Set(range(bases, 1))
  ok.forEach((i) => g.mark(0, i - 1, 'done'))
  m.step(`${plural(bases, 'base case')} checked by hand`, `The induction step proves P(n) from ${list(need)}. It can work only where ${back.length > 1 ? 'those are' : 'that is'} known.`)
  for (let i = bases + 1; i <= N; i++) {
    const from = back.map((b) => i - b)
    const good = from.every((j) => ok.has(j))
    g.mark(0, i - 1, good ? 'done' : 'error')
    if (good) ok.add(i)
    const lost = from.filter((j) => !ok.has(j))
    m.step(`P${sub(i)}: ${good ? 'proved' : 'not proved'}`, good ? `It follows from ${list(from.map((j) => `P${sub(j)}`))}.` : `The step needs ${list(from.map((j) => (j < 1 ? `P(${minus(j)})` : `P${sub(j)}`)))}, and ${list(lost.map((j) => (j < 1 ? `P(${minus(j)})` : `P${sub(j)}`)))} ${lost.length > 1 ? 'are' : 'is'} not known.`)
  }
  const all = ok.size === N
  m.step(all ? 'Every claim is proved' : 'The proof has a hole', all ? `The step looks ${back.at(-1)} back, and ${back.at(-1)} base ${back.at(-1) === 1 ? 'case is' : 'cases are'} enough.` : `The step looks ${back.at(-1)} back, so it needs ${back.at(-1)} base cases: one for each claim it cannot reach.`)
  return m.done()
}
