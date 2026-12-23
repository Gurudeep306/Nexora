/* Digital Logic: predicted question families. */
import { F, pool, R, k, tbl, bin, range, sum, fx, frac, rawFig, T, graphFig, rowPts } from '../lib.mjs'

const s = 'dl'
const V4 = ['P', 'Q', 'R', 'S']
const V3 = ['X', 'Y', 'Z']

/* ── Two-level minimisation, done by the tabular method ── */
export function primes(ones, dcs, n) {
  let cur = new Map([...ones, ...dcs].map((m) => [`${m}/0`, { m, d: 0 }]))
  const out = []
  while (cur.size) {
    const used = new Set()
    const nxt = new Map()
    const xs = [...cur.values()]
    for (const a of xs)
      for (let b = 0; b < n; b++) {
        const bit = 1 << b
        if (a.d & bit || a.m & bit) continue
        const o = cur.get(`${a.m | bit}/${a.d}`)
        if (!o) continue
        used.add(`${a.m}/${a.d}`).add(`${o.m}/${o.d}`)
        nxt.set(`${a.m}/${a.d | bit}`, { m: a.m, d: a.d | bit })
      }
    for (const [key, p] of cur) if (!used.has(key)) out.push(p)
    cur = nxt
  }
  const dc = new Set(dcs)
  return out
    .map((p) => ({ ...p, cells: range(0, (1 << n) - 1).filter((x) => (x & ~p.d) === p.m) }))
    .filter((p) => p.cells.some((c) => !dc.has(c)))
}
export const lit = (p, vars) =>
  vars.map((v, i) => { const b = 1 << (vars.length - 1 - i); return p.d & b ? '' : p.m & b ? v : R`\bar{${v}}` }).join('') || '1'
/** All minimum-cost covers (fewest terms, then fewest literals). */
export function minCovers(ones, dcs, n) {
  const ps = primes(ones, dcs, n)
  let best = null
  let covers = []
  const pop = (x) => { let c = 0; while (x) { x &= x - 1; c++ } return c }
  for (let mask = 1; mask < 1 << ps.length; mask++) {
    const sel = ps.filter((_, i) => mask & (1 << i))
    if (best && sel.length > best[0]) continue
    if (!ones.every((o) => sel.some((p) => p.cells.includes(o)))) continue
    const cost = [sel.length, sum(sel.map((p) => n - pop(p.d)))]
    const c = best ? cost[0] - best[0] || cost[1] - best[1] : -1
    if (c < 0) { best = cost; covers = [sel] } else if (c === 0) covers.push(sel)
  }
  return { ps, covers, cost: best }
}
const sop = (cover, vars) => cover.map((p) => lit(p, vars)).sort().join(' + ')
const evalCover = (cover, x) => cover.some((p) => p.cells.includes(x))

