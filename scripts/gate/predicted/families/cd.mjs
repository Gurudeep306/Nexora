/* Compiler Design: predicted question families. */
import { F, pool, k, code, tbl, range, sum, cfgFig } from '../lib.mjs'
const s = 'cd'

/* ══ Grammars ══════════════════════════════════════════════════════════════
   { S, N, T, P: [[lhs, [symbols]]] }; an empty right side is ε. */
const E = 'ε'
const mk = (src) => {
  const P = []
  for (const line of src.split(';')) {
    const [l, rhs] = line.split('->')
    for (const a of rhs.split('|')) P.push([l.trim(), a.trim().split(/\s+/).filter((x) => x && x !== E)])
  }
  return fin(P)
}
const fin = (P) => {
  const N = [...new Set(P.map((p) => p[0]))]
  return { S: N[0], N, P, T: [...new Set(P.flatMap((p) => p[1]))].filter((x) => !N.includes(x)) }
}
const ren = (G, m) => fin(G.P.map(([l, b]) => [m[l] ?? l, b.map((x) => m[x] ?? x)]))
const tx = (x) => (x === E ? '\\epsilon' : ['$', '#', '&', '%'].includes(x) ? '\\' + x : /^[a-z]{2,}$/.test(x) ? `\\mathit{${x}}` : x === '*' ? '*' : x)
const seq = (b) => (b.length ? b.map(tx).join(b.some((x) => x.length > 1 && !x.endsWith("'")) ? '\\ ' : ' ') : '\\epsilon')
/** One symbol in running text; a lone end marker must stay outside math. */
const dt = (a) => (a === '$' ? '\\$' : `$${tx(a)}$`)
const alts = (G, A) => G.P.filter((p) => p[0] === A).map((p) => p[1])
const pr = ([l, b]) => `$${l} \\to ${seq(b)}$`
const gram = (G) => `$$\\begin{aligned} ${G.N.map((A) => `${A} &\\to ${alts(G, A).map(seq).join(' \\mid ')}`).join(' \\\\ ')} \\end{aligned}$$`
const gline = (G) => G.N.map((A) => `$${A} \\to ${alts(G, A).map(seq).join(' \\mid ')}$`).join(', ')
const rank = (x) => (x === E ? 2 : x === '$' ? 1 : 0)
const srt = (xs) => [...xs].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0))
const setx = (xs) => ([...xs].length ? `\\{${srt(xs).map(tx).join(', ')}\\}` : '\\emptyset')
const same = (a, b) => srt(a).join(' ') === srt(b).join(' ')
const str = (w) => (w.length ? `$${seq(w)}$` : '$\\epsilon$')

/** FIRST and FOLLOW by the usual fixed point; `why` says where each FOLLOW symbol came from. */
function ff(G) {
  const first = Object.fromEntries(G.N.map((A) => [A, new Set()]))
  const fs = (b) => {
    const o = new Set()
    for (const x of b) {
      const f = first[x] ?? new Set([x])
      for (const a of f) if (a !== E) o.add(a)
      if (!f.has(E)) return o
    }
    return o.add(E)
  }
  for (let ch = true; ch; ) { ch = false; for (const [l, b] of G.P) for (const a of fs(b)) if (!first[l].has(a)) { first[l].add(a); ch = true } }
  const follow = Object.fromEntries(G.N.map((A) => [A, new Set()]))
  const why = Object.fromEntries(G.N.map((A) => [A, {}]))
  follow[G.S].add('$')
  why[G.S].$ = 'the end marker is always in FOLLOW of the start symbol'
  for (let ch = true; ch; ) {
    ch = false
    for (const p of G.P) p[1].forEach((X, i) => {
      if (!first[X]) return
      const rest = fs(p[1].slice(i + 1))
      const add = (a, w) => { if (!follow[X].has(a)) { follow[X].add(a); why[X][a] = w; ch = true } }
      for (const a of rest) if (a !== E) add(a, `in ${pr(p)}, $${X}$ is followed by $${seq(p[1].slice(i + 1))}$${p[1][i + 1] === a ? '' : `, which can begin with ${dt(a)}`}`)
      if (rest.has(E)) for (const a of follow[p[0]]) add(a, i === p[1].length - 1 ? `$${X}$ ends ${pr(p)}, so it takes FOLLOW($${p[0]}$)` : `in ${pr(p)} everything after $${X}$ can vanish, so it takes FOLLOW($${p[0]}$)`)
    })
  }
  return { first, follow, fs, why }
}
/** The same sets by reachability over "begins with", "ends with" and "stands next to". */
function ffRel(G) {
  const nul = new Set()
  for (let i = 0; i <= G.N.length; i++) for (const [l, b] of G.P) if (b.every((x) => nul.has(x))) nul.add(l)
  const reach = (edges) => (x) => { const o = new Set([x]); const st = [x]; while (st.length) { const y = st.pop(); for (const z of edges[y] ?? []) if (!o.has(z)) { o.add(z); st.push(z) } } return o }
  const beg = {}
  const end = {}
  const adj = []
  for (const [l, b] of G.P) b.forEach((x, i) => {
    if (b.slice(0, i).every((y) => nul.has(y))) (beg[l] ??= []).push(x)
    if (b.slice(i + 1).every((y) => nul.has(y))) (end[l] ??= []).push(x)
    for (let j = i + 1; j < b.length; j++) if (b.slice(i + 1, j).every((y) => nul.has(y))) adj.push([x, b[j]])
  })
  const B = reach(beg)
  const L = reach(end)
  const first = {}
  const follow = {}
  for (const A of G.N) { first[A] = new Set([...B(A)].filter((x) => G.T.includes(x))); if (nul.has(A)) first[A].add(E); follow[A] = new Set() }
  for (const [x, y] of adj) for (const A of L(x)) if (follow[A]) for (const a of B(y)) if (G.T.includes(a)) follow[A].add(a)
  for (const A of L(G.S)) if (follow[A]) follow[A].add('$')
  return { first, follow }
}
/** All strings of at most `max` symbols derived from each nonterminal. */
function lang(G, max) {
  const L = Object.fromEntries(G.N.map((A) => [A, new Set()]))
  for (let ch = true; ch; ) {
    ch = false
    for (const [l, b] of G.P) {
      let cur = new Set([''])
      for (const x of b) { const nx = new Set(); for (const u of cur) for (const v of L[x] ?? [x]) { const w = u && v ? `${u} ${v}` : u || v; if (!w || w.split(' ').length <= max) nx.add(w) } cur = nx }
      for (const w of cur) if (!L[l].has(w)) { L[l].add(w); ch = true }
    }
  }
  return L
}
const firstByStrings = (G, max = 5) => { const L = lang(G, max); return Object.fromEntries(G.N.map((A) => [A, new Set([...L[A]].map((w) => (w ? w.split(' ')[0] : E)))])) }
const sameFF = (G, f) => { const g = ffRel(G); return G.N.every((A) => same(f.first[A], g.first[A]) && same(f.follow[A], g.follow[A])) }

/** LL(1) table: M[A][a] = list of productions. */
function llTable(G, f = ff(G)) {
  const M = Object.fromEntries(G.N.map((A) => [A, {}]))
  for (const p of G.P) { const x = f.fs(p[1]); const cols = new Set([...x].filter((a) => a !== E)); if (x.has(E)) for (const a of f.follow[p[0]]) cols.add(a); for (const a of cols) (M[p[0]][a] ??= []).push(p) }
  const bad = G.N.flatMap((A) => srt(Object.keys(M[A])).filter((a) => M[A][a].length > 1).map((a) => [A, a, M[A][a]]))
  return { M, bad, ok: !bad.length }
}
const selSets = (G, f) => tbl(['Production', 'Columns it fills'], G.P.map((p) => { const x = f.fs(p[1]); const c = new Set([...x].filter((a) => a !== E)); if (x.has(E)) f.follow[p[0]].forEach((a) => c.add(a)); return [pr(p), `$${setx(c)}$${x.has(E) ? ` (uses FOLLOW($${p[0]}$))` : ''}`] }))
const ffTable = (G, f) => tbl(['Nonterminal', 'FIRST', 'FOLLOW'], G.N.map((A) => [`$${A}$`, `$${setx(f.first[A])}$`, `$${setx(f.follow[A])}$`]))

const clean = (G) => {
  // Reachable, productive, no repeated production, no A → A, no unit cycle.
  if (new Set(G.P.map((p) => p.flat().join(' '))).size < G.P.length) return false
  const L = lang(G, 6)
  if (G.N.some((A) => !L[A].size || (L[A].size === 1 && L[A].has('')))) return false
  const seen = new Set([G.S])
  for (let i = 0; i < G.N.length; i++) for (const [l, b] of G.P) if (seen.has(l)) b.forEach((x) => seen.add(x))
  if (G.N.some((A) => !seen.has(A))) return false
  const nul = new Set(G.N.filter((A) => L[A].has('')))
  const un = {}
  for (const [l, b] of G.P) b.forEach((x, i) => { if (G.N.includes(x) && b.every((y, j) => j === i || nul.has(y))) (un[l] ??= new Set()).add(x) })
  const cyc = (A, st) => [...(un[A] ?? [])].some((B) => st.includes(B) || cyc(B, [...st, B]))
  return !G.N.some((A) => cyc(A, [A]))
}
/** A random clean grammar. */
function rgram(r, { nts = ['S', 'A', 'B'], ts = ['a', 'b', 'c', 'd'], eps = 0.6, maxLen = 3, sAlts = [1, 2], aAlts = [2, 2], ok = () => true }) {
  for (let t = 0; t < 4000; t++) {
    const P = []
    nts.forEach((A, i) => {
      const n = r.int(...(i ? aAlts : sAlts))
      const e = i && r.bool(eps)
      for (let j = 0; j < n; j++) {
        if (e && j === n - 1) { P.push([A, []]); continue }
        const len = r.int(i || j ? 1 : 2, maxLen)
        P.push([A, range(1, len).map(() => (r.bool(i ? 0.38 : 0.6) ? r.pick(i ? nts.slice(1) : nts.slice(1)) : r.pick(ts)))])
      }
    })
    const G = fin(P)
    if (G.T.length >= Math.min(3, ts.length) && clean(G) && ok(G)) return G
  }
  throw new Error('no grammar found')
}

