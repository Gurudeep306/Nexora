/* Nexora Motion, discrete, chapter 10: solving a recurrence. */
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { frac, fracText, list, minus, plural, range, signed, sub, sup, times, whole } from '../inclusion/text.ts'
import { Net } from '../net/net.ts'
import { at, base, extra, extraText, force, forcedText, formula, linearText, linearValues, mix, readLinear, readRule, ruleText, solve, values } from './rules.ts'

/** The last term is replaced by its own rule, again and again. */
export function unroll(text: string, n: number, from: number) {
  const r = readRule(text)
  const m = motion({ id: 'recurrences-unroll', eyebrow: 'Solve the recurrence', title: `${ruleText(r)}, a${sub(from)} = ${minus(r.start)}` })
  const L = m.listing('l', [`a${sub(n)}`], { title: `Unroll a${sub(n)}` })
  const G = (i: number) => minus(extra(r, i))
  const T = n - from
  const front = (k: number, t: string) => (k === 1 ? t : `${minus(k)}·${t}`)
  m.step(`Start with a${sub(n)}`, `Replace a${sub(n)} by the rule, then the term it leaves, until a${sub(from)} is reached.`)
  for (let i = 1; i <= T; i++) {
    m.calm()
    const tail = range(i).reverse().map((j) => (extra(r, n - j) ? front(r.c ** j, G(n - j)) : '')).filter(Boolean)
    const id = L.add(`= ${front(r.c ** i, `a${sub(n - i)}`)}${tail.length ? ` + ${tail.join(' + ')}` : ''}`.replace(/\+ −/g, '− '))
    m.mark(id, 'active')
    m.step(`Put in a${sub(n - i + 1)}`, `a${sub(n - i + 1)} = ${front(r.c, `a${sub(n - i)}`)}${extra(r, n - i + 1) ? signed(extra(r, n - i + 1)) : ''}.${r.c === 1 ? ' One more number joins the sum.' : ` Everything in it is multiplied by ${front(r.c ** (i - 1), '').replace('·', '') || '1'}.`}`)
  }
  m.calm()
  const a = values(r, T + 1, from)
  const id = L.add(`= ${minus(a[T])}`)
  m.mark(id, 'done')
  const pure = r.c === 1
  m.step(`a${sub(n)} = ${minus(a[T])}`, pure ? `Nothing was multiplied, so aₙ = a${sub(from)} + the sum of ${extraText(r)} up to n. Now use a sum you know.` : `The first value got the factor ${minus(r.c)} each time, ${plural(T, 'time')}: ${minus(r.c)}${sup(T)} = ${minus(r.c ** T)}. The rest is a geometric sum.`)
  return m.done()
}

/** Σ⌊√i⌋ or Σ⌊log₂ i⌋: equal values stand together. */
export function steps(kind: string, k: number) {
  const root = kind === 'root'
  const m = motion({ id: 'recurrences-steps', eyebrow: 'Solve the recurrence', title: root ? `⌊√1⌋ + ⌊√2⌋ + … + ⌊√${k * k}⌋` : `⌊log₂ 1⌋ + … + ⌊log₂ ${2 ** k}⌋` })
  const t = m.table('t', ['value', 'for i =', 'times'], [])
  t.s.tight = true
  let total = 0
  const from = root ? 1 : 0
  for (let j = from; j <= k; j++) {
    const [a, b] = j === k ? [root ? k * k : 2 ** k, root ? k * k : 2 ** k] : root ? [j * j, (j + 1) ** 2 - 1] : [2 ** j, 2 ** (j + 1) - 1]
    const c = b - a + 1
    total += j * c
    m.calm()
    t.mark(t.add([j, a === b ? a : `${a}–${b}`, c]), 'active')
    m.set({ sum: total })
    m.step(`Value ${j}: ${plural(c, 'time')}`, j === k ? `The last number itself starts a new group, and only it is in the sum.` : root ? `From ${j}² = ${a} to just before ${j + 1}² = ${b + 1}: 2 × ${j} + 1 = ${c} numbers.` : `From 2${sup(j)} = ${a} to just before 2${sup(j + 1)} = ${b + 1}: ${c} ${c === 1 ? 'number' : 'numbers'}.`)
  }
  m.calm()
  m.step(`The sum is ${total}`, root ? `Add j(2j + 1) for j = 1 to ${k - 1}, then ${k} once. Grouping turned ${k * k} terms into ${k}.` : `Add j · 2ʲ for j = 1 to ${k - 1}, then ${k} once. Grouping turned ${2 ** k} terms into ${k + 1}.`)
  return m.done()
}

