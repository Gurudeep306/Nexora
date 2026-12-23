/* Digital Logic, part 3: harder minimisation, state machines, timing, floating point. */
import { F, pool, R, k, tbl, bin, range, sum, fx, lg, rawFig, T } from '../lib.mjs'
const s = 'dl'
const V4 = ['P', 'Q', 'R', 'S']
const TONE = ['cat1', 'cat2', 'cat3', 'info', 'warning', 'success']
const pop = (x) => { let c = 0; for (; x; x &= x - 1) c++; return c }
const list = (xs) => xs.join(', ')

/* ── Two-level minimisation. A cube { m, d } fixes the bits outside d to m. ── */
const cellsOf = (c, n) => range(0, 2 ** n - 1).filter((x) => (x & ~c.d) === c.m)
/** Every cube that contains no 0 of the function. */
function implicants(ones, dcs, n) {
  const ok = new Set([...ones, ...dcs])
  const out = []
  for (let d = 0; d < 2 ** n; d++) for (let m = 0; m < 2 ** n; m++) if (!(m & d)) { const cells = cellsOf({ m, d }, n); if (cells.every((x) => ok.has(x))) out.push({ m, d, cells }) }
  return out
}
const inside = (a, b) => (a.d & ~b.d) === 0 && (a.m & ~b.d) === b.m
/** Prime implicants that cover at least one 1. */
const primesOf = (ones, dcs, n) => { const I = implicants(ones, dcs, n); return I.filter((a) => a.cells.some((c) => ones.includes(c)) && !I.some((b) => b !== a && inside(a, b))) }
/** All covers with the fewest terms and then the fewest literals. */
function covers(ones, cand, n) {
  const by = new Map(ones.map((o) => [o, cand.filter((p) => p.cells.includes(o))]))
  for (let t = 1; t <= 9; t++) {
    const found = new Map()
    const go = (left, sel) => {
      if (!left.length) return void found.set(sel.map((p) => cand.indexOf(p)).sort((a, b) => a - b).join(), sel)
      if (sel.length === t) return
      const o = left.reduce((a, b) => (by.get(b).length < by.get(a).length ? b : a))
      for (const p of by.get(o)) go(left.filter((x) => !p.cells.includes(x)), [...sel, p])
    }
    go(ones, [])
    if (!found.size) continue
    const L = (sel) => sum(sel.map((p) => n - pop(p.d)))
    const best = Math.min(...[...found.values()].map(L))
    return { terms: t, lits: best, all: [...found.values()].filter((x) => L(x) === best) }
  }
}
const lit = (p, v) => v.map((x, i) => { const b = 1 << (v.length - 1 - i); return p.d & b ? '' : p.m & b ? x : R`\bar{${x}}` }).join('') || '1'
const sop = (cov, v) => cov.map((p) => lit(p, v)).sort().join(' + ')
const lits = (p, v) => v.length - pop(p.d)
/** The sum term that is 0 exactly on the cube. */
const sumTerm = (p, v) => { const t = v.map((x, i) => { const b = 1 << (v.length - 1 - i); return p.d & b ? null : p.m & b ? R`\bar{${x}}` : x }).filter(Boolean); return t.length > 1 ? `(${t.join(' + ')})` : t[0] }
const pos = (cov, v) => cov.map((p) => sumTerm(p, v)).sort().join('')
const essential = (ps, ones) => ps.filter((p) => ones.some((o) => p.cells.includes(o) && ps.filter((x) => x.cells.includes(o)).length === 1))
const groups = (ps) => ps.slice(0, 6).map((p, i) => ({ cells: p.cells, tone: TONE[i] }))
/** Wrong expressions, each a small slip in the right cover, with the first cell where it fails. */
function slips(r, cov, ones, dcs, n, show, why) {
  const out = []
  const zeros = range(0, 2 ** n - 1).filter((x) => !ones.includes(x) && !dcs.includes(x))
  const add = (alt) => {
    const on = (x) => alt.some((p) => p.cells.includes(x))
    const extra = zeros.find(on)
    const miss = ones.find((o) => !on(o))
    if ((extra ?? miss) !== undefined) out.push([show(alt), why(extra, miss)])
  }
  cov.forEach((p, i) => {
    for (let b = 1; b < 2 ** n; b <<= 1) {
      if (p.d & b) continue
      for (const q of [{ m: p.m ^ b, d: p.d }, { m: p.m & ~b, d: p.d | b }]) if (q.d !== 2 ** n - 1) add(cov.map((x, j) => (j === i ? { ...q, cells: cellsOf(q, n) } : x)))
    }
  })
  return r.shuffle(out)
}
const cubeUnion = (r, n, k0, sizes) => { const c = new Set(); for (let i = 0; i < k0; i++) { let d = 0; const z = r.pick(sizes); while (pop(d) < z) d |= 1 << r.int(0, n - 1); const m = r.int(0, 2 ** n - 1) & ~d; cellsOf({ m, d }, n).forEach((x) => c.add(x)) } return [...c].sort((a, b) => a - b) }

/* ── Drawing: gates, multiplexers, state diagrams ── */
const ln = (...p) => `<path d="M${p[0]},${p[1]} ${p.slice(2).reduce((a, x, i, q) => (i % 2 ? a : [...a, `L${x},${q[i + 1]}`]), []).join(' ')}"/>`
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`
/** A gate with its left edge at x and its middle at y; [svg, x of the output]. */
function gate(type, x, y) {
  const inv = /^N/.test(type) || type === 'XNOR'
  const sh = { AND: `<path d="M${x},${y - 18} h16 a18,18 0 0 1 0,36 h-16 z"/>`, OR: `<path d="M${x - 4},${y - 18} q10,18 0,36 q28,0 38,-18 q-10,-18 -38,-18 z"/>`, NOT: `<path d="M${x},${y - 12} L${x + 22},${y} L${x},${y + 12} z"/>` }
  const base = type === 'NOT' ? 'NOT' : /AND/.test(type) ? 'AND' : 'OR'
  const end = x + (type === 'NOT' ? 22 : 34)
  return [sh[base] + (/XN?OR/.test(type) ? `<path d="M${x - 10},${y - 18} q10,18 0,36"/>` : '') + (inv ? `<circle cx="${end + 4}" cy="${y}" r="4"/>` : ''), end + (inv ? 8 : 0)]
}
/** A state diagram: nodes with x, y; self-loops point away from the centre. */
function stateFig(nodes, edges, title, w, h) {
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const cx = sum(nodes.map((n) => n.x)) / nodes.length
  const cy = sum(nodes.map((n) => n.y)) / nodes.length
  const q = (v) => Number(v.toFixed(1))
  const rd = 22
  const out = []
  for (const [a, b, lab] of edges) {
    const A = at[a]
    const B = at[b]
    if (a === b) {
      const l = Math.hypot(A.x - cx, A.y - cy)
      const [u, v] = [(A.x - cx) / l, (A.y - cy) / l]
      const P = (f, g) => `${q(A.x + u * f - v * g)},${q(A.y + v * f + u * g)}`
      out.push(`<path d="M${P(rd - 3, -10)} C${P(rd + 36, -30)} ${P(rd + 36, 30)} ${P(rd - 2, 10)}" marker-end="url(#ah)"/>`, T(q(A.x + u * 66), q(A.y + v * 62 + 5), lab, 'font-size="15"'))
      continue
    }
    const d = Math.hypot(B.x - A.x, B.y - A.y)
    const [ux, uy] = [(B.x - A.x) / d, (B.y - A.y) / d]
    const two = edges.some((e) => e[0] === b && e[1] === a)
    const bend = two ? 26 : 0
    const [mx, my] = [(A.x + B.x) / 2 - uy * bend * 1.6, (A.y + B.y) / 2 + ux * bend * 1.6]
    const to = (p) => { const l = Math.hypot(mx - p.x, my - p.y); return `${q(p.x + ((mx - p.x) / l) * rd)},${q(p.y + ((my - p.y) / l) * rd)}` }
    out.push(`<path d="M${to(A)} Q${q(mx)},${q(my)} ${to(B)}" marker-end="url(#ah)"/>`)
    const off = two ? 36 : 14
    const sh = d * 0.16
    out.push(T(q((A.x + B.x) / 2 - uy * off - ux * sh), q((A.y + B.y) / 2 + ux * off - uy * sh + 5), lab, 'font-size="15"'))
  }
  for (const n of nodes) out.push(`<circle cx="${n.x}" cy="${n.y}" r="${rd}"/>`, T(n.x, n.y + 5, n.id))
  return rawFig(w, h, title, out.join('\n'))
}

/* ── Minimisation ── */
F({
  id: 'dl-kmap5', tpl: 'dl.kmap', s, tp: 'minimization', m: 2, w: 1.5, lv: 3, tags: ['k-map', 'sop', 'dont-care'], basis: ['cse-2025-1-cs-32', 'cse-2026-1-cs-38', 'cse-2021-2-cs-52'],
  gen(r) {
    const V = ['A', 'B', 'C', 'D', 'E']
    for (;;) {
      const u = cubeUnion(r, 5, r.int(3, 4), [2, 2, 3])
      const dcs = r.bool(0.6) ? r.sample(u, r.int(2, 3)).sort((a, b) => a - b) : []
      const ones = u.filter((x) => !dcs.includes(x))
      if (ones.length < 9 || ones.length > 18) continue
      const ps = primesOf(ones, dcs, 5)
      const c = covers(ones, ps, 5)
      if (c.terms < 3 || c.terms > 5 || ps.length > 11) continue
      const best = c.all[0]
      const ess = essential(ps, ones)
      const ask = r.pick(['lit', 'lit', 'term'])
      const map = (g) => ({ kind: 'panels', panels: [0, 1].map((a) => ({ kind: 'kmap', variables: V.slice(1), title: `A = ${a}`, ones: ones.filter((x) => x >> 4 === a).map((x) => x & 15), ...(dcs.length ? { dcs: dcs.filter((x) => x >> 4 === a).map((x) => x & 15) } : {}), ...(g ? { groups: g.map((p, i) => ({ cells: p.cells.filter((x) => x >> 4 === a).map((x) => x & 15), tone: TONE[i] })).filter((z) => z.cells.length) } : {}) })) })
      return {
        t: R`Consider the five-variable Boolean function

$$F(A, B, C, D, E) = \sum m(${list(ones)})${dcs.length ? R` + \sum d(${list(dcs)})` : ''}$$

where $A$ is the most significant variable${dcs.length ? ' and $d$ lists the don\'t-care conditions' : ''}. A minimal sum-of-products (SOP) expression has the fewest product terms and, among those, the fewest literals. ${ask === 'lit' ? 'If every appearance of a variable or its complement is counted as one literal, the number of literals in a minimal SOP expression of $F$ is' : 'The number of product terms in a minimal SOP expression of $F$ is'} ______.`,
        nat: ask === 'lit' ? c.lits : c.terms,
        ap: 'Use two four-variable maps, one for $A = 0$ and one for $A = 1$. Cells in the same position on the two maps are adjacent, so a group may stretch over both.',
        con: ['Five-variable K-map', 'Essential prime implicants'],
        an: map(),
        st: [
          ['Split into two maps', `For $A = 0$ the cells $BCDE$ are ${list(ones.filter((x) => x < 16)) || 'none'}. For $A = 1$ subtract 16: ${list(ones.filter((x) => x > 15).map((x) => x - 16)) || 'none'}.${dcs.length ? ` The don't-cares are ${list(dcs)}.` : ''}`],
          ['List the prime implicants', tbl(['Prime implicant', 'Cells', 'On both maps?'], ps.map((p) => [`$${lit(p, V)}$`, list(p.cells), p.d & 16 ? 'yes' : 'no']))],
          ['Take the essential ones', ess.length ? ess.map((p) => `- $${lit(p, V)}$: only it covers minterm ${ones.find((o) => p.cells.includes(o) && ps.filter((x) => x.cells.includes(o)).length === 1)}.`).join('\n') : 'Every 1 lies in at least two prime implicants, so none is essential.'],
          ['Complete the cover', `$$F = ${sop(best, V)}$$${c.all.length > 1 ? ' Other covers with the same cost exist, so the count is the same.' : ''}`, map(best)],
          ['Count', `${c.terms} terms with ${best.map((p) => lits(p, V)).join(' + ')} = ${c.lits} literals.`],
        ],
        pit: ['A group that exists in the same place on both maps drops the variable $A$. Missing this makes the terms one literal too long.'],
        ver: 'A search over all covers by implicants gives the same least cost.',
        chk: () => { const x = covers(ones, implicants(ones, dcs, 5), 5); return ask === 'lit' ? x.lits : x.terms },
      }
    }
  },
})
F({
  id: 'dl-pos-min', tpl: 'dl.kmap', s, tp: 'minimization', m: 2, w: 1.5, lv: 3, tags: ['k-map', 'pos', 'dont-care'], basis: ['cse-2025-1-cs-32', 'cse-2017-2-cs-28'],
  gen(r) {
    for (;;) {
      const xs = r.shuffle(range(0, 15))
      const dcs = xs.slice(0, r.pick([0, 2, 3])).sort((a, b) => a - b)
      const zeros = xs.slice(3, 3 + r.int(5, 8)).sort((a, b) => a - b)
      const ones = range(0, 15).filter((x) => !zeros.includes(x) && !dcs.includes(x))
      const ps = primesOf(zeros, dcs, 4)
      const c = covers(zeros, ps, 4)
      if (c.all.length !== 1 || c.terms < 3 || c.terms > 4) continue
      const best = c.all[0]
      if (best.some((p) => lits(p, V4) < 2)) continue
      const give0 = r.bool()
      const w = slips(r, best, zeros, dcs, 4, (x) => `$${pos(x, V4)}$`, (e, m) => (e !== undefined ? `For $PQRS = ${bin(e, 4)}$ it gives 0, but $F$ is 1 there.` : `For $PQRS = ${bin(m, 4)}$ it gives 1, but $F$ is 0 there.`))
      if (new Set(w.map((x) => x[0])).size < 3) continue
      return {
        t: R`Consider the Boolean function

$$F(P, Q, R, S) = ${give0 ? R`\prod M(${list(zeros)})` : R`\sum m(${list(ones)})`}${dcs.length ? R`${give0 ? R`\cdot \prod d` : R` + \sum d`}(${list(dcs)})` : ''}$$

