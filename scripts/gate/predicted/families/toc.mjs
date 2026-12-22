/* Theory of Computation: predicted question families.
   Keys come from real machinery (NFA and DFA simulation, subset construction,
   minimisation, regular expressions, bounded grammar generation, PDA search),
   and chk() tries the strings themselves. */
import { F, pool, R, k, tbl, range, sum, C, gcd, graphFig, rawFig } from '../lib.mjs'
const s = 'toc'
export const EPS = 'ε'
export const show = (w) => (w === '' ? '$\\varepsilon$' : k(w))
export const need = (ok, m) => { if (!ok) throw new Error(m) }

/* ── Finite automata: a DFA is { sig, d: [[target per symbol]], s, f: [bool] } ── */
/** Every string over sig of length 0..n, shortest first. */
export function words(sig, n) { let l = ['']; const out = ['']; for (let i = 0; i < n; i++) { l = l.flatMap((w) => sig.map((c) => w + c)); out.push(...l) } return out }
export const ofLen = (sig, n) => { let l = ['']; for (let i = 0; i < n; i++) l = l.flatMap((w) => sig.map((c) => w + c)); return l }
/** DFA from a step function on any state that JSON can name. */
export function mk(sig, init, step, acc) {
  const id = new Map([[JSON.stringify(init), 0]])
  const st = [init]
  const d = []
  for (let i = 0; i < st.length; i++) {
    d.push(sig.map((c) => { const t = step(st[i], c); const key = JSON.stringify(t); if (!id.has(key)) { id.set(key, st.length); st.push(t) } return id.get(key) }))
    if (st.length > 400) throw new Error('too many states')
  }
  return { sig, d, s: 0, f: st.map((x) => !!acc(x)), st }
}
export const run = (D, w) => { let q = D.s; for (const c of w) q = D.d[q][D.sig.indexOf(c)]; return q }
export const acc = (D, w) => D.f[run(D, w)]
/** Reachable part, merged by partition refinement, states in BFS order. */
export function minim(D) {
  const M0 = mk(D.sig, D.s, (q, c) => D.d[q][D.sig.indexOf(c)], (q) => D.f[q])
  let cls = M0.f.map(Number)
  let rounds = 0
  for (;;) {
    const keys = M0.d.map((t, i) => [cls[i], ...t.map((x) => cls[x])].join())
    const u = [...new Set(keys)]
    const nxt = keys.map((x) => u.indexOf(x))
    if (new Set(nxt).size === new Set(cls).size) break
    cls = nxt
    rounds++
  }
  const M = mk(D.sig, cls[0], (q, c) => cls[M0.d[cls.indexOf(q)][D.sig.indexOf(c)]], (q) => M0.f[cls.indexOf(q)])
  M.rounds = rounds
  return M
}
export const canon = (D) => { const M = minim(D); return JSON.stringify([M.d, M.f]) }
export const same = (a, b) => canon(a) === canon(b)
export const prod = (a, b, fn) => mk(a.sig, [a.s, b.s], ([p, q], c) => { const i = a.sig.indexOf(c); return [a.d[p][i], b.d[q][i]] }, ([p, q]) => fn(a.f[p], b.f[q]))
/** Shortest accepted string, or null. */
export function shortest(D) {
  const seen = new Set([D.s])
  let l = [[D.s, '']]
  while (l.length) {
    for (const [q, w] of l) if (D.f[q]) return w
    const n = []
    for (const [q, w] of l) D.sig.forEach((c, i) => { const t = D.d[q][i]; if (!seen.has(t)) { seen.add(t); n.push([t, w + c]) } })
    l = n
  }
  return null
}
export const witness = (a, b) => shortest(prod(a, b, (x, y) => x && !y))
export const access = (D) => { const at = { [D.s]: '' }; const q = [D.s]; for (const x of q) D.sig.forEach((c, i) => { const t = D.d[x][i]; if (!(t in at)) { at[t] = at[x] + c; q.push(t) } }); return at }
const infinite = (D) => { const n = D.d.length; for (let l = n; l < 2 * n; l++) if (countLen(D, l)) return true; return false }
export const levels = (D, n) => { let v = D.d.map((_, i) => (i === D.s ? 1 : 0)); const out = [v]; for (let i = 0; i < n; i++) { const w = D.d.map(() => 0); D.d.forEach((t, q) => t.forEach((x) => (w[x] += v[q]))); v = w; out.push(v) } return out }
export const countLen = (D, n) => sum(levels(D, n)[n].filter((_, i) => D.f[i]))
/** Number of Myhill-Nerode classes seen by brute force on a string predicate. */
export function mnBrute(p, sig, a, b) {
  const Z = words(sig, b)
  return new Set(words(sig, a).map((x) => Z.map((z) => (p(x + z) ? 1 : 0)).join(''))).size
}
const mnFor = (p, D) => { const M = minim(D); const a = Math.max(...Object.values(access(M)).map((x) => x.length)); const b = M.rounds + 1; need(D.sig.length ** (a + b) < 6e5, `brute force too large ${a}+${b}`); return mnBrute(p, D.sig, a, b) }

/* NFA: { sig, n, e: [[from, symbol or ε, to]], s, f: [ids] } */
const closure = (N, S) => { const T = new Set(S); const q = [...S]; while (q.length) { const x = q.pop(); for (const [a, c, b] of N.e) if (a === x && c === EPS && !T.has(b)) { T.add(b); q.push(b) } } return [...T].sort((a, b) => a - b) }
const move = (N, S, c) => closure(N, [...new Set(N.e.filter((e) => S.includes(e[0]) && e[1] === c).map((e) => e[2]))])
const det = (N) => mk(N.sig, closure(N, [N.s]), (S, c) => move(N, S, c), (S) => S.some((q) => N.f.includes(q)))
/** Path search on the NFA itself, without sets: used to check the subset method. */
function nfaAcc(N, w) {
  const seen = new Set()
  const go = (q, i) => { const key = `${q}/${i}`; if (seen.has(key)) return false; seen.add(key); if (i === w.length && N.f.includes(q)) return true; return N.e.some(([a, c, b]) => a === q && ((c === EPS && go(b, i)) || (c === w[i] && go(b, i + 1)))) }
  return go(N.s, 0)
}

/* Regular expressions: symbols, ε, + for union, *, brackets. */
function rxNfa(src, sig) {
  let n = 0
  const e = []
  let i = 0
  const uni = () => { const parts = [cat()]; while (src[i] === '+') { i++; parts.push(cat()) } if (parts.length === 1) return parts[0]; const [a, b] = [n++, n++]; for (const [p, q] of parts) e.push([a, EPS, p], [q, EPS, b]); return [a, b] }
  const cat = () => { let x = null; while (i < src.length && src[i] !== '+' && src[i] !== ')') { const y = star(); if (x) { e.push([x[1], EPS, y[0]]); x = [x[0], y[1]] } else x = y } need(x, `bad regex ${src}`); return x }
  const star = () => { let x = atom(); while (src[i] === '*') { i++; const [a, b] = [n++, n++]; e.push([a, EPS, x[0]], [x[1], EPS, b], [a, EPS, b], [x[1], EPS, x[0]]); x = [a, b] } return x }
  const atom = () => { const c = src[i++]; if (c === '(') { const x = uni(); need(src[i++] === ')', `bad regex ${src}`); return x } need(c === EPS || sig.includes(c), `bad symbol ${c} in ${src}`); const [a, b] = [n++, n++]; e.push([a, c, b]); return [a, b] }
  const [a, b] = uni()
  need(i === src.length, `bad regex ${src}`)
  return { sig, n, e, s: a, f: [b] }
}
const rcache = new Map()
export const rx = (src, sig) => { const key = src + sig.join(); if (!rcache.has(key)) rcache.set(key, minim(det(rxNfa(src, sig)))); return rcache.get(key) }
export const js = (src) => new RegExp(`^(?:${src.replace(/\+/g, '|').replace(/ε/g, '')})$`)
export const tx = (src) => `$${src.replace(/\*/g, '^*').replace(/ε/g, '\\varepsilon ').replace(/\+/g, ' + ')}$`

/** State elimination: regular expression of a DFA, with the log of each elimination. */
export function elim(D, name) {
  const M = D
  const n = M.d.length
  const lab = {}
  const U = (a, b) => (a === undefined ? b : b === undefined || a.s === b.s ? a : { s: a.s === EPS || b.s !== EPS ? `${a.s}+${b.s}` : `${b.s}+${a.s}`, p: 0 })
  const br = (a) => (a.p === 0 ? `(${a.s})` : a.s)
  const CC = (a, b) => (a.s === EPS ? b : b.s === EPS ? a : { s: br(a) + br(b), p: 1 })
  const ST = (a) => { if (a === undefined || a.s === EPS) return { s: EPS, p: 2 }; const t = a.s.startsWith(`${EPS}+`) ? { s: a.s.slice(2), p: a.s.slice(2).length === 1 ? 2 : 0 } : a; return { s: `${t.s.length === 1 ? t.s : `(${t.s})`}*`, p: 2 } }
  const set = (a, b, v) => (lab[`${a}>${b}`] = U(lab[`${a}>${b}`], v))
  M.d.forEach((t, q) => t.forEach((x, i) => set(q, x, { s: M.sig[i], p: 2 })))
  set('I', M.s, { s: EPS, p: 2 })
  M.f.forEach((f, q) => f && set(q, 'F', { s: EPS, p: 2 }))
  const log = []
  const live = new Set(M.d.map((_, i) => i))
  const cost = (q) => { const inn = [...live, 'I'].filter((a) => a !== q && lab[`${a}>${q}`]).length; const o = [...live, 'F'].filter((b) => b !== q && lab[`${q}>${b}`]).length; return inn * o }
  while (live.size) {
    const q = [...live].sort((a, b) => cost(a) - cost(b) || b - a)[0]
    live.delete(q)
    const loop = ST(lab[`${q}>${q}`])
    const made = []
    for (const a of ['I', ...live]) for (const b of [...live, 'F']) {
      const x = lab[`${a}>${q}`]
      const y = lab[`${q}>${b}`]
      if (!x || !y) continue
      set(a, b, CC(CC(x, loop), y))
      made.push([a, b])
    }
    log.push([q, made.map(([a, b]) => `${a === 'I' ? 'start' : name(a)} to ${b === 'F' ? 'end' : name(b)}: ${tx(lab[`${a}>${b}`].s)}`)])
  }
  return { r: lab['I>F']?.s, log }
}

