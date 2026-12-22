/* Theory of Computation, part 2: context-free classes, closure, decidability,
   grammars, regular expressions, counting, pushdown automata, countability.
   Keys come from predicates, grammars and machines; chk() tries the strings. */
import { F, pool, R, k, tbl, range, sum, C, rawFig, T } from '../lib.mjs'
import { show, need, words, ofLen, acc, minim, canon, same, prod, shortest, witness, countLen, levels, mnBrute, rx, js, tx, cnt, K, SIGS, sigTx, star, minTable, dfaFig, dScene, NAMES, rdfa, drawn, gTx, mapG, blocks, CP, elim, genG, access, cap } from './toc.mjs'
const s = 'toc'
const and = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const many = (n, c) => `${n} ${c}${n === 1 ? '' : "'s"}`
const rev = (w) => [...w].reverse().join('')
const vars = (n) => ['i', 'j', 'k', '\\ell'].slice(0, n)
/** Four options with a mix of true and false ones; items [text, bool, why]. */
function four(r, items, nT = r.pick([1, 2, 2, 3])) {
  const yes = r.shuffle(items.filter((x) => x[1]))
  const no = r.shuffle(items.filter((x) => !x[1]))
  const t = Math.max(1, 4 - no.length, Math.min(nT, yes.length))
  need(yes.length >= t, 'redraw')
  return r.shuffle([...yes.slice(0, t), ...no.slice(0, 4 - t)])
}

/* ── Exponent languages a^i b^j c^k d^l with linear relations ──
   Class: R regular, D deterministic context-free, C context-free but not
   deterministic, U union whose determinism we never ask about, N not context-free. */