/* ══ LR machinery ══════════════════════════════════════════════════════════ */
const aug = (G) => ({ ...G, S: "S'", P: [["S'", [G.S]], ...G.P], N: ["S'", ...G.N] })
const augG = (G) => (G.S === 'S' ? aug(G) : { ...aug(G), S: `${G.S}'`, P: [[`${G.S}'`, [G.S]], ...G.P], N: [`${G.S}'`, ...G.N] })
/** LR(k) collection of an augmented grammar, k = 0 or 1. Items: [production, dot, lookahead?]. */
function lrSets(A, one = false) {
  const f = ff(A)
  const key = (I) => I.map((x) => x.join('.')).sort().join('|')
  const closure = (K) => {
    const out = [...K]
    const has = new Set(K.map((x) => x.join('~')))
    for (let i = 0; i < out.length; i++) {
      const [p, d, la] = out[i]
      const X = A.P[p][1][d]
      if (!A.N.includes(X)) continue
      const looks = one ? srt(f.fs([...A.P[p][1].slice(d + 1), la])).filter((a) => a !== E) : [undefined]
      A.P.forEach((q, j) => { if (q[0] === X) for (const a of looks) { const it = one ? [j, 0, a] : [j, 0]; const h = it.join('~'); if (!has.has(h)) { has.add(h); out.push(it) } } })
    }
    return out
  }
  const go = (I, X) => closure(I.filter(([p, d]) => A.P[p][1][d] === X).map(([p, d, a]) => (one ? [p, d + 1, a] : [p, d + 1])))
  const st = [{ items: closure([one ? [0, 0, '$'] : [0, 0]]), go: {} }]
  const at = new Map([[key(st[0].items), 0]])
  for (let i = 0; i < st.length; i++) {
    for (const X of new Set(st[i].items.map(([p, d]) => A.P[p][1][d]).filter((x) => x !== undefined))) {
      const J = go(st[i].items, X)
      const h = key(J)
      if (!at.has(h)) { at.set(h, st.length); st.push({ items: J, go: {} }) }
      st[i].go[X] = at.get(h)
    }
    if (st.length > 120) break
  }
  return { A, st, closure, go, f }
}
/** Number of states again: subset construction on the NFA whose states are single items. */
function countByNfa(A, one) {
  const { first } = ffRel(A)
  const looks = (b, la) => { const o = new Set(); for (const x of b) { const g = first[x] ?? new Set([x]); g.forEach((a) => a !== E && o.add(a)); if (!g.has(E)) return o } return o.add(la) }
  const eps = (h) => { const [p, d, la] = h.split('~'); const b = A.P[p][1]; const X = b[d]; const o = []; A.P.forEach((q, j) => { if (q[0] === X) { if (one) looks(b.slice(+d + 1), la).forEach((a) => o.push(`${j}~0~${a}`)); else o.push(`${j}~0~`) } }); return o }
  const cl = (S) => { const o = new Set(S); const q = [...S]; while (q.length) for (const y of eps(q.pop())) if (!o.has(y)) { o.add(y); q.push(y) } return [...o].sort() }
  const st0 = cl([`0~0~${one ? '$' : ''}`])
  const seen = new Map([[st0.join(), st0]])
  const q = [st0]
  while (q.length) {
    const I = q.pop()
    for (const X of [...A.N, ...A.T]) { const J = cl(I.filter((h) => { const [p, d] = h.split('~'); return A.P[p][1][d] === X }).map((h) => { const [p, d, a] = h.split('~'); return `${p}~${+d + 1}~${a}` })); if (J.length && !seen.has(J.join())) { seen.set(J.join(), J); q.push(J) } }
  }
  return { n: seen.size, cores: new Set([...seen.values()].map((I) => [...new Set(I.map((h) => h.split('~').slice(0, 2).join('.')))].sort().join())).size, sets: [...seen.values()] }
}
const coreKey = (I) => [...new Set(I.map(([p, d]) => `${p}.${d}`))].sort().join('|')
/** Conflicts of a list of states; look(state, item) gives the lookaheads of a complete item. */
function conflicts(A, states, look) {
  const out = []
  states.forEach((I, n) => {
    const act = {}
    const done = new Set()
    for (const it of I.items) {
      const [p, d] = it
      const X = A.P[p][1][d]
      if (X !== undefined) { if (A.T.includes(X)) (act[X] ??= new Set()).add('s') } else if (!done.has(`${p}`)) { done.add(`${p}`); for (const a of p === 0 ? ['$'] : look(I, p)) (act[a] ??= new Set()).add(`r${p}`) }
    }
    for (const a of srt(Object.keys(act))) if (act[a].size > 1) { const red = [...act[a]].filter((x) => x !== 's').map((x) => +x.slice(1)); if (act[a].has('s')) out.push({ n, a, k: 'SR', red }); if (red.length > 1) out.push({ n, a, k: 'RR', red }) }
  })
  return out
}
function classify(G) {
  const A = augG(G)
  const L0 = lrSets(A)
  const L1 = lrSets(A, true)
  const all = [...A.T, '$']
  const la1 = (I, p) => I.items.filter((x) => x[0] === p && x[1] === A.P[p][1].length).map((x) => x[2])
  const m = new Map()
  for (const I of L1.st) { const h = coreKey(I.items); if (!m.has(h)) m.set(h, { items: [] }); m.get(h).items.push(...I.items) }
  // The merged sets, in the order of the LR(0) states.
  const LA = L0.st.map((I) => m.get(coreKey(I.items)))
  return { A, L0, L1, LA, la1, lr0: conflicts(A, L0.st, () => all), slr: conflicts(A, L0.st, (_, p) => L0.f.follow[A.P[p][0]]), lalr: conflicts(A, LA, (I, p) => new Set(la1(I, p))), clr: conflicts(A, L1.st, la1) }
}
const item = (A, [p, d]) => `${A.P[p][0]} \\to ${[...A.P[p][1].slice(0, d).map(tx), '\\bullet', ...A.P[p][1].slice(d).map(tx)].join(A.P[p][1].some((x) => x.length > 1 && !x.endsWith("'")) ? '\\ ' : ' ')}`
/** One line per LR(1) core, lookaheads joined. */
const items1 = (A, I) => { const m = new Map(); for (const [p, d, a] of I) { const h = `${p}.${d}`; if (!m.has(h)) m.set(h, [[p, d], new Set()]); m.get(h)[1].add(a) } return [...m.values()].map(([x, l]) => `$[${item(A, x)},\\ ${srt(l).map(tx).join('/')}]$`) }
const kernel = (A, I) => I.filter(([p, d]) => d > 0 || p === 0)
const stTable = (A, st) => tbl(['State', 'Kernel items', 'Moves'], st.map((I, i) => [`$I_{${i}}$`, kernel(A, I.items).map((x) => `$${item(A, x)}$`).join(', ') + (I.items.length > kernel(A, I.items).length ? ` and ${I.items.length - kernel(A, I.items).length} by closure` : ''), Object.entries(I.go).map(([X, j]) => `$${tx(X)}$: $I_{${j}}$`).join(', ') || 'none']))

/** LR(1) parser; returns the moves, or null when the string is refused. */
function lrParse(G, w) {
  const A = augG(G)
  const { st } = lrSets(A, true)
  const S = [0]
  const sy = []
  const log = []
  let i = 0
  for (let g = 0; g < 500; g++) {
    const I = st[S.at(-1)]
    const a = w[i] ?? '$'
    const red = I.items.find(([p, d, l]) => d === A.P[p][1].length && l === a)
    if (red) {
      if (red[0] === 0) return log
      const [l, b] = A.P[red[0]]
      if (b.length) { S.splice(-b.length); sy.splice(-b.length) }
      sy.push(l)
      S.push(st[S.at(-1)].go[l])
      log.push({ r: A.P[red[0]], stack: [...sy], rest: w.slice(i) })
    } else if (I.go[a] !== undefined) { S.push(I.go[a]); sy.push(a); i++; log.push({ s: a, stack: [...sy], rest: w.slice(i) }) } else return null
  }
  return null
}

/** Every parse tree of w (no derivation loops). Tree: { x, c?: [children], p? }. */
function trees(G, w, cap = 5000) {
  const memo = new Map()
  let loop = false
  const open = new Set()
  const sym = (X, i, j) => {
    if (!G.N.includes(X)) return j === i + 1 && w[i] === X ? [{ x: X, i }] : []
    const h = `${X}/${i}/${j}`
    if (memo.has(h)) return memo.get(h)
    if (open.has(h)) { loop = true; return [] }
    open.add(h)
    const out = []
    for (const p of G.P) if (p[0] === X) for (const c of many(p[1], i, j)) { out.push({ x: X, c, p }); if (out.length > cap) break }
    open.delete(h)
    memo.set(h, out)
    return out
  }
  const many = (b, i, j) => {
    if (!b.length) return i === j ? [[]] : []
    if (b.length === 1) return sym(b[0], i, j).map((t) => [t])
    const out = []
    for (let m = i; m <= j; m++) { const L = sym(b[0], i, m); if (!L.length) continue; const Rr = many(b.slice(1), m, j); for (const l of L) for (const q of Rr) out.push([l, ...q]) }
    return out
  }
  const res = sym(G.S, 0, w.length)
  return { t: res, loop }
}
const redCount = (t) => (t.c ? 1 + sum(t.c.map(redCount)) : 0)
/** Leftmost derivation of a tree as sentential forms. */
function lmd(t) {
  let cur = [t]
  const out = [[t.x]]
  for (;;) { const i = cur.findIndex((n) => n.c); if (i < 0) return out; cur = [...cur.slice(0, i), ...cur[i].c, ...cur.slice(i + 1)]; out.push(cur.map((n) => n.x)) }
}
const deriv = (t) => `$${lmd(t).map(seq).join(' \\Rightarrow ')}$`
/** Shortest string with two trees, or null. */
function witness(G, max = 6) {
  const L = [...lang(G, max)[G.S]].map((w) => (w ? w.split(' ') : [])).sort((a, b) => a.length - b.length || (a.join() < b.join() ? -1 : 1))
  for (const w of L.slice(0, 400)) { const { t } = trees(G, w, 40); if (t.length > 1) return { w, t } }
  return null
}
const isLR1 = (G) => { const c = classify(G); return !c.clr.length && c.L1.st.length <= 120 }

/** Grammars with a familiar shape; x, y, z, u, v stand for terminals. */
const SHAPES = [
  'S -> S x R | R ; R -> R y P | P ; P -> ( S ) | z',
  'S -> A x | y A z | u ; A -> A x | v',
  'S -> x S y | A ; A -> z A | z',
  'S -> L x R | R ; L -> y R | z ; R -> L',
  'S -> x A B ; A -> y A | z ; B -> u B | u',
  'S -> S S x | S S y | z',
  'S -> x S x | y S y | z',
  'S -> ( L ) | z ; L -> L x S | S',
  'S -> A B ; A -> x A y | z ; B -> u B | v',
  'S -> A A ; A -> x A | y',
  'S -> x A y | x B z ; A -> u A | v ; B -> u B | v',
  'S -> B x S | B ; B -> y B z | u',
  'S -> S x A | A ; A -> y A | z',
  'S -> A x B ; A -> A y | z ; B -> u B | v',
  'S -> x S S | y | z',
  'S -> A | x B ; A -> y A | z ; B -> y B x | u',
]
const TOK = ['a', 'b', 'c', 'd', 'e', '+', '*', '#', '@']
const shape = (r, xs = SHAPES) => { const t = r.sample(TOK, 5); return ren(mk(r.pick(xs)), { x: t[0], y: t[1], z: t[2], u: t[3], v: t[4] }) }
const LRNOTE = 'Augment the grammar with $S\' \\to S$.'