/* ── Conditions on strings: a DFA and, separately, a direct test of the string ── */
export const occ = (w, u) => { let c = 0; for (let i = 0; i + u.length <= w.length; i++) if (w.startsWith(u, i)) c++; return c }
export const cnt = (w, c) => w.split(c).length - 1
const kmp = (u) => (st, c) => { let t = u.slice(0, st) + c; while (!u.startsWith(t)) t = t.slice(1); return t.length }
const rem = (r, m) => (r ? `leaves remainder ${r} when divided by ${m}` : `is divisible by ${m}`)
export const K = {
  mod: (sig, c, m, r = 0) => ({ t: `the number of ${c}'s in $w$ ${rem(r, m)}`, D: mk(sig, 0, (q, x) => (x === c ? (q + 1) % m : q), (q) => q === r), p: (w) => cnt(w, c) % m === r }),
  notmod: (sig, c, m) => ({ t: `the number of ${c}'s in $w$ is not divisible by ${m}`, D: mk(sig, 0, (q, x) => (x === c ? (q + 1) % m : q), (q) => q !== 0), p: (w) => cnt(w, c) % m !== 0 }),
  len: (sig, m, r = 0) => ({ t: `$|w|$ ${rem(r, m)}`, D: mk(sig, 0, (q) => (q + 1) % m, (q) => q === r), p: (w) => w.length % m === r }),
  ends: (sig, u) => ({ t: `$w$ ends with ${k(u)}`, D: mk(sig, 0, (q, c) => kmp(u)(q, c), (q) => q === u.length), p: (w) => w.endsWith(u) }),
  begins: (sig, u) => ({ t: `$w$ begins with ${k(u)}`, D: mk(sig, 0, (q, c) => (q === u.length ? q : q >= 0 && u[q] === c ? q + 1 : -1), (q) => q === u.length), p: (w) => w.startsWith(u) }),
  has: (sig, u) => ({ t: `$w$ contains ${k(u)} as a substring`, D: mk(sig, 0, (q, c) => (q === u.length ? q : kmp(u)(q, c)), (q) => q === u.length), p: (w) => w.includes(u) }),
  hasnt: (sig, u) => ({ t: `$w$ does not contain ${k(u)} as a substring`, D: mk(sig, 0, (q, c) => (q === u.length ? q : kmp(u)(q, c)), (q) => q !== u.length), p: (w) => !w.includes(u) }),
  kth: (sig, j, c) => ({ t: `$|w| \\ge ${j}$ and the ${['', 'last', 'second last', 'third last', 'fourth last', 'fifth last'][j]} symbol of $w$ is ${c}`, D: mk(sig, '', (q, x) => (q + x).slice(-j), (q) => q.length === j && q[0] === c), p: (w) => w.length >= j && w[w.length - j] === c }),
  atleast: (sig, c, m) => ({ t: `$w$ has at least ${['', 'one', 'two', 'three', 'four'][m]} ${c}${m > 1 ? "'s" : ''}`, D: mk(sig, 0, (q, x) => (x === c ? Math.min(m, q + 1) : q), (q) => q === m), p: (w) => cnt(w, c) >= m }),
  exactly: (sig, c, m) => ({ t: `$w$ has exactly ${['', 'one', 'two', 'three'][m]} ${c}${m > 1 ? "'s" : ''}`, D: mk(sig, 0, (q, x) => (x === c ? Math.min(m + 1, q + 1) : q), (q) => q === m), p: (w) => cnt(w, c) === m }),
  ends2: (sig) => ({ t: `$w$ is not empty and its first and last symbols are the same`, D: mk(sig, '', (q, x) => (q ? q[0] + x : x + x), (q) => q !== '' && q[0] === q[1]), p: (w) => w !== '' && w[0] === w[w.length - 1] }),
  diff: (sig, m) => ({ t: `the number of ${sig[0]}'s minus the number of ${sig[1]}'s in $w$ is divisible by ${m}`, D: mk(sig, 0, (q, x) => (q + (x === sig[0] ? 1 : m - 1)) % m, (q) => q === 0), p: (w) => (cnt(w, sig[0]) - cnt(w, sig[1])) % m === 0 }),
}
export const both = (a, b, op = 'and') => ({ t: `${a.t} ${op} ${b.t}`, D: prod(a.D, b.D, op === 'and' ? (x, y) => x && y : (x, y) => x || y), p: op === 'and' ? (w) => a.p(w) && b.p(w) : (w) => a.p(w) || b.p(w) })
const agree = (c, n = 9) => { for (const w of words(c.D.sig, n)) if (acc(c.D, w) !== !!c.p(w)) return false; return true }
export const SIGS = [['0', '1'], ['a', 'b']]
export const sigTx = (sig) => `$\\{${sig.join(', ')}\\}$`
export const star = (sig) => `$\\{${sig.join(', ')}\\}^*$`

/** The minimal DFA as a table: shortest string that reaches each state, and moves. */
export const minTable = (M, nm = (i) => `q${i}`) => { const a = access(M); return tbl(['State', 'Shortest string that reaches it', ...M.sig.map((c) => `on ${c}`), 'Accepts?'], M.d.map((t, i) => [nm(i), show(a[i]), ...t.map(nm), M.f[i] ? 'yes' : 'no'])) }

/* ── Figures ── */
const LAY = {
  2: [[[110, 150], [320, 150]]],
  3: [[[90, 170], [235, 170], [380, 170]], [[100, 100], [360, 100], [230, 240]], [[100, 230], [230, 100], [360, 230]]],
  4: [[[90, 170], [235, 85], [235, 255], [380, 170]], [[100, 95], [350, 95], [100, 245], [350, 245]], [[90, 95], [260, 95], [180, 245], [360, 245]], [[80, 170], [200, 170], [320, 170], [440, 170]]],
  5: [[[80, 100], [240, 100], [400, 100], [160, 250], [320, 250]], [[70, 175], [210, 85], [210, 265], [370, 85], [370, 265]], [[160, 95], [320, 95], [80, 250], [240, 250], [400, 250]], [[80, 90], [400, 90], [240, 170], [80, 260], [400, 260]]],
  6: [[[80, 95], [240, 95], [400, 95], [80, 250], [240, 250], [400, 250]], [[70, 175], [190, 85], [190, 265], [340, 85], [340, 265], [450, 175]]],
}
/** Problems of a drawn automaton: labels on lines, lines through states. */
function clash(svg, r) {
  const curves = []
  const bez = (P) => range(0, 16).map((i) => { const t = i / 16; let q = P; while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] * (1 - t) + b[0] * t, q[j][1] * (1 - t) + b[1] * t]); return q[0] })
  const body = svg.slice(svg.indexOf('</defs>'))
  for (const m of body.matchAll(/<path d="([^"]+)"/g)) { const v = m[1].match(/-?[\d.]+/g).map(Number); const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]); curves.push(bez(P)) }
  for (const m of body.matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)) curves.push(bez([[+m[1], +m[2]], [+m[3], +m[4]]]))
  const nodes = [...body.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)].filter((m) => +m[3] === r).map((m) => [+m[1], +m[2]])
  const labs = [...body.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([^<]*)</g)].map((m) => ({ x: +m[1], y: +m[2] - 5, w: m[3].length * 4.6 + 2, s: m[3] })).filter((l) => l.s && !nodes.some(([x, y]) => Math.hypot(x - l.x, y - l.y) < 4))
  let bad = 0
  labs.forEach((l, i) => {
    for (const c of curves) for (const [x, y] of c) if (Math.abs(x - l.x) < l.w + 1 && Math.abs(y - l.y) < 8) bad++
    for (const [x, y] of nodes) if (Math.hypot(Math.max(0, Math.abs(x - l.x) - l.w), Math.max(0, Math.abs(y - l.y) - 6)) < r + 2) bad++
    labs.forEach((o, j) => { if (j > i && Math.abs(o.x - l.x) < o.w + l.w + 6 && Math.abs(o.y - l.y) < 17) bad++ })
  })
  for (const c of curves) for (const [x, y] of nodes) if (c.slice(2, -2).some(([a, b]) => Math.hypot(a - x, b - y) < r + 4)) bad++
  let cross = 0
  const near = (a, b) => a.slice(1, -1).some(([x, y]) => b.slice(1, -1).some(([u, v]) => Math.hypot(x - u, y - v) < 9))
  curves.forEach((a, i) => curves.forEach((b, j) => { if (j > i && near(a, b)) cross++ }))
  return { bad, cross }
}
function* perms(a, i = 0) { if (i >= a.length - 1) { yield [...a]; return } for (let j = i; j < a.length; j++) { ;[a[i], a[j]] = [a[j], a[i]]; yield* perms(a, i + 1); [a[i], a[j]] = [a[j], a[i]] } }
/** Draws states 0..n-1 without label clashes, or returns null. e: [from, label, to]. */
export function autoFig(n, e, { start = 0, accept, name = (i) => `q${i}`, title }) {
  const m = new Map()
  for (const [a, c, b] of e) { const key = `${a}>${b}`; m.set(key, [...(m.get(key) ?? []), c]) }
  const E = [...m].map(([key, v]) => { const [a, b] = key.split('>').map(Number); return [name(a), name(b), v.join(', ')] })
  const r = 19
  let best = null
  for (const L of LAY[n] ?? []) {
    let tries = 0
    for (const p of perms(range(0, n - 1))) {
      if (++tries > 130) break
      const pos = (i) => L[p[i]]
      if (pos(start)[0] > 240) continue
      const xs = L.map((q) => q[0])
      const ys = L.map((q) => q[1])
      const loops = E.filter((x) => x[0] === x[1]).map((x) => pos(range(0, n - 1).find((i) => name(i) === x[0]))[1])
      const top = Math.min(...ys.map((y) => y - r - 8), ...loops.map((y) => y - r - 50))
      const nodes = range(0, n - 1).map((i) => ({ id: name(i), x: pos(i)[0] - Math.min(...xs) + 66, y: pos(i)[1] - top }))
      const f = graphFig(nodes, E, { directed: true, title, w: Math.max(...nodes.map((q) => q.x)) + 46, h: Math.max(...nodes.map((q) => q.y)) + r + 26, r, accept: accept.map(name), start: name(start) })
      const c = clash(f.svg, r)
      if (c.bad) continue
      if (!best || c.cross < best.cross) best = { ...f, cross: c.cross }
      if (!c.cross) return best
    }
  }
  return best && best.cross <= 1 ? best : null
}
const dEdges = (D) => D.d.flatMap((t, q) => t.map((x, i) => [q, D.sig[i], x]))
const altOf = (n, e, start, accept, name, what) => `Transition diagram of ${what} with start state ${name(start)}, accepting ${accept.length > 1 ? 'states' : 'state'} ${accept.map(name).join(', ')} and transitions ${e.map(([a, c, b]) => `${name(a)} to ${name(b)} on ${c}`).join('; ')}`
export const dfaFig = (D, name, what = 'a DFA') => { const a = range(0, D.d.length - 1).filter((i) => D.f[i]); const e = dEdges(D); return autoFig(D.d.length, e, { start: D.s, accept: a, name, title: altOf(D.d.length, e, D.s, a, name, what) }) }
const nfaFig = (N, name) => autoFig(N.n, N.e, { start: N.s, accept: N.f, name, title: altOf(N.n, N.e, N.s, N.f, name, 'an NFA') })
const scene = (n, e, start, accept, name, extra = {}) => { const m = new Map(); for (const [a, c, b] of e) m.set(`${a}>${b}`, [...(m.get(`${a}>${b}`) ?? []), c]); return { kind: 'automaton', states: range(0, n - 1).map((i) => ({ id: name(i), ...(i === start ? { start: true } : {}), ...(accept.includes(i) ? { accept: true } : {}) })), edges: [...m].map(([key, v]) => { const [a, b] = key.split('>').map(Number); return { from: name(a), to: name(b), label: v.join(',') } }), ...extra } }
export const dScene = (D, name, extra) => scene(D.d.length, dEdges(D), D.s, range(0, D.d.length - 1).filter((i) => D.f[i]), name, extra)
export const NAMES = [(i) => `q${i}`, (i) => 'ABCDEFGH'[i], (i) => 'pqrstuvw'[i], (i) => `${i + 1}`]
const path = (D, w, name) => { let q = D.s; return [name(q), ...[...w].map((c) => name((q = D.d[q][D.sig.indexOf(c)])))].join(' → ') }
/** Random minimal DFA with exactly n states that can be drawn. */
export function rdfa(r, n, sig, ok = () => true) {
  for (let i = 0; i < 4000; i++) {
    const D = { sig, s: 0, d: range(1, n).map(() => sig.map(() => r.int(0, n - 1))), f: range(1, n).map(() => r.bool(0.4)) }
    const M = minim(D)
    if (M.d.length !== n || !ok(M)) continue
    return M
  }
  throw new Error('no DFA found')
}
export const drawn = (make, draw) => { for (let i = 0; i < 60; i++) { const x = make(); const fig = draw(x); if (fig) return [x, fig] } throw new Error('no clean drawing') }
/** Two figures, one above the other. */
function stack2(a, b, la, lb, title) {
  const dim = (f) => f.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number)
  const body = (f) => f.svg.slice(f.svg.indexOf('</defs>') + 7, f.svg.lastIndexOf('</svg>'))
  const [w1, h1] = dim(a)
  const [w2, h2] = dim(b)
  const lab = (y, t) => `<text x="28" y="${y}" fill="currentColor" stroke="none" text-anchor="middle" font-weight="bold">${t}</text>`
  return rawFig(Math.max(w1, w2) + 50, h1 + h2 + 10, title, `${lab(h1 / 2 + 6, la)}<g transform="translate(50 0)">${body(a)}</g>${lab(h1 + 10 + h2 / 2 + 6, lb)}<g transform="translate(50 ${h1 + 10})">${body(b)}</g>`)
}