F({
  id: 'dl-kmap-min', tpl: 'dl.kmap', s, tp: 'minimization', m: 2, w: 3, tags: ['k-map', 'sop', 'minimization'], basis: ['cse-2025-1-cs-32', 'cse-2026-1-cs-38', 'cse-2026-2-cs-30'],
  gen(r) {
    for (;;) {
      const xs = r.shuffle(range(0, 15))
      const ones = xs.slice(0, r.int(6, 8)).sort((a, b) => a - b)
      const dcs = xs.slice(8, 8 + r.pick([0, 2, 3])).sort((a, b) => a - b)
      const { ps, covers, cost } = minCovers(ones, dcs, 4)
      if (covers.length !== 1 || cost[0] < 3 || cost[0] > 4 || ps.length < 4 || ps.length > 9) continue
      const best = covers[0]
      const right = sop(best, V4)
      // Wrong options: a cover that misses a 1, and covers that swallow a 0.
      const wrong = []
      for (let i = 0; i < best.length && wrong.length < 6; i++) {
        const p = best[i]
        for (let b = 0; b < 4; b++) {
          const bit = 1 << b
          if (p.d & bit) continue
          const q = { m: p.m ^ bit, d: p.d }
          q.cells = range(0, 15).filter((x) => (x & ~q.d) === q.m)
          const alt = best.map((x, j) => (j === i ? q : x))
          const miss = ones.find((o) => !evalCover(alt, o))
          const extra = range(0, 15).find((x) => !ones.includes(x) && !dcs.includes(x) && evalCover(alt, x))
          if (miss === undefined && extra === undefined) continue
          wrong.push([`$${sop(alt, V4)}$`, extra !== undefined ? R`The term $${lit(q, V4)}$ covers cell ${extra}, where $F = 0$.` : R`Minterm ${miss} is a 1 of $F$ but no term covers it.`])
        }
      }
      const ess = best.filter((p) => ones.some((o) => p.cells.includes(o) && ps.filter((x) => x.cells.includes(o)).length === 1))
      const tone = ['cat1', 'cat2', 'cat3', 'info']
      return {
        t: R`Consider the following Boolean function of four variables${dcs.length ? ', where $d$ lists the don\'t-care conditions' : ''}.

$$F(P, Q, R, S) = \sum m(${ones.join(', ')})${dcs.length ? R` + \sum d(${dcs.join(', ')})` : ''}$$

Which one of the following is the minimal sum-of-products expression of $F$?`,
        mcq: { c: [`$${right}$`, R`It covers every 1, no 0, and uses ${cost[0]} terms with ${cost[1]} literals, the fewest possible.`], w: r.shuffle(wrong) },
        ap: 'Place the minterms on the map, list the prime implicants, take the essential ones first, then cover whatever 1s are left with the largest group available.',
        con: ['Prime implicants', 'Essential prime implicants', 'K-map'],
        an: { kind: 'kmap', variables: V4, ones, ...(dcs.length ? { dcs } : {}), title: 'K-map of F' },
        st: [
          ['List the prime implicants', ps.map((p) => R`- $${lit(p, V4)}$ covers $\{${p.cells.join(', ')}\}$`).join('\n')],
          ['Pick the essential ones', ess.length ? ess.map((p) => R`- $${lit(p, V4)}$ is essential: only it covers minterm ${ones.find((o) => p.cells.includes(o) && ps.filter((x) => x.cells.includes(o)).length === 1)}.`).join('\n') : 'Every 1 is covered by at least two prime implicants, so no prime implicant is essential and the covers must be compared.', { groups: ess.slice(0, 4).map((p, i) => ({ cells: p.cells, tone: tone[i] })) }],
          ['Cover the remaining 1s', ess.length === best.length ? 'The essential prime implicants already cover every 1, so nothing more is needed.' : R`Still uncovered: $\{${ones.filter((o) => !evalCover(ess, o)).join(', ')}\}$. The cheapest way to cover ${ones.filter((o) => !evalCover(ess, o)).length === 1 ? 'it' : 'them'} is ${best.filter((p) => !ess.includes(p)).map((p) => `$${lit(p, V4)}$`).join(' and ')}.`, { groups: best.slice(0, 4).map((p, i) => ({ cells: p.cells, tone: tone[i] })) }],
          ['Write the result', R`$$F = ${right}$$ with ${cost[0]} product terms and ${cost[1]} literals.`],
        ],
        pit: ["Don't-care cells may be used to enlarge a group, but they never have to be covered.", 'Checking the options against the 1s alone is not enough: an option can cover every 1 and also a 0.'],
        ver: 'Every possible choice of prime implicants was compared: exactly one has the least cost.',
      }
    }
  },
})
F({
  id: 'dl-pi-count', tpl: 'dl.kmap', s, tp: 'minimization', m: 2, w: 2, tags: ['prime-implicants', 'tabular-method', 'minimization'], basis: ['cse-2015-3-cs-44', 'cse-2025-2-cs-33'],
  gen(r) {
    for (;;) {
      const ones = r.sample(range(0, 15), r.int(7, 10)).sort((a, b) => a - b)
      const { ps } = minCovers(ones, [], 4)
      const ess = ps.filter((p) => ones.some((o) => p.cells.includes(o) && ps.filter((x) => x.cells.includes(o)).length === 1))
      if (ps.length < 4 || ps.length > 7 || !ess.length || ess.length === ps.length) continue
      const askE = r.bool()
      return {
        t: R`The Boolean function $F(P, Q, R, S) = \sum m(${ones.join(', ')})$ is to be minimised using the tabular (Quine–McCluskey) method. The number of ${askE ? '**essential** prime implicants' : 'prime implicants'} of $F$ is ______.`,
        nat: askE ? ess.length : ps.length,
        ap: 'Group the minterms by the number of 1s, merge pairs that differ in one bit until nothing merges, and keep every term that was never merged. A prime implicant is essential when some minterm is covered by it alone.',
        con: ['Quine–McCluskey', 'Prime implicants', 'Essential prime implicants'],
        an: { kind: 'kmap', variables: V4, ones },
        st: [
          ['Group the minterms by their number of 1s', tbl(['Number of 1s', 'Minterms'], [0, 1, 2, 3, 4].map((c) => [c, ones.filter((o) => bin(o, 4).replace(/0/g, '').length === c).map((o) => `${o} (${bin(o, 4)})`).join(', ') || '–']))],
          ['Merge until nothing more merges', `The terms that never take part in a further merge are the prime implicants:\n\n${tbl(['Prime implicant', 'Minterms covered'], ps.map((p) => [`$${lit(p, V4)}$`, p.cells.join(', ')]))}\n\nThere are **${ps.length}** of them.`, { groups: ps.slice(0, 4).map((p, i) => ({ cells: p.cells, tone: ['cat1', 'cat2', 'cat3', 'info'][i] })) }],
          ['Mark the essential ones', ones.map((o) => [o, ps.filter((p) => p.cells.includes(o))]).filter((x) => x[1].length === 1).map(([o, [p]]) => R`- Minterm ${o} is covered only by $${lit(p, V4)}$.`).join('\n') + `\n\nSo **${ess.length}** prime implicant${ess.length > 1 ? 's are' : ' is'} essential.`, { groups: ess.slice(0, 4).map((p, i) => ({ cells: p.cells, tone: ['cat1', 'cat2', 'cat3', 'info'][i] })) }],
        ],
        pit: ['Do not stop at the minimal expression: prime implicants that the minimal expression leaves out still count.'],
        ver: `Counting groups that cannot be enlarged on the map gives the same ${ps.length} prime implicants.`,
      }
    }
  },
})
F({
  id: 'dl-bool-equiv', tpl: 'dl.identity', s, tp: 'boolean', m: 1, w: 2, tags: ['boolean-algebra', 'xor', 'identities'], basis: ['cse-2026-1-cs-11', 'cse-2025-2-cs-40', 'cse-2024-2-cs-20'],
  gen(r) {
    const E = [
      ['P \\oplus Q', (p, q) => p ^ q], ['\\overline{P \\oplus Q}', (p, q) => 1 - (p ^ q)], ['\\bar{P} \\oplus Q', (p, q) => 1 - (p ^ q)], ['\\bar{P} \\oplus \\bar{Q}', (p, q) => p ^ q],
      ['P\\bar{Q} + \\bar{P}Q', (p, q) => p ^ q], ['(P + Q)(\\bar{P} + \\bar{Q})', (p, q) => p ^ q], ['PQ + \\bar{P}\\bar{Q}', (p, q) => 1 - (p ^ q)], ['(P + \\bar{Q})(\\bar{P} + Q)', (p, q) => 1 - (p ^ q)],
      ['P \\oplus PQ', (p, q) => p ^ (p & q)], ['P \\oplus Q \\oplus PQ', (p, q) => p | q], ['\\bar{P} + Q', (p, q) => (1 - p) | q], ['P + \\bar{P}Q', (p, q) => p | q], ['P\\bar{Q}', (p, q) => p & (1 - q)],
      ['P + Q', (p, q) => p | q], ['\\overline{\\bar{P}\\bar{Q}}', (p, q) => p | q], ['\\overline{P + \\bar{Q}}', (p, q) => (1 - p) & q], ['\\bar{P}Q', (p, q) => (1 - p) & q], ['1 \\oplus P \\oplus PQ', (p, q) => 1 ^ p ^ (p & q)], ['Q \\oplus PQ', (p, q) => q ^ (p & q)], ['\\overline{P\\bar{Q}}', (p, q) => 1 - (p & (1 - q))],
    ]
    const tt = (f) => [0, 1, 2, 3].map((i) => f(i >> 1, i & 1)).join('')
    for (;;) {
      const [a, b] = r.sample(E.slice(8), 2)
      const op = r.pick([['\\oplus', (x, y) => x ^ y], ['+', (x, y) => x | y], ['\\cdot', (x, y) => x & y]])
      const f = (p, q) => op[1](a[1](p, q), b[1](p, q))
      const key = tt(f)
      const eq = E.filter((e) => tt(e[1]) === key && e !== a && e !== b)
      const ne = E.filter((e) => tt(e[1]) !== key)
      if (eq.length < 1 || /^(0000|1111)$/.test(key)) continue
      const n = Math.min(eq.length, r.int(1, 3))
      const opts = [...r.sample(eq, n), ...r.sample(ne, 4 - n)]
      return {
        t: R`Consider the Boolean function

$$F(P, Q) = (${a[0]}) ${op[0]} (${b[0]})$$

where $\oplus$ denotes exclusive-OR. Which of the following expressions is/are equivalent to $F$?`,
        msq: opts.map((e) => [`$${e[0]}$`, tt(e[1]) === key, `For $PQ = 00, 01, 10, 11$ it gives ${[...tt(e[1])].join(', ')}, ${tt(e[1]) === key ? 'the same column as' : 'not the column of'} $F$ (${[...key].join(', ')}).`]),
        ap: 'With two variables there are only four rows, so a truth table settles every option without any algebra.',
        con: ['Truth table', 'XOR identities'],
        an: { kind: 'table', cols: ['P', 'Q', '1st bracket', '2nd bracket', 'F'], rows: [0, 1, 2, 3].map((i) => [i >> 1, i & 1, a[1](i >> 1, i & 1), b[1](i >> 1, i & 1), f(i >> 1, i & 1)]) },
        st: [
          ['Evaluate the two brackets', tbl(['$P$', '$Q$', `$${a[0]}$`, `$${b[0]}$`, '$F$'], [0, 1, 2, 3].map((i) => [i >> 1, i & 1, a[1](i >> 1, i & 1), b[1](i >> 1, i & 1), f(i >> 1, i & 1)])), { hl: [{ c: 2, tone: 'info' }, { c: 3, tone: 'info' }] }],
          ['Read the column of F', `$F$ takes the values ${[...key].join(', ')} for $PQ = 00, 01, 10, 11$.`, { hl: [{ c: 4, tone: 'success' }] }],
          ['Match each option', opts.map((e) => `- $${e[0]}$ gives ${[...tt(e[1])].join(', ')}: ${tt(e[1]) === key ? '**equivalent**' : 'different'}`).join('\n')],
        ],
        sc: R`Complementing one input of an XOR complements its output: $\bar{P} \oplus Q = \overline{P \oplus Q}$, while complementing both changes nothing.`,
      }
    }
  },
})
F({
  id: 'dl-base-eq', tpl: 'dl.base', s, tp: 'number', m: 1, tags: ['number-systems', 'base-conversion'], basis: ['cse-2023-cs-22', 'cse-2024-2-cs-39'],
  gen(r) {
    const a = r.int(4, 9)
    let b
    do b = r.int(3, 9)
    while (b === a)
    const v = r.int(60, 240)
    const A = v.toString(a)
    const B = v.toString(b)
    return {
      t: `A number is written as ${A} in radix-${a} representation. The same number in radix-${b} representation is ______.`,
      nat: Number(B),
      ap: `Go through decimal: expand the radix-${a} digits by place value, then divide repeatedly by ${b}.`,
      con: ['Positional number systems', 'Base conversion'],
      st: [
        ['Convert to decimal', `$$(${A})_{${a}} = ${[...A].map((d, i) => `${d} \\times ${a}^{${A.length - 1 - i}}`).join(' + ')} = ${v}$$`],
        [`Divide repeatedly by ${b}`, (() => { let x = v; const o = []; while (x) { o.push(`- $${x} = ${b} \\times ${Math.floor(x / b)} + ${x % b}$, digit **${x % b}**`); x = Math.floor(x / b) } return o.join('\n') })()],
        ['Read the digits from the last remainder up', `$$(${v})_{10} = (${B})_{${b}}$$`],
      ],
      ver: `$${[...B].map((d, i) => `${d} \\times ${b}^{${B.length - 1 - i}}`).join(' + ')} = ${v}$, the same value.`,
      chk: () => Number(parseInt(A, a).toString(b)),
    }
  },
})
F({
  id: 'dl-radix-solve', tpl: 'dl.base', s, tp: 'number', m: 2, tags: ['number-systems', 'radix'], basis: ['cse-2024-2-cs-39', 'cse-2014-2-cs-55'],
  gen(r) {
    for (;;) {
      const x = r.int(6, 12)
      const [a, b] = [r.int(12, 60), r.int(12, 60)]
      const [A, B, S] = [a.toString(x), b.toString(x), (a + b).toString(x)]
      if (![A, B, S].every((z) => /^\d+$/.test(z)) || S === String(Number(A) + Number(B))) continue
      const p = (z) => [...z].map((d, i) => { const e = z.length - 1 - i; return e === 0 ? d : `${d === '1' ? '' : d}x${e > 1 ? `^${e}` : ''}` }).join(' + ')
      const val = (z, y) => [...z].reduce((q, d) => q * y + Number(d), 0)
      const lo = Math.max(...[...(A + B + S)].map(Number)) + 1
      const sols = range(lo, 60).filter((y) => val(A, y) + val(B, y) === val(S, y))
      if (sols.length !== 1) continue
      return {
        t: R`The following addition is correct in the number system with radix $x$.

$$(${A})_x + (${B})_x = (${S})_x$$

The value of $x$ is ______.`,
        nat: x,
        ap: 'Write each numeral as a polynomial in $x$, solve the equation, and reject any root that is not larger than every digit used.',
        con: ['Radix equations', 'Place value'],
        st: [
          ['Expand by place value', `$$(${p(A)}) + (${p(B)}) = ${p(S)}$$`],
          ['Look at the units column', `The units digits add to $${A.at(-1)} + ${B.at(-1)} = ${Number(A.at(-1)) + Number(B.at(-1))}$ in decimal, but the numeral shows ${S.at(-1)}${Number(A.at(-1)) + Number(B.at(-1)) === Number(S.at(-1)) ? ', so there is no carry from this column and the carry comes from the next one' : `, so a carry of one $x$ left the column: $${Number(A.at(-1)) + Number(B.at(-1))} - x = ${S.at(-1)}$`}.`],
          ['Solve and check the digits', `The equation holds for $x = ${x}$, and every digit used is below ${x}, so the radix is valid.`],
        ],
        ver: `In decimal, $${a} + ${b} = ${a + b}$, and $(${a + b})_{10} = (${S})_{${x}}$.`,
        chk: () => sols[0],
      }
    }
  },
})
F({
  id: 'dl-2c-overflow', tpl: 'dl.overflow', s, tp: 'arithmetic', m: 1, w: 2, tags: ['twos-complement', 'overflow'], basis: ['cse-2024-1-cs-3', 'cse-2022-cs-8', 'cse-2026-1-cs-12', 'cse-2026-2-cs-18'],
  gen(r) {
    const n = r.pick([4, 5, 6, 8])
    const lo = -(2 ** (n - 1))
    const hi = 2 ** (n - 1) - 1
    const opts = []
    const seen = new Set()
    const nT = r.int(1, 3)
    while (opts.length < 4) {
      const [x, y] = [r.int(lo, hi), r.int(lo, hi)]
      const sub = r.bool()
      const z = sub ? x - y : x + y
      const ov = z < lo || z > hi
      if (ov !== opts.length < nT || Math.abs(x) < 2 || Math.abs(y) < 2) continue
      const t = R`$${bin(x, n)} ${sub ? '-' : '+'} ${bin(y, n)}$`
      if (seen.has(t)) continue
      seen.add(t)
      opts.push([t, ov, `In decimal: $${x} ${sub ? '-' : '+'} ${y < 0 ? `(${y})` : y} = ${z}$, which is ${ov ? 'outside' : 'inside'} $[${lo}, ${hi}]$.`])
    }
    return {
      t: `Consider a system that represents signed integers in ${n}-bit 2's complement form. Which of the following operations result(s) in an arithmetic overflow?`,
      msq: opts,
      ap: `Decode each operand to decimal, do the operation, and compare the result with the ${n}-bit range $[-2^{${n - 1}}, 2^{${n - 1}} - 1] = [${lo}, ${hi}]$.`,
      con: ["2's complement range", 'Overflow detection'],
      an: { kind: 'numberline', min: 2 * lo, max: 2 * hi + 2, intervals: [{ from: lo, to: hi, label: 'representable', tone: 'success' }] },
      st: [
        ['Write the representable range', `With ${n} bits, 2's complement covers $${lo}$ to $${hi}$.`],
        ['Decode and compute', opts.map((o) => `- ${o[0]}: ${o[2]}`).join('\n')],
        ['Overflow is a result outside the range', 'Adding numbers of opposite signs, or subtracting numbers of the same sign, can never overflow. The other cases must be checked by value.'],
      ],
      pit: ['A carry out of the most significant bit is not overflow. Overflow happens when the carries into and out of the sign bit differ.'],
    }
  },
})
F({
  id: 'dl-ieee-decode', tpl: 'dl.ieee', s, tp: 'floating', m: 1, w: 2, tags: ['ieee-754', 'single-precision'], basis: ['cse-2026-2-cs-24', 'cse-2024-2-cs-4', 'cse-2021-1-cs-24'],
  gen(r) {
    const e = r.int(2, 6)
    const fbits = r.int(3, 6)
    const m = 1 + (2 * r.int(0, 2 ** (fbits - 1) - 1) + 1) / 2 ** fbits
    const neg = r.bool(0.4)
    const v = (neg ? -1 : 1) * m * 2 ** e
    const buf = new DataView(new ArrayBuffer(4))
    buf.setFloat32(0, v)
    const h = buf.getUint32(0).toString(16).toUpperCase().padStart(8, '0')
    const b = bin(parseInt(h, 16), 32)
    return {
      t: `The 32-bit IEEE 754 single precision representation of a number is ${k(`0x${h}`)}. The number in decimal is ______.`,
      nat: { v, dp: 2 },
      ap: 'Split the 32 bits into sign (1), biased exponent (8) and fraction (23), then use $(-1)^s \\times 1.f \\times 2^{E - 127}$.',
      con: ['IEEE 754', 'Bias 127', 'Hidden bit'],
      an: { kind: 'bits', rows: [{ label: `0x${h}`, fields: [{ bits: b[0], label: 'sign', tone: 'cat1' }, { bits: b.slice(1, 9), label: 'exponent', tone: 'cat2' }, { bits: b.slice(9), label: 'fraction', tone: 'cat3' }] }] },
      st: [
        ['Write the bits', `${k(`0x${h}`)} is ${k(`${b[0]} ${b.slice(1, 9)} ${b.slice(9)}`)}.`],
        ['Exponent', `$E = (${b.slice(1, 9)})_2 = ${e + 127}$, so the true exponent is $${e + 127} - 127 = ${e}$.`],
        ['Significand', `The fraction ${k(b.slice(9, 9 + fbits))} followed by zeros gives $1.${b.slice(9, 9 + fbits)}_2 = ${m}$.`],
        ['Put it together', `$$${neg ? '-' : ''}${m} \\times 2^{${e}} = ${v}$$ The sign bit is ${neg ? 1 : 0}, so the number is ${neg ? 'negative' : 'positive'}.`],
      ],
      pit: ['Forgetting the hidden leading 1 of a normalised number.', 'Subtracting 128 instead of the bias 127.'],
      chk: () => (neg ? -1 : 1) * (1 + parseInt(b.slice(9), 2) / 2 ** 23) * 2 ** (parseInt(b.slice(1, 9), 2) - 127),
    }
  },
})
F({
  id: 'dl-ieee-add', tpl: 'dl.ieee', s, tp: 'floating', m: 2, w: 2, tags: ['ieee-754', 'floating-point', 'single-precision'], basis: ['cse-2026-1-cs-26', 'cse-2025-2-cs-39', 'cse-2023-cs-35', 'cse-2022-cs-31'],
  gen(r) {
    const buf = new DataView(new ArrayBuffer(4))
    const hx = (v) => (buf.setFloat32(0, v), buf.getUint32(0).toString(16).toUpperCase().padStart(8, '0'))
    const e = r.int(-18, 14)
    const d = r.int(1, 3)
    const [ma, mb_] = [1 + r.int(1, 7) / 8, 1 + r.int(0, 3) / 4]
    const op = r.pick(['+', '-', '\\times'])
    const [x, y] = [ma * 2 ** e, mb_ * 2 ** (e - d)]
    const f = { '+': (a, b) => a + b, '-': (a, b) => a - b, '\\times': (a, b) => a * b }[op]
    const z = f(x, y)
    const E = Math.floor(Math.log2(Math.abs(z)))
    const M = z / 2 ** E
    const right = hx(z)
    const w = [
      [k(hx(z * 2)), 'The fraction is right but the exponent is one too large.'],
      [k(hx(z / 2)), 'The fraction is right but the exponent is one too small.'],
      [k(hx(f(x, mb_ * 2 ** e))), 'This is what you get if the smaller operand is not shifted to match the exponents.'],
      [k(hx(op === '-' ? x + y : x - y)), 'This applies the opposite sign to the second operand.'],
      [k(hx(-z)), 'The magnitude is right but the sign bit is wrong.'],
    ]
    const mul = op === '\\times'
    return {
      t: R`The real variables $X$, $Y$ and $Z$ are stored in the IEEE 754 single-precision floating-point format. The representations of $X$ and $Y$ in hexadecimal are

$X$: ${k(hx(x))}   $Y$: ${k(hx(y))}

Let $Z = X ${op} Y$. Which one of the following is the representation of $Z$ in hexadecimal?`,
      mcq: { c: [k(right), `$Z = ${M} \\times 2^{${E}}$, so the biased exponent is ${E + 127} and the fraction bits are ${bin(Math.round((M - 1) * 64), 6)} followed by zeros.`], w: r.shuffle(w) },
      ap: mul ? 'Decode both numbers, multiply the significands, add the true exponents, normalise and encode again.' : 'Decode both numbers, shift the smaller one so the exponents agree, combine the significands, normalise and encode again.',
      con: ['IEEE 754', mul ? 'Floating-point multiplication' : 'Exponent alignment', 'Normalisation'],
      st: [
        ['Decode X and Y', tbl(['', 'Biased exponent', 'True exponent', 'Significand'], [['$X$', e + 127, `$${e}$`, ma], ['$Y$', e - d + 127, `$${e - d}$`, mb_]])],
        mul ? ['Multiply', `$$Z = (${ma} \\times ${mb_}) \\times 2^{${e} + (${e - d})} = ${ma * mb_} \\times 2^{${2 * e - d}}$$`] : ['Align and combine', `Write $Y = ${mb_ / 2 ** d} \\times 2^{${e}}$. Then $$Z = (${ma} ${op} ${mb_ / 2 ** d}) \\times 2^{${e}} = ${f(ma, mb_ / 2 ** d)} \\times 2^{${e}}$$`],
        ['Normalise', `The significand must lie in $[1, 2)$: $Z = ${M} \\times 2^{${E}}$.`],
        ['Encode', `Sign 0, biased exponent $${E} + 127 = ${E + 127} = (${bin(E + 127, 8)})_2$, fraction $${M} - 1 = ${M - 1}$. Together: ${k(right)}.`],
      ],
      pit: ['The biased exponents may be subtracted from each other to align, but when multiplying, add the exponents and remove one bias.'],
    }
  },
})
F({
  id: 'dl-booth', tpl: 'dl.booth', s, tp: 'arithmetic', m: 1, tags: ['booth-algorithm', 'twos-complement'], basis: ['cse-2025-2-cs-22', 'cse-2006-cs-39'],
  gen(r) {
    const n = r.pick([8, 8, 6])
    let y
    do y = r.int(-(2 ** (n - 1)) + 3, 2 ** (n - 1) - 3)
    while (Math.abs(y) < 5)
    const b = bin(y, n) + '0'
    const dig = [...b.slice(0, -1)].map((c, i) => Number(b[i + 1]) - Number(c))
    const ops = dig.filter((d) => d).length
    return {
      t: `Booth's algorithm is used to multiply two ${n}-bit signed numbers in 2's complement form. If the multiplier is ${k(bin(y, n))}, the total number of additions and subtractions of the multiplicand performed is ______.`,
      nat: ops,
      ap: 'Booth recoding looks at each pair (current bit, bit to its right), starting with an extra 0 on the right. Pairs 01 and 10 cost one operation; 00 and 11 cost none.',
      con: ["Booth's algorithm", 'Recoding'],
      an: { kind: 'table', cols: [...b.slice(0, -1)].map((_, i) => `b${n - 1 - i}`), rows: [[...b.slice(0, -1)], dig.map((d) => (d > 0 ? '+1' : d < 0 ? '-1' : '0'))], rowLabels: ['multiplier', 'Booth digit'] },
      st: [
        ['Append a 0 on the right', `Read ${k(b.slice(0, -1) + ' 0')} in overlapping pairs from right to left.`],
        ['Recode every bit', `Each digit is (bit on the right) − (bit): ${dig.map((d) => (d > 0 ? '+1' : d)).join(', ')}.`, { hl: dig.map((d, c) => ({ r: 1, c, tone: d ? 'accent' : 'muted' })) }],
        ['Count the non-zero digits', `${dig.filter((d) => d > 0).length} addition${dig.filter((d) => d > 0).length === 1 ? '' : 's'} (+1) and ${dig.filter((d) => d < 0).length} subtraction${dig.filter((d) => d < 0).length === 1 ? '' : 's'} (−1): **${ops}** operations.`],
      ],
      ver: `The recoded digits still represent the multiplier: $${dig.map((d, i) => d * 2 ** (n - 1 - i)).filter((x) => x).map((x) => (x < 0 ? `(${x})` : x)).join(' + ')} = ${sum(dig.map((d, i) => d * 2 ** (n - 1 - i)))}$, which is ${k(bin(y, n))} in decimal.`,
      sc: 'Count the places where neighbouring bits differ, including the extra 0 at the right end.',
      chk: () => { let c = 0; let prev = 0; for (let i = 0; i < n; i++) { const x = (y >> i) & 1; if (x !== prev) c++; prev = x } return c },
    }
  },
})
F({
  id: 'dl-mux-func', tpl: 'dl.mux', s, tp: 'combinational', m: 2, w: 2, tags: ['multiplexer', 'boolean-function'], basis: ['cse-2023-cs-34', 'cse-2021-2-cs-24', 'cse-2016-1-cs-30'],
  gen(r) {
    const D = [['0', () => 0], ['1', () => 1], ['Z', (z) => z], ['\\bar{Z}', (z) => 1 - z]]
    let d
    do d = range(0, 3).map(() => r.pick(D))
    while (new Set(d.map((x) => x[0])).size < 3)
    const ms = range(0, 7).filter((i) => d[i >> 1][1](i & 1))
    const S = (x) => R`$\sum m(${x.join(', ')})$`
    const alt = (dd, sw) => range(0, 7).filter((i) => { let j = i >> 1; if (sw) j = ((j & 1) << 1) | (j >> 1); return dd[j][1](i & 1) })
    const comp = d.map((x) => (x[0] === 'Z' ? D[3] : x[0] === '\\bar{Z}' ? D[2] : x))
    const w = [
      [S(alt(d, true)), 'This swaps the select lines, treating $Y$ as the more significant one.'],
      [S(alt(comp, false)), 'This reads $Z$ where the input is $\\bar{Z}$ and the other way round.'],
      [S(range(0, 7).filter((i) => !ms.includes(i))), 'These are the minterms where $F = 0$, that is, the function $\\bar{F}$.'],
      [S(alt(comp, true)), 'This has both the select order and the polarity of $Z$ wrong.'],
      [S(alt([...d].reverse(), false)), 'This connects the data inputs in reverse order.'],
    ].filter((x) => x[0] !== S(ms))
    if (new Set(w.map((x) => x[0])).size < 3) return this.gen(r)
    const fig = rawFig(420, 230, '4 to 1 multiplexer with select lines X and Y', [
      '<path d="M170,20 L260,50 V160 L170,190 Z"/>',
      ...d.map((x, i) => `<line x1="110" y1="${50 + i * 37}" x2="170" y2="${50 + i * 37}"/>${T(88, 55 + i * 37, x[0] === '\\bar{Z}' ? "Z'" : x[0])}${T(190, 55 + i * 37, `I${i}`, 'font-size="14"')}`),
      '<line x1="260" y1="105" x2="320" y2="105"/>', T(334, 110, 'F'),
      `<line x1="200" y1="180" x2="200" y2="205"/><line x1="235" y1="168" x2="235" y2="205"/>`, T(200, 222, 'S1 = X', 'font-size="14"').replace('200"', '182"'), T(258, 222, 'S0 = Y', 'font-size="14"'),
    ].join('\n'))
    return {
      t: R`A 4-to-1 multiplexer has select lines $S_1 = X$ (more significant) and $S_0 = Y$. Its data inputs are $I_0 = ${d[0][0]}$, $I_1 = ${d[1][0]}$, $I_2 = ${d[2][0]}$ and $I_3 = ${d[3][0]}$, as shown in the figure (where Z' is $\bar{Z}$). Which one of the following is the function $F(X, Y, Z)$ at the output, with $X$ as the most significant variable?`,
      fig,
      mcq: { c: [S(ms), 'It lists exactly the rows of the truth table where the selected input is 1.'], w },
      ap: 'Each value of $XY$ selects one data input, and that input decides the two rows $Z = 0$ and $Z = 1$ of the truth table.',
      con: ['Multiplexer as function generator', 'Shannon expansion'],
      an: { kind: 'table', cols: ['X', 'Y', 'selected', 'Z = 0', 'Z = 1'], rows: d.map((x, i) => [i >> 1, i & 1, `I${i}`, x[1](0), x[1](1)]) },
      st: d.map((x, i) => [`Rows with XY = ${bin(i, 2)}`, `$I_${i} = ${x[0]}$ is selected, so $F = ${x[0]}$: minterms $${2 * i}$ and $${2 * i + 1}$ take the values ${x[1](0)} and ${x[1](1)}.`, { hl: [{ r: i, tone: 'accent' }] }]).concat([['Collect the 1s', `$$F = \\sum m(${ms.join(', ')})$$`]]),
      pit: ['Mixing up which select line is the more significant one permutes the minterms.'],
    }
  },
})
F({
  id: 'dl-counter-seq', tpl: 'dl.seqtrace', s, tp: 'sequential', m: 2, w: 3, tags: ['flip-flops', 'counters', 'state-sequence'], basis: ['cse-2025-1-cs-50', 'cse-2023-cs-33', 'cse-2021-1-cs-36'],
  gen(r) {
    const E = [
      ['Q_1', (a, b, c) => b], ['Q_0', (a, b, c) => c], ['\\bar{Q_0}', (a, b, c) => 1 - c], ['Q_2', (a) => a], ['\\bar{Q_2}', (a) => 1 - a], ['Q_2 \\oplus Q_0', (a, b, c) => a ^ c], ['Q_1 \\oplus Q_0', (a, b, c) => b ^ c],
      ['\\bar{Q_1}', (a, b) => 1 - b], ['\\overline{Q_2 + Q_1}', (a, b) => 1 - (a | b)], ['Q_2 \\oplus Q_1', (a, b) => a ^ b],
    ]
    for (;;) {
      const [d2, d1, d0] = [r.pick(E), r.pick(E), r.pick(E)]
      if (new Set([d2[0], d1[0], d0[0]]).size < 3) continue
      const step = (x) => { const a = x >> 2; const b = (x >> 1) & 1; const c = x & 1; return (d2[1](a, b, c) << 2) | (d1[1](a, b, c) << 1) | d0[1](a, b, c) }
      const st0 = r.int(0, 7)
      const seq = [st0]
      while (true) { const n = step(seq.at(-1)); if (n === st0) break; if (seq.includes(n)) { seq.push(-1); break } seq.push(n) }
      if (seq.includes(-1) || seq.length < 4) continue
      const askN = r.bool()
      const n = r.int(9, 30)
      const ans = askN ? seq[n % seq.length] : seq.length
      return {
        t: R`A synchronous sequential circuit has three D flip-flops with outputs $Q_2$, $Q_1$ and $Q_0$, driven by a common clock. The flip-flop inputs are

$$D_2 = ${d2[0]}, \qquad D_1 = ${d1[0]}, \qquad D_0 = ${d0[0]}$$

The circuit starts in the state $Q_2Q_1Q_0 = ${bin(st0, 3)}$. ${askN ? `If the state is read as a binary number with $Q_2$ as the most significant bit, the decimal value of the state after ${n} clock pulses is ______.` : 'The minimum number of clock pulses (at least one) after which the circuit is back in this state is ______.'}`,
        nat: ans,
        ap: 'For D flip-flops the next state is simply $D_2D_1D_0$. Step the state until it repeats; the length of the cycle answers everything.',
        con: ['D flip-flop', 'State sequence', 'Counter modulus'],
        an: { kind: 'automaton', layout: 'circle', states: seq.map((x, i) => ({ id: bin(x, 3), ...(i === 0 ? { start: true } : {}) })), edges: seq.map((x, i) => ({ from: bin(x, 3), to: bin(seq[(i + 1) % seq.length], 3), label: 'clk' })) },
        st: [
          ['Next state from the inputs', `$Q_2^+ = ${d2[0]}$, $Q_1^+ = ${d1[0]}$, $Q_0^+ = ${d0[0]}$.`],
          ['Step from the start state', tbl(['Pulse', '$Q_2Q_1Q_0$', 'Next state'], seq.map((x, i) => [i + 1, bin(x, 3), bin(seq[(i + 1) % seq.length], 3)]))],
          ['Find the cycle', `The state returns to ${bin(st0, 3)} after **${seq.length}** pulses, so the circuit is a mod-${seq.length} counter.`],
          ...(askN ? [['Reduce the number of pulses', `$${n} \\bmod ${seq.length} = ${n % seq.length}$, so after ${n} pulses the state is the one ${n % seq.length} step${n % seq.length === 1 ? '' : 's'} after the start: ${bin(ans, 3)} = **${ans}**.`]] : []),
        ],
        pit: ['All three flip-flops change together: use the old values of every output when computing the next state.'],
        chk: () => { let x = st0; if (askN) { for (let i = 0; i < n; i++) x = step(x); return x } let c = 0; do { x = step(x); c++ } while (x !== st0); return c },
      }
    }
  },
})
F({
  id: 'dl-ring-johnson', tpl: 'dl.ffcount', s, tp: 'sequential', m: 1, tags: ['johnson-counter', 'ring-counter', 'ripple-counter'], basis: ['cse-2025-2-cs-24', 'cse-2025-1-cs-50'],
  gen(r) {
    const n = r.int(4, 9)
    const kind = r.pick(['johnson', 'ring', 'ripple', 'ripdelay'])
    if (kind === 'ripdelay') {
      const d = r.int(4, 15)
      return {
        t: `An ${n}-bit ripple counter is built from negative-edge-triggered T flip-flops, each with a propagation delay of ${d} ns. The minimum clock period, in ns, for which the counter output can settle to its correct value before the next clock edge is ______.`.replace(/^An (?!8)/, 'A '),
        nat: { v: n * d, dp: 0, unit: 'ns' },
        ap: 'In a ripple counter each flip-flop is clocked by the previous one, so in the worst case a change passes through all of them one after another.',
        con: ['Ripple counter', 'Propagation delay'],
        st: [
          ['Find the worst transition', `Going from all 1s to all 0s, every flip-flop toggles, and each waits for the one before it.`],
          ['Add the delays', `$$T_{\\min} = n \\times t_{pd} = ${n} \\times ${d} = ${n * d} \\text{ ns}$$`],
        ],
        pit: ['In a synchronous counter all flip-flops switch together, so its delay is one flip-flop delay plus gate delay, not $n$ delays.'],
        chk: () => range(1, n).reduce((a) => a + d, 0),
      }
    }
    const f0 = r.pick([10, 16, 20, 32, 40, 64]) * 1
    const mod = { johnson: 2 * n, ring: n, ripple: 2 ** n }[kind]
    const name = { johnson: 'Johnson (twisted ring) counter', ring: 'ring counter', ripple: 'binary ripple counter' }[kind]
    const unused = kind !== 'ripple' && r.bool()
    return {
      t: unused ? `The number of states that are **not** used in the normal counting sequence of an ${n}-bit ${name} is ______.`.replace('an 8', 'an 8').replace(/an (?!8)(\d)/, 'a $1') : `A ${name} made of ${n} flip-flops is driven by a clock of period ${f0} ns. The period, in ns, of the waveform at the output of its last flip-flop is ______.`,
      nat: unused ? 2 ** n - mod : f0 * mod,
      ap: `Find how many distinct states the counter passes through. ${unused ? 'The rest of the $2^n$ states are unused.' : 'The last flip-flop completes one cycle per pass through all of them.'}`,
      con: ['Counter modulus', name.replace(' (twisted ring)', '')],
      st: [
        ['Modulus of the counter', { johnson: `A Johnson counter feeds the complement of the last output back, so $n$ flip-flops give $2n = ${mod}$ states.`, ring: `A ring counter circulates a single 1, so $n$ flip-flops give $n = ${mod}$ states.`, ripple: `Each flip-flop divides the frequency by 2, so $n$ flip-flops give $2^{${n}} = ${mod}$ states.` }[kind]],
        unused ? ['Subtract from all states', `$$2^{${n}} - ${mod} = ${2 ** n} - ${mod} = ${2 ** n - mod}$$`] : ['Period of the last output', `One full pass takes ${mod} clock periods: $${mod} \\times ${f0} = ${mod * f0}$ ns.`],
      ],
      pit: ['A Johnson counter has $2n$ states, a ring counter only $n$. Mixing them up is the usual slip.'],
    }
  },
})
F({
  id: 'dl-ff-excite', tpl: 'dl.fsm', s, tp: 'sequential', m: 2, tags: ['flip-flops', 'excitation', 'design'], basis: ['cse-2026-1-cs-27', 'cse-2015-1-cs-37'],
  gen(r) {
    // A 2-bit counter through a given cycle, designed with T or D flip-flops.
    const cyc = [0, ...r.shuffle([1, 2, 3])]
    const nx = {}
    cyc.forEach((x, i) => (nx[x] = cyc[(i + 1) % 4]))
    const ty = r.pick(['T', 'D'])
    const need = (b) => range(0, 3).filter((x) => { const q = (x >> b) & 1; const n = (nx[x] >> b) & 1; return ty === 'D' ? n : q ^ n })
    const name = (ms) => {
      const m = { '': '0', '0,1,2,3': '1', '2,3': 'Q_1', '0,1': '\\bar{Q_1}', '1,3': 'Q_0', '0,2': '\\bar{Q_0}', '1,2': 'Q_1 \\oplus Q_0', '0,3': '\\overline{Q_1 \\oplus Q_0}' }
      return m[ms.join(',')] ?? null
    }
    const [e1, e0] = [name(need(1)), name(need(0))]
    if (!e1 || !e0) throw new Error('unexpected excitation')
    const str = (a, b) => `$${ty}_1 = ${a}, \\quad ${ty}_0 = ${b}$`
    const inv = (x) => ({ 0: '1', 1: '0', Q_1: '\\bar{Q_1}', '\\bar{Q_1}': 'Q_1', Q_0: '\\bar{Q_0}', '\\bar{Q_0}': 'Q_0', 'Q_1 \\oplus Q_0': '\\overline{Q_1 \\oplus Q_0}', '\\overline{Q_1 \\oplus Q_0}': 'Q_1 \\oplus Q_0' })[x]
    return {
      t: `A synchronous 2-bit counter with state $Q_1Q_0$ must go through the sequence ${[...cyc, cyc[0]].map((x) => bin(x, 2)).join(' → ')} and repeat. It is built with ${ty} flip-flops. Which one of the following gives the correct flip-flop inputs?`,
      mcq: { c: [str(e1, e0), 'It produces the required next state from all four present states.'], w: [[str(e0, e1), 'The two inputs are interchanged.'], [str(inv(e1), e0), `$${ty}_1$ is complemented, so $Q_1$ goes wrong at the first pulse.`], [str(e1, inv(e0)), `$${ty}_0$ is complemented, so $Q_0$ goes wrong at the first pulse.`], [str(inv(e1), inv(e0)), 'Both inputs are complemented.']] },
      ap: `Tabulate present and next state, find the ${ty} input each transition needs, and read off the expression.`,
      con: ['Excitation table', `${ty} flip-flop`, 'Synchronous counter design'],
      an: { kind: 'table', cols: ['Q1 Q0', 'next', `${ty}1`, `${ty}0`], rows: range(0, 3).map((x) => [bin(x, 2), bin(nx[x], 2), need(1).includes(x) ? 1 : 0, need(0).includes(x) ? 1 : 0]) },
      st: [
        [`Rule for a ${ty} flip-flop`, ty === 'D' ? 'The next state equals the input: $D = Q^+$.' : 'The output toggles when $T = 1$, so $T = Q \\oplus Q^+$.'],
        ['Fill the excitation table', tbl(['$Q_1Q_0$', 'Next', `$${ty}_1$`, `$${ty}_0$`], range(0, 3).map((x) => [bin(x, 2), bin(nx[x], 2), need(1).includes(x) ? 1 : 0, need(0).includes(x) ? 1 : 0]))],
        ['Read the expressions', `$${ty}_1$ is 1 for states ${need(1).map((x) => bin(x, 2)).join(', ')}: $${ty}_1 = ${e1}$. $${ty}_0$ is 1 for states ${need(0).map((x) => bin(x, 2)).join(', ')}: $${ty}_0 = ${e0}$.`],
      ],
    }
  },
})
F({
  id: 'dl-setup-freq', tpl: 'dl.seqtrace', s, tp: 'sequential', m: 2, tags: ['timing', 'setup-time', 'clock-frequency'], basis: ['cse-2015-3-cs-52', 'cse-2024-1-cs-18'],
  gen(r) {
    const [q, st, g1, g2] = [r.int(2, 6), r.int(1, 4), r.int(3, 9), r.int(3, 9)]
    const paths = [['FF1 to FF2 through gate G1', g1], ['FF2 to FF1 through gates G1 and G2', g1 + g2]]
    const T_ = q + g1 + g2 + st
    return {
      t: `In a synchronous circuit, flip-flops FF1 and FF2 share a clock. The output of FF1 reaches the input of FF2 through gate G1 only, and the output of FF2 reaches the input of FF1 through G1 followed by G2. Each flip-flop has a clock-to-output delay of ${q} ns and a setup time of ${st} ns. G1 and G2 have delays of ${g1} ns and ${g2} ns. The hold time is always met. The maximum clock frequency, in MHz, at which the circuit works correctly is ______.`,
      nat: { v: 1000 / T_, dp: 2, unit: 'MHz' },
      ap: 'The clock period must cover the slowest register-to-register path: clock-to-output delay, combinational delay and setup time.',
      con: ['Setup time', 'Critical path'],
      st: [
        ['Delay of each path', paths.map(([n, d]) => `- ${n}: $${q} + ${d} + ${st} = ${q + d + st}$ ns`).join('\n')],
        ['Take the slowest path', `$$T_{\\min} = ${T_} \\text{ ns}$$`],
        ['Convert to frequency', `$$f_{\\max} = \\frac{1}{${T_} \\times 10^{-9}} = ${fx(1000 / T_)} \\text{ MHz}$$`],
      ],
      pit: ['Hold time does not limit the frequency; it limits the shortest path.', 'The setup time belongs to the receiving flip-flop and must be included once per path.'],
      chk: () => 1000 / Math.max(...paths.map((p) => q + p[1] + st)),
    }
  },
})
F({
  id: 'dl-fsm-min', tpl: 'dl.fsm', s, tp: 'sequential', m: 2, tags: ['finite-state-machine', 'state-minimization'], basis: ['cse-2025-1-cs-49'],
  gen(r) {
    for (;;) {
      const n = r.int(6, 7)
      const nm = 'ABCDEFG'.slice(0, n)
      const tr = range(0, n - 1).map(() => [[r.int(0, n - 1), r.bool(0.35) ? 1 : 0], [r.int(0, n - 1), r.bool(0.35) ? 1 : 0]])
      const reach = new Set([0])
      for (const x of reach) for (const t of tr[x]) reach.add(t[0])
      if (reach.size < n) continue
      let cls = tr.map((t) => `${t[0][1]}${t[1][1]}`)
      const hist = [cls]
      for (;;) {
        const key = tr.map((t, i) => `${cls[i]}|${cls[t[0][0]]}|${cls[t[1][0]]}`)
        const id = [...new Set(key)]
        const nc = key.map((x) => String(id.indexOf(x)))
        if (new Set(nc).size === new Set(cls).size) break
        cls = nc
        hist.push(cls)
      }
      const m = new Set(cls).size
      if (m > n - 2 || m < 3 || hist.length < 2) continue
      const part = (c) => [...new Set(c)].map((v) => `{${[...nm].filter((_, i) => c[i] === v).join(', ')}}`).join(' ')
      return {
        t: `A Mealy finite state machine with one input $X$ and one output has the state table below. Each entry shows (next state, output).\n\n${tbl(['Present state', '$X = 0$', '$X = 1$'], tr.map((t, i) => [nm[i], `${nm[t[0][0]]}, ${t[0][1]}`, `${nm[t[1][0]]}, ${t[1][1]}`]))}\n\nThe minimum number of states needed by an equivalent machine is ______.`,
        nat: m,
        ap: 'Partition refinement: first separate states whose outputs differ, then keep splitting a block when its states move to different blocks, until nothing changes.',
        con: ['State minimisation', 'Partition refinement'],
        st: [
          ['Split by outputs', `States with the same pair of outputs start together:\n\n${part(hist[0])}`],
          ...hist.slice(1).map((c, i) => [`Refine, round ${i + 1}`, `Split a block when some input takes its states to different blocks:\n\n${part(c)}`]),
          ['Stop when nothing splits', `Another round leaves the partition unchanged, so the **${m}** blocks are the states of the minimal machine.`],
        ],
        pit: ['Two states with equal outputs are not necessarily equivalent: their next states must be equivalent as well.'],
        chk: () => {
          // Table filling: mark distinguishable pairs until nothing changes.
          const D = range(0, n - 1).map((i) => range(0, n - 1).map((j) => tr[i][0][1] !== tr[j][0][1] || tr[i][1][1] !== tr[j][1][1]))
          for (let ch = true; ch; ) { ch = false; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!D[i][j] && [0, 1].some((a) => D[tr[i][a][0]][tr[j][a][0]])) D[i][j] = ch = true }
          return range(0, n - 1).filter((i) => !range(0, i - 1).some((j) => !D[i][j])).length
        },
      }
    }
  },
})
F({
  id: 'dl-func-count', tpl: 'dl.canon', s, tp: 'boolean', m: 1, tags: ['boolean-functions', 'counting', 'duality'], basis: ['cse-2014-3-cs-55', 'cse-2024-1-cs-37'],
  gen(r) {
    const n = r.int(3, 4)
    const V = r.pick([
      [`self-dual Boolean functions of ${n} variables`, 2 ** (2 ** (n - 1)), 'A function is self-dual when $F(\\bar{x}) = \\overline{F(x)}$ for every input.', `The $2^{${n}} = ${2 ** n}$ rows form ${2 ** (n - 1)} complementary pairs. Choosing the value on one row of a pair fixes the other.`, `2^{${2 ** (n - 1)}}`],
      [`Boolean functions of ${n} variables that take the value 1 on exactly ${n} rows of the truth table`, [0, 0, 0, 56, 1820][n], 'A function is fixed by the set of rows where it is 1.', `Choose ${n} of the $2^{${n}} = ${2 ** n}$ rows.`, `\\binom{${2 ** n}}{${n}}`],
      [`symmetric Boolean functions of ${n} variables (functions whose value does not change when the inputs are permuted)`, 2 ** (n + 1), 'A symmetric function depends only on how many inputs are 1.', `The number of 1s can be $0, 1, \\ldots, ${n}$: that is ${n + 1} independent choices of 0 or 1.`, `2^{${n + 1}}`],
      [`Boolean functions $F$ of ${n} variables with $F(0, \\ldots, 0) = 0$ and $F(1, \\ldots, 1) = 1$`, 2 ** (2 ** n - 2), 'Two rows of the truth table are fixed and the rest are free.', `There are $2^{${n}} = ${2 ** n}$ rows, of which ${2 ** n - 2} are free.`, `2^{${2 ** n - 2}}`],
    ])
    return {
      t: `The number of distinct ${V[0]} is ______.`,
      nat: V[1],
      ap: 'Count the rows of the truth table that can be chosen freely.',
      con: ['Counting Boolean functions', 'Truth table'],
      st: [['Restate the condition', V[2]], ['Count the free choices', V[3]], ['Result', `$$${V[4]} = ${V[1]}$$`]],
      pit: [`There are $2^{2^n}$ Boolean functions of $n$ variables, not $2^n$.`],
    }
  },
})
F({
  id: 'dl-adder-delay', tpl: 'dl.adder', s, tp: 'combinational', m: 2, tags: ['ripple-carry-adder', 'carry-lookahead', 'propagation-delay'], basis: ['cse-2015-2-cs-48', 'cse-2016-1-cs-33', 'cse-2014-2-cs-54'],
  gen(r) {
    const n = r.pick([8, 12, 16, 24, 32])
    const [x, a, o] = [r.int(3, 6) * 2, r.int(1, 4), r.int(1, 4)]
    // Full adder: P = A^B (x), S = P^C (x), Cout = AB + PC (a + o).
    const c = (i) => (i === 0 ? 0 : x + a + o + (i - 1) * (a + o))
    const v = Math.max(c(n - 1), x) + x
    const total = Math.max(v, c(n))
    return {
      t: `An ${n}-bit ripple-carry adder is built from full adders. In each full adder, $P = A \\oplus B$, $S = P \\oplus C_{in}$ and $C_{out} = AB + P\\,C_{in}$, using 2-input gates. The delays of XOR, AND and OR gates are ${x} ns, ${a} ns and ${o} ns respectively. All input bits and the carry-in are available at time 0. The time, in ns, after which all sum bits and the final carry are guaranteed to be stable is ______.`.replace(/^An (?!8)/, 'A '),
      nat: total,
      ap: 'Follow the carry: the first stage must also wait for $P$, every later stage only adds one AND and one OR, and the last sum bit needs one more XOR.',
      con: ['Ripple-carry adder', 'Critical path'],
      st: [
        ['Carry out of the first stage', `$C_1$ needs $P_0$ (${x} ns), then AND and OR: $${x} + ${a} + ${o} = ${c(1)}$ ns.`],
        ['Carry into the last stage', `Every $P_i$ is ready at ${x} ns, so each further stage adds only $${a} + ${o} = ${a + o}$ ns: $C_{${n - 1}}$ is ready at $${c(1)} + ${n - 2} \\times ${a + o} = ${c(n - 1)}$ ns.`],
        ['Finish the last stage', `$S_{${n - 1}}$ needs one XOR more: $${c(n - 1)} + ${x} = ${v}$ ns. The final carry $C_{${n}}$ needs $${c(n - 1)} + ${a + o} = ${c(n)}$ ns.`],
        ['Take the later one', `$$\\max(${v}, ${c(n)}) = ${total} \\text{ ns}$$`],
      ],
      pit: ['The XOR for $P$ is computed in parallel in every stage: count it once, not once per stage.'],
      chk: () => { let ca = 0; let t = 0; for (let i = 0; i < n; i++) { t = Math.max(t, Math.max(x, ca) + x); ca = Math.max(a, Math.max(x, ca) + a) + o } return Math.max(t, ca) },
    }
  },
})
F({
  id: 'dl-range', tpl: 'dl.twos', s, tp: 'number', m: 1, tags: ['twos-complement', 'sign-extension', 'representation'], basis: ['cse-2025-1-cs-15', 'cse-2021-2-cs-44'],
  gen(r) {
    const x = -r.int(5, 30)
    const n = Math.ceil(Math.log2(-x)) + 1 + (2 ** Math.ceil(Math.log2(-x)) < -x ? 1 : 0)
    const ok = [n, n + r.int(1, 2), n + 3].map((w) => bin(x, w))
    const bad = [['0' + bin(x, n), `The leading 0 makes it positive: ${2 ** n + x}.`], [bin(-x, n + 1), `This is $+${-x}$.`], [bin(x - 1, n + 2), `This is $${x - 1}$ (the 1's complement was not incremented).`], ['1' + bin(-x, n), `This is the sign-magnitude form of $${x}$, which as 2's complement means ${-(2 ** n) - x}.`]]
    const nT = r.int(1, 3)
    return {
      t: `Which of the following bit strings represent(s) the decimal number $${x}$ in 2's complement form? (Each string uses its own full width.)`,
      msq: [...r.sample(ok, nT).map((b) => [k(b), true, `Its value is $-2^{${b.length - 1}} + ${x + 2 ** (b.length - 1)} = ${x}$.`]), ...r.sample(bad, 4 - nT).map(([b, w]) => [k(b), false, w])],
      ap: `The leading bit of a $w$-bit 2's complement number has weight $-2^{w-1}$. Extra copies of the sign bit on the left do not change the value.`,
      con: ["2's complement", 'Sign extension'],
      st: [
        ['Shortest representation', `$${-x} = (${bin(-x, n)})_2$. Invert the bits and add 1: ${k(bin(x, n))}.`],
        ['Sign extension', `Copying the leading 1 keeps the value: ${ok.map(k).join(', ')} are all $${x}$.`],
        ['Reject the rest', 'A leading 0 makes the number positive, and a sign-magnitude pattern has a different value when read as 2\'s complement.'],
      ],
      sc: 'Strip repeated leading 1s down to a single one and compare what remains.',
    }
  },
})
F({
  id: 'dl-decoder-count', tpl: 'dl.decoder', s, tp: 'combinational', m: 1, tags: ['decoder', 'multiplexer', 'design'], basis: ['cse-2020-cs-19', 'cse-2007-cs-8'],
  gen(r) {
    if (r.bool()) {
      const a = r.pick([[6, 3, 8], [6, 2, 4], [5, 3, 8], [9, 3, 8], [8, 4, 16], [8, 2, 4], [4, 2, 4]])
      const [n, b, o] = a
      const lv = []
      let x = 2 ** n
      while (x > 1) { x = Math.ceil(x / o); lv.push(x) }
      return {
        t: `The minimum number of ${b}-to-${o} line decoders with an enable input, and no other logic, needed to build a ${n}-to-${2 ** n} line decoder is ______.${n % b ? ' (Unused inputs may be tied to a constant.)' : ''}`,
        nat: sum(lv),
        ap: `Build a tree: enough decoders in the last level to produce ${2 ** n} outputs, then enough decoders to drive their enable inputs, and so on.`,
        con: ['Decoder tree', 'Enable input'],
        st: [['Last level', `$${2 ** n} / ${o} = ${lv[0]}$ decoders produce the outputs.`], ['Levels above it', `Each decoder below needs its own enable signal: ${lv.slice(1).map((v, i) => `$\\lceil ${lv[i]} / ${o} \\rceil = ${v}$`).join(', then ')}.`], ['Add up', `$${lv.join(' + ')} = ${sum(lv)}$.`]],
        chk: () => { let c = 0; for (let y = 2 ** n; y > 1; y = Math.ceil(y / o)) c += Math.ceil(y / o); return c },
      }
    }
    const [n, m] = r.pick([[16, 4], [64, 4], [32, 2], [64, 8], [16, 2], [256, 4], [128, 2]])
    const lv = []
    for (let x = n; x > 1; x /= m) lv.push(x / m)
    return {
      t: `The minimum number of ${m}-to-1 multiplexers, with no other gates, needed to build a ${n}-to-1 multiplexer is ______.`,
      nat: sum(lv),
      ap: `Each ${m}-to-1 multiplexer replaces ${m} signals by 1. Build a tree from the ${n} inputs down to one output.`,
      con: ['Multiplexer tree'],
      st: [['Count level by level', lv.map((v, i) => `- Level ${i + 1}: $${v * m} / ${m} = ${v}$`).join('\n')], ['Add up', `$${lv.join(' + ')} = ${sum(lv)}$.`]],
      sc: `Each multiplexer removes ${m - 1} signals and ${n - 1} must go: $${n - 1} / ${m - 1} = ${(n - 1) / (m - 1)}$.`,
      chk: () => (n - 1) / (m - 1),
    }
  },
})
F({
  id: 'dl-universal', tpl: 'dl.gatecirc', s, tp: 'gates', m: 2, tags: ['functional-completeness', 'universal-gates'], basis: ['cse-2015-1-cs-45', 'cse-2014-2-cs-6', 'cse-2025-2-cs-21'],
  gen(r) {
    // A gate f(X,Y,Z)-style 2-input function: complete with/without constants, by closure.
    const G = [
      ['\\bar{X} + Y', (x, y) => (1 - x) | y], ['X\\bar{Y}', (x, y) => x & (1 - y)], ['\\overline{XY}', (x, y) => 1 - (x & y)], ['\\overline{X + Y}', (x, y) => 1 - (x | y)], ['X \\oplus Y', (x, y) => x ^ y], ['X + Y', (x, y) => x | y], ['XY', (x, y) => x & y], ['\\overline{X \\oplus Y}', (x, y) => 1 - (x ^ y)], ['\\bar{X}Y', (x, y) => (1 - x) & y], ['X + \\bar{Y}', (x, y) => x | (1 - y)],
    ]
    const cons = r.pick([[], [0], [1], [0, 1]])
    const complete = (g) => {
      const S = new Set([0b0011, 0b0101, ...cons.map((c) => (c ? 15 : 0))])
      for (let ch = true; ch; ) { ch = false; for (const a of [...S]) for (const b of [...S]) { let v = 0; for (let i = 0; i < 4; i++) v |= g((a >> i) & 1, (b >> i) & 1) << i; if (!S.has(v)) { S.add(v); ch = true } } }
      return S.size === 16
    }
    const good = G.filter((g) => complete(g[1]))
    const bad = G.filter((g) => !complete(g[1]))
    const nT = r.int(1, Math.min(3, good.length))
    const why = (g) => {
      const f = g[1]
      if (complete(f)) return `It can produce NOT and then AND or OR${cons.length ? ', using the constant' + (cons.length > 1 ? 's' : '') + ' given' : ''}, so every function can be built.`
      if (f(0, 0) === 0 && !cons.includes(1)) return 'It gives 0 when all inputs are 0, and every circuit made from it keeps this property, so NOT and the constant 1 can never be built.'
      if (f(1, 1) === 1 && !cons.includes(0)) return 'It gives 1 when all inputs are 1, and every circuit made from it keeps this property, so NOT and the constant 0 can never be built.'
      if ((f(0, 0) ^ f(0, 1) ^ f(1, 0) ^ f(1, 1)) === 0) return 'It is a linear (XOR-type) function, and XORs of inputs and constants never give AND.'
      return 'It is monotone: raising an input never lowers the output, so NOT can never be built.'
    }
    const opts = [...r.sample(good, nT), ...r.sample(bad, 4 - nT)]
    return {
      t: `An unlimited supply of one type of 2-input gate is available${cons.length ? `, together with the constant input${cons.length > 1 ? 's 0 and 1' : ` ${cons[0]}`}` : '. No constant inputs are available, and only uncomplemented variables may be used'}. Which of the following gates, on its own, is/are functionally complete?`,
      msq: opts.map((g) => [`$f(X, Y) = ${g[0]}$`, complete(g[1]), why(g)]),
      ap: "A set of gates is complete if NOT and one of AND/OR can be built from it. By Post's criterion it fails if it always preserves 0, always preserves 1, is monotone, is linear, or is self-dual.",
      con: ['Functional completeness', "Post's criterion"],
      st: [['Test for a property that survives composition', 'If a gate keeps 0 on all-0 inputs, keeps 1 on all-1 inputs, is linear, or is monotone (and the constants do not break this), every circuit built from it has the same property.'], ['Apply it to each gate', opts.map((g) => `- $${g[0]}$: ${why(g)}`).join('\n')], ['Conclude', `${nT === 1 ? 'One gate qualifies' : `${nT} gates qualify`}: ${opts.slice(0, nT).map((g) => `$${g[0]}$`).join(', ')}.`]],
      ver: 'Each gate was closed under composition on two variables: a complete gate generates all 16 functions of two variables, an incomplete one stops short.',
    }
  },
})
F({
  id: 'dl-circuit-eval', tpl: 'dl.gatecirc', s, tp: 'gates', m: 2, w: 2, tags: ['logic-gates', 'circuit-analysis'], basis: ['cse-2025-2-cs-21', 'cse-2024-2-cs-40', 'cse-2025-1-cs-14'],
  gen(r) {
    const op = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b }
    for (;;) {
      const [g1, g2, g3] = [r.pick(Object.keys(op)), r.pick(Object.keys(op)), r.pick(Object.keys(op))]
      const inp = r.pick([['X', 'Y', 'Y', 'Z'], ['X', 'Y', 'X', 'Z'], ['X', 'Z', 'Y', 'Z']])
      const at = (i, v) => (i >> (2 - V3.indexOf(v))) & 1
      const f = (i) => op[g3](op[g1](at(i, inp[0]), at(i, inp[1])), op[g2](at(i, inp[2]), at(i, inp[3])))
      const ones = range(0, 7).filter(f)
      if (ones.length < 2 || ones.length > 6) continue
      const { covers, cost } = minCovers(ones, [], 3)
      if (covers.length !== 1 || cost[0] < 2) continue
      const right = sop(covers[0], V3)
      const w = []
      for (const alt of r.shuffle(range(1, 254))) {
        const o = range(0, 7).filter((i) => (alt >> i) & 1)
        const diff = range(0, 7).filter((i) => o.includes(i) !== ones.includes(i))
        if (diff.length !== 1 && diff.length !== 2) continue
        const c = minCovers(o, [], 3)
        if (c.covers.length !== 1 || c.cost[0] < 2) continue
        w.push([`$${sop(c.covers[0], V3)}$`, `For $XYZ = ${bin(diff[0], 3)}$ it gives ${o.includes(diff[0]) ? 1 : 0}, but the circuit gives ${ones.includes(diff[0]) ? 1 : 0}.`])
        if (w.length === 3) break
      }
      if (w.length < 3) continue
      return {
        t: `In a combinational circuit, a 2-input ${g1} gate has inputs $${inp[0]}$ and $${inp[1]}$, and a 2-input ${g2} gate has inputs $${inp[2]}$ and $${inp[3]}$. Their outputs feed a 2-input ${g3} gate that produces $F(X, Y, Z)$. Which one of the following is the minimal sum-of-products form of $F$?`,
        mcq: { c: [`$${right}$`, `It is 1 exactly on minterms ${ones.join(', ')}, as the circuit is.`], w },
        ap: 'Compute the two first-level outputs for all eight inputs, combine them, and minimise the resulting list of minterms.',
        con: ['Gate-level analysis', 'Truth table', 'K-map'],
        an: { kind: 'circuit', inputs: V3.map((v) => ({ id: v })), gates: [{ id: 'g1', type: g1, in: [inp[0], inp[1]] }, { id: 'g2', type: g2, in: [inp[2], inp[3]] }, { id: 'g3', type: g3, in: ['g1', 'g2'] }], outputs: [{ id: 'F', from: 'g3', label: 'F' }], showValues: false },
        st: [
          ['Tabulate the circuit', tbl(['$XYZ$', `${g1}(${inp[0]}, ${inp[1]})`, `${g2}(${inp[2]}, ${inp[3]})`, '$F$'], range(0, 7).map((i) => [bin(i, 3), op[g1](at(i, inp[0]), at(i, inp[1])), op[g2](at(i, inp[2]), at(i, inp[3])), f(i)]))],
          ['List the minterms', `$$F = \\sum m(${ones.join(', ')})$$`],
          ['Minimise', `Grouping the 1s gives ${covers[0].map((p) => `$${lit(p, V3)}$ (minterms ${p.cells.join(', ')})`).join(', ')}, so $F = ${right}$.`, { kind: 'kmap', variables: V3, ones, groups: covers[0].map((p, i) => ({ cells: p.cells, tone: ['cat1', 'cat2', 'cat3'][i % 3] })) }],
        ],
      }
    }
  },
})