const term = (c, v) => `${c === 1 ? '' : c}${v}`
/** One linear relation: coefficients of i, j, k, l compared with 0. */
function lin(co, op = '=') {
  const V = vars(co.length)
  const L = co.map((c, i) => (c > 0 ? term(c, V[i]) : 0)).filter(Boolean).join(' + ')
  const Rr = co.map((c, i) => (c < 0 ? term(-c, V[i]) : 0)).filter(Boolean).join(' + ')
  const f = (v) => sum(co.map((c, i) => c * v[i]))
  const cmp = { '=': (x) => x === 0, '\\ne': (x) => x !== 0, '<': (x) => x < 0, '\\ge': (x) => x >= 0 }[op]
  const lt = (g) => and(co.map((c, i) => (g(c) ? `$${'abcd'[i]}$` : 0)).filter(Boolean))
  return { t: `$${L} ${op} ${Rr}$`, p: (v) => cmp(f(v)), c: 'D', why: `One stack used as a counter is enough: symbols ${lt((c) => c > 0)} add to it, ${lt((c) => c < 0)} subtract from it, and the finite control remembers the sign. The machine never guesses.` }
}
const pr = (n, x, y, p, q, op) => lin(range(0, n - 1).map((i) => (i === x ? p : i === y ? -q : 0)), op)
const SHAPE = {
  after: { v: [[0, 1], [2, 3]], c: 'D', or: 'D' }, nest: { v: [[0, 3], [1, 2]], c: 'D', or: 'D' }, cross: { v: [[0, 2], [1, 3]], c: 'N', or: 'U' },
  s1: { v: [[0, 1], [1, 2]], c: 'N', or: 'C' }, s2: { v: [[0, 1], [0, 2]], c: 'N', or: 'C' }, s3: { v: [[0, 2], [1, 2]], c: 'N', or: 'C' },
}
const WHY = {
  after: 'The two comparisons come one after the other. The stack is used for the first pair, emptied, and then used again for the second pair.',
  nest: 'The pairs are nested: push the first two blocks, then the last two blocks meet the stack in the right order.',
  cross: 'The pairs cross each other. When the third block arrives, the count of the second block lies on top of the count that is needed. The pumping lemma for context-free languages shows that no other method works.',
  share: 'Three blocks depend on each other. After the first comparison the stack is used up and nothing is left for the second one. The pumping lemma for context-free languages confirms it.',
  orShare: 'A nondeterministic machine guesses which equality to check, so the language is context-free. A deterministic machine cannot delay this choice: if the language were deterministic, its complement would be context-free too, and that complement needs both comparisons at once.',
  orU: 'It is the union of two context-free languages: a nondeterministic machine guesses which equality to check.',
  orD: 'Both comparisons can be done in one left-to-right pass without guessing, and the finite control keeps the two results. Then it accepts if at least one is good.',
}
function pairCond(r, n, sh, op, small) {
  const S = SHAPE[sh]
  const cs = () => r.pick(small ? [[1, 1]] : [[1, 1], [1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [2, 3]])
  const A = pr(n, ...S.v[0], ...cs())
  const B = pr(n, ...S.v[1], ...cs())
  const share = sh[0] === 's'
  return { A, B, sh, t: `${A.t} ${op} ${B.t}`, p: op === 'and' ? (v) => A.p(v) && B.p(v) : (v) => A.p(v) || B.p(v), c: op === 'and' ? S.c : S.or, why: op === 'and' ? WHY[share ? 'share' : sh] : WHY[share ? 'orShare' : sh === 'cross' ? 'orU' : 'orD'], used: [...new Set(S.v.flat())] }
}
const regCond = (r, n) => {
  const V = vars(n)
  const [x, y] = r.sample(range(0, n - 1), 2).sort()
  const m = r.int(2, 4)
  const q = r.int(2, 5)
  return r.pick([
    { t: `$${V[x]} + ${V[y]}$ is divisible by $${m}$`, p: (v) => (v[x] + v[y]) % m === 0, why: `Only the remainder of a count modulo ${m} matters. A finite automaton can keep it, so the language is regular, and every regular language is deterministic context-free.` },
    { t: `$${V[x]}$ and $${V[y]}$ leave the same remainder when divided by $${m}$`, p: (v) => (v[x] - v[y]) % m === 0, why: `A finite automaton can keep both remainders modulo ${m}. The language is regular, and so also deterministic context-free.` },
    { t: `the product $${V[x]} \\times ${V[y]}$ is even`, p: (v) => (v[x] * v[y]) % 2 === 0, why: 'The product is even when at least one factor is even, and a finite automaton can keep parities. The language is regular.' },
    { t: `$${V.join(' + ')} \\le ${q}$`, p: (v) => sum(v) <= q, why: 'Only finitely many strings satisfy this, and every finite language is regular.' },
    { t: `$${V[x]} \\ge ${q}$ and $${V[y]} \\le ${m}$`, p: (v) => v[x] >= q && v[y] <= m, why: 'Each count is compared with a constant, so a finite automaton can do it. The language is regular.' },
  ].map((o) => ({ ...o, c: 'R' })))
}
const linCond = (r, n) => {
  for (;;) {
    const co = range(1, n).map(() => r.pick([-2, -1, -1, 1, 1, 2, 0]))
    if (!co.some((c) => c > 0) || !co.some((c) => c < 0) || co.filter(Boolean).length < Math.min(3, n)) continue
    return lin(co, r.pick(['=', '=', '=', '\\ge', '<', '\\ne']))
  }
}
/** The CFL pumping lemma tried on one string: true when no split survives. */
function noPump(z, inL, p) {
  need(inL(z), `pump word ${z} is not in the language`)
  for (let a = 0; a < z.length; a++) for (let e = a + 1; e <= Math.min(z.length, a + p); e++) for (let b = a; b <= e; b++) for (let c = b; c <= e; c++) {
    if (b - a + (e - c) === 0) continue
    const [v, m, x] = [z.slice(a, b), z.slice(b, c), z.slice(c, e)]
    if ([0, 2, 3, 4, 5, 6, 7].every((i) => inL(z.slice(0, a) + v.repeat(i) + m + x.repeat(i) + z.slice(e)))) return false
  }
  return true
}
const expWord = (v) => v.map((n, i) => 'abcd'[i].repeat(n)).join('')
const pumpCond = (o, n) => {
  if (o.c !== 'N') return true
  // First vector with every used block at least 3 long.
  for (const v of vecs(o.used.length, 3, 36)) { const w = range(0, n - 1).map((i) => (o.used.includes(i) ? v[o.used.indexOf(i)] : 0)); if (o.p(w)) return noPump(expWord(w), (x) => { const b = blocks(x, 'abcd'.slice(0, n)); return !!b && o.p(b) }, 3) }
  return false
}
function* vecs(n, lo, hi) { if (!n) { yield []; return } for (let x = lo; x <= hi; x++) for (const t of vecs(n - 1, lo, hi)) yield [x, ...t] }
const XB = ['cse-2026-2-cs-38', 'cse-2025-1-cs-35', 'cse-2022-cs-38', 'cse-2021-2-cs-41']
F({
  id: 'toc-cfl-exponent-conditions', s, tp: 'cfg', m: 2, w: 1.3, lv: 3, tpl: 'toc.cflclass', tags: ['context-free-languages', 'pumping-lemma', 'dcfl'], basis: XB,
  gen(r) {
    const n = 4
    const ask = r.pick(['cf', 'cf', 'dcf', 'not'])
    const A = [linCond(r, n), linCond(r, n), regCond(r, n), pairCond(r, n, r.pick(['after', 'nest']), 'and'), pairCond(r, n, 'cross', 'and'), pairCond(r, n, r.pick(['s1', 's2', 's3']), 'and'), pairCond(r, n, r.pick(['s1', 's2', 's3']), 'or'), ask === 'dcf' ? pairCond(r, n, r.pick(['after', 'nest']), 'or') : pairCond(r, n, 'cross', 'or')]
    const ok = { cf: (c) => c !== 'N', dcf: (c) => c === 'D' || c === 'R', not: (c) => c === 'N' }[ask]
    const cl = { R: 'regular', D: 'deterministic context-free', C: 'context-free but not deterministic', U: 'context-free', N: 'not context-free' }
    const ops = four(r, A.map((o) => [cap(o.t), ok(o.c), `The language is ${cl[o.c]}. ${o.why}`, o]))
    const nm = { cf: 'context-free', dcf: 'deterministic context-free', not: '**not** context-free' }[ask]
    return {
      t: `For a condition on the numbers $i, j, k, \\ell$, let $L$ be the set of all strings $a^i b^j c^k d^\\ell$ with $i, j, k, \\ell \\ge 0$ that satisfy the condition. For which of the following conditions is $L$ ${nm}?`,
      msq: ops.map((o) => o.slice(0, 3)),
      ap: 'A pushdown automaton has one stack. One linear comparison needs one counter. Two separate comparisons work only when the pairs follow each other or are nested.',
      con: ['One stack, one comparison', 'Nested and crossing pairs', 'Pumping lemma for CFLs'],
      st: [
        ['One linear relation', 'A single relation such as $i + k = j + \\ell$ can be checked with one signed counter in one pass. It never needs guessing, so the language is deterministic context-free.'],
        ['Two relations joined by "and"', 'Look at the pairs of blocks. Pairs that follow each other ($i$ with $j$, then $k$ with $\\ell$) and nested pairs ($i$ with $\\ell$, $j$ with $k$) are fine. Crossing pairs ($i$ with $k$, $j$ with $\\ell$) and two relations that share a block are not context-free.'],
        ['Two relations joined by "or"', 'A union of two context-free languages is always context-free. It may fail to be deterministic when both relations need the same block.'],
        ['Judge the four conditions', ops.map((o) => `- ${o[0]}: ${cl[o[3].c]}. ${o[3].why}`).join('\n')],
      ],
      pit: ['A long relation with four variables may look hard, but it is only one counter. Two short equalities can be harder than one long equality.'],
      chk: () => ops.every((o) => pumpCond(o[3], n)),
    }
  },
})

/* Word languages with their class; z is a string on which pumping fails. */
const WL = [
  ['D', '\\{\\, w c w^R \\mid w \\in \\{a, b\\}^* \\,\\}', 'The marker $c$ tells the machine when to stop pushing and start popping, so no guess is needed.'],
  ['D', '\\{\\, w \\in \\{a, b\\}^* \\mid n_a(w) = n_b(w) \\,\\}', 'One counter that may be positive or negative follows $n_a(w) - n_b(w)$ without guessing.'],
  ['D', '\\{\\, w \\in \\{a, b\\}^* \\mid n_a(w) > 2\\,n_b(w) \\,\\}', 'One counter follows $n_a(w) - 2 n_b(w)$ without guessing.'],
  ['D', '\\{\\, w \\in \\{a, b, c\\}^* \\mid n_a(w) + n_b(w) = n_c(w) \\,\\}', 'One counter follows $n_a(w) + n_b(w) - n_c(w)$ without guessing.'],
  ['D', '\\{\\, a^n w \\mid n \\ge 0,\\ w \\in \\{b, c\\}^*,\\ |w| = n \\,\\}', "Push the $a$'s and pop one for each later symbol. Every move is forced."],
  ['D', '\\{\\, a^n b^n \\mid n \\ge 0 \\,\\} \\cup \\{\\, a^n c^{2n} \\mid n \\ge 0 \\,\\}', "The first symbol after the $a$'s, $b$ or $c$, tells the machine which rule to use, so no guess is needed."],
  ['D', '\\overline{\\{\\, a^n b^n \\mid n \\ge 0 \\,\\}} \\text{ over } \\{a, b\\}', 'It is the complement of a deterministic context-free language, and this class is closed under complement.'],
  ['C', '\\{\\, w w^R \\mid w \\in \\{a, b\\}^* \\,\\}', 'The machine must guess the middle of the string, because nothing marks it. It is a standard language that no deterministic PDA accepts.'],
  ['C', '\\{\\, w \\in \\{a, b\\}^* \\mid w = w^R \\,\\}', 'The machine must guess the middle of the palindrome. No deterministic PDA accepts it.'],
  ['C', '\\{\\, a^n b^n \\mid n \\ge 0 \\,\\} \\cup \\{\\, a^n b^{2n} \\mid n \\ge 0 \\,\\}', "The machine must guess, at the first $b$, if it should match one or two $b$'s with each $a$. No deterministic PDA can do this."],
  ['C', '\\overline{\\{\\, a^n b^n c^n \\mid n \\ge 0 \\,\\}} \\text{ over } \\{a, b, c\\}', 'A nondeterministic PDA guesses one violation (wrong order, or two unequal counts). It is not deterministic, because its complement is not context-free.'],
  ['C', '\\overline{\\{\\, w w \\mid w \\in \\{a, b\\}^* \\,\\}} \\text{ over } \\{a, b\\}', 'A nondeterministic PDA guesses a position where the two halves differ. It is not deterministic, because its complement is not context-free.'],
  ['C', '\\{\\, xy \\mid x, y \\in \\{a, b\\}^*,\\ |x| = |y|,\\ x \\ne y \\,\\}', 'A nondeterministic PDA guesses a position where $x$ and $y$ differ. If it were deterministic, its complement would be context-free, and then so would $\\{ww\\}$, which it is not.'],
  ['C', '\\{\\, w \\in \\{a, b, c\\}^* \\mid n_a(w) = n_b(w) \\text{ or } n_b(w) = n_c(w) \\,\\}', 'The machine guesses which equality to check. A deterministic one cannot, because the complement needs both comparisons at once.'],
  ['N', '\\{\\, w w \\mid w \\in \\{a, b\\}^* \\,\\}', 'The stack gives the first copy back in reverse order. The pumping lemma with $a^p b^p a^p b^p$ proves that it is not context-free.', 'aaabbbaaabbb', (x) => x.length % 2 === 0 && x.slice(0, x.length / 2) === x.slice(x.length / 2)],
  ['N', '\\{\\, w c w \\mid w \\in \\{a, b\\}^* \\,\\}', 'The marker does not help: the stack gives $w$ back in reverse order. The string $a^p b^p c a^p b^p$ cannot be pumped.', 'aaabbbcaaabbb', (x) => { const q = x.split('c'); return q.length === 2 && q[0] === q[1] }],
  ['N', '\\{\\, w \\in \\{a, b, c\\}^* \\mid n_a(w) = n_b(w) = n_c(w) \\,\\}', 'Its intersection with the regular language $a^* b^* c^*$ is $\\{a^n b^n c^n\\}$, which is not context-free.', 'aaabbbccc', (x) => cnt(x, 'a') === cnt(x, 'b') && cnt(x, 'b') === cnt(x, 'c')],
  ['N', '\\{\\, a^{n^2} \\mid n \\ge 0 \\,\\}', 'Over one symbol, a context-free language is regular, so its lengths must repeat with a fixed period. The gaps between squares keep growing.', 'a'.repeat(9), (x) => /^a*$/.test(x) && Number.isInteger(Math.sqrt(x.length))],
  ['N', '\\{\\, a^{n} \\mid n \\text{ is a prime number} \\,\\}', 'Over one symbol, a context-free language is regular, so its lengths must repeat with a fixed period. The primes do not.', 'aaaaa', (x) => /^a*$/.test(x) && x.length > 1 && range(2, x.length - 1).every((d) => x.length % d)],
  ['N', '\\{\\, w w^R w \\mid w \\in \\{a, b\\}^* \\,\\}', 'After the stack has matched $w$ with $w^R$ it is empty, so the third part cannot be checked.', 'aaabbbbbbaaaaaabbb', (x) => { const n = x.length / 3; return Number.isInteger(n) && x.slice(n, 2 * n) === rev(x.slice(0, n)) && x.slice(2 * n) === x.slice(0, n) }],
].map(([c, tx1, why, z, inL]) => ({ c, tx: tx1, why, z, inL }))
const expLang = (o, n) => ({ ...o, tx: `\\{\\, ${['a^i', 'b^j', 'c^k', 'd^\\ell'].slice(0, n).join(' ')} \\mid ${vars(n).join(', ')} \\ge 0,\\ ${o.t.split(/ (and|or) /).map((x) => (/^(and|or)$/.test(x) ? `\\text{ ${x} }` : x.replace(/\$/g, ''))).join('')} \\,\\}`, exp: n })
F({
  id: 'toc-cfl-classify-three', s, tp: 'cfg', m: 2, w: 1.3, tpl: 'toc.cflclass', tags: ['context-free-languages', 'dcfl', 'chomsky-hierarchy'], basis: ['cse-2022-cs-38', 'cse-2020-cs-32', 'cse-2025-1-cs-35', 'cse-2021-2-cs-41'],
  gen(r) {
    const n = r.pick([3, 4])
    const ex = { D: () => r.pick([() => linCond(r, n), () => pairCond(r, 4, r.pick(['after', 'nest']), 'and')])(), C: () => pairCond(r, 3, r.pick(['s1', 's2', 's3']), 'or'), N: () => (r.bool() ? pairCond(r, 3, r.pick(['s1', 's2', 's3']), 'and') : pairCond(r, 4, 'cross', 'and')) }
    const cs = r.shuffle([...r.pick([['D', 'C', 'N'], ['D', 'C', 'N'], ['D', 'D', 'N'], ['C', 'C', 'N'], ['D', 'N', 'N'], ['D', 'D', 'C']])])
    const e = r.int(0, 2)
    const used = new Set()
    const Ls = cs.map((c, i) => { if (i === e) { const o = ex[c](); const nn = Math.max(n, o.used ? Math.max(...o.used) + 1 : 0); const m = o.used ? (o.sh[0] === 's' ? 3 : 4) : n; return expLang(o, m || nn) } const o = r.pick(WL.filter((x) => x.c === c && !used.has(x))); used.add(o); return o })
    const nm = { D: 'a DCFL', C: 'a CFL but not a DCFL', N: 'not a CFL' }
    const txt = (v) => v.map((c, i) => `$L_${i + 1}$ is ${nm[c]}`).join('; ')
    const wrong = r.shuffle(['D', 'C', 'N'].flatMap((a) => ['D', 'C', 'N'].flatMap((b) => ['D', 'C', 'N'].map((c) => [a, b, c])))).map((v) => [v, v.filter((c, i) => c !== cs[i]).length]).filter((x) => x[1]).sort((a, b) => a[1] - b[1])
    return {
      t: `Consider the following languages. ($w^R$ is the reverse of $w$, $n_a(w)$ is the number of $a$'s in $w$, and a bar means complement.)\n\n${Ls.map((o, i) => `$$L_${i + 1} = ${o.tx}$$`).join('\n\n')}\n\nCFL means context-free language and DCFL means deterministic context-free language. Which one of the following options is correct?`,
      mcq: { c: [txt(cs), 'All three classes are correct.'], w: wrong.slice(0, 3).map(([v]) => { const i = v.findIndex((c, j) => c !== cs[j]); return [txt(v), `Wrong about $L_${i + 1}$, which is ${nm[cs[i]]}. ${Ls[i].why}`] }) },
      ap: 'For each language ask two questions. Can one stack do the comparison? If yes, does the machine ever have to guess?',
      con: ['CFL and DCFL', 'Closure of DCFLs under complement', 'Pumping lemma for CFLs'],
      st: [...Ls.map((o, i) => [`Classify the ${['first', 'second', 'third'][i]} language`, `$L_${i + 1}$ is ${nm[cs[i]]}. ${o.why}`]), ['Match the options', `The correct option says: ${txt(cs)}.`]],
      pit: ['A language that is not a DCFL can still be a CFL. A complement that is not context-free is a quick proof that a CFL is not deterministic.'],
      chk: () => Ls.every((o) => o.c !== 'N' || (o.exp ? pumpCond(o, o.exp) : noPump(o.z, o.inL, 3))),
    }
  },
})
F({
  id: 'toc-cfl-combine-two', s, tp: 'cfg', m: 2, w: 1.2, lv: 3, tpl: 'toc.cflclass', tags: ['context-free-languages', 'closure-properties', 'complement'], basis: ['cse-2022-cs-38', 'cse-2020-cs-32', 'cse-2021-2-cs-41', 'cse-2026-2-cs-38'],
  gen(r) {
    const sh = r.pick(['s1', 's1', 's2', 's3', 'after', 'nest', 'cross'])
    const share = sh[0] === 's'
    const n = share ? 3 : 4
    const P = pairCond(r, n, sh, 'and')
    const [A, B] = r.bool() ? [P.A, P.B] : [P.B, P.A]
    const [l1, l2] = [A, B].map((o) => expLang(o, n).tx)
    const good = sh === 'after' || sh === 'nest'
    const both1 = share ? WHY.share : WHY[sh]
    const it = [
      ['Both $L_1$ and $L_2$ are deterministic context-free', true, 'Each language needs one comparison of two blocks, and one stack does it without guessing.'],
      ['$L_1 \\cap L_2$ is context-free', good, `A string in $L_1 \\cap L_2$ must satisfy both equalities. ${both1}`],
      ['$L_1 \\cup L_2$ is context-free', true, 'Context-free languages are closed under union.'],
      ['The complement of $L_1$ is context-free', true, '$L_1$ is deterministic context-free, and this class is closed under complement.'],
      ['The complement of $L_1 \\cap L_2$ is context-free', true, 'By De Morgan it is $\\overline{L_1} \\cup \\overline{L_2}$. Both complements are context-free, and so is their union.'],
      ['$L_1 - L_2$ is context-free', good, good ? 'One pass can check both comparisons, and the second one only has to fail.' : 'It needs one equality and one inequality at the same time, on blocks that one stack cannot handle together. It is not context-free.'],
      ...(sh === 'cross' ? [] : [
        ['$L_1 \\cup L_2$ is deterministic context-free', good, good ? WHY.orD : 'If it were, its complement would be context-free. Inside $a^* b^* c^*$ this complement needs two inequalities that share a block, which is not context-free.'],
        ['The complement of $L_1 \\cup L_2$ is context-free', good, good ? '$L_1 \\cup L_2$ is deterministic here, so its complement is deterministic context-free too.' : 'Inside $a^* b^* c^*$ it needs both equalities to fail at the same time, and they share a block. The result is not context-free.'],
      ]),
      ['$L_1 \\cap L_2$ is regular', false, 'Even one of the two equalities already needs unbounded counting.'],
    ]
    const ops = four(r, it, r.pick([2, 2, 3, 1]))
    const cx = ['a^i', 'b^j', 'c^k', 'd^\\ell'].slice(0, n).join(' ')
    return {
      t: `Consider the languages\n\n$$L_1 = ${l1}$$\n\n$$L_2 = ${l2}$$\n\nover the alphabet $\\{${[...'abcd'].slice(0, n).join(', ')}\\}$. Which of the following statements is/are TRUE?`,
      msq: ops, ap: 'Classify each language first. Then write each combination as one condition on the exponents and ask if one stack can check it.',
      con: ['Closure of CFLs', 'Closure of DCFLs under complement', 'Pumping lemma for CFLs'],
      st: [
        ['Each language alone', `$L_1$ needs only ${A.t} and $L_2$ needs only ${B.t}. Each is one comparison on one stack, so both are deterministic context-free, and so are both complements.`],
        ['The intersection', `$L_1 \\cap L_2$ holds the strings $${cx}$ with ${A.t} and ${B.t}. ${both1} So it is ${good ? 'context-free' : 'not context-free'}.`],
        ['The union', `It is always context-free. ${sh === 'cross' ? 'A nondeterministic machine guesses which equality to check.' : good ? WHY.orD : 'It is not deterministic, because its complement is not context-free.'}`],
        ['Judge the statements', ops.map((o) => `- ${o[0]}: **${o[1] ? 'true' : 'false'}**. ${o[2]}`).join('\n')],
      ],
      pit: ['The complement of an intersection becomes a union of complements. When both languages are deterministic, this union is context-free even if the intersection is not.'],
      chk: () => pumpCond(P, n),
    }
  },
})

/* ── Pumping lemma for regular languages: which string gives the proof ── */
const BL = (x, a, b) => { const v = blocks(x, a + b); return v && v }
const PW = (a, b) => {
  const q = (c, m, d = 0) => [c, m, d]
  const base = [[q(a, 1), q(b, 1)], [q(a + b, 1)], [q(b + a, 1)], [q(a, 1, 1), q(b, 1)], [q(a, 1), q(b, 1, 1)], [q(b, 1), q(a, 1)], [q(a, 2), q(b, 1)], [q(a, 1), q(b, 2)], [q(a, 2)], [q(b, 2)], [q(b, 1)], [q(a, 1)], [q(a + a + b, 1)], [q(b, 0, 1), q(a, 1)]]
  const sq = [[q(a, 1), q(b, 0, 1), q(a, 1), q(b, 0, 1)], [q(a, 2)], [q(a + b, 2)], [q(a, 1), q(b, 1), q(a, 1), q(b, 1)], [q(b, 0, 1), q(a, 1), q(b, 0, 1), q(a, 1)], [q(a, 1), q(b, 0, 2), q(a, 1)], [q(b, 2)], [q(a, 1), q(b, 1)]]
  const e = (f) => (x) => { const v = BL(x, a, b); return !!v && f(...v) }
  return [
    [`\\{\\, ${a}^n ${b}^n \\mid n \\ge 0 \\,\\}`, e((i, j) => i === j), base],
    [`\\{\\, w \\in \\{${[a, b].sort().join(', ')}\\}^* \\mid w \\text{ has as many ${a}'s as ${b}'s} \\,\\}`, (x) => cnt(x, a) === cnt(x, b), base],
    [`\\{\\, w \\in \\{${[a, b].sort().join(', ')}\\}^* \\mid w \\text{ has more ${a}'s than ${b}'s} \\,\\}`, (x) => cnt(x, a) > cnt(x, b), base],
    [`\\{\\, w \\in \\{${[a, b].sort().join(', ')}\\}^* \\mid w \\text{ has fewer ${a}'s than ${b}'s} \\,\\}`, (x) => cnt(x, a) < cnt(x, b), base],
    [`\\{\\, ${a}^i ${b}^j \\mid i > j \\ge 0 \\,\\}`, e((i, j) => i > j), base],
    [`\\{\\, ${a}^i ${b}^j \\mid j \\ge i \\ge 0 \\,\\}`, e((i, j) => j >= i), base],
    [`\\{\\, w \\in \\{${[a, b].sort().join(', ')}\\}^* \\mid \\text{the number of ${b}'s in } w \\text{ is twice the number of ${a}'s} \\,\\}`, (x) => cnt(x, b) === 2 * cnt(x, a), [...base, [q(a + b + b, 1)], [q(b, 2), q(a, 1)]]],
    [`\\{\\, w w \\mid w \\in \\{${[a, b].sort().join(', ')}\\}^* \\,\\}`, (x) => x.length % 2 === 0 && x.slice(0, x.length / 2) === x.slice(x.length / 2), sq],
    [`\\{\\, w w^R \\mid w \\in \\{${[a, b].sort().join(', ')}\\}^* \\,\\}`, (x) => x.length % 2 === 0 && x === rev(x), sq],
  ]
}
const pwTx = (P) => `$${P.map(([c, m, d]) => { const e = m ? `${m > 1 ? m : ''}p${d ? ` + ${d}` : ''}` : `${d}`; const x = c.length > 1 ? `(${c})` : c; return e === '1' ? x : `${x}^{${e}}` }).join(' ')}$`
const pwStr = (P, p) => P.map(([c, m, d]) => c.repeat(m * p + d)).join('')
/** Splits x y z, |xy| ≤ p, |y| ≥ 1, that stay in the language for every i tried. */
const safe = (w, inL, p) => { const o = []; for (let e = 1; e <= p; e++) for (let a = 0; a < e; a++) if ([0, 1, 2, 3, 4, 5, 6].every((i) => inL(w.slice(0, a) + w.slice(a, e).repeat(i) + w.slice(e)))) o.push(`${w.slice(0, a)}|${w.slice(a, e)}`); return o }
F({
  id: 'toc-pumping-choose-string', s, tp: 'pumping', m: 2, w: 1, tpl: 'toc.cflclass', tags: ['pumping-lemma', 'regular-languages', 'non-regular'], basis: ['cse-2021-2-cs-41', 'cse-2020-cs-32', 'cse-2025-1-cs-34'],
  gen(r) {
    const [a, b] = r.shuffle(r.pick(SIGS))
    const [Lt, inL, cand] = r.pick(PW(a, b))
    const ps = [4, 5, 6]
    const it = cand.map((P) => {
      const W = ps.map((p) => pwStr(P, p))
      const inn = W.map(inL)
      if (new Set(inn).size > 1) return null
      if (!inn[0]) return [pwTx(P), false, 'This string is not in $L$. The lemma speaks only about strings of $L$, so it cannot be used.', 'out']
      const S = W.map((w, i) => safe(w, inL, ps[i]))
      if (S.every((x) => !x.length)) {
        const i = [2, 0].find((m) => W.every((w, j) => range(1, ps[j]).every((e) => range(0, e - 1).every((f) => !inL(w.slice(0, f) + w.slice(f, e).repeat(m) + w.slice(e))))))
        return i === undefined ? null : [pwTx(P), true, `It works. The part $y$ always lies in the first $p$ symbols. Taking $i = ${i}$ gives a string outside $L$ for every allowed split.`, 'ok']
      }
      if (S.some((x) => !x.length)) return null
      const c = S[0].filter((x) => S.every((y) => y.includes(x))).sort((x, y) => x.length - y.length)[0]
      if (!c) return null
      const [x, y] = c.split('|')
      return [pwTx(P), false, `The split $x = ${x || '\\varepsilon'}$, $y = ${y}$ is allowed, and $x y^i z$ stays in $L$ for every $i \\ge 0$. So there is no contradiction.`, 'bad']
    }).filter(Boolean)
    const pickd = four(r, [...it.filter((x) => x[3] !== 'out'), ...r.sample(it.filter((x) => x[3] === 'out'), 2)], r.pick([1, 2, 2]))
    return {
      t: `Let $L = ${Lt}$. We want to prove with the pumping lemma that $L$ is not regular. Let $p \\ge 4$ be the pumping length. The proof works with a string $s \\in L$, $|s| \\ge p$, if for **every** split $s = xyz$ with $|xy| \\le p$ and $|y| \\ge 1$ there is an $i \\ge 0$ with $x y^i z \\notin L$. Which of the following choices of $s$ make the proof work?`,
      msq: pickd.map((x) => x.slice(0, 3)),
      ap: 'The other side chooses the split, so test the worst split. The part y must lie inside the first p symbols of s.',
      con: ['Pumping lemma for regular languages', 'Quantifiers in the lemma'],
      st: [
        ['First check membership', `The string must be in $L$.\n${pickd.map((x) => `- ${x[0]}: ${x[3] === 'out' ? 'not in $L$' : 'in $L$'}`).join('\n')}`],
        ['Look at the first $p$ symbols', 'Since $|xy| \\le p$, the part $y$ is taken from the first $p$ symbols. If they are all the same symbol, pumping changes only the number of that symbol. If they mix symbols, $y$ may be a balanced piece.'],
        ['Test each string', pickd.map((x) => `- ${x[0]}: ${x[2]}`).join('\n')],
      ],
      pit: ['One good split is not enough for the proof. A single split that keeps every pumped string in $L$ destroys it.', 'The lemma can fail on a badly chosen string even when the language is not regular.'],
      chk: () => pickd.every((x) => { const P = cand.find((c) => pwTx(c) === x[0]); const w = pwStr(P, 7); return x[1] === (inL(w) && !safe(w, inL, 7).length) }),
    }
  },
})

/* ── Closure ── */
const CLS = { reg: 'Regular languages', dcf: 'Deterministic context-free languages', cf: 'Context-free languages', rec: 'Recursive languages', re: 'Recursively enumerable languages' }
const OPS = {
  union: ['union', { dcf: 'The languages $\\{a^i b^j c^k \\mid i = j\\}$ and $\\{a^i b^j c^k \\mid j = k\\}$ are deterministic, but their union is not.' }],
  inter: ['intersection', { dcf: '$\\{a^i b^j c^k \\mid i = j\\} \\cap \\{a^i b^j c^k \\mid j = k\\} = \\{a^n b^n c^n\\}$, which is not even context-free.', cf: '$\\{a^i b^j c^k \\mid i = j\\} \\cap \\{a^i b^j c^k \\mid j = k\\} = \\{a^n b^n c^n\\}$, which is not context-free.' }],
  comp: ['complement', { cf: 'The complement of $\\{a^n b^n c^n\\}$ is context-free, but $\\{a^n b^n c^n\\}$ is not.', re: 'The halting language is recursively enumerable, but its complement is not.' }],
  concat: ['concatenation', { dcf: 'A deterministic machine would have to guess where the first string ends.' }],
  star: ['Kleene star', { dcf: 'A deterministic machine would have to guess where one string ends and the next begins.' }],
  rev: ['reversal', { dcf: 'If a marker at the start tells the machine what to do, then after reversal it comes at the end, which is too late.' }],
  diff: ['set difference', { dcf: '$A - B = A \\cap \\overline{B}$, so closure under difference would give closure under intersection.', cf: 'With $A = \\Sigma^*$, the difference $A - B$ is the complement of $B$.', re: 'With $A = \\Sigma^*$, the difference $A - B$ is the complement of $B$.' }],
  interR: ['intersection with a regular language', {}],
  hom: ['homomorphism (a symbol may be mapped to $\\varepsilon$)', { dcf: 'A homomorphism can delete or merge the marker symbols that made the machine deterministic.', rec: 'Erasing symbols can hide the length of a halting computation. In this way every recursively enumerable language is an image of a recursive one.' }],
}
const YES = {
  reg: { union: 'Run two DFAs together.', inter: 'Run two DFAs together.', comp: 'Swap accepting and other states in a DFA.', concat: 'Join two NFAs with ε-moves.', star: 'Add ε-moves back to the start in an NFA.', rev: 'Reverse the arrows in an NFA.', diff: 'It is an intersection with a complement.', interR: 'Run two DFAs together.', hom: 'Replace each symbol in a regular expression.' },
  dcf: { comp: 'A deterministic PDA can be changed so that it reads all its input, and then the acceptance is swapped.', interR: 'The finite control can run a DFA beside the PDA.' },
  cf: { union: 'Add the rule $S \\to S_1 \\mid S_2$.', concat: 'Add the rule $S \\to S_1 S_2$.', star: 'Add the rule $S \\to S_1 S \\mid \\varepsilon$.', rev: 'Reverse the right side of every rule.', interR: 'The finite control of the PDA can run a DFA too.', hom: 'Replace each terminal in the grammar by its image.' },
  rec: { union: 'Run both deciders one after the other.', inter: 'Run both deciders one after the other.', comp: 'Swap the answers of the decider.', concat: 'Try every way to cut the string in two.', star: 'Try every way to cut the string into pieces.', rev: 'Reverse the input first.', diff: 'Run both deciders.', interR: 'Run both deciders.' },
  re: { union: 'Run both machines in parallel, step by step.', inter: 'Run both machines, one after the other, and accept if both accept.', concat: 'Try all cuts in parallel.', star: 'Try all cuts in parallel.', rev: 'Reverse the input first.', interR: 'Run the machine, then the DFA.', hom: 'Try all possible original strings in parallel.' },
}
const closed = (c, o) => !(c in OPS[o][1])
const cwhy = (c, o) => (closed(c, o) ? YES[c][o] : OPS[o][1][c])
F({
  id: 'toc-closure-table', s, tp: 'pumping', m: 1, w: 1.6, tpl: 'toc.closure', tags: ['closure-properties', 'dcfl', 'recursive-languages'], basis: ['cse-2025-2-cs-20', 'cse-2024-1-cs-13', 'cse-2023-cs-14', 'cse-2020-cs-8'],
  gen(r) {
    const V = r.int(0, 2)
    const O = Object.keys(OPS)
    const c = r.pick(['dcf', 'dcf', 'cf', 'rec', 're'])
    const o = r.pick(['union', 'inter', 'comp', 'concat', 'star', 'rev', 'diff', 'hom'])
    let t
    let it
    if (V === 0) {
      t = `Under which of the following operations is the class of ${CLS[c].toLowerCase()} closed?`
      it = O.map((x) => [cap(OPS[x][0]), closed(c, x), `${closed(c, x) ? 'Closed' : 'Not closed'}. ${cwhy(c, x)}`])
    } else if (V === 1) {
      t = `Which of the following classes of languages is/are closed under ${OPS[o][0]}?`
      it = Object.keys(CLS).map((x) => [CLS[x], closed(x, o), `${closed(x, o) ? 'Closed' : 'Not closed'}. ${cwhy(x, o)}`])
    } else {
      t = 'Which of the following statements about closure properties is/are TRUE?'
      it = []
      for (const cc of r.shuffle(['reg', 'dcf', 'cf', 'rec', 're'])) {
        const good = r.shuffle(O.filter((x) => closed(cc, x) && x !== 'interR' && x !== 'hom'))
        const bad = r.shuffle(O.filter((x) => !closed(cc, x) && x !== 'hom'))
        const nm = CLS[cc]
        if (bad.length && good.length) it.push([`${nm} are closed under ${OPS[good[0]][0]} but not under ${OPS[bad[0]][0]}`, true, `${cap(OPS[good[0]][0])}: ${cwhy(cc, good[0])} ${cap(OPS[bad[0]][0])}: ${cwhy(cc, bad[0])}`])
        const [x, y] = bad.length ? [bad[0], good[1] ?? bad[1]] : [null, null]
        if (x && y) it.push([`${nm} are closed under both ${OPS[y][0]} and ${OPS[x][0]}`, false, `They are not closed under ${OPS[x][0]}. ${cwhy(cc, x)}`])
        else if (good.length > 1) it.push([`${nm} are closed under both ${OPS[good[0]][0]} and ${OPS[good[1]][0]}`, true, `${cwhy(cc, good[0])} ${cwhy(cc, good[1])}`])
      }
    }
    const ops = four(r, it)
    return {
      t, msq: ops, ap: 'Recall the closure table of the language classes. For each "no", keep one counterexample in mind.',
      con: ['Closure properties', 'Chomsky hierarchy'],
      st: [
        ['The closure table', `${tbl(['Operation', 'Regular', 'DCFL', 'CFL', 'Recursive', 'RE'], O.map((x) => [cap(OPS[x][0]), ...Object.keys(CLS).map((y) => (closed(y, x) ? 'yes' : 'no'))]))}`],
        ['Check each option', ops.map((x) => `- ${x[0]}: **${x[1] ? 'yes' : 'no'}**. ${x[2]}`).join('\n')],
      ],
      pit: ['CFLs are closed under union but not under complement. DCFLs are the opposite: closed under complement but not under union.'],
    }
  },
})

const bar = (x) => `\\overline{${x}}`
const SC = [
  ['Let $L_1$ and $L_2$ be languages over an alphabet $\\Sigma$ such that $L_1$ and $L_1 \\cup L_2$ are regular.', 'Large sets can hide a bad one. Try $L_1 = \\Sigma^*$ first.', [
    ['$L_2$ is regular', 0, 'Take $L_1 = \\Sigma^*$. Then $L_1 \\cup L_2 = \\Sigma^*$ for every $L_2$.'],
    ['$L_2 - L_1$ is regular', 1, 'It equals $(L_1 \\cup L_2) - L_1$, a difference of two regular languages.'],
    ['$L_1 \\cap L_2$ is regular', 0, 'Take $L_1 = \\Sigma^*$. Then $L_1 \\cap L_2 = L_2$, which can be anything.'],
    ['$L_2$ is recursive', 0, 'Take $L_1 = \\Sigma^*$ and let $L_2$ be a language that is not recursive.'],
    ['If $L_1 \\cap L_2$ is also regular, then $L_2$ is regular', 1, '$L_2 = (L_1 \\cap L_2) \\cup ((L_1 \\cup L_2) - L_1)$, and both parts are regular.'],
    ['$L_1 \\cup \\overline{L_1 \\cup L_2}$ is regular', 1, 'It is built from two regular languages by complement and union.'],
    ['If $L_1$ is finite, then $L_2$ is regular', 1, '$L_2$ is the regular language $(L_1 \\cup L_2) - L_1$ plus some of the finitely many strings of $L_1$.'],
  ]],
  ['Let $L_1$ and $L_2$ be languages over an alphabet $\\Sigma$ such that $L_2$ and $L_1 \\cap L_2$ are regular.', 'A small set can hide everything. Try $L_2 = \\emptyset$ first.', [
    ['$L_1$ is regular', 0, 'Take $L_2 = \\emptyset$. Then $L_1 \\cap L_2 = \\emptyset$ for every $L_1$.'],
    ['$L_1 \\cup L_2$ is regular', 0, 'Take $L_2 = \\emptyset$. Then $L_1 \\cup L_2 = L_1$, which can be anything.'],
    ['$L_2 - L_1$ is regular', 1, 'It equals $L_2 - (L_1 \\cap L_2)$, a difference of two regular languages.'],
    ['$L_1 - L_2$ is regular', 0, 'Take $L_2 = \\emptyset$. Then $L_1 - L_2 = L_1$.'],
    [`$${bar('L_1')} \\cup ${bar('L_2')}$ is regular`, 1, 'By De Morgan it is the complement of $L_1 \\cap L_2$.'],
    ['If $L_1 \\cup L_2$ is also regular, then $L_1$ is regular', 1, '$L_1 = ((L_1 \\cup L_2) - L_2) \\cup (L_1 \\cap L_2)$, and both parts are regular.'],
    ['$L_1$ is recursively enumerable', 0, 'Take $L_2 = \\emptyset$ and any $L_1$ that is not recursively enumerable.'],
    ['If $L_2 = \\Sigma^*$, then $L_1$ is regular', 1, 'Then $L_1 = L_1 \\cap L_2$, which is regular.'],
  ]],
  ['Let $L_1$ be a regular language and let $L_2$ be a context-free language over the same alphabet $\\Sigma$.', 'A PDA can run a DFA in its finite control, but it cannot be complemented.', [
    ['$L_1 \\cap L_2$ is context-free', 1, 'The finite control of the PDA for $L_2$ also runs the DFA for $L_1$.'],
    ['$L_2 - L_1$ is context-free', 1, 'It is $L_2 \\cap \\overline{L_1}$, and $\\overline{L_1}$ is regular.'],
    ['$L_1 - L_2$ is context-free', 0, 'With $L_1 = \\Sigma^*$ it is the complement of $L_2$, which need not be context-free.'],
    ['$L_1 - L_2$ is recursive', 1, 'Both languages are recursive, and recursive languages are closed under difference.'],
    ['$L_1 \\cap L_2$ is regular', 0, 'With $L_1 = \\Sigma^*$ it is $L_2$ itself.'],
    ['$L_1 L_2 \\cup L_2 L_1$ is context-free', 1, 'Both languages are context-free, and this class is closed under concatenation and union.'],
    ['$\\overline{L_1 \\cup L_2}$ is context-free', 0, 'With $L_1 = \\emptyset$ it is the complement of $L_2$, which need not be context-free.'],
  ]],
  ['Let $L_1$ be a regular language and let $L_2$ be a deterministic context-free language over the same alphabet $\\Sigma$.', 'DCFLs are closed under complement and under intersection with regular languages. Rewrite everything with these two.', [
    ['$L_1 - L_2$ is deterministic context-free', 1, 'It is $L_1 \\cap \\overline{L_2}$, where $\\overline{L_2}$ is a DCFL and $L_1$ is regular.'],
    ['$L_1 \\cup L_2$ is deterministic context-free', 1, `Its complement is $${bar('L_1')} \\cap ${bar('L_2')}$, a regular language intersected with a DCFL. Then complement again.`],
    ['$L_1 \\cap L_2$ is regular', 0, 'With $L_1 = \\Sigma^*$ it is $L_2$ itself.'],
    ['The reverse of $L_2$ is deterministic context-free', 0, 'DCFLs are not closed under reversal.'],
    ['The reverse of $L_2$ is context-free', 1, '$L_2$ is context-free, and this class is closed under reversal.'],
    ['$L_2^*$ is deterministic context-free', 0, 'DCFLs are not closed under Kleene star.'],
    ['$\\overline{L_2} \\cap L_1$ is context-free', 1, '$\\overline{L_2}$ is a DCFL, and its intersection with a regular language is again a DCFL.'],
    ['Every context-free grammar for $L_2$ is ambiguous', 0, 'Every DCFL has at least one unambiguous grammar.'],
  ]],
  ['Let $L_1$ be a recursive language. Let $L_2$ be a language that is recursively enumerable but not recursive. Both are over the alphabet $\\Sigma$.', 'If a language and its complement are both recursively enumerable, then both are recursive.', [
    ['$\\overline{L_2}$ is recursively enumerable', 0, 'If it were, $L_2$ would be recursive.'],
    ['$L_1 \\cup L_2$ is recursively enumerable', 1, 'Both are recursively enumerable, and this class is closed under union.'],
    ['$L_1 \\cap L_2$ is recursive', 0, 'With $L_1 = \\Sigma^*$ it is $L_2$, which is not recursive.'],
    ['$L_1 - L_2$ is recursively enumerable', 0, 'With $L_1 = \\Sigma^*$ it is $\\overline{L_2}$, which is not recursively enumerable.'],
    ['$L_2 - L_1$ is recursively enumerable', 1, 'It is $L_2 \\cap \\overline{L_1}$, and $\\overline{L_1}$ is recursive.'],
    ['$L_1 \\cup L_2$ is not recursive', 0, 'With $L_1 = \\Sigma^*$ the union is $\\Sigma^*$, which is recursive.'],
    ['At least one of $L_1 \\cap L_2$ and $\\overline{L_1} \\cap L_2$ is not recursive', 1, 'Their union is $L_2$. If both were recursive, $L_2$ would be recursive.'],
  ]],
  ['Let $L_1$ and $L_2$ be recursively enumerable languages over $\\Sigma$ such that $L_1 \\cup L_2 = \\Sigma^*$ and $L_1 \\cap L_2 = \\emptyset$.', 'The two conditions say that each language is the complement of the other.', [
    ['Both $L_1$ and $L_2$ are recursive', 1, '$L_2 = \\overline{L_1}$, so $L_1$ and its complement are both recursively enumerable. Hence both are recursive.'],
    ['$L_1$ is regular', 0, 'Any recursive language and its complement satisfy the conditions, for example $\\{a^n b^n\\}$ and its complement.'],
    ['$L_1$ is context-free', 0, 'Take $L_1$ as a recursive language that is not context-free, and $L_2$ as its complement.'],
    ['$L_1 L_2$ is recursive', 1, 'Both languages are recursive, and this class is closed under concatenation.'],
    ['At least one of $L_1$ and $L_2$ is finite', 0, 'Take strings of even length and strings of odd length.'],
    ['$\\overline{L_1}$ is recursively enumerable', 1, '$\\overline{L_1} = L_2$, which is recursively enumerable.'],
  ]],
  ['Let $L_1$ and $L_2$ be languages over an alphabet $\\Sigma$ such that $L_1 \\subseteq L_2$ and $L_2$ is regular.', 'Every language is a subset of the regular language $\\Sigma^*$, so being a subset says very little.', [
    ['$L_1$ is regular', 0, 'Take $L_2 = \\Sigma^*$. Every language is a subset of it.'],
    ['$L_2 - L_1$ is regular', 0, 'With $L_2 = \\Sigma^*$ it is the complement of $L_1$, which can be anything.'],
    ['If $L_2$ is finite, then $L_1$ is regular', 1, 'A subset of a finite set is finite, and every finite language is regular.'],
    ['$L_1 \\cup L_2$ is regular', 1, 'Since $L_1 \\subseteq L_2$, the union is $L_2$.'],
    ['$L_1$ is recursively enumerable', 0, 'Take $L_2 = \\Sigma^*$ and any $L_1$ that is not recursively enumerable.'],
    ['$L_1 \\cap \\overline{L_2}$ is regular', 1, 'It is empty, because every string of $L_1$ is in $L_2$.'],
    ['If $L_2 - L_1$ is regular, then $L_1$ is regular', 1, '$L_1 = L_2 - (L_2 - L_1)$, a difference of regular languages.'],
  ]],
  ['Let $L$ be a language over $\\Sigma = \\{a, b\\}$ such that $L^*$ is regular.', 'The star can hide a complicated language. Test with languages that contain all single symbols.', [
    ['$L$ is regular', 0, 'Let $L$ be $\\{a, b\\}$ together with $\\{a^n b^n\\}$. Then $L^* = \\Sigma^*$, but $L$ is not regular.'],
    ['$L$ is recursively enumerable', 0, 'Add $a$ and $b$ to any language that is not recursively enumerable. The star is still $\\Sigma^*$.'],
    ['$L L^*$ is regular', 1, '$L L^*$ is $L^*$ when $\\varepsilon \\in L$, and $L^* - \\{\\varepsilon\\}$ otherwise. Both are regular.'],
    ['The complement of $L^*$ is regular', 1, 'Regular languages are closed under complement.'],
    ['$L$ is finite', 0, 'Take $L = \\Sigma^*$.'],
    ['The reverse of $L^*$ is regular', 1, 'Regular languages are closed under reversal.'],
    ['$L^* \\cap \\{a^n b^n \\mid n \\ge 0\\}$ is context-free', 1, 'It is the intersection of a regular language and a context-free language.'],
  ]],
]
const cfs = ['cse-2026-1-cs-41', 'cse-2024-1-cs-13', 'cse-2021-1-cs-1', 'cse-2020-cs-8']
const scen = (r, [t, idea, it], con) => {
  const ops = four(r, it.map((x) => [x[0], !!x[1], x[2]]))
  return {
    t: `${t} Which of the following statements is/are always TRUE?`, msq: ops, ap: idea, con,
    st: [
      ['Choose the method', `${idea} To show that a statement is true, write the language with closed operations. To show that it is not always true, give one counterexample.`],
      ['Statements that always hold', ops.filter((x) => x[1]).map((x) => `- ${x[0]}: ${x[2]}`).join('\n')],
      ops.some((x) => !x[1]) ? ['Statements that can fail', ops.filter((x) => !x[1]).map((x) => `- ${x[0]}: ${x[2]}`).join('\n')] : ['Result', 'All four statements hold.'],
    ],
    pit: ['A closure property works in one direction only. From a regular result you cannot conclude that the parts are regular.'],
  }
}
F({ id: 'toc-closure-what-follows', s, tp: 'pumping', m: 2, w: 1.7, lv: 3, tpl: 'toc.closure', tags: ['closure-properties', 'regular-languages', 'counterexample'], basis: cfs, gen: (r) => scen(r, r.pick(SC), ['Closure properties', 'Counterexamples', 'Set identities']) })

/* Quotient, inverse homomorphism and prefixes: counted on the DFA. */
const RP = (a, b) => [`${a}*${b}${a}*`, `(${a}${b})*`, `(${a}${b}+${b})*`, `${a}*${b}*`, `(${a}+${b}${a})*`, `(${a}+${b})*${a}${b}`, `${a}(${a}+${b})*${b}`, `(${a}${a}+${b})*`, `(${a}${b}+${b}${a})*`, `${a}*(${b}${b})*`, `(${a}+${b})*${b}${a}(${a}+${b})*`, `(${b}+${a}${b}*${a})*`, `${b}*${a}${b}*${a}${b}*`, `(${a}+${b}${b})*${a}`, `(${a}${a})*${b}*`, `(${a}+${b})${a}*${b}`, `(${a}${b}${b}+${a})*`]
const fSt = (D) => range(0, D.d.length - 1).filter((i) => D.f[i])
const lvTable = (D, n, nm = (i) => `q${i}`) => tbl(['Symbols read', ...D.d.map((_, i) => nm(i) + (D.f[i] ? ' (accepts)' : ''))], levels(D, n).map((v, i) => [i, ...v]))
F({
  id: 'toc-quotient-homomorphism', s, tp: 'pumping', m: 2, w: 1.3, lv: 3, tpl: 'toc.closure', tags: ['closure-properties', 'regular-languages', 'counting-strings'], basis: ['cse-2021-2-cs-12', 'cse-2024-1-cs-13', 'cse-2024-2-cs-52'],
  gen(r) {
    for (let g = 0; g < 400; g++) {
      const V = r.pick(['hom', 'hom', 'quo', 'pre'])
      const sg = V === 'hom' ? ['0', '1'] : r.pick(SIGS)
      const [a, b] = r.shuffle(sg)
      const src = r.pick(RP(a, b))
      const M = rx(src, sg)
      const n = r.int(3, 6)
      const go = (q, w) => { for (const c of w) q = M.d[q][sg.indexOf(c)]; return q }
      let D
      let def
      let test
      let how
      if (V === 'hom') {
        const [u, v] = r.sample(['0', '1', '01', '10', '11', '00', '010', '101', '011'], 2)
        const h = { a: u, b: v }
        D = { sig: ['a', 'b'], s: M.s, d: M.d.map((_, q) => [go(q, u), go(q, v)]), f: M.f }
        def = `Let $h: \\{a, b\\}^* \\to \\{0, 1\\}^*$ be the homomorphism with $h(a) = ${u}$ and $h(b) = ${v}$. The number of strings $w \\in \\{a, b\\}^*$ of length exactly ${n} with $h(w) \\in L$ is ______.`
        test = (w) => js(src).test([...w].map((c) => h[c]).join(''))
        how = ['Build a DFA for the inverse image', `Keep the same states. On $a$ the new DFA goes where the old one goes after reading $${u}$. On $b$ it goes where the old one goes after $${v}$. The start and accepting states do not change.`]
      } else {
        const y = V === 'pre' ? null : r.pick([a + b, b + a, b, a, b + b, a + a])
        const f = M.d.map((_, q) => (y ? M.f[go(q, y)] : !!shortest({ ...M, s: q }) || M.f[q]))
        D = { ...M, f }
        def = `Let $L' = \\{\\, x \\in \\{${sg.join(', ')}\\}^* \\mid ${y ? `x${y} \\in L` : `xy \\in L \\text{ for some } y \\in \\{${sg.join(', ')}\\}^*`} \\,\\}$. The number of strings of length exactly ${n} in $L'$ is ______.`
        const ends = y ? [y] : words(sg, 4)
        test = (w) => ends.some((e) => js(src).test(w + e))
        how = ['Change only the accepting states', `Use the same DFA. A state accepts for $L'$ when ${y ? `reading $${y}$ from it leads to an accepting state of $L$` : 'some accepting state can be reached from it'}. These are the states ${and(range(0, D.d.length - 1).filter((i) => f[i]).map((i) => `q${i}`))}.`]
      }
      const N = countLen(D, n)
      if (N < 3 || N > 40 || N === 2 ** n || M.d.length > 6) continue
      return {
        t: `Let $L$ be the language of the regular expression ${tx(src)} over ${sigTx(sg)}. ${def}`,
        nat: N, ap: V === 'hom' ? 'Regular languages are closed under inverse homomorphism. The proof gives a DFA, and the DFA gives the count.' : 'Regular languages are closed under this operation: the same DFA works with different accepting states.',
        con: ['Closure of regular languages', V === 'hom' ? 'Inverse homomorphism' : 'Right quotient', 'Counting strings with a DFA'],
        st: [
          ['DFA for the given language', minTable(M)],
          [how[0], `${how[1]}\n\n${tbl(['State', ...D.sig.map((c) => `on ${c}`), 'Accepts?'], D.d.map((t, i) => [`q${i}`, ...t.map((x) => `q${x}`), D.f[i] ? 'yes' : 'no']))}`],
          ['Count strings by length', `Let each entry be the number of strings of that length that lead from q0 to the state.\n\n${lvTable(D, n)}`],
          ['Add the accepting states', `In the last row ${fSt(D).length > 1 ? `the accepting states hold $${levels(D, n)[n].filter((_, i) => D.f[i]).join(' + ')} = ${N}$` : `the accepting state holds $${N}$`} strings.`],
        ],
        pit: [V === 'hom' ? 'The length condition is on $w$, not on $h(w)$.' : "A string of $L'$ need not be in $L$ itself."],
        chk: () => ofLen(D.sig, n).filter(test).length,
      }
    }
    throw new Error('redraw')
  },
})

/* ── Decidability. Class: rec, re (RE only), co (complement RE only), no (neither) ── */
const DP = [
  // question, set, class, reason
  ['Given a DFA $D$, is $L(D)$ empty?', '\\{\\langle D \\rangle \\mid D \\text{ is a DFA and } L(D) = \\emptyset\\}', 'rec', 'Check if an accepting state can be reached from the start state.'],
  ['Given two DFAs $D_1$ and $D_2$, is $L(D_1) = L(D_2)$?', '\\{\\langle D_1, D_2 \\rangle \\mid D_1, D_2 \\text{ are DFAs and } L(D_1) = L(D_2)\\}', 'rec', 'Build the DFA for the symmetric difference and test it for emptiness.'],
  ['Given an NFA $N$ over $\\Sigma$, is $L(N) = \\Sigma^*$?', '\\{\\langle N \\rangle \\mid N \\text{ is an NFA and } L(N) = \\Sigma^*\\}', 'rec', 'Convert to a DFA, take the complement and test it for emptiness.'],
  ['Given two regular expressions $r$ and $s$, is $L(r) \\subseteq L(s)$?', null, 'rec', '$L(r) \\cap \\overline{L(s)}$ is regular, and its emptiness can be tested on a DFA.'],
  ['Given a DFA $D$, is $L(D)$ infinite?', null, 'rec', 'Look for a cycle on some path from the start state to an accepting state.'],
  ['Given a context-free grammar $G$, is $L(G)$ empty?', '\\{\\langle G \\rangle \\mid G \\text{ is a CFG and } L(G) = \\emptyset\\}', 'rec', 'Find the variables that can derive a terminal string, and see if the start symbol is one of them.'],
  ['Given a context-free grammar $G$, is $L(G)$ finite?', '\\{\\langle G \\rangle \\mid G \\text{ is a CFG and } L(G) \\text{ is finite}\\}', 'rec', 'Remove useless symbols, convert to Chomsky normal form and look for a cycle among the variables.'],
  ['Given a context-free grammar $G$ and a string $w$, is $w \\in L(G)$?', '\\{\\langle G, w \\rangle \\mid G \\text{ is a CFG and } w \\in L(G)\\}', 'rec', 'The CYK algorithm answers this and always halts.'],
  ['Given a context-free grammar $G$ and a DFA $D$, is $L(G) \\cap L(D)$ empty?', null, 'rec', 'The intersection is context-free, a grammar for it can be built, and emptiness of a CFG is decidable.'],
  ['Given a context-free grammar $G$ and a DFA $D$, is $L(G) \\subseteq L(D)$?', '\\{\\langle G, D \\rangle \\mid G \\text{ is a CFG, } D \\text{ is a DFA, } L(G) \\subseteq L(D)\\}', 'rec', 'It is the same as $L(G) \\cap \\overline{L(D)} = \\emptyset$. This intersection is context-free, so its emptiness can be tested.'],
  ['Given a context-free grammar $G$ and a DFA $D$, is $L(D) \\subseteq L(G)$?', '\\{\\langle G, D \\rangle \\mid G \\text{ is a CFG, } D \\text{ is a DFA, } L(D) \\subseteq L(G)\\}', 'co', 'With $L(D) = \\Sigma^*$ this asks if $L(G) = \\Sigma^*$, which is undecidable. A string that breaks the inclusion can be found by search.'],
  ['Given a context-free grammar $G$ over $\\Sigma$, is $L(G) = \\Sigma^*$?', '\\{\\langle G \\rangle \\mid G \\text{ is a CFG over } \\Sigma \\text{ and } L(G) = \\Sigma^*\\}', 'co', 'The computation histories of a Turing machine can be coded in a CFG, so this is undecidable. A missing string can be found by search.'],
  ['Given two context-free grammars $G_1$ and $G_2$, is $L(G_1) = L(G_2)$?', '\\{\\langle G_1, G_2 \\rangle \\mid G_1, G_2 \\text{ are CFGs and } L(G_1) = L(G_2)\\}', 'co', 'It contains the undecidable question $L(G) = \\Sigma^*$ as a special case. A string that shows a difference can be found by search.'],
  ['Given two context-free grammars $G_1$ and $G_2$, is $L(G_1) \\cap L(G_2)$ empty?', '\\{\\langle G_1, G_2 \\rangle \\mid G_1, G_2 \\text{ are CFGs and } L(G_1) \\cap L(G_2) = \\emptyset\\}', 'co', 'The Post correspondence problem reduces to it. A common string can be found by search.'],
  ['Given a context-free grammar $G$, is $G$ ambiguous?', '\\{\\langle G \\rangle \\mid G \\text{ is an ambiguous CFG}\\}', 're', 'The Post correspondence problem reduces to it. A string with two parse trees can be found by search.'],
  ['Given a context-free grammar $G$, is $L(G)$ regular?', null, 'no', 'This is a well-known undecidable question on CFGs.'],
  ['Given a Turing machine $M$ and a string $w$, does $M$ halt on $w$?', '\\{\\langle M, w \\rangle \\mid M \\text{ halts on } w\\}', 're', 'This is the halting problem. A simulation confirms a "yes", but nothing confirms a "no".'],
  ['Given a Turing machine $M$ and a string $w$, does $M$ accept $w$?', '\\{\\langle M, w \\rangle \\mid M \\text{ accepts } w\\}', 're', 'This is the membership problem for Turing machines. A simulation confirms only a "yes".'],
  [null, '\\{\\langle M, w \\rangle \\mid M \\text{ does not halt on } w\\}', 'co', 'It is the complement of the halting problem.'],
  ['Given a Turing machine $M$, is $L(M)$ empty?', '\\{\\langle M \\rangle \\mid L(M) = \\emptyset\\}', 'co', 'By Rice\'s theorem it is undecidable. An accepted string can be found by running $M$ on all strings in parallel, so only the "no" answer can be confirmed.'],
  [null, '\\{\\langle M \\rangle \\mid L(M) \\ne \\emptyset\\}', 're', "By Rice's theorem it is undecidable. Run $M$ on all strings in parallel and stop when one is accepted."],
  [(q) => `Given a Turing machine $M$, does $M$ accept at least ${q} different strings?`, (q) => `\\{\\langle M \\rangle \\mid M \\text{ accepts at least ${q} different strings}\\}`, 're', (q) => `By Rice's theorem it is undecidable. Run $M$ on all strings in parallel and stop when ${q} of them are accepted.`],
  [(q) => `Given a Turing machine $M$, does $M$ accept at most ${q} different strings?`, (q) => `\\{\\langle M \\rangle \\mid M \\text{ accepts at most ${q} different strings}\\}`, 'co', (q) => `By Rice's theorem it is undecidable. The complement, at least ${q + 1} accepted strings, can be confirmed by a parallel search.`],
  [(q) => `Given a Turing machine $M$, does $M$ accept exactly ${q} strings?`, (q) => `\\{\\langle M \\rangle \\mid M \\text{ accepts exactly ${q} strings}\\}`, 'no', (q) => `By Rice's theorem it is undecidable. It needs both "at least ${q}", which cannot be refuted by search, and "at most ${q}", which cannot be confirmed by search. So neither it nor its complement is recursively enumerable.`],
  ['Given a Turing machine $M$ over $\\Sigma$, is $L(M) = \\Sigma^*$?', '\\{\\langle M \\rangle \\mid L(M) = \\Sigma^*\\}', 'no', "By Rice's theorem it is undecidable. It speaks about all strings at once, and neither it nor its complement is recursively enumerable."],
  ['Given a Turing machine $M$, is $L(M)$ finite?', '\\{\\langle M \\rangle \\mid L(M) \\text{ is finite}\\}', 'no', "By Rice's theorem it is undecidable. Seeing accepted strings never proves finite or infinite, and neither it nor its complement is recursively enumerable."],
  ['Given a Turing machine $M$, is $L(M)$ regular?', '\\{\\langle M \\rangle \\mid L(M) \\text{ is regular}\\}', 'no', "Being regular is a non-trivial property of the language, so Rice's theorem applies. Neither this set nor its complement is recursively enumerable."],
  ['Given a Turing machine $M$, is $L(M)$ context-free?', null, 'no', "Being context-free is a non-trivial property of the language, so Rice's theorem applies."],
  ['Given two Turing machines $M_1$ and $M_2$, is $L(M_1) = L(M_2)$?', '\\{\\langle M_1, M_2 \\rangle \\mid L(M_1) = L(M_2)\\}', 'no', 'With a fixed $M_2$ that accepts nothing, or accepts everything, it contains two undecidable problems. Neither it nor its complement is recursively enumerable.'],
  ['Given a Turing machine $M$, does $M$ halt on every input?', '\\{\\langle M \\rangle \\mid M \\text{ halts on every input}\\}', 'no', 'The halting problem reduces to it. It speaks about all inputs at once, and neither it nor its complement is recursively enumerable.'],
  ['Given a Turing machine $M$, does $M$ halt on at least one input?', '\\{\\langle M \\rangle \\mid M \\text{ halts on at least one input}\\}', 're', 'The halting problem reduces to it. Run $M$ on all inputs in parallel and stop when one run halts.'],
  [(q) => `Given a Turing machine $M$ and a string $w$, does $M$ halt on $w$ within ${q * 100} steps?`, (q) => `\\{\\langle M, w \\rangle \\mid M \\text{ halts on } w \\text{ within ${q * 100} steps}\\}`, 'rec', (q) => `Simulate $M$ on $w$ for ${q * 100} steps and look at the result. The simulation always ends.`],
  [(q) => `Given a Turing machine $M$, does $M$ take more than ${q * 100} steps on some input?`, (q) => `\\{\\langle M \\rangle \\mid M \\text{ takes more than ${q * 100} steps on some input}\\}`, 'rec', (q) => `In ${q * 100} steps the head can see at most the first ${q * 100 + 1} cells, so it is enough to test the finitely many inputs of length at most ${q * 100 + 1}.`],
  [(q) => `Given a Turing machine $M$, does $M$ have at least ${q} states?`, (q) => `\\{\\langle M \\rangle \\mid M \\text{ has at least ${q} states}\\}`, 'rec', () => "Count the states in the description of $M$. This is a property of the machine, not of its language, so Rice's theorem does not apply."],
  [(q) => `Given a Turing machine $M$, does $M$ accept some string of length at most ${q}?`, (q) => `\\{\\langle M \\rangle \\mid M \\text{ accepts some string of length at most ${q}}\\}`, 're', () => "By Rice's theorem it is undecidable. Only finitely many strings must be run, but some of the runs may never halt."],
  [null, (q) => `\\{\\langle M \\rangle \\mid M \\text{ accepts no string of length ${q}}\\}`, 'co', () => "By Rice's theorem it is undecidable. The complement is confirmed as soon as one string of this length is accepted."],
  ['Given a Turing machine $M$ and a string $w$, does $M$ on input $w$ ever move its head to the left? (In every step the head moves one cell left or right.)', '\\{\\langle M, w \\rangle \\mid M \\text{ moves its head left at least once on input } w\\}', 'rec', 'If the head never moves left, then after $w$ it reads only blanks, and its state alone decides what comes next. So after $|w|$ plus the number of states plus one steps without a left move, it will never move left.'],
]
const use = (x, q) => x.map((y) => (typeof y === 'function' ? y(q) : y))
const DB = ['cse-2022-cs-36', 'cse-2025-2-cs-15', 'cse-2021-1-cs-12', 'cse-2020-cs-26']
F({
  id: 'toc-decidable-which', s, tp: 'tm', m: 1, w: 1.2, tpl: 'toc.decid', tags: ['decidability', 'undecidability', 'rice-theorem'], basis: DB,
  gen(r) {
    const un = r.bool()
    const it = DP.filter((x) => x[0]).map((x) => use(x, r.int(3, 12))).map((x) => [x[0], (x[2] === 'rec') !== un, `${x[2] === 'rec' ? 'Decidable' : 'Undecidable'}. ${x[3]}`, x[2]])
    const ops = four(r, it, r.pick([1, 2, 2, 3]))
    return {
      t: `Which of the following problems is/are **${un ? 'undecidable' : 'decidable'}**?`, msq: ops.map((x) => x.slice(0, 3)),
      ap: 'Look at the kind of machine first. Questions on DFAs are decidable. For CFGs, only some are. For Turing machines, almost every question on the language is undecidable.',
      con: ['Decidable problems on DFAs and CFGs', "Rice's theorem", 'Bounded simulation'],
      st: [
        ['Rules that settle most cases', "- DFA, NFA, regular expression: emptiness, equality, inclusion and finiteness are all decidable.\n- CFG: membership, emptiness and finiteness are decidable. Equality, $L(G) = \\Sigma^*$, empty intersection and ambiguity are not.\n- Turing machine: every non-trivial property of the language is undecidable (Rice's theorem). A question on a fixed number of steps, or on the description, can be decidable."],
        ['Apply them', ops.map((x) => `- *${x[0]}* **${x[3] === 'rec' ? 'Decidable' : 'Undecidable'}.** ${x[2].replace(/^\w+\. /, '')}`).join('\n')],
      ],
      pit: ["Rice's theorem is about the language of the machine. It says nothing about the number of states or a fixed number of steps."],
    }
  },
})
const CN = { rec: 'recursive', re: 'recursively enumerable but not recursive', co: 'not recursively enumerable, but its complement is', no: 'not recursively enumerable, and neither is its complement' }
F({
  id: 'toc-re-class-of-sets', s, tp: 'tm', m: 2, w: 1.2, lv: 3, tpl: 'toc.decid', tags: ['recursively-enumerable', 'decidability', 'rice-theorem'], basis: ['cse-2020-cs-26', 'cse-2021-1-cs-39', 'cse-2022-cs-13', 'cse-2022-cs-36'],
  gen(r) {
    const qs = r.sample(range(2, 15), 3)
    const pool3 = (c) => DP.filter((x) => x[1] && x[2] === c)
    const cs = r.sample(['rec', 're', 'co', 'no'], 3)
    const S = cs.map((c, i) => use(r.pick(pool3(c)), qs[i]))
    const say = (x) => `$S_${x + 1}$`
    if (r.bool(0.4)) {
      const it = S.flatMap((x, i) => [
        [`${say(i)} is recursive`, cs[i] === 'rec', `${say(i)} is ${CN[cs[i]]}. ${x[3]}`],
        [`${say(i)} is recursively enumerable`, cs[i] === 'rec' || cs[i] === 're', `${say(i)} is ${CN[cs[i]]}. ${x[3]}`],
        [`The complement of ${say(i)} is recursively enumerable`, cs[i] === 'rec' || cs[i] === 'co', `${say(i)} is ${CN[cs[i]]}. ${x[3]}`],
      ])
      const ops = four(r, it, 2)
      return {
        t: `Let $\\langle \\cdot \\rangle$ be an encoding of machines and grammars as strings. $M$, $M_1$ and $M_2$ stand for Turing machines. Consider the following sets.\n\n${S.map((x, i) => `$$S_${i + 1} = ${x[1]}$$`).join('\n\n')}\n\nWhich of the following statements is/are TRUE?`,
        msq: ops, ap: 'For each set ask two questions. Can a machine confirm every "yes"? Can a machine confirm every "no"?',
        con: ['Recursive and RE sets', "Rice's theorem", 'Complement of RE sets'],
        st: [...S.map((x, i) => [`Place the ${['first', 'second', 'third'][i]} set`, `${say(i)} is ${CN[cs[i]]}. ${x[3]}`]), ['Judge the statements', ops.map((x) => `- ${x[0]}: **${x[1] ? 'true' : 'false'}**`).join('\n')]],
        pit: ['Undecidable does not mean "not recursively enumerable". Find out which answer, "yes" or "no", a search can confirm.'],
      }
    }
    const sh = { rec: 'recursive', re: 'RE but not recursive', co: 'not RE, complement is RE', no: 'neither it nor its complement is RE' }
    const txt = (v) => v.map((c, i) => `${say(i)}: ${sh[c]}`).join('; ')
    const all = ['rec', 're', 'co', 'no']
    const wrong = r.shuffle(all.flatMap((a) => all.flatMap((b) => all.map((c) => [a, b, c])))).map((v) => [v, v.filter((c, i) => c !== cs[i]).length]).filter((x) => x[1]).sort((a, b) => a[1] - b[1]).slice(0, 3)
    return {
      t: `Let $\\langle \\cdot \\rangle$ be an encoding of machines and grammars as strings. $M$, $M_1$ and $M_2$ stand for Turing machines. RE means recursively enumerable. Consider the following sets.\n\n${S.map((x, i) => `$$S_${i + 1} = ${x[1]}$$`).join('\n\n')}\n\nWhich one of the following options is correct?`,
      mcq: { c: [txt(cs), 'All three sets are placed correctly.'], w: wrong.map(([v]) => { const i = v.findIndex((c, j) => c !== cs[j]); return [txt(v), `Wrong about ${say(i)}. It is ${CN[cs[i]]}. ${S[i][3]}`] }) },
      ap: 'For each set ask two questions. Can a machine confirm every "yes"? Can a machine confirm every "no"?',
      con: ['Recursive and RE sets', "Rice's theorem", 'Complement of RE sets'],
      st: [['The test', '- Both answers can be confirmed: recursive.\n- Only "yes" can be confirmed: RE but not recursive.\n- Only "no" can be confirmed: the complement is RE, the set is not.\n- Neither: neither the set nor its complement is RE.'], ...S.map((x, i) => [`Place the ${['first', 'second', 'third'][i]} set`, `${say(i)} is ${CN[cs[i]]}. ${x[3]}`])],
      pit: ['If a set and its complement were both RE, the set would be recursive. So an undecidable set loses at least one of the two.'],
    }
  },
})
/* Mapping reductions: every assignment of classes that fits the facts is tried. */
const KS = ['rec', 're', 'co', 'no']
const leq = (x, y) => x === y || x === 'rec' || y === 'no'
F({
  id: 'toc-reductions', s, tp: 'tm', m: 2, w: 1.2, lv: 3, tpl: 'toc.decid', tags: ['reduction', 'recursively-enumerable', 'recursive-languages'], basis: ['cse-2021-1-cs-12', 'cse-2020-cs-26', 'cse-2022-cs-13'],
  gen(r) {
    const FACT = { rec: ['is recursive', (c) => c === 'rec'], nrec: ['is not recursive', (c) => c !== 'rec'], re: ['is recursively enumerable', (c) => c === 'rec' || c === 're'], nre: ['is not recursively enumerable', (c) => c === 'co' || c === 'no'], only: ['is recursively enumerable but not recursive', (c) => c === 're'], cre: ['has a recursively enumerable complement', (c) => c === 'rec' || c === 'co'] }
    for (let g = 0; g < 300; g++) {
      const N = r.shuffle(['A', 'B', 'C', 'D']).slice(0, r.pick([3, 4, 4])).sort()
      const o = r.shuffle(N)
      const E = N.length === 3 ? r.pick([[[0, 1], [1, 2]], [[0, 1], [0, 2]], [[0, 2], [1, 2]]]) : r.pick([[[0, 1], [1, 2], [2, 3]], [[0, 1], [1, 2], [1, 3]], [[0, 1], [0, 2], [2, 3]], [[0, 2], [1, 2], [2, 3]]])
      const ed = E.map(([a, b]) => [o[a], o[b]])
      const fs = r.sample(o, 2).map((x) => [x, r.pick(Object.keys(FACT))])
      const models = []
      const go = (i, m) => { if (i === N.length) { if (ed.every(([a, b]) => leq(m[a], m[b])) && fs.every(([x, f]) => FACT[f][1](m[x]))) models.push({ ...m }); return } for (const c of KS) go(i + 1, { ...m, [N[i]]: c }) }
      go(0, {})
      if (!models.length) continue
      const ST = [['is recursive', FACT.rec[1]], ['is not recursive', FACT.nrec[1]], ['is recursively enumerable', FACT.re[1]], ['is not recursively enumerable', FACT.nre[1]]]
      const given = (x, i) => fs.some(([y, f]) => y === x && ['rec', 'nrec', 're', 'nre'].every((q) => !(FACT[q][0] === ST[i][0]) || KS.every((c) => !FACT[f][1](c) || ST[i][1](c))))
      const reach = (a) => { const S = [a]; for (const x of S) for (const [p, q] of ed) if (p === x && !S.includes(q)) S.push(q); return S }
      const why = (x, i) => {
        const bad = models.find((m) => !ST[i][1](m[x]))
        if (bad && models.every((m) => !ST[i][1](m[x]))) return `It cannot hold. The facts force that $${x}$ ${ST[i ^ 1][0]}.`
        if (bad) return `Not forced. All facts still hold if ${and(N.map((y) => `$${y}$ is ${{ rec: 'recursive', re: 'RE but not recursive', co: 'not RE with an RE complement', no: 'not RE with a complement that is not RE' }[bad[y]]}`))}.`
        const up = i === 0 || i === 2
        const src = fs.filter(([y]) => (up ? reach(x).includes(y) : reach(y).includes(x)))
        const one = src.find(([y, f]) => y !== x && KS.every((c) => !FACT[f][1](c) || ST[i][1](c)))
        if (one) return up ? `$${x} \\le_m ${one[0]}$ follows from the chain, and $${one[0]}$ ${FACT[one[1]][0]}. An easy problem on the right makes the left one easy too.` : `$${one[0]} \\le_m ${x}$ follows from the chain, and $${one[0]}$ ${FACT[one[1]][0]}. A hard problem on the left makes the right one hard too.`
        return `The facts on ${and([...new Set(fs.map((y) => `$${y[0]}$`))])} together force it: a language that is RE and has an RE complement is recursive, and both properties pass from the right side of $\\le_m$ to the left side.`
      }
      const it = r.shuffle(N.flatMap((x) => ST.map((q, i) => [x, i]))).filter(([x, i]) => !given(x, i)).map(([x, i]) => [`$${x}$ ${ST[i][0]}`, models.every((m) => ST[i][1](m[x])), why(x, i)])
      const nT = it.filter((x) => x[1]).length
      if (nT < 1 || it.length - nT < 2) continue
      const ops = four(r, it, r.pick([1, 2, 2, 3]))
      return {
        t: `Let $${N.join(', ')}$ be languages over $\\{0, 1\\}$, none of them equal to $\\emptyset$ or $\\{0, 1\\}^*$. Here $X \\le_m Y$ means that $X$ is many-one (mapping) reducible to $Y$ by a computable function. It is known that ${and(ed.map(([a, b]) => `$${a} \\le_m ${b}$`))}. It is also known that ${and(fs.map(([x, f]) => `$${x}$ ${FACT[f][0]}`))}. Which of the following statements must be TRUE?`,
        msq: ops, ap: 'In a reduction from X to Y, good news travels from Y to X and bad news travels from X to Y.',
        con: ['Mapping reductions', 'Recursive and RE languages', 'Direction of a reduction'],
        st: [
          ['What a reduction tells you', 'Let $X \\le_m Y$.\n- If $Y$ is recursive, then $X$ is recursive. If $Y$ is RE, then $X$ is RE.\n- If $X$ is not recursive, then $Y$ is not recursive. If $X$ is not RE, then $Y$ is not RE.\n- The same function also gives $\\overline{X} \\le_m \\overline{Y}$.\n\nNothing else follows.'],
          ['Collect the facts', `Reductions: ${ed.map(([a, b]) => `$${a} \\le_m ${b}$`).join(', ')}. The relation is transitive. Known: ${and(fs.map(([x, f]) => `$${x}$ ${FACT[f][0]}`))}.`],
          ['Judge each statement', ops.map((x) => `- ${x[0]}: **${x[1] ? 'must be true' : 'does not have to be true'}**. ${x[2]}`).join('\n')],
        ],
        pit: ['The usual mistake is the wrong direction: from $X \\le_m Y$ and "$X$ is recursive" nothing follows about $Y$.'],
      }
    }
    throw new Error('redraw')
  },
})
pool({
  id: 'toc-pool-turing', s, tp: 'tm', m: 1, w: 0.9, tpl: 'toc.decid', tags: ['decidability', 'recursively-enumerable', 'rice-theorem'], basis: ['cse-2026-2-cs-3', 'cse-2021-1-cs-39', 'cse-2022-cs-13', 'cse-2020-cs-26'],
  idea: 'A decider halts on every input. A recogniser must halt and accept on the strings of the language only.',
  items: [
    ['If a Turing machine $M$ decides $L$, then $M$ halts on every input string', true, 'This is part of the definition of a decider: it accepts strings of $L$ and rejects all others.'],
    ['If a Turing machine $M$ accepts every string of $L$ and no other string, then $M$ decides $L$', false, '$M$ may run for ever on strings outside $L$. Then it only recognises $L$.'],
    ['If a Turing machine $M$ halts on every input, then $L(M)$ is recursive', true, '$M$ itself is a decider for $L(M)$.'],
    ['If $L$ is recursive, then every Turing machine that recognises $L$ halts on every input', false, 'Some machine for $L$ always halts, but another machine for the same $L$ may loop on strings outside $L$.'],
    ['If $L$ and $\\overline{L}$ are both recursively enumerable, then $L$ is recursive', true, 'Run the two recognisers in parallel. One of them must accept.'],
    ['If $L$ is not recursive, then neither $L$ nor $\\overline{L}$ is recursively enumerable', false, 'The halting language is not recursive, but it is recursively enumerable.'],
    ['If $L$ is not recursive, then at least one of $L$ and $\\overline{L}$ is not recursively enumerable', true, 'If both were recursively enumerable, $L$ would be recursive.'],
    ['Every subset of a recursive language is recursive', false, '$\\Sigma^*$ is recursive, and every language is a subset of it.'],
    ['Every subset of a recursively enumerable language is recursively enumerable', false, '$\\Sigma^*$ is recursively enumerable, and every language is a subset of it.'],
    ['A language is recursively enumerable if and only if some Turing machine can print all its strings, in any order', true, 'An enumerator and a recogniser can be built from each other.'],
    ['An infinite language is recursive if and only if some Turing machine can print all its strings in order of increasing length, with ties in alphabetical order', true, 'To decide $w$, wait until $w$ or a later string is printed. The other direction tests all strings in this order.'],
    ["By Rice's theorem, it is undecidable whether a given Turing machine has more than ten states", false, "Rice's theorem is about properties of the language. The number of states can be read from the description."],
    ["By Rice's theorem, it is undecidable whether the language of a given Turing machine contains the string `0110`", true, 'Some Turing machines accept this string and some do not, so it is a non-trivial property of the language.'],
    ['It is undecidable whether the language accepted by a given Turing machine is recursively enumerable', false, 'The answer is always yes, so the property is trivial and the problem is decidable.'],
    ['The union of two languages that are not recursively enumerable is never recursive', false, 'Two such languages can have the union $\\Sigma^*$, which is recursive.'],
    ['Every context-free language is recursive', true, 'The CYK algorithm decides membership and always halts.'],
    ['Every recursive language is context-free', false, '$\\{a^n b^n c^n \\mid n \\ge 0\\}$ is recursive but not context-free.'],
    ['Every finite language is recursive', true, 'The machine can keep the whole finite list in its control.'],
    ['There is a Turing machine that accepts a string $\\langle M, w \\rangle$ exactly when the Turing machine $M$ accepts $w$', true, 'The universal Turing machine simulates $M$ on $w$.'],
    ['There is a Turing machine that halts on every input and accepts $\\langle M, w \\rangle$ exactly when the Turing machine $M$ halts on $w$', false, 'Such a machine would decide the halting problem.'],
    ['If $A \\le_m B$ and $A$ is undecidable, then $B$ is undecidable', true, 'A decider for $B$ together with the reduction would decide $A$.'],
    ['If $A \\le_m B$ and $A$ is decidable, then $B$ is decidable', false, 'A decidable language reduces to the halting language, which is undecidable.'],
  ],
})

/* ── Grammars ── */
const swap = (w, m) => [...w].map((c) => m[c] ?? c).join('')
const AB = [['a', 'b', 'c'], ['0', '1', '2'], ['x', 'y', 'z']]
const CG = ['cse-2023-cs-29', 'cse-2024-2-cs-42', 'cse-2025-1-cs-9', 'cse-2017-2-cs-16']
F({
  id: 'toc-cfg-count-strings', s, tp: 'cfg', m: 2, w: 1.3, lv: 3, tpl: 'toc.cfglang', tags: ['cfg', 'counting-strings', 'language-generated'], basis: ['cse-2024-1-cs-49', 'cse-2023-cs-29', 'cse-2024-2-cs-52', 'cse-2025-1-cs-9'],
  gen(r) {
    const al = r.shuffle(r.pick(AB))
    const m = { a: al[0], b: al[1], c: al[2] }
    const [p, q, n] = [r.int(1, 2), r.int(1, 3), r.int(5, 10)]
    const A = (c, x) => c.repeat(x)
    const X = (w) => swap(w, m)
    const pw = (c, e) => (e === 1 ? c : `${c}^{${e}}`)
    const fold = (f) => range(0, n).map(f)
    const G = r.pick([
      () => { const g = r.pick([1, 2]); return [{ S: [`${A('a', p)}S${A('b', q)}`, 'T'], T: [`${A('c', g)}T`, ''] }, `Each use of the first rule adds $${p + q}$ symbols. Each use of $T \\to ${X(A('c', g))}T$ adds $${g}$. The strings are $${pw(`(${X(A('a', p))})`, 'i')} ${pw(`(${X(A('c', g))})`, 'k')} ${pw(`(${X(A('b', q))})`, 'i')}$, and different pairs $(i, k)$ give different strings when $i, k \\ge 0$.`, (l) => `pairs with $${p + q}i + ${g === 1 ? '' : g}k = ${l}$`] },
      () => [{ S: ['aSa', 'bSb', ...r.pick([['a', 'b'], [''], ['a', 'b', ''], ['a'], ['c'], ['b', '']])] }, 'The rules add the same symbol at both ends. So the first half of the string is free, the second half is its mirror image, and the last rule decides what may stand in the middle.', () => 'free symbols in the first half, times the choices for the middle'],
      () => { const [u, v] = r.pick([['a', 'bb'], ['a', 'ab'], ['ab', 'b'], ['aa', 'b'], ['b', 'aaa'], ['a', 'bbb'], ['ab', 'ba']]); return [{ S: [`${u}S`, `${v}S`, ''] }, `A string is any sequence of the two blocks ${k(X(u))} and ${k(X(v))}, and it can be cut into blocks in only one way. Let $N(n)$ be the number of strings of length $n$. The first block has length ${u.length} or ${v.length}, so $N(n) = N(n - ${u.length}) + N(n - ${v.length})$ with $N(0) = 1$.`, () => 'by the recurrence'] },
      () => [{ S: ['aSbS', ''] }, 'These are the balanced strings, where the first symbol opens and the second one closes. With $n$ pairs there are $\\frac{1}{n+1}\\binom{2n}{n}$ of them, the Catalan number, and there are none of odd length.', (l) => (l % 2 ? 'odd length' : `${l / 2} ${l === 2 ? 'pair' : 'pairs'}`)],
      () => [{ S: ['aSb', 'aS', ...r.pick([[''], ['a']])] }, `Every rule puts an ${X('a')} in front, and some rules also put a ${X('b')} at the end. So the strings are $${X('a')}^i ${X('b')}^j$ with a condition between $i$ and $j$, and one string counts once even if it has several derivations.`, () => 'allowed pairs $(i, j)$'],
      () => [{ S: ['AB'], A: [`${A('a', p)}A${A('b', q)}`, ''], B: ['bBc', ''] }, `$A$ gives $(${X(A('a', p))})^i (${X(A('b', q))})^i$ and $B$ gives $${X('b')}^k ${X('c')}^k$. The length is $${p + q}i + 2k$. The numbers of ${X('a')}'s and ${X('c')}'s show $i$ and $k$, so different pairs give different strings.`, (l) => `pairs with $${p + q}i + 2k = ${l}$`],
      () => [{ S: ['aS', 'bA', ''], A: ['aA', 'bS'] }, `$S$ and $A$ remember if the number of ${X('b')}'s so far is even or odd. The derivation can stop only in $S$, so the strings are those with an even number of ${X('b')}'s.`, () => "choose an even number of places"],
      () => [{ S: ['aS', 'bA', ''], A: ['aS', ''] }, `After every ${X('b')} the next symbol, if there is one, must be ${X('a')}. So the strings are those without two ${X('b')}'s together. With $N(n)$ strings of length $n$: $N(n) = N(n-1) + N(n-2)$, $N(0) = 1$, $N(1) = 2$.`, () => 'by the recurrence'],
    ])()
    const g = mapG(G[0], m)
    const L = [...genG(g, n).S]
    const by = fold((l) => L.filter((w) => w.length === l).length)
    const upto = r.bool() || !by[n]
    const N = upto ? sum(by) : by[n]
    if (N < 3 || N > 300) return null
    return {
      t: `Consider the context-free grammar with start symbol $S$ and terminals ${and([...new Set(Object.values(g).flat().join('').replace(/[A-Z]/g, ''))].sort().map((x) => `$${x}$`))}.\n\n${gTx(g)}\n\nThe number of different strings of length ${upto ? `at most ${n} (including $\\varepsilon$ if it is generated)` : `exactly ${n}`} in the language of the grammar is ______.`,
      nat: N, ap: 'Describe the language in words first. Then count strings by length. Count strings, not derivations.',
      con: ['Language of a grammar', 'Counting strings by length'],
      st: [
        ['Find the shape of the strings', G[1]],
        ['Shortest strings', `The first strings are ${L.sort((x, y) => x.length - y.length || (x < y ? -1 : 1)).slice(0, 7).map(show).join(', ')}.`],
        ['Count for each length', tbl(['Length', 'Strings', 'Where they come from'], by.map((c, l) => [l, c, c ? (l === 0 ? 'the empty string' : G[2](l)) : 'none']))],
        ['Read the answer', upto ? `Add all rows: $${by.join(' + ')} = ${N}$.` : `The row for length ${n} gives **${N}**.`],
      ],
      pit: [upto ? 'Do not forget the shortest strings, and check if the empty string is generated.' : 'Two derivations of the same string count as one string.'],
      chk: () => { const S = new Set(); const seen = new Set(['S']); let l = ['S']; while (l.length) { const nx = []; for (const x of l) { const i = x.search(/[A-Z]/); if (i < 0) { S.add(x); continue } for (const b of g[x[i]]) { const y = x.slice(0, i) + b + x.slice(i + 1); if (y.replace(/[A-Z]/g, '').length <= n && !seen.has(y)) { seen.add(y); nx.push(y) } } } l = nx } return [...S].filter((w) => (upto ? w.length <= n : w.length === n)).length },
    }
  },
})
/* Grammars with a language given by a condition on the counts. */
const GL = (p, q) => [
  [{ S: ['aSb', 'aS', ''] }, 'i \\ge j \\ge 0', (i, j) => i >= j, 'The rule $S \\to aSb$ adds one of each, and $S \\to aS$ adds an extra $a$.'],
  [{ S: ['aSb', 'aS', 'a'] }, 'i > j \\ge 0', (i, j) => i > j, 'The derivation must end with $S \\to a$, so there is always at least one more $a$ than $b$.'],
  [{ S: ['aSb', 'Sb', 'b'] }, 'j > i \\ge 0', (i, j) => j > i, 'The derivation must end with $S \\to b$, so there is always at least one more $b$ than $a$.'],
  [{ S: ['aSb', 'aSbb', ''] }, '0 \\le i \\le j \\le 2i', (i, j) => i <= j && j <= 2 * i, 'Each $a$ comes with one or two $b$\'s.'],
  [{ S: ['aSb', 'aaSb', ''] }, '0 \\le j \\le i \\le 2j', (i, j) => j <= i && i <= 2 * j, 'Each $b$ comes with one or two $a$\'s.'],
  [{ S: ['aSb', 'A', 'B'], A: ['aA', 'a'], B: ['bB', 'b'] }, 'i, j \\ge 0,\\ i \\ne j', (i, j) => i !== j, 'The rule $S \\to aSb$ adds one of each. Then $A$ adds extra $a$\'s or $B$ adds extra $b$\'s, and at least one extra symbol is needed.'],
  [{ S: [`${'a'.repeat(p)}S${'b'.repeat(q)}`, ''] }, `i, j \\ge 0,\\ ${term(q, 'i')} = ${term(p, 'j')}${p === 2 && q === 2 ? ' \\text{ and } i \\text{ is even}' : ''}`, (i, j) => q * i === p * j && i % p === 0, `Every use of the first rule adds ${p} $a$ and ${q} $b$.`],
  [{ S: ['aaSb', 'aS', ''] }, 'i \\ge 2j \\ge 0', (i, j) => i >= 2 * j, "Every $b$ comes with two $a$'s, and $S \\to aS$ adds extra $a$'s."],
  [{ S: ['aSbb', 'Sb', ''] }, 'j \\ge 2i \\ge 0', (i, j) => j >= 2 * i, "Every $a$ comes with two $b$'s, and $S \\to Sb$ adds extra $b$'s."],
  [{ S: ['aSb', 'aaS', ''] }, 'i \\ge j \\ge 0 \\text{ and } i - j \\text{ is even}', (i, j) => i >= j && (i - j) % 2 === 0, "The first rule keeps $i - j$, and the second rule adds two $a$'s."],
  [{ S: ['aaSb', 'aSb', 'a'] }, '0 \\le j < i \\le 2j + 1', (i, j) => i > j && i <= 2 * j + 1, "Each $b$ comes with one or two $a$'s, and the last rule adds one more $a$."],
]
const G3 = [
  [{ S: ['aSc', 'B'], B: ['bBc', ''] }, 'k = i + j', (i, j, l) => l === i + j, 'Every $a$ and every $b$ comes with one $c$.'],
  [{ S: ['aSc', 'B'], B: ['aBb', ''] }, 'i = j + k', (i, j, l) => i === j + l, 'Every $b$ and every $c$ comes with one $a$.'],
  [{ S: ['AB'], A: ['aAb', ''], B: ['bBc', ''] }, 'j = i + k', (i, j, l) => j === i + l, '$A$ gives equal numbers of $a$ and $b$, and $B$ gives equal numbers of $b$ and $c$.'],
  [{ S: ['aSc', 'B'], B: ['bB', ''] }, 'i = k', (i, j, l) => i === l, "Every $a$ comes with one $c$, and $B$ puts any number of $b$'s in the middle."],
  [{ S: ['AB'], A: ['aAb', ''], B: ['cB', ''] }, 'i = j', (i, j) => i === j, "$A$ gives equal numbers of $a$ and $b$, and $B$ adds any number of $c$'s."],
  [{ S: ['aSc', 'Sc', 'B'], B: ['bB', ''] }, 'k \\ge i', (i, j, l) => l >= i, "Every $a$ comes with one $c$, and extra $c$'s are allowed."],
  [{ S: ['aSc', 'aS', 'B'], B: ['bB', ''] }, 'i \\ge k', (i, j, l) => i >= l, "Every $c$ comes with one $a$, and extra $a$'s are allowed."],
  [{ S: ['aSc', 'B'], B: ['bBcc', ''] }, 'k = i + 2j', (i, j, l) => l === i + 2 * j, "Every $a$ comes with one $c$ and every $b$ with two $c$'s."],
  [{ S: ['aScc', 'B'], B: ['bBc', ''] }, 'k = 2i + j', (i, j, l) => l === 2 * i + j, "Every $a$ comes with two $c$'s and every $b$ with one $c$."],
  [{ S: ['aA', 'Sc'], A: ['aAb', ''] }, 'i = j + 1', (i, j) => i === j + 1, "One extra $a$ is put in front, $A$ gives equal numbers of $a$ and $b$, and $S \\to Sc$ adds any number of $c$'s."],
]
const gset = (al, c) => (al.length === 2 ? `$\\{\\, ${al[0]}^i ${al[1]}^j \\mid ${c} \\,\\}$` : `$\\{\\, ${al[0]}^i ${al[1]}^j ${al[2]}^k \\mid i, j, k \\ge 0,\\ ${c} \\,\\}$`)
const setOf = (al, f, n) => { const o = []; for (const v of vecs(al.length, 0, n)) if (sum(v) <= n && f(...v)) o.push(al.map((c, i) => c.repeat(v[i])).join('')); return o.sort((a, b) => a.length - b.length || (a < b ? -1 : 1)) }
const diff1 = (A, B) => { const S = new Set(B); return A.find((x) => !S.has(x)) }
F({
  id: 'toc-cfg-which-language', s, tp: 'cfg', m: 2, w: 1.3, tpl: 'toc.cfglang', tags: ['cfg', 'language-generated', 'context-free-languages'], basis: CG,
  gen(r) {
    const three = r.bool()
    const al0 = r.pick(three ? AB : AB.map((x) => x.slice(0, 2)))
    const al = three || r.bool() ? al0 : [...al0].reverse()
    const m = { a: al[0], b: al[1], c: al[2] }
    const bank = three ? G3 : GL(...r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [3, 1], [1, 3]]))
    const n = three ? 9 : 10
    const [g, ct, f, why] = r.pick(bank)
    const nm = (t) => t.replace(/\$([^$]*)\$/g, (_, x) => `$${x.replace(/(?<![\\a-z])[abc]+/g, (y) => swap(y, m))}$`)
    const L = setOf(al, f, n)
    const oth = r.shuffle(bank.filter((x) => x[1] !== ct)).map((x) => [x, setOf(al, x[2], n)])
    const tell = (Lx) => { const a = diff1(Lx, L); const b = diff1(L, Lx); return a !== undefined && (b === undefined || a.length <= b.length) ? [a, true] : [b, false] }
    const near = oth.map((x) => [...x, tell(x[1])]).sort((a, b) => b[2][0].length - a[2][0].length).slice(0, 5)
    const ws = r.sample(near, 3)
    const back = r.bool(0.4)
    const G0 = mapG(g, m)
    const st1 = ['Follow the counts', `${nm(why)} The order of the symbols is fixed by the places where the rules put them.`]
    const chk = () => { const at = (x) => [...genG(mapG(x, m), n).S].sort().join(); return at(g) === [...L].sort().join() && ws.every(([x]) => at(x[0]) !== at(g)) }
    if (back) {
      return {
        t: `Which one of the following context-free grammars, with start symbol $S$, generates the language ${gset(al, ct)}?`,
        mcq: { c: [gTx(G0), `Right. ${nm(why)}`], w: ws.map(([x, , [w, extra]]) => [gTx(mapG(x[0], m)), `This grammar generates ${gset(al, x[1])}. For example, ${show(w)} is ${extra ? 'generated but is not in the language' : 'in the language but is not generated'}.`]) },
        ap: 'For each grammar, see what one use of each rule does to the counts. Then test one short string that separates it from the target.',
        con: ['Language of a grammar', 'Counting argument'],
        st: [['Read the target', `The shortest strings of the language are ${L.slice(0, 6).map(show).join(', ')}.`], ['Reject with short strings', ws.map(([x, , [w, extra]]) => `- The grammar for ${gset(al, x[1])}: ${show(w)} ${extra ? 'is generated, but it is not in the target' : 'is in the target, but it is not generated'}.`).join('\n')], ['Confirm the right grammar', `${nm(why)} So it generates exactly ${gset(al, ct)}.`]],
        pit: ['Check the shortest strings first. The base rule decides if the empty string or an extra symbol is included.'], chk,
      }
    }
    return {
      t: `Consider the context-free grammar with start symbol $S$.\n\n${gTx(G0)}\n\nWhich one of the following is the language generated by the grammar?`,
      mcq: { c: [gset(al, ct), `Right. ${nm(why)}`], w: ws.map(([x, , [w, extra]]) => [gset(al, x[1]), `The string ${show(w)} ${extra ? 'is in this set, but the grammar cannot generate it' : 'is generated by the grammar, but it is not in this set'}.`]) },
      ap: 'See what one use of each rule does to the counts of the symbols, and how a derivation can end.',
      con: ['Language of a grammar', 'Counting argument'],
      st: [st1, ['Shortest strings', `The grammar generates ${L.slice(0, 7).map(show).join(', ')} and so on.`], ['Reject the other options', ws.map(([x, , [w, extra]]) => `- ${gset(al, x[1])}: ${show(w)} ${extra ? 'is in this set, but it is not generated' : 'is generated, but it is not in this set'}.`).join('\n')]],
      pit: ['Two sets may agree on many strings. Look for one short string that separates them.'], chk,
    }
  },
})
/** Least value of a weight over all strings of each variable (-Infinity if unbounded). */
function least(G, wt) {
  const V = Object.keys(G)
  const v = Object.fromEntries(V.map((x) => [x, Infinity]))
  const one = (b) => sum([...b].map((c) => (G[c] ? v[c] : wt[c] ?? 0)))
  for (let i = 0; i < 40; i++) for (const x of V) { const y = Math.min(...G[x].map(one)); if (y < v[x]) v[x] = i > 20 ? -Infinity : y }
  return v
}
F({
  id: 'toc-cfg-count-relations', s, tp: 'cfg', m: 2, w: 1.3, lv: 3, tpl: 'toc.cfglang', tags: ['cfg', 'language-of-grammar', 'derivation'], basis: ['cse-2026-1-cs-42', 'cse-2023-cs-29', 'cse-2017-1-cs-34', 'cse-2024-2-cs-42'],
  gen(r) {
    const al = r.shuffle(r.pick([['a', 'b'], ['0', '1'], ['x', 'y']]))
    const [x, y] = al
    const rw = (n) => range(1, n).map(() => r.pick(al)).join('')
    for (let g = 0; g < 400; g++) {
      const mix = (V, n) => { const w = rw(n); const i = r.int(0, n); return w.slice(0, i) + V + w.slice(i) }
      const G = r.pick([
        () => ({ S: [mix('A', r.int(3, 5))], A: [`${rw(2)}BB${rw(1)}`, rw(r.int(3, 5))], B: [`${x}B${y}`, x + y] }),
        () => ({ S: [mix('A', r.int(2, 4)), mix('B', 2)], A: [`${x}A${y}`, `${rw(1)}B`], B: [`${rw(1)}B${rw(1)}`, rw(2)] }),
        () => ({ S: [`${x}S${rw(2)}`, 'A'], A: [`${rw(1)}A${rw(1)}`, rw(r.int(1, 3))] }),
        () => ({ S: ['AB'], A: [`${x}A${rw(1)}`, rw(2)], B: [`${rw(2)}B`, rw(1)] }),
        () => ({ S: [`${rw(1)}A${rw(1)}A`], A: [mix('A', r.int(2, 3)), rw(r.int(1, 2))] }),
      ])()
      if (Object.values(G).some((rs) => new Set(rs).size < rs.length)) continue
      const low = (p, q, c) => { const v = least(G, { [x]: p, [y]: q }); return { v, m: v.S + c } }
      const nx = `n_{${x}}(s)`
      const ny = `n_{${y}}(s)`
      const len = [...genG(G, 13).S].sort((a, b) => a.length - b.length || (a < b ? -1 : 1))
      if (len.length < 4) continue
      // weight p·nx + q·ny + c ≥ 0 as "for every"; its negation as "there is".
      const W = [[1, -1, 0, `${nx} \\ge ${ny}`, `${nx} < ${ny}`], [-1, 1, 0, `${nx} \\le ${ny}`, `${nx} > ${ny}`], [-1, 2, 0, `${nx} \\le 2\\,${ny}`, `${nx} > 2\\,${ny}`], [2, -1, 0, `${ny} \\le 2\\,${nx}`, `${ny} > 2\\,${nx}`], [1, -1, -1, `${nx} > ${ny}`, `${nx} \\le ${ny}`], [-1, 1, -1, `${nx} < ${ny}`, `${nx} \\ge ${ny}`], [1, -1, 1, `${ny} \\le ${nx} + 1`, `${ny} > ${nx} + 1`], [-1, 1, 1, `${nx} \\le ${ny} + 1`, `${nx} > ${ny} + 1`]]
      const f = (w, [p, q, c]) => p * cnt(w, x) + q * cnt(w, y) + c
      const it = []
      let fine = true
      for (const w of W) {
        const { v, m } = low(...w)
        const all = m >= 0
        const cx = len.find((z) => f(z, w) < 0)
        if (!all && !cx) { fine = false; break }
        const small = w[0] === 1 && w[1] === -1 ? `$${nx} - ${ny}$` : w[0] === -1 && w[1] === 1 ? `$${ny} - ${nx}$` : w[0] === -1 ? `$2\\,${ny} - ${nx}$` : `$2\\,${nx} - ${ny}$`
        const y1 = all ? `The least value of ${small} over all strings of the language is ${v.S}, so this always holds.` : ''
        it.push([`For every string $s \\in L(G)$, $${w[3]}$`, all, all ? y1 : `The string ${show(cx)} has ${many(cnt(cx, x), x)} and ${many(cnt(cx, y), y)}, which breaks it.`, w])
        it.push([`There is a string $s \\in L(G)$ with $${w[4]}$`, !all, all ? `The least value of ${small} over all strings of the language is ${v.S}, so no such string exists.` : `The string ${show(cx)} has ${many(cnt(cx, x), x)} and ${many(cnt(cx, y), y)}.`, w])
      }
      if (!fine || it.filter((z) => z[1] && z[0].startsWith('For')).length < 1 || it.filter((z) => z[1] && z[0].startsWith('There')).length < 2) continue
      const seen = new Set()
      const pickd = r.shuffle(it).filter((z) => { const key = z[3].slice(0, 3).join(); if (seen.has(key)) return false; seen.add(key); return true })
      if (!pickd.some((z) => z[1]) || pickd.filter((z) => z[1]).length > pickd.length - 1) continue
      const ops = four(r, pickd, r.pick([1, 2, 2, 3]))
      const net = (b) => cnt(b, x) - cnt(b, y)
      return {
        t: `Consider the following context-free grammar $G$ with start symbol $S$.\n\n${gTx(G)}\n\nFor a string $s$ in the language $L(G)$, let $${nx}$ and $${ny}$ be the numbers of $${x}$'s and $${y}$'s in $s$. Which of the following statements is/are TRUE?`,
        msq: ops.map((z) => z.slice(0, 3)),
        ap: 'Count what each rule adds. The total for a string is the sum over the rules used, so a rule used again and again shows how the counts can grow.',
        con: ['Counts of terminals in a grammar', 'For all and there exists'],
        st: [
          ['What each rule adds', tbl(['Rule', `${x}'s`, `${y}'s`, `${x}'s minus ${y}'s`], Object.entries(G).flatMap(([v, rs]) => rs.map((b) => [`$${v} \\to ${b}$`, cnt(b, x), cnt(b, y), net(b)])))],
          ['Rules that can be repeated', `${Object.entries(G).flatMap(([v, rs]) => rs.filter((b) => b.includes(v)).map((b) => `- $${v} \\to ${b}$ can be used any number of times. Each use changes ${x}'s minus ${y}'s by ${net(b)}.`)).join('\n')}`],
          ['Shortest strings', `Some short strings: ${len.slice(0, 5).map((w) => `${show(w)} (${many(cnt(w, x), x)}, ${many(cnt(w, y), y)})`).join(', ')}.`],
          ['Judge the statements', ops.map((z) => `- ${z[0]}: **${z[1] ? 'true' : 'false'}**. ${z[2]}`).join('\n')],
        ],
        pit: ['One string is enough to prove "there is" and to break "for every". A few good examples do not prove "for every".'],
        chk: () => { const S = [...genG(G, 15).S]; return ops.every((z) => { const neg = S.some((w) => f(w, z[3]) < 0); return z[0].startsWith('There') ? z[1] === neg : z[1] === !neg }) },
      }
    }
    throw new Error('redraw')
  },
})