/* ── Grammars: { S: ['aSb', ''] }, capitals are variables ── */
/** Every string of length ≤ n each variable derives (least fixed point). */
export function genG(G, n) {
  const L = Object.fromEntries(Object.keys(G).map((v) => [v, new Set()]))
  for (let ch = true; ch;) {
    ch = false
    for (const [v, rs] of Object.entries(G)) for (const b of rs) {
      let cur = new Set([''])
      for (const c of b) { const opts = G[c] ? L[c] : [c]; const nx = new Set(); for (const x of cur) for (const y of opts) if (x.length + y.length <= n) nx.add(x + y); cur = nx }
      for (const x of cur) if (!L[v].has(x)) { L[v].add(x); ch = true }
    }
  }
  return L
}
/** Number of parse trees of w (no ε-rules, no unit cycles). */
function trees(G, w, S = 'S') {
  const memo = new Map()
  const V = (A, i, j) => { const key = A + i + ',' + j; if (memo.has(key)) return memo.get(key); memo.set(key, 0); const t = sum(G[A].map((b) => seq(b, i, j))); memo.set(key, t); return t }
  const seq = (b, i, j) => { if (!b) return i === j ? 1 : 0; const c = b[0]; if (b.length === 1) return G[c] ? V(c, i, j) : j === i + 1 && w[i] === c ? 1 : 0; let t = 0; for (let m = i + 1; m <= j - (b.length - 1); m++) { const x = G[c] ? V(c, i, m) : m === i + 1 && w[i] === c ? 1 : 0; if (x) t += x * seq(b.slice(1), m, j) } return t }
  return V(S, 0, w.length)
}
export const gTx = (G) => `$$\\begin{aligned} ${Object.entries(G).map(([v, rs]) => `${v} &\\to ${rs.map((b) => b || '\\varepsilon').join(' \\mid ')}`).join(' \\\\ ')} \\end{aligned}$$`
export const mapG = (G, m) => Object.fromEntries(Object.entries(G).map(([v, rs]) => [v, rs.map((b) => [...b].map((c) => m[c] ?? c).join(''))]))
export const blocks = (w, L) => { const m = new RegExp(`^${[...L].map((c) => `(${c}*)`).join('')}$`).exec(w); return m ? m.slice(1).map((x) => x.length) : null }

