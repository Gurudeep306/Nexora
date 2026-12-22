/* Discrete Mathematics: predicted question families. */
import { F, pool, R, tbl, mat, range, sum, C, fact, gcd, rng, graphFig, circlePts, rawFig, T } from '../lib.mjs'
const s = 'dm'

/* ── Small tools ── */
const LET = 'ABCDEFGHIJKL'
/** Every array of length n with entries 0 … q-1. */
function* words(q, n) {
  const w = Array(n).fill(0)
  for (;;) {
    yield w
    let i = n - 1
    while (i >= 0 && w[i] === q - 1) w[i--] = 0
    if (i < 0) return
    w[i]++
  }
}
const countWords = (q, n, ok) => { let c = 0; for (const w of words(q, n)) if (ok(w)) c++; return c }
/** Distinct arrangements of a multiset (an array of symbols). */
function* arrange(xs) {
  const m = new Map()
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1)
  const cur = []
  function* go() {
    if (cur.length === xs.length) { yield cur; return }
    for (const [x, c] of m) if (c) { m.set(x, c - 1); cur.push(x); yield* go(); cur.pop(); m.set(x, c) }
  }
  yield* go()
}
const countPerms = (xs, ok) => { let c = 0; for (const p of arrange(xs)) if (ok(p)) c++; return c }
function* choose(a, m, i = 0, cur = []) { if (cur.length === m) { yield cur; return } for (let j = i; j < a.length; j++) yield* choose(a, m, j + 1, [...cur, a[j]]) }
const surj = (n, q) => sum(range(0, q).map((j) => (-1) ** j * C(q, j) * (q - j) ** n))
const derange = (n) => (n === 0 ? 1 : n === 1 ? 0 : (n - 1) * (derange(n - 1) + derange(n - 2)))
const stir = (n, k) => surj(n, k) / fact(k)
const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const plus = (xs) => xs.join(' + ')
const lcm = (a, b) => (a / gcd(a, b)) * b