/* ══ LL(1), FIRST and FOLLOW ═══════════════════════════════════════════════ */
F({
  id: 'cd-ff-msq', s, tp: 'parsing', m: 2, w: 1, tpl: 'cd.ll1', tags: ['first-follow', 'll1', 'follow-set'], basis: ['cse-2025-1-cs-36', 'cse-2019-cs-19', 'cse-2017-1-cs-17'],
  gen(r) {
    const G = rgram(r, { nts: r.bool(0.7) ? ['S', 'A', 'B'] : ['S', 'A', 'B', 'C'], eps: 0.75, ok: (g) => { const f = ff(g); return g.P.some((p) => !p[1].length) && g.N.slice(1).some((A) => f.follow[A].size > 2) } })
    const f = ff(G)
    const cand = r.shuffle(G.N.flatMap((A) => [['FIRST', A, f.first[A]], ['FOLLOW', A, f.follow[A]], ['FOLLOW', A, f.follow[A]]]).filter((c) => !(c[0] === 'FOLLOW' && c[1] === 'S' && c[2].size === 1)))
    const use = []
    for (const c of cand) if (use.length < 4 && !use.some((u) => u[0] === c[0] && u[1] === c[1])) use.push(c)
    const nT = r.int(1, 3)
    const all = [...G.T, '$']
    const why = (kind, A, a) => (kind === 'FOLLOW' ? `${dt(a)} is in FOLLOW($${A}$): ${f.why[A][a]}` : a === E ? `$${A}$ can derive $\\epsilon$` : `a string derived from $${A}$ can begin with ${dt(a)}`)
    const msq = use.map(([kd, A, X], i) => {
      if (i < nT) return [`$\\text{${kd}}(${A}) = ${setx(X)}$`, true, `The fixed point gives exactly this set${kd === 'FOLLOW' && X.size ? `; for example, ${why(kd, A, r.pick([...X]))}` : ''}.`]
      const extra = (kd === 'FIRST' ? [...G.T, E] : all).filter((a) => !X.has(a))
      if (X.size > 1 && (r.bool() || !extra.length)) { const d = r.pick([...X]); return [`$\\text{${kd}}(${A}) = ${setx([...X].filter((a) => a !== d))}$`, false, `${dt(d)} is missing: ${why(kd, A, d)}.`] }
      const d = r.pick(extra)
      return [`$\\text{${kd}}(${A}) = ${setx([...X, d])}$`, false, d === E ? `$${A}$ cannot derive $\\epsilon$, so $\\epsilon$ does not belong to the set.` : kd === 'FOLLOW' ? `${dt(d)} never appears immediately after $${A}$ in a sentential form.` : `No string derived from $${A}$ begins with ${dt(d)}.`]
    })
    return {
      t: `Consider the following grammar with start symbol $S$, where \\$ is the end marker.\n\n${gram(G)}\n\nWhich of the following statements is/are TRUE?`, msq,
      ap: 'Find the nonterminals that can derive ε first. Then compute FIRST bottom-up and FOLLOW by scanning every right-hand side until nothing changes.', con: ['FIRST', 'FOLLOW'],
      st: [['Nonterminals that can vanish', G.N.filter((A) => f.first[A].has(E)).map((A) => `$${A}$`).join(', ') + ' can derive $\\epsilon$. A nullable symbol lets the next symbol show through in FIRST, and lets FOLLOW of the left side pass down.'],
        ['FIRST and FOLLOW', ffTable(G, f)],
        ['Where the FOLLOW symbols come from', G.N.slice(1).map((A) => `- $${A}$: ${srt(f.follow[A]).map((a) => `${dt(a)} because ${f.why[A][a]}`).join('; ')}.`).join('\n')]],
      pit: ['$\\epsilon$ is never a member of a FOLLOW set.', 'When everything after a nonterminal can vanish, FOLLOW of the left side must be added too.'],
      chk: () => sameFF(G, f) && G.N.every((A) => [...firstByStrings(G, 4)[A]].every((a) => f.first[A].has(a))),
    }
  },
})
F({
  id: 'cd-ff-size', s, tp: 'parsing', m: 1, w: 0.6, tpl: 'cd.ll1', tags: ['first-follow', 'follow-set'], basis: ['cse-2019-cs-19', 'cse-2017-1-cs-17', 'cse-2021-1-cs-31'],
  gen(r) {
    const G = rgram(r, { eps: 0.8, sAlts: [1, 2], ok: (g) => { const f = ff(g); return g.N.slice(1).some((A) => f.follow[A].size >= 3) } })
    const f = ff(G)
    const A = r.pick(G.N.slice(1).filter((X) => f.follow[X].size >= 3))
    const kind = r.pick(['FOLLOW', 'FOLLOW', 'BOTH'])
    const B = r.pick(G.N.slice(1).filter((X) => X !== A))
    const v = kind === 'FOLLOW' ? f.follow[A].size : f.first[B].size + f.follow[A].size
    return {
      t: `Consider the following grammar with start symbol $S$.\n\n${gram(G)}\n\nThe end marker \\$ is counted as a member of a FOLLOW set, and $\\epsilon$ is counted as a member of a FIRST set, whenever they belong to it. The value of ${kind === 'FOLLOW' ? `$|\\text{FOLLOW}(${A})|$` : `$|\\text{FIRST}(${B})| + |\\text{FOLLOW}(${A})|$`} is ______.`,
      nat: v, ap: 'Look at every place where the nonterminal occurs on a right-hand side. Take FIRST of what follows it, and FOLLOW of the left side when the rest can vanish.', con: ['FIRST', 'FOLLOW'],
      st: [['FIRST sets', G.N.map((X) => `$\\text{FIRST}(${X}) = ${setx(f.first[X])}$`).join(', ')], [`FOLLOW of ${A}`, `${srt(f.follow[A]).map((a) => `- ${dt(a)}: ${f.why[A][a]}.`).join('\n')}\n\nSo $\\text{FOLLOW}(${A}) = ${setx(f.follow[A])}$.`], ['Count', kind === 'FOLLOW' ? `The set has **${v}** members.` : `$|\\text{FIRST}(${B})| = ${f.first[B].size}$ and $|\\text{FOLLOW}(${A})| = ${f.follow[A].size}$, so the sum is **${v}**.`]],
      chk: () => { const g = ffRel(G); return kind === 'FOLLOW' ? g.follow[A].size : g.first[B].size + g.follow[A].size },
    }
  },
})
F({
  id: 'cd-ll1-count', s, tp: 'parsing', m: 2, w: 0.7, tpl: 'cd.ll1', tags: ['ll1', 'parsing-table', 'first-follow'], basis: ['cse-2012-cs-52', 'cse-2012-cs-53', 'cse-2015-3-cs-31'],
  gen(r) {
    const G = rgram(r, { nts: r.bool(0.7) ? ['S', 'A', 'B'] : ['S', 'A', 'B', 'C'], eps: 0.8, ok: (g) => g.P.some((p) => !p[1].length) && g.P.length >= 6 && llTable(g).ok })
    const f = ff(G)
    const { M } = llTable(G, f)
    const cells = sum(G.N.map((A) => Object.keys(M[A]).length))
    const cols = G.T.length + 1
    const err = r.bool(0.35)
    const v = err ? G.N.length * cols - cells : cells
    return {
      t: `The following grammar is LL(1), and $S$ is its start symbol.\n\n${gram(G)}\n\nIts predictive parsing table has one row for each of the ${G.N.length} nonterminals and one column for each of the terminals $${srt(G.T).map(tx).join(', ')}$ and the end marker \\$. The number of entries of this table that are ${err ? 'empty (error entries)' : 'filled with a production'} is ______.`,
      nat: v, ap: 'A production fills the columns in FIRST of its right-hand side. If that side can derive ε, it also fills the columns in FOLLOW of its left side. Count the filled cells.', con: ['Predictive parsing table', 'FIRST and FOLLOW'],
      st: [['FIRST and FOLLOW', ffTable(G, f)], ['Columns filled by each production', selSets(G, f)], ['Count', `The grammar is LL(1), so no two productions of one nonterminal share a column. Filled entries by row: ${G.N.map((A) => `$${A}$: ${Object.keys(M[A]).length}`).join(', ')}, which gives ${cells}.${err ? ` The table has $${G.N.length} \\times ${cols} = ${G.N.length * cols}$ entries, so $${G.N.length * cols} - ${cells} = ${v}$ are empty.` : ''}`]],
      pit: ['An $\\epsilon$-production goes into the FOLLOW columns, not into a column named $\\epsilon$.', 'Do not forget the column of the end marker.'],
      chk: () => { const g = ffRel(G); let c = 0; for (const A of G.N) for (const a of [...G.T, '$']) if (g.first[A].has(a) || (g.first[A].has(E) && g.follow[A].has(a))) c++; return err ? G.N.length * cols - c : c },
    }
  },
})
F({
  id: 'cd-ll1-cell', s, tp: 'parsing', m: 2, w: 0.7, tpl: 'cd.ll1', tags: ['ll1', 'parsing-table', 'first-follow'], basis: ['cse-2012-cs-52', 'cse-2021-1-cs-31', 'cse-2019-cs-19'],
  gen(r) {
    const want = r.pick(['eps', 'both', 'alt', 'none'])
    let A, a, p, e
    const G = rgram(r, { eps: 0.85, ok: (g) => {
      const f = ff(g)
      const { M } = llTable(g, f)
      for (const X of r.shuffle(g.N.slice(1))) {
        const ep = g.P.find((q) => q[0] === X && !q[1].length)
        const o = g.P.filter((q) => q[0] === X && q[1].length)
        if (!ep || o.length !== 1) continue
        for (const c of r.shuffle([...g.T, '$'])) { const n = M[X][c] ?? []; const kd = n.length === 0 ? 'none' : n.length > 1 ? 'both' : n[0] === ep ? 'eps' : 'alt'; if (kd === want && (kd !== 'alt' || g.N.includes(o[0][1][0]))) { A = X; a = c; p = o[0]; e = ep; return true } }
      }
      return false
    } })
    const f = ff(G)
    const F1 = f.fs(p[1])
    const has = F1.has(a) || (F1.has(E) && f.follow[A].has(a))
    const vF = f.follow[A].has(a)
    const o = { alt: `Only ${pr(p)}`, eps: `Only ${pr(e)}`, both: `Both ${pr(p)} and ${pr(e)}`, none: 'No production (an error entry)' }
    const f1 = `${dt(a)} is ${has ? '' : 'not '}in the columns of ${pr(p)}`
    const f2 = `${dt(a)} is ${vF ? '' : 'not '}in $\\text{FOLLOW}(${A}) = ${setx(f.follow[A])}$, so ${pr(e)} ${vF ? 'is entered' : 'is not entered'} there`
    return {
      t: `Consider the following grammar with start symbol $S$, where \\$ is the end marker.\n\n${gram(G)}\n\nThe LL(1) parsing table $M$ is built with FIRST and FOLLOW sets, and every production that qualifies is written into an entry, even if the entry already holds another one. What does the entry $M[${A}, ${tx(a)}]$ contain?`,
      mcq: { c: [o[want], `${f1}, and ${f2}.`], w: Object.keys(o).filter((x) => x !== want).map((x) => [o[x], `This does not fit: ${f1}, and ${f2}.`]) },
      ap: 'Check the two productions separately: one enters through FIRST of its right-hand side, the ε-production enters through FOLLOW.', con: ['LL(1) table', 'FIRST and FOLLOW'],
      st: [['FIRST and FOLLOW', ffTable(G, f)], [`The production with a non-empty right side`, `$\\text{FIRST}(${seq(p[1])}) = ${setx(F1)}$${F1.has(E) ? `. The right side can vanish, so FOLLOW($${A}$) counts too` : ''}. Hence ${f1}.`], ['The ε-production', `${f2}${vF ? `: ${f.why[A][a]}` : ''}.`], ['The entry', want === 'both' ? `Two productions share the entry $M[${A}, ${tx(a)}]$, so this grammar is not LL(1).` : `$M[${A}, ${tx(a)}]$: ${o[want].toLowerCase().startsWith('no') ? 'no production' : o[want].replace('Only ', '')}.`]],
      chk: () => { const g = ffRel(G); const x = [...p[1]]; let q = false; let nul = true; for (const y of x) { if (nul && (y === a || g.first[y]?.has(a))) q = true; nul &&= !!g.first[y]?.has(E) } q ||= nul && g.follow[A].has(a); return q === (want === 'alt' || want === 'both') && g.follow[A].has(a) === (want === 'eps' || want === 'both') },
    }
  },
})
F({
  id: 'cd-ll1-missing', s, tp: 'parsing', m: 2, w: 0.8, lv: 3, tpl: 'cd.ll1', tags: ['first-follow', 'll1', 'follow-set'], basis: ['cse-2024-1-cs-28', 'cse-2021-1-cs-31', 'cse-2015-3-cs-31'],
  gen(r) {
    for (;;) {
      const G = rgram(r, { eps: 0.7, sAlts: [2, 2], aAlts: [2, 3], ok: (g) => g.P.length >= 6 && g.P.length <= 8 && g.T.length >= 4 })
      const f = ff(G)
      const hid = r.sample(G.P.map((_, i) => i), 2).sort((a, b) => a - b)
      const sig = (g) => { const x = ff(g); return G.N.flatMap((A) => [['FIRST', A, x.first[A]], ['FOLLOW', A, x.follow[A]]]) }
      const base = sig(G)
      const wrong = []
      const seen = new Set([hid.map((h) => G.P[h][1].join(' ')).join('/')])
      let twin = false
      for (let t = 0; t < 300 && wrong.length < 3; t++) {
        const Q = G.P.map((p) => [p[0], [...p[1]]])
        const many = r.bool(0.35) ? hid : [r.pick(hid)]
        for (const h of many) {
          const b = Q[h][1]
          const op = r.int(0, 3)
          if (op === 0 && b.length > 1) { const i = r.int(0, b.length - 2); [b[i], b[i + 1]] = [b[i + 1], b[i]] } else if (op === 1 && b.length) b[r.int(0, b.length - 1)] = r.pick([...G.T, ...G.N.slice(1)])
          else if (op === 2 && b.length > 1) b.splice(r.int(0, b.length - 1), 1)
          else if (!b.length) b.push(r.pick([...G.T, ...G.N.slice(1)]))
          else if (b.length < 3) b.splice(r.int(0, b.length), 0, r.pick([...G.T, ...G.N.slice(1)]))
        }
        const g = fin(Q)
        const h2 = hid.map((h) => Q[h][1].join(' ')).join('/')
        if (seen.has(h2) || !clean(g)) continue
        seen.add(h2)
        const z = sig(g)
        const i = z.findIndex((x, j) => !same(x[2], base[j][2]))
        if (i < 0) { twin = true; continue }
        wrong.push([h2, Q, z[i], base[i]])
      }
      if (wrong.length < 3) continue
      const lab = (Q) => hid.map((h, i) => `(${i + 1}) $${G.P[h][0]} \\to ${seq(Q[h][1])}$`).join(', ')
      const show = { ...G }
      const disp = `$$\\begin{aligned} ${show.N.map((A) => `${A} &\\to ${G.P.map((p, i) => [p, i]).filter((x) => x[0][0] === A).map(([p, i]) => (hid.includes(i) ? `(${hid.indexOf(i) + 1})` : seq(p[1]))).join(' \\mid ')}`).join(' \\\\ ')} \\end{aligned}$$`
      return {
        t: `Two right-hand sides, marked (1) and (2), are missing in the following grammar with start symbol $S$.\n\n${disp}\n\nThe FIRST and FOLLOW sets of the complete grammar are given below.\n\n${ffTable(G, f)}\n\nWhich one of the following options fills in the missing productions so that all these sets are correct?`,
        mcq: { c: [lab(G.P), 'Recomputing FIRST and FOLLOW with these productions gives exactly the given table.'], w: wrong.map(([, Q, x, y]) => [lab(Q), `With these productions $\\text{${x[0]}}(${x[1]})$ becomes $${setx(x[2])}$, but the table says $${setx(y[2])}$.`]) },
        ap: 'Test each option against the given sets. Start with the sets that the incomplete rules change most directly: FIRST of their own left side, then FOLLOW of the symbols they contain.', con: ['FIRST', 'FOLLOW'],
        st: [['What the missing rules must supply', hid.map((h, i) => { const A = G.P[h][0]; const o = new Set(); G.P.forEach((p, j) => { if (p[0] === A && !hid.includes(j)) f.fs(p[1]).forEach((a) => o.add(a)) }); const need = [...f.first[A]].filter((a) => !o.has(a)); return `- (${i + 1}) belongs to $${A}$ with $\\text{FIRST}(${A}) = ${setx(f.first[A])}$. The visible right sides of $${A}$ give $${setx(o)}$${need.length ? `, so $${setx(need)}$ must come from a missing one` : ', so FIRST alone does not decide it and the FOLLOW sets are needed'}.` }).join('\n')], ['Reject options', wrong.map(([, Q, x, y]) => `- ${lab(Q)}: $\\text{${x[0]}}(${x[1]}) = ${setx(x[2])}$ instead of $${setx(y[2])}$.`).join('\n')], ['Confirm the remaining option', `${lab(G.P)}. For example, ${(() => { const A = r.pick(G.N.slice(1)); const a = [...f.follow[A]][0]; return `${dt(a)} is in FOLLOW($${A}$) because ${f.why[A][a]}` })()}. All ${2 * G.N.length} sets match.`]],
        pit: ['Checking only FIRST is not enough: options often differ in one FOLLOW set.'],
        ...(twin ? { ver: 'Other completions with the same sets may exist, but none of them is offered as an option.' } : {}),
        chk: () => sameFF(G, f) && wrong.every(([, Q]) => { const g = ffRel(fin(Q)); return !G.N.every((A) => same(g.first[A], f.first[A]) && same(g.follow[A], f.follow[A])) }),
      }
    }
  },
})
F({
  id: 'cd-ll1-which', s, tp: 'parsing', m: 2, w: 1, lv: 3, tpl: 'cd.ll1', tags: ['ll1', 'left-factoring', 'first-follow'], basis: ['cse-2025-2-cs-41', 'cse-2026-1-cs-18', 'cse-2010-cs-38'],
  gen(r) {
    const nT = r.int(1, 3)
    const got = []
    const need = [nT, 4 - nT]
    while (got.length < 4) {
      const want = need[0] > 0
      const G = rgram(r, { nts: ['S', 'A'], ts: r.bool() ? ['a', 'b', 'c'] : ['a', 'b'], eps: 0.7, sAlts: [2, 2], ok: (g) => llTable(g).ok === want && (want ? g.P.some((p) => p[1].some((x) => g.N.includes(x)) && p[0] === 'A') || g.P.some((p) => !p[1].length) : true) })
      if (got.some((x) => gline(x) === gline(G))) continue
      need[want ? 0 : 1]--
      got.push(G)
    }
    const info = got.map((G) => { const f = ff(G); const t = llTable(G, f); return { G, f, t } })
    const why = ({ G, f, t }) => (t.ok ? `For each nonterminal the productions fill different columns: ${G.P.map((p) => { const x = f.fs(p[1]); const c = new Set([...x].filter((a) => a !== E)); if (x.has(E)) f.follow[p[0]].forEach((a) => c.add(a)); return `${pr(p)} under $${setx(c)}$` }).join('; ')}.` : `The entry $M[${t.bad[0][0]}, ${tx(t.bad[0][1])}]$ gets both ${pr(t.bad[0][2][0])} and ${pr(t.bad[0][2][1])}${t.bad[0][2].some((p) => f.fs(p[1]).has(E)) ? `, because ${dt(t.bad[0][1])} is in $\\text{FOLLOW}(${t.bad[0][0]}) = ${setx(f.follow[t.bad[0][0]])}$` : ''}.`)
    return {
      t: 'In each of the following grammars $S$ is the start symbol, capital letters are nonterminals and small letters are terminals. Which of the grammars is/are LL(1)?',
      msq: info.map((x) => [gline(x.G), x.t.ok, why(x)]),
      ap: 'For every pair of alternatives of one nonterminal, compare the columns they fill. Alternatives with common FIRST symbols clash. A nullable alternative also clashes with any other alternative whose FIRST meets FOLLOW of the left side.', con: ['LL(1) condition', 'FIRST/FOLLOW conflict'],
      st: [['The test', 'For $A \\to \\alpha \\mid \\beta$: the sets FIRST($\\alpha$) and FIRST($\\beta$) must be disjoint. If $\\beta$ can derive $\\epsilon$, FIRST($\\alpha$) and FOLLOW($A$) must be disjoint as well.'], ['Apply it to each grammar', info.map((x) => `- ${gline(x.G)}: ${why(x)}`).join('\n')], ['Result', `${info.filter((x) => x.t.ok).length} of the four grammars ${info.filter((x) => x.t.ok).length === 1 ? 'is' : 'are'} LL(1).`]],
      pit: ['A grammar with no left recursion and no common prefix can still fail through FOLLOW of a nullable nonterminal.'],
      chk: () => info.every(({ G, t }) => { const g = ffRel(G); let clash = false; const cols = (p) => { const o = new Set(); let nul = true; for (const y of p[1]) { if (nul) (g.first[y] ?? new Set([y])).forEach((a) => a !== E && o.add(a)); nul &&= !!g.first[y]?.has(E) } if (nul) g.follow[p[0]].forEach((a) => o.add(a)); return o }; G.P.forEach((p, i) => G.P.forEach((q, j) => { if (i < j && p[0] === q[0] && [...cols(p)].some((a) => cols(q).has(a))) clash = true })); return clash === !t.ok }),
    }
  },
})
pool({
  id: 'cd-pool-ll1', s, tp: 'parsing', m: 1, w: 0.9, tpl: 'cd.ll1', tags: ['ll1', 'left-recursion', 'left-factoring'], basis: ['cse-2026-1-cs-18', 'cse-2025-1-cs-36', 'cse-2025-2-cs-41'],
  idea: 'An LL(1) parser must choose a production from one nonterminal and one lookahead symbol. Test every statement against that condition.',
  items: [
    ['No left-recursive grammar in which every nonterminal is useful is LL(1).', true, 'The recursive alternative can begin with everything that a non-recursive alternative begins with, or with a symbol of FOLLOW, so two productions meet in one entry.'],
    ['Every ambiguous grammar fails to be LL(1).', true, 'Two leftmost derivations of a string need two choices in some table entry.'],
    ['Every unambiguous context-free grammar is LL(1).', false, 'A left-recursive expression grammar is unambiguous but not LL(1).'],
    ['Removing left recursion and left factoring always turns a context-free grammar into an LL(1) grammar.', false, 'FIRST/FOLLOW clashes can remain, and some languages have no LL(1) grammar at all.'],
    ['A table-driven LL(1) parser does not backtrack.', true, 'Each table entry holds at most one production, so there is never a second choice to try.'],
    ['An LL(1) parser produces a leftmost derivation of the input.', true, 'It always expands the nonterminal on top of the stack, which is the leftmost one.'],
    ['An LL(1) parser traces a rightmost derivation in reverse.', false, 'That describes LR parsers.'],
    ['Every LL(1) grammar is also an LR(1) grammar.', true, 'LL(k) grammars form a proper subset of LR(k) grammars.'],
    ['The end marker \\$ is always a member of FOLLOW of the start symbol.', true, 'The end of the input can come right after a complete sentence.'],
    ['For a production $A \\to \\epsilon$, the symbol $\\epsilon$ is added to FOLLOW($A$).', false, '$\\epsilon$ is added to FIRST($A$). A FOLLOW set never contains $\\epsilon$.'],
    ['If $A \\to \\alpha$ and $\\alpha$ cannot derive $\\epsilon$, the entries for $A \\to \\alpha$ depend only on FIRST($\\alpha$).', true, 'FOLLOW($A$) is used only when the right side can vanish.'],
    ['Two alternatives of the same nonterminal in an LL(1) grammar can both derive $\\epsilon$.', false, 'Both would be entered in every column of FOLLOW of that nonterminal.'],
    ['Left factoring removes the need to choose between two alternatives that begin with the same symbol.', true, 'The common prefix is parsed first and the choice is delayed to the next symbol.'],
    ['Left factoring makes an ambiguous grammar unambiguous.', false, 'Left factoring keeps all parse choices. The dangling-else grammar stays ambiguous after it.'],
    ['A recursive-descent parser for a grammar with the rule $A \\to A\\, a$ can call itself for ever.', true, 'The procedure for $A$ calls itself before it reads any input.'],
    ['The grammar $S \\to a S b \\mid \\epsilon$ is LL(1).', true, 'FIRST gives column $a$ for the first alternative, and FOLLOW($S$) gives columns $b$ and \\$ for the second.'],
    ['The grammar $S \\to a S a \\mid \\epsilon$ is LL(1).', false, 'In column $a$ both alternatives qualify, since $a$ is in FOLLOW($S$).'],
  ],
})