/** Subtract the value that stays put, and only a power is left. */
export function shift(text: string, from: number) {
  const r = readRule(text)
  if (r.pow.length || r.poly[1] || r.poly[2] || r.c === 1) throw new Error('Use a rule such as 3a + 4; 1: a factor other than 1, and one number.')
  const p = frac(r.poly[0], 1 - r.c)
  const a = values(r, 5, from)
  const m = motion({ id: 'recurrences-shift', eyebrow: 'Solve the recurrence', title: `${ruleText(r)}, a${sub(from)} = ${minus(r.start)}` })
  const t = m.table('t', ['n', 'aₙ', 'aₙ − p'], a.map((x, i) => [from + i, minus(x), '']))
  t.s.tight = true
  const rows = t.ids()
  m.step('Where would it stand still?', `If the value p stayed the same, p = ${minus(r.c)}p${signed(r.poly[0])}. So p = ${fracText(p)}.`)
  const d = (x: number) => frac(x * p[1] - p[0], p[1])
  a.forEach((x, i) => t.set(rows[i], 2, fracText(d(x))).mark(rows[i], 'active', 2))
  m.step(`Subtract p = ${fracText(p)}`, `The extra number is gone: aₙ − p = ${minus(r.c)} · (aₙ₋₁ − p). The new column is only multiplied by ${minus(r.c)}.`)
  m.calm()
  const w = d(r.start)
  m.step(`aₙ = ${mix([[w, from ? `${minus(r.c)}ⁿ⁻${sup(from)}` : base(r.c)], [p, '']])}`, `The new column starts at ${fracText(w)} and gets the factor ${minus(r.c)} each time. Add p back at the end.`)
  return m.done()
}

/** T(size) = c·T(half) + 1: count the calls of each size. */
export function levels(c: number, k: number, g: number) {
  const m = motion({ id: 'recurrences-levels', eyebrow: 'Solve the recurrence', title: `T(2ᵏ) = ${c} T(2ᵏ⁻¹) + ${g}, T(1) = 1` })
  const t = m.table('t', ['size', 'calls', 'each adds'], [])
  t.s.tight = true
  let total = 0
  for (let i = 0; i <= k; i++) {
    const [calls, each] = [c ** i, i === k ? 1 : g]
    total += calls * each
    m.calm()
    t.mark(t.add([2 ** (k - i), calls, each]), 'active')
    m.set({ total })
    m.step(`Size ${2 ** (k - i)}: ${plural(calls, 'call')}`, i ? `Each call of size ${2 ** (k - i + 1)} makes ${c} of half the size.${i === k ? ' Size 1 is the end: T(1) = 1.' : ''}` : `One call of size 2${sup(k)} = ${2 ** k}. It adds ${g} by itself.`)
  }
  m.calm()
  m.step(`T(${2 ** k}) = ${total}`, `${k + 1} rows, because the size is halved ${k} times. The calls 1, ${c}, ${c * c}, … are a geometric sum.`)
  return m.done()
}