pool({
  id: 'dl-pool-basic', tpl: 'dl.identity', s, tp: 'combinational', m: 1, tags: ['combinational-circuits', 'boolean-algebra'], basis: ['cse-2024-2-cs-20', 'cse-2026-2-cs-6'],
  idea: 'Digital-logic facts that GATE asks as short statements: what each building block can do, and which Boolean laws hold.',
  items: [
    ['A static hazard can appear in a two-level AND-OR circuit even though its Boolean function is correct.', true, 'When two adjacent 1-cells are covered by different groups, unequal gate delays can produce a short glitch.'],
    ['A decoder with $n$ inputs and enough OR gates can realise any Boolean function of $n$ variables.', true, 'The decoder outputs are all the minterms, and an OR gate adds the needed ones.'],
    ['A $2^{n-1}$-to-1 multiplexer with one inverter can realise any Boolean function of $n$ variables.', true, 'Use $n - 1$ variables as select lines; each data input is then 0, 1, the last variable or its complement.'],
    ['In Boolean algebra, $x + yz = (x + y)(x + z)$.', true, 'OR distributes over AND, unlike in ordinary algebra.'],
    ['If $x + y = x + z$, then $y = z$ in Boolean algebra.', false, 'Take $x = 1$: both sides are 1 whatever $y$ and $z$ are. There is no cancellation law for OR.'],
    ['If $x \\oplus y = x \\oplus z$, then $y = z$.', true, 'XOR both sides with $x$: XOR does have cancellation.'],
    ['The XOR of an even number of 1s is 1.', false, 'XOR is 1 for an odd number of 1s.'],
    ['Every essential prime implicant appears in every minimal sum-of-products expression.', true, 'It covers some minterm that no other prime implicant covers.'],
    ['Every prime implicant appears in some minimal sum-of-products expression.', false, 'A prime implicant whose cells are all covered by cheaper choices never appears.'],
    ['NAND is associative.', false, '$\\overline{\\overline{xy}\\,z}$ and $\\overline{x\\,\\overline{yz}}$ differ, for example at $x = 0, y = 0, z = 1$.'],
    ['The dual of a true Boolean identity is also a true identity.', true, 'Exchanging AND with OR and 0 with 1 keeps every law of Boolean algebra.'],
    ['A carry-lookahead adder removes the dependence of sum delay on the ripple of carries by computing carries from the generate and propagate signals.', true, 'Each carry is written directly in terms of $G_i$, $P_i$ and the input carry.'],
    ['A priority encoder needs exactly one of its inputs to be 1 at any time.', false, 'It accepts several active inputs and reports the one with the highest priority.'],
    ['Two-level NAND-NAND logic can realise any function given in sum-of-products form.', true, 'By De Morgan, NAND-NAND is equivalent to AND-OR.'],
  ],
})
pool({
  id: 'dl-pool-seq', tpl: 'dl.ffcount', s, tp: 'sequential', m: 1, tags: ['flip-flops', 'latches', 'counters'], basis: ['cse-2023-cs-11', 'cse-2025-2-cs-24'],
  idea: 'Separate what a latch, a flip-flop and a counter do, and remember which quantity limits the clock.',
  items: [
    ['A D latch is level-sensitive, while a D flip-flop is edge-triggered.', true, 'The latch follows D while its enable is active; the flip-flop samples D only at the clock edge.'],
    ['A JK flip-flop with $J = K = 1$ toggles at every active clock edge.', true, '$Q^+ = J\\bar{Q} + \\bar{K}Q = \\bar{Q}$.'],
    ['An SR latch made of NOR gates may be driven with $S = R = 1$ in normal use.', false, 'Both outputs become 0, and the state after releasing both inputs together is unpredictable.'],
    ['A T flip-flop can be made from a D flip-flop and one XOR gate.', true, 'Connect $D = T \\oplus Q$.'],
    ['A mod-10 synchronous counter needs at least 4 flip-flops.', true, '$2^3 = 8 < 10 \\le 16 = 2^4$.'],
    ['In a ripple counter all flip-flops receive the same clock signal.', false, 'Each flip-flop is clocked by the output of the one before it; that describes a synchronous counter.'],
    ['The maximum clock frequency of a synchronous circuit depends on its hold time.', false, 'It depends on the clock-to-output delay, the longest logic path and the setup time. Hold time constrains the shortest path.'],
    ['In a Mealy machine the output can change without a clock edge.', true, 'The output depends on the present input as well as the state.'],
    ['For every Mealy machine there is an equivalent Moore machine, which may need more states.', true, 'States are split according to the output of the transitions that enter them.'],
    ['A 4-bit Johnson counter has 16 states in its counting sequence.', false, 'It has $2 \\times 4 = 8$ states.'],
    ['Setup time is the time for which the input must stay stable after the clock edge.', false, 'That is hold time. Setup time is before the edge.'],
    ['An $n$-bit ring counter needs no decoding logic, because exactly one flip-flop is 1 in each state.', true, 'Each state is already one-hot.'],
  ],
})