/* ══ LR parsing ════════════════════════════════════════════════════════════ */
const confText = (A, c) => (c.k === 'SR' ? `on ${dt(c.a)} the parser can shift or reduce by ${pr(A.P[c.red[0]])}` : `on ${dt(c.a)} it can reduce by ${c.red.map((x) => pr(A.P[x])).join(' or by ')}`)
/** Small grammars around two rules with the same body: every class of LR grammar turns up here. */
function lrGrammar(r, want) {
  for (let g = 0; g < 6000; g++) {
    const ts = r.sample(['a', 'b', 'c', 'd', 'e'], 5)
    let G
    if (want === 'clr' || r.bool(0.7)) {
      const two = want === 'clr' || r.bool(0.6)
      const x = ts[4]
      const P = []
      const n = want === 'clr' ? r.int(4, 5) : r.int(3, 4)
      for (let i = 0; i < n; i++) P.push(['S', [...(r.bool(0.65) ? [r.pick(ts.slice(0, 3))] : []), r.pick(two ? ['A', 'B', 'A', 'B', x] : ['A', 'A', x]), ...(r.bool(0.8) ? [r.pick(ts.slice(0, 4))] : [])]])
      P.push(['A', [x]])
      if (r.bool(0.25)) P.push(['A', [r.pick(ts.slice(0, 4)), 'A']])
      if (two) P.push(['B', [x]])
      G = fin(P.sort((p, q) => (p[0] === 'S' ? 0 : p[0] === 'A' ? 1 : 2) - (q[0] === 'S' ? 0 : q[0] === 'A' ? 1 : 2)))
    } else G = r.bool(0.4) ? shape(r) : rgram(r, { ts: ts.slice(0, 3), eps: 0.4, sAlts: [2, 2], aAlts: [1, 2] })
    if (G.S !== 'S' || G.P.length < 5 || G.P.length > 8 || !clean(G)) continue
    const c = classify(G)
    if (c.L1.st.length > 40) continue
    const is = !c.slr.length ? 'slr' : !c.lalr.length ? 'lalr' : !c.clr.length ? 'clr' : 'none'
    if (is === want && (want !== 'slr' || c.lr0.length)) return { G, c }
  }
  throw new Error('no LR grammar')
}
const pathTo = (st, n) => {
  const q = [[0, []]]
  const seen = new Set([0])
  for (const [i, w] of q) { if (i === n) return w.length ? `The state reached after reading ${str(w)}` : 'The start state'; for (const [X, j] of Object.entries(st[i].go)) if (!seen.has(j)) { seen.add(j); q.push([j, [...w, X]]) } }
}
F({
  id: 'cd-lr-class', s, tp: 'parsing', m: 2, w: 1.5, lv: 3, tpl: 'cd.lrconf', tags: ['lr-parsing', 'slr', 'lalr', 'clr'], basis: ['cse-2025-2-cs-30', 'cse-2013-cs-40', 'cse-2015-1-cs-13'],
  gen(r) {
    const want = r.pick(['slr', 'lalr', 'lalr', 'lalr', 'clr', 'clr', 'none'])
    const { G, c } = lrGrammar(r, want)
    const { A, L0, LA } = c
    const O = { slr: '$G$ is SLR(1)', lalr: '$G$ is LALR(1) but not SLR(1)', clr: '$G$ is CLR(1) but not LALR(1)', none: '$G$ is not CLR(1)' }
    const f = L0.f
    const x = c.lr0[0].n
    const slr = c.slr[0]
    const st = [['A state with a conflict in the LR(0) automaton', `${pathTo(L0.st, slr?.n ?? x)} contains ${L0.st[slr?.n ?? x].items.map((i) => `$${item(A, i)}$`).join(', ')}. A complete item next to another action means that lookahead must decide.`]]
    const cp = [...new Set(L0.st[slr?.n ?? x].items.filter(([p, d]) => p && d === A.P[p][1].length).map(([p]) => A.P[p][0]))]
    st.push(['SLR(1) test', `${cp.map((X) => `$\\text{FOLLOW}(${X}) = ${setx(f.follow[X])}$`).join(', ')}. ${slr ? `Conflict: ${confText(A, slr)}. So $G$ is not SLR(1).` : 'The FOLLOW sets separate the actions here and in every other state, so $G$ is SLR(1).'}`])
    if (slr) {
      const la = c.lalr[0]
      const n = la?.n ?? slr.n
      const parts = c.L1.st.filter((I) => coreKey(I.items) === coreKey(L0.st[n].items))
      st.push(['LALR(1) test', `The canonical LR(1) ${parts.length > 1 ? `sets with this core are ${parts.map((I) => items1(A, I.items).join(', ')).map((z) => `{ ${z} }`).join(' and ')}. Merged, they give` : 'collection has one set with this core:'} { ${items1(A, LA[n].items).join(', ')} }. ${la ? `Conflict: ${confText(A, la)}. So $G$ is not LALR(1).` : 'The precise lookaheads remove the conflict, and no other merged set has one, so $G$ is LALR(1).'}`])
      if (la) st.push(['CLR(1) test', c.clr.length ? `Even without merging, the LR(1) set { ${items1(A, c.L1.st[c.clr[0].n].items).join(', ')} } has a conflict: ${confText(A, c.clr[0])}. So $G$ is not CLR(1).` : 'Before merging, no LR(1) set has two actions on one lookahead. The conflict was created by the merging, so $G$ is CLR(1).'])
    }
    st.push(['Conclusion', `${O[want]}.`])
    const wr = { slr: slr ? `Not SLR(1): ${confText(A, slr)} in one state, since SLR(1) uses the whole FOLLOW set.` : '', lalr: want === 'slr' ? 'It is already SLR(1): FOLLOW sets resolve every state.' : want === 'lalr' ? '' : 'Merging LR(1) sets with the same core leaves a conflict, so it is not LALR(1).', clr: want === 'none' ? 'The canonical LR(1) sets already have a conflict.' : 'It is LALR(1): the merged sets have no conflict.', none: 'The canonical LR(1) sets have no conflict.' }
    return {
      t: `Consider the following context-free grammar $G$ with start symbol $S$. Capital letters are nonterminals.\n\n${gram(G)}\n\nWhich ONE of the following statements is TRUE?`,
      mcq: { c: [O[want], { slr: 'FOLLOW sets resolve every state, so the weakest of these methods already works.', lalr: 'SLR(1) has a conflict, but the merged LR(1) lookaheads are disjoint.', clr: 'The conflict appears only when LR(1) sets with the same core are merged.', none: 'A conflict remains in the canonical LR(1) sets.' }[want]], w: Object.keys(O).filter((z) => z !== want).map((z) => [O[z], wr[z]]) },
      ap: 'Find the states where a complete item stands beside another action. Try to separate the actions with FOLLOW sets (SLR), then with merged LR(1) lookaheads (LALR), then with the unmerged ones (CLR).', con: ['SLR(1), LALR(1), CLR(1)', 'Conflicts'], st,
      pit: ['Every SLR(1) grammar is LALR(1), and every LALR(1) grammar is CLR(1). So stop at the first method that works.'],
      chk: () => {
        // The LR(1) sets again from the item NFA, with conflicts recounted there.
        const g2 = ffRel(A)
        const clash = (I) => { const act = {}; for (const h of I) { const [p, d, l] = h.split('~'); const X = A.P[p][1][d]; if (X === undefined) (act[l] ??= new Set()).add(p); else if (A.T.includes(X)) (act[X] ??= new Set()).add('s') } return Object.values(act).some((q) => q.size > 1) }
        const S1 = countByNfa(A, true).sets
        const m = {}
        for (const I of S1) { const h = [...new Set(I.map((q) => q.split('~').slice(0, 2).join('.')))].sort().join(); m[h] = [...new Set([...(m[h] ?? []), ...I])] }
        const S0 = countByNfa(A, false).sets.map((I) => I.flatMap((h) => { const [p, d] = h.split('~'); return A.P[p][1].length === +d ? [...(p === '0' ? ['$'] : g2.follow[A.P[p][0]])].map((a) => `${p}~${d}~${a}`) : [h] }))
        return (!S0.some(clash) ? 'slr' : !Object.values(m).some(clash) ? 'lalr' : !S1.some(clash) ? 'clr' : 'none') === want
      },
    }
  },
})
F({
  id: 'cd-lr0-conf', s, tp: 'parsing', m: 2, w: 0.8, lv: 3, tpl: 'cd.lrconf', tags: ['lr-parsing', 'conflicts', 'shift-reduce', 'lr0-items'], basis: ['cse-2026-2-cs-31', 'cse-2017-2-cs-6', 'cse-2014-1-cs-34'],
  gen(r) {
    for (;;) {
      const G = r.bool(0.4) ? shape(r, SHAPES.slice(0, 5).concat(SHAPES.slice(8))) : rgram(r, { nts: r.bool() ? ['S', 'A', 'B'] : ['S', 'A', 'B', 'C'], ts: ['a', 'b', 'c'], eps: 0.6, sAlts: [1, 1], aAlts: [2, 2] })
      const A = augG(G)
      const L = lrSets(A)
      if (L.st.length > 13 || L.st.length < 6) continue
      // A state counts when it has a complete item (not S' → S.) and a terminal to shift.
      const srS = L.st.map((I, i) => i).filter((i) => L.st[i].items.some(([p, d]) => p && d === A.P[p][1].length) && Object.keys(L.st[i].go).some((X) => A.T.includes(X)))
      if (srS.length < 2 || srS.length > 6) continue
      const comp = (i) => L.st[i].items.filter(([p, d]) => p && d === A.P[p][1].length).map((x) => `$${item(A, x)}$`).join(', ')
      return {
        t: `The following grammar with start symbol $S$ is augmented with $S' \\to S$, and the canonical collection of sets of LR(0) items is built.\n\n${gram(G)}\n\nIn an LR(0) parsing table, a state that contains a complete item reduces on every input symbol. The item $S' \\to S \\bullet$ means accept and is not treated as a reduction. The number of states of this collection that have a shift-reduce conflict is ______.`,
        nat: srS.length, ap: 'Build the LR(0) sets. A state has a shift-reduce conflict when it holds a complete item and also an item with the dot before a terminal. An item $A \\to \\bullet$ of an ε-production is a complete item.', con: ['LR(0) items', 'Shift-reduce conflict'],
        st: [['Canonical collection', `There are ${L.st.length} states.\n\n${stTable(A, L.st)}`], ['Look for both kinds of items', srS.map((i) => `- $I_{${i}}$: complete ${comp(i)}; shift on ${Object.keys(L.st[i].go).filter((X) => A.T.includes(X)).map((X) => `$${tx(X)}$`).join(', ')}.`).join('\n')], ['Count', `${srS.length} states have both, so the answer is **${srS.length}**.`]],
        pit: ['$A \\to \\bullet$ is already complete, so every state whose closure adds an $\\epsilon$-production can reduce at once.', '$S\' \\to S \\bullet$ means accept at the end marker. It is not a reduction.'],
        chk: () => countByNfa(A, false).sets.filter((I) => { const q = I.map((h) => h.split('~').map(Number)); return q.some(([p, d]) => p && d === A.P[p][1].length) && q.some(([p, d]) => A.T.includes(A.P[p][1][d])) }).length,
      }
    }
  },
})
F({
  id: 'cd-lr1-states', s, tp: 'parsing', m: 2, w: 0.7, lv: 3, tpl: 'cd.lrconf', tags: ['lalr', 'clr', 'lr1'], basis: ['cse-2015-1-cs-13', 'cse-2021-1-cs-5', 'cse-2013-cs-40'],
  gen(r) {
    for (;;) {
      const G = r.bool(0.5) ? shape(r, [SHAPES[2], SHAPES[4], SHAPES[8], SHAPES[9], SHAPES[10], SHAPES[14], SHAPES[1], SHAPES[13], SHAPES[3], 'S -> x S y | z', 'S -> A x A y | z ; A -> u', 'S -> x A | y A z ; A -> u']) : rgram(r, { nts: ['S', 'A'], ts: ['a', 'b', 'c'], eps: 0.3, sAlts: [1, 2], aAlts: [1, 2] })
      if (!clean(G)) continue
      const c = classify(G)
      const n1 = c.L1.st.length
      const n0 = c.L0.st.length
      if (n1 > 16 || n1 < 6 || n1 === n0) continue
      const ask = r.pick(['clr', 'diff', 'diff'])
      const grp = c.L0.st.map((I) => c.L1.st.map((J, j) => j).filter((j) => coreKey(c.L1.st[j].items) === coreKey(I.items)))
      return {
        t: `The following grammar is augmented with $S' \\to S$, where $S$ is its start symbol.\n\n${gram(G)}\n\nLet $n_1$ be the number of states of the canonical LR(1) automaton and $n_2$ the number of states of the LALR(1) automaton. Error states are not counted, and the state containing $S' \\to S \\bullet$ is counted. The value of ${ask === 'clr' ? '$n_1$' : '$n_1 - n_2$'} is ______.`,
        nat: ask === 'clr' ? n1 : n1 - n0, ap: 'Build the LR(1) sets with their lookaheads. Two sets with the same LR(0) core and different lookaheads are two states in the canonical automaton and one state in LALR(1).', con: ['Canonical LR(1) items', 'Merging equal cores'],
        st: [['Canonical LR(1) sets (kernels)', tbl(['State', 'Kernel items', 'Moves'], c.L1.st.map((I, i) => [`$I_{${i}}$`, items1(c.A, kernel(c.A, I.items)).join(', '), Object.entries(I.go).map(([X, j]) => `$${tx(X)}$: $I_{${j}}$`).join(', ') || 'none']))], ['Sets with equal cores', grp.filter((q) => q.length > 1).map((q) => `- ${q.map((j) => `$I_{${j}}$`).join(', ')} have the same core and merge into one state`).join('\n') + '.'], ['Answer', `$n_1 = ${n1}$ and $n_2 = ${n0}$${ask === 'clr' ? `, so the answer is **${n1}**.` : `, so $n_1 - n_2 = ${n1 - n0}$.`}`]],
        ver: 'The LALR(1) automaton always has exactly as many states as the LR(0) automaton.',
        chk: () => { const q = countByNfa(c.A, true); return ask === 'clr' ? q.n : q.n - countByNfa(c.A, false).n },
      }
    }
  },
})
F({
  id: 'cd-lr-itemset', s, tp: 'parsing', m: 1, w: 0.6, tpl: 'cd.lrconf', tags: ['lr1', 'conflicts', 'slr', 'lr-parsing'], basis: ['cse-2013-cs-40', 'cse-2014-1-cs-34', 'cse-2017-2-cs-6'],
  gen(r) {
    const ts = r.sample(['a', 'b', 'c', 'd', 'e'], 5)
    const sh = ts[0]
    const pickLa = () => new Set(r.sample([...ts, '$'], r.int(1, 2)))
    const la = [pickLa(), pickLa()]
    const fo = la.map((x) => new Set([...x, ...r.sample([...ts, '$'], r.int(0, 2))]))
    const X = r.sample(['A', 'B', 'C', 'D'], 3)
    const body = r.pick(['z', 'w', 'x', 'xy'])
    const mt = (a, b) => [...a].filter((x) => b.has(x))
    const rr = mt(la[0], la[1])
    const rrS = mt(fo[0], fo[1])
    const sr = [0, 1].filter((i) => la[i].has(sh))
    const srS = [0, 1].filter((i) => fo[i].has(sh))
    const nm = (i) => `$${X[i]} \\to ${body}$`
    const L = (a) => a.map(dt).join(', ')
    const msq = [
      ['With its LR(1) lookaheads, $I$ has a reduce-reduce conflict.', !!rr.length, rr.length ? `Both complete items have ${L(rr)} as lookahead.` : 'The two lookahead sets are disjoint.'],
      ['With its LR(1) lookaheads, $I$ has a shift-reduce conflict.', !!sr.length, sr.length ? `The parser can shift $${sh}$, and $${sh}$ is also a lookahead of ${sr.map(nm).join(' and ')}.` : `The only terminal to shift is $${sh}$, and it is not a lookahead of a complete item.`],
      ['When an SLR(1) table is used, the state with these items has a reduce-reduce conflict.', !!rrS.length, rrS.length ? `${L(rrS)} is in both FOLLOW sets.` : 'The two FOLLOW sets are disjoint.'],
      ['When an SLR(1) table is used, the state with these items has a shift-reduce conflict.', !!srS.length, srS.length ? `$${sh}$ can be shifted, and it is in ${srS.map((i) => `FOLLOW($${X[i]}$)`).join(' and ')}.` : `$${sh}$ is in neither FOLLOW set.`],
      ['When an LR(0) table is used, the state with these items has a conflict.', true, 'An LR(0) table reduces on every symbol, so two complete items and a shift always clash.'],
    ]
    let four = r.sample(msq, 4)
    if (!four.some((x) => x[1])) four = [msq[4], ...msq.slice(0, 3)]
    return {
      t: `A state $I$ of an LR(1) automaton consists of the items\n\n$$[${X[0]} \\to ${body}\\,\\bullet,\\ ${srt(la[0]).map(tx).join('/')}],\\quad [${X[1]} \\to ${body}\\,\\bullet,\\ ${srt(la[1]).map(tx).join('/')}],\\quad [${X[2]} \\to ${body}\\,\\bullet\\,${sh},\\ ${tx(r.pick([...ts, '$']))}]$$\n\nwhere small letters are terminals. In the grammar, $\\text{FOLLOW}(${X[0]}) = ${setx(fo[0])}$ and $\\text{FOLLOW}(${X[1]}) = ${setx(fo[1])}$. Which of the following statements is/are TRUE?`,
      msq: four, ap: 'List the symbols on which each complete item reduces: its own lookaheads in LR(1), the FOLLOW set in SLR(1), every symbol in LR(0). A conflict is a symbol with two actions.', con: ['Reduce lookaheads', 'Conflicts'],
      st: [['Actions with LR(1) lookaheads', `Shift on $${sh}$; reduce by ${nm(0)} on $${setx(la[0])}$; reduce by ${nm(1)} on $${setx(la[1])}$.`], ['Actions in an SLR(1) table', `Shift on $${sh}$; reduce by ${nm(0)} on $${setx(fo[0])}$; reduce by ${nm(1)} on $${setx(fo[1])}$.`], ['Decide', four.map((x) => `- ${x[0]} **${x[1] ? 'True' : 'False'}**: ${x[2]}`).join('\n')]],
      pit: ['There is never a shift-shift conflict: the next state after a shift is unique.'],
    }
  },
})
pool({
  id: 'cd-pool-lr', s, tp: 'parsing', m: 1, w: 1, tpl: 'cd.lrconf', tags: ['lr-parsing', 'slr', 'lalr', 'clr'], basis: ['cse-2024-1-cs-16', 'cse-2019-cs-3', 'cse-2021-1-cs-5', 'cse-2015-3-cs-16'],
  idea: 'Keep the chain in mind: LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) for grammars. SLR(1) and LALR(1) use the same number of states; canonical LR(1) may need more.',
  items: [
    ['Every SLR(1) grammar is an LALR(1) grammar.', true, 'LALR(1) lookaheads are subsets of the FOLLOW sets, so no new conflict can appear.'],
    ['Every LALR(1) grammar is an SLR(1) grammar.', false, 'The grammar $S \\to L = R \\mid R$, $L \\to * R \\mid id$, $R \\to L$ is LALR(1) but not SLR(1).'],
    ['The SLR(1) and LALR(1) parsing tables of a grammar have the same number of states.', true, 'Merging LR(1) sets with equal cores gives exactly the LR(0) sets.'],
    ['The canonical LR(1) automaton of a grammar never has fewer states than its LALR(1) automaton.', true, 'Each LALR(1) state is a merger of one or more LR(1) states.'],
    ['Merging the LR(1) states with equal cores can create a shift-reduce conflict that was not present before.', false, 'The shift moves depend only on the core. If a merged state had such a conflict, one of the original states would have it too.'],
    ['Merging the LR(1) states with equal cores can create a reduce-reduce conflict that was not present before.', true, 'The union of the lookaheads of two complete items can overlap even when they were disjoint in each state.'],
    ['An LR parser traces a rightmost derivation in reverse.', true, 'Each reduction undoes one step of the rightmost derivation, starting from the input string.'],
    ['An ambiguous grammar can be LR(1).', false, 'An LR(1) parser has one move at each point and so finds one parse tree for a string. Some conflict must exist.'],
    ['Every unambiguous context-free grammar is LR(1).', false, 'The palindrome grammar $S \\to a S a \\mid b S b \\mid \\epsilon$ is unambiguous, but its language is not deterministic.'],
    ['A left-recursive grammar can be parsed by an LR parser.', true, 'Left recursion is no problem for bottom-up parsing, and it keeps the stack short.'],
    ['A predictive parser is a bottom-up parser.', false, 'It builds the parse tree from the root, so it is top-down.'],
    ['In a shift-reduce parser, the handle always appears at the top of the stack before it is reduced.', true, 'A handle never has to be found deep inside the stack. This is why a stack is enough.'],
    ['Every LL(1) grammar is an SLR(1) grammar.', false, 'There are LL(1) grammars that are not even LALR(1). LL(1) grammars are only guaranteed to be LR(1).'],
    ['Every deterministic context-free language has an LR(1) grammar.', true, 'LR(1) grammars generate exactly the deterministic context-free languages.'],
    ['An SLR(1) parser enters the reduction $A \\to \\alpha$ in the columns of FIRST($A$).', false, 'It uses FOLLOW($A$).'],
    ['An LR(0) state with one complete item and no other item never has a conflict.', true, 'The only possible action in that state is one reduction.'],
    ['In an LR(1) item $[A \\to \\alpha \\bullet \\beta,\\ a]$ with $\\beta \\neq \\epsilon$, the lookahead $a$ does not affect the action of that state.', true, 'The lookahead is used only when the dot is at the right end.'],
  ],
})

