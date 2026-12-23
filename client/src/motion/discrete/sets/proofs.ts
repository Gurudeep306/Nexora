/* Nexora Motion, discrete: lesson 3.3. Induction, the three routes of a proof, counterexamples, gcd and lcm. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'

/* ── A chain of cases ────────────────────────────────────────────────────── */

interface Claim {
  text: string
  from: number
  /** One case written out; null when it is false. */
  say: (n: number) => string
  true: (n: number) => boolean
  /** Does the usual argument carry case n to case n + 1? */
  step: (n: number) => boolean
  why: string
}
const tri = (n: number) => (n * (n + 1)) / 2
export const CLAIMS: Record<string, Claim> = {
  sum: { text: '1 + … + n = n(n + 1)/2', from: 1, say: (n) => `the sum is ${tri(n)} = ${n} · ${n + 1}/2`, true: () => true, step: () => true, why: 'Add n + 1 to both sides: n(n + 1)/2 + (n + 1) = (n + 1)(n + 2)/2.' },
  pow: { text: '2^n > n²', from: 5, say: (n) => `${2 ** n} > ${n * n}`, true: (n) => 2 ** n > n * n, step: (n) => 2 * n * n > (n + 1) ** 2, why: 'Doubling gives 2^(n+1) > 2n², and 2n² is larger than (n + 1)² from n = 3 on.' },
  cube: { text: '3 divides n³ − n', from: 0, say: (n) => `n³ − n = ${n ** 3 - n}`, true: (n) => (n ** 3 - n) % 3 === 0, step: () => true, why: 'From n to n + 1 the number grows by 3n² + 3n, a multiple of 3.' },
  odd: { text: '1 + 3 + … + (2n − 1) = n²', from: 1, say: (n) => `the sum is ${n * n} = ${n}²`, true: () => true, step: () => true, why: 'Add the next odd number: n² + (2n + 1) = (n + 1)².' },
  horses: { text: 'any n horses have one colour', from: 1, say: (n) => (n === 1 ? 'one horse has one colour' : 'nobody proved this case'), true: (n) => n === 1, step: (n) => n > 1, why: 'Leave out the first horse, then the last. Each group has one colour, and the horses in both groups join the two colours.' },
  next: { text: 'n = n + 1', from: 1, say: (n) => `${n} = ${n + 1} is false`, true: () => false, step: () => true, why: 'If n = n + 1, add 1 to both sides: n + 1 = n + 2. This step is correct.' },
}
const LONG = 8
/** A capital first letter for words; a formula such as n³ − n keeps its own. */
const big = (s: string) => (/^[a-z]{2}/.test(s) ? s[0].toUpperCase() + s.slice(1) : s)
const snake = (n: number): Places => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${i}`, [(i < 4 ? i : 7 - i) * 0.62, i < 4 ? 0 : 0.75]]))

export const dominoes = view<{ claims: string[]; broken?: ('none' | 'base' | 'step')[] }>({
  problems: (d) => d.claims.filter((c) => !CLAIMS[c]).map((c) => `there is no claim “${c}”`),
  controls: (d) => [
    ...(d.claims.length > 1 ? [{ kind: 'choice' as const, key: 'claim', label: 'Claim', options: d.claims.map((c): [string, string] => [c, CLAIMS[c].text]) }] : []),
    ...((d.broken?.length ?? 0) > 1 ? [{ kind: 'choice' as const, key: 'broken', label: 'Leave out', options: d.broken!.map((b): [string, string] => [b, { none: 'Nothing missing', base: 'No base', step: 'One step missing' }[b]]) }] : []),
  ],
  make(d, { claim = d.claims[0], broken = d.broken?.[0] ?? 'none' }) {
    const c = CLAIMS[claim]
    const m = motion({ id: 'sets-dominoes', eyebrow: 'Proofs', title: c.text })
    const n = new Net(m, snake(LONG), [], { directed: true })
    const num = (i: number) => c.from + i
    for (let i = 0; i < LONG; i++) n.label(`${i}`, `${num(i)}`)
    const base = broken !== 'base' && c.true(c.from)
    const gone = (i: number) => (broken === 'step' && i === 3) || !c.step(num(i))
    n.step('One case for each number', `Claim: ${c.text}. A number stands for its case. We may use a case only once it is proved.`)
    for (let i = 0; i < LONG - 1; i++) if (!gone(i)) n.join(`${i}`, `${i + 1}`)
    const hole = Array.from({ length: LONG - 1 }, (_, i) => i).find(gone)
    n.step(hole === undefined ? 'The step: each case proves the next one' : `The step fails from ${num(hole)} to ${num(hole + 1)}`, hole === undefined || broken === 'step' ? `${c.why}${broken === 'step' ? ' Here one arrow was left out.' : ''}` : `${c.why} With ${num(hole + 1)} horses the two groups share nobody.`)
    if (base) n.mark('0', 'now')
    else n.mark('0', 'bad')
    n.step(base ? `The base: case ${c.from}` : 'No base: nothing starts', base ? `Checked by hand: ${c.say(c.from)}. This is the push.` : c.true(c.from) ? 'All arrows are there, but no case was ever checked. An arrow only says: if this one, then the next.' : `${big(c.say(c.from))}. Correct arrows carry nothing when no case is true.`)
    if (base) {
      let i = 0
      n.calm(true).mark('0', 'on')
      while (i < LONG - 1 && !gone(i)) {
        n.calm().markEdge(`${i}`, `${i + 1}`, 'on').mark(`${++i}`, 'on')
        if (i < 3) n.step(`Case ${num(i - 1)} proves case ${num(i)}`, `${big(c.say(num(i)))}.`)
      }
      if (i === LONG - 1) n.step('And so on, for every number', 'Name any number: the run reaches it after finitely many steps. That is all induction says.')
      else {
        n.mark(`${i + 1}`, 'bad')
        n.step(`The run stops at case ${num(i)}`, `Nothing leads to case ${num(i + 1)}. The cases after it stay unproved, however good their arrows are.`)
      }
    }
    return n.done()
  },
})

/** Strong induction: a step of length `jump` needs that many base cases. */
export const strong = view<{ from: number; jump: number; bases: string[]; claim: string }>({
  controls: (d) => [{ kind: 'number', key: 'b', label: 'Base cases', min: 1, max: d.jump, value: d.jump }],
  make(d, { b }) {
    const bases = Number(b)
    const m = motion({ id: 'sets-strong', eyebrow: 'Proofs', title: d.claim })
    const total = d.jump * 3
    const n = new Net(m, Object.fromEntries(Array.from({ length: total }, (_, i) => [`${d.from + i}`, [(i % d.jump) * 0.62, Math.floor(i / d.jump) * 0.72]])), [], { directed: true })
    n.step(`Claim: ${d.claim}`, `The cases from ${d.from} to ${d.from + total - 1}. One more ${d.jump} always works: from case n we reach case n + ${d.jump}.`)
    for (let i = 0; i + d.jump < total; i++) n.join(`${d.from + i}`, `${d.from + i + d.jump}`)
    n.step(`The step jumps by ${d.jump}`, `Case n + ${d.jump} rests on case n, not on the case just before it. So the arrows make ${d.jump} separate chains.`)
    const ok = Array.from({ length: bases }, (_, i) => `${d.from + i}`)
    n.mark(ok, 'now')
    n.step(`${bases} base ${bases === 1 ? 'case' : 'cases'}`, `${ok.map((k, i) => `${k} = ${d.bases[i]}`).join('; ')}.`)
    n.calm(true)
    for (let i = 0; i < total; i++) if (i % d.jump < bases) n.mark(`${d.from + i}`, 'on')
    for (let i = 0; i + d.jump < total; i++) if (i % d.jump < bases) n.markEdge(`${d.from + i}`, `${d.from + i + d.jump}`, 'on')
    const left = Array.from({ length: total }, (_, i) => i).filter((i) => i % d.jump >= bases)
    n.mark(left.map((i) => `${d.from + i}`), 'bad')
    n.step(left.length ? `${d.jump - bases} of the ${d.jump} chains never start` : `All ${d.jump} chains run`, left.length ? `${d.from + left[0]} was never checked, so nothing above it in its chain is proved.` : `A step of length ${d.jump} needs ${d.jump} base cases in a row, one for each chain.`)
    return n.done()
  },
})

/* ── The polygon gains a corner ──────────────────────────────────────────── */

export const polygon = view<{ n: number }>({
  controls: (d) => [{ kind: 'number', key: 'n', label: 'Corners at the start', min: 3, max: 7, value: d.n }],
  make(_, { n: num }) {
    const k = Number(num)
    const old = Array.from({ length: k }, (_, i) => `${i + 1}`)
    const v = `${k + 1}`
    const m = motion({ id: 'sets-polygon', eyebrow: 'Proofs', title: 'One more corner, n − 1 more diagonals' })
    const diag = (n: number) => (n * (n - 3)) / 2
    const r = 1.05
    const n = new Net(m, circle(old, r))
    old.forEach((a, i) => n.join(a, old[(i + 1) % k], { tone: 'on' }))
    n.step(`${k} corners, ${k} sides`, 'The filled lines are the sides. A diagonal joins two corners that are not neighbours.')
    old.forEach((a, i) => old.slice(i + 2).forEach((b) => !(a === '1' && b === `${k}`) && n.join(a, b)))
    n.step(`${diag(k)} diagonals: ${k} · ${k - 3} / 2`, k === 3 ? 'In a triangle every corner is next to every other. This is the base case: 0 diagonals.' : `Assume the formula for ${k} corners. Now one corner more.`)
    n.add(v, [0, 0], { tone: 'now' }).move(circle([...old, v], r))
    n.join(`${k}`, v, { tone: 'on' }).join('1', v, { tone: 'on' })
    n.step(`Corner ${v} goes between ${k} and 1`, `It brings two new sides. All old diagonals stay diagonals.`)
    n.markEdge('1', `${k}`, 'now')
    n.step(`The old side from ${k} to 1 is inside now`, 'It was a side and becomes a diagonal: 1 more.')
    for (let i = 2; i < k; i++) n.join(v, `${i}`, { tone: 'now' })
    n.step(`Corner ${v} sends out ${k - 2} ${k === 3 ? 'diagonal' : 'diagonals'}`, `One to every old corner except its two neighbours: ${k} − 2 = ${k - 2}. New in all: ${k - 2} + 1 = ${k - 1}.`)
    n.calm()
    n.step(`${diag(k)} + ${k - 1} = ${diag(k + 1)} diagonals`, `The formula gives ${k + 1} · ${k - 2} / 2 = ${diag(k + 1)}. The step works for every n: n(n − 3)/2 + (n − 1) = (n + 1)(n − 2)/2.`)
    return n.done()
  },
})

/** 1 + … + (m + n) cut into two triangles and a rectangle. */
export const triangle = view<{ m: number; n: number }>({
  controls: (d) => [
    { kind: 'number', key: 'm', label: 'm', min: 1, max: 4, value: d.m },
    { kind: 'number', key: 'n', label: 'n', min: 1, max: 4, value: d.n },
  ],
  make(_, i) {
    const [a, b] = [Number(i.m), Number(i.n)]
    const mo = motion({ id: 'sets-triangle', eyebrow: 'Proofs', title: 'One triangle, three pieces' })
    const at: Places = {}
    for (let r = 1; r <= a + b; r++) for (let c = 1; c <= r; c++) at[`${r}.${c}`] = [c * 0.32, r * 0.32]
    const n = new Net(mo, at)
    const dots = Object.keys(at)
    dots.forEach((d) => n.label(d, ''))
    const cut = (f: (r: number, c: number) => boolean) => dots.filter((d) => f(...(d.split('.').map(Number) as [number, number])))
    const [top, box, tail] = [cut((r) => r <= a), cut((r, c) => r > a && c <= a), cut((r, c) => r > a && c > a)]
    n.step(`1 + 2 + … + ${a + b} = ${tri(a + b)} dots`, `Row k has k dots, and there are m + n = ${a + b} rows.`)
    n.mark(top, 'now')
    n.step(`${a === 1 ? 'The first row' : `The first ${a} rows`}: sum(${a}) = ${tri(a)}`, 'They form a smaller triangle of the same kind.')
    n.calm(true).mark(box, 'now')
    n.step(`A rectangle: m · n = ${a * b}`, `${b === 1 ? 'The other row starts' : `Each of the other ${b} rows starts`} with ${a} ${a === 1 ? 'dot' : 'dots'}: ${b} times ${a}.`)
    n.calm(true).mark(tail, 'now')
    n.step(`What is left: sum(${b}) = ${tri(b)}`, `Row m + k keeps k dots after the first ${a}. Again a triangle.`)
    n.calm(true)
    top.forEach((d) => n.colour(d, 1))
    box.forEach((d) => n.colour(d, 2))
    tail.forEach((d) => n.colour(d, 3))
    n.step(`${tri(a + b)} = ${tri(a)} + ${tri(b)} + ${a * b}`, 'sum(m + n) = sum(m) + sum(n) + mn. The induction on n adds one row at a time; the picture shows all rows at once.')
    return n.done()
  },
})

/* ── Three routes ────────────────────────────────────────────────────────── */

interface Route {
  ok: boolean
  start: string
  mid: string
  end: string
}
interface Routes {
  claim: string
  /** p, q, not p, not q, at most 11 characters. */
  p: string
  q: string
  np: string
  nq: string
  direct: Route
  contra: Route
  clash: Route
}
export const routes = view<{ claims: Routes[]; first?: 'direct' | 'contra' | 'clash' }>({
  problems: (d) => d.claims.flatMap((c) => [c.p, c.q, c.np, c.nq].filter((x) => x.length > 11).map((x) => `“${x}” is longer than 11 characters`)),
  controls: (d) => [
    ...(d.claims.length > 1 ? [{ kind: 'choice' as const, key: 'c', label: 'Claim', options: d.claims.map((c, i): [string, string] => [`${i}`, c.claim]) }] : []),
    { kind: 'choice', key: 'r', label: 'Route', options: [['direct', 'Direct'], ['contra', 'Contrapositive'], ['clash', 'Contradiction']], value: d.first },
  ],
  make(d, { c = '0', r }) {
    const x = d.claims[Number(c)]
    const way = x[r as 'direct' | 'contra' | 'clash']
    const m = motion({ id: 'sets-routes', eyebrow: 'Proofs', title: x.claim })
    const n = new Net(m, { p: [0, 0], q: [1.55, 0], np: [0, 1.5], nq: [1.55, 1.5] }, [], { directed: true })
    n.label('p', x.p).label('q', x.q).label('np', x.np).label('nq', x.nq)
    if (r === 'clash') n.add('no', [0.78, 0.75], { label: 'clash' })
    const from = r === 'direct' ? ['p'] : r === 'contra' ? ['nq'] : ['p', 'nq']
    n.step(`Claim: ${x.claim}`, `Given: ${x.p}. Wanted: ${x.q}. Below them stand the two opposites.`)
    n.mark(from, 'now')
    n.step({ direct: `Start from ${x.p}`, contra: `Start from ${x.nq}`, clash: `Suppose ${x.p} and ${x.nq} together` }[r]!, way.start)
    const go = () => (r === 'direct' ? n.join('p', 'q', { tone: way.ok ? 'on' : 'bad', dash: !way.ok }) : r === 'contra' ? n.join('nq', 'np', { tone: way.ok ? 'on' : 'bad', dash: !way.ok }) : n.join('p', 'no', { tone: 'on' }).join('nq', 'no', { tone: 'on' }))
    go()
    n.step(way.ok ? 'Work forward' : 'Stuck', way.mid)
    if (way.ok) {
      n.calm(true).mark({ direct: 'q', contra: 'np', clash: 'no' }[r]!, r === 'clash' ? 'bad' : 'ok')
      if (r !== 'direct') n.join('p', 'q', { tone: 'ok' })
    } else n.calm(true).mark(from, 'seen')
    n.step(way.ok ? `Proved: ${x.claim}` : 'Take another route', way.end)
    return n.done()
  },
})

/* ── Look for a counterexample ───────────────────────────────────────────── */

const prime = (k: number) => k > 1 && !Array.from({ length: Math.floor(Math.sqrt(k)) - 1 }, (_, i) => i + 2).some((q) => k % q === 0)
const factor = (k: number) => Array.from({ length: k }, (_, i) => i + 2).find((q) => k % q === 0)!
export const HUNTS: Record<string, { text: string; from: number; to: number; ok: (n: number) => boolean; say: (n: number) => string }> = {
  p41: { text: 'n² + n + 41 is prime', from: 0, to: 44, ok: (n) => prime(n * n + n + 41), say: (n) => ((v) => (prime(v) ? `${v} is prime` : `${v} = ${factor(v)} · ${v / factor(v)}`))(n * n + n + 41) },
  p11: { text: 'n² − n + 11 is prime', from: 1, to: 15, ok: (n) => prime(n * n - n + 11), say: (n) => ((v) => (prime(v) ? `${v} is prime` : `${v} = ${factor(v)} · ${v / factor(v)}`))(n * n - n + 11) },
  pow: { text: '2^n ≥ n²', from: 0, to: 9, ok: (n) => 2 ** n >= n * n, say: (n) => `${2 ** n} against ${n * n}` },
  six: { text: '6 divides n(n + 1)(n + 2)', from: 1, to: 20, ok: (n) => (n * (n + 1) * (n + 2)) % 6 === 0, say: (n) => `the product is ${n * (n + 1) * (n + 2)}` },
}
export const hunt = view<{ claims: string[] }>({
  problems: (d) => d.claims.filter((c) => !HUNTS[c]).map((c) => `there is no claim “${c}”`),
  controls: (d) => (d.claims.length > 1 ? [{ kind: 'choice', key: 'c', label: 'Claim', options: d.claims.map((c): [string, string] => [c, HUNTS[c].text]) }] : []),
  make(d, { c = d.claims[0] }) {
    const h = HUNTS[c]
    const nums = Array.from({ length: h.to - h.from + 1 }, (_, i) => h.from + i)
    const cols = 5
    const g0 = Array.from({ length: Math.ceil(nums.length / cols) }, (_, r) => Array.from({ length: cols }, (_, k) => nums[r * cols + k] ?? null))
    const m = motion({ id: 'sets-hunt', eyebrow: 'Proofs', title: h.text })
    const g = m.grid('g', g0)
    g.s.dense = true
    m.step(`Claim: ${h.text} for every n`, `“Every” is refused by one number. Try them in order, from n = ${h.from}.`)
    const bad = nums.findIndex((n) => !h.ok(n))
    for (let r = 0; r < g0.length; r++) {
      m.calm()
      const row = nums.slice(r * cols, r * cols + cols)
      const miss = row.findIndex((n) => !h.ok(n))
      row.forEach((_, k) => (miss < 0 || k < miss ? g.mark(r, k, 'done') : k === miss && g.mark(r, k, 'error')))
      const last = row[miss < 0 ? row.length - 1 : miss]
      if (miss >= 0) {
        m.step(`n = ${last} breaks it`, `${h.say(last)}. One counterexample, and the claim is false, although ${bad} ${bad === 1 ? 'number' : 'numbers'} before it worked.`)
        return m.done()
      }
      m.step(`n = ${row[0]} to ${last}: all fine`, `For n = ${last}: ${h.say(last)}. Good cases are not a proof. Go on.`)
    }
    m.calm()
    m.step(`No counterexample up to ${h.to}`, 'Now stop trying and look for a reason: of three numbers in a row one is divisible by 3, and at least one is even.')
    return m.done()
  },
})

/* ── Towers of primes ────────────────────────────────────────────────────── */

export function primes(k: number): number[] {
  const out: number[] = []
  for (let q = 2; k > 1; q++)
    while (k % q === 0) {
      out.push(q)
      k /= q
    }
  return out
}
export const towers = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own two numbers, such as 12 18', tries: d.tries, max: 9 }],
  make(_, { w }) {
    const [a, b, more] = w.trim().split(/[\s,]+/).map(Number)
    if (more !== undefined || ![a, b].every((x) => Number.isInteger(x) && x > 1 && x < 1000)) throw new Error('Write two whole numbers from 2 to 999.')
    const [fa, fb] = [primes(a), primes(b)]
    const all = [...new Set([...fa, ...fb])].sort((x, y) => x - y)
    const e = (f: number[], p: number) => f.filter((q) => q === p).length
    const wide = all.reduce((s, p) => s + Math.max(e(fa, p), e(fb, p)), 0)
    if (wide > 8) throw new Error('These two have too many prime factors for the drawing. Try smaller numbers.')
    const m = motion({ id: 'sets-towers', eyebrow: 'Proofs', title: `gcd and lcm of ${a} and ${b}` })
    const col: Record<number, number> = {}
    all.reduce((c, p) => ((col[p] = c), c + Math.max(e(fa, p), e(fb, p))), 0)
    const at: Places = { a: [0, 0], b: [0, 0.55], g: [0, 1.35], l: [0, 1.9] }
    const x = (p: number, i: number) => 0.62 + (col[p] + i) * 0.42
    const n = new Net(m, { a: at.a, b: at.b })
    n.label('a', 'a').label('b', 'b')
    for (const [who, f, y] of [['a', fa, 0], ['b', fb, 0.55]] as const) for (const p of all) for (let i = 0; i < e(f, p); i++) n.add(`${who}${p}.${i}`, [x(p, i), y], { label: `${p}` })
    const prod = (f: number[]) => f.join(' · ')
    n.step(`${a} = ${prod(fa)} and ${b} = ${prod(fb)}`, `Write both numbers as rows of primes, the same primes under each other. Row a is ${a}, row b is ${b}.`)
    n.add('g', at.g, { label: 'gcd' }).add('l', at.l, { label: 'lcm' })
    for (const p of all) {
      const [ea, eb] = [e(fa, p), e(fb, p)]
      const [low, high] = ea <= eb ? ['a', 'b'] : ['b', 'a']
      n.calm(true)
      for (let i = 0; i < Math.min(ea, eb); i++) n.move({ [`${low}${p}.${i}`]: [x(p, i), at.g[1]] }).mark(`${low}${p}.${i}`, 'now')
      for (let i = 0; i < Math.max(ea, eb); i++) n.move({ [`${high}${p}.${i}`]: [x(p, i), at.l[1]] }).mark(`${high}${p}.${i}`, 'now')
      n.step(`Prime ${p}: ${Math.min(ea, eb)} to the gcd, ${Math.max(ea, eb)} to the lcm`, `The gcd divides both numbers, so it takes the shorter row. The lcm is divided by both, so it takes the longer one.`)
    }
    const g = all.flatMap((p) => Array<number>(Math.min(e(fa, p), e(fb, p))).fill(p))
    const l = all.flatMap((p) => Array<number>(Math.max(e(fa, p), e(fb, p))).fill(p))
    const val = (f: number[]) => f.reduce((s, p) => s * p, 1)
    n.calm(true)
    n.step(`gcd = ${val(g)}, lcm = ${val(l)}`, `Every block of a and b was used once. So gcd · lcm = a · b: ${val(g)} · ${val(l)} = ${a * b}.${g.length ? '' : ' The gcd got no prime at all, so it is 1.'}`)
    return n.done()
  },
})