/* ── Regular expressions ── */
F({
  id: 'toc-regex-of-dfa', s, tp: 'regular', m: 2, w: 1.7, tpl: 'toc.regex', tags: ['regular-expression', 'dfa', 'state-elimination'], basis: ['cse-2024-2-cs-31', 'cse-2023-cs-4', 'cse-2022-cs-2', 'cse-2016-1-cs-18'],
  gen(r) {
    const sig = r.pick(SIGS)
    const nm = r.pick(NAMES)
    const [D, fig] = drawn(() => rdfa(r, r.pick([3, 3, 3, 4]), sig, (M) => { const e = elim(M, nm); return M.f.filter(Boolean).length <= 2 && e.r.length >= 5 && e.r.length <= 26 && countLen(M, 5) >= 2 }), (x) => dfaFig(x, nm))
    const e = elim(D, nm)
    const alt = []
    const dd = D.d.map((t) => [...t])
    for (let i = 0; i < D.d.length; i++) {
      const f = D.f.map((v, j) => (j === i ? !v : v))
      if (f.some(Boolean)) alt.push([{ ...D, f }, `It treats ${nm(i)} as ${f[i] ? 'an accepting' : 'a non-accepting'} state.`])
      for (let c = 0; c < 2; c++) for (let t = 0; t < D.d.length; t++) if (t !== dd[i][c]) { const d = dd.map((x) => [...x]); d[i][c] = t; alt.push([{ ...D, d }, `It uses a wrong move from ${nm(i)} on ${sig[c]}.`]) }
    }
    const cand = []
    const seen = new Set([canon(D)])
    for (const [A, w] of r.shuffle(alt)) {
      const x = elim(A, nm).r
      if (!x || x.length > 30 || Math.abs(x.length - e.r.length) > 11) continue
      const M = rx(x, sig)
      const key = canon(M)
      if (seen.has(key)) continue
      seen.add(key)
      const a = witness(M, D)
      const b = witness(D, M)
      const extra = a !== null && (b === null || a.length <= b.length)
      cand.push([x, `${w} ${show(extra ? a : b)} is ${extra ? 'described by this expression, but the DFA rejects it' : 'accepted by the DFA, but this expression does not describe it'}.`, extra ? a : b])
    }
    if (cand.length < 3) throw new Error('redraw')
    const ws = cand.sort((a, b) => b[2].length - a[2].length).slice(0, 3)
    return {
      t: `Consider the DFA over ${sigTx(sig)} shown in the figure. Which one of the following regular expressions represents the language accepted by it? ($+$ means union.)`,
      fig, mcq: { c: [tx(e.r), 'State elimination on the DFA gives this expression.'], w: ws.map((x) => [tx(x[0]), x[1]]) },
      ap: 'Use state elimination: remove the states one by one and write what each removed state contributes. Or reject options with short strings.',
      con: ['State elimination', 'Regular expressions and DFAs'],
      st: [
        ['Add a new start and a new end', 'Put an $\\varepsilon$-arrow from a new start to the start state, and $\\varepsilon$-arrows from every accepting state to a new end.', dScene(D, nm)],
        ['Remove the states one by one', `For a path in, loop, out, write in $\\cdot$ loop$^* \\cdot$ out.\n\n${e.log.map(([q, l]) => `- Remove ${nm(q)}. ${l.length ? `New labels: ${l.join('; ')}.` : 'It lies on no path to the end, so nothing is added.'}`).join('\n')}`],
        ['Reject the other options with one string each', ws.map((x) => `- ${tx(x[0])}: test ${show(x[2])}. The DFA ${acc(D, x[2]) ? 'accepts' : 'rejects'} it, the expression says the opposite.`).join('\n')],
      ],
      sc: 'In the exam, test the empty string and the strings of length 1 and 2 on all options. This often leaves only one.',
      pit: ['The start state being an accepting state means that $\\varepsilon$ must be in the language.'],
      chk: () => { const J = [e.r, ...ws.map((x) => x[0])].map(js); const W = words(sig, 9); return W.every((w) => J[0].test(w) === acc(D, w)) && J.slice(1).every((x) => W.some((w) => x.test(w) !== acc(D, w))) },
    }
  },
})
const RB = (a, b) => [
  `(${a}+${b})*`, `(${a}*${b}*)*`, `(${a}*+${b}*)*`, `(${a}*${b})*${a}*`, `${a}*(${b}${a}*)*`, `(${b}*${a}*)*`, `(${a}+${b}${a}*)*`, `(${a}+${a}${b}*+${b})*`,
  `(${a}*${b})*`, `(${a}+${b})*${b}+ε`, `(${a}*${b}${b}*)*`, `(${a}*${b}*${b})*`, `(ε+${a}+${b})*${b}`, `(${a}+${b})*${b}`, `${a}*${b}(${a}*${b})*`, `(${a}*${b})*${b}`,
  `(${b}${a}*)*`, `${b}(${a}+${b})*+ε`, `(${b}${b}*${a}*)*`, `${b}(${a}+${b})*`, `(${b}${a}*)*${b}${a}*`, `${b}${a}*(${b}${a}*)*`,
  `(${a}${b})*${a}`, `${a}(${b}${a})*`, `(${a}${b})*`, `(${b}${a})*`, `${a}(${b}${a})*${b}+ε`, `(${a}${b})*${a}${b}+ε`, `${a}${b}(${a}${b})*`, `${a}(${b}${a})*${b}`,
  `(${a}+${b}${a})*`, `(${a}+${b}${a})*(ε+${b})`, `(${b}+ε)(${a}+${a}${b})*`, `(${a}+${a}${b})*`, `${a}*(${b}${a}${a}*)*(ε+${b})`, `(${a}*${b}${a})*${a}*`, `${a}*(${b}${a}${a}*)*`, `(${b}+ε)(${a}${a}*${b})*${a}*`,
  `${a}*${b}*`, `${a}*+${b}*`, `${a}*${b}${b}*+${a}*`, `${a}*+${a}*${b}*`, `${a}${a}*${b}*+${b}*`, `(${a}${b})*+${a}*${b}*`,
  `(${a}${a}+${b})*`, `(${b}*${a}${a})*${b}*`, `${b}*(${a}${a}${b}*)*`, `(${a}${a}*+${b})*`, `(${a}${a})*(${b}(${a}${a})*)*`, `(${a}${a}${b}*)*`, `(${a}${a})*${b}*`,
]
F({
  id: 'toc-regex-equivalent', s, tp: 'regular', m: 1, w: 1.7, tpl: 'toc.regex', tags: ['regular-expression', 'equivalence', 'regular-languages'], basis: ['cse-2020-cs-7', 'cse-2021-2-cs-47', 'cse-2024-2-cs-12', 'cse-2022-cs-2'],
  gen(r) {
    const sig = r.pick(SIGS)
    const [a, b] = r.shuffle(sig)
    const B = RB(a, b).map((x) => [x, rx(x, sig)])
    const grp = (x) => B.filter((y) => canon(y[1]) === canon(x[1]) && y[0] !== x[0])
    const base = r.pick(B.filter((x) => grp(x).length >= 2))
    const eq = r.shuffle(grp(base))
    const far = B.filter((x) => canon(x[1]) !== canon(base[1])).map((x) => { const p = witness(x[1], base[1]); const q = witness(base[1], x[1]); return [x[0], p !== null && (q === null || p.length <= q.length) ? p : q, p !== null && (q === null || p.length <= q.length)] })
    // Prefer near misses: those that first differ on longer strings.
    const near = r.shuffle(far).sort((x, y) => y[1].length - x[1].length).slice(0, 14)
    const nT = r.pick([1, 2, 2, 3])
    const T = eq.slice(0, Math.min(nT, eq.length))
    const N = r.sample(near, 4 - T.length)
    const D = base[1]
    const ops = [...T.map((x) => [tx(x[0]), true, 'It gives the same minimal DFA, so it describes the same language.', x[0]]), ...N.map(([x, w, e]) => [tx(x), false, `The string ${show(w)} is ${e ? 'described by this expression but not by $r$' : 'described by $r$ but not by this expression'}.`, x])]
    return {
      t: `Consider the regular expression $r = ${tx(base[0]).slice(1)} over ${sigTx(sig)}, where $+$ means union. Which of the following regular expressions is/are equivalent to $r$?`,
      msq: ops.map((x) => x.slice(0, 3)),
      ap: 'Describe the language of r in words. Then look for a short string that is in one expression and not in the other.',
      con: ['Equivalence of regular expressions', 'Test strings', 'Minimal DFA'],
      st: [
        ['Understand the expression', `The shortest strings of $r$ are ${words(sig, 5).filter((w) => acc(D, w)).slice(0, 8).map(show).join(', ')}. Among the strings of length at most 2, it leaves out ${words(sig, 2).filter((w) => !acc(D, w)).map(show).join(', ') || 'nothing'}.`],
        ['Its minimal DFA', minTable(D)],
        ['Compare the options', ops.map((x) => `- ${x[0]}: **${x[1] ? 'equivalent' : 'not equivalent'}**. ${x[2]}`).join('\n')],
      ],
      pit: ['Always test $\\varepsilon$ first. Then test strings that start with the other symbol and strings that repeat a symbol.'],
      chk: () => { const J = js(base[0]); return ops.every((x) => { const Q = js(x[3]); return x[1] === words(sig, 9).every((w) => J.test(w) === Q.test(w)) }) },
    }
  },
})