const poly = (p: number, q: number) => `r² ${p < 0 ? '+' : '−'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}r ${q < 0 ? '+' : '−'} ${Math.abs(q)}`.replace(' − 0r', '')
const factor = (r: number) => (r === 0 ? 'r' : `(r ${r < 0 ? '+' : '−'} ${Math.abs(r)})`)
/** From the rule to the polynomial, its roots, the weights and the formula. */
export function roots(text: string) {
  const l = readLinear(text)
  const x = solve(l)
  const [s0, s1] = l.s
  const m = motion({ id: 'recurrences-roots', eyebrow: 'Characteristic equation', title: linearText(l) })
  const L = m.listing('l', [linearText(l)], { title: `a₀ = ${minus(s0)}, a₁ = ${minus(s1)}` })
  const say = (t: string, title: string, why: string) => {
    m.calm()
    m.mark(L.add(t), 'active')
    m.step(title, why)
  }
  m.step('Try aₙ = rⁿ', 'A sequence that only multiplies by r each time is the simplest guess. When does it obey the rule?')
  say(`${poly(l.p, l.q)} = 0`, 'Divide by the smallest power', `rⁿ = ${minus(l.p)}rⁿ⁻¹${signed(l.q)}rⁿ⁻². Divide by rⁿ⁻² and bring all to one side: the characteristic equation.`)
  const d2 = (n: number) => minus(Number(n.toFixed(3)))
  if (x.kind === 'two') {
    say(`${factor(x.r[0])}${factor(x.r[1])} = 0`, `The roots are ${minus(x.r[0])} and ${minus(x.r[1])}`, `Two numbers with sum ${minus(l.p)} and product ${minus(-l.q)}. Each root gives a sequence that obeys the rule.`)
    say(`aₙ = A·${base(x.r[0])} + B·${base(x.r[1])}`, 'Mix the two', 'The rule is linear, so any mixture obeys it too. Two weights are free, and two first values will fix them.')
    say(`A = ${fracText(x.w[0])}, B = ${fracText(x.w[1])}`, 'Fit the first two values', `n = 0: A + B = ${minus(s0)}. n = 1: ${minus(x.r[0])}A${x.r[1] < 0 ? ' − ' : ' + '}${Math.abs(x.r[1])}B = ${minus(s1)}.${x.w.some((w) => !w[0]) ? ' One weight is 0, so that root never shows.' : ''}`)
  } else if (x.kind === 'double') {
    say(`${factor(x.r)}² = 0`, `One root, ${minus(x.r)}, twice`, `Sum ${minus(l.p)} and product ${minus(-l.q)}. One power is not enough for two first values.`)
    say(`aₙ = (A + Bn)·${base(x.r)}`, `Take n·${base(x.r)} as the second one`, 'For a double root the sequence n·rⁿ obeys the rule as well.')
    say(`A = ${fracText(x.w[0])}, B = ${fracText(x.w[1])}`, 'Fit the first two values', `n = 0: A = ${minus(s0)}. n = 1: (A + B) · ${minus(x.r)} = ${minus(s1)}.`)
  } else {
    say(`r = (${minus(l.p)} ± √${x.d})/2`, `About ${d2(x.r[0])} and ${d2(x.r[1])}`, `The roots have sum ${minus(l.p)} and product ${minus(-l.q)}. Keep them as letters s and t, and use only these two facts.`)
    say('aₙ = A·sⁿ + B·tⁿ', 'Mix the two', 'Two weights are free, and two first values will fix them.')
    say(`A ≈ ${d2(x.w[0])}, B ≈ ${d2(x.w[1])}`, 'Fit the first two values', `n = 0: A + B = ${minus(s0)}. n = 1: As + Bt = ${minus(s1)}.`)
  }
  m.calm()
  const a = linearValues(l, 4)
  m.mark(L.add(x.kind === 'root' ? `a₃ ≈ ${d2(at(x, 3))}` : `aₙ = ${formula(x)}`), 'done')
  m.step(`Check: ${a.map(minus).join(', ')}`, `The rule gives a₂ = ${minus(a[2])} and a₃ = ${minus(a[3])}, and so does the formula. Always test one value that you did not use.`)
  return m.done()
}