with $P$ as the most significant variable${dcs.length ? ' and $d$ listing the don\'t-care conditions' : ''}. Which one of the following is the minimal product-of-sums (POS) expression of $F$?`,
        mcq: { c: [`$${pos(best, V4)}$`, `It is 0 on every 0 of $F$ and 1 on every 1, with ${c.terms} sum terms and ${c.lits} literals.`], w },
        ap: 'Group the 0s instead of the 1s. Each group of 0s gives one sum term: a variable that is 0 in the group appears plain, one that is 1 appears complemented.',
        con: ['Product of sums', 'Grouping 0s', "Don't-cares"],
        an: { kind: 'kmap', variables: V4, ones: zeros, ...(dcs.length ? { dcs } : {}), title: 'The 0s of F (marked cells)' },
        st: [
          ['Find the 0s', `$F = 0$ on cells ${list(zeros)}.${dcs.length ? ` Cells ${list(dcs)} may be used to enlarge a group.` : ''}`],
          ['Group the 0s', ps.map((p) => `- $${lit(p, V4)}$ covers $\\{${list(p.cells)}\\}$`).join('\n') + '\n\nThese are the prime implicants of $\\bar{F}$.'],
          ['Choose the cheapest cover', `$$\\bar{F} = ${sop(best, V4)}$$`, { groups: groups(best) }],
          ["Complement with De Morgan's laws", best.map((p) => `- $\\overline{${lit(p, V4)}} = ${sumTerm(p, V4)}$`).join('\n') + `\n\n$$F = ${pos(best, V4)}$$`],
        ],
        pit: ['A group of 0s where $P = 1$ gives the literal $\\bar{P}$ in the sum term, the opposite of the rule for minterms.', 'Complementing a minimal SOP of $F$ does not give the minimal POS of $F$; the 0s must be grouped.'],
        chk: () => range(0, 15).every((x) => dcs.includes(x) || best.every((p) => !p.cells.includes(x)) === ones.includes(x)),
      }
    }
  },
})
F({
  id: 'dl-epi-dc', tpl: 'dl.kmap', s, tp: 'minimization', m: 2, w: 1.5, lv: 3, tags: ['prime-implicants', 'dont-care', 'k-map'], basis: ['cse-2015-3-cs-44', 'cse-2025-2-cs-33'],
  gen(r) {
    for (;;) {
      const xs = r.shuffle(range(0, 15))
      const ones = xs.slice(0, r.int(6, 8)).sort((a, b) => a - b)
      const dcs = xs.slice(8, 8 + r.int(2, 3)).sort((a, b) => a - b)
      const ps = primesOf(ones, dcs, 4)
      const ess = essential(ps, ones)
      const non = ps.filter((p) => !ess.includes(p))
      const small = implicants(ones, dcs, 4).filter((a) => pop(a.d) >= 1 && a.cells.some((c) => ones.includes(c)) && !ps.some((p) => p.m === a.m && p.d === a.d))
      const I = new Set([...ones, ...dcs])
      const bad = range(0, 15).flatMap((d) => (pop(d) === 1 || pop(d) === 2 ? range(0, 15).filter((m) => !(m & d)).map((m) => ({ m, d, cells: cellsOf({ m, d }, 4) })) : [])).filter((c) => c.cells.filter((x) => !I.has(x)).length === 1)
      if (ess.length < 1 || non.length < 1 || !small.length || !bad.length) continue
      const askE = r.bool(0.65)
      const good = askE ? ess : ps
      const nT = r.int(1, Math.min(3, good.length))
      const rest = r.shuffle([...(askE ? r.sample(non, 2) : []), ...r.sample(small, 2), r.pick(bad)])
      if (rest.length < 4 - nT) continue
      const pick = [...r.sample(good, nT), ...(askE ? [rest.find((x) => non.includes(x)), ...rest.filter((x) => !non.includes(x)), ...rest.filter((x) => non.includes(x)).slice(1)] : rest).slice(0, 4 - nT)]
      const own = (p) => ones.find((o) => p.cells.includes(o) && ps.filter((x) => x.cells.includes(o)).length === 1)
      const why = (p) => {
        if (ess.includes(p)) return `Prime, and minterm ${own(p)} is covered by no other prime implicant, so it is essential.`
        if (non.includes(p)) return `Prime, but every minterm in it (${list(p.cells.filter((x) => ones.includes(x)))}) is covered by another prime implicant too, so it is not essential.`
        if (small.includes(p)) return `It is an implicant, but it lies inside the larger group $${lit(ps.find((q) => inside(p, q)) ?? primesOf([...I], [], 4).find((q) => inside(p, q)), V4)}$, so it is not prime.`
        return `It covers cell ${p.cells.find((x) => !I.has(x))}, where $F = 0$, so it is not even an implicant.`
      }
      return {
        t: R`Consider the Boolean function $F(P, Q, R, S) = \sum m(${list(ones)}) + \sum d(${list(dcs)})$, where $d$ lists the don't-care conditions and $P$ is the most significant variable. Which of the following product terms is/are ${askE ? '**essential** prime implicants' : 'prime implicants'} of $F$?`,
        msq: pick.map((p) => [`$${lit(p, V4)}$`, good.includes(p), why(p)]),
        ap: "Form the largest groups using 1s and don't-cares. A prime implicant is essential when some 1 (not a don't-care) lies in no other prime implicant.",
        con: ['Prime implicants', 'Essential prime implicants', "Don't-cares"],
        an: { kind: 'kmap', variables: V4, ones, dcs, title: 'K-map of F' },
        st: [
          ['Find all prime implicants', tbl(['Prime implicant', 'Cells', '1s covered'], ps.map((p) => [`$${lit(p, V4)}$`, list(p.cells), list(p.cells.filter((x) => ones.includes(x)))])), { groups: groups(ps) }],
          ['Look for 1s covered only once', ess.map((p) => `- Minterm ${own(p)} is only in $${lit(p, V4)}$.`).join('\n') + `\n\nEssential: ${ess.map((p) => `$${lit(p, V4)}$`).join(', ')}.`, { groups: groups(ess) }],
          ['Test each option', pick.map((p) => `- $${lit(p, V4)}$: ${why(p)}`).join('\n')],
        ],
        pit: ["A don't-care cell that only one prime implicant covers does not make that prime implicant essential.", 'A smaller group inside a larger valid group is an implicant but not a prime implicant.'],
      }
    }
  },
})
F({
  id: 'dl-min-count', tpl: 'dl.kmap', s, tp: 'minimization', m: 2, w: 1.5, lv: 3, tags: ['prime-implicants', 'k-map', 'minimization'], basis: ['cse-2026-1-cs-38', 'cse-2026-2-cs-30', 'cse-2025-2-cs-33'],
  gen(r) {
    for (;;) {
      const xs = r.shuffle(range(0, 15))
      const ones = xs.slice(0, r.int(6, 10)).sort((a, b) => a - b)
      const dcs = xs.slice(10, 10 + r.pick([0, 0, 1, 2])).sort((a, b) => a - b)
      const ps = primesOf(ones, dcs, 4)
      if (ps.length > 9) continue
      const c = covers(ones, ps, 4)
      if (c.all.length < 2 || c.all.length > 6 || c.terms < 3) continue
      const ess = essential(ps, ones)
      const left = ones.filter((o) => !ess.some((p) => p.cells.includes(o)))
      return {
        t: R`A minimal sum-of-products (SOP) expression has the fewest product terms and, among those, the fewest literals. The number of different minimal SOP expressions of the function

$$F(P, Q, R, S) = \sum m(${list(ones)})${dcs.length ? R` + \sum d(${list(dcs)})` : ''}$$

is ______. ${dcs.length ? "Here $d$ lists the don't-care conditions. Expressions that use different sets of product terms are different. " : 'Changing only the order of the terms does not give a different expression.'}`.trim().replace(/(.*)is ______\. ([\s\S]*)$/, (_, a, b) => `${a}is to be counted. ${b.trim()} The number of different minimal SOP expressions is ______.`).replace('The number of different minimal SOP expressions of the function', 'Consider the function').replace(/\n\nis to be counted\. /, '\n\n'),
        nat: c.all.length,
        ap: 'Fix the essential prime implicants first. Then count the cheapest ways to cover the 1s that remain, using a prime implicant table.',
        con: ['Prime implicant chart', 'Cyclic core', 'Minimal cover'],
        an: { kind: 'kmap', variables: V4, ones, ...(dcs.length ? { dcs } : {}), title: 'K-map of F' },
        st: [
          ['List the prime implicants', ps.map((p) => `- $${lit(p, V4)}$ covers $\\{${list(p.cells)}\\}$`).join('\n')],
          ['Essential prime implicants', ess.length ? `Essential: ${ess.map((p) => `$${lit(p, V4)}$`).join(', ')}. They must be in every minimal expression.` : 'Every 1 is covered at least twice, so there is no essential prime implicant: the table is a cyclic core.', ...(ess.length ? [{ groups: groups(ess) }] : [])],
          ['What is still uncovered', tbl(['Minterm', 'Prime implicants that cover it'], left.map((o) => [o, ps.filter((p) => p.cells.includes(o)).map((p) => `$${lit(p, V4)}$`).join(', ')]))],
          ['Count the cheapest completions', `The least cost is ${c.terms} terms and ${c.lits} literals. It is reached by:\n\n${c.all.map((x) => `- $${sop(x, V4)}$`).join('\n')}\n\nThat makes **${c.all.length}** expressions.`],
        ],
        pit: ['Covers with the same number of terms but more literals are not minimal and must not be counted.'],
        chk: () => {
          let best = [99, 99]
          let cnt = 0
          for (let m = 1; m < 1 << ps.length; m++) {
            const sel = ps.filter((_, i) => (m >> i) & 1)
            if (!ones.every((o) => sel.some((p) => p.cells.includes(o)))) continue
            const z = [sel.length, sum(sel.map((p) => lits(p, V4)))]
            const d = z[0] - best[0] || z[1] - best[1]
            if (d < 0) { best = z; cnt = 1 } else if (!d) cnt++
          }
          return cnt
        },
      }
    }
  },
})
F({
  id: 'dl-tabular', tpl: 'dl.kmap', s, tp: 'minimization', m: 1, w: 1.2, tags: ['tabular-method', 'prime-implicants', 'minimization'], basis: ['cse-2025-2-cs-33', 'cse-2015-3-cs-44'],
  gen(r) {
    const dash = (c) => [3, 2, 1, 0].map((b) => ((c.d >> b) & 1 ? '-' : (c.m >> b) & 1)).join('')
    for (;;) {
      const ones = r.sample(range(0, 15), r.int(7, 10)).sort((a, b) => a - b)
      const I = implicants(ones, [], 4)
      const pairs = I.filter((x) => pop(x.d) === 1)
      const quads = I.filter((x) => pop(x.d) === 2)
      const byOnes = [0, 1, 2, 3, 4].map((c) => ones.filter((o) => pop(o) === c))
      const intro = R`The function $F(P, Q, R, S) = \sum m(${list(ones)})$ is minimised by the tabular (Quine–McCluskey) method. In the first round, every two minterms that differ in exactly one bit are combined into an entry in which that bit is replaced by a dash.`
      const pairRow = [0, 1, 2, 3].map((g) => pairs.filter((p) => pop(p.m) === g)).map((x, g) => [`${g} and ${g + 1}`, x.map((p) => `(${list(p.cells)}) ${dash(p)}`).join('; ') || '–'])
      const common = {
        ap: 'Sort the minterms by the number of 1s. Only minterms from neighbouring groups can differ in exactly one bit.',
        con: ['Quine–McCluskey', 'Combining terms'],
        an: { kind: 'kmap', variables: V4, ones, title: 'Minterms of F' },
      }
      const st = [['Group by the number of 1s', tbl(['Number of 1s', 'Minterms'], byOnes.map((x, i) => [i, x.map((o) => `${o} (${bin(o, 4)})`).join(', ') || '–']))], ['Combine neighbouring groups', tbl(['Groups', 'Entries'], pairRow)]]
      if (r.bool()) {
        if (pairs.length < 6) continue
        return { ...common, t: `${intro} The number of entries formed in the first round is ______.`, nat: pairs.length, st: [...st, ['Count', `There are **${pairs.length}** entries with one dash.`]], pit: ['Decimal difference 1, 2, 4 or 8 is not enough: 7 and 8 differ by 1 but in all four bits.'], chk: () => { let c = 0; for (const a of ones) for (const b of ones) if (a < b && pop(a ^ b) === 1) c++; return c } }
      }
      const prime2 = pairs.filter((p) => !quads.some((q) => inside(p, q)))
      const used = pairs.filter((p) => !prime2.includes(p))
      const notP = range(0, 15).flatMap((m) => [1, 2, 4, 8].filter((d) => !(m & d)).map((d) => ({ m, d, cells: cellsOf({ m, d }, 4) }))).filter((c) => c.cells.filter((x) => ones.includes(x)).length === 1)
      if (prime2.length < 1 || used.length < 1 || notP.length < 1) continue
      const nT = r.int(1, Math.min(2, prime2.length))
      const w = r.shuffle([...r.sample(used, 2), ...r.sample(notP, 2)]).slice(0, 4 - nT)
      if (w.length < 4 - nT) continue
      return {
        ...common,
        t: `${intro} The rounds continue on the new entries in the same way. Which of the following one-dash entries (bits in the order $PQRS$) is/are formed in the first round and never combined further, so that they are prime implicants?`,
        msq: [...r.sample(prime2, nT).map((p) => [k(dash(p)), true, `It combines ${p.cells.join(' and ')}, and no other one-dash entry with the dash in the same place differs from it in one bit.`]), ...w.map((p) => [k(dash(p)), false, used.includes(p) ? `It is formed from ${p.cells.join(' and ')}, but it combines again to give ${dash(quads.find((q) => inside(p, q)))}.` : `It would need minterms ${p.cells.join(' and ')}, but ${p.cells.find((x) => !ones.includes(x))} is not a minterm of $F$.`])],
        st: [...st, ['Combine again', quads.length ? `Entries with the dash in the same place that differ in one bit give:\n\n${quads.map((q) => `- ${dash(q)}: (${list(q.cells)})`).join('\n')}` : 'No two entries can be combined.'], ['Entries that stay', `One-dash entries not used in this round: ${prime2.map((p) => k(dash(p))).join(', ')}.`]],
        pit: ['Two entries combine only when their dashes are in the same position.'],
      }
    }
  },
})
F({
  id: 'dl-word-design', tpl: 'dl.canon', s, tp: 'combinational', m: 2, w: 1.5, lv: 3, tags: ['minterms', 'k-map', 'logic-design'], basis: ['cse-2024-1-cs-37', 'cse-2026-1-cs-38', 'cse-2015-3-cs-43'],
  gen(r) {
    const AB = ['A_1', 'A_0', 'B_1', 'B_0']
    for (;;) {
      const two = r.bool(0.6)
      const j = r.int(2, 5)
      const m3 = r.pick([3, 4, 5])
      const W = two
        ? r.pick([['$A > B$', (a, b) => a > b], ['$A \\ge B$', (a, b) => a >= b], ['$A \\ne B$', (a, b) => a !== b], [`$A + B \\ge ${j}$`, (a, b) => a + b >= j], [`$A + B$ is divisible by ${m3}`, (a, b) => (a + b) % m3 === 0], [`$A \\times B \\ge ${j}$`, (a, b) => a * b >= j], ['$|A - B| \\ge 2$', (a, b) => Math.abs(a - b) >= 2], ['$|A - B| = 1$', (a, b) => Math.abs(a - b) === 1], ['$A + B$ is a prime number', (a, b) => [2, 3, 5].includes(a + b)], ['$A \\times B$ is odd or zero', (a, b) => (a * b) % 2 === 1 || a * b === 0], ['$2A > 3B$', (a, b) => 2 * a > 3 * b], ['$A^2 \\ge 2B$', (a, b) => a * a >= 2 * b]])
        : r.pick([['$N$ is a prime number', (n) => [2, 3, 5, 7, 11, 13].includes(n)], [`$N$ is divisible by ${m3} (0 counts as divisible)`, (n) => n % m3 === 0], ['more than half of the bits of $N$ are 1', (n) => pop(n) > 2], ['exactly two bits of $N$ are 1', (n) => pop(n) === 2], ['$N$ is a Fibonacci number (0, 1, 2, 3, 5, 8, 13)', (n) => [0, 1, 2, 3, 5, 8, 13].includes(n)], [`$N$ leaves remainder 1 when divided by ${m3}`, (n) => n % m3 === 1], ['two neighbouring bits of $N$ are both 1', (n) => (n & (n >> 1)) > 0], ['no two neighbouring bits of $N$ are equal to each other', (n) => ((n ^ (n >> 1)) & 7) === 7 || n === 5]])
      const lim = !two && r.bool() ? r.int(9, 12) : 15
      const V = two ? AB : V4
      const on = range(0, 15).filter((x) => (two ? W[1](x >> 2, x & 3) : W[1](x)))
      const dcs = range(lim + 1, 15)
      const ones = on.filter((x) => x <= lim)
      if (ones.length < 3 || ones.length + dcs.length > 14) continue
      const ps = primesOf(ones, dcs, 4)
      if (ps.length > 12) continue
      const c = covers(ones, ps, 4)
      if (c.terms < 2) continue
      const ask = r.pick(['lit', 'term', 'lit'])
      const ess = essential(ps, ones)
      return {
        t: `A combinational circuit receives ${two ? 'two unsigned 2-bit numbers $A = A_1A_0$ and $B = B_1B_0$' : `an unsigned 4-bit number $N = PQRS$, where $P$ is the most significant bit${lim < 15 ? `, and $N$ is known never to exceed ${lim}` : ''}`}. Its output $F$ is 1 if and only if ${W[0]}. $F$ is written as a minimal sum-of-products expression: the fewest product terms and, among those, the fewest literals${lim < 15 ? '. Input values that never occur are treated as don\'t-cares' : ''}. The number of ${ask === 'lit' ? 'literals (counting every appearance)' : 'product terms'} in this expression is ______.`,
        nat: ask === 'lit' ? c.lits : c.terms,
        ap: 'Turn the words into a list of minterms, then minimise with a K-map.',
        con: ['From specification to truth table', 'K-map'],
        an: { kind: 'kmap', variables: two ? ['A1', 'A0', 'B1', 'B0'] : V4, ones, ...(dcs.length ? { dcs } : {}), title: 'K-map of F' },
        st: [
          ['List the rows where the output is 1', two ? tbl(['$A$', '$B$ with output 1'], range(0, 3).map((a) => [a, list(range(0, 3).filter((b) => ones.includes(a * 4 + b))) || '–'])) + `\n\nWith $A_1A_0B_1B_0$ as the row number, the minterms are ${list(ones)}.` : `The output is 1 for $N$ = ${list(ones)}.${dcs.length ? ` Rows ${list(dcs)} are don't-cares.` : ''}`],
          ['Prime implicants', ps.map((p) => `- $${lit(p, V)}$ covers $\\{${list(p.cells)}\\}$`).join('\n'), { groups: groups(ps) }],
          ['Cover all the 1s', `${ess.length ? `Essential: ${ess.map((p) => `$${lit(p, V)}$`).join(', ')}. ` : ''}A cheapest cover is $$F = ${sop(c.all[0], V)}$$`, { groups: groups(c.all[0]) }],
          ['Count', `${c.terms} product terms; literals: $${c.all[0].map((p) => lits(p, V)).join(' + ')} = ${c.lits}$.`],
        ],
        pit: ['Groups wrap around the edges of the map; missing a wrap-around group costs an extra literal.'],
        chk: () => { const x = covers(ones, implicants(ones, dcs, 4), 4); return ask === 'lit' ? x.lits : x.terms },
      }
    }
  },
})
F({
  id: 'dl-codeconv', tpl: 'dl.decoder', s, tp: 'combinational', m: 2, w: 1.2, tags: ['code-converter', 'dont-care', 'k-map'], basis: ['cse-2012-cs-19', 'cse-2017-2-cs-28', 'cse-2020-cs-20'],
  gen(r) {
    const C = {
      BCD: range(0, 9),
      'excess-3': range(3, 12),
      '2421': [0, 1, 2, 3, 4, 11, 12, 13, 14, 15],
      "9's complement": range(0, 9).map((x) => 9 - x),
      Gray: range(0, 9).map((x) => x ^ (x >> 1)),
      '5421': [0, 1, 2, 3, 4, 8, 9, 10, 11, 12],
    }
    for (;;) {
      const a = r.pick(['BCD', 'BCD', 'excess-3', '2421', '5421'])
      const b = r.pick(Object.keys(C).filter((x) => x !== a))
      const bit = r.int(0, 3)
      const ones = range(0, 9).filter((d) => (C[b][d] >> bit) & 1).map((d) => C[a][d]).sort((x, y) => x - y)
      const dcs = range(0, 15).filter((x) => !C[a].includes(x))
      if (ones.length < 2) continue
      const ps = primesOf(ones, dcs, 4)
      const c = covers(ones, ps, 4)
      if (c.all.length !== 1 || c.terms < 2) continue
      const best = c.all[0]
      const Y = ['W', 'X', 'Y', 'Z'][3 - bit]
      const w = slips(r, best, ones, dcs, 4, (x) => `$${sop(x, V4)}$`, (e, m) => { const d = C[a].indexOf(e ?? m); return `For digit ${d} (input ${bin(e ?? m, 4)}) it gives ${e !== undefined ? 1 : 0}, but the code needs ${e !== undefined ? 0 : 1}.` })
      if (new Set(w.map((x) => x[0])).size < 3) continue
      const nm = (x) => ({ BCD: 'BCD (8421)', Gray: '4-bit Gray', "9's complement": "BCD form of the 9's complement" }[x] ?? `${x} code`)
      return {
        t: `A code converter takes a decimal digit in ${a === 'BCD' ? 'BCD (8421) code' : `${a} code`} on inputs $PQRS$ and produces ${b === "9's complement" ? "the 9's complement of the digit, in BCD," : b === 'Gray' ? 'the 4-bit Gray code of the digit' : `the same digit in ${b === 'BCD' ? 'BCD (8421)' : b} code`} on outputs $WXYZ$, as listed below. $P$ and $W$ are the most significant bits. Input patterns that are not in the table never occur.\n\n${tbl(['Digit', '$PQRS$', '$WXYZ$'], range(0, 9).map((d) => [d, bin(C[a][d], 4), bin(C[b][d], 4)]))}\n\nWhich one of the following is the minimal sum-of-products expression for the output $${Y}$?`,
        mcq: { c: [`$${sop(best, V4)}$`, `It matches column $${Y}$ for all ten digits and is the cheapest such expression.`], w },
        ap: 'Mark the input codes for which the chosen output bit is 1. The six unused input patterns are don\'t-cares and should be used to enlarge the groups.',
        con: ['Code converter', "Don't-cares", 'K-map'],
        an: { kind: 'kmap', variables: V4, ones, dcs, title: `K-map of ${Y}` },
        st: [
          ['Read the output column', `$${Y} = 1$ for digits ${list(range(0, 9).filter((d) => (C[b][d] >> bit) & 1))}, that is, for input cells ${list(ones)}.`],
          ["Mark the don't-cares", `Cells ${list(dcs)} are not used by the ${nm(a)} input.`],
          ['Form the groups', best.map((p) => `- $${lit(p, V4)}$: cells ${list(p.cells)}`).join('\n'), { groups: groups(best) }],
          ['Write the expression', `$$${Y} = ${sop(best, V4)}$$ It has ${c.terms} terms and ${c.lits} literals.`],
        ],
        pit: ["Leaving the don't-cares out gives a correct but longer expression."],
        ver: 'Substituting the ten input codes gives back the output column of the table.',
        chk: () => range(0, 9).every((d) => best.some((p) => (C[a][d] & ~p.d) === p.m) === !!((C[b][d] >> bit) & 1)),
      }
    }
  },
})
F({
  id: 'dl-codes', tpl: 'dl.base', s, tp: 'number', m: 1, w: 1, tags: ['bcd', 'excess-3', 'number-systems'], basis: ['cse-2023-cs-22', 'cse-2021-1-cs-6'],
  gen(r) {
    const v = r.pick(['g2b', 'b2g', 'xs3', 'bcdadd', 'gstep'])
    const n = r.int(5, 8)
    const x = r.int(2 ** (n - 1) + 1, 2 ** n - 2)
    const g = x ^ (x >> 1)
    const con = ['Gray code', 'Binary codes']
    if (v === 'g2b') return { t: `The ${n}-bit pattern ${k(bin(g, n))} is a number in (reflected binary) Gray code. The decimal value of the number is ______.`, nat: x, ap: 'The first binary bit equals the first Gray bit. Every later binary bit is the XOR of the previous binary bit and the present Gray bit.', con, an: { kind: 'bits', rows: [{ label: 'Gray', fields: [{ bits: bin(g, n), tone: 'cat1' }] }, { label: 'binary', fields: [{ bits: bin(x, n), tone: 'accent' }] }] }, st: [['Copy the first bit', `The most significant bit is ${bin(g, n)[0]} in both codes.`], ['Run the XOR along the word', range(1, n - 1).map((i) => `$${bin(x, n)[i - 1]} \\oplus ${bin(g, n)[i]} = ${bin(x, n)[i]}$`).join(', ')], ['Convert to decimal', `$(${bin(x, n)})_2 = ${x}$`]], pit: ['Reading the Gray word directly as binary gives ' + g + ', which is wrong.'], chk: () => { let y = 0; for (let t = g; t; t >>= 1) y ^= t; return y } }
    if (v === 'b2g') return { t: `The decimal number ${x} is written in ${n}-bit (reflected binary) Gray code. If the resulting bit pattern is read as an ordinary unsigned binary number, its decimal value is ______.`, nat: g, ap: 'Each Gray bit is the XOR of two neighbouring binary bits: $G = B \\oplus (B \\gg 1)$.', con, an: { kind: 'bits', rows: [{ label: 'binary', fields: [{ bits: bin(x, n), tone: 'cat1' }] }, { label: 'shifted right', fields: [{ bits: bin(x >> 1, n), tone: 'cat2' }] }, { label: 'Gray', fields: [{ bits: bin(g, n), tone: 'accent' }] }] }, st: [['Binary form', `$${x} = (${bin(x, n)})_2$`], ['XOR with the word shifted by one', `${k(bin(x, n))} $\\oplus$ ${k(bin(x >> 1, n))} = ${k(bin(g, n))}`], ['Read as binary', `$(${bin(g, n)})_2 = ${g}$`]], pit: ['The most significant bit is copied; it is not XORed with the least significant bit.'], chk: () => { const b = bin(x, n); return parseInt([...b].map((c, i) => (i ? Number(c) ^ Number(b[i - 1]) : c)).join(''), 2) } }
    if (v === 'gstep') { const c = r.int(1, 6); const y = (x + c) % 2 ** n; const gy = y ^ (y >> 1); return { t: `A ${n}-bit counter counts up by 1 on every clock pulse in (reflected binary) Gray code. It now shows ${k(bin(g, n))}. After ${c} more clock pulse${c > 1 ? 's' : ''}, the number of bit positions in which the displayed pattern differs from the present one is ______.`, nat: pop(g ^ gy), ap: 'Decode the Gray word to a number, add the pulses, encode again and compare the two patterns.', con, st: [['Decode the present word', `${k(bin(g, n))} is the Gray code of ${x} (binary ${k(bin(x, n))}).`], ['Count', `After ${c} pulse${c > 1 ? 's' : ''} the count is ${x + c}${y !== x + c ? `, which wraps to ${y}` : ''}, binary ${k(bin(y, n))}.`], ['Encode and compare', `Its Gray code is ${k(bin(gy, n))}. It differs from ${k(bin(g, n))} in **${pop(g ^ gy)}** position${pop(g ^ gy) === 1 ? '' : 's'}.`]], pit: ['Only neighbouring Gray words differ in one bit. After several steps the number of differing bits is not the number of steps in general.'] } }
    const d = range(1, 3).map(() => r.int(0, 9))
    if (d[0] === 0) d[0] = r.int(1, 9)
    if (v === 'xs3') { const w = d.map((y) => bin(y + 3, 4)).join(' '); return { t: `The 12-bit pattern ${k(w)} represents a three-digit decimal number in excess-3 code. The number is ______.`, nat: Number(d.join('')), ap: 'Read each group of four bits as a binary number and subtract 3 to get the digit.', con: ['Excess-3 code'], st: [['Read each group', d.map((y) => `${k(bin(y + 3, 4))} = ${y + 3}`).join(', ')], ['Subtract 3 from every group', d.map((y) => `$${y + 3} - 3 = ${y}$`).join(', ')], ['Write the number', `The digits give **${d.join('')}**.`]], pit: ['The 3 is subtracted from every digit, not once from the whole number.'], chk: () => Number(w.split(' ').map((q) => parseInt(q, 2) - 3).join('')) } }
    let a, b
    do { a = r.int(15, 79); b = r.int(15, 99) } while ((a % 10) + (b % 10) < 10 && Math.floor(a / 10) + Math.floor(b / 10) < 9)
    let carry = 0
    let cnt = 0
    const steps = [0, 1].map((i) => { const [p, q] = [a, b].map((z) => Math.floor(z / 10 ** i) % 10); const c0 = carry; const t = p + q + carry; carry = t > 9 ? 1 : 0; cnt += carry; return `- ${['Units', 'Tens'][i]}: $${p} + ${q}${c0 ? ' + 1' : ''} = ${t}$${t > 9 ? `, more than 9, so 6 is added and a carry goes out` : ', a valid digit, no correction'}` })
    return { t: `Two BCD numbers, ${k(bin(Math.floor(a / 10), 4) + ' ' + bin(a % 10, 4))} and ${k(bin(Math.floor(b / 10), 4) + ' ' + bin(b % 10, 4))}, are added by a 2-digit BCD adder. The sum of the decimal value of the result (including the final carry) and the number of digit positions in which the correction 0110 is added is ______.`, nat: a + b + cnt, ap: 'Add digit by digit in binary. Whenever a digit sum is more than 9, the adder adds 6 to skip the six unused codes.', con: ['BCD addition', 'Correction by 6'], st: [['Decode', `The numbers are ${a} and ${b}.`], ['Add digit by digit', steps.join('\n')], ['Combine', `The result is ${a + b} and there ${cnt === 1 ? 'is 1 correction' : `are ${cnt} corrections`}: $${a + b} + ${cnt} = ${a + b + cnt}$.`]], pit: ['The correction is needed for a digit sum from 10 to 19, including sums that already give a binary carry.'] }
  },
})
F({
  id: 'dl-bool-solve', tpl: 'dl.identity', s, tp: 'boolean', m: 1, w: 1.2, tags: ['boolean-equations', 'boolean-algebra', 'xor'], basis: ['cse-2013-cs-21', 'cse-2019-cs-6', 'cse-2024-2-cs-20'],
  gen(r) {
    const L = (v) => { const n = r.bool(0.35); const i = V4.indexOf(v); return [n ? R`\bar{${v}}` : v, (x) => ((x >> (3 - i)) & 1) ^ (n ? 1 : 0)] }
    const E = () => { const [a, b, c] = r.sample(V4, 3).map(L); return r.pick([[`${a[0]} + ${b[0]}`, (x) => a[1](x) | b[1](x)], [`${a[0]}\\,${b[0]}`, (x) => a[1](x) & b[1](x)], [`${a[0]} \\oplus ${b[0]}`, (x) => a[1](x) ^ b[1](x)], [`${a[0]} + ${b[0]}\\,${c[0]}`, (x) => a[1](x) | (b[1](x) & c[1](x))], [`${a[0]} \\oplus ${b[0]} \\oplus ${c[0]}`, (x) => a[1](x) ^ b[1](x) ^ c[1](x)]]) }
    for (;;) {
      const eq = range(1, r.int(2, 3)).map(() => { const l = E(); return r.bool(0.5) ? [l[0], String(r.int(0, 1)), l[1], null] : [l[0], null, l[1], E()] })
      for (const e of eq) if (e[1] !== null) { const c = Number(e[1]); e[3] = [e[1], () => c] }
      if (eq.some((e) => e[0] === e[3][0])) continue
      const ok = (x, n = eq.length) => eq.slice(0, n).every((e) => e[2](x) === e[3][1](x))
      const cnt = eq.map((_, i) => range(0, 15).filter((x) => ok(x, i + 1)))
      const sol = cnt.at(-1)
      if (sol.length < 2 || sol.length > 7 || cnt.some((c, i) => i && c.length === cnt[i - 1].length)) continue
      if (!V4.every((v) => eq.some((e) => e[0].includes(v) || e[3][0].includes(v)))) continue
      return {
        t: `Consider the following simultaneous Boolean equations in the variables $P$, $Q$, $R$ and $S$, where $\\oplus$ is exclusive-OR.\n\n$$\\begin{aligned} ${eq.map((e) => `${e[0]} &= ${e[3][0]}`).join(' \\\\ ')} \\end{aligned}$$\n\nThe number of assignments of 0 and 1 to $(P, Q, R, S)$ that satisfy all of them is ______.`,
        nat: sol.length,
        ap: 'Take the equations one at a time. Each one removes some of the 16 assignments; the rest go to the next equation.',
        con: ['Boolean equations', 'Truth table'],
        an: { kind: 'table', cols: ['PQRS', 'all equations hold?'], rows: cnt[0].slice(0, 16).map((x) => [bin(x, 4), ok(x) ? 'yes' : 'no']) },
        st: [...eq.map((e, i) => [`Apply equation ${i + 1}`, `$${e[0]} = ${e[3][0]}$ leaves $PQRS$ = ${list(cnt[i].map((x) => bin(x, 4)))}.`]), ['Count', `**${sol.length}** assignments satisfy every equation.`]],
        pit: ['A variable that an equation does not mention is free there, so every case found stands for two assignments.'],
        chk: () => { let c = 0; for (let x = 0; x < 16; x++) c += eq.reduce((a, e) => a & (1 ^ e[2](x) ^ e[3][1](x)), 1); return c },
      }
    }
  },
})

/* ── Multiplexers, decoders, ROM, adders ── */
F({
  id: 'dl-mux-net', tpl: 'dl.mux', s, tp: 'combinational', m: 2, w: 1.8, lv: 3, tags: ['multiplexer', 'boolean-function', 'circuit-analysis'], basis: ['cse-2020-cs-19', 'cse-2023-cs-34', 'cse-2024-1-cs-54', 'cse-2026-2-cs-4'],
  gen(r) {
    const D = [...V4.flatMap((v, i) => [[v, (x) => (x >> (3 - i)) & 1, v], [R`\bar{${v}}`, (x) => 1 ^ ((x >> (3 - i)) & 1), `${v}'`]]), ['0', () => 0, '0'], ['1', () => 1, '1']]
    const plain = D.filter((d) => /^[A-Z]$/.test(d[0]))
    for (;;) {
      const form = r.pick(['tree', 'data', 'select'])
      const d = range(1, 4).map(() => r.pick(D))
      const [s1, s2, s3] = r.sample(plain, 3)
      const mx = (sel, a, b) => (x) => (sel(x) ? b(x) : a(x))
      const A = mx(s1[1], d[0][1], d[1][1])
      const B = form === 'tree' ? mx(s2[1], d[2][1], d[3][1]) : null
      const f = form === 'tree' ? mx(s3[1], A, B) : form === 'data' ? mx(s2[1], A, d[2][1]) : mx(A, d[2][1], d[3][1])
      const used = form === 'data' ? [d[0], d[1], d[2], s1, s2] : form === 'select' ? [...d, s1] : [...d, s1, s2, s3]
      const names = used.map((x) => x[2][0])
      if (!V4.every((v) => names.includes(v)) || d[0][0] === d[1][0] || (form !== 'data' && d[2][0] === d[3][0])) continue
      if ([d[0], d[1]].some((x) => x[2][0] === s1[0]) || (form === 'tree' && [d[2], d[3]].some((x) => x[2][0] === s2[0])) || (form === 'data' && d[2][2][0] === s2[0])) continue
      const ones = range(0, 15).filter((x) => f(x))
      if (ones.length < 4 || ones.length > 12) continue
      if (!V4.every((_, i) => range(0, 15).some((x) => f(x) !== f(x ^ (1 << i))))) continue
      // figure
      const mux = (x, y, a, b, sel, nm) => [`<path d="M${x},${y - 45} L${x + 50},${y - 28} V${y + 28} L${x},${y + 45} Z"/>`, T(x + 12, y - 15, '0', 'font-size="14"'), T(x + 12, y + 25, '1', 'font-size="14"'), T(x + 32, y + 5, nm, 'font-size="13"'), ...(a !== null ? [ln(x - 34, y - 20, x, y - 20), T(x - 46, y - 15, a)] : []), ...(b !== null ? [ln(x - 34, y + 20, x, y + 20), T(x - 46, y + 25, b)] : []), ...(sel ? [ln(x + 25, y + 36, x + 25, y + 58), T(x + 25, y + 74, sel)] : [])].join('')
      const cap = 'Circuit of 2-to-1 multiplexers'
      const fig = form === 'tree'
        ? rawFig(380, 290, cap, [mux(80, 60, d[0][2], d[1][2], s1[0], 'M1'), mux(80, 200, d[2][2], d[3][2], s2[0], 'M2'), mux(240, 130, null, null, s3[0], 'M3'), ln(130, 60, 190, 60, 190, 110, 240, 110), ln(130, 200, 190, 200, 190, 150, 240, 150), ln(290, 130, 335, 130), T(350, 135, 'F')].join('\n'))
        : form === 'data'
          ? rawFig(380, 200, cap, [mux(80, 60, d[0][2], d[1][2], s1[0], 'M1'), mux(240, 80, null, d[2][2], s2[0], 'M2'), ln(130, 60, 240, 60), ln(290, 80, 335, 80), T(350, 85, 'F')].join('\n'))
          : rawFig(380, 200, cap, [mux(80, 110, d[0][2], d[1][2], s1[0], 'M1'), mux(240, 60, d[2][2], d[3][2], null, 'M2'), ln(130, 110, 265, 110, 265, 96), ln(290, 60, 335, 60), T(350, 65, 'F')].join('\n'))
      const G = R`G = \bar{${s1[0]}}\cdot ${d[0][0]} + ${s1[0]}\cdot ${d[1][0]}`
      const tbls = tbl(['$PQRS$', ...(form === 'tree' ? ['M1', 'M2'] : ['M1']), '$F$'], range(0, 15).map((x) => [bin(x, 4), A(x), ...(form === 'tree' ? [B(x)] : []), f(x)]))
      const c = covers(ones, primesOf(ones, [], 4), 4)
      const mcq = c.all.length === 1 && c.terms > 1 && c.terms < 5 && r.bool(0.35)
      const w = mcq ? slips(r, c.all[0], ones, [], 4, (x) => `$${sop(x, V4)}$`, (e, m) => `For $PQRS = ${bin(e ?? m, 4)}$ it gives ${e !== undefined ? 1 : 0}, but the circuit gives ${e !== undefined ? 0 : 1}.`) : []
      if (mcq && new Set(w.map((x) => x[0])).size < 3) continue
      return {
        t: `The circuit in the figure is built only from 2-to-1 multiplexers. Each multiplexer passes its input 0 when its select line is 0 and its input 1 when its select line is 1. ${/'/.test(used.map((x) => x[2]).join()) ? 'A prime marks a complemented variable. ' : ''}${mcq ? 'Which one of the following is the minimal sum-of-products expression of the output $F(P, Q, R, S)$?' : 'The number of input combinations $(P, Q, R, S)$, out of 16, for which the output $F$ is 1 is ______.'}`,
        fig,
        ...(mcq ? { mcq: { c: [`$${sop(c.all[0], V4)}$`, `It is 1 on exactly the ${ones.length} rows where the circuit gives 1.`], w } } : { nat: ones.length }),
        ap: 'Write each multiplexer as $\\bar{s}\\,I_0 + s\\,I_1$, substitute from the inputs towards the output, then evaluate the rows.',
        con: ['Multiplexer', 'Shannon expansion'],
        an: { kind: 'kmap', variables: V4, ones, title: 'K-map of F' },
        st: [
          ['Output of M1', `$$${G}$$ (called $G$ below)`],
          form === 'tree' ? ['Output of M2', R`$$H = \bar{${s2[0]}}\cdot ${d[2][0]} + ${s2[0]}\cdot ${d[3][0]}$$`] : ['Where G goes', form === 'data' ? 'It is data input 0 of M2.' : 'It is the select line of M2.'],
          ['Output F', form === 'tree' ? R`$$F = \bar{${s3[0]}}\,G + ${s3[0]}\,H$$` : form === 'data' ? R`$$F = \bar{${s2[0]}}\,G + ${s2[0]}\cdot ${d[2][0]}$$` : R`$$F = \bar{G}\cdot ${d[2][0]} + G\cdot ${d[3][0]}$$`],
          ['Evaluate all rows', tbls],
          mcq ? ['Minimise', `$F = \\sum m(${list(ones)})$, which reduces to $${sop(c.all[0], V4)}$.`, { groups: groups(c.all[0]) }] : ['Count the 1s', `$F = \\sum m(${list(ones)})$: **${ones.length}** rows.`],
        ],
        pit: ['A signal that drives a select line decides which input passes; it is not passed itself.'],
        ...(mcq ? {} : { chk: () => { let n = 0; for (const P of [0, 1]) for (const Q of [0, 1]) for (const Rr of [0, 1]) for (const S of [0, 1]) { const e = { P, Q, R: Rr, S, 0: 0, 1: 1 }; const v = (z) => (/'/.test(z[2]) ? 1 - e[z[2][0]] : e[z[2]]); const g = e[s1[0]] ? v(d[1]) : v(d[0]); n += form === 'tree' ? (e[s3[0]] ? (e[s2[0]] ? v(d[3]) : v(d[2])) : g) : form === 'data' ? (e[s2[0]] ? v(d[2]) : g) : g ? v(d[3]) : v(d[2]) } return n } }),
      }
    }
  },
})
F({
  id: 'dl-decoder-two', tpl: 'dl.decoder', s, tp: 'combinational', m: 2, w: 1.2, tags: ['decoder', 'minterms', 'boolean-function'], basis: ['cse-2012-cs-19', 'cse-2020-cs-20', 'cse-2024-2-cs-40'],
  gen(r) {
    for (;;) {
      const low = r.bool()
      const [a, b] = [0, 1].map(() => r.sample(range(0, 7), r.int(3, 5)).sort((x, y) => x - y))
      const g = low ? ['NAND', 'AND'] : ['OR', 'NOR']
      const [ga, gb] = [r.pick(g), r.pick(g)]
      const last = r.pick(['XOR', 'AND', 'OR'])
      const val = (xs, t) => range(0, 7).filter((x) => (t === 'NAND' || t === 'OR') === xs.includes(x))
      const [f1, f2] = [val(a, ga), val(b, gb)]
      const op = { XOR: (p, q) => p !== q, AND: (p, q) => p && q, OR: (p, q) => p || q }
      const comb = (p, q, o = last) => range(0, 7).filter((x) => op[o](p.includes(x), q.includes(x)))
      const f = comb(f1, f2)
      if (f.length < 2 || f.length > 6) continue
      const S = (x) => `$\\sum m(${list(x)})$`
      const inv = (x) => range(0, 7).filter((y) => !x.includes(y))
      const w = [
        [S(inv(f)), 'This is the complement of the correct function.'],
        [S(comb(a, b)), `This treats both outputs as the sum of the listed minterms and forgets that an ${low ? 'AND of active-low' : 'NOR of active-high'} outputs gives the complement.`],
        [S(comb(inv(f1), f2)), 'This has the polarity of $F_1$ wrong.'],
        [S(comb(f1, inv(f2))), 'This has the polarity of $F_2$ wrong.'],
        [S(comb(f1, f2, last === 'AND' ? 'OR' : 'AND')), `This combines $F_1$ and $F_2$ with the wrong gate.`],
        [S(range(0, 7).filter((x) => f.includes(((x & 1) << 2) | (x & 2) | (x >> 2)))), 'This connects $X$ and $Z$ to the decoder the wrong way round.'],
      ].filter((x) => x[0] !== S(f) && !/\(\)/.test(x[0]))
      if (new Set(w.map((x) => x[0])).size < 3) continue
      const o = (xs) => xs.map((x) => (low ? R`\bar{Y_${x}}` : `Y_${x}`)).join(', ')
      return {
        t: `A 3-to-8 decoder has inputs $X$, $Y$, $Z$, with $X$ the most significant, and ${low ? 'active-low outputs $\\bar{Y_0}$ to $\\bar{Y_7}$ (the selected output is 0 and all the others are 1)' : 'active-high outputs $Y_0$ to $Y_7$ (the selected output is 1 and all the others are 0)'}. It is always enabled. A ${a.length}-input ${ga} gate with inputs $${o(a)}$ produces $F_1$, and a ${b.length}-input ${gb} gate with inputs $${o(b)}$ produces $F_2$. Finally, $F = F_1$ ${last} $F_2$. Which one of the following is $F(X, Y, Z)$?`.replace(/A 8-/g, 'An 8-'),
        mcq: { c: [S(f), 'It follows from the truth tables of $F_1$ and $F_2$.'], w: r.shuffle(w) },
        ap: low ? 'With active-low outputs, NAND collects minterms (it is 1 when any listed output is 0) and AND gives the complement, a product of the listed maxterms.' : 'With active-high outputs, OR collects minterms and NOR gives the complement of that sum.',
        con: ['Decoder as minterm generator', 'Active-low outputs'],
        an: { kind: 'table', cols: range(0, 7).map((x) => bin(x, 3)), rows: [f1, f2, f].map((q) => range(0, 7).map((x) => (q.includes(x) ? 1 : 0))), rowLabels: ['F1', 'F2', 'F'], corner: 'XYZ' },
        st: [
          ['Find F1', `The ${ga} gate gives $F_1 = ${ga === 'NAND' || ga === 'OR' ? `\\sum m(${list(a)})` : `\\prod M(${list(a)}) = \\sum m(${list(f1)})`}$.`],
          ['Find F2', `The ${gb} gate gives $F_2 = ${gb === 'NAND' || gb === 'OR' ? `\\sum m(${list(b)})` : `\\prod M(${list(b)}) = \\sum m(${list(f2)})`}$.`],
          ['Combine', `${{ XOR: 'XOR keeps the minterms that are in exactly one of the two lists', AND: 'AND keeps the minterms that are in both lists', OR: 'OR keeps the minterms that are in at least one list' }[last]}: $$F = \\sum m(${list(f)})$$`, { hl: [{ r: 2, tone: 'success' }] }],
        ],
        chk: () => range(0, 7).every((sel) => { const out = range(0, 7).map((i) => (i === sel) !== low); const G = { NAND: (q) => !q.every(Boolean), AND: (q) => q.every(Boolean), OR: (q) => q.some(Boolean), NOR: (q) => !q.some(Boolean) }; return op[last](G[ga](a.map((i) => out[i])), G[gb](b.map((i) => out[i]))) === f.includes(sel) }),
      }
    }
  },
})
F({
  id: 'dl-rom', tpl: 'dl.decoder', s, tp: 'combinational', m: 1, w: 0.8, tags: ['rom', 'decoder', 'logic-design'], basis: ['cse-2012-cs-19', 'cse-2020-cs-20'],
  gen(r) {
    const [a, b] = [r.int(3, 7), r.int(2, 5)]
    const c = r.int(3, 6)
    const m1 = r.pick([20, 25, 30, 40, 50, 60, 99])
    const L = [
      [`multiplies an unsigned ${a}-bit number by an unsigned ${b}-bit number`, a + b, (2 ** a - 1) * (2 ** b - 1), `(2^{${a}} - 1)(2^{${b}} - 1)`],
      [`adds an unsigned ${a}-bit number and an unsigned ${b}-bit number, giving the full sum including the carry`, a + b, 2 ** a + 2 ** b - 2, `(2^{${a}} - 1) + (2^{${b}} - 1)`],
      [`gives the square of an unsigned ${a}-bit number`, a, (2 ** a - 1) ** 2, `(2^{${a}} - 1)^2`],
      [`gives the value $${c}x + ${b}$ for an unsigned ${a}-bit number $x$`, a, c * (2 ** a - 1) + b, `${c}(2^{${a}} - 1) + ${b}`],
      [`gives the number of 1s in a ${a + b}-bit word`, a + b, a + b, `${a + b}`],
      [`gives the remainder when an unsigned ${a + b}-bit number is divided by ${m1}`, a + b, Math.min(m1, 2 ** (a + b)) - 1, `${m1} - 1`],
    ]
    const [t, inb, mx, ex] = r.pick(m1 >= 2 ** (a + b) ? L.slice(0, 5) : L)
    const out = Math.floor(Math.log2(mx)) + 1
    return {
      t: `A combinational circuit that ${t} is realised with a single ROM. The ROM stores the complete truth table: the input bits form the address and every output bit is stored, without any simplification. The smallest size of the ROM, in bits, is ______.`,
      nat: 2 ** inb * out,
      ap: 'Words = 2 to the number of input bits. Word length = the number of bits needed for the largest output value.',
      con: ['ROM as truth table', 'Address and word size'],
      st: [['Address bits', `There are ${inb} input bits, so the ROM has $2^{${inb}} = ${2 ** inb}$ words.`], ['Word length', `The largest output is $${ex}${ex === String(mx) ? '' : ` = ${mx}`}$. Since $2^{${out - 1}} \\le ${mx} < 2^{${out}}$, it needs ${out} bits.`], ['Size', `$$2^{${inb}} \\times ${out} = ${2 ** inb * out} \\text{ bits}$$`]],
      pit: ['The word length comes from the largest output value, not from the number of input bits.'],
      chk: () => { const f = L.find((x) => x[0] === t); const i = L.indexOf(f); let m = 0; if (i < 2) { for (let x = 0; x < 2 ** a; x++) for (let y = 0; y < 2 ** b; y++) m = Math.max(m, i ? x + y : x * y) } else for (let x = 0; x < 2 ** inb; x++) m = Math.max(m, [0, 0, x * x, c * x + b, pop(x), x % m1][i]); return 2 ** inb * m.toString(2).length },
    }
  },
})
F({
  id: 'dl-cla', tpl: 'dl.adder', s, tp: 'combinational', m: 2, w: 0.8, lv: 3, tags: ['carry-lookahead', 'ripple-carry-adder', 'propagation-delay'], basis: ['cse-2015-2-cs-48', 'cse-2016-1-cs-33', 'cse-2016-2-cs-7'],
  gen(r) {
    const q = r.pick([4, 4, 8])
    const nb = r.pick(q === 8 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8])
    const n = q * nb
    const x = r.int(2, 5)
    const a = r.int(1, 2)
    const o = r.int(1, 2)
    const la = a + o
    const T1 = x + nb * la + x
    const cr = x + (n - 1) * la
    const Tr = Math.max(cr + x, cr + la)
    const ask = r.pick(['t', 'ratio', 'save'])
    return {
      t: `${/^(8|11|18|80)/.test(String(n)) ? 'An' : 'A'} ${n}-bit adder is made of ${nb} blocks. Each block is a ${q}-bit carry-lookahead adder, and the carry-out of a block is the carry-in of the next block. For every bit, $P_i = A_i \\oplus B_i$ and $G_i = A_iB_i$ are formed first. Inside a block, each carry, including the carry-out, is a two-level AND-OR function of the $P$ and $G$ signals of the block and its carry-in. Finally $S_i = P_i \\oplus C_i$. An XOR gate takes ${x} ns, an AND gate ${a} ns and an OR gate ${o} ns, whatever the number of inputs. All operands and the first carry-in arrive at time 0. ${{ t: 'The time, in ns, after which all sum bits and the final carry are certain to be correct is ______.', ratio: `A ${n}-bit ripple-carry adder uses the same gates, with $C_{i+1} = G_i + P_iC_i$ in every bit position. The ratio of the worst-case delay of the ripple-carry adder to that of the block adder is ______.`, save: `A ${n}-bit ripple-carry adder uses the same gates, with $C_{i+1} = G_i + P_iC_i$ in every bit position. The worst-case delay of the ripple-carry adder exceeds that of the block adder by ______ ns.` }[ask]}`.replace(/exceeds that of the block adder by ______ ns\.$/, 'is larger than that of the block adder. The difference, in ns, is ______.'),
      nat: ask === 't' ? T1 : ask === 'save' ? Tr - T1 : { v: Tr / T1, dp: 2 },
      ap: 'All $P$ and $G$ signals are ready together. After that the carry needs one AND-OR delay per block, not per bit, and the last sum bit adds one XOR.',
      con: ['Carry lookahead', 'Critical path', 'Ripple between blocks'],
      st: [
        ['P and G', `Ready at $\\max(${x}, ${a}) = ${x}$ ns.`],
        ['Carry through the blocks', `Each block produces its carry-out ${a} + ${o} = ${la} ns after its carry-in: the carry into the last block is ready at $${x} + ${nb - 1} \\times ${la} = ${x + (nb - 1) * la}$ ns.`],
        ['Finish the last block', `The internal carries and the final carry need ${la} ns more (${x + nb * la} ns), and the last sum bits one XOR: $${x + nb * la} + ${x} = ${T1}$ ns.`],
        ...(ask === 't' ? [] : [['Ripple-carry adder', `The carry into the last bit is ready at $${x} + ${n - 1} \\times ${la} = ${cr}$ ns. The last sum bit is ready at $${cr} + ${x} = ${cr + x}$ ns and the final carry at $${cr + la}$ ns, so the delay is ${Tr} ns.`], ask === 'save' ? ['Difference', `$${Tr} - ${T1} = ${Tr - T1}$ ns`] : ['Ratio', `$$\\frac{${Tr}}{${T1}} = ${fx(Tr / T1, 3)}$$`]]),
      ],
      pit: ['The lookahead removes the ripple only inside a block. Between blocks the carry still ripples.', 'The sum bits of the last block wait for its internal carries, so that block costs one full AND-OR delay plus an XOR.'],
      chk: () => { const g = (bs) => { const c = [0]; const h = Math.max(x, a); for (let i = 0; i < n; i++) { const st = Math.floor(i / bs) * bs; c[i + 1] = Math.max(h, c[st]) + a + o } return Math.max(c[n], ...range(0, n - 1).map((i) => Math.max(x, c[i]) + x)) }; return ask === 't' ? g(q) : ask === 'save' ? g(1) - g(q) : g(1) / g(q) },
    }
  },
})
F({
  id: 'dl-cla-gates', tpl: 'dl.adder', s, tp: 'combinational', m: 1, w: 0.4, tags: ['carry-lookahead', 'adder', 'logic-gates'], basis: ['cse-2016-2-cs-7', 'cse-2016-1-cs-33'],
  gen(r) {
    const n = r.int(3, 9)
    const C1 = r.bool()
    const v = r.pick(['and', 'all', 'fan', 'pins'])
    const and = (n * (n + 1)) / 2
    const pins = sum(range(1, n).flatMap((i) => [...range(2, i + 1), i + 1]))
    const ans = { and, all: and + n, fan: n + 1, pins }[v]
    const what = { and: 'The number of AND gates', all: 'The total number of AND and OR gates', fan: 'The largest number of inputs of any gate', pins: 'The total number of gate inputs (the sum of the fan-ins of all these AND and OR gates)' }[v]
    return {
      t: `In ${C1 ? 'a' : 'the carry generator of a'} ${n}-bit carry-lookahead adder, the propagate signals $P_i$ and generate signals $G_i$ of all bits are already available. The carries $C_1, C_2, \\ldots, C_{${n}}$ are produced from them and from $C_0$ by separate two-level AND-OR circuits, following the fully expanded equations. No gate is shared between two carries, and gates may have any number of inputs. ${what} in the carry generator is ______.`,
      nat: ans,
      ap: 'Expand $C_{i} = G_{i-1} + P_{i-1}G_{i-2} + \\cdots + P_{i-1}\\cdots P_0C_0$ and count the product terms with at least two factors.',
      con: ['Carry-lookahead equations', 'Gate count'],
      st: [
        ['Write the equations', '$C_1 = G_0 + P_0C_0$, $C_2 = G_1 + P_1G_0 + P_1P_0C_0$, and so on.'],
        ['Gates for one carry', '$C_i$ has $i + 1$ terms. The first one, $G_{i-1}$, needs no gate. The other $i$ terms need one AND gate each, with 2, 3, …, $i + 1$ inputs. One OR gate with $i + 1$ inputs joins the terms.'],
        ['Add over all carries', { and: `$1 + 2 + \\cdots + ${n} = ${and}$ AND gates.`, all: `$1 + 2 + \\cdots + ${n} = ${and}$ AND gates and ${n} OR gates: ${and + n} gates.`, fan: `The widest gates are in $C_{${n}}$: the AND gate for $P_{${n - 1}}\\cdots P_0C_0$ and the OR gate both have $${n} + 1 = ${n + 1}$ inputs.`, pins: `$C_i$ uses $(2 + 3 + \\cdots + (i + 1)) + (i + 1)$ inputs. For $i = 1$ to ${n} this gives $${range(1, n).map((i) => sum(range(2, i + 1)) + i + 1).join(' + ')} = ${pins}$.` }[v]],
      ],
      pit: ['The term $G_{i-1}$ goes straight to the OR gate and needs no AND gate.'],
      chk: () => { let A = 0; let p = 0; let f = 0; for (let i = 1; i <= n; i++) { for (let j = 0; j < i; j++) { A++; p += i - j + 1; f = Math.max(f, i - j + 1) } p += i + 1; f = Math.max(f, i + 1) } return { and: A, all: A + n, fan: f, pins: p }[v] },
    }
  },
})

/* ── State machines and counters ── */
const kmp = (p, over) => { const n = p.length; const go = (str) => { for (let l = Math.min(n - 1, str.length); l >= 0; l--) if (p.startsWith(str.slice(str.length - l))) return l; return 0 }; return range(0, n - 1).map((i) => ['0', '1'].map((c) => { const st = p.slice(0, i) + c; const hit = st === p; return [hit && !over ? 0 : go(st), hit ? 1 : 0] })) }
F({
  id: 'dl-seqdet', tpl: 'dl.fsm', s, tp: 'sequential', m: 2, w: 1.5, lv: 3, tags: ['finite-state-machine', 'mealy-machine', 'state-diagram'], basis: ['cse-2017-2-cs-42', 'cse-2025-1-cs-49', 'cse-2021-2-cs-28'],
  gen(r) {
    for (;;) {
      const n = r.pick([3, 4, 4])
      const p = bin(r.int(0, 2 ** n - 1), n)
      const over = r.bool()
      const tr = kmp(p, over)
      if (new Set(p).size < 2 && r.bool(0.7)) continue
      const names = r.pick([['A', 'B', 'C', 'D'], ['S0', 'S1', 'S2', 'S3'], ['a', 'b', 'c', 'd']])
      const pt = n === 3 ? [[100, 200], [230, 70], [360, 200]] : [[110, 90], [330, 90], [330, 250], [110, 250]]
      const E = {}
      tr.forEach((t, i) => t.forEach(([j, z], c) => (E[`${i}>${j}`] ??= []).push(`${c}/${z}`)))
      const edges = Object.entries(E).map(([q, l]) => { const [i, j] = q.split('>').map(Number); return [names[i], names[j], l.join(', ')] })
      const fig = stateFig(names.slice(0, n).map((id, i) => ({ id, x: pt[i][0], y: pt[i][1] })), edges, 'State diagram of a Mealy machine, edges labelled input/output', 440, n === 3 ? 290 : 340)
      const run = (inp) => { let q = 0; const o = []; const path = [0]; for (const c of inp) { const [j, z] = tr[q][Number(c)]; o.push(z); q = j; path.push(q) } return { o, path } }
      const base = { fig, con: ['Mealy machine', 'Sequence detector'] }
      const intro = `The figure shows the state diagram of a Mealy machine with one input and one output. Each edge is labelled input/output. The machine starts in state ${names[0]}.`
      const an = { kind: 'automaton', layout: 'circle', states: names.slice(0, n).map((id, i) => ({ id, ...(i ? {} : { start: true }) })), edges: edges.map(([a, b, l]) => ({ from: a, to: b, label: l })) }
      if (r.bool(0.6)) {
        let inp = ''
        while (inp.length < 14) inp += r.bool(0.55) ? p : String(r.int(0, 1))
        inp = inp.slice(0, r.int(13, 16))
        const { o, path } = run(inp)
        const hits = sum(o)
        const alt = sum([...kmp(p, !over)].length ? (() => { let q = 0; const z = []; const t2 = kmp(p, !over); for (const c of inp) { const [j, y] = t2[q][Number(c)]; z.push(y); q = j } return z })() : [])
        if (hits < 2 || (alt === hits && r.bool(0.7))) continue
        return {
          ...base, an,
          t: `${intro} The input ${k(inp)} is applied, leftmost bit first. The number of times the output is 1 is ______.`,
          nat: hits,
          ap: 'Follow the edges one input bit at a time and write down the output of every transition.',
          st: [
            ['Trace the input', tbl(['Input', ...[...inp].slice(0, 16)], [['Next state', ...path.slice(1).map((q) => names[q])], ['Output', ...o]])],
            ['Recognise the machine', `Only the edge from ${names[n - 1]} on input ${p[n - 1]} gives output 1. It is reached after the bits ${k(p)}, so the machine detects ${k(p)}, ${over ? 'and matches may overlap' : `and after a match it goes back to ${names[0]}, so matches do not overlap`}.`],
            ['Count the 1s', `The output is 1 after input bits number ${list(o.map((z, i) => (z ? i + 1 : 0)).filter(Boolean))}: **${hits}** times.`],
          ],
          pit: [over ? 'After a match the machine does not go back to the start state, so the end of one match can begin the next one.' : 'After a match the machine restarts, so bits of one match cannot be used again in the next.'],
          chk: () => { let c = 0; let from = 0; for (let i = n; i <= inp.length; i++) if (i - n >= from && inp.slice(i - n, i) === p) { c++; if (!over) from = i } return c },
        }
      }
      if (!over) continue
      const others = r.shuffle(range(0, 2 ** n - 1).map((x) => bin(x, n)).filter((x) => x !== p))
      const near = [p.split('').reverse().join(''), p.slice(0, -1) + (1 - p.at(-1)), [...p].map((c) => 1 - c).join(''), ...others].filter((x) => x !== p)
      const say = (q) => `the last ${n} input bits are ${k(q)}`
      return {
        ...base, an,
        t: `${intro} The output is 1 for an input bit exactly when, counting that bit,`.replace(/,$/, ' as the last one, which one of the following holds?'),
        mcq: { c: [say(p), `Reading ${k(p)} from ${names[0]} follows ${names.slice(0, n).join(' → ')} and then takes the edge with output 1; every other state remembers the longest useful ending.`], w: near.map((q) => { const ru = run(q); return [say(q), `Applying ${k(q)} from ${names[0]} gives outputs ${ru.o.join('')}, so the last output is ${ru.o.at(-1)}, not 1.`] }) },
        ap: 'Find the edge with output 1, then read the shortest path from the start state to it. Check that the other edges keep the longest matching ending.',
        st: [
          ['Find the edge with output 1', `Only the edge from ${names[n - 1]} on input ${p[n - 1]} has output 1.`],
          ['Read the path from the start', `$${names.slice(0, n).map((x) => `\\text{${x}}`).join(' \\to ')}$ is followed on inputs ${[...p.slice(0, -1)].join(', ')}. With the last input ${p[n - 1]} the word is ${k(p)}.`],
          ['Check what the states mean', names.slice(0, n).map((x, i) => `- ${x}: ${i ? `the input so far ends in ${k(p.slice(0, i))}${i < n - 1 ? ' and in no longer beginning of the word' : ''}` : 'no useful ending yet'}`).join('\n')],
          ['Conclude', `The output is 1 exactly when the last ${n} bits are ${k(p)}, with overlaps allowed.`],
        ],
        chk: () => range(0, 2 ** 8 - 1).every((x) => { const w = bin(x, 8); return run(w).o.every((z, i) => (z === 1) === (i + 1 >= n && w.slice(i + 1 - n, i + 1) === p)) }),
      }
    }
  },
})
F({
  id: 'dl-moore-states', tpl: 'dl.fsm', s, tp: 'sequential', m: 1, w: 0.8, tags: ['finite-state-machine', 'state-minimization', 'flip-flops'], basis: ['cse-2017-2-cs-42', 'cse-2025-1-cs-49'],
  gen(r) {
    // A specification as a start value, a step function and an output; the reachable machine is minimised.
    const L = r.int(3, 6)
    const p = bin(r.int(0, 2 ** L - 1), L)
    const [a, b] = [r.int(2, 5), r.int(2, 4)]
    const m = r.pick([3, 5, 6, 7, 9, 10, 11, 12])
    const c = r.int(2, 6)
    const Q = [
      [`the last ${L} input bits are ${k(p)} (overlaps are allowed)`, 0, '', (st, x) => (st + x).slice(-L), (st) => st === p, `The state must remember the longest ending of the input that is a beginning of ${k(p)}: lengths 0 to ${L}, which is ${L + 1} states.`],
      [`the number of 1s received so far is a multiple of ${a} and the number of 0s received so far is a multiple of ${b}`, 1, '0,0', (st, x) => { const [u, v] = st.split(',').map(Number); return x === '1' ? `${(u + 1) % a},${v}` : `${u},${(v + 1) % b}` }, (st) => st === '0,0', `The state must remember both remainders: $${a} \\times ${b} = ${a * b}$ states, and no two are equivalent.`],
      [`the bits received so far, read as a binary number with the most significant bit first, form a multiple of ${m}`, 1, '0', (st, x) => String((2 * Number(st) + Number(x)) % m), (st) => st === '0', `The remainder modulo ${m} is enough. ${m % 2 ? `All ${m} remainders are needed, because ${m} is odd.` : 'Some remainders behave alike because the modulus is even, so they are merged.'}`],
      [`at least ${c} of the input bits received so far were 1s`, 0, '0', (st, x) => String(Math.min(c, Number(st) + Number(x))), (st) => Number(st) === c, `The state counts 1s from 0 up to ${c} and then stays there: ${c + 1} states.`],
      [`the last ${c} input bits were all equal`, 0, '', (st, x) => (st && st[0] === x ? (st + x).slice(-c) : x), (st) => st.length === c, `Besides the start state, the state remembers the last bit and the length of the present run, from 1 to ${c}: $1 + 2 \\times ${c} = ${1 + 2 * c}$ states.`],
    ]
    const [t, init, s0, step, out, why] = r.pick(Q)
    const S = [s0]
    for (const x of S) for (const y of ['0', '1']) { const z = step(x, y); if (!S.includes(z)) S.push(z) }
    let cls = S.map((x) => (out(x) ? 1 : 0))
    for (;;) { const key = S.map((x, i) => `${cls[i]}|${cls[S.indexOf(step(x, '0'))]}|${cls[S.indexOf(step(x, '1'))]}`); const u = [...new Set(key)]; if (u.length === new Set(cls).size) break; cls = key.map((z) => u.indexOf(z)) }
    const n = new Set(cls).size
    const ff = r.bool(0.4)
    const f = Math.ceil(Math.log2(n))
    return {
      t: `A Moore machine receives one input bit per clock pulse. Its output is 1 exactly when ${t}. Before any input its output is ${init}. The minimum number of ${ff ? 'flip-flops needed to store the state of this machine' : 'states of this machine'} is ______.`,
      nat: ff ? f : n,
      ap: 'Ask what the machine has to remember about the past. Two histories can share a state only if no future input can tell them apart.',
      con: ['Moore machine', 'State minimisation'],
      st: [['What must be remembered', why], ['Number of states', `The minimal machine has **${n}** states, including the start state.`], ...(ff ? [['Flip-flops', `$\\lceil \\log_2 ${n} \\rceil = ${f}$ flip-flops can tell ${n} states apart.`]] : [['Check that none can be merged', `For any two of the ${n} states there is an input string after which their outputs differ, so no two of them are equivalent.`]])],
      pit: ['In a Moore machine the output belongs to the state, so a detector needs one more state than the Mealy version.'],
      chk: () => { const D = S.map((x) => S.map((y) => out(x) !== out(y))); for (let ch = true; ch; ) { ch = false; S.forEach((x, i) => S.forEach((y, j) => { if (!D[i][j] && ['0', '1'].some((e) => D[S.indexOf(step(x, e))][S.indexOf(step(y, e))])) D[i][j] = ch = true })) } const N = S.filter((_, i) => !range(0, i - 1).some((j) => !D[i][j])).length; return ff ? N.toString(2).length - ((N & (N - 1)) === 0 ? 1 : 0) : N },
    }
  },
})
F({
  id: 'dl-lockout', tpl: 'dl.seqtrace', s, tp: 'sequential', m: 2, w: 1.5, lv: 3, tags: ['counters', 'flip-flops', 'state-sequence'], basis: ['cse-2021-1-cs-28', 'cse-2025-1-cs-50', 'cse-2023-cs-33', 'cse-2018-cs-22'],
  gen(r) {
    const q = [(x) => x >> 2, (x) => (x >> 1) & 1, (x) => x & 1]
    const nm = ['Q_2', 'Q_1', 'Q_0']
    const E = () => { const i = r.int(0, 2); const j = (i + r.int(1, 2)) % 3; const [a, b] = [Math.min(i, j), Math.max(i, j)]; return r.pick([['1', () => 1], [nm[i], q[i]], [R`\bar{${nm[i]}}`, (x) => 1 - q[i](x)], [`${nm[a]}${nm[b]}`, (x) => q[a](x) & q[b](x)], [R`${nm[a]} \oplus ${nm[b]}`, (x) => q[a](x) ^ q[b](x)], [`${nm[a]} + ${nm[b]}`, (x) => q[a](x) | q[b](x)], [R`\bar{${nm[a]}}${nm[b]}`, (x) => (1 - q[a](x)) & q[b](x)]]) }
    for (;;) {
      const jk = r.bool()
      const e = range(0, 2).map(() => (jk ? [E(), E()] : [E()]))
      if (new Set(e.flat().map((x) => x[0])).size < (jk ? 4 : 3)) continue
      const next = (x) => sum(e.map((f, i) => { const Q = q[i](x); const v = jk ? (Q ? 1 - f[1][1](x) : f[0][1](x)) : Q ^ f[0][1](x); return v << (2 - i) }))
      const N = range(0, 7).map(next)
      const orbit = (x) => { const o = [x]; while (!o.includes(N[o.at(-1)])) o.push(N[o.at(-1)]); return o }
      const onCyc = range(0, 7).filter((x) => { let y = N[x]; for (let i = 0; i < 8; i++) { if (y === x) return true; y = N[y] } return false })
      const cyc = []
      for (const x of onCyc) if (!cyc.flat().includes(x)) { const o = [x]; while (N[o.at(-1)] !== x) o.push(N[o.at(-1)]); cyc.push(o) }
      const main = cyc.reduce((a, b) => (b.length > a.length ? b : a))
      if (main.length < 3 || cyc.filter((c) => c.length === main.length).length > 1 || onCyc.length > 7) continue
      const ask = r.pick(cyc.length > 1 ? ['never', 'never', 'trans', 'len'] : ['trans', 'len', 'worst'])
      const st0 = main[r.int(0, main.length - 1)]
      const reach = range(0, 7).filter((x) => orbit(x).includes(st0))
      const depth = (x) => orbit(x).findIndex((y) => main.includes(y))
      const worst = Math.max(...range(0, 7).map(depth))
      const ans = { never: 8 - reach.length, trans: 8 - onCyc.length, len: main.length, worst }[ask]
      if (!ans) continue
      const b3 = (x) => bin(x, 3)
      const eqs = e.map((f, i) => (jk ? `J_${2 - i} = ${f[0][0]}, \\quad K_${2 - i} = ${f[1][0]}` : `T_${2 - i} = ${f[0][0]}`))
      return {
        t: R`A synchronous circuit has three ${jk ? 'JK' : 'T'} flip-flops with outputs $Q_2$, $Q_1$, $Q_0$ and a common clock. The flip-flop inputs are

$$${jk ? `\\begin{aligned} ${eqs.map((x) => `& ${x}`).join(' \\\\ ')} \\end{aligned}` : eqs.join(', \\qquad ')}$$

States are written as $Q_2Q_1Q_0$, and at power-on the circuit may be in any of its 8 states. ${{ never: `The number of power-on states from which the circuit never enters the state ${b3(st0)} is`, trans: 'The number of states that, once left, can never be entered again is', len: 'The number of states in the longest cycle of the state diagram is', worst: 'The largest number of clock pulses that may be needed, over all power-on states, before the circuit enters its repeating cycle is' }[ask]} ______.`,
        nat: ans,
        ap: 'Compute the next state of all 8 states, draw the complete state diagram, then separate the cycles from the states that only lead into them.',
        con: ['Complete state diagram', 'Unused states and lock-out'],
        an: { kind: 'automaton', layout: 'circle', states: range(0, 7).map((x) => ({ id: b3(x), ...(main.includes(x) ? { tone: 'accent' } : {}) })), edges: range(0, 7).map((x) => ({ from: b3(x), to: b3(N[x]), label: 'clk' })) },
        st: [
          ['Rule for the next state', jk ? '$Q^+ = J\\bar{Q} + \\bar{K}Q$: when $Q = 0$ look only at $J$; when $Q = 1$ look only at $K$.' : '$Q^+ = T \\oplus Q$: the output toggles exactly when $T = 1$.'],
          ['Next state of every state', tbl(['$Q_2Q_1Q_0$', ...(jk ? ['$J_2K_2$', '$J_1K_1$', '$J_0K_0$'] : ['$T_2T_1T_0$']), 'Next'], range(0, 7).map((x) => [b3(x), ...(jk ? e.map((f) => `${f[0][1](x)}${f[1][1](x)}`) : [e.map((f) => f[0][1](x)).join('')]), b3(N[x])]))],
          ['Read the cycles', cyc.map((c) => `- ${[...c, c[0]].map(b3).join(' → ')} (length ${c.length})`).join('\n') + (onCyc.length < 8 ? `\n\nStates on no cycle: ${list(range(0, 7).filter((x) => !onCyc.includes(x)).map(b3))}.` : '')],
          ['Answer the question', { never: `The states that reach ${b3(st0)} are ${list(reach.map(b3))}. The other **${ans}** never do: the circuit is locked out of this cycle.`, trans: `A state on a cycle is entered again and again. The **${ans}** states on no cycle can never come back.`, len: `The longest cycle has **${ans}** states.`, worst: `Following each state to the cycle: ${range(0, 7).filter((x) => !main.includes(x)).map((x) => `${b3(x)} needs ${depth(x)}`).join(', ')}. The largest is **${ans}**.` }[ask]],
        ],
        pit: ['Trace all 8 states, not only the ones reached from 000.', 'All flip-flops change together, so use the old outputs in every equation.'],
        chk: () => {
          const far = (x) => { for (let i = 0; i < 64; i++) x = N[x]; return x }
          const back = (x) => { let y = N[x]; let c = 1; while (y !== x && c < 9) { y = N[y]; c++ } return y === x ? c : 0 }
          if (ask === 'never') return range(0, 7).filter((x) => { let y = x; for (let i = 0; i < 20; i++) { if (y === st0) return false; y = N[y] } return true }).length
          if (ask === 'trans') return range(0, 7).filter((x) => !back(x)).length
          if (ask === 'len') return Math.max(...range(0, 7).map((x) => back(far(x))))
          return Math.max(...range(0, 7).map((x) => { let c = 0; while (!back(x)) { x = N[x]; c++ } return c }))
        },
      }
    }
  },
})
F({
  id: 'dl-shiftreg', tpl: 'dl.seqtrace', s, tp: 'sequential', m: 2, w: 1.2, tags: ['shift-register', 'lfsr', 'xor'], basis: ['cse-2014-3-cs-45', 'cse-2017-1-cs-33', 'cse-2021-1-cs-28'],
  gen(r) {
    for (;;) {
      const n = r.pick([4, 4, 5, 3])
      const [i, j] = r.sample(range(0, n - 1), 2).sort((a, b) => b - a)
      const type = r.pick(['XOR', 'XOR', 'XNOR', 'NOR'])
      const fb = { XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 ^ a ^ b, NOR: (a, b) => 1 - (a | b) }[type]
      const step = (x) => (fb((x >> i) & 1, (x >> j) & 1) << (n - 1)) | (x >> 1)
      const s0 = r.int(1, 2 ** n - 1)
      const seq = [s0]
      while (!seq.includes(step(seq.at(-1)))) seq.push(step(seq.at(-1)))
      if (step(seq.at(-1)) !== s0 || seq.length < 5) continue
      const cnt = r.int(seq.length + 1, 40)
      const ask = r.pick(['len', 'val', 'ones'])
      const end = seq[cnt % seq.length]
      const outOnes = sum(seq.map((x) => x & 1))
      const W = 70
      const x0 = 120
      const cx = (b) => x0 + (n - 1 - b) * W + 27
      const [g, gx] = gate(type, 0, 0)
      const mid = 150
      // feedback gate drawn below, output going left and up into the first stage
      const fig = rawFig(x0 + n * W + 50, 210, `${n}-bit shift register with a feedback gate`, [
        ...range(0, n - 1).map((z) => { const b = n - 1 - z; return `<rect x="${x0 + z * W}" y="40" width="54" height="50"/>${T(x0 + z * W + 27, 70, `Q${b}`)}${z < n - 1 ? `<line x1="${x0 + z * W + 54}" y1="65" x2="${x0 + (z + 1) * W}" y2="65" marker-end="url(#ah)"/>` : `<line x1="${x0 + z * W + 54}" y1="65" x2="${x0 + z * W + 86}" y2="65" marker-end="url(#ah)"/>`}` }),
        `<g transform="translate(${x0 - 12},${mid}) scale(-1,1)">${g}</g>`,
        ln(cx(i), 90, cx(i), mid - 10, x0 - 8 , mid - 10), ln(cx(j), 90, cx(j), mid + 10, x0 - 8, mid + 10),
        `<path d="M${x0 - 12 - gx},${mid} H40 V65 H${x0 - 1}" marker-end="url(#ah)"/>`,
        T(x0 - 32, mid + 42, type, 'font-size="14"'),
      ].join('\n'))
      const name = range(0, n - 1).map((z) => `Q_${n - 1 - z}`).join('')
      return {
        t: `The figure shows ${n === 5 ? 'a 5' : `a ${n}`}-bit shift register that shifts one position to the right on every clock pulse. The bit that enters $Q_${n - 1}$ is $Q_${i}$ ${type} $Q_${j}$, computed from the contents before the pulse. The initial contents are $${name} = ${bin(s0, n)}$. ${{ len: 'The smallest number of clock pulses (at least one) after which the register again holds its initial contents is ______.', val: `After ${cnt} clock pulses, the contents of the register, read as an unsigned binary number with $Q_${n - 1}$ as the most significant bit, have the decimal value ______.`, ones: `The register is used as a pattern generator whose output is $Q_0$. During one full period of the output, starting from the initial contents and taking $Q_0$ once per clock period, the number of 1s is ______.` }[ask]}`,
        fig,
        nat: { len: seq.length, val: end, ones: outOnes }[ask],
        ap: 'Write the contents after each pulse until the first word comes back. The length of that cycle answers questions about any number of pulses.',
        con: ['Shift register', 'Linear feedback', 'Period of a state sequence'],
        an: { kind: 'table', cols: ['pulse', 'contents', 'next bit in'], rows: seq.slice(0, 16).map((x, z) => [z, bin(x, n), fb((x >> i) & 1, (x >> j) & 1)]) },
        st: [
          ['Rule for one pulse', `New $Q_${n - 1} = Q_${i}$ ${type} $Q_${j}$; every other bit takes the value of its left neighbour.`],
          ['List the contents', `${seq.concat(s0).map((x) => bin(x, n)).join(' → ')}`],
          ['Length of the cycle', `The first word returns after **${seq.length}** pulses.`],
          ...(ask === 'val' ? [['Reduce the pulse count', `$${cnt} \\bmod ${seq.length} = ${cnt % seq.length}$, so the contents are the word ${cnt % seq.length} step${cnt % seq.length === 1 ? '' : 's'} after the first: ${bin(end, n)} = **${end}**.`]] : ask === 'ones' ? [['Count the 1s in the last column', `$Q_0$ takes the values ${seq.map((x) => x & 1).join('')} over the ${seq.length} words: **${outOnes}** ones.`]] : []),
        ],
        pit: ['The feedback bit is computed from the old contents, before the shift.'],
        chk: () => { const a = [...bin(s0, n)].map(Number); const f = [...a]; let c = 0; let one = 0; const st = () => { const nb = fb(a[n - 1 - i], a[n - 1 - j]); a.pop(); a.unshift(nb) }; if (ask === 'val') { for (let z = 0; z < cnt; z++) st(); return parseInt(a.join(''), 2) } do { one += a[n - 1]; st(); c++ } while (a.join() !== f.join()); return ask === 'len' ? c : one },
      }
    }
  },
})
F({
  id: 'dl-mod-cascade', tpl: 'dl.ffcount', s, tp: 'sequential', m: 2, w: 1, tags: ['counters', 'ripple-counter', 'counter-design'], basis: ['cse-2014-2-cs-7', 'cse-2015-2-cs-7', 'cse-2016-1-cs-8'],
  gen(r) {
    const n = r.pick([4, 4, 5])
    const bits = r.sample(range(0, n - 1), r.int(2, 3)).sort((a, b) => b - a)
    const v = sum(bits.map((b) => 2 ** b))
    const sync = r.bool()
    const mod = v + (sync ? 1 : 0)
    const kind = r.pick(['Johnson', 'ring', 'binary'])
    const m = r.int(3, 5)
    const m2 = { Johnson: 2 * m, ring: m, binary: 2 ** m }[kind]
    const out = r.pick([2, 3, 4, 5, 8, 10])
    const f = out * mod * m2
    const ask = r.pick(['f', 'mod', 'f'])
    const name = { Johnson: 'Johnson (twisted ring) counter', ring: 'ring counter with one circulating 1', binary: 'binary counter that uses all its states' }[kind]
    return {
      t: `A ${n}-bit binary up-counter has outputs $Q_{${n - 1}}\\ldots Q_0$ and an active-low clear input that is ${sync ? 'synchronous: when it is 0, the counter goes to 0 at the next clock pulse instead of counting' : 'asynchronous: when it becomes 0, the counter goes to 0 at once, without waiting for the clock'}. The clear input is driven by a NAND gate with inputs $${bits.map((b) => `Q_${b}`).join(', ')}$. The counter starts from 0, and one pulse per full count sequence is taken as the clock of ${m === 8 ? 'an' : 'a'} ${m}-bit ${name}. ${ask === 'f' ? `If the clock of the first counter has a frequency of ${f} kHz, the frequency, in kHz, of the output of the last flip-flop of the second counter is ______.` : `The number of clock pulses of the first counter in one full cycle of the whole arrangement (both counters back to their starting states) is ______.`}${sync ? '' : ' The state that exists only for the moment of clearing is not counted.'}`.replace(/______\. The state that exists only for the moment of clearing is not counted\.$/, '______. (The state that exists only for the moment of clearing is not counted as a state.)'),
      nat: ask === 'f' ? out : mod * m2,
      ap: 'Find the first count at which all the NAND inputs are 1. With an asynchronous clear that count is never held; with a synchronous clear it lasts one full clock period.',
      con: ['Counter with clear', 'Counter modulus', 'Frequency division'],
      st: [
        ['Count that activates the clear', `The NAND output is 0 when $${bits.map((b) => `Q_${b}`).join(' = ')} = 1$. The first such count is $${bits.map((b) => 2 ** b).join(' + ')} = ${v}$.`],
        ['Modulus of the first counter', sync ? `The clear acts at the next pulse, so the count ${v} is held for one period. The states are 0 to ${v}: modulus ${mod}.` : `The clear acts at once, so ${v} is replaced by 0. The states are 0 to ${v - 1}: modulus ${mod}.`],
        ['Modulus of the second counter', { Johnson: `$2 \\times ${m} = ${m2}$ states.`, ring: `${m} flip-flops give ${m} states.`, binary: `$2^{${m}} = ${m2}$ states.` }[kind]],
        ['Combine', ask === 'f' ? `$$\\frac{${f}}{${mod} \\times ${m2}} = ${out} \\text{ kHz}$$` : `$$${mod} \\times ${m2} = ${mod * m2} \\text{ pulses}$$`],
      ],
      pit: ['The synchronous and the asynchronous clear differ by one state for the same NAND gate.'],
      chk: () => { let q = 0; let c = 0; do { c++; if (sync) q = bits.every((b) => (q >> b) & 1) ? 0 : (q + 1) % 2 ** n; else { q = (q + 1) % 2 ** n; if (bits.every((b) => (q >> b) & 1)) q = 0 } } while (q); return ask === 'f' ? f / (c * m2) : c * m2 },
    }
  },
})
F({
  id: 'dl-ff-new', tpl: 'dl.fsm', s, tp: 'sequential', m: 1, w: 0.8, tags: ['flip-flops', 'excitation', 'jk-flip-flop'], basis: ['cse-2026-1-cs-27', 'cse-2015-1-cs-37'],
  gen(r) {
    const N = { 0: () => 0, 1: () => 1, Q: (q) => q, '\\bar{Q}': (q) => 1 - q }
    const V = ['A', 'B', 'Q']
    for (;;) {
      const nx = r.bool(0.6) ? r.shuffle(Object.keys(N)) : range(1, 4).map(() => r.pick(Object.keys(N)))
      if (new Set(nx).size < 3) continue
      const ones = range(0, 7).filter((x) => N[nx[x >> 1]](x & 1))
      const c = covers(ones, primesOf(ones, [], 3), 3)
      const table = tbl(['$A$', '$B$', 'Next state $Q^+$'], nx.map((x, i) => [i >> 1, i & 1, `$${x}$`]))
      const base = { con: ['Characteristic equation', 'Excitation'], an: { kind: 'kmap', variables: ['A', 'B', 'Q'], ones, title: 'K-map of the next state' } }
      if (r.bool(0.6)) {
        if (c.all.length !== 1 || c.terms < 2) continue
        const best = c.all[0]
        const w = slips(r, best, ones, [], 3, (x) => `$Q^+ = ${sop(x, V)}$`, (e, m) => { const x = e ?? m; return `For $A = ${x >> 2}$, $B = ${(x >> 1) & 1}$, $Q = ${x & 1}$ it gives ${e !== undefined ? 1 : 0}, but the table gives ${e !== undefined ? 0 : 1}.` })
        if (new Set(w.map((x) => x[0])).size < 3) continue
        return { ...base, t: `An AB flip-flop has two inputs $A$ and $B$, and behaves at each active clock edge as shown.\n\n${table}\n\nWhich one of the following is its characteristic equation in minimal sum-of-products form?`, mcq: { c: [`$Q^+ = ${sop(best, V)}$`, 'It agrees with all eight combinations of $A$, $B$ and the present state $Q$.'], w }, ap: 'Expand the table to the three variables $A$, $B$ and $Q$, then minimise.', st: [['Expand the table', tbl(['$A$', '$B$', '$Q$', '$Q^+$'], range(0, 7).map((x) => [x >> 2, (x >> 1) & 1, x & 1, ones.includes(x) ? 1 : 0]))], ['Group the 1s', best.map((p) => `- $${lit(p, V)}$ covers rows ${list(p.cells)}`).join('\n'), { groups: groups(best) }], ['Characteristic equation', `$$Q^+ = ${sop(best, V)}$$`]], pit: ['The present state $Q$ is a third variable of the map, not a constant.'] }
      }
      const [from, to] = [r.int(0, 1), r.int(0, 1)]
      const ok = range(0, 3).filter((i) => N[nx[i]](from) === to)
      if (ok.length < 1 || ok.length > 3) continue
      const why = (i) => `With $A = ${i >> 1}$ and $B = ${i & 1}$ the next state is $${nx[i]}$, which is ${N[nx[i]](from)} when $Q = ${from}$.`
      return { ...base, t: `An AB flip-flop has two inputs $A$ and $B$, and behaves at each active clock edge as shown.\n\n${table}\n\nThe present state is $Q = ${from}$ and the next state must be ${to}. Which of the following input combinations achieve(s) this?`, msq: range(0, 3).map((i) => [`$A = ${i >> 1}$, $B = ${i & 1}$`, ok.includes(i), why(i)]), ap: `Put $Q = ${from}$ into each row of the table and keep the rows that give ${to}.`, st: [['Evaluate each row', range(0, 3).map((i) => `- ${why(i)}`).join('\n')], ['Keep the rows that work', `${ok.map((i) => `$AB = ${bin(i, 2)}$`).join(', ')} ${ok.length > 1 ? 'take' : 'takes'} the flip-flop from ${from} to ${to}.`], ['Use in design', `In the excitation table this transition is written ${ok.length === 2 && (ok[0] ^ ok[1]) !== 3 ? "with one don't-care" : `as ${ok.length} allowed combination${ok.length > 1 ? 's' : ''}`}.`]], pit: ['"Hold" and "toggle" rows also produce the transition when the present state suits them.'] }
    }
  },
})

/* ── Timing ── */
F({
  id: 'dl-glitch', tpl: 'dl.gatecirc', s, tp: 'gates', m: 2, w: 1.2, lv: 3, tags: ['gate-delay', 'timing-diagram', 'hazards'], basis: ['cse-2024-1-cs-18', 'cse-2025-2-cs-21', 'cse-2015-1-cs-39'],
  gen(r) {
    const op = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 ^ a ^ b }
    for (;;) {
      const inv = r.int(1, 3)
      const [di, dg, dh] = [r.int(1, 4), r.int(1, 5), r.int(1, 5)]
      const g1 = r.pick(Object.keys(op))
      const g2 = r.pick([null, ...Object.keys(op)])
      const up = r.bool()
      const X = (t) => (t >= 0 ? (up ? 1 : 0) : up ? 0 : 1)
      const B = (t) => { const v = X(t - inv * di); return inv % 2 ? 1 - v : v }
      const G = (t) => op[g1](X(t - dg), B(t - dg))
      const Z = g2 ? (t) => op[g2](X(t - dh), G(t - dh)) : G
      const end = inv * di + dg + dh + 3
      const wave = (f) => range(-1, end).map(f)
      const z = wave(Z)
      if (z[0] !== z.at(-1)) continue
      const off = z.filter((v) => v !== z[0]).length
      if (!off) continue
      const chg = (f) => { const w = wave(f); const o = []; for (let i = 1; i < w.length; i++) if (w[i] !== w[i - 1]) o.push(`${w[i - 1]} to ${w[i]} at ${i - 1} ns`); return `starts at ${w[0]}${o.length ? `; changes ${o.join(', ')}` : '; never changes'}` }
      const bars = (f) => { const w = wave(f).slice(1); const o = []; w.forEach((v, i) => { const l = o.at(-1); if (l && l.label === String(v)) l.end = i + 1; else o.push({ start: i, end: i + 1, label: String(v), tone: v ? 'accent' : 'muted' }) }); return o }
      // figure
      const out = [T(18, 85, 'X'), ln(30, 80, 290, 80), dot(60, 80), ln(60, 80, 60, 130, 90, 130)]
      let x = 90
      for (let i = 0; i < inv; i++) { const [sv, e] = gate('NOT', x, 130); out.push(sv, ln(e, 130, e + 26, 130), T(x + 12, 160, `${di} ns`, 'font-size="13"')); x = e + 26 }
      out.push(ln(x, 130, 268, 130, 268, 100, 290, 100))
      const [sg, eg] = gate(g1, 294, 90)
      out.push(sg, T(312, 128, `${g1}`, 'font-size="13"'), T(312, 144, `${dg} ns`, 'font-size="13"'))
      if (g2) { const [sh, eh] = gate(g2, 404, 80); out.push(ln(eg, 90, 400, 90), dot(60, 80), ln(60, 80, 60, 35, 380, 35, 380, 70, 400, 70), sh, T(422, 118, g2, 'font-size="13"'), T(422, 134, `${dh} ns`, 'font-size="13"'), ln(eh, 80, eh + 30, 80), T(eh + 42, 85, 'Z')) } else out.push(ln(eg, 90, eg + 30, 90), T(eg + 42, 95, 'Z'))
      const fig = rawFig(g2 ? 505 : 400, 175, 'Logic circuit with gate delays', out.join('\n'))
      const all = [[`After the inverter${inv > 1 ? 's' : ''}`, B], ...(g2 ? [[`Output of the ${g1} gate`, G]] : []), ['Output Z', Z]]
      return {
        t: `In the circuit shown, every gate has a pure delay equal to the value written below it: a change at an input appears at the output after exactly that time, and every pulse is passed on, however short. Wires have no delay. The input $X$ has been ${up ? 0 : 1} for a long time and changes to ${up ? 1 : 0} at time 0, after which it stays there. The output $Z$ is ${z[0]} long before and long after this change. The total time, in ns, for which $Z$ is ${1 - z[0]} is ______.`,
        fig,
        nat: off,
        ap: 'Draw the waveform of each wire from left to right. A gate output at time $t$ depends on its inputs at time $t$ minus the gate delay.',
        con: ['Propagation delay', 'Static hazard', 'Timing diagram'],
        an: { kind: 'gantt', unit: 'ns', lanes: [['X', X], ...all.map(([a, f]) => [a.replace('Output of the ', '').replace('Output ', ''), f])].map(([label, f]) => ({ label, bars: bars(f) })) },
        st: [
          ['Path through the inverters', `${inv} inverter${inv > 1 ? 's' : ''} of ${di} ns delay the change by $${inv} \\times ${di} = ${inv * di}$ ns${inv % 2 ? ' and invert the signal' : '; the signal is not inverted, since the number is even'}. This wire ${chg(B)}.`],
          [`The ${g1} gate`, `Its two inputs see the change at different times, 0 ns and ${inv * di} ns. After a delay of ${dg} ns its output ${chg(G)}.`],
          ...(g2 ? [[`The ${g2} gate`, `It combines $X$ directly with the output above, with a delay of ${dh} ns. $Z$ ${chg(Z)}.`]] : []),
          ['Length of the pulse', `$Z$ is ${1 - z[0]} for a total of **${off}** ns.`],
        ],
        pit: ['Without delays $Z$ would never move. The pulse exists only because the two paths have different lengths.', 'The delay of the last gate shifts the pulse in time but does not change its length.'],
        chk: () => {
          // Edge lists instead of sampling.
          const T1 = (ev, d) => ({ v0: ev.v0, t: ev.t.map((q) => q + d) })
          const at = (ev, t) => ev.v0 ^ (ev.t.filter((q) => q <= t).length & 1)
          const comb = (f, a, b) => { const ts = [...new Set([...a.t, ...b.t])].sort((p, q) => p - q); const o = { v0: f(a.v0, b.v0), t: [] }; let cur = o.v0; for (const t of ts) { const v = f(at(a, t), at(b, t)); if (v !== cur) { o.t.push(t); cur = v } } return o }
          const x0 = { v0: up ? 0 : 1, t: [0] }
          let b = x0
          for (let i = 0; i < inv; i++) b = { v0: 1 - b.v0, t: b.t.map((q) => q + di) }
          let o = T1(comb(op[g1], x0, b), dg)
          if (g2) o = T1(comb(op[g2], x0, o), dh)
          let tot = 0
          for (let i = 0; i < o.t.length; i += 2) tot += o.t[i + 1] - o.t[i]
          return tot
        },
      }
    }
  },
})
F({
  id: 'dl-skew', tpl: 'dl.seqtrace', s, tp: 'sequential', m: 2, w: 0.8, lv: 3, tags: ['setup-time', 'max-clock-frequency', 'timing'], basis: ['cse-2015-3-cs-52', 'cse-2017-1-cs-33'],
  gen(r) {
    for (;;) {
      const [q, su, h] = [r.int(2, 5), r.int(1, 4), r.int(1, 4)]
      const [m1, M2] = [r.int(1, 4), r.int(5, 14)]
      const M1 = m1 + r.int(3, 9)
      const d = r.int(1, 4)
      const Ta = q + M1 + su - d
      const Tb = q + M2 + su + d
      const slack = q + m1 - h
      const ask = r.pick(['T', 'T', 'skew', 'buf'])
      const intro = `Two flip-flops FF1 and FF2 are driven from the same clock source, but the clock edge reaches FF2 `
      const ffs = `Each flip-flop has a clock-to-output delay of ${q} ns, a setup time of ${su} ns and a hold time of ${h} ns.`
      const base = { con: ['Clock skew', 'Setup time', 'Hold time'] }
      if (ask === 'T') {
        if (slack < d || Ta < 3) continue
        const T0 = Math.max(Ta, Tb)
        return {
          ...base,
          t: `${intro}${d} ns later than FF1. ${ffs} The combinational logic from FF1 to FF2 has a delay between ${m1} ns and ${M1} ns, and the logic from FF2 to FF1 has a delay of ${M2} ns. The minimum clock period, in ns, for correct operation is ______.`,
          nat: T0,
          ap: 'Write one setup condition per path. A late clock at the receiving flip-flop gives that path extra time; a late clock at the sending one takes time away.',
          st: [
            ['Path FF1 to FF2', `The data leaves at 0 and is captured at $T + ${d}$: $${q} + ${M1} + ${su} \\le T + ${d}$, so $T \\ge ${Ta}$ ns.`],
            ['Path FF2 to FF1', `The data leaves at ${d} ns and is captured at $T$: $${d} + ${q} + ${M2} + ${su} \\le T$, so $T \\ge ${Tb}$ ns.`],
            ['Check the hold condition', `The fastest change at FF2 comes at $${q} + ${m1} = ${q + m1}$ ns. It must not come before $${d} + ${h} = ${d + h}$ ns, which is met. The hold condition does not involve $T$.`],
            ['Take the larger bound', `$$T_{\\min} = \\max(${Ta}, ${Tb}) = ${T0} \\text{ ns}$$`],
          ],
          pit: ['The skew helps one path and hurts the other, so it cannot simply be added to or left out of both.'],
          chk: () => { for (let T1 = 1; ; T1++) if (q + M1 + su <= T1 + d && d + q + M2 + su <= T1) return T1 },
        }
      }
      if (ask === 'skew') {
        if (slack < 1) continue
        return {
          ...base,
          t: `${intro}$\\delta$ ns later than FF1. ${ffs} Data travels from FF1 to FF2 through logic with a minimum delay of ${m1} ns and a maximum delay of ${M1} ns. The clock period is long enough for every setup condition. The largest value of $\\delta$, in ns, for which FF2 always captures correct data is ______.`,
          nat: slack,
          ap: 'A late clock at FF2 endangers the hold condition: new data from FF1 may arrive before FF2 has safely captured the old data. Use the fastest path.',
          st: [
            ['When does the data at FF2 change?', `At the earliest $${q} + ${m1} = ${q + m1}$ ns after the edge at FF1.`],
            ['How long must the old data stay?', `Until ${h} ns after the edge at FF2, that is, until $\\delta + ${h}$ ns.`],
            ['Solve for the skew', `$$\\delta + ${h} \\le ${q + m1} \\;\\Rightarrow\\; \\delta \\le ${slack} \\text{ ns}$$`],
          ],
          pit: [`Using the maximum logic delay (${M1} ns) is the setup check. The hold check needs the minimum delay.`, 'A slower clock cannot repair a hold violation, because the period does not appear in the condition.'],
          chk: () => { let x = 0; while (q + m1 >= x + 1 + h) x++; return x },
        }
      }
      const D = slack + r.int(1, 5)
      const need = D + h - q - m1
      return {
        ...base,
        t: `${intro}${D} ns later than FF1. ${ffs} The logic from FF1 to FF2 has a minimum delay of ${m1} ns and a maximum delay of ${M1} ns. To avoid a hold violation at FF2, a buffer with a fixed delay is inserted in series with this logic. With the smallest sufficient buffer in place, the minimum clock period, in ns, that satisfies the setup condition of the path from FF1 to FF2 is ______.`,
        nat: q + M1 + need + su - D,
        ap: 'First size the buffer from the hold condition, using the fastest path. Then check the setup condition with the slowest path, the buffer and the skew.',
        st: [
          ['Hold condition', `$${q} + ${m1} + b \\ge ${D} + ${h}$, so the buffer needs $b = ${need}$ ns.`],
          ['Setup condition', `$${q} + ${M1} + ${need} + ${su} \\le T + ${D}$`],
          ['Solve for the period', `$$T \\ge ${q + M1 + need + su} - ${D} = ${q + M1 + need + su - D} \\text{ ns}$$`],
        ],
        pit: ['The buffer slows the slowest path as well, so it must be added in the setup condition.'],
        chk: () => { let b = 0; while (q + m1 + b < D + h) b++; let t = 0; while (q + M1 + b + su > t + D) t++; return t },
      }
    }
  },
})

/* ── Floating point ── */
F({
  id: 'dl-minifloat', tpl: 'dl.ieee', s, tp: 'floating', m: 2, w: 1.5, lv: 3, tags: ['floating-point', 'ieee-754', 'normalization'], basis: ['cse-2017-2-cs-12', 'cse-2014-2-cs-45', 'cse-2021-2-cs-4'],
  gen(r) {
    for (;;) {
      const e = r.pick([3, 4, 5])
      const f = r.int(3, 6)
      const B = 2 ** (e - 1) - 1
      const w = 1 + e + f
      const val = (p) => { const E = (p >> f) & (2 ** e - 1); const m = p & (2 ** f - 1); return E === 0 ? (m / 2 ** f) * 2 ** (1 - B) : E === 2 ** e - 1 ? null : (1 + m / 2 ** f) * 2 ** (E - B) }
      const pats = () => range(0, 2 ** (e + f) - 1).map(val).filter((x) => x !== null)
      const intro = `A ${w}-bit floating-point format follows the rules of IEEE 754. It has 1 sign bit, ${e} exponent bits with a bias of ${B}, and ${f} fraction bits. An all-0 exponent field is used for zero and denormalised (subnormal) numbers, and an all-1 exponent field for infinity and NaN.`.replace('A 8', 'An 8').replace('A 11', 'An 11')
      const an = { kind: 'bits', rows: [{ label: `${w} bits`, fields: [{ bits: 'x', label: 'sign', tone: 'cat1' }, { bits: 'x'.repeat(e), label: `exponent ${e}`, tone: 'cat2' }, { bits: 'x'.repeat(f), label: `fraction ${f}`, tone: 'cat3' }] }] }
      const o = (t, nat, ap, st, pit, chk) => ({ t: `${intro} ${t}`, nat, ap, st, pit: [pit], chk, an, con: ['IEEE 754 encoding', 'Denormalised numbers', 'Bias'] })
      const v = r.pick(['max', 'count', 'gap', 'dec', 'between', 'sub'])
      const emax = 2 ** e - 2 - B
      if (v === 'max') { const x = (2 - 2 ** -f) * 2 ** emax; if (!Number.isInteger(x)) continue; return o('The largest finite number that can be represented is ______.', x, 'Use the largest exponent field that is not all 1s, with a fraction of all 1s.', [['Largest exponent', `The field ${k(bin(2 ** e - 2, e))} = ${2 ** e - 2} gives the true exponent $${2 ** e - 2} - ${B} = ${emax}$.`], ['Largest significand', `$1.${'1'.repeat(f)}_2 = 2 - 2^{-${f}}$`], ['Value', `$$(2 - 2^{-${f}}) \\times 2^{${emax}} = 2^{${emax + 1}} - 2^{${emax - f}} = ${x}$$`]], 'The all-1 exponent is reserved, so the exponent field cannot be ' + bin(2 ** e - 1, e) + '.', () => Math.max(...pats())) }
      if (v === 'count') { const x = (2 ** e - 1) * 2 ** f - 1; const nm = (2 ** e - 2) * 2 ** f; return o('The number of distinct positive finite values that can be represented is ______.', x, 'Count the bit patterns with sign 0 whose exponent field is not all 1s, and leave out zero.', [['Normalised values', `The exponent field can be 1 to ${2 ** e - 2}: $${2 ** e - 2} \\times 2^{${f}} = ${nm}$ values.`], ['Denormalised values', `Exponent field 0 with a non-zero fraction: $2^{${f}} - 1 = ${2 ** f - 1}$ values.`], ['Total', `$${nm} + ${2 ** f - 1} = ${x}$`]], 'Denormalised numbers are positive values too; only the all-0 pattern is zero.', () => new Set(pats().filter((q) => q > 0)).size) }
      if (v === 'gap') { const E = r.int(Math.max(1, f - 1), emax); if (f > emax + 1 || E > emax || E < f) continue; const lo = 2 ** E; const x = lo + r.int(1, 2 ** f - 2) * 2 ** (E - f); return o(`The number ${x} is represented exactly. The difference between the next larger representable number and ${x} is ______.`, 2 ** (E - f), 'Between two powers of two the representable numbers are equally spaced. The spacing is the weight of the last fraction bit.', [['Locate the number', `$2^{${E}} = ${lo} \\le ${x} < ${2 * lo} = 2^{${E + 1}}$, so the true exponent is ${E}.`], ['Weight of the last fraction bit', `$2^{-${f}} \\times 2^{${E}} = 2^{${E - f}}$`], ['Spacing', `The next number is $${x} + ${2 ** (E - f)} = ${x + 2 ** (E - f)}$, so the difference is **${2 ** (E - f)}**.`]], 'The gap is not constant: it doubles at every power of two.', () => { const p = pats(); return p[p.indexOf(x) + 1] - x }) }
      if (v === 'between') { const [a, b] = [r.int(1 - B, 0), r.int(1, emax)]; const n = (b - a) * 2 ** f; const p2 = (q) => (q < 0 ? `2^{${q}}` : `2^{${q}}`); return o(`The number of representable values $x$ with $${p2(a)} \\le x < ${p2(b)}$ is ______.`, n, 'Every interval from one power of two to the next holds the same number of normalised values, one for each fraction.', [['One interval', `Between $2^{j}$ and $2^{j+1}$ the exponent field is fixed and the ${f} fraction bits are free: $2^{${f}} = ${2 ** f}$ values.`], ['Number of intervals', `From $2^{${a}}$ to $2^{${b}}$ there are $${b} - (${a}) = ${b - a}$ intervals. All these exponents lie in the normalised range $${1 - B}$ to $${emax}$.`], ['Total', `$${b - a} \\times ${2 ** f} = ${n}$. The end $2^{${b}}$ is not included.`]], 'The intervals get longer, but each holds the same number of values.', () => pats().filter((q) => q >= 2 ** a && q < 2 ** b).length) }
      if (v === 'sub') { const m = r.int(2, 2 ** f - 1); const x = (m / 2 ** f) * 2 ** (1 - B); const scale = 2 ** (B - 1 + f); return o(`The bit pattern ${k(`0 ${'0'.repeat(e)} ${bin(m, f)}`)} represents a value $v$, and $u$ is the smallest positive normalised number. The value of $u / v$ is ______.`, { v: 2 ** f / m, dp: 2 }, 'With an all-0 exponent field there is no hidden 1 and the true exponent is $1 - \\text{bias}$, the same as for the smallest normalised numbers.', [['Decode v', `$v = 0.${bin(m, f)}_2 \\times 2^{1 - ${B}} = \\dfrac{${m}}{${2 ** f}} \\times 2^{${1 - B}}$`], ['Smallest normalised number', `Exponent field 1, fraction 0: $u = 1.0 \\times 2^{1 - ${B}} = 2^{${1 - B}}$`], ['Ratio', `$$\\frac{u}{v} = \\frac{${2 ** f}}{${m}} = ${fx(2 ** f / m, 3)}$$`]], `A denormalised number uses the exponent $1 - ${B} = ${1 - B}$, not $0 - ${B} = ${-B}$.`, () => (val(2 ** f) * scale) / (x * scale)) }
      const E = r.int(1, 2 ** e - 2)
      const m = r.int(1, 2 ** f - 1)
      const x = val(E * 2 ** f + m)
      if (x * 100 !== Math.round(x * 100) || x > 5000) continue
      const neg = r.bool()
      return o(`The decimal value of the bit pattern ${k(`${neg ? 1 : 0} ${bin(E, e)} ${bin(m, f)}`)} (sign, exponent, fraction) is ______.`, { v: neg ? -x : x, dp: 2 }, 'Value $= (-1)^s \\times 1.f \\times 2^{E - \\text{bias}}$ for an exponent field that is neither all 0s nor all 1s.', [['Exponent', `$(${bin(E, e)})_2 = ${E}$, true exponent $${E} - ${B} = ${E - B}$`], ['Significand', `$1.${bin(m, f)}_2 = ${1 + m / 2 ** f}$`], ['Value', `$$${neg ? '-' : ''}${1 + m / 2 ** f} \\times 2^{${E - B}} = ${neg ? -x : x}$$`]], `The bias is ${B} here, not 127.`, () => (neg ? -1 : 1) * (2 ** f + m) * 2 ** (E - B - f))
    }
  },
})
F({
  id: 'dl-ieee-round', tpl: 'dl.ieee', s, tp: 'floating', m: 2, w: 1, lv: 3, tags: ['ieee-754', 'rounding-error', 'precision-loss'], basis: ['cse-2012-cs-7', 'cse-2020-cs-29', 'cse-2024-2-cs-4'],
  gen(r) {
    const fr = Math.fround
    const p = r.int(24, 28)
    const u = 2 ** (p - 23)
    const rule = 'Numbers are stored in the IEEE 754 single precision format (23 fraction bits), and the result of every addition is rounded to the nearest representable number; a tie goes to the number whose last fraction bit is 0.'
    const m = r.int(0, 6)
    const X = 2 ** p + m * u
    const Xs = m ? `2^{${p}} + ${m * u}` : `2^{${p}}`
    const base = { con: ['Rounding to nearest even', 'Spacing of floats', 'Loss of precision'] }
    const v = r.pick(['assoc', 'assoc', 'min', 'loop'])
    const sp = ['Spacing near X', `$X = ${Xs}$ lies between $2^{${p}}$ and $2^{${p + 1}}$, so neighbouring representable numbers are $2^{${p} - 23} = ${u}$ apart.`]
    if (v === 'min') {
      let y = 1
      while (fr(X + y) === X) y++
      return { ...base, t: `${rule} Let $X = ${Xs}$, which is stored exactly. The smallest positive integer $Y$ for which the computed value of $X + Y$ is different from $X$ is ______.`, nat: y, ap: 'Find the gap between neighbouring numbers near $X$. Adding less than half a gap changes nothing; exactly half a gap is a tie.', st: [sp, ['Half a gap', `$X + ${u / 2}$ is exactly halfway between $X$ and $X + ${u}$.`], ['Break the tie', m % 2 ? `The last fraction bit of $X$ is 1 (since $${m * u} / ${u} = ${m}$ is odd), so the tie goes up to $X + ${u}$. The sum already changes at $Y = ${y}$.` : `The last fraction bit of $X$ is 0${m ? ` (since $${m * u} / ${u} = ${m}$ is even)` : ''}, so the tie goes back to $X$. The smallest $Y$ that changes the sum is $${u / 2} + 1 = ${y}$.`]], pit: ['Rounding a tie always up is not the IEEE default: ties go to the even last bit.'], chk: () => (m % 2 ? u / 2 : u / 2 + 1) }
    }
    if (v === 'loop') {
      const n = r.pick([10, 20, 50, 100])
      const y = r.int(1, u - 1)
      let S = X
      for (let i = 0; i < n; i++) S = fr(S + y)
      const back = S - X
      return { ...base, t: `${rule} A variable $S$ is set to $X = ${Xs}$, which is stored exactly, and then $S = S + ${y}$ is executed ${n} times. The value of the final $S$ minus $X$ is ______.`, nat: back, ap: 'Look at one addition: the exact sum is rounded to a multiple of the gap. The same thing then happens again and again.', st: [sp, ['One addition', y * 2 < u ? `$${y}$ is less than half of ${u}, so the sum is rounded back to the old value of $S$.` : y * 2 > u ? `$${y}$ is more than half of ${u}, so the sum is rounded up by a whole gap of ${u}.` : `$${y}$ is exactly half of ${u}: a tie. It goes to the neighbour with an even last bit.${m % 2 ? ` $X$ has an odd last bit, so the first addition moves $S$ up by ${u} to an even one. After that every tie stays where it is.` : ' $X$ has an even last bit, so $S$ does not move.'}`], ['Repeat', back === 0 ? `$S$ never changes, whatever the number of additions, so the difference is **0**.` : back === u ? `Only the first addition changes $S$, so the difference is **${u}**.` : `Each of the ${n} additions adds ${u}: the difference is $${n} \\times ${u} = ${back}$.`]], pit: [`The exact answer would be ${n * y}. Rounding errors do not cancel here; they all go the same way.`], chk: () => { const T1 = new Float32Array(1); T1[0] = X; for (let i = 0; i < n; i++) T1[0] += y; return T1[0] - X } }
    }
    const y = r.int(1, 3 * u)
    const a = fr(fr(X + y) - 2 ** p)
    const ex = m * u + y
    const lo = Math.floor(y / u)
    const rem = y % u
    return {
      ...base,
      t: `${rule} Let $X = ${Xs}$, $Y = ${y}$ and $Z = -2^{${p}}$; all three are stored exactly. The computed value of $(X + Y) + Z$ is ______.`,
      nat: a,
      ap: 'Find the gap between neighbouring numbers near $X$, round $X + Y$ to a multiple of it, then add $Z$ exactly.',
      st: [
        sp,
        ['Round X + Y', `The exact sum is $2^{${p}} + ${ex}$. ${rem === 0 ? `Since ${ex} is a multiple of ${u}, no rounding is needed.` : rem * 2 === u ? `${ex} is exactly halfway between ${(m + lo) * u} and ${(m + lo + 1) * u}. The multiple with an even factor wins: ${a}.` : `${ex} lies between ${(m + lo) * u} and ${(m + lo + 1) * u} and is closer to ${a}.`}`],
        ['Add Z', `$(2^{${p}} + ${a}) - 2^{${p}} = ${a}$. This step is exact.`],
        ['Compare with the other order', `$Y + Z$ is computed ${fr(y - 2 ** p) === y - 2 ** p ? 'exactly' : 'with rounding'}, and $X + (Y + Z)$ gives ${fr(X + fr(y - 2 ** p))}${fr(X + fr(y - 2 ** p)) === a ? ', the same value here' : `, not ${a}. Floating-point addition is not associative`}.`],
      ],
      pit: [`The exact answer ${ex} is right only when no bits are lost in $X + Y$.`],
      chk: () => { const t = new Float32Array([X, y, -(2 ** p), 0]); t[3] = t[0] + t[1]; t[3] += t[2]; return t[3] },
    }
  },
})
pool({
  id: 'dl-pool-float', tpl: 'dl.ieee', s, tp: 'floating', m: 1, w: 1, tags: ['ieee-754', 'single-precision', 'floating-point'], basis: ['cse-2024-2-cs-4', 'cse-2020-cs-29', 'cse-2017-2-cs-12'],
  idea: 'Think of the three fields of an IEEE 754 single precision number: which exponent patterns are reserved, and how the spacing of the numbers depends on the exponent.',
  stem: 'Consider the IEEE 754 single precision (32-bit) floating-point format. Which of the following statements is/are TRUE?',
  items: [
    ['There are two bit patterns that represent zero.', true, 'With exponent and fraction all 0, the sign bit can be 0 or 1.'],
    ['An exponent field of all 1s with a zero fraction represents infinity.', true, 'With a non-zero fraction the same exponent field represents NaN.'],
    ['A denormalised number has a hidden leading 1 in its significand.', false, 'With an all-0 exponent field the hidden bit is 0.'],
    ['Every 32-bit signed integer can be represented exactly.', false, 'The significand has 24 bits. For example, $2^{24} + 1$ cannot be represented.'],
    ['Every integer from 0 to $2^{24}$ can be represented exactly.', true, 'Up to $2^{24}$ the spacing between neighbouring numbers is at most 1.'],
    ['The decimal number 0.1 can be represented exactly.', false, 'Its binary expansion repeats for ever, so it must be rounded.'],
    ['The decimal number 0.375 can be represented exactly.', true, '$0.375 = 1.1_2 \\times 2^{-2}$, which needs only one fraction bit.'],
    ['For two positive finite numbers, comparing their bit patterns as unsigned integers gives the same order as comparing their values.', true, 'The exponent is stored in biased form above the fraction, so a larger value has a larger pattern.'],
    ['There are as many representable numbers from 1 up to (not including) 2 as there are from 2 up to (not including) 4.', true, 'In both intervals the exponent is fixed and the 23 fraction bits are free: $2^{23}$ values.'],
    ['The largest true exponent of a normalised number is 128.', false, 'The field value 255 is reserved, so the largest is $254 - 127 = 127$.'],
    ['The smallest true exponent of a normalised number is $-126$.', true, 'The smallest field value for a normalised number is 1, and $1 - 127 = -126$.'],
    ['Addition of floating-point numbers in this format is always associative.', false, 'Rounding after each step can give different results for $(a + b) + c$ and $a + (b + c)$.'],
    ['NaN compares equal to itself.', false, 'Every equality comparison that involves NaN is false.'],
    ['Multiplying a normalised number by 2, when the result does not overflow, changes only the exponent field.', true, 'The significand stays the same and the exponent grows by 1.'],
  ],
})