/* ── Fewest states in a DFA ── */
const DD = ['cse-2020-cs-51', 'cse-2023-cs-53', 'cse-2025-2-cs-50', 'cse-2017-2-cs-25']
F({
  id: 'toc-dfa-two-conditions', s, tp: 'regular', m: 2, w: 1.2, lv: 3, tpl: 'toc.dfacount', tags: ['minimal-dfa', 'product-automaton', 'myhill-nerode'], basis: DD,
  gen(r) {
    for (;;) {
      const sig = r.pick(SIGS)
      const [x, y] = r.shuffle(sig)
      const u = () => r.pick([x + y, y + x, x + x, x + y + x, x + x + y, y + x + x])
      const [A, B] = r.pick([
        () => [K.mod(sig, x, r.int(2, 5), r.int(0, 1)), K.ends(sig, r.pick([x, y, x + y]))],
        () => [K.mod(sig, x, r.int(2, 4)), K.mod(sig, y, r.int(2, 5), r.int(0, 1))],
        () => [K.mod(sig, x, r.pick([2, 3])), K.has(sig, u())],
        () => [K.len(sig, r.int(2, 4), r.int(0, 1)), K.ends(sig, u())],
        () => [K.len(sig, r.pick([2, 3])), K.hasnt(sig, u())],
        () => [K.hasnt(sig, r.pick([x + x, x + x + x])), K.ends(sig, r.pick([y, x, y + x]))],
        () => [K.atleast(sig, x, r.int(1, 3)), K.mod(sig, y, r.int(2, 4), r.int(0, 1))],
        () => [K.begins(sig, r.pick([x, x + y])), K.mod(sig, x, r.int(2, 4))],
        () => [K.mod(sig, x, r.pick([2, 4])), K.notmod(sig, x, r.pick([3, 5]))],
        () => [K.kth(sig, 2, x), K.len(sig, r.int(2, 3))],
      ])()
      const op = r.pick(['and', 'and', 'or'])
      const c = both(A, B, op)
      const M = minim(c.D)
      const n = M.d.length
      const [a, b] = [minim(A.D).d.length, minim(B.D).d.length]
      if (n < 4 || n > 15) continue
      const mm = c.D.d.length
      try { mnFor(c.p, c.D) } catch { continue }
      return {
        t: `Let $L$ be the set of all strings $w \\in$ ${star(sig)} such that ${A.t} ${op} ${B.t}. The minimum number of states in a DFA that accepts $L$ is ______.`,
        nat: n,
        ap: `Build a DFA for each condition, run both at the same time (product construction), then check which pairs of states can still be told apart by some continuation.`,
        con: ['Product construction', 'DFA minimisation', 'Myhill-Nerode theorem'],
        st: [
          ['One DFA for each condition', `- ${cap(A.t)}: ${a} states are enough and needed.\n- ${cap(B.t)}: ${b} states are enough and needed.`],
          ['Run them together', `The product has at most $${a} \\times ${b} = ${a * b}$ states, and the reachable ones accept when ${op === 'and' ? 'both parts accept' : 'at least one part accepts'}. ${mm === a * b && n === mm ? 'All of these pairs are reachable.' : 'Some pairs may be unreachable, and some pairs may behave in the same way for every continuation.'}`],
          ['Keep one state for each different behaviour', `Merging states that no continuation can separate leaves ${n} states:\n\n${minTable(M)}`],
          ['Why no smaller DFA exists', `Any two strings in the second column have a continuation that puts one of them in $L$ and keeps the other out. By the Myhill-Nerode theorem they must reach different states, so at least **${n}** states are needed.`],
        ],
        pit: [n < a * b ? `$${a} \\times ${b} = ${a * b}$ is only an upper bound. Merge the states that behave alike before you answer.` : 'Do not forget the dead or absorbing states: a DFA needs a move on every symbol from every state.'],
        chk: () => mnFor(c.p, c.D),
      }
    }
  },
})
export function cap(t) { return t[0] === '$' ? t : t[0].toUpperCase() + t.slice(1) }
F({
  id: 'toc-dfa-kth-symbol', s, tp: 'regular', m: 1, w: 0.7, tpl: 'toc.dfacount', tags: ['minimal-dfa', 'nfa', 'dfa'], basis: ['cse-2016-2-cs-16', 'cse-2017-1-cs-22', 'cse-2023-cs-53'],
  gen(r) {
    const sig = r.pick(SIGS)
    const c = r.pick(sig)
    const o = sig.find((x) => x !== c)
    const V = r.int(0, 4)
    const mkQ = (d, t, ap, st, pit) => ({ d, t, ap, st, pit })
    const nth = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']
    if (V <= 1) {
      const j = r.int(2, 5)
      const q = K.kth(sig, j, c)
      const n = minim(q.D).d.length
      const nf = V === 1
      const N = { sig, n: j + 1, s: 0, f: [j], e: [[0, c, 0], [0, o, 0], [0, c, 1], ...range(1, j - 1).flatMap((i) => [[i, c, i + 1], [i, o, i + 1]])] }
      return {
        t: `Let $L$ be the set of all strings over ${sigTx(sig)} in which the ${['', '', 'second', 'third', 'fourth', 'fifth'][j]} symbol from the right end is ${c}. ${nf ? `Let $p$ be the minimum number of states in a DFA for $L$ and let $q$ be the minimum number of states in an NFA for $L$. The value of $p - q$ is ______.` : 'The minimum number of states in a DFA that accepts $L$ is ______.'}`,
        nat: nf ? n - (j + 1) : n,
        ap: `A DFA cannot know where the string will end, so it must remember the last ${j} symbols. An NFA can guess the position.`,
        con: ['Myhill-Nerode theorem', 'NFA and DFA sizes'],
        st: [
          ['What a DFA must remember', `For each of the last ${j} symbols, the DFA must remember whether it is ${c}. A string shorter than ${j} behaves as if it had extra ${o}'s in front. This gives $2^{${j}} = ${2 ** j}$ states.`],
          ['Why fewer states fail', `Take two different strings of length ${j}. They differ at some position $i$ from the left. After $i - 1$ more symbols, position $i$ is the ${['', '', 'second', 'third', 'fourth', 'fifth'][j]} from the right. One string is accepted and the other is not. So all $${2 ** j}$ strings need different states.`],
          ...(nf ? [['The NFA', `The NFA loops in its start state, guesses the right ${c}, and then reads $${j - 1}$ more symbols. This uses $${j} + 1 = ${j + 1}$ states. Fewer are not possible: the shortest string in $L$ has length ${j}, so its accepting path visits ${j + 1} states without repeating one.`, scene(N.n, N.e, 0, N.f, (i) => `q${i}`)], ['Subtract', `$p - q = ${n} - ${j + 1} = ${n - j - 1}$.`]] : [['Answer', `The minimum DFA has $2^{${j}} = ${n}$ states.`]]),
        ],
        pit: ['The states for short strings are not extra: a missing symbol can be treated as the other symbol.'],
        chk: () => { need(canon(det(N)) === canon(q.D), 'nfa'); return mnBrute(q.p, sig, j, j) - (nf ? j + 1 : 0) },
      }
    }
    if (V === 2) {
      const j = r.int(3, 8)
      const p = (w) => w.length >= j && w[j - 1] === c
      const D = mk(sig, 0, (q, x) => (q === 'y' || q === 'n' ? q : q === j - 1 ? (x === c ? 'y' : 'n') : q + 1), (q) => q === 'y')
      return {
        t: `Let $L$ be the set of all strings over ${sigTx(sig)} in which the ${nth[j]} symbol from the left end is ${c}. The minimum number of states in a DFA that accepts $L$ is ______.`,
        nat: minim(D).d.length,
        ap: 'Count symbols from the left until the important position. After it, the result never changes.',
        con: ['Dead state', 'DFA minimisation'],
        st: [['Count up to the position', `The DFA needs a state for each of $0, 1, \\dots, ${j - 1}$ symbols read so far. That is ${j} states.`], ['After the position', `If symbol number ${j} is ${c}, the DFA goes to an accepting state and stays there. Otherwise it goes to a dead state and stays there. That is 2 more states.`], ['Add', `$${j} + 2 = ${j + 2}$. No two of these states can be merged, because the shortest continuation that leads to acceptance has a different length for each, and the dead state has none.`]],
        pit: ['The dead state counts as a state of the DFA.'],
        chk: () => { const b = j; return j <= 7 ? mnBrute(p, sig, j, b) : new Set([...range(0, j - 1).map((i) => o.repeat(i)), o.repeat(j), o.repeat(j - 1) + c].map((x) => words(sig, 8).map((z) => (p(x + z) ? 1 : 0)).join(''))).size },
      }
    }
    if (V === 3) {
      const j = r.int(2, 7)
      const u = c.repeat(j)
      const q = r.bool() ? K.hasnt(sig, u) : K.has(sig, u)
      return {
        t: `Let $L$ be the set of all strings $w$ over ${sigTx(sig)} such that ${q.t}. The minimum number of states in a DFA that accepts $L$ is ______.`,
        nat: minim(q.D).d.length,
        ap: `Only the length of the current run of ${c}'s matters, until the run reaches ${j}.`,
        con: ['Substring matching', 'DFA minimisation'],
        st: [['What to remember', `The DFA remembers how many ${c}'s end the string read so far: $0, 1, \\dots, ${j - 1}$. That is ${j} states.`], ['When the run is complete', `After ${j} ${c}'s in a row the result is fixed for ever, so one more state with self-loops is enough.`], ['Add', `$${j} + 1 = ${j + 1}$ states. A run of length $i$ needs exactly $${j} - i$ more ${c}'s, which is different for every state, so no two states can be merged.`]],
        pit: ['A language and its complement always have minimum DFAs of the same size. Only the accepting states change.'],
        chk: () => (j <= 6 ? mnBrute(q.p, sig, j, j) : new Set(range(0, j).map((i) => words(sig, j).map((z) => (q.p(c.repeat(i) + z) ? 1 : 0)).join(''))).size),
      }
    }
    const L = r.pick([3, 4, 5, 6])
    const t = r.pick([['at least', (n) => n >= L, L + 1, `states for lengths $0, 1, \\dots, ${L - 1}$ and one accepting state for "${L} or more"`], ['at most', (n) => n <= L, L + 2, `accepting states for lengths $0, 1, \\dots, ${L}$ and one dead state for longer strings`], ['exactly', (n) => n === L, L + 2, `states for lengths $0, 1, \\dots, ${L}$ and one dead state for longer strings`]])
    const both2 = r.bool()
    const p = both2 ? (w) => t[1](cnt(w, c)) : (w) => t[1](w.length)
    return {
      t: `Let $L$ be the set of all strings over ${sigTx(sig)} ${both2 ? `that contain ${t[0]} ${L} ${c}'s` : `of length ${t[0]} ${L}`}. The minimum number of states in a DFA that accepts $L$ is ______.`,
      nat: t[2],
      ap: 'Count, but stop counting as soon as the answer can no longer change.',
      con: ['Counting with states', 'Dead state'],
      st: [['States needed', `Use ${t[3]}${both2 ? `, where the count is the number of ${c}'s` : ''}.`], ['No two can be merged', `Two different counts below the limit need a different number of further ${both2 ? `${c}'s` : 'symbols'} to reach the border, so some continuation separates them.`], ['Count them', `The total is **${t[2]}** states.`]],
      pit: ['Remember the dead state for strings that are already too long.'],
      chk: () => new Set(range(0, L + 2).map((i) => range(0, L + 2).map((z) => (p(c.repeat(i + z)) ? 1 : 0)).join(''))).size,
    }
  },
})
F({
  id: 'toc-dfa-modular-value', s, tp: 'regular', m: 2, w: 0.7, lv: 3, tpl: 'toc.dfacount', tags: ['minimal-dfa', 'modular-arithmetic', 'divisibility'], basis: ['cse-2025-2-cs-50', 'cse-2019-cs-48', 'cse-2017-2-cs-25'],
  gen(r) {
    for (;;) {
      const v = r.int(0, 2)
      if (v === 0) {
        const p = r.pick([5, 7, 11, 13])
        const sy = r.sample(range(1, Math.min(9, p - 1)), 3).sort((a, b) => a - b)
        const G = new Set([1])
        for (const x of G) for (const y of sy) G.add((x * y) % p)
        const g = [...G].sort((a, b) => a - b)
        const tgt = r.pick(g.filter((x) => x > 1).concat(1))
        const sig = sy.map(String)
        const D = mk(sig, 1, (q, c) => (q * +c) % p, (q) => q === tgt)
        const n = minim(D).d.length
        const pr = (w) => [...w].reduce((a, c) => (a * +c) % p, 1) === tgt
        return {
          t: `Let $\\Sigma = \\{${sy.join(', ')}\\}$. For $x \\in \\Sigma^*$, let $f(x)$ be the product of all the symbols of $x$ modulo ${p}, with $f(\\varepsilon) = 1$. Let $L = \\{x \\in \\Sigma^* \\mid f(x) = ${tgt}\\}$. The number of states in the minimum-state DFA for $L$ is ______.`,
          nat: n,
          ap: 'The DFA only has to remember the product so far modulo the prime. Find which values can be reached from 1.',
          con: ['Modular arithmetic', 'Myhill-Nerode theorem'],
          st: [
            ['Values that can be reached', `Start from 1 and multiply by ${sy.join(', ')} again and again modulo ${p}:\n\n${tbl(['Value', ...sy.map((y) => `times ${y}`)], g.map((x) => [x, ...sy.map((y) => (x * y) % p)]))}\n\nThe reachable values are ${g.join(', ')}.`],
            ['All of them must be kept apart', `${p} is prime, so multiplication by a non-zero value can be undone. For a value $v$, the continuation must have product $${tgt} v^{-1} \\bmod ${p}$. This is different for different $v$, and it is reachable. So no two states can be merged.`],
            ['Count', `One state for each reachable value gives **${n}** states.${n < p - 1 ? ` The other values modulo ${p} are never reached.` : ' The value 0 is never reached, because no symbol is a multiple of the prime.'}`],
          ],
          pit: [`The answer is not ${p}: the value 0 can never be reached.`],
          chk: () => { const a = access(D); const reps = Object.values(a); const Z = words(sig, 5); return new Set(reps.map((x) => Z.map((z) => (pr(x + z) ? 1 : 0)).join(''))).size },
        }
      }
      if (v === 1) {
        const m = r.pick([5, 6, 7, 9, 10, 11, 12, 13, 14, 20, 24])
        const base = r.pick([2, 2, 3])
        const sig = range(0, base - 1).map(String)
        const D = mk(sig, 0, (q, c) => (base * q + +c) % m, (q) => q === 0)
        const M = minim(D)
        const n = M.d.length
        const g = gcd(base, m)
        if (n < 3) continue
        const cls = {}
        const acOf = (x) => { let q = 0; for (const c of x) q = M.d[q][+c]; return q }
        const A = access(D)
        for (let i = 0; i < m; i++) { const st = D.st.indexOf(i); (cls[acOf(A[st])] ??= []).push(i) }
        const pr = (w) => [...w].reduce((a, c) => a * base + +c, 0) % m === 0
        return {
          t: `Let $L$ be the set of all strings over $\\{${sig.join(', ')}\\}$ that represent a multiple of ${m} when they are read as ${base === 2 ? 'binary' : 'base 3'} numbers, with the most significant digit first. Leading zeros are allowed, and $\\varepsilon$ is taken to represent 0. The minimum number of states in a DFA that accepts $L$ is ______.`,
          nat: n,
          ap: `Reading a digit $d$ changes the value from $x$ to $${base}x + d$. So the remainder modulo ${m} is enough. Then check whether some remainders behave in the same way.`,
          con: ['Remainder automaton', 'DFA minimisation'],
          st: [
            ['Remainder automaton', `From remainder $x$, digit $d$ leads to $(${base}x + d) \\bmod ${m}$. This DFA has ${m} states and accepts at remainder 0.`],
            ['Look for remainders that behave alike', g === 1 ? `${base} and ${m} have no common factor, so for a fixed continuation of length $\\ell$ the values $${base}^{\\ell} x + c$ are different for different $x$. Some continuation leads $x$ to 0 and keeps the others away from 0. Nothing merges.` : `${base} and ${m} have a common factor. Two non-zero remainders that differ by a multiple of $${m}/${g} = ${m / g}$ move to the same remainder on every digit, because $${base} \\times ${m / g} \\equiv 0 \\pmod{${m}}$. Merging and repeating this gives the groups: ${Object.values(cls).map((x) => `{${x.join(', ')}}`).join(', ')}.`],
            ['Count', `${g === 1 ? 'All remainders stay separate' : 'One state for each group'}, so the minimum DFA has **${n}** states.`],
          ],
          pit: [g === 1 ? 'Reading the least significant digit first would need a different DFA.' : `${m} is only an upper bound here, because ${base} and ${m} are not coprime.`],
          chk: () => { const Z = words(sig, base === 2 ? 6 : 5); return new Set(Object.values(A).map((x) => Z.map((z) => (pr(x + z) ? 1 : 0)).join(''))).size },
        }
      }
      const [p, q] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 4], [6, 4], [4, 5]])
      const [i, j] = [r.int(0, p - 1), r.int(0, q - 1)]
      const op = r.pick(['union', 'both'])
      const f = op === 'union' ? (n) => n % p === i || n % q === j : (n) => n % p === i && n % q !== j
      const l = (p * q) / gcd(p, q)
      const D = mk(['a'], 0, (x) => (x + 1) % l, f)
      const n = minim(D).d.length
      if (n < 3) continue
      const row = range(0, l - 1).map((x) => (f(x) ? 1 : 0))
      return {
        t: `Consider the language $L = \\{a^n \\mid n \\ge 0,\\ n \\bmod ${p} = ${i} \\text{ ${op === 'union' ? 'or' : 'and'} } n \\bmod ${q} ${op === 'union' ? '=' : '\\ne'} ${j}\\}$ over the alphabet $\\{a\\}$. The minimum number of states in a DFA that accepts $L$ is ______.`,
        nat: n,
        ap: 'For a one-symbol alphabet the DFA is a single cycle here. Write the accept pattern for one common period and find its smallest period.',
        con: ['Unary languages', 'Smallest period'],
        st: [
          ['Common period', `Membership depends on $n \\bmod ${p}$ and $n \\bmod ${q}$, so it repeats after $\\operatorname{lcm}(${p}, ${q}) = ${l}$.`],
          ['Accept pattern', `For $n = 0, 1, \\dots, ${l - 1}$ (1 means that $a^n$ is in $L$):\n\n${tbl(['$n$', ...range(0, l - 1)], [['in $L$?', ...row]])}`],
          ['Smallest period', n === l ? `No shorter block repeats to give this pattern, so all ${l} states on the cycle are different.` : `The pattern already repeats after ${n} symbols, so states that are ${n} apart can be merged.`],
          ['Answer', `The minimum DFA is a cycle of **${n}** states.`],
        ],
        pit: ['The least common multiple is an upper bound. The pattern may have a smaller period.'],
        chk: () => new Set(range(0, 2 * l).map((x) => range(0, 2 * l).map((z) => (f(x + z) ? 1 : 0)).join(''))).size,
      }
    }
  },
})
/** A DFA with equivalent states: split states of a random minimal DFA. */
function bloated(r, n0, extra, sig) {
  for (;;) {
    const M = rdfa(r, n0, sig)
    const cls = [...range(0, n0 - 1), ...range(1, extra).map(() => r.int(0, n0 - 1))]
    const mem = range(0, n0 - 1).map((c) => cls.map((x, i) => (x === c ? i : -1)).filter((i) => i >= 0))
    const D = { sig, s: 0, d: cls.map((c) => sig.map((_, i) => r.pick(mem[M.d[c][i]]))), f: cls.map((c) => M.f[c]) }
    if (Object.keys(access(D)).length !== cls.length) continue
    const ord = [0, ...r.shuffle(range(1, cls.length - 1))]
    const inv = ord.map((_, i) => ord.indexOf(i))
    return { D: { sig, s: 0, d: ord.map((o) => D.d[o].map((x) => inv[x])), f: ord.map((o) => D.f[o]) }, cls: ord.map((o) => cls[o]) }
  }
}
const refine = (D, nm) => { let cls = D.f.map(Number); const log = []; const txt = () => { const u = [...new Set(cls)]; return u.map((c) => `{${cls.map((x, i) => (x === c ? nm(i) : '')).filter(Boolean).join(', ')}}`).join(', ') }; for (let i = 0; ; i++) { log.push(`$\\Pi_${i}$: ${txt()}`); const key = D.d.map((t, q) => [cls[q], ...t.map((x) => cls[x])].join()); const u = [...new Set(key)]; if (u.length === new Set(cls).size) break; cls = key.map((x) => u.indexOf(x)) } return { log, cls } }
const dTable = (D, nm) => tbl(['State', ...D.sig.map((c) => `on ${c}`)], D.d.map((t, i) => [`${i === D.s ? '→ ' : ''}${nm(i)}${D.f[i] ? ' (accepting)' : ''}`, ...t.map(nm)]))
const pairDist = (D, a, b) => witness({ ...D, s: a }, { ...D, s: b }) ?? witness({ ...D, s: b }, { ...D, s: a })
F({
  id: 'toc-dfa-minimise-table', s, tp: 'regular', m: 2, w: 0.7, tpl: 'toc.dfacount', tags: ['dfa-minimization', 'state-equivalence', 'dfa'], basis: ['cse-2011-cs-42', 'cse-2015-1-cs-52', 'cse-2024-1-cs-40'],
  gen(r) {
    const sig = r.pick(SIGS)
    const { D } = bloated(r, r.int(3, 5), r.int(2, 3), sig)
    const nm = r.pick(NAMES)
    const { log, cls } = refine(D, nm)
    const n = new Set(cls).size
    const ask = r.bool(0.7)
    const pairs = range(0, D.d.length - 1).flatMap((i) => range(i + 1, D.d.length - 1).map((j) => [i, j]))
    const eq = pairs.filter(([i, j]) => cls[i] === cls[j]).length
    return {
      t: `A DFA over ${sigTx(sig)} has start state ${nm(0)} (marked with an arrow) and the following transition table.\n\n${dTable(D, nm)}\n\n${ask ? 'The number of states in the minimum-state DFA that accepts the same language is ______.' : 'Two different states are equivalent if no input string leads one of them to an accepting state and the other to a non-accepting state. The number of unordered pairs of different states that are equivalent is ______.'}`,
      nat: ask ? n : eq,
      ap: 'Every state is reachable here, so only equivalent states can be merged. Split the states into groups until no group splits further.',
      con: ['Partition refinement', 'Equivalent states'],
      st: [
        ['Check that every state is reachable', `Shortest strings that reach the states: ${Object.entries(access(D)).map(([q, w]) => `${nm(+q)}: ${show(w)}`).join(', ')}.`],
        ['Refine the groups', `Start with non-accepting and accepting states. Two states stay together only if, on every symbol, they move to the same group.\n\n- ${log.join('\n- ')}`],
        ['Read the result', ask ? `The last partition has **${n}** groups. Each group is one state of the minimum DFA.` : `A group of $g$ states gives $g(g-1)/2$ equivalent pairs: ${[...new Set(cls)].map((c) => cls.filter((x) => x === c).length).map((g) => (g * (g - 1)) / 2).join(' + ')} = **${eq}**.`, dScene(D, nm)],
      ],
      pit: ['Compare the target groups of the previous round, not the target states themselves.'],
      chk: () => (ask ? new Set(Object.values(access(D)).map((x) => words(sig, 6).map((z) => (acc(D, x + z) ? 1 : 0)).join(''))).size : pairs.filter(([i, j]) => pairDist(D, i, j) === null).length),
    }
  },
})