/** Backwards: from the roots in a formula to the rule. */
export function fromRoots(text: string) {
  const rs = whole(text, -9, 9)
  if (rs.length < 2 || rs.length > 3) throw new Error('Write two or three roots, such as 2, −1.')
  if (rs.includes(0)) throw new Error('A root 0 would mean that one term before is not used.')
  const m = motion({ id: 'recurrences-from-roots', eyebrow: 'Characteristic equation', title: `Which rule has the roots ${list(rs.map(minus))}?` })
  const c = rs.reduce((p, r) => [...p, 0].map((x, i) => x - r * (p[i - 1] ?? 0)), [1])
  const k = rs.length
  const L = m.listing('l', [rs.map(factor).join('')], { title: 'The way back' })
  m.step('One factor for each root', `A term with rⁿ comes from the root r. A term with n·rⁿ means that the root r is there twice.`)
  const line = c.map((x, i) => (x ? `${i ? (x < 0 ? ' − ' : ' + ') : ''}${i && (Math.abs(x) !== 1 || i === k) ? Math.abs(x) : ''}${k - i ? `r${k - i > 1 ? sup(k - i) : ''}` : ''}` : '')).join('')
  m.mark(L.add(line), 'active')
  m.step('Multiply out', k === 2 ? `The middle number is minus the sum of the roots, ${minus(rs[0] + rs[1])}. The last is their product, ${minus(rs[0] * rs[1])}.` : 'The signs alternate: sum of the roots, sum of the pairs, product.')
  m.calm()
  const f = c.slice(1).map((x) => (x ? -x : 0))
  const rule = f.map((x, i) => (x ? `${x < 0 ? '−' : '+'} ${Math.abs(x) === 1 ? '' : Math.abs(x)}aₙ₋${sub(i + 1)}` : '')).filter(Boolean).join(' ').replace(/^\+ /, '').replace(/^− /, '−')
  m.mark(L.add(`aₙ = ${rule}`), 'done')
  m.step('Read the rule', `Bring all but the first term to the other side: every sign changes. The powers of r become the terms before.`)
  return m.done()
}

/** The growth factor from one term to the next goes to the largest root that is really used. */
export function growth(text: string) {
  const l = readLinear(text)
  const a = linearValues(l, 7)
  if (a.some((x) => !x)) throw new Error('One of the values is 0, so there is nothing to divide by.')
  if (a.some((x) => Math.abs(x) > 99999)) throw new Error('These values grow too fast to show. Take smaller factors.')
  const x = solve(l)
  const m = motion({ id: 'recurrences-growth', eyebrow: 'Characteristic equation', title: `How fast does ${linearText(l)} grow?` })
  const t = m.table('t', ['n', 'aₙ', 'aₙ / aₙ₋₁'], [[0, minus(a[0]), ''], [1, minus(a[1]), (a[1] / a[0]).toFixed(2).replace('-', '−')]])
  t.s.tight = true
  m.step('Divide each term by the one before', 'If aₙ behaves like rⁿ, this quotient settles at r.')
  for (let i = 2; i < 7; i++) {
    m.calm()
    t.mark(t.add([i, minus(a[i]), (a[i] / a[i - 1]).toFixed(2).replace('-', '−')]), 'active')
    if (i % 2 === 0) m.step(`Up to n = ${i}`, `The factor is now ${(a[i] / a[i - 1]).toFixed(2).replace('-', '−')}.`)
  }
  m.calm()
  if (x.kind === 'double') m.step(`Θ(${x.w[1][0] ? 'n·' : ''}${base(x.r)})`, `The root ${minus(x.r)} is there twice${x.w[1][0] ? ', so the factor comes down to it slowly, because of the extra n' : ', but the weight of n·rⁿ is 0'}.`)
  else {
    const order = [0, 1].sort((i, j) => Math.abs(x.r[j]) - Math.abs(x.r[i]))
    const zero = (i: number) => (x.kind === 'two' ? !x.w[i][0] : Math.abs(x.w[i]) < 1e-9)
    const lead = order.find((i) => !zero(i))!
    const show = (r: number) => (Number.isInteger(r) ? minus(r) : r.toFixed(3).replace('-', '−'))
    m.step(`Θ(${Number.isInteger(x.r[lead]) ? base(x.r[lead]) : `${show(x.r[lead])}ⁿ`})`, zero(order[0]) ? `The roots are ${show(x.r[0])} and ${show(x.r[1])}, but the first two values give ${show(x.r[order[0]])} the weight 0. So the smaller root decides.` : `The roots are ${show(x.r[0])} and ${show(x.r[1])}. The one that is larger without its sign wins, because its weight is not 0.`)
  }
  return m.done()
}