/* ── Regular or not ── */
const splits = (w, f, lo = 0) => range(lo, w.length - lo).some((i) => f(w.slice(0, i), w.slice(i)))
const pal2 = (w) => w.length % 2 === 0 && w === rev(w)
/** [language, regular?, predicate, reason, one-letter alphabet?] over the letters a and b. */
const WR = (a, b) => {
  const Sg = `\\{${[a, b].sort().join(', ')}\\}`
  const na = (w) => cnt(w, a)
  const nb = (w) => cnt(w, b)
  const occ2 = (w, u) => range(0, w.length).filter((i) => w.startsWith(u, i)).length
  return [
    [`\\{\\, w x w^R \\mid w, x \\in ${Sg}^+ \\,\\}`, 1, (w) => w.length >= 3 && w[0] === w.at(-1), 'A one-symbol $w$ is always enough, because $x$ can take the rest. So the language is: length at least 3 and the first symbol equals the last symbol.'],
    [`\\{\\, w x w \\mid w \\in \\{${a}\\}^+,\\ x \\in ${Sg}^+ \\,\\}`, 1, (w) => w.length >= 3 && w[0] === a && w.at(-1) === a, `$w = ${a}$ is always enough, because $x$ can take the rest. So the language is: length at least 3, starting and ending with ${a}.`],
    [`\\{\\, w x w \\mid w, x \\in ${Sg}^+ \\,\\}`, 0, (w) => range(1, Math.floor((w.length - 1) / 2)).some((i) => w.endsWith(w.slice(0, i))), `Here $w$ must appear again in the same order, and a short $w$ may not work. For the strings $${a}^n ${b}\\, x'\\, ${a}^n ${b}$ the machine must remember $n$, which can be any number.`],
    [`\\{\\, w \\in ${Sg}^* \\mid w \\text{ has as many substrings } ${a}${b} \\text{ as substrings } ${b}${a} \\,\\}`, 1, (w) => occ2(w, a + b) === occ2(w, b + a), `The two kinds of change alternate, so their numbers are equal exactly when $w$ is empty or its first and last symbols are the same.`],
    [`\\{\\, w \\in ${Sg}^* \\mid \\text{every prefix } u \\text{ of } w \\text{ satisfies } |n_{${a}}(u) - n_{${b}}(u)| \\le 2 \\,\\}`, 1, (w) => { let d = 0; for (const c of w) { d += c === a ? 1 : -1; if (Math.abs(d) > 2) return false } return true }, 'The difference can take only the five values from $-2$ to $2$, plus a dead state. A finite automaton can follow it.'],
    [`\\{\\, w \\in ${Sg}^* \\mid \\text{every prefix } u \\text{ of } w \\text{ satisfies } n_{${a}}(u) \\ge n_{${b}}(u) \\,\\}`, 0, (w) => { let d = 0; for (const c of w) { d += c === a ? 1 : -1; if (d < 0) return false } return true }, 'The difference has no upper limit, so finitely many states cannot follow it.'],
    [`\\{\\, xy \\mid x, y \\in ${Sg}^*,\\ |x| = |y| \\,\\}`, 1, (w) => w.length % 2 === 0, 'There is no condition on the symbols. The language is just all strings of even length.'],
    [`\\{\\, xy \\mid x, y \\in ${Sg}^*,\\ |x| = |y|,\\ x \\ne y \\,\\}`, 0, (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) !== w.slice(w.length / 2), 'If it were regular, then the even-length strings outside it, which form $\\{ww\\}$, would be regular too. They are not.'],
    [`\\{\\, xy \\mid x, y \\in ${Sg}^*,\\ n_{${a}}(x) = n_{${b}}(y) \\,\\}`, 1, (w) => splits(w, (x, y) => na(x) === nb(y)), `Move the cut from left to right. Each step raises $n_{${a}}(x) - n_{${b}}(y)$ by exactly 1, from a value $\\le 0$ to a value $\\ge 0$. So some cut always works and the language is $${Sg}^*$.`],
    [`\\{\\, xy \\mid x, y \\in ${Sg}^*,\\ |x| = |y|,\\ n_{${a}}(x) = n_{${b}}(y) \\,\\}`, 0, (w) => w.length % 2 === 0 && na(w.slice(0, w.length / 2)) === nb(w.slice(w.length / 2)), `Its strings of the form $${a}^* ${b}^*$ are exactly $${a}^n ${b}^n$, which is not regular.`],
    [`\\{\\, x w w^R y \\mid x, y \\in ${Sg}^*,\\ w \\in ${Sg}^+ \\,\\}`, 1, (w) => w.includes(a + a) || w.includes(b + b), `The middle of $w w^R$ is a doubled symbol, and a doubled symbol alone is enough. So the language is: strings that contain ${a}${a} or ${b}${b}.`],
    [`\\{\\, w w^R x \\mid w, x \\in ${Sg}^+ \\,\\}`, 0, (w) => range(1, Math.floor((w.length - 1) / 2)).some((i) => pal2(w.slice(0, 2 * i))), `The string must start with a palindrome of even length. For $(${a}${b})^n (${b}${a})^n ${a}$ no short palindrome helps, so the machine must remember $n$.`],
    [`\\{\\, w w^R \\mid w \\in \\{${a}\\}^* \\,\\}`, 1, (w) => w.length % 2 === 0 && !w.includes(b), `With only one symbol, $w w^R$ is just $${a}^{2n}$. The language is $(${a}${a})^*$.`],
    [`\\{\\, w w^R \\mid w \\in ${Sg}^* \\,\\}`, 0, pal2, `The strings $${a}^n ${b}${b}\\, ${a}^n$ force the machine to remember $n$.`],
    [`\\{\\, w w \\mid w \\in ${Sg}^* \\,\\}`, 0, (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), `The strings $${a}^n ${b}\\, ${a}^n ${b}$ force the machine to remember $n$.`],
    [`\\{\\, w \\in ${Sg}^* \\mid n_{${a}}(w) \\times n_{${b}}(w) \\text{ is even} \\,\\}`, 1, (w) => (na(w) * nb(w)) % 2 === 0, 'Only the parities of the two counts matter, so four states are enough.'],
    [`\\{\\, w \\in ${Sg}^* \\mid n_{${a}}(w) - n_{${b}}(w) \\text{ is divisible by } 3 \\,\\}`, 1, (w) => (na(w) - nb(w)) % 3 === 0, 'Only the difference modulo 3 matters, so three states are enough.'],
    [`\\{\\, w \\in ${Sg}^* \\mid n_{${a}}(w) \\ne n_{${b}}(w) \\,\\}`, 0, (w) => na(w) !== nb(w), 'If it were regular, its complement, the strings with equal counts, would be regular too. It is not.'],
    [`\\{\\, w \\in ${Sg}^* \\mid n_{${a}}(w) < n_{${b}}(w) \\,\\}`, 0, (w) => na(w) < nb(w), `After $${a}^n$ the machine must know $n$ to judge how many ${b}'s are enough.`],
    [`\\{\\, x w y \\mid x, y \\in ${Sg}^*,\\ w \\in ${Sg}^+,\\ n_{${a}}(w) = n_{${b}}(w) \\,\\}`, 1, (w) => w.includes(a + b) || w.includes(b + a), `A part with equal counts contains ${a}${b} or ${b}${a}, and one such pair is enough. So the language is: strings that contain both symbols.`],
    [`\\{\\, w \\in ${Sg}^* \\mid w \\text{ has a longer run of } ${a}\\text{'s than any run of } ${b}\\text{'s} \\,\\}`, 0, (w) => { const m = (c) => Math.max(0, ...(w.match(new RegExp(`${c}+`, 'g')) ?? []).map((x) => x.length)); return m(a) > m(b) }, 'The machine must remember the longest run so far, and it has no limit.'],
    [`\\{\\, ${a}^{n^2} \\mid n \\ge 0 \\,\\}`, 0, (w) => !w.includes(b) && Number.isInteger(Math.sqrt(w.length)), 'The lengths of a regular language over one symbol repeat with a fixed period from some point on. The gaps between squares keep growing.'],
    [`\\{\\, ${a}^n \\mid n \\text{ is divisible by } 2 \\text{ or by } 3 \\,\\}`, 1, (w) => !w.includes(b) && (w.length % 2 === 0 || w.length % 3 === 0), 'Only the length modulo 6 matters.'],
  ]
}
const okWord = new Map()
const RN = ['cse-2025-1-cs-34', 'cse-2022-cs-37', 'cse-2021-2-cs-36', 'cse-2025-2-cs-42']
F({
  id: 'toc-regular-words', s, tp: 'regular', m: 2, w: 1.5, lv: 3, tpl: 'toc.regornot', tags: ['regular-languages', 'non-regular', 'myhill-nerode'], basis: RN,
  gen(r) {
    const sig = r.pick(SIGS)
    const [a, b] = r.shuffle(sig)
    const neg = r.bool(0.3)
    const bank = WR(a, b)
    const ops = four(r, bank.map((x) => [`$${x[0]}$`, !!x[1] !== neg, `${x[1] ? 'Regular' : 'Not regular'}. ${x[3]}`, x]), r.pick([1, 2, 2, 3]))
    return {
      t: `Which of the following languages is/are ${neg ? '**not** regular' : 'regular'}? ($w^R$ is the reverse of $w$, and $n_{${a}}(w)$ is the number of $${a}$'s in $w$.)`,
      msq: ops.map((x) => x.slice(0, 3)),
      ap: 'Do not trust the form of the definition. First ask which strings are really in the language, often with the shortest choice of w. Then ask what must be remembered.',
      con: ['Myhill-Nerode theorem', 'Free parts hide conditions', 'Finite memory'],
      st: [
        ['The method', 'A free part such as $x$ or $y$ can absorb almost everything, so test if a one-symbol $w$ is always enough. If finitely many facts about the past are enough, the language is regular.'],
        ['The regular ones', ops.filter((x) => x[3][1]).map((x) => `- ${x[0]}: ${x[3][3]}`).join('\n') || 'None of the four languages is regular.'],
        ['The others', ops.filter((x) => !x[3][1]).map((x) => `- ${x[0]}: ${x[3][3]}`).join('\n') || 'All four languages are regular.'],
      ],
      pit: ['$w x w^R$ with a free $x$ is regular, but $w x w$ is not. In the first, one symbol of $w$ is enough. In the second, it is not.'],
      chk: () => ops.every(([, , , x]) => { const key = x[0]; if (!okWord.has(key)) { const one = /n\^2|\\ge 0 \\,|divisible by } 2/.test(key) && !words([b], 1).slice(1).some(x[2]) && !x[2](a + b) && key.includes(`${a}^`) && !key.includes('w'); const [lo, hi] = one ? [mnBrute(x[2], [a], 8, 30), mnBrute(x[2], [a], 20, 30)] : [mnBrute(x[2], [a, b], 5, 7), mnBrute(x[2], [a, b], 7, 7)]; okWord.set(key, x[1] ? lo === hi : hi > lo) } return okWord.get(key) }),
    }
  },
})
const ER = (p, q) => [
  [`m + n \\text{ is divisible by } ${p}`, 1, (m, n) => (m + n) % p === 0, `Only the length modulo ${p} matters.`],
  [`m - n \\text{ is divisible by } ${q}`, 1, (m, n) => (m - n) % q === 0, `Only the two counts modulo ${q} matter.`],
  [`m \\ge ${p} \\text{ and } n \\le ${q}`, 1, (m, n) => m >= p && n <= q, 'Each count is compared with a constant.'],
  [`m \\times n \\text{ is even}`, 1, (m, n) => (m * n) % 2 === 0, 'Only the two parities matter.'],
  [`m \\times n \\le ${q}`, 1, (m, n) => m * n <= q, `If both counts are positive, only finitely many pairs fit. The rest is ${'$a^*$'} and ${'$b^*$'}.`],
  [`m \\le n \\le ${p + q}`, 1, (m, n) => m <= n && n <= p + q, 'Only finitely many strings satisfy this.'],
  [`m \\ge n \\text{ or } m \\le n + ${p}`, 1, () => true, 'Every pair satisfies at least one of the two conditions, so the language is $a^* b^*$.'],
  [`m \\equiv ${p % 2} \\pmod{${p}} \\text{ or } n \\ge ${q}`, 1, (m, n) => m % p === (p % 2) % p || n >= q, 'A remainder and a comparison with a constant need only finitely many states.'],
  [`m = n`, 0, (m, n) => m === n, 'The machine must remember $m$ exactly.'],
  [`m \\ne n`, 0, (m, n) => m !== n, 'Inside $a^* b^*$ its complement is $\\{a^n b^n\\}$, which is not regular.'],
  [`m = n + ${p}`, 0, (m, n) => m === n + p, 'A constant shift does not help: the machine must still remember $m$.'],
  [`m \\ge ${p}n`, 0, (m, n) => m >= p * n, `After $a^m$ the machine must know how many $b$'s are allowed, and this has no limit.`],
  [`m \\le n + ${q}`, 0, (m, n) => m <= n + q, `After $a^m$ the machine must know how many $b$'s are needed, and this has no limit.`],
  [`m = n \\text{ and } m \\ge ${p + q}`, 0, (m, n) => m === n && m >= p + q, 'A regular language stays regular if finitely many strings are added. Adding the short ones gives $\\{a^n b^n\\}$, which is not regular.'],
  [`m = ${p}n \\text{ or } n = ${p}m`, 0, (m, n) => m === p * n || n === p * m, 'After $a^m$, the longest allowed run of $b$ depends on $m$, which has no limit.'],
  [`m + n \\text{ is a perfect square}`, 0, (m, n) => Number.isInteger(Math.sqrt(m + n)), 'The allowed lengths do not repeat with any fixed period.'],
  [`m \\text{ and } n \\text{ are both even and } m > n`, 0, (m, n) => m % 2 === 0 && n % 2 === 0 && m > n, 'The parities are easy, but the comparison of two unlimited counts is not.'],
]
F({
  id: 'toc-regular-exponents', s, tp: 'regular', m: 1, w: 1.4, tpl: 'toc.regornot', tags: ['regular-languages', 'non-regular', 'pumping-lemma'], basis: ['cse-2014-2-cs-36', 'cse-2015-2-cs-51', 'cse-2019-cs-15', 'cse-2025-2-cs-42'],
  gen(r) {
    const [x, y] = r.shuffle(r.pick(SIGS))
    const bank = ER(r.int(2, 5), r.int(2, 6))
    const fixT = (t) => t.replace(/(?<=\$)([^$]*)(?=\$)/g, (z) => z.replace(/(?<![\\a-z])[ab](?=[\^,' $}]|$)/g, (c) => (c === 'a' ? x : y)))
    const nReg = r.pick([1, 1, 2, 2, 0, 3])
    const Ls = r.shuffle([...r.sample(bank.filter((z) => z[1]), nReg), ...r.sample(bank.filter((z) => !z[1]), 3 - nReg)])
    const nm = (S) => (S.length === 0 ? 'None of the three languages' : S.length === 3 ? 'All three languages' : `${and(S.map((i) => `$L_${i + 1}$`))} only`)
    const sets = [[], [0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]]
    const key = [0, 1, 2].filter((i) => Ls[i][1])
    const dist = (S) => [0, 1, 2].filter((i) => S.includes(i) !== key.includes(i))
    const ws = r.shuffle(sets.filter((S) => dist(S).length)).sort((p, q) => dist(p).length - dist(q).length).slice(0, 3)
    return {
      t: `Consider the following languages over ${sigTx([x, y].sort())}, where $m, n \\ge 0$.\n\n${Ls.map((l, i) => `$$L_${i + 1} = \\{\\, ${x}^m ${y}^n \\mid ${l[0]} \\,\\}$$`).join('\n\n')}\n\nWhich of these languages are regular?`,
      mcq: { c: [nm(key), 'Each language is judged correctly.'], w: ws.map((S) => { const i = dist(S)[0]; return [nm(S), `Wrong about $L_${i + 1}$, which is ${Ls[i][1] ? 'regular' : 'not regular'}. ${fixT(Ls[i][3])}`] }) },
      ap: `Ask what a machine must remember after reading $${x}^m$. If finitely many cases are enough, the language is regular.`,
      con: ['Finite memory', 'Pumping lemma', 'Myhill-Nerode theorem'],
      st: [...Ls.map((l, i) => [`Judge $L_${i + 1}$`, `$L_${i + 1}$ is **${l[1] ? 'regular' : 'not regular'}**. ${fixT(l[3])}`]), ['Collect', `${nm(key)} ${key.length === 1 ? 'is' : key.length ? 'are' : 'is'} regular.`]],
      pit: ['Comparing a count with a constant, or taking it modulo a constant, is regular. Comparing two unlimited counts with each other is not, unless the condition is always true or allows only finitely many strings.'],
      chk: () => Ls.every((l) => { const c = (M) => new Set(range(0, M).map((m) => range(0, 20).map((i) => range(0, 130).map((n) => (l[2](m + i, n) ? 1 : 0)).join('')).join())).size; const [lo, hi] = [c(13), c(22)]; return l[1] ? lo === hi : hi > lo }),
    }
  },
})

/* ── Counting strings ── */
const SR = (a, b) => [...RP(a, b), `${a}*+${b}*`, `${a}${b}*+${b}${a}*`, `(${a}+${b})*${a}`, `${b}*${a}${b}*(${a}${b}*${a}${b}*)*`, `(${a}+${b})(${a}+${b})*${b}`, `${a}(${a}+${b})*`, `${b}*(${a}+ε)${b}*`, `((${a}+${b})(${a}+${b}))*`, `(${a}${b}*${a}+${b})*`]
F({
  id: 'toc-count-two-regexes', s, tp: 'regular', m: 2, w: 1.1, lv: 3, tpl: 'toc.strcount', tags: ['regular-expression', 'counting-strings', 'closure-properties'], basis: ['cse-2024-1-cs-51', 'cse-2024-2-cs-52', 'cse-2021-2-cs-17'],
  gen(r) {
    const sig = r.pick(SIGS)
    const [a, b] = r.shuffle(sig)
    const [p, q] = r.sample(SR(a, b), 2)
    const n = r.int(4, 6)
    const [P, Q] = [rx(p, sig), rx(q, sig)]
    const V = r.pick(['neither', 'both', 'first', 'one'])
    const say = { neither: 'neither in $r$ nor in $s$', both: 'in both $r$ and $s$', first: 'in $r$ but not in $s$', one: 'in exactly one of $r$ and $s$' }[V]
    const fn = { neither: (x, y) => !x && !y, both: (x, y) => x && y, first: (x, y) => x && !y, one: (x, y) => x !== y }[V]
    const at = (D) => range(0, n).map((l) => countLen(D, l))
    const [cp, cq, cb, tot] = [at(P), at(Q), at(prod(P, Q, (x, y) => x && y)), range(0, n).map((l) => 2 ** l)]
    const N = sum(at(prod(P, Q, fn)))
    if (N < 3 || sum(cb) < 2 || sum(cb) === sum(cp) || sum(cb) === sum(cq)) return null
    const [A, B, X, U] = [cp, cq, cb, tot].map(sum)
    const f = { neither: `$${U} - (${A} + ${B} - ${X}) = ${N}$`, both: `the column "both" gives $${N}$`, first: `$${A} - ${X} = ${N}$`, one: `$(${A} - ${X}) + (${B} - ${X}) = ${N}$` }[V]
    const com = words(sig, n).filter((w) => acc(P, w) && acc(Q, w))
    return {
      t: `Consider the following two regular expressions over ${sigTx(sig)}, where $+$ means union.\n\n$$r = ${tx(p).slice(1, -1)}$$\n\n$$s = ${tx(q).slice(1, -1)}$$\n\nThe number of strings of length at most ${n} (including $\\varepsilon$) that are ${say} is ______.`,
      nat: N, ap: 'Count the strings of each length in r, in s, and in both. Then use inclusion and exclusion.',
      con: ['Counting strings by length', 'Inclusion and exclusion'],
      st: [
        ['Understand each expression', `Short strings of $r$: ${words(sig, 5).filter((w) => acc(P, w)).slice(0, 7).map(show).join(', ')}, and so on.\n\nShort strings of $s$: ${words(sig, 5).filter((w) => acc(Q, w)).slice(0, 7).map(show).join(', ')}, and so on.`],
        ['Find the common strings', `Up to length ${n}, the strings in both are ${com.length <= 12 ? com.map(show).join(', ') : `${com.slice(0, 10).map(show).join(', ')} and ${com.length - 10} more`}.`],
        ['Count for each length', tbl(['Length', 'all strings', 'in $r$', 'in $s$', 'in both'], [...range(0, n).map((l) => [l, tot[l], cp[l], cq[l], cb[l]]), ['Total', U, A, B, X]])],
        ['Combine', `The strings ${say}: ${f}.`],
      ],
      pit: ['Remember to subtract the strings that lie in both languages, and to include the empty string when you count all strings.'],
      chk: () => { const [J, K2] = [js(p), js(q)]; return words(sig, n).filter((w) => fn(J.test(w), K2.test(w))).length },
    }
  },
})
F({
  id: 'toc-count-from-dfa', s, tp: 'regular', m: 1, w: 0.9, tpl: 'toc.strcount', tags: ['dfa', 'counting-strings', 'regular-expression'], basis: ['cse-2014-3-cs-15', 'cse-2021-2-cs-17', 'cse-2024-2-cs-52'],
  gen(r) {
    const sig = r.pick(SIGS)
    const [a, b] = r.shuffle(sig)
    const V = r.pick(['fig', 'fig', 'miss', 'cond'])
    if (V === 'miss') {
      const src = r.pick([...SR(a, b), `(${a}+${b}${a})*(ε+${b}+${b}${b})`, `${b}*(${a}${b})*${a}*`, `${a}*${b}*${a}*`, `(${b}+ε)(${a}${b})*${a}*${b}*`, `${a}*(${b}${a})*${b}*`, `${b}*${a}*(${b}${a}*+ε)`, `(ε+${a})(ε+${b})(ε+${a})(${a}+${b}${b})*`, `(${a}+${b}+ε)(${a}${b}+${b}${a}+${a}${a})*`, `${b}*(${a}+${a}${a}+ε)${b}*${a}*`, `(${a}${b}*+${b}${b})*${a}*`])
      const D = rx(src, sig)
      const co = { ...D, f: D.f.map((v) => !v) }
      const w = shortest(co)
      if (w === null || w.length < 2) return null
      return {
        t: `The length of the shortest string over ${sigTx(sig)} that is **not** in the language of the regular expression ${tx(src)} is ______. ($+$ means union.)`,
        nat: w.length, ap: 'Go through the strings by length and test if the expression can produce each of them. Stop at the first failure.',
        con: ['Regular expressions', 'Shortest string outside a language'],
        st: [[`Lengths below ${w.length}`, `All strings of length at most ${w.length - 1} can be produced: ${words(sig, w.length - 1).slice(0, 16).map(show).join(', ')}${2 ** w.length - 1 > 16 ? ' and the rest' : ''}.`], [`Length ${w.length}`, `The string ${show(w)} cannot be produced. No way to cut it fits the expression.`], ['Check with the DFA', `The minimal DFA reaches a non-accepting state for the first time after ${w.length} symbols:\n\n${minTable(D)}`]],
        pit: ['The empty string counts as a string of length 0. Test it first.'],
        chk: () => words(sig, 9).find((x) => !js(src).test(x)).length,
      }
    }
    const n = r.int(4, 7)
    if (V === 'cond') {
      const c = r.pick(CP[sig.join('')])
      const N = countLen(c.D, n)
      const M = minim(c.D)
      if (N < 3 || N > 90 || N === 2 ** n || M.d.length > 7) return null
      return {
        t: `The number of strings $w$ of length exactly ${n} over ${sigTx(sig)} such that ${c.t} is ______.`,
        nat: N, ap: 'Build a small DFA for the condition and count, length by length, how many strings end in each state.',
        con: ['Counting strings with a DFA'],
        st: [['A DFA for the condition', minTable(M)], ['Count by length', lvTable(M, n)], ['Read the last row', `Add the accepting states: $${levels(M, n)[n].filter((_, i) => M.f[i]).join(' + ')}${fSt(M).length > 1 ? ` = ${N}` : ''}$.`]],
        pit: ['Add only the accepting states in the last row. The other strings do not satisfy the condition.'],
        chk: () => ofLen(sig, n).filter(c.p).length,
      }
    }
    const nm = r.pick(NAMES)
    const [D, fig] = drawn(() => rdfa(r, r.pick([3, 4]), sig, (M) => { const N = countLen(M, n); return N > 3 && N < 2 ** n - 3 && N !== 2 ** (n - 1) }), (x) => dfaFig(x, nm))
    const N = countLen(D, n)
    return {
      t: `Consider the DFA over ${sigTx(sig)} shown in the figure. The number of strings of length exactly ${n} that it accepts is ______.`,
      fig, nat: N, ap: 'Do not list the strings. Count how many strings of each length lead to each state, and move one symbol at a time.',
      con: ['Counting strings with a DFA', 'Dynamic programming on states'],
      st: [['Rule for one step', 'The number of strings of length $l + 1$ that reach a state is the sum over all arrows into it, counted once per symbol, of the numbers for length $l$.', dScene(D, nm)], ['Fill the table', lvTable(D, n, nm)], ['Read the last row', `Add the accepting states: $${levels(D, n)[n].filter((_, i) => D.f[i]).join(' + ')}${fSt(D).length > 1 ? ` = ${N}` : ''}$.`]],
      ver: `Every row of the table adds up to $2^l$. The last row adds up to $2^{${n}} = ${2 ** n}$.`,
      pit: ['An arrow with two labels carries two different strings, so it counts twice.'],
      chk: () => ofLen(sig, n).filter((w) => acc(D, w)).length,
    }
  },
})

/* ── Pushdown automata: [from, symbol or ε, top, push, to], empty stack accepts ── */
function pdaAcc(P, w) {
  const seen = new Set()
  const go = (q, i, st) => {
    if (!st) return i === w.length
    if (st.length > 2 * w.length + 3) return false
    const key = `${q}|${i}|${st}`
    if (seen.has(key)) return false
    seen.add(key)
    return P.some(([a, c, x, g, b]) => a === q && x === st[0] && (c === '' ? go(b, i, g + st.slice(1)) : w[i] === c && go(b, i + 1, g + st.slice(1))))
  }
  return go(0, 0, 'Z')
}
const PL = [
  ['j = i', (i, j) => j === i], ['j \\le i', (i, j) => j <= i], ['j \\ge i', (i, j) => j >= i], ['j = 2i', (i, j) => j === 2 * i], ['j \\le 2i', (i, j) => j <= 2 * i], ['j \\ge 2i', (i, j) => j >= 2 * i],
  ['i \\le j \\le 2i', (i, j) => i <= j && j <= 2 * i], ['i = 2j', (i, j) => i === 2 * j], ['i \\ge 2j', (i, j) => i >= 2 * j], ['i \\ne j', (i, j) => i !== j], ['', () => true],
].flatMap(([t, f]) => [[`i, j \\ge 0${t && `,\\ ${t}`}`, f, 0], [`i, j \\ge 1${t && `,\\ ${t}`}`, (i, j) => i > 0 && j > 0 && f(i, j), 1]])
const tabOf = (f) => range(0, 6).map((i) => range(0, 9).map((j) => (f(i, j) ? 1 : 0)).join('')).join()
function pdaFig(P, nm, title) {
  const lab = (a, b) => P.filter((t) => t[0] === a && t[4] === b).map(([, c, x, g]) => `${c || 'ε'}, ${x} / ${g || 'ε'}`)
  const [l0, l1, e] = [lab(0, 0), lab(1, 1), lab(0, 1)]
  const h = Math.max(l0.length, l1.length) * 20
  const y = h + 92
  const X = [120, 400]
  const node = (i) => `<circle cx="${X[i]}" cy="${y}" r="24"/>${T(X[i], y + 5, nm[i])}<path d="M${X[i] - 11},${y - 22} C${X[i] - 34},${y - 72} ${X[i] + 34},${y - 72} ${X[i] + 11},${y - 23}" marker-end="url(#ah)"/>`
  const stack = (x, base, ls) => ls.map((t, i) => T(x, base - (ls.length - 1 - i) * 20, t)).join('')
  return rawFig(520, y + 50, title, `${node(0)}${node(1)}<line x1="50" y1="${y}" x2="95" y2="${y}" marker-end="url(#ah)"/><line x1="144" y1="${y}" x2="375" y2="${y}" marker-end="url(#ah)"/>${stack(X[0], y - 68, l0)}${stack(X[1], y - 68, l1)}${stack(260, y - 12, e)}`)
}
F({
  id: 'toc-pda-language', s, tp: 'cfg', m: 2, w: 1.7, tpl: 'toc.pda', tags: ['pda', 'npda', 'context-free-languages'], basis: ['cse-2023-cs-30', 'cse-2021-1-cs-51', 'cse-2016-1-cs-43', 'cse-2015-1-cs-51'],
  gen(r) {
    const [a, b] = r.shuffle(r.pick(SIGS))
    const push = r.pick([[1], [2], [0, 1], [1, 2]])
    const sw = r.pick(['eps', 'b'])
    const ex = r.pick(['none', 'drain', 'more'])
    const nm = r.pick([['q0', 'q1'], ['p', 'q'], ['s', 't']])
    const P = [
      ...['Z', 'A'].flatMap((x) => push.map((n) => [0, a, x, 'A'.repeat(n) + x, 0])),
      ...(sw === 'eps' ? [[0, '', 'Z', 'Z', 1], [0, '', 'A', 'A', 1]] : [[0, b, 'A', '', 1]]),
      [1, b, 'A', '', 1], ...(ex === 'drain' ? [[1, '', 'A', '', 1]] : ex === 'more' ? [[1, b, 'Z', 'Z', 1]] : []), [1, '', 'Z', '', 1],
    ]
    const tab = tabOf((i, j) => pdaAcc(P, a.repeat(i) + b.repeat(j)))
    const key = PL.find((x) => tabOf(x[1]) === tab)
    need(key, `no language for ${push}/${sw}/${ex}`)
    const set = (x) => `$\\{\\, ${a}^i ${b}^j \\mid ${x[0]} \\,\\}$`
    const gap = (x) => { for (let n = 0; n < 12; n++) for (let i = 0; i <= n; i++) if (!!x[1](i, n - i) !== !!key[1](i, n - i)) return [i, n - i]; return null }
    const seen = new Set([tab])
    const near = r.shuffle(PL).filter((x) => { const z = tabOf(x[1]); if (seen.has(z)) return false; seen.add(z); return true }).map((x) => [x, gap(x)]).sort((x, y) => (y[1][0] + y[1][1]) - (x[1][0] + x[1][1]) || (y[0][2] === key[2]) - (x[0][2] === key[2]))
    const other = near.find((x) => x[0][2] !== key[2] && x[0][0].slice(9) === key[0].slice(9))
    const ws = r.sample([...new Set([...(other ? [other] : []), ...near.filter((x) => x[0][2] === key[2]).slice(0, 4)])], 3)
    const wd = ([i, j]) => show(a.repeat(i) + b.repeat(j))
    const fig = r.bool(0.65)
    const row = ([q, c, x, g, t]) => [`$${nm[q].replace(/(\d)/, '_$1')}$`, c ? k(c) : '$\\varepsilon$', `$${x}$`, g ? `$${g}$` : '$\\varepsilon$', `$${nm[t].replace(/(\d)/, '_$1')}$`]
    const head = ['State', 'Input', 'Top of stack (popped)', 'Pushed', 'New state']
    const [s0, s1] = nm.map((x) => `$${x.replace(/(\d)/, '_$1')}$`)
    const many2 = { 1: 'exactly one $A$', 2: 'exactly two $A$\'s', '0,1': 'either no $A$ or one $A$', '1,2': 'either one $A$ or two $A$\'s' }[push.join()]
    return {
      t: `Consider the pushdown automaton over ${sigTx([a, b].sort())} ${fig ? 'shown in the figure' : 'given by the table of moves below'}. The start state is ${s0}, and at the start the stack holds only the symbol $Z$. ${fig ? 'A label $c, X / \\gamma$ means: read $c$ (nothing if $c = \\varepsilon$), pop $X$ from the top of the stack, and push the string $\\gamma$, so that the first symbol of $\\gamma$ is the new top.' : 'In each move the machine pops the top symbol and pushes the string in the column "Pushed", so that its first symbol is the new top.'} The automaton is nondeterministic and accepts by empty stack after the whole input is read.${fig ? '' : `\n\n${tbl(head, P.map(row))}`}\n\nWhich one of the following is the language accepted by the automaton?`,
      ...(fig ? { fig: pdaFig(P, nm, `Pushdown automaton with states ${nm.join(' and ')}, start state ${nm[0]}, and moves ${P.map(([q, c, x, g, t]) => `${nm[q]} to ${nm[t]} with ${c || 'ε'}, ${x} / ${g || 'ε'}`).join('; ')}`) } : {}),
      mcq: { c: [set(key), 'It matches what the stack does in both states.'], w: ws.map(([x, g]) => [set(x), `The string ${wd(g)} is ${x[1](...g) ? 'in this set, but the automaton rejects it' : 'accepted by the automaton, but it is not in this set'}.`]) },
      ap: `Follow the number of A's on the stack. It is the only memory of the machine apart from its state.`,
      con: ['PDA with empty-stack acceptance', 'Stack as a counter'],
      st: [
        [`Work in the first state`, `In ${s0} the machine reads only ${k(a)}. For each ${k(a)} it pushes ${many2}. So after $i$ of them the stack holds ${{ 1: '$i$ $A$\'s', 2: '$2i$ $A$\'s', '0,1': 'any number of $A$\'s from $0$ to $i$, as the machine chooses', '1,2': 'any number of $A$\'s from $i$ to $2i$, as the machine chooses' }[push.join()]}.`],
        ['Moving on', sw === 'eps' ? `It can go to ${s1} at any time without reading anything, even at the very start.` : `It goes to ${s1} only by reading a ${k(b)} and popping an $A$. So at least one ${k(a)} and at least one ${k(b)} are needed.`],
        [`Work in the second state`, `Each ${k(b)} pops one $A$. ${ex === 'drain' ? `The move on $\\varepsilon$ can also pop an $A$ without reading, so there may be fewer ${k(b)} than $A$'s.` : ex === 'more' ? `When only $Z$ is left, more ${k(b)} can be read, so there may be more ${k(b)} than $A$'s.` : `So the number of ${k(b)} must equal the number of $A$'s.`} At the end $Z$ is popped, and the stack is empty.`],
        ['Write the language and test it', `The language is ${set(key)}. Test the other options:\n${ws.map(([x, g]) => `- ${set(x)}: ${wd(g)} is ${x[1](...g) ? 'in this set but rejected' : 'accepted but not in this set'}.`).join('\n')}`],
      ],
      pit: ['A nondeterministic machine accepts if at least one sequence of moves works. Look for the best choice, not for a typical one.'],
      chk: () => words([a, b], 7).every((w) => { const m = new RegExp(`^(${a}*)(${b}*)$`).exec(w); return pdaAcc(P, w) === !!(m && key[1](m[1].length, m[2].length)) }),
    }
  },
})

/* ── Countability ── */
const CO = [
  ['The set of all regular languages over $\\{0, 1\\}$', 1, 'Each one is described by a regular expression, which is a finite string.'],
  ['The set of all context-free languages over $\\{0, 1\\}$', 1, 'Each one is described by a grammar, which can be written as a finite string.'],
  ['The set of all recursively enumerable languages over $\\{0, 1\\}$', 1, 'Each one has a Turing machine, and a machine can be written as a finite string.'],
  ['The set of all recursive languages over $\\{0, 1\\}$', 1, 'It is a subset of the recursively enumerable languages, which are countable.'],
  ['The set of all languages over $\\{0, 1\\}$ whose complement is recursively enumerable', 1, 'Each one is given by the Turing machine for its complement, which can be written as a finite string.'],
  ['The set of all Turing machines with input alphabet $\\{0, 1\\}$, up to renaming of states and tape symbols', 1, 'Each machine can be written as a finite string.'],
  ['The set of all syntactically valid C programs', 1, 'Each program is a finite string over a finite alphabet.'],
  ['The set of all finite languages over $\\{0, 1\\}$', 1, 'Each one can be written as a finite list of strings.'],
  ['The set of all languages over $\\{0, 1\\}$ with a finite complement', 1, 'Each one is given by its complement, which is a finite list of strings.'],
  ['The set of all strings over $\\{0, 1\\}$', 1, 'List them by length, and in alphabetical order for each length.'],
  ['The set of all finite subsets of the natural numbers', 1, 'List them by the sum of their elements. Each sum has finitely many subsets.'],
  ['The set of all polynomials in $x$ with integer coefficients', 1, 'Each polynomial is a finite list of integers.'],
  ['The set of all functions from $\\{0, 1\\}$ to the natural numbers', 1, 'Each function is a pair of natural numbers.'],
  ['The set of all functions from the natural numbers to $\\{0, 1\\}$ that a Turing machine can compute', 1, 'Each such function has a Turing machine, and there are only countably many machines.'],
  ['The set of all languages over $\\{0, 1\\}$', 0, 'It is the power set of a countably infinite set, so diagonalisation applies.'],
  ['The set of all languages over the one-symbol alphabet $\\{0\\}$', 0, 'Even with one symbol there are infinitely many strings, and the power set of an infinite set is uncountable.'],
  ['The set of all languages over $\\{0, 1\\}$ that are not regular', 0, 'All languages are uncountable and the regular ones are countable, so the rest is uncountable.'],
  ['The set of all languages over $\\{0, 1\\}$ that are not recursively enumerable', 0, 'All languages are uncountable and the recursively enumerable ones are countable, so the rest is uncountable.'],
  ['The set of all undecidable languages over $\\{0, 1\\}$', 0, 'All languages are uncountable and the decidable ones are countable, so the rest is uncountable.'],
  ['The set of all functions from the natural numbers to $\\{0, 1\\}$', 0, 'Each function is an infinite binary sequence. Diagonalisation shows that no list contains all of them.'],
  ['The set of all functions from the natural numbers to the natural numbers', 0, 'It contains all functions to $\\{0, 1\\}$, which are already uncountable.'],
  ['The set of all subsets of the natural numbers', 0, 'This is the power set of a countably infinite set.'],
  ['The set of all infinite languages over $\\{0, 1\\}$', 0, 'All languages are uncountable and the finite ones are countable, so the rest is uncountable.'],
  ['The set of all subsets of the language $0^* 1^*$', 0, 'The language $0^* 1^*$ is infinite, and the power set of an infinite set is uncountable.'],
  ['The set of all real numbers between 0 and 1', 0, 'This is the classical use of diagonalisation.'],
]
F({
  id: 'toc-countable-sets', s, tp: 'tm', m: 1, w: 1.1, tpl: 'toc.countable', tags: ['countability', 'diagonalization', 'recursively-enumerable'], basis: ['cse-2014-3-cs-16', 'cse-2019-cs-34'],
  gen(r) {
    const un = r.bool()
    const ops = four(r, CO.map((x) => [x[0], !!x[1] !== un, `${x[1] ? 'Countable' : 'Uncountable'}. ${x[2]}`, x]), r.pick([1, 2, 2, 3]))
    return {
      t: `Which of the following sets is/are **${un ? 'uncountable' : 'countable'}**?`, msq: ops.map((x) => x.slice(0, 3)),
      ap: 'If every element can be written as a finite string, the set is countable. The power set of an infinite set is uncountable.',
      con: ['Countable sets', 'Diagonalisation'],
      st: [
        ['Two rules', '- Finite descriptions over a finite alphabet can be listed by length, so such a set is countable.\n- The set of all subsets of an infinite set is uncountable. If a countable part is removed from an uncountable set, the rest is still uncountable.'],
        ['Judge each set', ops.map((x) => `- ${x[0]}: **${x[3][1] ? 'countable' : 'uncountable'}**. ${x[3][2]}`).join('\n')],
      ],
      pit: ['Each language is a countable set of strings. The question here is about the number of languages, which is a different thing.'],
    }
  },
})

/* ── Power of machine models ── */
pool({
  id: 'toc-pool-models', s, tp: 'tm', m: 1, w: 0.9, tpl: 'toc.models', tags: ['chomsky-hierarchy', 'dpda', 'turing-machine'], basis: ['cse-2009-cs-16', 'cse-2011-cs-8', 'cse-2021-1-cs-39'],
  idea: 'Two models have the same power when they accept the same class of languages. Speed and convenience do not matter.',
  items: [
    ['Every language accepted by an NFA with $\\varepsilon$-moves is accepted by some DFA', true, 'The subset construction gives an equivalent DFA.'],
    ['Every language accepted by a nondeterministic PDA is accepted by some deterministic PDA', false, '$\\{w w^R \\mid w \\in \\{a, b\\}^*\\}$ is accepted by a nondeterministic PDA, but by no deterministic one.'],
    ['Every language accepted by a nondeterministic Turing machine is accepted by some deterministic Turing machine', true, 'A deterministic machine can search the tree of all computations level by level.'],
    ['A Turing machine with five tapes accepts some language that no one-tape Turing machine accepts', false, 'One tape can simulate five tapes by using a larger tape alphabet. Only the number of steps grows.'],
    ['A finite automaton with two independent stacks can simulate every Turing machine', true, 'One stack holds the tape to the left of the head, and the other holds the tape to the right.'],
    ['A PDA with a second stack accepts exactly the context-free languages', false, 'With two stacks it can accept $\\{a^n b^n c^n \\mid n \\ge 0\\}$ and, in fact, every recursively enumerable language.'],
    ['A PDA whose stack can hold at most 100 symbols accepts only regular languages', true, 'Such a stack has only finitely many contents, so it can be part of the finite control.'],
    ['Every language accepted by a DFA is accepted by some deterministic PDA', true, 'The PDA simply ignores its stack.'],
    ['Every deterministic context-free language has an unambiguous context-free grammar', true, 'The grammar built from the unique computation of a deterministic PDA is unambiguous.'],
    ['Every language that has an unambiguous context-free grammar is accepted by some deterministic PDA', false, 'The even-length palindromes over $\\{a, b\\}$ have an unambiguous grammar, $S \\to aSa \\mid bSb \\mid \\varepsilon$, but no deterministic PDA accepts them.'],
    ['A two-way DFA, whose head can move in both directions on the read-only input, accepts only regular languages', true, 'Moving back over the input adds no power. An ordinary DFA can simulate it with more states.'],
    ['A Turing machine that may never write on its tape accepts only regular languages', true, 'Without writing it is a two-way finite automaton, and these accept only regular languages.'],
    ['A Turing machine whose tape is infinite in both directions accepts more languages than one whose tape is infinite in one direction', false, 'Fold the two-way tape into two tracks of a one-way tape.'],
    ['For every nondeterministic PDA there is a PDA that accepts the same language by empty stack', true, 'Acceptance by final state and by empty stack are equivalent for nondeterministic PDAs.'],
    ['For every regular language, all DFAs with the minimum number of states are the same up to the names of the states', true, 'This follows from the Myhill-Nerode theorem.'],
    ['For every regular language, all NFAs with the minimum number of states are the same up to the names of the states', false, 'A regular language can have several different smallest NFAs.'],
    ['Every context-free language over a one-symbol alphabet is accepted by some DFA', true, 'Over one symbol, every context-free language is regular.'],
    ['Every language accepted by a Turing machine is accepted by some Turing machine that halts on every input', false, 'The halting language is accepted by a Turing machine, but no machine that always halts accepts exactly this language.'],
    ['A finite automaton with one queue, where it can add at one end and remove at the other, can simulate every Turing machine', true, 'The machine can rotate the queue to reach any symbol, so the queue works like a tape.'],
    ['Every nondeterministic Turing machine accepts a language that is recursive', false, 'It can accept the halting language, which is recursively enumerable but not recursive.'],
  ],
})