/* ── NFA bounds and subset construction ── */
F({
  id: 'toc-nfa-size-range', s, tp: 'regular', m: 1, w: 0.9, tpl: 'toc.nfabound', tags: ['nfa', 'dfa', 'subset-construction'], basis: ['cse-2026-1-cs-16', 'cse-2025-1-cs-18', 'cse-2018-cs-6'],
  gen(r) {
    const n = r.int(3, 9)
    const N = 2 ** n
    const v = r.int(0, 3)
    if (v === 3) {
      const c = N + r.int(1, 3) * 2 ** r.int(0, 2)
      const nn = Math.ceil(Math.log2(c))
      return {
        t: `The minimal DFA for a regular language $L$ has ${c} states. The minimum number of states that an NFA for $L$ can possibly have is at least ______. Give the best lower bound that follows from the subset construction.`,
        nat: nn, ap: 'An NFA with n states gives a DFA with at most $2^n$ states.', con: ['Subset construction', 'Lower bound'],
        st: [['Bound from the subset construction', `If an NFA with $n$ states accepts $L$, the subset construction gives a DFA with at most $2^n$ states. So $2^n \\ge ${c}$.`], ['Solve', `$2^{${nn - 1}} = ${2 ** (nn - 1)} < ${c} \\le ${2 ** nn} = 2^{${nn}}$, so $n \\ge ${nn}$.`]],
        pit: ['Round up, not down: with one state less there are too few subsets.'],
        chk: () => { let x = 0; while (2 ** x < c) x++; return x },
      }
    }
    const cannot = v !== 1
    const good = [[1, 'The NFA may accept nothing or everything. Then one state is enough.'], [n - 1, 'The NFA may have useless states, so the minimal DFA can be smaller than the NFA.'], [n, 'The NFA may already be a minimal DFA.'], [N, `This is the largest possible value, and some NFAs with ${n} states reach it.`], [N / 2, `For example, "the ${n - 1}${n === 3 ? 'nd' : n === 4 ? 'rd' : 'th'} symbol from the end is 1" has an NFA with ${n} states and a minimal DFA with $2^{${n - 1}}$ states.`], [n + 1, `The bound allows it. For example, an NFA with ${n} states for $\\{a^{${n - 1}}\\}$ needs no dead state, but the DFA does.`]]
    const bad = [[N + 1, `It is larger than $2^{${n}} = ${N}$.`], [2 * N, `It is $2^{${n + 1}}$, which is larger than $2^{${n}}$.`], [N + n, `It is larger than $2^{${n}} = ${N}$.`], [N + 2 ** (n - 1), `It is larger than $2^{${n}} = ${N}$.`]]
    const t = r.pick([1, 2, 2, 3])
    const [G, B] = cannot ? [r.sample(good, 4 - t), r.sample(bad, t)] : [r.sample(good, t), r.sample(bad, 4 - t)]
    return {
      t: `Let $M$ be a nondeterministic finite automaton with ${n} states over a finite alphabet, and let $D$ be the minimal DFA that is equivalent to $M$. Which of the following ${cannot ? 'CANNOT be' : 'is/are possible as'} the number of states of $D$?`,
      msq: [...G.map((x) => [String(x[0]), !cannot, `Possible. ${x[1]}`]), ...B.map((x) => [String(x[0]), cannot, `Not possible. ${x[1]}`])],
      ap: `The subset construction gives at most $2^n$ states for an NFA with $n$ states. The minimal DFA can also be much smaller.`,
      con: ['Subset construction', 'Minimal DFA'],
      st: [['Upper limit', `Each DFA state is a set of NFA states. There are $2^{${n}} = ${N}$ subsets (the empty set is the dead state), so the minimal DFA has at most ${N} states.`], ['Lower limit', 'The minimal DFA can have as few as 1 state, for example when $L(M) = \\emptyset$. The number of NFA states is not a lower limit, because an NFA may have useless states.'], ['Test the options', `Values above ${N} are impossible: ${B.map((x) => x[0]).join(', ')}. The other values (${G.map((x) => x[0]).join(', ')}) are possible, as the option notes show.`]],
      pit: ['An NFA does not need more states than the minimal DFA, but a given NFA may have more, because nothing says that it is the smallest one.'],
    }
  },
})
pool({
  id: 'toc-pool-nfa', s, tp: 'regular', m: 1, w: 0.7, tpl: 'toc.nfabound', tags: ['nfa', 'dfa', 'complement'], basis: ['cse-2025-1-cs-18', 'cse-2021-2-cs-9', 'cse-2026-1-cs-16'],
  stem: 'Assume that a DFA has a transition on every symbol from every state. Which of the following statements about finite automata is/are TRUE?',
  idea: 'A DFA has exactly one run on each string, while an NFA accepts when at least one run accepts. Swapping accepting and non-accepting states is safe only when there is exactly one run.',
  items: [
    ['Swapping the accepting and non-accepting states of a DFA for $L$ always gives a DFA for the complement of $L$.', true, 'Each string has exactly one run, so its result is exactly reversed.'],
    ['Swapping the accepting and non-accepting states of an NFA for $L$ always gives an NFA for the complement of $L$.', false, 'A string may have one run that accepts and another that does not. It is then accepted before and after the swap.'],
    ['The minimal DFAs of a regular language and of its complement have the same number of states.', true, 'Swapping the accepting states turns one into the other, so neither can be smaller.'],
    ['The minimal DFAs of a regular language and of its reversal always have the same number of states.', false, '"The third symbol from the start is 1" needs 5 states, but its reversal "the third symbol from the end is 1" needs 8.'],
    ['Every NFA with $\\varepsilon$-moves can be changed into an NFA without $\\varepsilon$-moves and with the same number of states.', true, 'Add the moves that the $\\varepsilon$-closures allow and update the accepting states. No new state is needed.'],
    ['The minimal DFA for a regular language is unique up to the names of its states.', true, 'By the Myhill-Nerode theorem its states correspond exactly to the equivalence classes of the language.'],
    ['The NFA with the fewest states for a regular language is always unique up to the names of its states.', false, 'Some regular languages have several different NFAs of the smallest size.'],
    ['Every regular language is accepted by an NFA with exactly one accepting state, if $\\varepsilon$-moves are allowed.', true, 'Add a new accepting state with $\\varepsilon$-moves from all the old accepting states.'],
    ['Every regular language is accepted by a DFA with exactly one accepting state.', false, 'For $\\{\\varepsilon, a\\}$ the strings $\\varepsilon$ and $a$ must reach different states, and both states must accept.'],
    ['If an NFA with $n$ states accepts some string, then it accepts a string of length less than $n$.', true, 'A shortest accepting run without $\\varepsilon$-loops never repeats a state, so it uses at most $n - 1$ moves.'],
    ['If an NFA with $n$ states accepts a string of length at least $n$, then its language is infinite.', true, 'The run repeats a state after reading at least one symbol, so that part can be repeated any number of times.'],
    ['For every $n \\ge 2$ there is a language whose smallest NFA has $n$ states and whose minimal DFA has at least $2^{n-1}$ states.', true, '"The $(n-1)$-th symbol from the end is 1" is such a language.'],
    ['An NFA can accept some languages that no DFA accepts.', false, 'The subset construction turns every NFA into an equivalent DFA.'],
    ['The subset construction always gives the minimal DFA.', false, 'Two different reachable subsets can be equivalent, so the result may still need minimisation.'],
    ['If a DFA with $n$ states rejects every string of length less than $n$, then its language is empty.', true, 'Every state that can be reached is reached by a string of length less than $n$, so no reachable state accepts.'],
    ['Two states of a DFA are equivalent if they move to equivalent states on every symbol, even if only one of them accepts.', false, 'The empty string already separates an accepting state from a non-accepting one.'],
  ],
})
/** Small random NFA. */
function rnfa(r, n, sig, { eps = 0, m = 7 } = {}) {
  for (;;) {
    const e = []
    const has = new Set()
    const add = (a, c, b) => { const key = `${a}${c}${b}`; if (has.has(key) || (c === EPS && a === b)) return; has.add(key); e.push([a, c, b]) }
    for (let i = 1; i < n; i++) add(r.int(0, i - 1), r.pick(sig), i)
    for (let i = 0; i < eps; i++) add(r.int(0, n - 1), EPS, r.int(0, n - 1))
    for (let i = 0; i < 30 && e.length < m; i++) add(r.int(0, n - 1), r.pick(sig), r.int(0, n - 1))
    const f = [r.int(1, n - 1)]
    const N = { sig, n, e, s: 0, f }
    const co = new Set(f)
    for (let ch = true; ch;) { ch = false; for (const [a, , b] of e) if (co.has(b) && !co.has(a)) { co.add(a); ch = true } }
    if (co.size === n) return N
  }
}
const setNm = (S, nm) => (S.length ? `{${S.map(nm).join(', ')}}` : '$\\emptyset$')
F({
  id: 'toc-nfa-subset-count', s, tp: 'regular', m: 2, w: 0.9, lv: 3, tpl: 'toc.nfabound', tags: ['subset-construction', 'nfa', 'dfa-minimization'], basis: ['cse-2018-cs-6', 'cse-2016-2-cs-42', 'cse-2026-1-cs-16'],
  gen(r) {
    const sig = r.pick(SIGS)
    const nm = r.pick(NAMES.slice(0, 2))
    const eps = r.pick([0, 0, 1])
    const [N, fig] = drawn(() => { for (;;) { const x = rnfa(r, r.pick([3, 4, 4]), sig, { eps, m: r.int(6, 8) }); const D = det(x); const M = minim(D); if (D.d.length >= 5 && D.d.length <= 10 && M.d.length >= 4) return x } }, (x) => nfaFig(x, nm))
    const D = det(N)
    const M = minim(D)
    const min = r.bool()
    const rows = D.st.map((S, i) => [`${setNm(S, nm)}${D.f[i] ? ' *' : ''}`, ...D.d[i].map((t) => setNm(D.st[t], nm))])
    return {
      t: `Consider the NFA over ${sigTx(sig)} shown in the figure. ${min ? 'The number of states in the minimal DFA that accepts the same language is ______.' : 'The subset construction is applied to it, starting from the start state, and only reachable subsets are kept. If the empty set is reached, it counts as a state. The number of states in the DFA obtained, before any minimisation, is ______.'}`,
      fig, nat: min ? M.d.length : D.d.length,
      ap: `Follow sets of NFA states, one symbol at a time, until no new set appears.${min ? ' Then merge the sets that are equivalent.' : ''}`,
      con: ['Subset construction', ...(min ? ['DFA minimisation'] : eps ? ['ε-closure'] : ['Reachable subsets'])],
      st: [
        ['Start set', `${eps ? `Take the $\\varepsilon$-closure of ${nm(0)}` : 'There are no $\\varepsilon$-moves, so start with the start state alone'}: ${setNm(D.st[0], nm)}.`],
        ['Follow every new set', `Sets that contain ${nm(N.f[0])} accept and are marked with *.\n\n${tbl(['Set', ...sig.map((c) => `on ${c}`)], rows)}`],
        min ? ['Merge equivalent sets', `The table has ${D.d.length} sets. Partition refinement gives:\n\n- ${refine(D, (i) => (D.st[i].length ? D.st[i].map(nm).join('') : '∅')).log.join('\n- ')}\n\nSo the minimal DFA has **${M.d.length}** states.`] : ['Count the sets', `The table is complete: every set on the right side also appears on the left. It has **${D.d.length}** rows, so the DFA has ${D.d.length} states${rows.some((x) => x[0].startsWith('$')) ? ', and one of them is the empty (dead) set' : ''}.`],
      ],
      pit: [min ? 'The subset construction does not always give a minimal DFA, so test for equivalent sets.' : `$2^{${N.n}} = ${2 ** N.n}$ is only the largest possible number. Count only the reachable sets.`],
      chk: () => {
        const W = words(sig, 7)
        if (min) return new Set(W.slice(0, 2 ** 6 - 1).map((x) => words(sig, 5).map((z) => (nfaAcc(N, x + z) ? 1 : 0)).join(''))).size
        const go = (w) => { let S = new Set(range(0, N.n - 1).filter((q) => nfaAcc({ ...N, f: [q] }, w))); return [...S].join() }
        return new Set(W.map(go)).size
      },
    }
  },
})