export const DIGITS: Record<string, { name: string; zero: (f: number) => number; one: (f: number) => number; z: string; o: string; end: (n: number) => string }> = {
  circle: { name: 'f(2n) = 2f(n) − 1, f(2n + 1) = 2f(n) + 1', zero: (f) => 2 * f - 1, one: (f) => 2 * f + 1, z: 'double and take 1 off', o: 'double and add 1', end: (n) => `The formula: with L the largest power of 2 in ${n}, f = 2(${n} − ${2 ** Math.floor(Math.log2(n))}) + 1.` },
  ones: { name: 'f(2n) = f(n), f(2n + 1) = f(n) + 1', zero: (f) => f, one: (f) => f + 1, z: 'nothing changes', o: 'add 1', end: () => 'Only a 1 adds something, so f(n) is the number of 1s in binary.' },
  length: { name: 'f(n) = f(⌊n/2⌋) + 1', zero: (f) => f + 1, one: (f) => f + 1, z: 'add 1', o: 'add 1', end: (n) => `Every digit adds 1, so f(n) is the number of binary digits: ⌊log₂ ${n}⌋ + 1.` },
}
/** n in binary: reading one more digit is one use of the rule. */
export function digits(text: string, kind: string) {
  const [n, more] = whole(text, 1, 127)
  if (!n || more !== undefined) throw new Error('Write one number from 1 to 127.')
  const K = DIGITS[kind]
  const bits = [...n.toString(2)].map(Number)
  const m = motion({ id: 'recurrences-digits', eyebrow: 'Halving recurrences', title: `f(${n}) with f(1) = 1` })
  const g = m.grid('g', [bits], { title: `${n} in binary` })
  g.s.dense = true
  let [f, k] = [1, 1]
  g.mark(0, 0, 'active')
  m.set({ n: 1, f })
  m.step('Start at the first digit: f(1) = 1', `${K.name}. Halving drops the last digit, so going back up reads one more digit.`)
  bits.slice(1).forEach((b, i) => {
    m.calm(false)
    range(i + 1).forEach((j) => g.mark(0, j, 'done'))
    g.mark(0, i + 1, 'active')
    const was = f
    k = 2 * k + b
    f = b ? K.one(f) : K.zero(f)
    m.set({ n: k, f })
    m.step(`Digit ${b}: f(${k}) = ${f}`, `${k} = 2 × ${(k - b) / 2}${b ? ' + 1' : ''}, so ${b ? K.o : K.z}: ${was === f && !b && kind === 'ones' ? `still ${f}` : `from ${was} to ${f}`}.`)
  })
  m.calm(false)
  bits.forEach((_, i) => g.mark(0, i, 'done'))
  m.step(`f(${n}) = ${f}`, `${plural(bits.length, 'digit')}, so only ${plural(bits.length - 1, 'step')}. ${K.end(n)}`)
  return m.done()
}