/* ── Counting ── */
const ALPH = { 3: R`$\{a, b, c\}$`, 4: R`$\{a, b, c, d\}$`, 5: R`$\{a, b, c, d, e\}$` }
F({
  id: 'dm-strings-adjacent', s, tp: 'combinatorics', m: 1, w: 0.9, tpl: 'dm.count', tags: ['counting', 'strings'], basis: ['cse-2025-1-cs-20', 'cse-2022-cs-22', 'cse-2021-1-cs-19'],
  gen(r) {
    const q = r.pick([3, 3, 4])
    const n = r.int(5, q === 3 ? 8 : 6)
    const no2 = (w) => w.every((x, i) => !i || x !== w[i - 1])
    const V = r.pick([
      () => ({ t: R`The number of strings of length ${n} over the alphabet ${ALPH[q]} in which no two neighbouring symbols are equal is ______.`, v: q * (q - 1) ** (n - 1), ok: no2, st: [['First symbol', `It can be any of the ${q} symbols.`], ['Every later symbol', `It must differ from the symbol just before it, so it has $${q} - 1 = ${q - 1}$ choices, whatever came earlier.`], ['Multiply', R`$${q} \times ${q - 1}^{${n - 1}} = ${q * (q - 1) ** (n - 1)}$`]] }),
      () => { const [a, b] = [q ** n, q * (q - 1) ** (n - 1)]; return { t: R`Consider strings of length ${n} over the alphabet ${ALPH[q]}. The number of such strings that contain at least one pair of equal neighbouring symbols is ______.`, v: a - b, ok: (w) => !no2(w), st: [['Count the opposite', `Strings with no equal neighbours: ${q} choices for the first symbol and ${q - 1} for each later one.`], ['Put in the numbers', R`$${q} \times ${q - 1}^{${n - 1}} = ${b}$ strings have no equal neighbours, out of $${q}^{${n}} = ${a}$ strings in all.`], ['Subtract', `$${a} - ${b} = ${a - b}$`]] } },
      () => { const t = r.int(2, 3); const v = C(n - t + 1, t) * (q - 1) ** (n - t); return { t: R`The number of strings of length ${n} over the alphabet ${ALPH[q]} that contain exactly ${NUM[t]} $a$'s, no two of which are next to each other, is ______.`, v, ok: (w) => w.filter((x) => !x).length === t && w.every((x, i) => !i || x || w[i - 1]), st: [['Write the other symbols first', `The other $${n} - ${t} = ${n - t}$ places hold symbols that are not $a$: $${q - 1}^{${n - t}} = ${(q - 1) ** (n - t)}$ ways.`], ['Insert the a’s in the gaps', R`These ${n - t} symbols make ${n - t + 1} gaps (both ends included). At most one $a$ goes into each gap: $\binom{${n - t + 1}}{${t}} = ${C(n - t + 1, t)}$ ways.`], ['Multiply', R`$${(q - 1) ** (n - t)} \times ${C(n - t + 1, t)} = ${v}$`]] } },
      () => { const v = C(n + q - 1, q - 1); return { t: R`Let the symbols of the alphabet ${ALPH[q]} be ordered alphabetically. The number of strings of length ${n} over this alphabet whose symbols, read from left to right, are in non-decreasing order is ______.`, v, ok: (w) => w.every((x, i) => !i || x >= w[i - 1]), st: [['Find what decides the string', 'Once we know how many times each symbol occurs, the sorted string is fixed.'], ['Turn it into an equation', `Count the non-negative solutions of $${plus(range(1, q).map((i) => `x_${i}`))} = ${n}$.`], ['Stars and bars', R`$\binom{${n} + ${q} - 1}{${q} - 1} = \binom{${n + q - 1}}{${q - 1}} = ${v}$`]] } },
      () => { const c = r.int(2, 3); const v = C(n, c) * (q - 1) ** (n - c); const v2 = sum(range(0, c).map((i) => C(n, i) * (q - 1) ** (n - i))); const atMost = r.bool(); return { t: R`The number of strings of length ${n} over the alphabet ${ALPH[q]} that contain ${atMost ? 'at most' : 'exactly'} ${NUM[c]} $a$'s is ______.`, v: atMost ? v2 : v, ok: (w) => { const z = w.filter((x) => !x).length; return atMost ? z <= c : z === c }, st: [['Fix the number of a’s', R`With exactly $i$ $a$'s: choose their places in $\binom{${n}}{i}$ ways and fill the other places in $${q - 1}^{${n} - i}$ ways.`], ['Put in the numbers', (atMost ? range(0, c) : [c]).map((i) => R`- $i = ${i}$: $\binom{${n}}{${i}} \times ${q - 1}^{${n - i}} = ${C(n, i) * (q - 1) ** (n - i)}$`).join('\n')], ['Answer', atMost ? `$${plus(range(0, c).map((i) => C(n, i) * (q - 1) ** (n - i)))} = ${v2}$` : `The count is **${v}**.`]] } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Build the string from left to right, or count the opposite, so that every place has a fixed number of choices.', con: ['Product rule', 'Counting the complement'], st: V.st, ver: 'Listing all the strings by a program gives the same count.', chk: () => countWords(q, n, V.ok) }
  },
})
F({
  id: 'dm-strings-all', s, tp: 'combinatorics', m: 2, w: 1.1, lv: 3, tpl: 'dm.count', tags: ['counting', 'inclusion-exclusion', 'strings'], basis: ['cse-2025-1-cs-20', 'cse-2015-2-cs-40', 'cse-2021-1-cs-19'],
  gen(r) {
    const V = r.pick([
      () => { const q = r.pick([3, 4]); const n = r.int(q + 2, q === 3 ? 9 : 8); const g = (j) => (j === 1 ? 0 : j * (j - 1) ** (n - 1)); const js = range(0, q - 2); return { q, n, t: R`The number of strings of length ${n} over the alphabet ${ALPH[q]} that use every symbol of the alphabet at least once and have no two equal symbols next to each other is ______.`, v: sum(js.map((i) => (-1) ** i * C(q, i) * g(q - i))), ok: (w) => new Set(w).size === q && w.every((x, i) => !i || x !== w[i - 1]), st: [['Drop the first condition', `If only $j$ chosen symbols may be used, the number of strings with no equal neighbours is $j (j - 1)^{${n - 1}}$.`], ['Values of this count', tbl(['$j$', `$j(j-1)^{${n - 1}}$`, 'ways to choose the $j$ symbols'], range(1, q).reverse().map((j) => [j, g(j), C(q, j)]))], ['Inclusion-exclusion on the missing symbols', `$${js.map((i) => `${i ? (i % 2 ? '- ' : '+ ') : ''}${C(q, i)} \\times ${g(q - i)}`).join(' ')} = ${sum(js.map((i) => (-1) ** i * C(q, i) * g(q - i)))}$`]] } },
      () => { const q = r.pick([3, 4]); const n = r.int(q + 1, q === 3 ? 9 : 8); const js = range(0, q - 1); const v = surj(n, q); return { q, n, t: R`${r.pick([R`The number of strings of length ${n} over the alphabet ${ALPH[q]} in which every symbol of the alphabet occurs at least once is ______.`, `${n} different jobs are given to ${q} different servers. Each job goes to exactly one server, and every server gets at least one job. The number of ways to assign the jobs is ______.`])}`, v, ok: (w) => new Set(w).size === q, st: [['Count without the condition', `Each of the ${n} places has ${q} choices: $${q}^{${n}} = ${q ** n}$.`], ['Remove those that miss something', R`Inclusion-exclusion: $\sum_{j=0}^{${q - 1}} (-1)^j \binom{${q}}{j} (${q} - j)^{${n}}$.`], ['Compute', `$${js.map((i) => `${i ? (i % 2 ? '- ' : '+ ') : ''}${C(q, i)} \\times ${(q - i) ** n}`).join(' ')} = ${v}$`]] } },
      () => { const q = r.pick([3, 4, 5]); const n = r.int(4, q === 3 ? 9 : 6); const v = (q - 1) ** n + (-1) ** n * (q - 1); const a = q * (q - 1) ** (n - 1); return { q, n, t: `${n} lamps are fixed around a circle at positions 1 to ${n}. Each lamp is set to one of ${q} colours, and no two neighbouring lamps may have the same colour (lamp ${n} and lamp 1 are neighbours). The positions are fixed, so rotations count as different. The number of ways to set the lamps is ______.`, v, ok: (w) => w.every((x, i) => x !== w[(i + 1) % n]), st: [['Break the circle', R`Let $c_n$ be the count for a circle of $n$ lamps. In a row, there are $${q} \times ${q - 1}^{n-1}$ settings. They split into those whose ends differ ($c_n$) and those whose ends agree. When the ends agree, join them into one lamp: $c_{n-1}$.`], ['Recurrence', R`$c_n = ${q} \times ${q - 1}^{n-1} - c_{n-1}$ with $c_2 = ${q} \times ${q - 1} = ${q * (q - 1)}$.`], ['Compute', tbl(['$n$', `row count`, '$c_n$'], range(2, n).map((i) => [i, q * (q - 1) ** (i - 1), (q - 1) ** i + (-1) ** i * (q - 1)]))]], sc: R`The closed form is $(q-1)^n + (-1)^n (q-1)$, here $${q - 1}^{${n}} ${n % 2 ? '-' : '+'} ${q - 1} = ${v}$.` } },
      () => { const n = r.int(5, 8); const q = 4; const v = q ** n - 2 * (q - 1) ** n + (q - 2) ** n; return { q, n, t: R`The number of strings of length ${n} over the alphabet ${ALPH[q]} that contain at least one $a$ and at least one $b$ is ______.`, v, ok: (w) => w.includes(0) && w.includes(1), st: [['All strings', `$4^{${n}} = ${4 ** n}$`], ['Strings that miss a symbol', `Without $a$: $3^{${n}} = ${3 ** n}$. Without $b$: the same number. Without both: $2^{${n}} = ${2 ** n}$.`], ['Inclusion-exclusion', R`$${4 ** n} - 2 \times ${3 ** n} + ${2 ** n} = ${v}$`]] } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Count with fewer restrictions first, then remove the unwanted cases by inclusion-exclusion.', con: ['Inclusion-exclusion', 'Product rule'], st: V.st, ...(V.sc ? { sc: V.sc } : {}), pit: 'Subtracting only the cases that miss one symbol removes the cases that miss two symbols more than once. They must be added back.', chk: () => countWords(V.q, V.n, V.ok) }
  },
})
F({
  id: 'dm-integer-solutions', s, tp: 'combinatorics', m: 2, w: 1.1, tpl: 'dm.count', tags: ['stars-and-bars', 'inclusion-exclusion', 'counting'], basis: ['cse-2015-3-cs-5', 'cse-2014-1-cs-37', 'cse-2022-cs-26'],
  gen(r) {
    const kk = r.int(3, 4)
    const X = range(1, kk).map((i) => `x_${i}`)
    const enumS = (n, ok) => countWords(n + 1, kk, (w) => ok(w, sum(w)))
    const V = r.pick([
      () => { const u = r.int(3, 7); const n = r.int(u + 2, Math.min(kk * u - 2, 16)); const js = range(0, kk).filter((j) => n - j * (u + 1) >= 0); const v = sum(js.map((j) => (-1) ** j * C(kk, j) * C(n - j * (u + 1) + kk - 1, kk - 1))); return { t: r.bool() ? R`The number of integer solutions of $${plus(X)} = ${n}$ with $0 \le x_i \le ${u}$ for every $i$ is ______.` : `${n} identical licences are shared among ${kk} different departments. A department may get none, but no department may get more than ${u}. The number of ways to share the licences is ______.`, v, chk: () => enumS(n, (w, t) => t === n && w.every((x) => x <= u)), st: [['Ignore the upper limit', R`Non-negative solutions: $\binom{${n} + ${kk - 1}}{${kk - 1}} = ${C(n + kk - 1, kk - 1)}$.`], ['Solutions that break the limit', R`If $j$ chosen variables are at least ${u + 1}, subtract ${u + 1} from each of them. Then $\binom{${n} - ${u + 1}j + ${kk - 1}}{${kk - 1}}$ solutions remain, and the $j$ variables can be chosen in $\binom{${kk}}{j}$ ways.`], ['Inclusion-exclusion', `$${js.map((j) => `${j ? (j % 2 ? '- ' : '+ ') : ''}${C(kk, j)} \\times ${C(n - j * (u + 1) + kk - 1, kk - 1)}`).join(' ')} = ${v}$`]] } },
      () => { const lo = X.map(() => r.int(0, 3)); if (!sum(lo)) lo[0] = 2; const n = sum(lo) + r.int(5, 10); const m = n - sum(lo); const v = C(m + kk - 1, kk - 1); return { t: R`The number of integer solutions of $${plus(X)} = ${n}$ that satisfy ${andList(X.map((x, i) => R`$${x} \ge ${lo[i]}$`))} is ______.`, v, chk: () => enumS(n, (w, t) => t === n && w.every((x, i) => x >= lo[i])), st: [['Remove the lower limits', R`Put $y_i = x_i - \ell_i$, where $\ell_i$ is the lower limit. Then $y_i \ge 0$ and the $y_i$ add up to $${n} - ${sum(lo)} = ${m}$.`], ['Stars and bars', R`$\binom{${m} + ${kk} - 1}{${kk} - 1} = \binom{${m + kk - 1}}{${kk - 1}} = ${v}$`]] } },
      () => { const n = r.int(8, 15); const lo = r.int(1, 2); const m = n - kk * lo; const v = C(m + kk, kk); return { t: R`The number of ${kk}-tuples of integers $(${X.join(', ')})$ with $x_i \ge ${lo}$ for every $i$ and $${plus(X)} \le ${n}$ is ______.`, v, chk: () => enumS(n, (w, t) => t <= n && w.every((x) => x >= lo)), st: [['Remove the lower limits', R`Put $y_i = x_i - ${lo}$. Then $y_i \ge 0$ and $\sum y_i \le ${n} - ${kk * lo} = ${m}$.`], ['Turn the inequality into an equation', R`Add one slack variable $y_{${kk + 1}} \ge 0$, so that the sum is exactly ${m}. Now there are ${kk + 1} variables.`], ['Stars and bars', R`$\binom{${m} + ${kk}}{${kk}} = ${v}$`]] } },
      () => { const h = r.int(4, 8); const n = 2 * h + kk; const v = C(h + kk - 1, kk - 1); return { t: R`The number of solutions of $${plus(X)} = ${n}$ in which every $x_i$ is a positive odd integer is ______.`, v, chk: () => enumS(n, (w, t) => t === n && w.every((x) => x % 2)), st: [['Write the odd numbers', R`Put $x_i = 2y_i + 1$ with $y_i \ge 0$.`], ['New equation', R`$2\sum y_i + ${kk} = ${n}$, so $\sum y_i = ${h}$.`], ['Stars and bars', R`$\binom{${h} + ${kk} - 1}{${kk} - 1} = ${v}$`]] } },
      () => { const u = r.int(2, 4); const n = r.int(8, 13); const v = C(n + kk - 1, kk - 1) - C(n - u - 1 + kk - 1, kk - 1); return { t: R`The number of non-negative integer solutions of $${plus(X)} = ${n}$ with $x_1 \le ${u}$ is ______.`, v, chk: () => enumS(n, (w, t) => t === n && w[0] <= u), st: [['Ignore the limit', R`$\binom{${n + kk - 1}}{${kk - 1}} = ${C(n + kk - 1, kk - 1)}$ solutions.`], ['Count those that break it', R`With $x_1 \ge ${u + 1}$, put $x_1 = y + ${u + 1}$: the sum becomes ${n - u - 1}, which has $\binom{${n - u - 1 + kk - 1}}{${kk - 1}} = ${C(n - u - 1 + kk - 1, kk - 1)}$ solutions.`], ['Subtract', `$${C(n + kk - 1, kk - 1)} - ${C(n - u - 1 + kk - 1, kk - 1)} = ${v}$`]] } },
    ])()
    return { t: V.t, nat: V.v, ap: R`The equation $y_1 + \dots + y_k = n$ with $y_i \ge 0$ has $\binom{n + k - 1}{k - 1}$ solutions. Change the variables, or use inclusion-exclusion, to reach this form.`, con: ['Stars and bars', 'Change of variable'], st: V.st, ver: 'Trying all tuples by a program gives the same count.', chk: V.chk }
  },
})
F({
  id: 'dm-divisibility', s, tp: 'combinatorics', m: 1, w: 0.6, tpl: 'dm.count', tags: ['inclusion-exclusion', 'counting', 'divisibility'], basis: ['cse-2017-1-cs-47', 'cse-2015-1-cs-26'],
  gen(r) {
    const N = r.pick([100, 120, 150, 200, 250, 300, 360, 400, 500, 600, 1000])
    const D = r.pick([[2, 3, 5], [3, 5, 7], [2, 3, 7], [2, 5, 7], [4, 6, 10], [4, 6, 9], [6, 10, 15], [3, 4, 5], [4, 5, 6], [6, 8, 9]])
    const f = (d) => Math.floor(N / d)
    const [a, b, c] = D
    const L = [lcm(a, b), lcm(a, c), lcm(b, c), lcm(lcm(a, b), c)]
    const U = f(a) + f(b) + f(c) - f(L[0]) - f(L[1]) - f(L[2]) + f(L[3])
    const kind = r.int(0, 3)
    const hits = (x) => D.filter((d) => x % d === 0).length
    const ex1 = f(a) + f(b) + f(c) - 2 * (f(L[0]) + f(L[1]) + f(L[2])) + 3 * f(L[3])
    const aNot = f(a) - f(L[0]) - f(L[1]) + f(L[3])
    const Q = [[`divisible by at least one of ${a}, ${b} and ${c}`, U, (x) => hits(x) > 0], [`divisible by none of ${a}, ${b} and ${c}`, N - U, (x) => !hits(x)], [`divisible by exactly one of ${a}, ${b} and ${c}`, ex1, (x) => hits(x) === 1], [`divisible by ${a} but by neither ${b} nor ${c}`, aNot, (x) => x % a === 0 && x % b && x % c]][kind]
    const S = `${f(a)} + ${f(b)} + ${f(c)}`
    const P = `${f(L[0])} + ${f(L[1])} + ${f(L[2])}`
    return {
      t: `The number of integers from 1 to ${N} (both included) that are ${Q[0]} is ______.`, nat: Q[1],
      ap: R`Exactly $\lfloor N/d \rfloor$ integers from 1 to $N$ are divisible by $d$. An integer divisible by two numbers is divisible by their LCM.`, con: ['Inclusion-exclusion', 'Least common multiple'],
      st: [['Single counts', D.map((d) => R`- divisible by ${d}: $\lfloor ${N}/${d} \rfloor = ${f(d)}$`).join('\n')], ['Overlaps use the LCM', [[a, b, L[0]], [a, c, L[1]], [b, c, L[2]]].map(([x, y, l]) => R`- by ${x} and ${y}: LCM ${l}, $\lfloor ${N}/${l} \rfloor = ${f(l)}$`).join('\n') + R`
- by all three: LCM ${L[3]}, $\lfloor ${N}/${L[3]} \rfloor = ${f(L[3])}$`], ['Combine', [`$${S} - (${P}) + ${f(L[3])} = ${U}$`, `At least one: $${S} - (${P}) + ${f(L[3])} = ${U}$. None: $${N} - ${U} = ${N - U}$.`, R`The first sum counts a number once for each divisor. Subtract twice the pairwise counts, then add three times the triple count, so that numbers with two or three divisors end with weight 0: $${S} - 2(${P}) + 3 \times ${f(L[3])} = ${ex1}$.`, `From the multiples of ${a}, remove those of ${b} and of ${c}, and add back the common ones: $${f(a)} - ${f(L[0])} - ${f(L[1])} + ${f(L[3])} = ${aNot}$.`][kind]]],
      pit: 'Use the LCM for an overlap, not the product. The two differ when the numbers share a factor.',
      chk: () => range(1, N).filter((x) => Q[2](x)).length,
    }
  },
})
F({
  id: 'dm-arrange', s, tp: 'combinatorics', m: 2, w: 0.8, tpl: 'dm.count', tags: ['permutations', 'counting', 'derangement'], basis: ['cse-2023-cs-38', 'cse-2015-1-cs-26', 'cse-2020-cs-42'],
  gen(r) {
    const mult = (xs) => { const m = {}; for (const x of xs) m[x] = (m[x] ?? 0) + 1; return m }
    const ways = (xs) => Object.values(mult(xs)).reduce((a, c) => a / fact(c), fact(xs.length))
    const wtex = (xs) => { const d = Object.values(mult(xs)).filter((c) => c > 1); return d.length ? R`\frac{${xs.length}!}{${d.map((c) => `${c}!`).join(R`\,`)}}` : `${xs.length}!` }
    const isV = (c) => 'AEIOU'.includes(c)
    const V = r.pick([
      () => { const W = r.pick(['BINARY', 'KERNEL', 'MATRIX', 'TENSOR', 'BUFFER', 'PACKET', 'ORACLE', 'MODULE', 'SCHEMA', 'NETWORK', 'LATTICE', 'POINTER', 'BOOLEAN', 'PROCESS', 'ADDRESS', 'LIBRARY', 'QUANTUM', 'PROGRAM', 'COMPILER', 'DATABASE'].filter((w) => { const v = [...w].filter(isV).length; return v >= 2 && w.length - v + 1 >= v })); const vs = [...W].filter(isV); const cs = [...W].filter((c) => !isV(c)); const v = ways(cs) * C(cs.length + 1, vs.length) * ways(vs); return { t: `The number of different arrangements of all the letters of the word ${W} in which no two vowels are next to each other is ______.`, v, chk: () => countPerms([...W], (p) => p.every((c, i) => !i || !isV(c) || !isV(p[i - 1]))), st: [['Arrange the consonants', `The consonants are ${cs.join(', ')}: $${wtex(cs)} = ${ways(cs)}$ ways.`], ['Choose gaps for the vowels', R`The ${cs.length} consonants leave ${cs.length + 1} gaps, and each gap takes at most one vowel: $\binom{${cs.length + 1}}{${vs.length}} = ${C(cs.length + 1, vs.length)}$.`], ['Arrange the vowels', `The vowels are ${vs.join(', ')}: $${wtex(vs)} = ${ways(vs)}$ ways.`], ['Multiply', R`$${ways(cs)} \times ${C(cs.length + 1, vs.length)} \times ${ways(vs)} = ${v}$`]] } },
      () => { const n = r.int(5, 8); const f = r.int(0, 3); const v = C(n, f) * derange(n - f); const what = r.pick([[`${n} students each write one answer script. The scripts are shuffled and one is given back to each student.`, 'students get their own script'], [`${n} files are written back at random to the ${n} folders they came from, one file in each folder.`, 'files are in their original folder']]); return { t: `${what[0]} The number of ways in which exactly ${NUM[f]} ${what[1]} is ______.`.replace('exactly one students get their', 'exactly one student gets their').replace('exactly one files are in their', 'exactly one file is in its').replace('exactly zero', 'no').replace('no students get', 'no student gets').replace('no files are in their', 'no file is in its'), v, chk: () => countPerms(range(0, n - 1), (p) => p.filter((x, i) => x === i).length === f), st: [['Choose the fixed ones', R`$\binom{${n}}{${f}} = ${C(n, f)}$ ways.`], [`The other ${n - f} must all be wrong`, `This is a derangement: $D_m = (m-1)(D_{m-1} + D_{m-2})$ with $D_0 = 1$, $D_1 = 0$. The values from $D_0$ are ${range(0, n - f).map(derange).join(', ')}.`], ['Multiply', R`$${C(n, f)} \times ${derange(n - f)} = ${v}$`]] } },
      () => { const n = r.int(6, 8); const j = r.int(2, 3); const v = fact(n) / fact(j) - 0; const names = ['P', 'Q', 'R'].slice(0, j); return { t: `${n} different processes, among them ${andList(names)}, are to be run one after another. The number of orders in which ${j === 2 ? 'P runs before Q' : 'P runs before Q and Q runs before R'} (not necessarily immediately before) is ______.`, v, chk: () => countPerms(range(0, n - 1), (p) => range(1, j - 1).every((i) => p.indexOf(i - 1) < p.indexOf(i))), st: [['All orders', `$${n}! = ${fact(n)}$`], ['Use symmetry', `Group the orders that differ only in how ${andList(names)} are placed among their own positions. Each group has $${j}! = ${fact(j)}$ orders, and exactly one of them has the required sequence.`], ['Divide', `$${fact(n)} / ${fact(j)} = ${v}$`]] } },
      () => { const n = r.int(5, 8); const round = r.bool(); const v = round ? fact(n - 1) - 2 * fact(n - 2) : fact(n) - 2 * fact(n - 1); return { t: `${n} people, among them Asha and Ravi, sit ${round ? 'around a circular table with identical seats. Two seatings are the same if one is a rotation of the other.' : 'in a row of ' + n + ' seats.'} The number of seatings in which Asha and Ravi are not neighbours is ______.`, v, chk: () => (round ? countPerms(range(1, n - 1), (p) => p[0] !== 1 && p[n - 2] !== 1) : countPerms(range(0, n - 1), (p) => Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1)), st: [['All seatings', round ? `Fix one person to remove the rotations: $(${n} - 1)! = ${fact(n - 1)}$.` : `$${n}! = ${fact(n)}$`], ['Seatings where they are neighbours', `Join the two into one block, which can be ordered in 2 ways: $2 \\times ${round ? n - 2 : n - 1}! = ${round ? 2 * fact(n - 2) : 2 * fact(n - 1)}$.`], ['Subtract', `$${round ? fact(n - 1) : fact(n)} - ${round ? 2 * fact(n - 2) : 2 * fact(n - 1)} = ${v}$`]] } },
      () => { const [a, b, c] = [r.int(2, 3), r.int(2, 3), r.int(1, 3)]; const n = a + b + c; const v = fact(n) * 2 * fact(a) * fact(b) / fact(a + b); return { t: `A queue is formed by ${n} different people: ${a} teachers, ${b} students and ${c} ${c === 1 ? 'guest' : 'guests'}. In how many queues do all the teachers stand before all the students, or all the students stand before all the teachers? (Guests may stand anywhere.) The number is ______.`, v, chk: () => countPerms(range(0, n - 1), (p) => { const q = p.filter((x) => x < a + b).map((x) => +(x < a)).join(''); return q === '1'.repeat(a) + '0'.repeat(b) || q === '0'.repeat(b) + '1'.repeat(a) }), st: [['Choose the places', R`Teachers and students together take ${a + b} of the ${n} places: $\binom{${n}}{${a + b}} = ${C(n, a + b)}$ ways.`], ['Fill these places', R`Either all teachers come first or all students come first: $2 \times ${a}! \times ${b}! = ${2 * fact(a) * fact(b)}$ ways.`], ['Place the guests', `$${c}! = ${fact(c)}$ ${c === 1 ? 'way' : 'ways'} for the other places.`], ['Multiply', R`$${C(n, a + b)} \times ${2 * fact(a) * fact(b)} \times ${fact(c)} = ${v}$`]] } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Place the restricted objects in a separate step, or count the opposite and subtract.', con: ['Permutations', 'Gap method and blocks'], st: V.st, ver: 'Listing every arrangement by a program gives the same count.', chk: V.chk }
  },
})
F({
  id: 'dm-distribute', s, tp: 'combinatorics', m: 1, w: 0.6, tpl: 'dm.count', tags: ['distribution', 'counting', 'stars-and-bars'], basis: ['cse-2015-3-cs-5', 'cse-2015-2-cs-40', 'cse-2020-cs-42'],
  gen(r) {
    const n = r.int(5, 7)
    const q = r.int(3, 4)
    const M = [
      [q ** n, `the objects are distinct, the boxes are distinct and a box may be empty: $${q}^{${n}}$`],
      [C(n + q - 1, q - 1), R`the objects are identical, the boxes are distinct and a box may be empty: $\binom{${n + q - 1}}{${q - 1}}$`],
      [C(n - 1, q - 1), R`the objects are identical, the boxes are distinct and no box is empty: $\binom{${n - 1}}{${q - 1}}$`],
      [surj(n, q), 'the objects are distinct, the boxes are distinct and no box is empty (onto functions)'],
      [stir(n, q), `the objects are distinct, the boxes are identical and no box is empty: the onto count divided by $${q}!$`],
    ]
    const Q = [
      [`${n} different files are stored on ${q} different disks. A disk may stay empty.`, `Each file chooses its disk independently: $${q}^{${n}} = ${M[0][0]}$.`],
      [`${n} identical tokens are given to ${q} different processes. A process may get no token.`, R`Only the number of tokens per process matters. Stars and bars: $\binom{${n} + ${q} - 1}{${q} - 1} = ${M[1][0]}$.`],
      [`${n} identical tokens are given to ${q} different processes, and every process gets at least one token.`, R`Give one token to each process first. The other ${n - q} are shared freely: $\binom{${n - q} + ${q} - 1}{${q} - 1} = ${M[2][0]}$.`],
      [`${n} different files are stored on ${q} different disks so that no disk is empty.`, R`This counts onto functions: $\sum_j (-1)^j \binom{${q}}{j}(${q}-j)^{${n}} = ${M[3][0]}$.`],
      [`${n} different students are divided into ${q} groups. The groups have no names and no order, and no group is empty.`, `Count with named groups first: ${M[3][0]} onto functions. The names can be given in $${q}! = ${fact(q)}$ ways, so divide: $${M[3][0]} / ${fact(q)} = ${M[4][0]}$.`],
    ]
    const i = r.int(0, 4)
    return {
      t: `${Q[i][0]} In how many ways can this be done?`,
      mcq: { c: [`${M[i][0]}`, 'It matches the facts of the problem: which things are distinct and whether a box may be empty.'], w: r.shuffle(M.filter((_, j) => j !== i)).map((x) => [`${x[0]}`, `This is the count when ${x[1]}.`]) },
      ap: 'Ask three things: are the objects distinct, are the boxes distinct, and may a box be empty? The answers decide the formula.', con: ['Distribution of objects into boxes'],
      st: [['Classify the problem', `Here ${M[i][1].split(':')[0].replace(' (onto functions)', '')}.`], ['Count', Q[i][1]]],
      chk: () => { const S = new Set(); for (const w of words(q, n)) { if (i >= 2 && new Set(w).size < q) continue; const cnt = range(0, q - 1).map((b) => w.filter((x) => x === b).length); S.add(i === 0 || i === 3 ? w.join() : i < 3 ? cnt.join() : w.map((x) => w.indexOf(x)).join()) } return S.size === M[i][0] },
    }
  },
})
F({
  id: 'dm-binary-matrix', s, tp: 'combinatorics', m: 1, w: 0.5, tpl: 'dm.count', tags: ['counting', 'parity', 'binary-matrices'], basis: ['cse-2026-1-cs-2', 'cse-2016-2-cs-40'],
  gen(r) {
    const [a, b] = r.pick([[3, 3], [3, 4], [4, 3], [4, 4], [3, 5], [5, 3], [2, 5], [2, 6], [2, 7]])
    const n = r.int(3, 4)
    const row = (w, c) => range(0, w.length / c - 1).map((i) => w.slice(i * c, i * c + c))
    const V = r.pick([
      () => ({ R: a, Cc: b, t: R`Consider $${a} \times ${b}$ matrices with entries from $\{0, 1\}$. The number of such matrices in which every row and every column has an even number of 1s is`, v: 2 ** ((a - 1) * (b - 1)), ok: (m) => m.every((x) => sum(x) % 2 === 0) && m[0].every((_, j) => sum(m.map((x) => x[j])) % 2 === 0), w: [[2 ** (a * (b - 1)), 'This makes only the rows even and forgets the columns.'], [2 ** ((a - 1) * (b - 1)) - 1, 'This leaves out the zero matrix, whose rows and columns are all even.'], [2 ** ((a - 1) * (b - 1) + 1), 'The corner entry is not free. The other entries decide it.']], st: [['Choose the free entries', `Fill the top left $${a - 1} \\times ${b - 1}$ part in any way: $2^{${(a - 1) * (b - 1)}}$ choices.`], ['The rest is forced', 'The last entry of each of these rows is fixed by the parity of the row, and the last entry of each column by the parity of the column. The corner entry gets the same value from its row and from its column, because both equal the parity of all the free entries.'], ['Count', `$2^{${a - 1} \\times ${b - 1}} = ${2 ** ((a - 1) * (b - 1))}$`]] }),
      () => ({ R: a, Cc: b, t: R`Consider $${a} \times ${b}$ matrices with entries from $\{0, 1\}$. The number of such matrices in which no row consists only of 0s is`, v: (2 ** b - 1) ** a, ok: (m) => m.every((x) => sum(x)), w: [[2 ** (a * b) - 1, 'This removes only the zero matrix, not every matrix with a zero row.'], [2 ** (a * b) - a, 'A matrix with a zero row is not a single matrix. There are many of them.'], [(2 ** a - 1) ** b, 'This is the count for columns, not for rows.'], [2 ** (a * b) - a * 2 ** (a * b - b), 'This subtracts matrices with two zero rows more than once.']], st: [['One row', `A row of ${b} entries has $2^{${b}} - 1 = ${2 ** b - 1}$ values that are not all 0.`], ['All rows', `The rows are independent: $${2 ** b - 1}^{${a}} = ${(2 ** b - 1) ** a}$.`]] }),
      () => ({ R: n, Cc: n, t: R`Consider $${n} \times ${n}$ matrices with entries from $\{0, 1\}$. The number of such matrices that are symmetric and have only 0s on the main diagonal is`, v: 2 ** C(n, 2), ok: (m) => m.every((x, i) => !x[i] && x.every((y, j) => y === m[j][i])), w: [[2 ** C(n + 1, 2), 'This lets the diagonal entries be free.'], [2 ** (n * n - n), 'This forgets that the two halves must be equal.'], [2 ** (n * n), 'This counts all binary matrices.'], [2 ** (C(n, 2) + 1), 'One free entry too many.']], st: [['Free entries', `The diagonal is fixed, and each entry below the diagonal copies the one above it. Only the $\\binom{${n}}{2} = ${C(n, 2)}$ entries above the diagonal are free.`], ['Count', `$2^{${C(n, 2)}} = ${2 ** C(n, 2)}$. This is also the number of simple undirected graphs on ${n} labelled vertices.`]] }),
      () => ({ R: n, Cc: n, t: R`Consider $${n} \times ${n}$ matrices with entries from $\{0, 1\}$. The number of such matrices in which every row has exactly one 1 and at least one column has more than one 1 is`, v: n ** n - fact(n), ok: (m) => m.every((x) => sum(x) === 1) && m[0].some((_, j) => sum(m.map((x) => x[j])) > 1), w: [[fact(n), 'These are the permutation matrices, in which no column has more than one 1.'], [n ** n, 'This also counts the permutation matrices.'], [2 ** (n * n) - fact(n), 'This lets a row have any number of 1s.']], st: [['One 1 in each row', `Each row chooses its column: $${n}^{${n}} = ${n ** n}$ matrices. Each one is a function from rows to columns.`], ['Remove the one-to-one functions', `If no column has more than one 1, the matrix is a permutation matrix: $${n}! = ${fact(n)}$ of them.`], ['Subtract', `$${n ** n} - ${fact(n)} = ${n ** n - fact(n)}$`]] }),
      () => { const m = r.pick([3, 4]); const c = m === 3 ? r.pick([3, 5]) : 4; const e = (m - 1) * (c - 1); return { R: m, Cc: c, t: R`Consider $${m} \times ${c}$ matrices with entries from $\{0, 1\}$. The number of such matrices in which every row and every column has an odd number of 1s is`, v: 2 ** e, ok: (x) => x.every((y) => sum(y) % 2) && x[0].every((_, j) => sum(x.map((y) => y[j])) % 2), w: [[2 ** (m * (c - 1)), 'This makes only the rows odd and forgets the columns.'], [2 ** e - 1, 'No matrix has to be left out here.'], [0, `The parities agree: ${m} odd rows and ${c} odd columns both give an odd or both give an even total, so such matrices exist.`], [2 ** (e + 1), 'The corner entry is not free.']], st: [['Choose the free entries', `Fill the top left $${m - 1} \\times ${c - 1}$ part in any way: $2^{${e}}$ choices. The last entry of each of these rows and columns is then forced.`], ['Check the corner', `The last row needs an odd sum and so does the last column. The total of the matrix is the sum of ${m} odd row sums and also of ${c} odd column sums. Both have the same parity because ${m} and ${c} do, so one corner value satisfies both.`], ['Count', `$2^{${e}} = ${2 ** e}$`]] } },
      () => ({ R: a, Cc: b, t: R`Consider $${a} \times ${b}$ matrices with entries from $\{0, 1\}$. The number of such matrices in which every row has an even number of 1s (columns may have any number) is`, v: 2 ** (a * (b - 1)), ok: (m) => m.every((x) => sum(x) % 2 === 0), w: [[2 ** ((a - 1) * (b - 1)), 'This also forces the columns to be even.'], [2 ** (a * b - 1), 'One parity condition halves the count once, but there is one condition per row.'], [2 ** ((a - 1) * b), 'This is the count when the columns are even, not the rows.'], [2 ** (a * (b - 1)) - 1, 'The zero matrix is allowed.']], st: [['One row', `The first ${b - 1} entries are free and the last one is decided by the parity: $2^{${b - 1}}$ rows.`], ['All rows', `The ${a} rows are independent: $(2^{${b - 1}})^{${a}} = 2^{${a * (b - 1)}} = ${2 ** (a * (b - 1))}$.`]] }),
    ])()
    return { t: V.t, mcq: { c: [`${V.v}`, 'It equals the number of free choices.'], w: V.w.map((x) => [`${x[0]}`, x[1]]) }, ap: 'Find which entries can be chosen freely. The remaining entries are decided by the condition.', con: ['Degrees of freedom', 'Product rule'], st: V.st, chk: () => countWords(2, V.R * V.Cc, (w) => V.ok(row(w, V.Cc))) === V.v }
  },
})
F({
  id: 'dm-pigeonhole', s, tp: 'combinatorics', m: 1, w: 0.5, tpl: 'dm.count', tags: ['pigeonhole', 'counting'], basis: ['cse-2014-1-cs-37', 'cse-2019-cs-5'],
  gen(r) {
    const col = r.sample(['red', 'blue', 'green', 'white', 'black', 'yellow'], 4)
    const cnt = col.map(() => r.int(4, 14))
    const box = `A box holds ${andList(col.map((c, i) => `${cnt[i]} ${c}`))} balls. Balls are drawn one by one without looking and are not put back.`
    const V = r.pick([
      () => { const t = r.int(4, 8); const xs = cnt.map((c) => Math.min(c, t - 1)); if (!cnt.some((c) => c >= t)) cnt[0] = 12; const y = cnt.map((c) => Math.min(c, t - 1)); return { t: `A box holds ${andList(col.map((c, i) => `${cnt[i]} ${c}`))} balls. Balls are drawn one by one without looking and are not put back. The least number of balls that must be drawn to be certain of having at least ${t} balls of the same colour is ______.`, v: sum(y) + 1, st: [['Worst case', `Avoid ${t} of one colour for as long as possible: take at most ${t - 1} of each colour, or all of them if there are fewer.`], ['Count it', `$${plus(y)} = ${sum(y)}$ balls (${andList(col)}) can be drawn without success.`], ['One more', `The next ball must complete ${t} of some colour: $${sum(y)} + 1 = ${sum(y) + 1}$.`]], chk: () => { let best = 0; const go = (i, a) => { if (i === 4) { best = Math.max(best, a); return } for (let x = 0; x <= cnt[i] && x < t; x++) go(i + 1, a + x) }; go(0, 0); return best + 1 } } },
      () => { const m = Math.min(...cnt); return { t: `${box} The least number of balls that must be drawn to be certain of having at least one ball of every colour is ______.`, v: sum(cnt) - m + 1, st: [['Worst case', `One colour stays missing for the longest time when it is the colour with the fewest balls, ${m}.`], ['Count it', `All the other balls may come first: $${sum(cnt)} - ${m} = ${sum(cnt) - m}$.`], ['One more', `The next ball must have the missing colour: $${sum(cnt) - m + 1}$.`]], chk: () => { let best = 0; for (const w of words(2, 4)) if (w.includes(0)) best = Math.max(best, sum(w.map((x, i) => x * cnt[i]))); return best + 1 } } },
      () => { const n = r.int(5, 9); const S = 2 * n + 1; return { t: R`The smallest value of $k$ such that every set of $k$ different integers chosen from $\{1, 2, \dots, ${2 * n}\}$ contains two integers whose sum is ${S} is ______.`, v: n + 1, st: [['Make the pigeonholes', `The pairs $(1, ${2 * n}), (2, ${2 * n - 1}), \\dots, (${n}, ${n + 1})$ each have the sum ${S}. They cover all the numbers. There are ${n} pairs.`], ['Upper bound', `With ${n + 1} numbers, two of them fall in the same pair, and their sum is ${S}.`], [`${n} numbers are not enough`, `The set $\\{1, 2, \\dots, ${n}\\}$ has one number from each pair and no two of its numbers add up to ${S}.`]], chk: () => { let best = 0; for (let m = 0; m < 1 << (2 * n); m++) { const lo = m & ((1 << n) - 1); let ok = true; let c = 0; for (let i = 1; i <= 2 * n; i++) if ((m >> (i - 1)) & 1) { c++; if (i <= n && (m >> (S - i - 1)) & 1) { ok = false; break } } if (ok && lo >= 0) best = Math.max(best, c) } return best + 1 } } },
      () => { const n = r.int(6, 9) * 2; const d = r.int(2, 3); return { t: R`The smallest value of $k$ such that every set of $k$ different integers chosen from $\{1, 2, \dots, ${n}\}$ contains two integers that differ by at most ${d - 1} is ______.`.replace('differ by at most 1', 'are consecutive'), v: Math.ceil(n / d) + 1, st: [['Make the pigeonholes', `Cut $1, 2, \\dots, ${n}$ into blocks of ${d} consecutive numbers${n % d ? ' (the last block is shorter)' : ''}. There are $\\lceil ${n}/${d} \\rceil = ${Math.ceil(n / d)}$ blocks, and two numbers of one block are ${d === 2 ? 'consecutive' : `at most ${d - 1} apart`}.`], ['Upper bound', `With ${Math.ceil(n / d) + 1} numbers, two are in the same block.`], ['One fewer is not enough', `The numbers $1, ${1 + d}, ${1 + 2 * d}, \\dots, ${1 + d * (Math.ceil(n / d) - 1)}$ are ${Math.ceil(n / d)} numbers that are at least ${d} apart.`]], chk: () => { let best = 0; const go = (i, c) => { best = Math.max(best, c); for (let j = i; j <= n; j++) go(j + d, c + 1) }; go(1, 0); return best + 1 } } },
      () => { const [w, h, name] = r.pick([[12, 'birth month', 'month'], [7, 'day of the week of birth', 'day'], [26, 'first letter of the first name (A to Z)', 'letter']]); const t = r.int(3, 9); return { t: `The least number of people in a group that makes it certain that at least ${t} of them have the same ${h} is ______.`, v: w * (t - 1) + 1, st: [['Worst case', `At most ${t - 1} people share each ${name}, and there are ${w} possibilities: $${w} \\times ${t - 1} = ${w * (t - 1)}$ people without success.`], ['One more', `The next person makes ${t} with the same ${name}: $${w * (t - 1) + 1}$.`]], chk: () => { let p = 0; while (Math.ceil((p + 1) / w) < t) p++; return p + 1 } } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Think of the longest run of bad luck in which the goal is still not reached, then add one.', con: ['Pigeonhole principle', 'Worst-case argument'], st: V.st, chk: V.chk }
  },
})

/* ── Graph tools: a graph is { n, E } with vertices 0 … n-1 ── */
const adjOf = ({ n, E }) => { const a = range(1, n).map(() => Array(n).fill(0)); for (const [i, j] of E) a[i][j] = a[j][i] = 1; return a }
const L = (i) => LET[i]
const names = (xs) => xs.map(L).join(', ')
const cyc = (vs) => vs.map((v, i) => [v, vs[(i + 1) % vs.length]])
/** Rename the vertices at random, so that the structure is not visible in the names. */
const relabel = (r, { n, E }) => { const p = r.shuffle(range(0, n - 1)); return { n, E: E.map(([i, j]) => [p[i], p[j]].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), p } }
function randGraph(r, n, m) {
  const p = r.shuffle(range(0, n - 1))
  const S = new Set()
  const add = (i, j) => { if (i !== j) S.add(i < j ? i * 20 + j : j * 20 + i) }
  for (let i = 1; i < n; i++) add(p[i], p[r.int(0, i - 1)])
  while (S.size < m) add(r.int(0, n - 1), r.int(0, n - 1))
  return { n, E: [...S].sort((a, b) => a - b).map((x) => [Math.floor(x / 20), x % 20]) }
}
const edgeText = (E) => E.map(([i, j]) => L(i) + L(j)).join(', ')
const drawG = (G, extra = {}) => graphFig(circlePts(range(0, G.n - 1).map(L)), G.E.map(([i, j]) => [L(i), L(j)]), { title: `Undirected graph with vertices ${names(range(0, G.n - 1))} and edges ${edgeText(G.E)}`, ...extra })
/** A colouring with k colours as an array, or null. */
function colouring(G, k) {
  const a = adjOf(G)
  const c = Array(G.n).fill(-1)
  const go = (v, used) => {
    if (v === G.n) return true
    for (let x = 0; x < Math.min(k, used + 1); x++) if (range(0, v - 1).every((u) => !a[u][v] || c[u] !== x)) { c[v] = x; if (go(v + 1, Math.max(used, x + 1))) return true }
    c[v] = -1
    return false
  }
  return go(0, 0) ? c : null
}
const chi = (G) => { let k = 1; while (!colouring(G, k)) k++; return k }
function comps(G, skipV = -1, skipE = null) {
  const a = adjOf({ n: G.n, E: G.E.filter((e) => e !== skipE) })
  const seen = Array(G.n).fill(false)
  const out = []
  for (let i = 0; i < G.n; i++) if (!seen[i] && i !== skipV) { const c = [i]; seen[i] = true; for (const v of c) for (let u = 0; u < G.n; u++) if (a[v][u] && u !== skipV && !seen[u]) { seen[u] = true; c.push(u) } out.push(c) }
  return out
}
const masks = (n) => range(0, (1 << n) - 1)
const bits = (m) => range(0, 20).filter((i) => (m >> i) & 1)
const popc = (m) => bits(m).length
/** Largest set of vertices whose pairs are all joined (want = 1) or all not joined (want = 0). */
function bestSet(G, want) { const a = adjOf(G); let best = 0; for (const m of masks(G.n)) if (popc(m) > popc(best)) { const v = bits(m); if (v.every((x, i) => v.slice(i + 1).every((y) => a[x][y] === want))) best = m } return bits(best) }
function matching(G) { let best = []; const go = (i, used, M) => { if (M.length > best.length) best = M; for (let j = i; j < G.E.length; j++) { const [u, v] = G.E[j]; if (!((used >> u) & 1) && !((used >> v) & 1)) go(j + 1, used | (1 << u) | (1 << v), [...M, G.E[j]]) } }; go(0, 0, []); return best }
/** A shortest odd cycle as a vertex list, or null. */
function oddCycle(G, within = range(0, G.n - 1)) {
  const a = adjOf(G)
  for (const len of [3, 5, 7]) {
    const go = (p) => { if (p.length === len) return a[p[0]][p.at(-1)] ? p : null; for (const v of within) if (!p.includes(v) && a[p.at(-1)][v]) { const x = go([...p, v]); if (x) return x } return null }
    for (const v of within) { const x = go([v]); if (x) return x }
  }
  return null
}
const joinG = (...parts) => { let n = 0; const E = []; for (const g of parts) { E.push(...g.E.map(([i, j]) => [i + n, j + n])); n += g.n } return { n, E } }

/* ── Colouring ── */
function whyChi(G, k) {
  const W = bestSet(G, 1)
  if (W.length === k) return [`The vertices ${names(W)} are pairwise adjacent, so they form $K_{${k}}$ and need ${k} different colours.`, 'clique']
  if (k === 3) { const c = oddCycle(G); return c && [`${[...c, c[0]].map(L).join('–')} is a cycle of odd length ${c.length}. An odd cycle cannot be coloured with 2 colours, so at least 3 are needed.`, 'odd'] }
  const a = adjOf(G)
  if (k === 4) for (let v = 0; v < G.n; v++) { const c = oddCycle(G, range(0, G.n - 1).filter((u) => a[u][v])); if (c) return [`${L(v)} is adjacent to every vertex of the odd cycle ${[...c, c[0]].map(L).join('–')}. The cycle needs 3 colours and ${L(v)} needs a different one, so at least 4 are needed, although the graph has no $K_4$.`, 'wheel'] }
  const al = bestSet(G, 0).length
  if (Math.ceil(G.n / al) === k) return [R`The largest independent set has ${al} vertices. One colour covers at most ${al} vertices, so at least $\lceil ${G.n}/${al} \rceil = ${k}$ colours are needed.`, 'alpha']
  return null
}
F({
  id: 'dm-chromatic-figure', s, tp: 'graphs', m: 2, w: 1, tpl: 'dm.colour', tags: ['chromatic-number', 'graph-colouring'], basis: ['cse-2024-2-cs-50', 'cse-2018-cs-18', 'cse-2016-2-cs-3'],
  gen(r) {
    for (;;) {
      const kind = r.int(0, 5)
      let G
      if (kind === 0) G = { n: 7, E: [...cyc([0, 1, 2, 3, 4]), ...range(0, 4).map((i) => [i, 5]), [6, r.int(0, 4)], [6, r.pick([5, 0, 1, 2])]] }
      else if (kind === 1) G = { n: 7, E: [...choose(range(0, 6), 2)].filter(([i, j]) => ![1, 6].includes(j - i)).map((x) => [...x]) }
      else if (kind === 2) G = { n: 8, E: [...cyc(range(0, 7)), ...r.sample([[0, 3], [1, 4], [2, 5], [3, 6], [4, 7], [0, 5], [0, 4], [1, 5]], 3)] }
      else G = randGraph(r, r.int(6, 7), r.int(9, 12))
      G = relabel(r, { n: G.n, E: [...new Set(G.E.map(([i, j]) => (i < j ? `${i},${j}` : `${j},${i}`)))].map((x) => x.split(',').map(Number)) })
      const kx = chi(G)
      const why = whyChi(G, kx)
      if ((kx === 2 && r.bool(0.6)) || (!why && kx > 2)) continue
      const c = colouring(G, kx)
      const cls = range(0, kx - 1).map((x) => c.flatMap((y, i) => (y === x ? [i] : [])))
      return {
        t: 'The chromatic number of a graph is the minimum number of colours used in a proper colouring of its vertices. The chromatic number of the graph shown in the figure is ______.',
        fig: drawG(G), nat: kx,
        ap: 'Give a lower bound from a part of the graph that is hard to colour (a clique, an odd cycle, or a vertex joined to an odd cycle). Then find a colouring with that many colours.',
        con: ['Chromatic number', 'Clique and odd-cycle lower bounds'],
        st: [['Lower bound', kx === 2 ? 'The graph has an edge, so at least 2 colours are needed.' : why[0]], ['A colouring that reaches it', `These classes contain no edge inside them:\n\n${cls.map((x, i) => `- colour ${i + 1}: ${names(x)}`).join('\n')}`], ['Conclude', `Both bounds agree, so the chromatic number is **${kx}**.`]],
        pit: 'The largest clique gives only a lower bound. A graph without $K_k$ may still need $k$ colours.',
        chk: () => { let k = 1; for (;; k++) { let ok = false; for (const w of words(k, G.n)) if (G.E.every(([i, j]) => w[i] !== w[j])) { ok = true; break } if (ok) return k } },
      }
    }
  },
})
F({
  id: 'dm-count-colourings', s, tp: 'graphs', m: 2, w: 0.7, lv: 3, tpl: 'dm.colour', tags: ['graph-colouring', 'counting', 'cycle'], basis: ['cse-2016-2-cs-3', 'cse-2020-cs-52', 'cse-2023-cs-45'],
  gen(r) {
    const q = r.int(3, 5)
    const Pc = (n, x = q) => (x - 1) ** n + (-1) ** n * (x - 1)
    const cyT = (n, x = q) => `$(${x} - 1)^{${n}} ${n % 2 ? '-' : '+'} (${x} - 1) = ${Pc(n, x)}$`
    const V = r.pick([
      () => { const a = r.int(4, 6); const t = r.int(1, 2); return { G: { n: a + t, E: [...cyc(range(0, a - 1)), ...range(0, t - 1).map((i) => [i, a + i])] }, v: Pc(a) * (q - 1) ** t, st: [[`The cycle of length ${a}`, `A cycle on $n$ vertices has $(k-1)^n + (-1)^n (k-1)$ proper colourings with $k$ colours. Here: ${cyT(a)}.`], [t === 1 ? 'The hanging vertex' : 'The hanging vertices', `Each vertex of degree 1 only has to differ from its neighbour: ${q - 1} choices.`], ['Multiply', `$${Pc(a)} \\times ${q - 1}${t > 1 ? `^${t}` : ''} = ${Pc(a) * (q - 1) ** t}$`]] } },
      () => { const m = r.int(4, 6); if (q === 3 && m % 2) return { G: { n: m, E: cyc(range(0, m - 1)) }, v: Pc(m), st: [['Start with a path', `Without one edge, the cycle is a path with $${q} \\times ${q - 1}^{${m - 1}} = ${q * (q - 1) ** (m - 1)}$ colourings.`], ['Remove those whose ends agree', `They are the colourings of a cycle with one vertex fewer. This gives $c_n = ${q} \\times ${q - 1}^{n-1} - c_{n-1}$ with $c_2 = ${q * (q - 1)}$, so $c_n = (k-1)^n + (-1)^n(k-1)$.`], ['Substitute', `${cyT(m)}`]] }; return { G: { n: m + 1, E: [...cyc(range(0, m - 1)), ...range(0, m - 1).map((i) => [i, m])] }, v: q * Pc(m, q - 1), st: [['The centre vertex', `One vertex is adjacent to all the others. It takes any of the ${q} colours, and this colour is then not available elsewhere.`], ['The outer cycle', `The other ${m} vertices form a cycle that must be coloured with the remaining ${q - 1} colours: ${cyT(m, q - 1)}.`], ['Multiply', `$${q} \\times ${Pc(m, q - 1)} = ${q * Pc(m, q - 1)}$`]] } },
      () => { const [a, b] = r.pick([[3, 4], [4, 4], [3, 5], [4, 5]]); const v = (Pc(a) * Pc(b)) / (q * (q - 1)); return { G: { n: a + b - 2, E: [...cyc(range(0, a - 1)), ...[0, ...range(a, a + b - 3), 1].slice(0, -1).map((x, i, xs) => [x, i + 1 < xs.length ? xs[i + 1] : 1])] }, v, st: [['See the structure', `The graph is two cycles, of lengths ${a} and ${b}, that share one edge.`], ['Count each cycle', `Length ${a}: ${cyT(a)}. Length ${b}: ${cyT(b)}.`], ['Glue them', `The ends of the shared edge have $${q} \\times ${q - 1} = ${q * (q - 1)}$ colourings, all equally likely in each cycle by symmetry. So the total is $\\frac{${Pc(a)} \\times ${Pc(b)}}{${q * (q - 1)}} = ${v}$.`]] } },
      () => { const [a, b] = r.pick([[3, 3], [3, 4], [4, 4], [3, 5]]); const v = (Pc(a) * Pc(b)) / q; return { G: { n: a + b - 1, E: [...cyc(range(0, a - 1)), ...cyc([0, ...range(a, a + b - 2)])] }, v, st: [['See the structure', `The graph is two cycles, of lengths ${a} and ${b}, that share one vertex.`], ['Count each cycle', `Length ${a}: ${cyT(a)}. Length ${b}: ${cyT(b)}.`], ['Glue them', `The shared vertex has ${q} colours, equally likely in each cycle by symmetry. So the total is $\\frac{${Pc(a)} \\times ${Pc(b)}}{${q}} = ${v}$.`]] } },
      () => { const n = r.int(5, 7); const E = [[0, 1]]; for (let i = 2; i < n; i++) { const e = r.pick(E); E.push([e[0], i], [e[1], i]) } const v = q * (q - 1) * (q - 2) ** (n - 2); return { G: { n, E }, v, st: [['Find a good order', 'The graph can be built from one edge by adding vertices one at a time, each joined to both ends of an existing edge.'], ['Count the choices', `The first two vertices have ${q} and ${q - 1} choices. Each later vertex sees two different colours, so it has ${q - 2} ${q === 3 ? 'choice' : 'choices'}.`], ['Multiply', `$${q} \\times ${q - 1} \\times ${q - 2}^{${n - 2}} = ${v}$`]] } },
    ])()
    const G = relabel(r, V.G)
    return {
      t: `The number of ways to colour the vertices of the graph shown in the figure with ${q} given colours, so that adjacent vertices get different colours, is ______. (Not every colour has to be used, and the vertices are distinct.)`,
      fig: drawG(G), nat: V.v, ap: 'Split the graph into simple parts whose colourings are easy to count, then combine the counts at the shared vertices.', con: ['Counting proper colourings', 'Colourings of a cycle'], st: V.st,
      ver: 'Trying every assignment of colours by a program gives the same count.',
      chk: () => countWords(q, G.n, (w) => G.E.every(([i, j]) => w[i] !== w[j])),
    }
  },
})
const primesTo = (n) => range(2, n).filter((x) => range(2, Math.floor(Math.sqrt(x))).every((d) => x % d))
F({
  id: 'dm-chromatic-rule', s, tp: 'graphs', m: 2, w: 0.7, lv: 3, tpl: 'dm.colour', tags: ['chromatic-number', 'graph-colouring', 'number-theory'], basis: ['cse-2024-1-cs-41', 'cse-2020-cs-52', 'cse-2009-cs-2'],
  gen(r) {
    const n = r.int(12, 60)
    const lowP = (x) => primesTo(x).find((p) => x % p === 0)
    // Each rule carries a clique and a colouring of the same size: together they prove the answer.
    const V = r.pick([
      () => { const l = Math.floor(Math.log2(n)); const p = range(0, l).map((i) => 2 ** i); return { set: range(1, n), t: R`Let $G$ be the simple graph with vertex set $\{1, 2, \dots, ${n}\}$ in which two different vertices $i$ and $j$ are adjacent if and only if one of them divides the other.`, e: (i, j) => j % i === 0 || i % j === 0, cl: p, col: (x) => Math.floor(Math.log2(x)), a: `In the set $\\{${p.join(', ')}\\}$ every smaller number divides every larger one, so these ${l + 1} vertices form a clique.`, b: R`Give $x$ the colour $\lfloor \log_2 x \rfloor$. If $i$ divides $j$ and $i < j$, then $j \ge 2i$, so the colours differ. The colours used are $0, \dots, ${l}$.` } },
      () => { const p = primesTo(n); return { set: range(1, n), t: R`Let $G$ be the simple graph with vertex set $\{1, 2, \dots, ${n}\}$ in which two different vertices $i$ and $j$ are adjacent if and only if $\gcd(i, j) = 1$.`, e: (i, j) => gcd(i, j) === 1, cl: [1, ...p], col: (x) => (x === 1 ? 0 : lowP(x)), a: `The number 1 and the ${p.length} primes ${p.join(', ')} are pairwise coprime, so they form a clique with ${p.length + 1} vertices.`, b: `Give 1 its own colour and give every other $x$ the colour of its smallest prime factor. Two numbers with the same colour share that prime, so they are not adjacent. This uses $1 + ${p.length}$ colours.` } },
      () => { const d = r.int(2, 7); return { set: range(1, n), t: R`Let $G$ be the simple graph with vertex set $\{1, 2, \dots, ${n}\}$ in which two different vertices $i$ and $j$ are adjacent if and only if $|i - j| \le ${d}$.`, e: (i, j) => Math.abs(i - j) <= d, cl: range(1, d + 1), col: (x) => x % (d + 1), a: `The vertices $1, 2, \\dots, ${d + 1}$ differ by at most ${d}, so they form a clique with ${d + 1} vertices.`, b: `Give $x$ the colour $x \\bmod ${d + 1}$. Two different numbers with the same colour differ by at least ${d + 1}, so they are not adjacent.` } },
      () => ({ set: range(1, n), t: R`Let $G$ be the simple graph with vertex set $\{1, 2, \dots, ${n}\}$ in which two vertices $i$ and $j$ are adjacent if and only if $|i - j|$ is a prime number.`, e: (i, j) => primesTo(n).includes(Math.abs(i - j)), cl: [1, 3, 6, 8], col: (x) => x % 4, a: 'The vertices 1, 3, 6 and 8 have the differences 2, 5, 7, 3, 5 and 2, which are all prime. They form a clique with 4 vertices.', b: 'Give $x$ the colour $x \\bmod 4$. Two different numbers with the same colour differ by a multiple of 4, which is never prime.' }),
      () => { const m = r.int(3, 9); return { set: range(1, n), t: R`Let $G$ be the simple graph with vertex set $\{1, 2, \dots, ${n}\}$ in which two different vertices $i$ and $j$ are adjacent if and only if $i - j$ is not divisible by ${m}$.`, e: (i, j) => (i - j) % m !== 0, cl: range(1, m), col: (x) => x % m, a: `The vertices $1, 2, \\dots, ${m}$ leave different remainders modulo ${m}, so they form a clique with ${m} vertices.`, b: `Give $x$ the colour $x \\bmod ${m}$. Two numbers with the same colour have a difference divisible by ${m}, so they are not adjacent.` } },
      () => { const h = r.int(3, 7); return { set: range(0, 2 ** h - 1), t: R`Let $G$ be the simple graph whose vertices are all the subsets of $\{1, 2, \dots, ${h}\}$. Two different subsets are adjacent if and only if one of them is contained in the other.`, e: (i, j) => (i & j) === i || (i & j) === j, cl: range(0, h).map((i) => 2 ** i - 1), col: (x) => popc(x), a: `The chain $\\emptyset, \\{1\\}, \\{1, 2\\}, \\dots, \\{1, \\dots, ${h}\\}$ is a clique with ${h + 1} vertices.`, b: `Give each subset its size as its colour. Two different subsets of the same size do not contain each other. The sizes are $0, \\dots, ${h}$.` } },
      () => { const h = r.int(3, 7); return { set: range(0, 2 ** h - 1), t: R`Let $G$ be the simple graph whose vertices are all the subsets of $\{1, 2, \dots, ${h}\}$. Two different subsets $A$ and $B$ are adjacent if and only if $A \cap B = \emptyset$.`, e: (i, j) => (i & j) === 0, cl: [0, ...range(0, h - 1).map((i) => 1 << i)], col: (x) => (x ? bits(x)[0] : -1), a: `The empty set and the ${h} one-element sets are pairwise disjoint, so they form a clique with ${h + 1} vertices.`, b: `Give the empty set its own colour and every other set the colour of its smallest element. Two sets with the same smallest element are not disjoint. This uses $1 + ${h}$ colours.` } },
      () => { const h = r.int(3, 9); return { set: range(0, h * h - 1), t: R`Let $G$ be the simple graph whose vertices are the $${h * h}$ cells of a $${h} \times ${h}$ grid. Two different cells are adjacent if and only if they lie in the same row or in the same column.`, e: (i, j) => i % h === j % h || Math.floor(i / h) === Math.floor(j / h), cl: range(0, h - 1), col: (x) => ((x % h) + Math.floor(x / h)) % h, a: `The ${h} cells of one row form a clique.`, b: `Give the cell in row $i$ and column $j$ the colour $(i + j) \\bmod ${h}$. The colours along each row and along each column are all different (a Latin square).` } },
    ])()
    const v = V.cl.length
    return {
      t: `${V.t} The chromatic number of $G$ is ______.`, nat: v,
      ap: 'Find a large clique for the lower bound, and a colouring rule with the same number of colours for the upper bound.', con: ['Chromatic number', 'Clique lower bound'],
      st: [['A clique', V.a], ['A colouring', V.b], ['Conclude', `The chromatic number is at least ${v} and at most ${v}, so it is **${v}**.`]],
      chk: () => { for (const i of V.set) for (const j of V.set) if (i < j && V.e(i, j) && V.col(i) === V.col(j)) return -1; if (!V.cl.every((x, i) => V.set.includes(x) && V.cl.slice(i + 1).every((y) => V.e(x, y)))) return -2; return new Set(V.set.map(V.col)).size },
    }
  },
})
F({
  id: 'dm-bipartite-list', s, tp: 'graphs', m: 1, w: 0.5, tpl: 'dm.colour', tags: ['bipartite', 'graph-colouring', 'cycle'], basis: ['cse-2026-1-cs-45', 'cse-2024-2-cs-50', 'cse-2009-cs-2'],
  gen(r) {
    const on = (vs, e) => ({ n: vs.length, E: vs.flatMap((x, i) => vs.slice(i + 1).flatMap((y, j) => (e(x, y) ? [[i, i + 1 + j]] : []))) })
    const n = r.int(8, 15)
    const [a, b] = [r.int(3, 6), r.int(3, 6)]
    const grid = (w, h) => range(0, w * h - 1).map((i) => [i % w, Math.floor(i / w)])
    const yes = [
      () => { const c = 2 * r.int(2, 9); return [`The cycle on ${c} vertices`, on(range(0, c - 1), (x, y) => y - x === 1 || y - x === c - 1), 'The colours can alternate around a cycle of even length.'] },
      () => { const h = r.int(3, 4); return [`The graph whose vertices are all binary strings of length ${h}, with an edge between two strings that differ in exactly one bit`, on(range(0, 2 ** h - 1), (x, y) => popc(x ^ y) === 1), 'Every edge joins a string with an even number of 1s to one with an odd number of 1s.'] },
      () => [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ are adjacent if and only if $i + j$ is odd`, on(range(1, n), (x, y) => (x + y) % 2 === 1), 'Every edge joins an even number to an odd number.'],
      () => { const d = r.pick([2, 3, 4, 5]); return [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ are adjacent if and only if $|i - j| = ${d}$`, on(range(1, n), (x, y) => y - x === d), `Its components are paths $x, x + ${d}, x + ${2 * d}, \\dots$, and a path has no cycle at all.`] },
      () => [`The $${a} \\times ${b}$ grid graph, in which cells that share a side are adjacent`, on(grid(a, b), (x, y) => Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) === 1), 'Colour the cells like a chessboard.'],
      () => [`The graph whose vertices are the cells of an $8 \\times 8$ chessboard, with an edge between two cells that are one knight's move apart`, on(grid(8, 8), (x, y) => Math.abs((x[0] - y[0]) * (x[1] - y[1])) === 2), 'A knight always moves from a white cell to a black cell or back.'],
      () => { const h = r.int(3, 4); return [`The graph whose vertices are all subsets of $\\{1, \\dots, ${h}\\}$, with an edge between $A$ and $B$ if and only if $B$ is $A$ with one more element`, on(range(0, 2 ** h - 1), (x, y) => popc(x ^ y) === 1), 'Every edge joins a set of even size to a set of odd size.'] },
      () => [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ are adjacent if and only if $j = 2i$ or $i = 2j$`, on(range(1, n), (x, y) => y === 2 * x), 'Its components are paths $x, 2x, 4x, \\dots$ for odd $x$.'],
    ]
    const no = [
      () => { const c = 2 * r.int(2, 9) + 1; return [`The cycle on ${c} vertices`, on(range(0, c - 1), (x, y) => y - x === 1 || y - x === c - 1), 'It is itself an odd cycle.'] },
      () => { const h = r.int(3, 4); return [`The graph whose vertices are all binary strings of length ${h}, with an edge between two strings that differ in exactly two bits`, on(range(0, 2 ** h - 1), (x, y) => popc(x ^ y) === 2), `The strings ${['000', '110', '101'].map((x) => x.padEnd(h, '0')).join(', ')} are pairwise adjacent and form a triangle.`] },
      () => [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ ($i \\ne j$) are adjacent if and only if $i \\times j$ is even`, on(range(1, n), (x, y) => (x * y) % 2 === 0), 'The vertices 1, 2 and 4 form a triangle.'],
      () => [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ ($i \\ne j$) are adjacent if and only if one divides the other`, on(range(1, n), (x, y) => y % x === 0), 'The vertices 1, 2 and 4 form a triangle.'],
      () => { const d = r.int(2, 4); return [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ ($i \\ne j$) are adjacent if and only if $|i - j| \\le ${d}$`, on(range(1, n), (x, y) => y - x <= d), 'The vertices 1, 2 and 3 form a triangle.'] },
      () => [`The graph whose vertices are the cells of a $${a} \\times ${b}$ grid, with an edge between two cells that share a side or a corner`, on(grid(a, b), (x, y) => Math.max(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1])) === 1), 'Three cells of a $2 \\times 2$ block form a triangle.'],
      () => { const c = r.int(4, 9); return [`The graph formed by a cycle on ${c} vertices and one more vertex that is adjacent to all of them`, joinWheel(c), 'The extra vertex and two neighbouring cycle vertices form a triangle.'] },
      () => [`The graph on the vertices $1, 2, \\dots, ${n}$ in which $i$ and $j$ ($i \\ne j$) are adjacent if and only if $i + j$ is divisible by 3 or $|i - j| = 1$`, on(range(1, n), (x, y) => (x + y) % 3 === 0 || y - x === 1), 'The vertices 3, 4 and 5 give the edges 3–4 and 4–5, and 4–5–... also closes the odd cycle 1–2–3–4–5–1, because 1 + 5 = 6.'],
    ]
    const nT = r.int(1, 3)
    const P = r.shuffle([...r.sample(yes, nT).map((f) => [f(), true]), ...r.sample(no, 4 - nT).map((f) => [f(), false])])
    return {
      t: 'Which of the following simple undirected graphs is/are bipartite?',
      msq: P.map(([x, y]) => [`${x[0]}.`, y, `${y ? 'Bipartite' : 'Not bipartite'}. ${x[2]}`]),
      ap: 'A graph is bipartite if and only if it has no cycle of odd length. Look for a natural 2-colouring (parity works often) or for a triangle.', con: ['Bipartite graphs', 'Odd cycles'],
      st: [['The test', 'To show that a graph is bipartite, give a 2-colouring. To show that it is not, give one odd cycle.'], ['Apply it', P.map(([x, y]) => `- ${x[0]}: **${y ? 'bipartite' : 'not bipartite'}**. ${x[2]}`).join('\n')]],
      chk: () => P.every(([x, y]) => (colouring2(x[1])) === y),
    }
  },
})
const joinWheel = (c) => ({ n: c + 1, E: [...cyc(range(0, c - 1)), ...range(0, c - 1).map((i) => [i, c])] })
function colouring2(G) { const a = adjOf(G); const c = Array(G.n).fill(-1); for (let s0 = 0; s0 < G.n; s0++) if (c[s0] < 0) { c[s0] = 0; const q = [s0]; for (const v of q) for (let u = 0; u < G.n; u++) if (a[v][u]) { if (c[u] < 0) { c[u] = 1 - c[v]; q.push(u) } else if (c[u] === c[v]) return false } } return true }
pool({
  id: 'dm-pool-chromatic', s, tp: 'graphs', m: 2, w: 1.1, tpl: 'dm.colour', tags: ['chromatic-number', 'graph-coloring', 'independent-set'], basis: ['cse-2024-1-cs-41', 'cse-2026-1-cs-45', 'cse-2023-cs-45'],
  stem: 'The chromatic number of a graph is the minimum number of colours used in a proper colouring of its vertices. Let $G$ be any simple undirected graph with $n$ vertices and chromatic number $k$, where $k \\ge 3$. Which of the following statements is/are always TRUE?',
  idea: 'In a colouring with the fewest colours, every colour class is an independent set, and every two classes are joined by an edge (otherwise they could be merged). An odd cycle such as $C_5$ and the wheel on it are useful counterexamples.',
  items: [
    ['$G$ has an independent set with at least $n/k$ vertices.', true, 'The $k$ colour classes are independent sets that cover $n$ vertices, so one class has at least $n/k$ of them.'],
    ['$G$ has at least $k(k-1)/2$ edges.', true, 'Between every two colour classes there is an edge. Otherwise the two classes could share one colour.'],
    ['$G$ contains a complete subgraph on $k$ vertices.', false, '$C_5$ has $k = 3$ but no triangle.'],
    ['$G$ has a vertex of degree at least $k$.', false, 'In $K_k$ every degree is $k - 1$.'],
    ['$G$ has a vertex of degree at least $k - 1$.', true, 'If every degree were at most $k - 2$, greedy colouring would need only $k - 1$ colours.'],
    ['Removing one vertex from $G$ gives a graph whose chromatic number is $k$ or $k - 1$.', true, 'If the rest could be coloured with $k - 2$ colours, one new colour for the vertex would colour $G$ with $k - 1$.'],
    ['Removing any one edge from $G$ gives a graph with chromatic number $k - 1$.', false, 'Take two separate triangles: removing one edge leaves the other triangle, so 3 colours are still needed.'],
    ['Adding one new edge between two non-adjacent vertices of $G$ gives a graph with chromatic number at most $k + 1$.', true, 'Give one end of the new edge a new colour of its own.'],
    ['$G$ contains a cycle of odd length.', true, 'A graph without odd cycles is bipartite and needs at most 2 colours, but $k \\ge 3$.'],
    ['Every cycle in $G$ has odd length.', false, '$K_4$ has $k = 4$ and contains cycles of length 4.'],
    ['If $G$ has no triangle, then $k = 3$.', false, 'There are triangle-free graphs with arbitrarily large chromatic number.'],
    ['If every vertex of $G$ has degree at most $d$, then $k \\le d + 1$.', true, 'Greedy colouring meets at most $d$ forbidden colours at each vertex.'],
    ['If the largest degree in $G$ is $d$, then $k = d + 1$.', false, 'The wheel with a rim of 6 vertices has a vertex of degree 6 but needs only 3 colours.'],
    ['The complement of $G$ has a complete subgraph with at least $n/k$ vertices.', true, 'A colour class with at least $n/k$ vertices is independent in $G$, so it is a clique in the complement.'],
    ['$G$ has at least $k$ vertices of degree at least $k - 1$.', true, 'Remove vertices of degree at most $k - 2$ again and again. They do not affect $k$, and what is left has at least $k$ vertices, all of degree at least $k - 1$.'],
    ['If $G$ is planar and $k = 4$, then $G$ contains $K_4$.', false, 'The wheel with a rim of 5 vertices is planar and needs 4 colours, but it has no $K_4$.'],
    ['In every proper colouring of $G$ with $k$ colours, all colour classes have the same size.', false, '$C_5$ needs 3 colours, and its classes have sizes 2, 2 and 1.'],
    ['In every proper colouring of $G$ with $k$ colours, each colour class contains a vertex that has neighbours in all the other classes.', true, 'If no vertex of a class had this property, each of its vertices could move to another class, and the class would disappear.'],
  ],
})

/* ── Formulas: one parser for propositional and first-order logic ──
   ! not, & and, | or, > implies, ~ iff, ^ xor; Ax / Ex quantify the next unit;
   Pxy is a predicate, x=y and x#y compare, small letters alone are propositions. */
function parse(src) {
  let i = 0
  const ws = () => { while (src[i] === ' ') i++ }
  const unit = () => {
    ws()
    const c = src[i]
    if (c === '!') { i++; return ['!', unit()] }
    if (c === '(') { i++; const f = bin2(); ws(); if (src[i++] !== ')') throw new Error(`) in ${src} at ${i}`); return f }
    if ((c === 'A' || c === 'E') && /[a-z]/.test(src[i + 1])) { const x = src[i + 1]; i += 2; return [c, x, unit()] }
    if (/[A-Z]/.test(c)) { i++; const a = []; while (/[a-z]/.test(src[i] ?? '')) a.push(src[i++]); return ['R', c, ...a] }
    if (/[a-z]/.test(c)) { i++; if (src[i] === '=' || src[i] === '#') { const o = src[i]; const y = src[i + 1]; i += 2; return o === '=' ? ['=', c, y] : ['!', ['=', c, y]] } return ['v', c] }
    throw new Error(`bad formula ${src} at ${i}`)
  }
  const chain = (op, sub) => { const xs = [sub()]; for (ws(); src[i] === op; ws()) { i++; xs.push(sub()) } return xs.length > 1 ? [op, ...xs] : xs[0] }
  const or = () => chain('|', () => chain('&', unit))
  const bin2 = () => { const a = or(); ws(); if ('>~^'.includes(src[i] ?? '.')) { const o = src[i++]; return [o, a, or()] } return a }
  const f = bin2()
  ws()
  if (i < src.length) throw new Error(`rest of ${src} at ${i}`)
  return f
}
const OPS = { '&': R` \wedge `, '|': R` \vee `, '>': R` \rightarrow `, '~': R` \leftrightarrow `, '^': R` \oplus ` }
function show(f, nm = {}) {
  const [o, a, b] = f
  if (o === 'v') return nm[a] ?? a
  if (o === 'R') return f.length > 2 ? `${nm[a] ?? a}(${f.slice(2).map((x) => nm[x] ?? x).join(', ')})` : nm[a] ?? a
  if (o === '=') return `${a} = ${b}`
  if (o === '!') return a[0] === '=' ? R`${a[1]} \neq ${a[2]}` : R`\neg ${OPS[a[0]] ? `(${show(a, nm)})` : show(a, nm)}`
  if (o === 'A' || o === 'E') return R`${o === 'A' ? R`\forall` : R`\exists`} ${nm[a] ?? a}\,${OPS[b[0]] || b[0] === '=' || (b[0] === '!' && b[1][0] === '=') ? `(${show(b, nm)})` : show(b, nm)}`
  return f.slice(1).map((x) => (OPS[x[0]] || x[0] === 'A' || x[0] === 'E' || x[0] === '=' || (x[0] === '!' && (x[1][0] === '=' || x[1][0] === 'A' || x[1][0] === 'E')) ? `(${show(x, nm)})` : show(x, nm))).join(OPS[o])
}
function ev(f, M, e) {
  switch (f[0]) {
    case 'v': return !!e[f[1]]
    case 'R': return !!M[f[1]][f.length < 3 ? 0 : f.length < 4 ? e[f[2]] : e[f[2]] * M.n + e[f[3]]]
    case '=': return e[f[1]] === e[f[2]]
    case '!': return !ev(f[1], M, e)
    case '&': return f.slice(1).every((x) => ev(x, M, e))
    case '|': return f.slice(1).some((x) => ev(x, M, e))
    case '>': return !ev(f[1], M, e) || ev(f[2], M, e)
    case '~': return ev(f[1], M, e) === ev(f[2], M, e)
    case '^': return ev(f[1], M, e) !== ev(f[2], M, e)
    case 'A': for (let i = 0; i < M.n; i++) if (!ev(f[2], M, { ...e, [f[1]]: i })) return false; return true
    case 'E': for (let i = 0; i < M.n; i++) if (ev(f[2], M, { ...e, [f[1]]: i })) return true; return false
  }
  throw new Error(`op ${f[0]}`)
}
const parts = (f) => f.slice(1).filter(Array.isArray)
const lets = (...fs) => { const S = new Set(); const go = (f) => { if (f[0] === 'v') S.add(f[1]); parts(f).forEach(go) }; fs.forEach(go); return [...S].sort() }
const D$ = (x, nm) => `$${show(typeof x === 'string' ? parse(x) : x, nm)}$`
/** Rows of the truth table over the given letters. */
const rowsOf = (vs) => [...words(2, vs.length)].map(() => 0).map((_, i) => Object.fromEntries(vs.map((v, j) => [v, !((i >> (vs.length - 1 - j)) & 1)])))
const tv = (b) => (b ? 'T' : 'F')
const asg = (e, nm = {}) => andList(Object.entries(e).map(([v, b]) => `$${nm[v] ?? v}$ = ${tv(b)}`))
const failRow = (f, vs = lets(f)) => rowsOf(vs).find((e) => !ev(f, null, e))
const same = (f, g) => { const vs = lets(f, g); return rowsOf(vs).every((e) => ev(f, null, e) === ev(g, null, e)) }

/* ── Propositional logic ── */
const TAUT = [
  ['((p>q)&p)>q', 'If $p$ and $p \\to q$ are true, then $q$ is true (modus ponens).'],
  ['((p>q)&!q)>!p', 'If $q$ is false and $p \\to q$ is true, $p$ cannot be true (modus tollens).'],
  ['((p|q)&!p)>q', 'If one of the two is true and it is not $p$, it is $q$.'],
  ['((p>q)&(q>r))>(p>r)', 'Implications can be chained.'],
  ['p>(q>p)', 'If $p$ is true, then $q \\to p$ is true whatever $q$ is.'],
  ['!p>(p>q)', 'If $p$ is false, $p \\to q$ is true.'],
  ['(p&q)>(p|q)', 'If both are true, at least one is true.'],
  ['((p>q)>p)>p', 'If $p$ is false, then $p \\to q$ is true, so $(p \\to q) \\to p$ is false. So the implication never fails.'],
  ['(p>q)|(q>p)', 'If $p \\to q$ is false, then $q$ is false, and then $q \\to p$ is true.'],
  ['(p>q)|(p>!q)', 'One of $q$ and $\\neg q$ is true, so one of the two implications is true.'],
  ['(p>(q>r))>((p>q)>(p>r))', 'If $p$ holds, then $q$ holds by the second premise and $r$ by the first.'],
  ['((p|q)&(!p|r))>(q|r)', 'If $p$ is true then $r$ is true; if $p$ is false then $q$ is true (resolution).'],
  ['((p>r)&(q>r))>((p|q)>r)', 'Whichever of $p$, $q$ is true, $r$ follows.'],
  ['(p>q)>((q>r)>(p>r))', 'Implications can be chained.'],
  ['((p&q)>r)>(p>(q>r))', 'Both sides are false only for $p$, $q$ true and $r$ false.'],
  ['(p>q)>((p&r)>(q&r))', 'Adding the same condition to both sides keeps an implication true.'],
  ['(p>q)>((p|r)>(q|r))', 'If $p$ gives $q$, then $p$ or $r$ gives $q$ or $r$.'],
  ['(p>q)>(!q>!p)', 'An implication is equivalent to its contrapositive.'],
  ['(p&!p)>q', 'The left side is always false, so the implication is always true.'],
  ['!(p>q)>p', 'An implication is false only when its left side is true.'],
]
const NTAUT = ['((p>q)&q)>p', '((p>q)&!p)>!q', '(p|q)>(p&q)', '(p>q)>(q>p)', '((p|q)&p)>!q', '(p>q)>(!p>!q)', '((p&q)>r)>(p>r)', '(p>(q>r))>(q>r)', '((p>r)|(q>r))>((p|q)>r)', '((p>q)&(p>r))>(q>r)', '(p>q)>(p&q)', '(p~q)>(p&q)', '(p^q)>(p>q)', '!(p&q)>(!p&!q)', '((p&r)>(q&r))>(p>q)', '((p|r)>(q|r))>(p>q)', '((p>q)>r)>(p>(q>r))'.replace('((p>q)>r)>(p>(q>r))', '(p>(q>r))>((p>q)>r)'), '((p>q)&(r>q))>(p>r)', '(p|(q&r))>(p&(q|r))', '!(p>q)>q']
/** Swap in other letters so that a formula is not recognised by its names only. */
const LETS = [{}, { p: 'q', q: 'p' }, { p: 'a', q: 'b', r: 'c' }, { p: 'x', q: 'y', r: 'z' }, { p: 'P', q: 'Q', r: 'R' }, { p: 'q', q: 'r', r: 'p' }, { p: 'r', q: 'p', r: 'q' }]
const reword = (t, nm) => t.replace(/\$[^$]*\$/g, (m) => m.replace(/(?<![\\a-zA-Z])[pqr](?![a-zA-Z])/g, (c) => nm[c] ?? c))
F({
  id: 'dm-tautology', s, tp: 'logic', m: 1, w: 1, tpl: 'dm.prop', tags: ['tautology', 'propositional-logic', 'implication'], basis: ['cse-2021-2-cs-15', 'cse-2021-1-cs-7', 'cse-2017-1-cs-29', 'cse-2014-3-cs-1'],
  gen(r) {
    const nm = r.pick(LETS)
    const show2 = (f) => D$(f, nm)
    const good = (x) => [show2(x[0]), true, `Always true. ${reword(x[1], nm)}`, x[0]]
    const bad = (x) => { const f = parse(x); return [show2(f), false, `False for ${asg(failRow(f), nm)}, so it is not a tautology.`, x] }
    const kind = r.int(0, 2)
    const steps = (P) => [['How an implication fails', 'An implication is false only when its left side is true and its right side is false. Try to build such a row. If this leads to a contradiction, the formula is a tautology.'], ['Test each formula', P.map((x) => `- ${x[0]}: ${x[2]}`).join('\n')]]
    const base = { ap: 'For each formula, look for one row of the truth table that makes it false. Assume that the left side of the main implication is true and the right side is false.', con: ['Tautology', 'Counterexample row'] }
    if (kind === 0) {
      const nT = r.int(1, 3)
      const P = r.shuffle([...r.sample(TAUT, nT).map(good), ...r.sample(NTAUT, 4 - nT).map(bad)])
      return { ...base, t: 'Which of the following propositional formulas is/are tautologies?', msq: P, st: steps(P), chk: () => P.every((x) => x[1] === !failRow(parse(x[3]))) }
    }
    if (kind === 1) {
      const c = bad(r.pick(NTAUT))
      const w = r.sample(TAUT, 3).map(good)
      return { ...base, t: 'Which one of the following propositional formulas is NOT a tautology?', mcq: { c: [c[0], c[2]], w: w.map((x) => [x[0], x[2]]) }, st: steps(r.shuffle([c, ...w])), chk: () => !!failRow(parse(c[3])) && w.every((x) => !failRow(parse(x[3]))) }
    }
    const [x, y] = [r.bool(), r.bool()]
    const [S1, S2] = r.shuffle([...r.sample(TAUT, 2).map(good).slice(0, +x + +y), ...r.sample(NTAUT, 2).map(bad).slice(0, 2 - x - y)])
    const O = (a, b) => (a && b ? 'Both $S_1$ and $S_2$ are tautologies.' : a ? '$S_1$ is a tautology but $S_2$ is not a tautology.' : b ? '$S_1$ is not a tautology but $S_2$ is a tautology.' : 'Neither $S_1$ nor $S_2$ is a tautology.')
    const say = (n, S) => `$S_${n}$ ${S[1] ? 'is true in every row' : 'has a row where it is false'}.`
    return {
      ...base, t: `Consider the following two formulas in propositional logic.\n\n$S_1$: ${S1[0]}\n\n$S_2$: ${S2[0]}\n\nWhich one of the following choices is correct?`,
      mcq: { c: [O(S1[1], S2[1]), `${say(1, S1)} ${say(2, S2)}`], w: [[true, true], [true, false], [false, true], [false, false]].filter(([a, b]) => a !== S1[1] || b !== S2[1]).map(([a, b]) => [O(a, b), a !== S1[1] ? say(1, S1) : say(2, S2)]) },
      st: steps([S1, S2]), chk: () => [S1, S2].every((q) => q[1] === !failRow(parse(q[3]))),
    }
  },
})
// Classes of equivalent formulas; formulas of different classes are never equivalent.
const EQ = [
  ['(p>q)&(p>r)', 'p>(q&r)', '!p|(q&r)', '(!p|q)&(!p|r)'],
  ['(p>r)&(q>r)', '(p|q)>r', '(!p&!q)|r', '!r>(!p&!q)'],
  ['(p>q)|(p>r)', 'p>(q|r)', '!p|q|r', '(p&!q)>r'],
  ['(p>r)|(q>r)', '(p&q)>r', 'p>(q>r)', '!p|!q|r', 'q>(p>r)', '(p&!r)>!q'],
  ['(p>q)>r', '(p|r)&(!q|r)', '(p&!q)|r'],
  ['(p>q)&r', '(!p|q)&r', '!(r>(p&!q))'],
  ['p&(q|r)', '(p&q)|(p&r)', '!(p>(!q&!r))'],
  ['p|(q&r)', '(p|q)&(p|r)', '!p>(q&r)'],
]
const EQ2 = [
  ['p>q', '!q>!p', '!p|q', '!(p&!q)', '(p&q)~p', '(p|q)~q'],
  ['q>p', '!p>!q', 'p|!q'],
  ['p~q', '(p>q)&(q>p)', '(p&q)|(!p&!q)', '!p~!q', '!(p^q)', '(p|q)>(p&q)'],
  ['p^q', '(p|q)&!(p&q)', '(p&!q)|(!p&q)', '!p~q', '(p|q)&(!p|!q)'],
  ['!(p&q)', '!p|!q', 'p>!q', 'q>!p'],
  ['!(p|q)', '!p&!q', '!(!p>q)'],
  ['p&!q', '!(p>q)'],
  ['p|q', '!p>q', '!(!p&!q)', '(p>q)>q'],
]
F({
  id: 'dm-prop-equivalent', s, tp: 'logic', m: 1, w: 0.8, tpl: 'dm.prop', tags: ['logical-equivalence', 'propositional-logic', 'truth-table'], basis: ['cse-2017-1-cs-1', 'cse-2016-2-cs-1', 'cse-2015-2-cs-3', 'cse-2009-cs-24'],
  gen(r) {
    const X = r.bool(0.6) ? EQ : EQ2
    const nm = r.pick(LETS)
    const cl = r.pick(X)
    const base = parse(r.pick(cl))
    const vs = lets(base)
    const right = cl.filter((x) => !same3(parse(x), base))
    const others = X.filter((x) => x !== cl).flat()
    const isM = right.length >= 2 && r.bool(0.4)
    const nT = isM ? r.int(1, Math.min(3, right.length)) : 1
    const good = r.sample(right, nT)
    const bad = r.sample(others, 4 - nT)
    const why = (x) => { const f = parse(x); const e = rowsOf(vs).find((q) => ev(f, null, q) !== ev(base, null, q)); return `For ${asg(e, nm)} it is ${tv(ev(f, null, e))}, but the given formula is ${tv(ev(base, null, e))}.` }
    const opts = [...good.map((x) => [D$(x, nm), true, `It has the same value as the given formula in all ${2 ** vs.length} rows.`]), ...bad.map((x) => [D$(x, nm), false, why(x)])]
    const T1 = tbl([...vs.map((v) => `$${nm[v] ?? v}$`), 'given', ...opts.map((o) => o[0])], rowsOf(vs).map((e) => [...vs.map((v) => tv(e[v])), tv(ev(base, null, e)), ...[...good, ...bad].map((x) => tv(ev(parse(x), null, e)))]))
    return {
      t: `Which ${isM ? 'of the following formulas is/are' : 'one of the following formulas is'} logically equivalent to ${D$(base, nm)}?`,
      ...(isM ? { msq: opts } : { mcq: { c: [opts[0][0], opts[0][2]], w: opts.slice(1).map((o) => [o[0], o[2]]) } }),
      ap: R`Rewrite every implication $a \rightarrow b$ as $\neg a \vee b$ and use De Morgan's laws and distributivity, or compare the truth tables row by row.`, con: ['Logical equivalence', "Implication and De Morgan's laws"],
      st: [['Know when the given formula is false', `${D$(base, nm)} is false exactly for ${rowsOf(vs).filter((e) => !ev(base, null, e)).map((e) => `(${vs.map((v) => tv(e[v])).join(', ')})`).join(', ')}, written as (${vs.map((v) => `$${nm[v] ?? v}$`).join(', ')}).`], ['Compare the truth tables', T1], ['Conclude', `The equivalent ${nT > 1 ? 'formulas are' : 'formula is'} ${andList(good.map((x) => D$(x, nm)))}.`]],
      chk: () => good.every((x) => same(parse(x), base)) && bad.every((x) => !same(parse(x), base)),
    }
  },
})
const same3 = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const NEG = { A: 'B' }
const STORY = [
  ['the build passes', 'the code is merged', 'The build passes', 'The code is merged'],
  ['a student is registered', 'the student can write the exam', 'A student is registered', 'The student can write the exam'],
  ['the cache is full', 'a block is evicted', 'The cache is full', 'A block is evicted'],
  ['it rains', 'the match is cancelled', 'It rains', 'The match is cancelled'],
  ['the disk is encrypted', 'the laptop leaves the office', 'The disk is encrypted', 'The laptop leaves the office'],
  ['the server is idle', 'the job starts', 'The server is idle', 'The job starts'],
  ['the lock is free', 'the thread enters', 'The lock is free', 'The thread enters'],
  ['the fee is paid', 'the seat is confirmed', 'The fee is paid', 'The seat is confirmed'],
  ['the alarm rings', 'the door is open', 'The alarm rings', 'The door is open'],
  ['the test fails', 'the release is delayed', 'The test fails', 'The release is delayed'],
]
F({
  id: 'dm-prop-english', s, tp: 'logic', m: 1, w: 0.6, tpl: 'dm.prop', tags: ['translation', 'propositional-logic', 'implication'], basis: ['cse-2024-2-cs-2', 'cse-2017-2-cs-11', 'cse-2014-1-cs-53', 'cse-2015-1-cs-14'],
  gen(r) {
    const [a, b, A, B] = r.pick(STORY)
    const V = r.pick([
      [`${B} only if ${a}`, 'q>p', '“$X$ only if $Y$” says that $X$ cannot be true without $Y$. So it is $X \\to Y$.'],
      [`${A} only if ${b}`, 'p>q', '“$X$ only if $Y$” says that $X$ cannot be true without $Y$. So it is $X \\to Y$.'],
      [`It is necessary that ${a} for it to be true that ${b}`, 'q>p', 'If $Y$ is necessary for $X$, then $X$ cannot be true without $Y$: $X \\to Y$.'],
      [`That ${a} is sufficient for ${b.replace(/^(the|a) (\S+) (is|are|can|passes|leaves|starts|enters|rings|fails)/, (m) => `it to be true that ${m}`)}`, 'p>q', 'If $X$ is sufficient for $Y$, then $X$ being true makes $Y$ true: $X \\to Y$.'],
      [`${B} if ${a}`, 'p>q', '“$Y$ if $X$” puts the condition last. It means $X \\to Y$.'],
      [`It is not the case that ${a} and ${b}`, '!(p&q)', 'The statement forbids that both are true. It is $\\neg(p \\wedge q)$, which equals $p \\to \\neg q$.'],
      [`It is never true that ${a} while ${b.replace('the student can', 'the student cannot').replace(/^(.*)$/, '$1')}`, '!(p&q)', 'The statement forbids that both are true. It is $\\neg(p \\wedge q)$, which equals $p \\to \\neg q$.'],
      [`${B} if and only if ${a}`, 'p~q', '“If and only if” asks for both directions, so the two have the same truth value.'],
      [`${A}, but it is not true that ${b}`, 'p&!q', '“But” joins two facts, just like “and”.'],
      [`Exactly one of these holds: ${a}; ${b}`, 'p^q', 'Exactly one is true, so the truth values are different.'],
    ].filter((x) => !x[0].includes('never true that a student') || true))
    const f = parse(V[1])
    const forms = ['p>q', 'q>p', '!q>!p', '!p>!q', '!p|q', 'p|!q', 'p&q', 'p|q', 'p>!q', '!p>q', '!p|!q', 'p&!q', '!p&q', '(p&q)|(!p&!q)', '(p|q)&(!p|!q)', 'p~!q', '(p>q)&(q>p)', '!p&!q'].map((x) => [x, parse(x)])
    const right = forms.filter(([, g]) => same(f, g))
    // Prefer the form that is not the literal one in half of the variants.
    const c = r.pick(right)
    const w = []
    for (const [x, g] of r.shuffle(forms.filter(([, h]) => !same(f, h)))) { if (w.length < 3 && w.every((y) => !same(parse(y), g))) w.push(x) }
    const say = (x) => { const g = parse(x); const e = rowsOf(['p', 'q']).find((q) => ev(g, null, q) !== ev(f, null, q)); return `With ${asg(e)} it is ${tv(ev(g, null, e))}, but the statement is ${tv(ev(f, null, e))}.` }
    return {
      t: `Let $p$ and $q$ be the following propositions.\n\n- $p$: ${A}.\n- $q$: ${B}.\n\nWhich one of the following formulas represents the statement “${V[0]}”?`,
      mcq: { c: [D$(c[0]), 'It has the same truth table as the statement.'], w: w.map((x) => [D$(x), say(x)]) },
      ap: 'Ask which combination of truth values the sentence forbids. The formula must be false for exactly that combination.', con: ['Translating English into logic', 'Necessary and sufficient conditions'],
      st: [['Read the connective', V[2]], ['Write the formula', `The direct translation is ${D$(f)}. It is false exactly for ${rowsOf(['p', 'q']).filter((e) => !ev(f, null, e)).map((e) => `(${tv(e.p)}, ${tv(e.q)})`).join(' and ')} as values of ($p$, $q$).`], ['Match an option', same3(c[1], f) ? `This is ${D$(c[0])}.` : `${D$(c[0])} is false for the same values, so it is equivalent.`]],
      chk: () => same(c[1], f) && w.every((x) => !same(parse(x), f)),
    }
  },
})
F({
  id: 'dm-prop-models', s, tp: 'logic', m: 2, w: 0.6, tpl: 'dm.prop', tags: ['satisfiability', 'truth-table', 'counting'], basis: ['cse-2015-1-cs-14', 'cse-2014-3-cs-1', 'cse-2021-2-cs-15'],
  gen(r) {
    let c = 0
    const nx = () => `x_{${++c}}`
    const N = { '&': R` \wedge `, '|': R` \vee `, '>': R` \rightarrow `, '^': R` \oplus `, '~': R` \leftrightarrow ` }
    const B = {
      chain: (n) => { const v = range(1, n).map(nx); return { v, tx: v.slice(1).map((x, i) => `(${v[i]}${N['>']}${x})`).join(N['&']), ok: (w) => w.every((x, i) => !i || !w[i - 1] || x), k: n + 1, why: `Once a variable is true, all later ones are true. So the row is a block of F followed by a block of T: $${n} + 1 = ${n + 1}$ rows.` } },
      cyc: (n) => { const v = range(1, n).map(nx); return { v, tx: v.map((x, i) => `(${x}${N['>']}${v[(i + 1) % n]})`).join(N['&']), ok: (w) => w.every((x) => x === w[0]), k: 2, why: 'The implications go around in a circle, so all these variables have the same value: 2 rows.' } },
      or: (n) => { const v = range(1, n).map(nx); return { v, tx: `(${v.join(N['|'])})`, ok: (w) => w.some((x) => x), k: 2 ** n - 1, why: `Only the row with all F fails: $2^{${n}} - 1 = ${2 ** n - 1}$ rows.` } },
      xor: (n) => { const v = range(1, n).map(nx); return { v, tx: `(${v.join(N['^'])})`, ok: (w) => sum(w) % 2 === 1, k: 2 ** (n - 1), why: `The number of T's must be odd, which is true for half of the rows: $2^{${n - 1}} = ${2 ** (n - 1)}$.` } },
      nand: (n) => { const v = range(1, n).map(nx); const f = (m) => { let [a, b] = [1, 1]; for (let i = 1; i <= m; i++) [a, b] = [a + b, a]; return a }; return { v, tx: v.slice(1).map((x, i) => R`\neg(${v[i]}${N['&']}${x})`).join(N['&']), ok: (w) => w.every((x, i) => !i || !(w[i - 1] && x)), k: f(n), why: `No two consecutive variables are both true. These rows are counted by $f(n) = f(n-1) + f(n-2)$ with $f(1) = 2$, $f(2) = 3$, so $f(${n}) = ${f(n)}$.` } },
    }
    const pickB = r.pick([[['chain', r.int(3, 6)], ['or', r.int(2, 3)]], [['nand', r.int(3, 6)], ['xor', 2]], [['chain', r.int(3, 5)], ['chain', r.int(3, 5)]], [['cyc', r.int(3, 4)], ['or', r.int(2, 4)]], [['nand', r.int(5, 8)]], [['or', 2], ['or', 2], ['or', r.int(2, 3)]], [['chain', r.int(6, 9)]], [['xor', r.int(3, 4)], ['chain', 3]], [['nand', 4], ['or', r.int(2, 3)]], [['cyc', 3], ['nand', r.int(3, 5)]]])
    const P = pickB.map(([x, n]) => B[x](n))
    const tot = P.reduce((a, b) => a * b.k, 1)
    const neg = r.bool(0.35)
    const v = neg ? 2 ** c - tot : tot
    return {
      t: `Consider the following propositional formula over the ${c} variables $x_1, \\dots, x_{${c}}$.\n\n$$${P.map((b) => b.tx).join(P.length > 1 ? N['&'] : '')}$$\n\nThe number of assignments of truth values to these ${c} variables for which the formula is ${neg ? 'FALSE' : 'TRUE'} is ______.`,
      nat: v, ap: 'Split the formula into parts that share no variables. Count the satisfying rows of each part from its structure and multiply.', con: ['Satisfying assignments', 'Independent parts'],
      st: [...P.map((b, i) => [`Part ${i + 1}: ${b.v.length} variables`, b.why]), [P.length > 1 ? 'Multiply the independent parts' : 'Total number of rows', P.length > 1 ? `$${P.map((b) => b.k).join(' \\times ')} = ${tot}$ rows make the formula true.` : `There are $2^{${c}} = ${2 ** c}$ rows in all, and ${tot} of them make the formula true.`], ...(neg ? [['Take the opposite', `$2^{${c}} - ${tot} = ${2 ** c} - ${tot} = ${v}$ rows make it false.`]] : [])],
      ver: `Checking all $2^{${c}}$ rows by a program gives the same count.`,
      chk: () => countWords(2, c, (w) => { let i = 0; return P.every((b) => { const x = w.slice(i, i + b.v.length); i += b.v.length; return b.ok(x) }) !== neg }),
    }
  },
})
F({
  id: 'dm-prop-inference', s, tp: 'logic', m: 2, w: 0.6, lv: 3, tpl: 'dm.prop', tags: ['inference', 'propositional-logic', 'logical-consequence'], basis: ['cse-2017-2-cs-11', 'cse-2015-2-cs-3', 'cse-2021-1-cs-7'],
  gen(r) {
    const W = r.pick([
      { p: 'the cache is enabled', q: 'the page loads fast', r: 'the log is written', s: 'the disk is busy' },
      { p: 'Asha attends', q: 'Bala attends', r: 'Charu attends', s: 'Dev attends' },
      { p: 'module P is loaded', q: 'module Q is loaded', r: 'module R is loaded', s: 'module S is loaded' },
      { p: 'the server is up', q: 'the backup runs', r: 'the alarm is on', s: 'the network is slow' },
    ])
    const vs = ['p', 'q', 'r', 's']
    const say = { '>': (a, b) => `If ${a}, then ${b}.`, '|': (a, b) => `${a[0].toUpperCase() + a.slice(1)} or ${b} (or both).`, n: (a, b) => `It is not true that both ${a} and ${b}.` }
    const lit = (x, neg) => (neg ? W[x].replace(/ (is|attends|loads|runs)/, (_, v) => (v === 'is' ? ' is not' : ` does not ${v.replace(/s$/, '')}`)) : W[x])
    for (;;) {
      const o = r.shuffle(vs)
      const sgn2 = () => r.bool(0.3)
      const prem = []
      const text = []
      const link = [[o[0], o[1]], [o[1], o[2]], r.pick([[o[2], o[3]], [o[0], o[2]], [o[3], o[0]]])]
      for (const [a, b] of link) { const [x, y] = [sgn2(), sgn2()]; const kind = r.pick(['>', '>', '|', 'n']); const la = `${x ? '!' : ''}${a}`; const lb = `${y ? '!' : ''}${b}`; prem.push(kind === '>' ? `${la}>${lb}` : kind === '|' ? `${la}|${lb}` : `!(${a}&${b})`); text.push(kind === '>' ? say['>'](lit(a, x), lit(b, y)) : kind === '|' ? say['|'](lit(a, x), lit(b, y)) : say.n(W[a], W[b])) }
      const last = r.pick(vs)
      const ln = r.bool()
      prem.push(`${ln ? '!' : ''}${last}`)
      text.push(`${lit(last, ln)[0].toUpperCase() + lit(last, ln).slice(1)}.`)
      const F4 = prem.map(parse)
      const M = rowsOf(vs).filter((e) => F4.every((f) => ev(f, null, e)))
      if (M.length < 2 || M.length > 5) continue
      const cand = [...vs.filter((v) => v !== last).flatMap((v) => [v, `!${v}`]), ...[...choose(vs, 2)].flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`, `${a}|${b}`, `!(${a}&${b})`])].filter((x) => !prem.includes(x) && !new RegExp(`${last}`).test(x))
      const yes = cand.filter((x) => M.every((e) => ev(parse(x), null, e)))
      const no = cand.filter((x) => !yes.includes(x))
      const nT = r.int(1, 2)
      const key = (x) => JSON.stringify(rowsOf(vs).map((e) => ev(parse(x), null, e)))
      const uniq = (xs) => xs.filter((x, i) => xs.findIndex((y) => key(y) === key(x)) === i)
      const lits = yes.filter((x) => /^!?[pqrs]$/.test(x))
      if (!lits.length) continue
      const Y = uniq([r.pick(lits), ...r.shuffle(yes)]).slice(0, nT)
      const Nn = uniq(r.shuffle(no)).slice(0, 4 - Y.length)
      if (Y.length + Nn.length < 4) continue
      const bad = (x) => `The premises allow ${asg(M.find((e) => !ev(parse(x), null, e)))}, and there it is false.`
      return {
        t: `Let $p$, $q$, $r$ and $s$ stand for “${W.p}”, “${W.q}”, “${W.r}” and “${W.s}”. The following statements are all true.\n\n${text.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nWhich of the following formulas must be true?`,
        msq: [...Y.map((x) => [D$(x), true, 'It is true in every row that satisfies all the premises.']), ...Nn.map((x) => [D$(x), false, bad(x)])],
        ap: 'Start from the simple fact and push it through the other premises. Then list every row that satisfies all the premises. A conclusion is valid only if it is true in each of these rows.', con: ['Logical consequence', 'Modus ponens and modus tollens'],
        st: [['Write the premises', prem.map((x, i) => `${i + 1}. ${D$(x)}`).join('\n')], ['Start from the simple fact', `${D$(prem[3])} is given, so $${last}$ = ${tv(!ln)}. Keep only the rows in which premises 1, 2 and 3 are also true.`], ['Rows that satisfy all the premises', tbl(vs.map((v) => `$${v}$`), M.map((e) => vs.map((v) => tv(e[v]))))], ['Test the options on these rows', [...Y.map((x) => `- ${D$(x)}: true in all of them`), ...Nn.map((x) => `- ${D$(x)}: ${bad(x).replace('The premises allow', 'false for').replace(', and there it is false', '')}`)].join('\n')]],
        chk: () => { const T0 = (x) => { for (const w of words(2, 4)) { const e = Object.fromEntries(vs.map((v, i) => [v, w[i]])); if (F4.every((f) => ev(f, null, e)) && !ev(parse(x), null, e)) return false } return true }; return Y.every(T0) && !Nn.some(T0) },
      }
    }
  },
})