/* ── Reading automata ── */
const DR = ['cse-2026-2-cs-37', 'cse-2025-1-cs-40', 'cse-2024-1-cs-40', 'cse-2012-cs-46']
F({
  id: 'toc-nfa-which-strings', s, tp: 'regular', m: 2, w: 1, tpl: 'toc.dfaread', tags: ['nfa', 'string-acceptance', 'state-set-simulation'], basis: DR,
  gen(r) {
    const sig = r.pick(SIGS)
    const nm = r.pick(NAMES)
    const [N, fig] = drawn(() => { for (;;) { const x = rnfa(r, r.pick([4, 5]), sig, { eps: r.pick([0, 1, 1]), m: r.int(7, 9) }); const D = minim(det(x)); const c = countLen(D, 5); if (D.d.length >= 4 && c >= 6 && c <= 26) return x } }, (x) => nfaFig(x, nm))
    const D = det(N)
    const L = r.pick([4, 5, 5, 6])
    const W = r.shuffle([...ofLen(sig, L), ...ofLen(sig, L - 1)])
    const nT = r.pick([1, 2, 2, 3])
    const T = W.filter((w) => acc(D, w)).slice(0, nT)
    const B = W.filter((w) => !acc(D, w)).slice(0, 4 - T.length)
    const trace = (w) => { let S = closure(N, [N.s]); const o = [setNm(S, nm)]; for (const c of w) { S = move(N, S, c); o.push(setNm(S, nm)) } return o.join(' → ') }
    const op = [...T, ...B].sort()
    return {
      t: `Consider the nondeterministic finite automaton over ${sigTx(sig)} shown in the figure. Which of the following strings is/are accepted by it?`,
      fig, msq: op.map((w) => [show(w), acc(D, w), acc(D, w) ? `Accepted: the set of states after the last symbol contains ${nm(N.f[0])}.` : `Rejected: no path that reads the whole string ends in ${nm(N.f[0])}.`]),
      ap: 'Keep the set of all states the NFA can be in after each symbol. The string is accepted if the last set contains the accepting state.',
      con: ['NFA simulation', 'Sets of states'],
      st: [['Start', `Before any symbol is read the possible states are ${setNm(closure(N, [0]), nm)}.`, scene(N.n, N.e, 0, N.f, nm)], ['Follow each string', op.map((w) => `- ${show(w)}: ${trace(w)}`).join('\n')], ['Read the last sets', `The accepting state is ${nm(N.f[0])}. ${op.filter((w) => acc(D, w)).map(show).join(', ')} ${T.length > 1 ? 'end' : 'ends'} in a set that contains it. The others do not.`]],
      pit: ['If no move exists for a symbol, that path stops and is lost. It does not stay in the old state.'],
      chk: () => op.every((w) => nfaAcc(N, w) === acc(D, w)),
    }
  },
})
export const condPool = (sig) => { const [x, y] = sig; return [K.mod(sig, x, 2), K.mod(sig, y, 2), K.mod(sig, x, 2, 1), K.mod(sig, y, 2, 1), K.mod(sig, x, 3), K.mod(sig, y, 3, 1), K.len(sig, 2), K.len(sig, 3), K.len(sig, 2, 1), ...[x + y, y + x, x + x, y + y, x + y + x, y + x + y, x + x + y, y + y + x].flatMap((u) => [K.ends(sig, u), K.has(sig, u), K.hasnt(sig, u)]), K.begins(sig, x + y), K.begins(sig, y + x), K.begins(sig, x + x), K.atleast(sig, x, 2), K.atleast(sig, y, 2), K.exactly(sig, x, 1), K.exactly(sig, y, 1), K.kth(sig, 2, x), K.kth(sig, 2, y), K.ends2(sig), K.diff(sig, 3), both(K.mod(sig, x, 2), K.mod(sig, y, 2)), both(K.mod(sig, x, 2, 1), K.mod(sig, y, 2)), both(K.begins(sig, x), K.ends(sig, y)), both(K.mod(sig, x, 2), K.ends(sig, y))] }
export const CP = Object.fromEntries(SIGS.map((g) => [g.join(''), condPool(g)]))
F({
  id: 'toc-dfa-describe', s, tp: 'regular', m: 2, w: 1, tpl: 'toc.dfaread', tags: ['dfa', 'regular-languages', 'language-of-automaton'], basis: ['cse-2025-1-cs-40', 'cse-2021-1-cs-38', 'cse-2014-1-cs-16'],
  gen(r) {
    const sig = r.pick(SIGS)
    const P = CP[sig.join('')]
    const nm = r.pick(NAMES)
    const [c, fig] = drawn(() => r.pick(P.filter((x) => { const n = minim(x.D).d.length; return n >= 3 && n <= 5 })), (x) => dfaFig(minim(x.D), nm))
    const D = minim(c.D)
    const near = r.shuffle(P.filter((x) => !same(x.D, c.D))).map((x) => [x, words(sig, 6).filter((w) => acc(x.D, w) !== acc(D, w)).length]).sort((a, b) => a[1] - b[1]).slice(0, 9)
    const W = r.sample(near, 3).map((x) => x[0])
    const why = (x) => { const a = witness(D, x.D); const b = witness(x.D, D); return a !== null && (b === null || a.length <= b.length) ? `The DFA accepts ${show(a)}, but this string does not have the property.` : `The string ${show(b)} has the property, but the DFA rejects it.` }
    const tx2 = (x) => `$\\{w \\mid$ ${x.t}$\\}$`.replace(/\$\\\{w \\mid\$ /, '$\\{w \\mid$ ')
    const role = access(D)
    return {
      t: `Consider the deterministic finite automaton over ${sigTx(sig)} shown in the figure. Which one of the following is the language accepted by it, where $w$ ranges over ${star(sig)}?`,
      fig, mcq: { c: [tx2(c), 'Every state remembers exactly the information that this property needs.'], w: W.map((x) => [tx2(x), why(x)]) },
      ap: 'Find what each state remembers by looking at the shortest strings that reach it. Then use short strings to remove the wrong options.',
      con: ['Meaning of states', 'Testing with short strings'],
      st: [
        ['Read the diagram', `${minTable(D, nm)}`, dScene(D, nm)],
        ['Shortest accepted and rejected strings', `Accepted: ${words(sig, 5).filter((w) => acc(D, w)).slice(0, 5).map(show).join(', ')}. Rejected: ${words(sig, 5).filter((w) => !acc(D, w)).slice(0, 5).map(show).join(', ')}.`],
        ['Remove the wrong options', W.map((x) => `- *${cap(x.t)}*: ${why(x)}`).join('\n')],
        ['Confirm the last option', `The remaining property is that ${c.t}. Check each arrow: from a state reached by ${show(role[D.d.length - 1])}, for example, the next symbols lead to ${D.d[D.d.length - 1].map(nm).join(' and ')}, exactly as this property asks. The same holds for all ${D.d.length} states.`],
      ],
      pit: ['Two different properties can agree on many short strings. Always test one string for each state.'],
      chk: () => words(sig, 9).every((w) => acc(D, w) === c.p(w)) && W.every((x) => words(sig, 7).some((w) => x.p(w) !== acc(D, w))),
    }
  },
})
F({
  id: 'toc-dfa-properties', s, tp: 'regular', m: 2, w: 0.8, lv: 3, tpl: 'toc.dfaread', tags: ['dfa', 'regular-languages', 'language-inclusion'], basis: ['cse-2024-1-cs-40', 'cse-2025-1-cs-40', 'cse-2013-cs-33'],
  gen(r) {
    const sig = r.pick(SIGS)
    const P = CP[sig.join('')]
    const nm = r.pick(NAMES)
    for (;;) {
      const [D, fig] = drawn(() => rdfa(r, r.pick([4, 4, 5]), sig, (M) => { const c = countLen(M, 6); return c > 3 && c < 61 }), (x) => dfaFig(x, nm))
      const no = prod(D, D, (a) => !a)
      const S = []
      for (const c of r.shuffle(P)) {
        const w1 = witness(D, c.D)
        const w2 = witness(c.D, D)
        const w3 = shortest(prod(D, c.D, (a, b) => a && b))
        S.push([`Every string $w$ accepted by $M$ has this property: ${c.t}.`, w1 === null, w1 === null ? 'No accepted string breaks the property: the product of $M$ with a DFA for the property has no bad state.' : `$M$ accepts ${show(w1)}, which does not have the property.`, 'a'])
        S.push([`$M$ accepts every string $w$ with this property: ${c.t}.`, w2 === null, w2 === null ? 'The property always leads to an accepting state.' : `${show(w2)} has the property but is rejected.`, 'b'])
        if (w3 === null) S.push([`$M$ accepts no string $w$ with this property: ${c.t}.`, true, 'Strings with this property never end in an accepting state.', 'c'])
      }
      const inf = infinite(D)
      const cinf = infinite(no)
      S.push([`The complement of $L(M)$ is ${cinf ? 'infinite' : 'finite'}.`, true, cinf ? 'A cycle can be used on the way to a non-accepting state.' : 'No cycle leads to a non-accepting state.', 'd'], ['$L(M)$ is finite.', !inf, inf ? 'A cycle can be used on the way to an accepting state.' : 'No cycle leads to an accepting state.', 'e'])
      const T = r.shuffle(S.filter((x) => x[1]))
      const B = r.shuffle(S.filter((x) => !x[1]))
      const nT = r.pick([1, 2, 2, 3])
      if (T.filter((x) => 'abc'.includes(x[3])).length < 1 || T.length < nT) continue
      const main = T.find((x) => 'abc'.includes(x[3]))
      const op = [main, ...T.filter((x) => x !== main).slice(0, nT - 1), ...B.slice(0, 4 - nT)]
      if (op.length !== 4) continue
      return {
        t: `Let $M$ be the deterministic finite automaton over ${sigTx(sig)} shown in the figure. Which of the following statements is/are TRUE?`,
        fig, msq: op.map((x) => x.slice(0, 3)),
        ap: 'To refute a statement about all strings, find one short string that breaks it. To prove it, look at every way to reach an accepting state.',
        con: ['Language inclusion', 'Counterexample strings'],
        st: [
          ['Read the diagram', minTable(D, nm), dScene(D, nm)],
          ['Shortest accepted strings', `In order of length: ${words(sig, 7).filter((w) => acc(D, w)).slice(0, 8).map(show).join(', ')}. Shortest rejected strings: ${words(sig, 7).filter((w) => !acc(D, w)).slice(0, 6).map(show).join(', ')}.`],
          ['Test each statement', op.map((x) => `- *${x[0]}* **${x[1] ? 'True' : 'False'}.** ${x[2]}`).join('\n')],
        ],
        pit: ['"Every accepted string has the property" and "every string with the property is accepted" are different claims.'],
        ver: 'The statements were tested on all short strings as well as on the product automaton.',
      }
    }
  },
})
F({
  id: 'toc-two-dfas', s, tp: 'regular', m: 2, w: 0.9, lv: 3, tpl: 'toc.dfaread', tags: ['dfa', 'product-automaton', 'equivalence'], basis: ['cse-2026-2-cs-37', 'cse-2024-1-cs-40', 'cse-2014-1-cs-16'],
  gen(r) {
    const sig = r.pick(SIGS)
    const [n1, n2] = [(i) => `p${i}`, (i) => `q${i}`]
    for (;;) {
      const P = CP[sig.join('')].filter((x) => minim(x.D).d.length <= 4)
      const rel = r.pick(['sub', 'any', 'any', 'dis'])
      let D1 = r.bool() ? minim(r.pick(P).D) : rdfa(r, 3, sig)
      let D2 = r.bool() ? minim(r.pick(P).D) : rdfa(r, 3, sig)
      if (D1.d.length > 4 || D2.d.length > 4 || D1.d.length < 2 || D2.d.length < 2) continue
      const [a, b] = [witness(D1, D2), witness(D2, D1)]
      const com = shortest(prod(D1, D2, (x, y) => x && y))
      const out = shortest(prod(D1, D2, (x, y) => !x && !y))
      if (rel === 'sub' && (a !== null) === (b !== null)) continue
      if (rel === 'dis' && com !== null && out !== null) continue
      if (a === null && b === null) continue
      const inter = prod(D1, D2, (x, y) => x && y)
      const mi = minim(inter).d.length
      const mu = minim(prod(D1, D2, (x, y) => x || y)).d.length
      const fi = infinite(inter)
      const onlyEps = com === '' && !fi && sum(range(0, 16).map((l) => countLen(inter, l))) === 1
      const S = [
        ['$L(D_1) \\subseteq L(D_2)$', a === null, a === null ? 'No reachable pair accepts in $D_1$ and rejects in $D_2$.' : `${show(a)} is accepted by $D_1$ but not by $D_2$.`],
        ['$L(D_2) \\subseteq L(D_1)$', b === null, b === null ? 'No reachable pair accepts in $D_2$ and rejects in $D_1$.' : `${show(b)} is accepted by $D_2$ but not by $D_1$.`],
        ['$L(D_1) \\cap L(D_2) = \\emptyset$', com === null, com === null ? 'No reachable pair accepts in both DFAs.' : `${show(com)} is accepted by both.`],
        [`$L(D_1) \\cup L(D_2) =$ ${star(sig)}`, out === null, out === null ? 'In every reachable pair at least one DFA accepts.' : `${show(out)} is rejected by both.`],
        ['$L(D_1) \\cap L(D_2)$ is infinite', fi, fi ? 'A cycle in the product lies on the way to a pair that accepts in both.' : 'No cycle of the product leads to a pair that accepts in both.'],
        ['$L(D_1) \\cap L(D_2) = \\{\\varepsilon\\}$', onlyEps, onlyEps ? 'Only the start pair accepts in both, and it is never entered again.' : com === null ? 'The intersection is empty.' : com === '' ? 'Longer strings are also accepted by both.' : `${show(com)} is accepted by both.`],
        ['$L(D_1) = L(D_2)$', false, `${show(a !== null && (b === null || a.length <= b.length) ? a : b)} is accepted by only one of them.`],
        [`The minimal DFA for $L(D_1) \\cap L(D_2)$ has ${mi} states.`.replace('1 states', '1 state'), true, 'Minimising the reachable product gives this number.'],
        [`The minimal DFA for $L(D_1) \\cup L(D_2)$ has ${mu + 1} states.`, false, `Minimising the reachable product gives ${mu}.`],
      ]
      const T = r.shuffle(S.filter((x) => x[1]))
      const B = r.shuffle(S.filter((x) => !x[1]))
      const nT = Math.min(T.length, r.pick([1, 2, 2, 3]))
      if (nT < 1 || B.length < 4 - nT) continue
      const op = [...T.slice(0, nT), ...B.slice(0, 4 - nT)]
      const f1 = dfaFig(D1, n1)
      const f2 = dfaFig(D2, n2)
      if (!f1 || !f2) continue
      const PR = prod(D1, D2, (x, y) => x && y)
      const q = (i) => `(${n1(PR.st[i][0])}, ${n2(PR.st[i][1])})`
      return {
        t: `Consider the deterministic finite automata $D_1$ (above, states ${D1.d.map((_, i) => n1(i)).join(', ')}) and $D_2$ (below, states ${D2.d.map((_, i) => n2(i)).join(', ')}) over ${sigTx(sig)} shown in the figure. Which of the following statements is/are TRUE?`,
        fig: stack2(f1, f2, 'D1', 'D2', `Two diagrams. D1: ${f1.alt}. D2: ${f2.alt}`),
        msq: op, ap: 'Run both DFAs on the same input. Each reachable pair of states tells whether both, one or none of them accepts.',
        con: ['Product construction', 'Comparing regular languages'],
        st: [
          ['Reachable pairs', tbl(['Pair', ...sig.map((c) => `on ${c}`), '$D_1$', '$D_2$'], PR.d.map((t, i) => [q(i), ...t.map(q), D1.f[PR.st[i][0]] ? 'accepts' : 'rejects', D2.f[PR.st[i][1]] ? 'accepts' : 'rejects']))],
          ['Use the last two columns', `- Accepts only in $D_1$: ${a === null ? 'no pair' : `yes, first on ${show(a)}`}.\n- Accepts only in $D_2$: ${b === null ? 'no pair' : `yes, first on ${show(b)}`}.\n- Accepts in both: ${com === null ? 'no pair' : `yes, first on ${show(com)}`}.\n- Rejects in both: ${out === null ? 'no pair' : `yes, first on ${show(out)}`}.`],
          ['Test the statements', op.map((x) => `- ${x[0].replace(/\.$/, '')}: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')],
        ],
        pit: ['Subset means that no pair accepts in the first DFA and rejects in the second. One common string proves nothing.'],
        chk: () => { const W = words(sig, 9); const A = W.filter((w) => acc(D1, w)); const e = (x) => W.some(x); return (a !== null) === e((w) => acc(D1, w) && !acc(D2, w)) && (b !== null) === e((w) => acc(D2, w) && !acc(D1, w)) && (com !== null) === A.some((w) => acc(D2, w)) && (out !== null) === e((w) => !acc(D1, w) && !acc(D2, w)) },
      }
    }
  },
})
F({
  id: 'toc-dfa-distinguish', s, tp: 'regular', m: 2, w: 0.6, tpl: 'toc.dfaread', tags: ['state-equivalence', 'dfa-minimization', 'dfa'], basis: ['cse-2024-1-cs-40', 'cse-2011-cs-45', 'cse-2021-2-cs-9'],
  gen(r) {
    const sig = r.pick(SIGS)
    const nm = r.pick([NAMES[1], NAMES[2], NAMES[3]])
    const [D, fig] = drawn(() => bloated(r, r.pick([3, 4]), r.pick([1, 2]), sig).D, (x) => dfaFig(x, nm))
    const { log, cls } = refine(D, nm)
    const n = new Set(cls).size
    const pairs = r.shuffle(range(0, D.d.length - 1).flatMap((i) => range(i + 1, D.d.length - 1).map((j) => [i, j])))
    const pr = (i, j, say) => { const w = pairDist(D, i, j); const eq = w === null; return [`States ${nm(i)} and ${nm(j)} are ${say ? 'equivalent' : 'distinguishable'}.`, eq === say, eq ? 'No string separates them: they stay in one group to the end.' : `${show(w)} separates them: exactly one of the two states accepts it.`] }
    const E = pairs.filter(([i, j]) => cls[i] === cls[j])
    const X = pairs.filter(([i, j]) => cls[i] !== cls[j] && D.f[i] === D.f[j])
    const Y = X.length > 1 ? X : pairs.filter(([i, j]) => cls[i] !== cls[j])
    const op = [pr(...E[0], r.bool()), pr(...Y[0], r.bool()), pr(...Y[1], r.bool()), r.bool() ? [`The minimal DFA for the same language has ${n} states.`, true, `The final partition has ${n} groups and every state is reachable.`] : [`The minimal DFA for the same language has ${n + 1} states.`, false, `The final partition has only ${n} groups.`]]
    if (!op.some((x) => x[1])) op[3] = [`The minimal DFA for the same language has ${n} states.`, true, `The final partition has ${n} groups and every state is reachable.`]
    return {
      t: `Consider the DFA over ${sigTx(sig)} shown in the figure. Two states are distinguishable if some string leads exactly one of them to an accepting state. Otherwise they are equivalent. Which of the following statements is/are TRUE?`,
      fig, msq: op,
      ap: 'Split the states into groups, first by acceptance, then by the groups they move to. States in the same final group are equivalent.',
      con: ['Partition refinement', 'Distinguishing strings'],
      st: [['Transitions', dTable(D, nm)], ['Refine the groups', `- ${log.join('\n- ')}`], ['Test the statements', op.map((x) => `- ${x[0]} **${x[1] ? 'True' : 'False'}.** ${x[2]}`).join('\n')]],
      pit: ['A distinguishing string starts from the two states themselves, not from the start state.'],
      chk: () => pairs.every(([i, j]) => (cls[i] === cls[j]) === words(sig, 6).every((w) => acc({ ...D, s: i }, w) === acc({ ...D, s: j }, w))),
    }
  },
})