/** A circle in which every second one leaves. */
export function josephus(n: number) {
  const names = range(n, 1).map(String)
  const m = motion({ id: 'recurrences-josephus', eyebrow: 'Halving recurrences', title: `${n} in a circle, every second one leaves` })
  const net = new Net(m, circle(names), names.map((v, i) => [v, names[(i + 1) % n]]))
  net.ring = '1'
  net.step('Start at 1', '1 stays, 2 leaves, 3 stays, 4 leaves, and so on round the circle. Who is left?')
  let line = names.slice()
  let i = 1
  while (line.length > 1) {
    const out = line[i % line.length]
    const k = line.indexOf(out)
    net.calm(false)
    const gone = names.filter((v) => !line.includes(v))
    if (gone.length) net.mark(gone, 'gone')
    net.mark(out, 'now')
    net.ring = out
    line = line.filter((v) => v !== out)
    i = k + 1
    const seen = names.length - line.length
    const half = Math.floor(n / 2)
    net.step(`${out} leaves, ${line.length} left`, seen === half ? `One round is over: all even places are gone. ${n % 2 ? 'The count was odd, so 1 leaves next.' : `A circle of ${n / 2} is left, and it starts at 1 again.`}` : `The next one stays, the one after that leaves.`)
  }
  net.calm(true).mark(names.filter((v) => v !== line[0]), 'gone').mark(line[0], 'ok')
  net.ring = line[0]
  const L = 2 ** Math.floor(Math.log2(n))
  net.step(`${line[0]} is left`, `${n} = ${L} + ${n - L}. Once ${n - L} have left, the circle has ${L} people, a power of 2, and the one whose turn it is wins: 2 × ${n - L} + 1 = ${line[0]}.`)
  return net.done()
}

/** The free part, a guess in the shape of the right side, and the two together. */
export function forced(text: string) {
  const r = readRule(text)
  const f = force(r)
  const g = extraText(r)
  if (g === '0') throw new Error('The right side is empty. Add a number, 2n or 2^n.')
  const a = values(r, 5)
  const m = motion({ id: 'recurrences-forced', eyebrow: 'A right side that is not zero', title: `${ruleText(r)}, a₀ = ${minus(r.start)}` })
  const t = m.table('t', ['n', 'free', 'guess', 'aₙ'], a.map((x, i) => [i, '', '', minus(x)]))
  t.s.tight = true
  const rows = t.ids()
  m.step('The values from the rule', `${ruleText(r)}. We look for two columns that add up to this one.`)
  const shape = [...(r.poly[1] ? ['A·n + B'] : r.poly[0] ? ['A'] : []), ...r.pow.map((p) => `C·${p.r}ⁿ`)].join(' + ')
  if (f.bumped) m.step(`${shape} cannot work`, `The free part is a multiple of ${r.c === 1 ? 'a constant' : base(r.c)}, and ${r.c === 1 ? 'the guess starts with a constant too' : 'the guess has the same shape'}. Such a sequence gives 0 on the right side, never ${g}. Multiply the guess by n.`)
  const part = (i: number) => f.parts.reduce((s, p) => s + (p.coef[0] / p.coef[1]) * p.f(i), 0)
  const fr = (v: number, q: number) => fracText(frac(Math.round(v * q), q))
  const q = f.parts.reduce((x, p) => x * p.coef[1], f.W[1])
  const guess = mix(f.parts.map((p) => [p.coef, p.shape]))
  rows.forEach((id, i) => t.set(id, 'guess', fr(part(i), q)).mark(id, 'active', 'guess'))
  m.step(`The guess: ${guess}`, `Put ${f.bumped ? 'the guess with its extra n' : shape} into the rule and compare both sides. That fixes its numbers. It obeys the rule, but starts at ${fr(part(0), q)}.`)
  m.calm()
  rows.forEach((id, i) => t.set(id, 'free', fracText(times(f.W, frac(r.c ** i)))).mark(id, 'active', 'free'))
  m.step(`The free part: ${mix([[f.W, base(r.c)]])}`, `Without the right side, aₙ = ${minus(r.c)}aₙ₋₁ gives W·${base(r.c)}. W makes the start right: W = ${minus(r.start)} − ${fr(part(0), q).replace(/^−(.*)/, '(−$1)')} = ${fracText(f.W)}.`)
  m.calm()
  rows.forEach((id) => t.mark(id, 'done', 'aₙ'))
  m.step(`aₙ = ${forcedText(r, f)}`, 'Free part + guess gives every row. The free part is fitted last, after the guess is known.')
  return m.done()
}