/* ── Item sets, states, viable prefixes ── */
F({
  id: 'cd-goto-items', s, tp: 'parsing', m: 2, w: 0.9, tpl: 'cd.lritems', tags: ['lr0-items', 'closure-goto', 'slr'], basis: ['cse-2024-2-cs-55', 'cse-2021-2-cs-51', 'cse-2022-cs-19', 'cse-2019-cs-43'],
  gen(r) {
    for (;;) {
      const G = r.bool(0.6) ? shape(r, [...SHAPES, 'S -> S S | A x | y A z | B z ; A -> u x ; B -> v', 'S -> S x S | S S | ( S ) | y | z', 'S -> S x R | R ; R -> R P | P ; P -> P y | z | u']) : rgram(r, { nts: ['S', 'A', 'B'], eps: 0.3, sAlts: [2, 3], aAlts: [2, 3] })
      const A = augG(G)
      const L = lrSets(A)
      const two = r.bool(0.6)
      const X = r.pick(Object.keys(L.st[0].go))
      let n = L.st[0].go[X]
      let Y
      if (two) { const ks = Object.keys(L.st[n].go); if (!ks.length) continue; Y = r.pick(ks); n = L.st[n].go[Y] }
      const I = L.st[n].items
      if (I.length < 4) continue
      const ker = kernel(A, I)
      const name = two ? `\\text{GOTO}(\\text{GOTO}(I_0, ${tx(X)}), ${tx(Y)})` : `\\text{GOTO}(I_0, ${tx(X)})`
      const mid = two ? L.st[L.st[0].go[X]].items : null
      const show = (J) => J.map((x) => `$${item(A, x)}$`).join(', ')
      return {
        t: `Consider the following grammar with start symbol $S$. It is augmented with the production $S' \\to S$.\n\n${gram(G)}\n\nLet $I_0 = \\text{CLOSURE}(\\{S' \\to \\bullet S\\})$ in the construction of LR(0) items. The number of items in $${name}$ is ______.`,
        nat: I.length, ap: 'GOTO moves the dot over the symbol in every item where the symbol follows the dot. Then the closure adds all productions of each nonterminal that comes right after a dot.', con: ['LR(0) closure', 'GOTO'],
        st: [['Start state', `$I_0$: ${show(L.st[0].items)}.`], ...(two ? [[`Move over the first symbol`, `$\\text{GOTO}(I_0, ${tx(X)})$: ${show(mid)}.`]] : []), ['Move the dot to get the kernel', `Items with the dot before $${tx(two ? Y : X)}$ give the kernel ${show(ker)}.`], ['Take the closure', `${I.length > ker.length ? `The closure adds ${show(I.filter((x) => !ker.includes(x)))}.` : 'No nonterminal follows a dot, so nothing is added.'}\n\nTotal: ${ker.length} + ${I.length - ker.length} = **${I.length}** items.`]],
        pit: ['A kernel item and a closure item can come from the same production with the dot at different places. They are different items.', 'Add each closure item only once.'],
        chk: () => { let q = new Set(['0.0']); const clo = () => { for (let c = true; c; ) { c = false; for (const h of [...q]) { const [p, d] = h.split('.').map(Number); A.P.forEach((z, j) => { if (z[0] === A.P[p][1][d] && !q.has(`${j}.0`)) { q.add(`${j}.0`); c = true } }) } } }; clo(); for (const Z of two ? [X, Y] : [X]) { q = new Set([...q].map((h) => h.split('.').map(Number)).filter(([p, d]) => A.P[p][1][d] === Z).map(([p, d]) => `${p}.${d + 1}`)); clo() } return q.size },
      }
    }
  },
})
F({
  id: 'cd-lr0-states', s, tp: 'parsing', m: 2, w: 0.8, tpl: 'cd.lritems', tags: ['lr0-items', 'closure-goto', 'canonical-collection'], basis: ['cse-2019-cs-43', 'cse-2024-2-cs-55', 'cse-2021-2-cs-51'],
  gen(r) {
    for (;;) {
      const G = r.bool(0.5) ? shape(r) : rgram(r, { nts: r.bool() ? ['S', 'A'] : ['S', 'A', 'B'], ts: ['a', 'b', 'c'], eps: 0.35, sAlts: [1, 2], aAlts: [1, 2] })
      const A = augG(G)
      const L = lrSets(A)
      const n = L.st.length
      if (n < 7 || n > 13) continue
      const red = r.bool(0.3)
      const v = red ? L.st.filter((I) => I.items.some(([p, d]) => p && d === A.P[p][1].length)).length : n
      return {
        t: `The following grammar with start symbol $S$ is augmented with $S' \\to S$.\n\n${gram(G)}\n\nThe canonical collection of sets of LR(0) items is constructed. The empty (error) set is not counted. The number of ${red ? 'sets that contain at least one complete item (dot at the right end), other than the item $S\' \\to S \\bullet$,' : 'sets in the collection, including the initial set,'} is ______.`,
        nat: v, ap: 'Start with the closure of $S\' \\to \\bullet S$. For each set and each symbol after a dot, compute GOTO. Give a new number only when the set has not appeared before.', con: ['Canonical collection of LR(0) items'],
        st: [['All sets and moves', stTable(A, L.st)], ['Repeated sets', (() => { const cnt = {}; L.st.forEach((I) => Object.values(I.go).forEach((j) => { cnt[j] = (cnt[j] ?? 0) + 1 })); const m = Object.keys(cnt).filter((j) => cnt[j] > 1); return m.length ? `${m.map((j) => `$I_{${j}}$`).join(', ')} ${m.length > 1 ? 'are' : 'is'} reached by more than one move. Such a set is counted once.` : 'No set is reached by two different moves here.' })()], ['Count', red ? `Sets with a complete item: ${L.st.map((I, i) => i).filter((i) => L.st[i].items.some(([p, d]) => p && d === A.P[p][1].length)).map((i) => `$I_{${i}}$`).join(', ')}. The count is **${v}**.` : `The sets are $I_0$ to $I_{${n - 1}}$, so there are **${n}**.`]],
        chk: () => { const q = countByNfa(A, false).sets; return red ? q.filter((I) => I.some((h) => { const [p, d] = h.split('~').map(Number); return p && d === A.P[p][1].length })).length : q.length },
      }
    }
  },
})
F({
  id: 'cd-lr1-closure', s, tp: 'parsing', m: 2, w: 0.4, tpl: 'cd.lritems', tags: ['lr1', 'closure-goto', 'clr'], basis: ['cse-2019-cs-43', 'cse-2022-cs-19', 'cse-2013-cs-40'],
  gen(r) {
    for (;;) {
      const G = r.bool(0.5) ? shape(r) : rgram(r, { nts: ['S', 'A', 'B'], ts: ['a', 'b', 'c', 'd'], eps: 0.5, sAlts: [1, 2], aAlts: [2, 2] })
      const A = augG(G)
      const L = lrSets(A, true)
      const I = L.st[0].items
      if (I.length < 6 || I.length > 16) continue
      return {
        t: `The following grammar with start symbol $S$ is augmented with $S' \\to S$.\n\n${gram(G)}\n\nIn the canonical LR(1) construction, an item is a pair of a dotted production and one lookahead symbol, so $[A \\to \\bullet x,\\ a]$ and $[A \\to \\bullet x,\\ b]$ are two items. The number of LR(1) items in $\\text{CLOSURE}(\\{[S' \\to \\bullet S,\\ \\$]\\})$ is ______.`,
        nat: I.length, ap: 'For an item $[A \\to \\alpha \\bullet B \\beta,\\ a]$ add $[B \\to \\bullet \\gamma,\\ b]$ for every production of $B$ and every $b$ in FIRST($\\beta a$). Repeat until nothing new appears.', con: ['LR(1) closure', 'Lookaheads'],
        st: [['Lookaheads by nonterminal', G.N.filter((X) => I.some(([p]) => A.P[p][0] === X)).map((X) => { const l = new Set(I.filter(([p]) => A.P[p][0] === X).map((x) => x[2])); return `- $${X}$: lookaheads $${setx(l)}$, ${alts(G, X).length} productions, $${alts(G, X).length} \\times ${l.size} = ${alts(G, X).length * l.size}$ items` }).join('\n')], ['The closure', items1(A, I).join(', ')], ['Count', `With the item $[S' \\to \\bullet S,\\ \\$]$ the total is **${I.length}**.`]],
        pit: ['When $\\beta$ is empty or can vanish, the lookahead $a$ of the parent item is passed on.'],
        chk: () => countByNfa(A, true).sets[0].length,
      }
    }
  },
})
F({
  id: 'cd-viable', s, tp: 'parsing', m: 2, w: 0.5, lv: 3, tpl: 'cd.lritems', tags: ['shift-reduce', 'handle', 'lr0-items'], basis: ['cse-2015-1-cs-13', 'cse-2019-cs-3', 'cse-2021-2-cs-51'],
  gen(r) {
    for (;;) {
      const G = shape(r, [SHAPES[0], SHAPES[1], SHAPES[2], SHAPES[4], SHAPES[7], SHAPES[8], SHAPES[11], SHAPES[12]])
      const L = lrSets(augG(G))
      const run = (w) => { let q = 0; for (let i = 0; i < w.length; i++) { q = L.st[q].go[w[i]]; if (q === undefined) return i } return -1 }
      const good = []
      const bad = []
      const syms = [...G.N, ...G.T].filter((x) => x !== G.S || r.bool(0.5))
      for (let t = 0; t < 400; t++) {
        // Random walk; now and then one wrong symbol at the end.
        const w = []
        let q = 0
        const n = r.int(2, 5)
        while (w.length < n) { const ks = Object.keys(L.st[q].go); if (!ks.length) break; const x = r.pick(ks); w.push(x); q = L.st[q].go[x] }
        if (w.length < 2) continue
        if (r.bool()) good.push(w)
        else { const v = [...w]; v[r.int(1, v.length - 1)] = r.pick(syms); if (run(v) >= 0) bad.push(v) }
      }
      const u = (xs) => [...new Map(xs.map((w) => [w.join(' '), w])).values()]
      const nT = r.int(1, 3)
      const a = r.sample(u(good).filter((w) => w.length > 2), nT)
      const b = r.sample(u(bad), 4 - nT)
      if (a.length < nT || b.length < 4 - nT) continue
      const A = L.A
      const at = (w) => { let q = 0; for (const x of w) q = L.st[q].go[x]; return L.st[q].items }
      const why = (w) => { const i = run(w); if (i < 0) return `The LR(0) automaton reads all of it and stops in the state with ${kernel(A, at(w)).map((x) => `$${item(A, x)}$`).join(', ')}.`; const I = i ? at(w.slice(0, i)) : L.st[0].items; const nx = [...new Set(I.map(([p, d]) => A.P[p][1][d]).filter(Boolean))]; return `After ${i ? str(w.slice(0, i)) : 'the start state'} the automaton has ${nx.length ? `moves only on ${nx.map(dt).join(', ')}` : 'no move, because the state holds only a complete item and a reduction is due'}. So $${tx(w[i])}$ cannot follow.` }
      return {
        t: `Consider the following grammar with start symbol $S$.\n\n${gram(G)}\n\nA *viable prefix* is a prefix of a right-sentential form that does not extend past the right end of the handle of that form. Which of the following strings is/are viable prefixes of the grammar?`,
        msq: [...a, ...b].map((w) => [str(w), run(w) < 0, why(w)]),
        ap: 'The viable prefixes are exactly the strings that the LR(0) automaton can read from its start state, because these are the possible stack contents of a shift-reduce parser.', con: ['Viable prefix', 'Handle', 'LR(0) automaton'],
        st: [['The test', 'Start with $\\text{CLOSURE}(S\' \\to \\bullet S)$ and follow the string symbol by symbol. If every move exists, the string is a viable prefix.'], ['Start state', `$I_0$: ${L.st[0].items.map((x) => `$${item(A, x)}$`).join(', ')}.`], ['Trace each string', [...a, ...b].map((w) => `- ${str(w)}: ${why(w)}`).join('\n')]],
        pit: ['A prefix of a sentential form is not viable when a handle inside it should have been reduced already.'],
        chk: () => {
          // Viable prefixes from the definition: prefixes up to the handle in rightmost derivations.
          const fail = [...a, ...b].filter((w) => {
            const LL = Math.max(...G.P.map((p) => p[1].length))
            let front = [[[G.S], 1]]
            const target = w.join(' ')
            const seen = new Set()
            const nt = (x) => G.N.includes(x)
            for (let d = 0; d < 9; d++) {
              const nx = []
              for (const [f] of front) {
                let i = f.length - 1
                while (i >= 0 && !nt(f[i])) i--
                if (i < 0) continue
                for (const [l, b2] of G.P) if (l === f[i]) {
                  const g = [...f.slice(0, i), ...b2]
                  if (`${g.join(' ')} `.startsWith(`${target} `)) return false
                  // Symbols right of the handle never matter to a viable prefix; keep one nonterminal frontier.
                  const h = g.join(' ')
                  if (!seen.has(h) && g.length <= w.length + LL + 2) { seen.add(h); nx.push([g]) }
                }
              }
              // Expanding an inner nonterminal needs everything to its right to be terminal: drop the right part.
              for (const [f] of [...nx]) for (let j = f.length - 1; j > 0; j--) { const h = f.slice(0, j); if (nt(h.at(-1)) && !seen.has(h.join(' '))) { seen.add(h.join(' ')); nx.push([h]) } }
              front = nx
            }
            return true
          })
          if (!same(fail.map((w) => w.join(' ')), b.map((w) => w.join(' ')))) console.log('DBG', gline(G), fail, b)
          return same(fail.map((w) => w.join(' ')), b.map((w) => w.join(' ')))
        },
      }
    }
  },
})

/* ── Moves of a shift-reduce parser ── */
F({
  id: 'cd-reductions', s, tp: 'parsing', m: 1, w: 0.7, tpl: 'cd.reduce', tags: ['reductions', 'shift-reduce', 'bottom-up-parsing'], basis: ['cse-2020-cs-24', 'cse-2013-cs-9'],
  gen(r) {
    for (;;) {
      const G = shape(r, [SHAPES[0], SHAPES[1], SHAPES[2], SHAPES[4], SHAPES[7], SHAPES[8], SHAPES[9], SHAPES[11], SHAPES[12], 'S -> x S A | y ; A -> z', 'S -> x S A | A ; A -> y A | z'])
      const W = [...lang(G, 8)[G.S]].map((w) => w.split(' ')).filter((w) => w.length >= 5)
      if (!W.length) continue
      const w = r.pick(W)
      const log = lrParse(G, w)
      if (!log) continue
      const red = log.filter((x) => x.r)
      const all = r.bool(0.35)
      const v = all ? log.length : red.length
      if (red.length < 5 || red.length > 14) continue
      const cnt = G.P.map((p) => [p, red.filter((x) => x.r[0] === p[0] && x.r[1].join() === p[1].join()).length])
      return {
        t: `Consider the following grammar with start symbol $S$.\n\n${gram(G)}\n\nA shift-reduce (LR) parser accepts the string $${seq(w)}$. The ${all ? 'total number of shift and reduce moves' : 'number of reductions'} it makes, not counting the final accept move, is ______.`,
        nat: v, ap: `Each reduction builds one interior node of the parse tree, so count how often each production is used.${all ? ' Each input symbol is shifted exactly once.' : ''}`, con: ['Shift-reduce parsing', 'Reductions and parse tree nodes'],
        st: [['Order of the reductions', red.map((x) => pr(x.r)).join(', ')], ['Uses of each production', cnt.filter((x) => x[1]).map(([p, n]) => `- ${pr(p)}: ${n}`).join('\n')], ['Count', all ? `${red.length} reductions and ${w.length} shifts give $${red.length} + ${w.length} = ${v}$ moves.` : `$${cnt.filter((x) => x[1]).map((x) => x[1]).join(' + ')} = ${v}$`]],
        pit: ['Unit productions such as $X \\to Y$ need a reduction as well.'],
        chk: () => { const { t } = trees(G, w); return t.length === 1 ? redCount(t[0]) + (all ? w.length : 0) : NaN },
      }
    }
  },
})
F({
  id: 'cd-lr-stack', s, tp: 'parsing', m: 2, w: 0.4, tpl: 'cd.reduce', tags: ['shift-reduce', 'handle', 'bottom-up-parsing'], basis: ['cse-2020-cs-24', 'cse-2013-cs-9', 'cse-2019-cs-3'],
  gen(r) {
    for (;;) {
      const G = shape(r, [SHAPES[0], SHAPES[7], SHAPES[8], SHAPES[11], SHAPES[12], SHAPES[4]])
      const W = [...lang(G, 7)[G.S]].map((w) => w.split(' ')).filter((w) => w.length >= 5)
      if (!W.length) continue
      const w = r.pick(W)
      const log = lrParse(G, w)
      if (!log) continue
      const red = log.map((x, i) => [x, i]).filter((x) => x[0].r)
      if (red.length < 6 || red.length > 12) continue
      const pick = r.int(3, red.length - 2)
      const [x, xi] = red[pick - 1]
      const right = str(x.stack)
      if (x.stack.length < 2) continue
      const wrong = []
      const add = (st, y) => { if (st.length && !wrong.some((q) => q[0] === str(st)) && str(st) !== right) wrong.push([str(st), y]) }
      add(red[pick][0].stack, `This is the stack after ${pick + 1} reductions.`)
      add(red[pick - 2][0].stack, `This is the stack after only ${pick - 1} reductions.`)
      if (log[xi - 1]) add(log[xi - 1].stack, 'This is the stack just before that reduction. The handle has not been replaced yet.')
      if (log[xi + 1]) add(log[xi + 1].stack, 'One more move has been made here.')
      add([...x.stack].reverse(), 'The symbols are in the wrong order: the first symbol must be the bottom of the stack.')
      if (wrong.length < 3) continue
      return {
        t: `An SLR(1) parser for the following grammar with start symbol $S$ reads the string $${seq(w)}$.\n\n${gram(G)}\n\nIgnoring the state numbers, which grammar symbols are on the stack, from bottom to top, immediately after the ${['', '', '', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh'][pick]} reduction?`,
        mcq: { c: [right, `The trace of the parser shows this stack after ${pick} reductions, with ${x.rest.length ? str(x.rest) : 'no input'} left to read.`], w: wrong },
        ap: 'Run the parser: shift until the handle is on top of the stack, reduce it, and count the reductions.', con: ['Shift-reduce parsing', 'Handle'],
        st: [['Trace up to that point', tbl(['Move', 'Stack', 'Input left'], log.slice(0, xi + 1).map((y) => [y.r ? `reduce ${pr(y.r)}` : `shift $${tx(y.s)}$`, str(y.stack), y.rest.length ? str(y.rest) : 'none']))], ['Answer', `Reduction number ${pick} is by ${pr(x.r)}. It leaves ${right} on the stack.`]],
        chk: () => { const c = classify(G); if (c.slr.length) return false; const t = trees(G, w).t; if (t.length !== 1) return false; const po = []; const go = (n) => { if (!n.c) return; n.c.forEach(go); po.push(n.p) }; go(t[0]); return po[pick - 1][0] === x.r[0] && po[pick - 1][1].join() === x.r[1].join() && [...x.stack, ...x.rest].length <= w.length },
      }
    }
  },
})
