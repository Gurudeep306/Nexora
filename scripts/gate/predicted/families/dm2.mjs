/* Discrete Mathematics, part 2: graph counting, algebra, first-order logic, functions, relations, recurrences, posets. */
import { F, pool, R, tbl, mat, range, sum, C, fact, gcd, graphFig, circlePts } from '../lib.mjs'
const s = 'dm'

/* ── Small tools ── */
const LET = 'ABCDEFGHIJKL'
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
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
function* perms(n, cur = [], used = 0) { if (cur.length === n) { yield cur; return } for (let i = 0; i < n; i++) if (!((used >> i) & 1)) yield* perms(n, [...cur, i], used | (1 << i)) }
const bits = (m) => range(0, 14).filter((i) => (m >> i) & 1)
const must = (ok, what) => { if (!ok) throw new Error(`wrong flag: ${what}`) }
const numOpts = (v, w) => w.filter(([x]) => Number.isInteger(x) && x > 0 && x !== v).map(([x, y]) => [`${x}`, y])

/* ── Graph tools: { n, E } with vertices 0 … n-1 ── */
const kn = (n) => ({ n, E: range(0, n - 1).flatMap((i) => range(i + 1, n - 1).map((j) => [i, j])) })
const kmn = (m, n) => ({ n: m + n, E: range(0, m - 1).flatMap((i) => range(m, m + n - 1).map((j) => [i, j])) })
const without = (G, ...es) => ({ n: G.n, E: G.E.filter(([a, b]) => !es.some(([c, d]) => (a === c && b === d) || (a === d && b === c))) })
const adjOf = ({ n, E }) => { const a = range(1, n).map(() => Array(n).fill(0)); for (const [i, j] of E) a[i][j] = a[j][i] = 1; return a }
/** Spanning trees by Kirchhoff's theorem, with exact integer elimination. */
function trees(G) {
  const n = G.n - 1
  const a = adjOf(G)
  const M = range(0, n - 1).map((i) => range(0, n - 1).map((j) => (i === j ? sum(a[i]) : -a[i][j])))
  let prev = 1
  let sg = 1
  for (let k = 0; k < n - 1; k++) {
    if (!M[k][k]) { const p = range(k + 1, n - 1).find((i) => M[i][k]); if (p === undefined) return 0; [M[k], M[p]] = [M[p], M[k]]; sg = -sg }
    for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) M[i][j] = (M[i][j] * M[k][k] - M[i][k] * M[k][j]) / prev
    prev = M[k][k]
  }
  return sg * M[n - 1][n - 1]
}
/** Cycles of length len, each counted once; ok(vertices) may restrict them. */
function countCycles(G, len, ok = () => true) {
  const a = adjOf(G)
  let c = 0
  const go = (p) => { if (p.length === len) { if (a[p[0]][p.at(-1)] && ok(p)) c++; return } for (let v = p[0] + 1; v < G.n; v++) if (a[p.at(-1)][v] && !p.includes(v)) go([...p, v]) }
  for (let v = 0; v < G.n; v++) go([v])
  return c / 2
}
const countMatch = (G, k, i = 0, used = 0) => { if (!k) return 1; let c = 0; for (let j = i; j < G.E.length; j++) { const m = (1 << G.E[j][0]) | (1 << G.E[j][1]); if (!(used & m)) c += countMatch(G, k - 1, j + 1, used | m) } return c }
const walks = (a, u, v, k) => (k === 0 ? +(u === v) : sum(a[u].map((x, w) => (x ? walks(a, w, v, k - 1) : 0))))
const L = (i) => LET[i]
const names = (xs) => xs.map(L).join(', ')
const edgeText = (E) => E.map(([i, j]) => L(i) + L(j)).join(', ')
const drawG = (G) => graphFig(circlePts(range(0, G.n - 1).map(L)), G.E.map(([i, j]) => [L(i), L(j)]), { title: `Undirected graph with vertices ${names(range(0, G.n - 1))} and edges ${edgeText(G.E)}` })
function randGraph(r, n, m) {
  const p = r.shuffle(range(0, n - 1))
  const E = []
  const has = (i, j) => E.some(([a, b]) => a === Math.min(i, j) && b === Math.max(i, j))
  for (let i = 1; i < n; i++) { const j = r.int(0, i - 1); E.push([Math.min(p[i], p[j]), Math.max(p[i], p[j])]) }
  for (const [i, j] of r.shuffle(kn(n).E)) if (E.length < m && !has(i, j)) E.push([i, j])
  return { n, E: E.sort((a, b) => a[0] - b[0] || a[1] - b[1]) }
}

/* ── Counting in graphs ── */
F({
  id: 'dm-spanning-edge', s, tp: 'graphs', m: 2, w: 1.1, lv: 3, tpl: 'dm.graphcount', tags: ['spanning-trees', 'cayley-formula', 'complete-graph'], basis: ['cse-2024-1-cs-24', 'cse-2022-cs-27', 'cse-2026-1-cs-47'],
  gen(r) {
    const con = ['Cayley formula', 'Double counting', 'Spanning trees']
    const V = r.pick([
      () => {
        const n = r.int(4, 8)
        const all = n ** (n - 2)
        const inn = 2 * n ** (n - 3)
        const yes = r.bool()
        const v = yes ? inn : all - inn
        return { t: R`Consider the complete graph $K_{${n}}$ on ${n} labelled vertices. Let $e$ be a fixed edge of $K_{${n}}$. The number of spanning trees of $K_{${n}}$ that ${yes ? 'contain' : 'do NOT contain'} the edge $e$ is ______.`, v, st: [['All spanning trees', R`Cayley's formula: $${n}^{${n - 2}} = ${all}$.`], ['Count pairs (tree, edge)', R`Every spanning tree has $${n - 1}$ edges, so there are $${all} \times ${n - 1}$ pairs. $K_{${n}}$ has $${C(n, 2)}$ edges, and by symmetry each edge lies in the same number of trees.`], ['Trees with $e$', R`$\frac{${all} \times ${n - 1}}{${C(n, 2)}} = ${inn}$`], ...(yes ? [] : [['Trees without $e$', `$${all} - ${inn} = ${all - inn}$`]])], sc: R`An edge lies in $2n^{n-3}$ spanning trees of $K_n$.`, chk: () => { const G = kn(n); const o = trees(without(G, [0, 1])); return yes ? trees(G) - o : o } }
      },
      () => {
        const a = r.int(2, 4)
        const b = r.int(3, 5)
        const all = a ** (b - 1) * b ** (a - 1)
        const inn = (all * (a + b - 1)) / (a * b)
        const mode = r.int(0, 2)
        const v = [all, inn, all - inn][mode]
        return { t: R`Let $K_{${a},${b}}$ be the complete bipartite graph with labelled parts of sizes ${a} and ${b}. ${['The number of spanning trees', 'Let $e$ be a fixed edge. The number of spanning trees that contain $e$', 'Let $e$ be a fixed edge. The number of spanning trees that do NOT contain $e$'][mode]}${mode ? '' : R` of $K_{${a},${b}}$`} is ______.`, v, st: [['All spanning trees', R`$K_{m,n}$ has $m^{n-1} n^{m-1}$ spanning trees: $${a}^{${b - 1}} \times ${b}^{${a - 1}} = ${all}$.`], mode ? ['Share of one edge', R`Each tree has ${a + b - 1} of the ${a * b} edges, and all edges are alike. So $e$ lies in $${all} \times \frac{${a + b - 1}}{${a * b}} = ${inn}$ trees.`] : ['Remember which power is which', 'For $m = 1$ the graph is a star, which has exactly one spanning tree, and the formula gives $1^{n-1} n^0 = 1$. The size of one part is raised to the size of the other part minus 1.'], ...(mode === 2 ? [['Trees without $e$', `$${all} - ${inn} = ${v}$`]] : [])], chk: () => { const G = kmn(a, b); const o = trees(without(G, [0, a])); return [trees(G), trees(G) - o, o][mode] } }
      },
      () => {
        const n = r.int(5, 8)
        const share = r.bool()
        const f = share ? 3 : 4
        const v = f * n ** (n - 4)
        return { t: R`In the complete graph $K_{${n}}$ on ${n} labelled vertices, two edges $e$ and $f$ are fixed. They ${share ? 'have exactly one end point in common' : 'have no end point in common'}. The number of spanning trees of $K_{${n}}$ that contain both $e$ and $f$ is ______.`, v, st: [['Merge what is fixed', `The fixed edges join the vertices into groups of sizes ${share ? '3' : '2 and 2'}, and ${n - (share ? 3 : 4)} single vertices. There are $k = ${n - 2}$ groups.`], ['Trees on groups', R`A forest whose groups have sizes $s_1, \dots, s_k$ lies in $s_1 s_2 \cdots s_k \; n^{k-2}$ spanning trees of $K_n$.`], ['Compute', R`$${share ? '3' : R`2 \times 2`} \times ${n}^{${n - 4}} = ${v}$`]], pit: 'The two positions of the edges give different answers, because the merged groups have different sizes.', chk: () => { const G = kn(n); const [e, g] = [[0, 1], share ? [1, 2] : [2, 3]]; return trees(G) - trees(without(G, e)) - trees(without(G, g)) + trees(without(G, e, g)) } }
      },
      () => {
        const p = r.int(3, 5)
        const q = r.int(p === 3 ? 4 : 3, 5)
        const n = p + q - 2
        const mode = r.int(0, 2)
        const G = { n, E: [...range(0, n - 1).map((i) => (i === n - 1 ? [0, i] : [i, i + 1])), [0, p - 1]] }
        const inn = (p - 1) * (q - 1)
        const v = [p * q - 1, inn, p + q - 2][mode]
        const e = L(0) + L(p - 1)
        return { fig: drawG(G), t: `The number of spanning trees of the graph shown in the figure${['', ` that contain the edge ${e}`, ` that do not contain the edge ${e}`][mode]} is ______.`, v, st: [['Structure', `The graph has ${n} vertices and ${n + 1} edges. It is two cycles, of lengths ${p} and ${q}, that share the edge ${e}.`], ...(mode !== 2 ? [[`Trees with ${e}`, R`Keep ${e} and remove one other edge from each cycle: $${p - 1} \times ${q - 1} = ${inn}$ ways.`]] : []), ...(mode !== 1 ? [[`Trees without ${e}`, `Without ${e} the graph is one cycle of length ${n}. Remove any one of its edges: ${n} ways.`]] : []), ['Answer', mode ? `The count is **${v}**.` : `$${inn} + ${n} = ${v}$`]], chk: () => { const o = trees(without(G, [0, p - 1])); return [trees(G), trees(G) - o, o][mode] } }
      },
      () => {
        const n = r.int(4, 7)
        const v = (n - 1) ** (n - 2)
        return { t: R`Let $v$ be a fixed vertex of the complete graph $K_{${n}}$ on ${n} labelled vertices. The number of spanning trees of $K_{${n}}$ in which $v$ is a leaf (a vertex of degree 1) is ______.`, v, st: [['Remove the leaf', `Without $v$, the tree is a spanning tree of the complete graph on the other ${n - 1} vertices: $${n - 1}^{${n - 3}} = ${(n - 1) ** (n - 3)}$ trees.`], ['Put the leaf back', `$v$ can be joined to any one of the ${n - 1} other vertices.`], ['Multiply', R`$${(n - 1) ** (n - 3)} \times ${n - 1} = ${v}$`]], chk: () => { const G = kn(n); return sum(range(1, n - 1).map((u) => trees(without(G, ...range(1, n - 1).filter((x) => x !== u).map((x) => [0, x]))))) } }
      },
    ])()
    return { t: V.t, nat: V.v, ap: 'Count all spanning trees with a known formula, then find the part that has the wanted property by symmetry or by removing edges from cycles.', con, st: V.st, ver: 'The determinant of the reduced Laplacian matrix (Kirchhoff) gives the same number.', ...(V.fig ? { fig: V.fig } : {}), ...(V.sc ? { sc: V.sc } : {}), ...(V.pit ? { pit: V.pit } : {}), chk: V.chk }
  },
})
F({
  id: 'dm-cycles-matchings', s, tp: 'graphs', m: 2, w: 1, tpl: 'dm.graphcount', tags: ['complete-graph', 'cycles', 'counting'], basis: ['cse-2012-cs-38', 'cse-2019-cs-12', 'cse-2022-cs-42'],
  gen(r) {
    const dfact = (x) => (x <= 1 ? 1 : x * dfact(x - 2))
    const same = 'Two cycles are the same if they have the same set of edges.'
    const V = r.pick([
      () => { const n = r.int(5, 8); const q = r.int(4, Math.min(n, 6)); const v = (C(n, q) * fact(q - 1)) / 2; return { t: R`The number of distinct cycles of length ${q} in the complete graph $K_{${n}}$ with labelled vertices is ______. ${same}`, v, st: [['Choose the vertices', R`$\binom{${n}}{${q}} = ${C(n, q)}$`], ['Order them on a cycle', R`${q} vertices can be placed on a cycle in $(${q} - 1)!/2 = ${fact(q - 1) / 2}$ ways, because neither the starting point nor the direction matters.`], ['Multiply', R`$${C(n, q)} \times ${fact(q - 1) / 2} = ${v}$`]], chk: () => countCycles(kn(n), q) } },
      () => { const n = r.int(5, 8); const q = r.int(4, Math.min(n, 6)); const v = (C(n - 1, q - 1) * fact(q - 1)) / 2; return { t: R`Let $v$ be a fixed vertex of the complete graph $K_{${n}}$. The number of distinct cycles of length ${q} in $K_{${n}}$ that pass through $v$ is ______. ${same}`, v, st: [['Choose the other vertices', R`$\binom{${n - 1}}{${q - 1}} = ${C(n - 1, q - 1)}$`], ['Order them', R`Start the cycle at $v$. The other ${q - 1} vertices can follow in $${q - 1}! = ${fact(q - 1)}$ orders, and each cycle is seen twice (two directions): $${fact(q - 1) / 2}$.`], ['Multiply', R`$${C(n - 1, q - 1)} \times ${fact(q - 1) / 2} = ${v}$`]], chk: () => countCycles(kn(n), q, (p) => p.includes(0)) } },
      () => { const [a, b] = [r.int(3, 5), r.int(3, 6)]; const six = a * b <= 20 && r.bool(); const v = six ? C(a, 3) * C(b, 3) * 6 : C(a, 2) * C(b, 2); return { t: R`The number of distinct cycles of length ${six ? 6 : 4} in the complete bipartite graph $K_{${a},${b}}$ with labelled vertices is ______. ${same}`, v, st: [['Vertices on each side', `A cycle in a bipartite graph changes sides at every step, so it uses ${six ? 3 : 2} vertices from each part.`], ['Choose them', R`$\binom{${a}}{${six ? 3 : 2}} \times \binom{${b}}{${six ? 3 : 2}} = ${C(a, six ? 3 : 2)} \times ${C(b, six ? 3 : 2)}$`], ['Cycles on the chosen vertices', six ? R`Fix a start on one side: the order alternates in $2! \times 3! = 12$ ways, and each cycle is seen in both directions, so there are $6$ cycles on them. Total: $${C(a, 3) * C(b, 3)} \times 6 = ${v}$.` : `On 2 + 2 vertices there is exactly one 4-cycle. Total: **${v}**.`]], chk: () => countCycles(kmn(a, b), six ? 6 : 4) } },
      () => { const n = r.int(3, 5) * 2; const e = r.int(0, 2); const v = e === 1 ? dfact(n - 3) : e === 2 ? dfact(n - 1) - dfact(n - 3) : dfact(n - 1); return { t: `${r.pick([R`Consider the complete graph $K_{${n}}$ with labelled vertices.`, `${n} students, all with different names, are the vertices of a complete graph.`])} The number of perfect matchings ${['of this graph', 'that contain one fixed edge $e$', 'that do not contain one fixed edge $e$'][e]} is ______.`, v, st: [['Match one vertex at a time', `Take the lowest unmatched vertex. In a complete graph with ${n} vertices it has ${n - 1} partners, then the next one has ${n - 3}, and so on.`], ['All perfect matchings', R`$${range(0, n / 2 - 1).map((i) => n - 1 - 2 * i).join(R` \times `)} = ${dfact(n - 1)}$`], ...(e ? [['Those with $e$', `Remove the two ends of $e$. The other ${n - 2} vertices have ${dfact(n - 3)} perfect matchings.`]] : []), ['Answer', e === 2 ? `$${dfact(n - 1)} - ${dfact(n - 3)} = ${v}$` : `The count is **${v}**.`]], chk: () => { const G = kn(n); const o = countMatch(without(G, [0, 1]), n / 2); return [countMatch(G, n / 2), countMatch(G, n / 2) - o, o][e] } } },
      () => { const [a, b] = [r.int(3, 5), r.int(4, 6)]; const q = r.int(2, 3); const v = C(a, q) * C(b, q) * fact(q); return { t: R`A matching is a set of edges no two of which share a vertex. The number of matchings with exactly ${NUM[q]} edges in the complete bipartite graph $K_{${a},${b}}$ with labelled vertices is ______.`, v, st: [['Choose the end points', R`$\binom{${a}}{${q}} = ${C(a, q)}$ ways on one side and $\binom{${b}}{${q}} = ${C(b, q)}$ on the other.`], ['Pair them', R`The ${q} chosen vertices of one side can be paired with those of the other side in $${q}! = ${fact(q)}$ ways.`], ['Multiply', R`$${C(a, q)} \times ${C(b, q)} \times ${fact(q)} = ${v}$`]], chk: () => countMatch(kmn(a, b), q) } },
      () => { const n = r.int(5, 8); const v = fact(n - 2); return { t: R`Let $e$ be a fixed edge of the complete graph $K_{${n}}$ with labelled vertices. The number of distinct Hamiltonian cycles of $K_{${n}}$ that contain $e$ is ______. ${same}`, v, st: [['Read the cycle along $e$', R`Let $e = uv$. Start at $u$ and go first to $v$. This fixes both the start and the direction.`], ['Order the rest', R`The other ${n - 2} vertices follow in any order: $${n - 2}! = ${v}$.`], ['Check by double counting', R`There are $${fact(n - 1) / 2}$ Hamiltonian cycles with ${n} edges each, and $${C(n, 2)}$ edges: $${fact(n - 1) / 2} \times ${n} / ${C(n, 2)} = ${v}$.`]], chk: () => countCycles(kn(n), n, (p) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1 || Math.abs(p.indexOf(0) - p.indexOf(1)) === n - 1) } },
      () => { const n = r.int(5, 8); const q = 2; const v = (C(n, 2) * C(n - 2, 2)) / 2; return { t: R`The number of ways to choose a set of ${NUM[q]} edges of the complete graph $K_{${n}}$ (labelled vertices) that have no vertex in common is ______.`, v, st: [['Choose in order', R`First edge: $\binom{${n}}{2} = ${C(n, 2)}$. Second edge from the other vertices: $\binom{${n - 2}}{2} = ${C(n - 2, 2)}$.`], ['Remove the order', `The set has no order, so divide by 2.`], ['Compute', R`$${C(n, 2)} \times ${C(n - 2, 2)} / 2 = ${v}$`]], chk: () => countMatch(kn(n), 2) } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Choose the vertices first, then count the ways to join them, and divide by the number of times the same object is counted.', con: ['Counting with symmetry', 'Cycles and matchings'], st: V.st, pit: 'A cycle has no starting point and no direction. Forgetting the direction doubles the count.', ver: 'A search over all the objects in the graph gives the same number.', chk: V.chk }
  },
})
F({
  id: 'dm-walk-count', s, tp: 'graphs', m: 1, w: 0.9, tpl: 'dm.graphcount', tags: ['adjacency-matrix', 'counting', 'graph-theory'], basis: ['cse-2022-cs-48', 'cse-2026-2-cs-26', 'cse-2012-cs-38'],
  gen(r) {
    const def = 'A walk may repeat vertices and edges, and its length is its number of edges.'
    const V = r.pick([
      () => { const n = 5; const G = randGraph(r, n, r.int(6, 7)); const a = adjOf(G); const [u, v] = r.sample(range(0, n - 1), 2); const q = r.int(3, 4); const rows = [range(0, n - 1).map((x) => +(x === u))]; for (let i = 0; i < q; i++) rows.push(range(0, n - 1).map((x) => sum(rows[i].map((c, w) => c * a[w][x])))); if (rows[q][v] < 2) throw new Error('redraw'); const asM = r.bool(); return { fig: drawG(G), t: asM ? `Let $A$ be the adjacency matrix of the undirected graph shown in the figure. The entry of $A^{${q}}$ in the row of ${L(u)} and the column of ${L(v)} is ______.` : `The number of walks of length ${q} from ${L(u)} to ${L(v)} in the undirected graph shown in the figure is ______. ${def}`, v: rows[q][v], st: [['What the matrix power counts', `The entry $(u, v)$ of $A^k$ is the number of walks of length $k$ from $u$ to $v$.`], ['Go step by step', `Write at each vertex the number of walks from ${L(u)} that end there. The next row adds the values of the neighbours.\n\n${tbl(['length', ...range(0, n - 1).map(L)], rows.map((x, i) => [i, ...x]))}`], ['Read the answer', `Row ${q}, column ${L(v)}: **${rows[q][v]}**.`]], chk: () => walks(a, u, v, q) } },
      () => { const n = r.int(4, 7); const q = r.int(3, 5); const cl = r.bool(); const rows = [[1, 0]]; for (let i = 1; i <= q; i++) rows.push([(n - 1) * rows[i - 1][1], rows[i - 1][0] + (n - 2) * rows[i - 1][1]]); const v = rows[q][cl ? 0 : 1]; return { t: R`Let $u$ ${cl ? 'be a vertex' : 'and $v$ be two different vertices'} of the complete graph $K_{${n}}$. The number of walks of length ${q} that start at $u$ and end at $${cl ? 'u' : 'v'}$ is ______. ${def}`, v, st: [['Two kinds of end point', `Let $c_k$ be the number of walks of length $k$ from $u$ back to $u$, and $d_k$ the number from $u$ to one given other vertex.`], ['Recurrence', `$c_{k+1} = ${n - 1} d_k$ and $d_{k+1} = c_k + ${n - 2} d_k$, with $c_0 = 1$, $d_0 = 0$.`], ['Compute', tbl(['$k$', '$c_k$', '$d_k$'], rows.map((x, i) => [i, ...x]))]], chk: () => walks(adjOf(kn(n)), 0, cl ? 0 : 1, q) } },
      () => { const [m, n] = [r.int(2, 5), r.int(3, 6)]; const q = 4; const v = n * m * n; return { t: R`Let $u$ and $w$ be two different vertices in the part of size ${m} of the complete bipartite graph $K_{${m},${n}}$. The number of walks of length ${q} from $u$ to $w$ is ______. ${def}`, v, st: [['Sides alternate', `The walk is $u, y_1, x, y_2, w$. Here $y_1$ and $y_2$ are in the part of size ${n}, and $x$ is in the part of size ${m}.`], ['Free choices', `Every vertex of one part is joined to every vertex of the other, so $y_1$, $x$ and $y_2$ are free: ${n}, ${m} and ${n} choices.`], ['Multiply', R`$${n} \times ${m} \times ${n} = ${v}$`]], chk: () => walks(adjOf(kmn(m, n)), 0, 1, q) } },
      () => { const n = r.int(5, 7); const G = randGraph(r, n, r.int(n + 2, n + 5)); const a = adjOf(G); const d = (q) => range(0, n - 1).map((v) => walks(a, v, v, q)); const D3 = d(3); const t3 = sum(D3) / 6; if (!t3) throw new Error('redraw'); const D2 = d(2); const tri = r.bool(); const D = tri ? D3 : D2; return { t: `Let $A$ be the adjacency matrix of a simple undirected graph $G$ with ${n} vertices. The entries on the main diagonal of $A^{${tri ? 3 : 2}}$ are ${D.join(', ')}. The number of ${tri ? 'triangles' : 'edges'} in $G$ is ______.`, v: tri ? t3 : G.E.length, st: [['Meaning of a diagonal entry', tri ? `Entry $(v, v)$ of $A^3$ counts closed walks of length 3 at $v$. Each one goes round a triangle through $v$, in one of two directions.` : `Entry $(v, v)$ of $A^2$ counts walks $v, x, v$, so it is the degree of $v$.`], ['Add them', `$${D.join(' + ')} = ${sum(D)}$`], ['Remove the repetition', tri ? `Every triangle is counted at 3 vertices and in 2 directions: $${sum(D)} / 6 = ${t3}$.` : `The degrees add up to twice the number of edges: $${sum(D)} / 2 = ${G.E.length}$.`]], chk: () => (tri ? countCycles(G, 3) : G.E.length) } },
    ])()
    return { t: V.t, nat: V.v, ...(V.fig ? { fig: V.fig } : {}), ap: 'The entry $(i, j)$ of the $k$-th power of the adjacency matrix is the number of walks of length $k$ from $i$ to $j$. Build the counts one step at a time.', con: ['Adjacency matrix powers', 'Counting walks'], st: V.st, chk: V.chk }
  },
})

/* ── Algebraic structures ── */
function study(S, op, eq = (a, b) => a === b) {
  const o = {}
  o.closed = S.every((a) => S.every((b) => S.some((c) => eq(c, op(a, b)))))
  o.assoc = null
  search: for (const a of S) for (const b of S) for (const c of S) if (!eq(op(op(a, b), c), op(a, op(b, c)))) { o.assoc = [a, b, c]; break search }
  o.comm = null
  look: for (const a of S) for (const b of S) if (!eq(op(a, b), op(b, a))) { o.comm = [a, b]; break look }
  o.id = S.find((e) => S.every((a) => eq(op(a, e), a) && eq(op(e, a), a)))
  o.inv = o.id === undefined ? [] : S.filter((a) => S.some((b) => eq(op(a, b), o.id) && eq(op(b, a), o.id)))
  o.group = o.closed && !o.assoc && o.id !== undefined && o.inv.length === S.length
  return o
}
F({
  id: 'dm-new-operation', s, tp: 'groups', m: 2, w: 1.6, lv: 3, tpl: 'dm.algstruct', tags: ['group', 'binary-operation', 'associativity', 'modular-arithmetic'], basis: ['cse-2022-cs-17', 'cse-2023-cs-41', 'cse-2024-1-cs-42', 'cse-2013-cs-1'],
  gen(r) {
    const n = r.int(5, 11)
    const Z = range(0, n - 1)
    const set = R`$S = \{0, 1, \dots, ${n - 1}\}$`
    const md = (x, m = n) => ((x % m) + m) % m
    const c = r.int(2, n - 1)
    // [set text, set, operation text, operation, why associative]
    const V = r.pick([
      () => [set, Z, R`$a * b = (a + b + ${c}) \bmod ${n}$`, (a, b) => md(a + b + c), R`Both $(a*b)*c$ and $a*(b*c)$ equal $(a + b + c + ${2 * c}) \bmod ${n}$.`],
      () => [set, Z, R`$a * b = (a + b + ab) \bmod ${n}$`, (a, b) => md(a + b + a * b), R`Since $a * b + 1 = (a+1)(b+1)$, the operation is multiplication after a shift by 1. Both groupings give $(a+1)(b+1)(c+1) - 1$ modulo ${n}.`],
      () => [set, Z, R`$a * b = (a - b) \bmod ${n}$`, (a, b) => md(a - b)],
      () => { const q = r.int(2, 3); if ((q * q - q) % n === 0) throw new Error('redraw'); return [set, Z, R`$a * b = (${q}a + b) \bmod ${n}$`, (a, b) => md(q * a + b)] },
      () => { const q = r.int(2, 3); if ((q * q - q) % n === 0) throw new Error('redraw'); return [set, Z, R`$a * b = (${q}a + ${q}b) \bmod ${n}$`, (a, b) => md(q * a + q * b)] },
      () => [set, Z, R`$a * b = |a - b|$`, (a, b) => Math.abs(a - b)],
      () => [set, Z, R`$a * b = \max(a, b)$`, Math.max, 'Both groupings give the largest of the three numbers.'],
      () => [set, Z, R`$a * b = b$`, (a, b) => b, 'Both groupings give the last element $c$.'],
      () => { const p = r.pick([[1, 3, 5, 7, 8], [1, 5, 7, 11, 12], [1, 2, 4, 5, 7, 8, 9], [2, 4, 6, 8, 10], [3, 6, 9, 12, 15], [4, 8, 12, 16, 20], [2, 4, 8, 10, 14, 16, 18], [1, 2, 4, 8, 15], [1, 4, 7, 13, 15]]); const m = p.at(-1); const S = p.slice(0, -1); return [`$S = \\{${S.join(', ')}\\}$`, S, R`$a * b = (a \times b) \bmod ${m}$`, (a, b) => md(a * b, m), `Multiplication modulo ${m} is associative because multiplication of integers is.`] },
      () => { const m = r.pick([12, 18, 20, 30, 42]); const S = range(1, m).filter((d) => m % d === 0); const g = r.bool(); return [`the set $S = \\{${S.join(', ')}\\}$ of positive divisors of ${m}`, S, g ? R`$a * b = \gcd(a, b)$` : R`$a * b = \operatorname{lcm}(a, b)$`, (a, b) => (g ? gcd(a, b) : (a * b) / gcd(a, b)), `Both groupings give the ${g ? 'greatest common divisor' : 'least common multiple'} of the three numbers.`] },
      () => { const m = r.pick([2, 3]); const N = m * m; const S = range(0, N - 1); return [R`the set $S = \{(x, y) : x, y \in \{${range(0, m - 1).join(', ')}\}\}$ of ${N} pairs`, S, R`$(x, y) * (u, v) = ((x + u) \bmod ${m}, (y + v + xu) \bmod ${m})$`, (a, b) => { const [x, y, u, w] = [Math.floor(a / m), a % m, Math.floor(b / m), b % m]; return ((x + u) % m) * m + ((y + w + x * u) % m) }, R`In both groupings the second part is $y + v + t + xu + xs + us$ for a third pair $(s, t)$, modulo ${m}.`, (z) => `(${Math.floor(z / m)}, ${z % m})`] },
      () => { const m = r.pick([3, 5]); return [R`the set $S = \{(x, y) : x \in \{1, ${m - 1}\},\ y \in \{0, 1, \dots, ${m - 1}\}\}$`, range(0, 2 * m - 1), R`$(x, y) * (u, v) = (xu \bmod ${m},\ (xv + y) \bmod ${m})$`, (a, b) => { const X = (z) => (z < m ? 1 : m - 1); const x = md(X(a) * X(b), m); return (x === 1 ? 0 : m) + md(X(a) * (b % m) + (a % m), m) }, R`A pair $(x, y)$ stands for the function $t \mapsto xt + y$, and $*$ is composition of functions, which is associative.`, (z) => `(${z < m ? 1 : m - 1}, ${z % m})`] },
    ])()
    const [setT, S, opT, op, whyA, show = String] = V
    const o = study(S, op)
    must(o.closed, `closed ${opT}`)
    must(!!whyA === !o.assoc, `assoc ${opT}`)
    const w = (x) => show(x)
    const aF = o.assoc && (() => { const [a, b, d] = o.assoc; return `With $a = ${w(a)}$, $b = ${w(b)}$, $c = ${w(d)}$: $(a*b)*c = ${w(op(op(a, b), d))}$ but $a*(b*c) = ${w(op(a, op(b, d)))}$.` })()
    const cR = o.comm ? `$${w(o.comm[0])} * ${w(o.comm[1])} = ${w(op(...o.comm))}$ but $${w(o.comm[1])} * ${w(o.comm[0])} = ${w(op(o.comm[1], o.comm[0]))}$.` : 'Swapping $a$ and $b$ in the definition does not change the value.'
    const hasId = o.id !== undefined
    const noInv = S.filter((x) => !o.inv.includes(x))
    const idR = hasId ? `$${w(o.id)} * a = a * ${w(o.id)} = a$ for every $a$ in $S$.` : `No single $e$ satisfies both $a * e = a$ and $e * a = a$ for all $a$ in $S$.`
    const invR = !hasId ? 'There is no identity element, so inverses are not defined.' : noInv.length ? `The identity is $${w(o.id)}$, and no $b$ in $S$ gives $${w(noInv[0])} * b = b * ${w(noInv[0])} = ${w(o.id)}$.` : `The identity is $${w(o.id)}$, and for every $a$ in $S$ some $b$ in $S$ gives $a * b = b * a = ${w(o.id)}$.`
    const grpR = o.group ? 'It is closed and associative, has an identity, and every element has an inverse.' : o.assoc ? `The operation is not associative. ${aF}` : hasId ? `Not every element has an inverse. ${invR}` : 'There is no identity element.'
    const st = [
      ['The operation $*$ is associative.', !o.assoc, o.assoc ? aF : whyA],
      ['The operation $*$ is commutative.', !o.comm, cR],
      hasId || r.bool() ? ['$S$ has an identity element for $*$.', hasId, idR] : ['There is an element $e$ in $S$ with $a * e = e * a = a$ for every $a$ in $S$.', false, idR],
      r.bool() ? ['$(S, *)$ is a group.', o.group, grpR] : ['$(S, *)$ is a monoid but not a group.', !o.assoc && hasId && !o.group, o.group ? `It is a group. ${grpR}` : !o.assoc && hasId ? `It is associative with identity $${w(o.id)}$, so it is a monoid. ${invR}` : o.assoc ? `It is not a monoid, because $*$ is not associative. ${aF}` : 'It is not a monoid, because there is no identity element.'],
      ...(hasId ? [['Every element of $S$ has an inverse with respect to $*$.', o.inv.length === S.length, invR]] : []),
      ['For all $a, b, c$ in $S$, if $a * b = a * c$ then $b = c$.', S.every((a) => new Set(S.map((b) => op(a, b))).size === S.length), (() => { const a = S.find((x) => new Set(S.map((b) => op(x, b))).size < S.length); if (a === undefined) return 'In the operation table every row contains each element exactly once.'; for (const x of S) for (const y of S) if (x < y && op(a, x) === op(a, y)) return `$${w(a)} * ${w(x)} = ${w(a)} * ${w(y)} = ${w(op(a, x))}$, but $${w(x)} \\ne ${w(y)}$.` })()],
    ]
    const four = r.sample(st, 4)
    if (!four.some((x) => x[1])) throw new Error('redraw')
    return {
      t: `Let ${/^the|^\$/.test(setT) ? setT.replace(/^the set (\$S = [^$]*\$)$/, '$1') : setT}. Define a binary operation $*$ on $S$ by\n\n${opT}\n\nWhich of the following statements is/are TRUE?`,
      msq: four, ap: 'Test the axioms one at a time: associativity, commutativity, identity and inverses. One counterexample is enough to reject a property.', con: ['Group axioms', 'Identity and inverse', 'Associativity'],
      st: [['Associativity', o.assoc ? `It fails. ${aF}` : whyA], ['Commutativity', cR], ['Identity', idR], ['Inverses and conclusion', `${invR}\n\n${o.group ? `So $(S, *)$ is a${o.comm ? ' non-abelian' : 'n abelian'} group.` : `So $(S, *)$ is not a group.`}`]],
      ver: `All ${S.length ** 3} triples of elements were tested for associativity, and all pairs for the other properties.`,
    }
  },
})
pool({
  id: 'dm-pool-is-group', s, tp: 'groups', m: 1, w: 1.3, tpl: 'dm.algstruct', tags: ['group', 'monoid', 'binary-operation'], basis: ['cse-2009-cs-22', 'cse-2010-cs-4', 'cse-2025-1-cs-39'],
  stem: 'Which of the following is/are a group under the given operation?',
  idea: 'Check four things in this order: closure, associativity, identity, inverses. Most failures are an element without an inverse, or a product that leaves the set.',
  items: [
    ['The non-zero real numbers under multiplication', true, 'The identity is 1 and the inverse of $x$ is $1/x$.'],
    ['The non-zero integers under multiplication', false, 'The integer 2 has no integer inverse.'],
    ['The integers under subtraction', false, 'Subtraction is not associative: $(1 - 1) - 1 = -1$ but $1 - (1 - 1) = 1$.'],
    ['The even integers under addition', true, 'Sums and negatives of even integers are even, and 0 is even.'],
    ['The odd integers under addition', false, 'The sum of two odd integers is even, so the set is not closed.'],
    [R`The integers under $a * b = a + b - 1$`, true, 'It is associative, the identity is 1, and the inverse of $a$ is $2 - a$.'],
    [R`The set of all subsets of $\{1, 2, 3\}$ under symmetric difference`, true, 'The identity is the empty set, and every subset is its own inverse.'],
    [R`The set of all subsets of $\{1, 2, 3\}$ under union`, false, R`The identity is $\emptyset$, but no set $B$ gives $\{1\} \cup B = \emptyset$.`],
    [R`All $2 \times 2$ real matrices under matrix multiplication`, false, 'A matrix with determinant 0 has no inverse.'],
    [R`All $2 \times 2$ real matrices under matrix addition`, true, 'The identity is the zero matrix and the inverse of $A$ is $-A$.'],
    [R`All invertible $2 \times 2$ real matrices under matrix multiplication`, true, 'Products and inverses of invertible matrices are invertible. The group is not abelian, which is allowed.'],
    [R`All invertible $2 \times 2$ real matrices under matrix addition`, false, R`$I + (-I)$ is the zero matrix, which is not invertible, so the set is not closed.`],
    [R`All $2 \times 2$ real matrices with determinant 1 under matrix multiplication`, true, 'The determinant of a product is the product of the determinants, and an inverse also has determinant 1.'],
    [R`$\{1, 2, 3, 4, 5\}$ under multiplication modulo 6`, false, R`$2 \times 3 \bmod 6 = 0$, which is not in the set.`],
    [R`$\{1, 2, 3, 4, 5, 6\}$ under multiplication modulo 7`, true, 'Since 7 is prime, every non-zero residue has an inverse.'],
    [R`$\{1, 3, 5, 7\}$ under multiplication modulo 8`, true, R`These are the residues that have no common factor with 8. Each one is its own inverse.`],
    [R`$\{1, 3, 7, 9\}$ under multiplication modulo 10`, true, R`$3 \times 7 \bmod 10 = 1$ and $9 \times 9 \bmod 10 = 1$, and the set is closed.`],
    [R`$\{0, 1, 2, 3\}$ under multiplication modulo 4`, false, 'The identity is 1, and 0 has no inverse.'],
    ['All functions from a set of 3 elements to itself, under composition', false, 'A constant function is not a bijection, so it has no inverse.'],
    ['All bijections from a set of 4 elements to itself, under composition', true, 'The composition and the inverse of bijections are bijections.'],
    [R`All strings over $\{a, b\}$, with the empty string, under concatenation`, false, 'It is a monoid. The string $a$ has no inverse, because concatenation never makes a string shorter.'],
    [R`The complex numbers $\{1, -1, i, -i\}$ under multiplication`, true, 'The set is closed, and $i$ and $-i$ are inverses of each other.'],
    [R`The positive rational numbers under division`, false, R`Division is not associative: $(8 / 4) / 2 = 1$ but $8 / (4 / 2) = 4$.`],
  ],
})

/* ── First-order logic: formulas as trees, tested on every model of size 1 to 3 ── */
const All = (v, f) => ({ o: 'all', v, f })
const Ex = (v, f) => ({ o: 'ex', v, f })
const Pr = (p, ...a) => ({ o: 'p', p, a })
const Not = (f) => ({ o: 'not', f })
const And = (...g) => ({ o: 'and', g })
const Or = (...g) => ({ o: 'or', g })
const Imp = (...g) => ({ o: 'imp', g })
const Iff = (...g) => ({ o: 'iff', g })
const Eq = (...a) => ({ o: 'eq', a })
const Ne = (...a) => ({ o: 'ne', a })
const SYM = { and: R` \land `, or: R` \lor `, imp: R` \rightarrow `, iff: R` \leftrightarrow ` }
const tx = (f) => {
  if (f.o === 'all' || f.o === 'ex') return `\\${f.o === 'all' ? 'forall' : 'exists'} ${f.v}\\, ${f.f.g ? `(${tx(f.f)})` : tx(f.f)}`
  if (f.o === 'p') return `${f.p}(${f.a.join(', ')})`
  if (f.o === 'not') return `\\lnot ${f.f.g ? `(${tx(f.f)})` : tx(f.f)}`
  if (f.o === 'eq') return `${f.a[0]} = ${f.a[1]}`
  if (f.o === 'ne') return `${f.a[0]} \\ne ${f.a[1]}`
  return f.g.map((x) => (x.g || x.o === 'all' || x.o === 'ex' ? `(${tx(x)})` : tx(x))).join(SYM[f.o])
}
const D = (f) => `$${tx(f)}$`
/** Truth in a model { n, P }, where P[name] is a bit mask over the tuples. */
const ev = (f, M, e = {}) => {
  switch (f.o) {
    case 'all': for (let i = 0; i < M.n; i++) if (!ev(f.f, M, { ...e, [f.v]: i })) return false; return true
    case 'ex': for (let i = 0; i < M.n; i++) if (ev(f.f, M, { ...e, [f.v]: i })) return true; return false
    case 'p': return !!((M.P[f.p] >> f.a.reduce((x, v) => x * M.n + e[v], 0)) & 1)
    case 'not': return !ev(f.f, M, e)
    case 'and': return f.g.every((x) => ev(x, M, e))
    case 'or': return f.g.some((x) => ev(x, M, e))
    case 'imp': return !ev(f.g[0], M, e) || ev(f.g[1], M, e)
    case 'iff': return ev(f.g[0], M, e) === ev(f.g[1], M, e)
    case 'eq': return e[f.a[0]] === e[f.a[1]]
    default: return e[f.a[0]] !== e[f.a[1]]
  }
}
/** Predicates used in the formulas: { name: arity }. */
const sig = (fs, o = {}) => { for (const f of fs) { if (f.o === 'p') o[f.p] = f.a.length; sig([...(f.f ? [f.f] : []), ...(f.g ?? [])], o) } return o }
function* models(sg, sizes = [1, 2, 3]) {
  const ps = Object.keys(sg)
  for (const n of sizes) {
    const P = {}
    const go = function* (i) { if (i === ps.length) { yield { n, P }; return } for (let m = 0; m < 2 ** n ** sg[ps[i]]; m++) { P[ps[i]] = m; yield* go(i + 1) } }
    yield* go(0)
  }
}
const same = (f, g, sizes) => { for (const M of models(sig([f, g]), sizes)) if (ev(f, M) !== ev(g, M)) return false; return true }
const DOM = ['a', 'b', 'c']
/** First model where f is false, in words, or null when f holds in all of them. */
function counter(f) {
  const sg = sig([f])
  for (const M of models(sg)) if (!ev(f, M)) {
    const parts = Object.keys(sg).map((p) => { const t = range(0, M.n ** sg[p] - 1).filter((i) => (M.P[p] >> i) & 1).map((i) => (sg[p] === 1 ? DOM[i] : `(${DOM[Math.floor(i / M.n)]}, ${DOM[i % M.n]})`)); return `$${p}$ is true for ${t.length ? (t.length === M.n ** sg[p] ? 'everything' : `only $${t.join(', ')}$`) : 'nothing'}` })
    return `the domain $\\{${DOM.slice(0, M.n).join(', ')}\\}$ where ${andList(parts)}`
  }
  return null
}
const lazy = (fn) => { let v; return () => (v ??= fn()) }

const Rxy = (p = 'R') => Pr(p, 'x', 'y')
const Ryx = (p = 'R') => Pr(p, 'y', 'x')
// [formula with predicates P, Q (one place) and R (two places), proof idea when it is valid, null when it is not]
const VALID = (() => {
  const [p, q, r2] = [Pr('P', 'x'), Pr('Q', 'x'), Rxy()]
  const qy = Pr('Q', 'y')
  const py = Pr('P', 'y')
  return [
    [Imp(Ex('y', All('x', r2)), All('x', Ex('y', r2))), 'One fixed $y$ works for all $x$, so every $x$ has some $y$, namely that one.'],
    [Imp(All('x', Ex('y', r2)), Ex('y', All('x', r2))), null, 'The $y$ may be different for different $x$.'],
    [Imp(All('x', All('y', r2)), All('x', Pr('R', 'x', 'x'))), 'Take $y$ equal to $x$ in the left side.'],
    [Imp(All('x', Pr('R', 'x', 'x')), All('x', Ex('y', r2))), 'For every $x$, choose $y = x$.'],
    [Imp(All('x', Ex('y', r2)), Ex('x', Pr('R', 'x', 'x'))), null, 'The $y$ that is related to $x$ need not be $x$ itself.'],
    [Imp(Ex('x', All('y', r2)), Ex('x', Pr('R', 'x', 'x'))), 'If $x$ is related to every $y$, it is related to itself.'],
    [Imp(Ex('x', Ex('y', r2)), Ex('y', Ex('x', r2))), 'Two existential quantifiers next to each other can be swapped.'],
    [Imp(All('x', All('y', r2)), All('y', All('x', r2))), 'Two universal quantifiers next to each other can be swapped.'],
    [Imp(Ex('x', Ex('y', r2)), Ex('x', Pr('R', 'x', 'x'))), null, 'The two variables on the left may stand for different elements.'],
    [Imp(All('x', Or(p, q)), Or(All('x', p), All('x', q))), null, 'Some elements may satisfy only $P$ and others only $Q$.'],
    [Imp(Or(All('x', p), All('x', q)), All('x', Or(p, q))), 'Whichever part is true for all $x$ makes the disjunction true for all $x$.'],
    [Imp(Ex('x', And(p, q)), And(Ex('x', p), Ex('x', q))), 'The element that satisfies both serves for each part.'],
    [Imp(And(Ex('x', p), Ex('x', q)), Ex('x', And(p, q))), null, 'The two parts may be satisfied by different elements.'],
    [Imp(All('x', Imp(p, q)), Imp(All('x', p), All('x', q))), 'If every $x$ satisfies $P$, then the left side gives $Q$ for every $x$.'],
    [Imp(Imp(All('x', p), All('x', q)), All('x', Imp(p, q))), null, 'The left side is true as soon as one element fails $P$.'],
    [Imp(All('x', Imp(p, q)), Imp(Ex('x', p), Ex('x', q))), 'The element that satisfies $P$ also satisfies $Q$.'],
    [Imp(Imp(Ex('x', p), Ex('x', q)), All('x', Imp(p, q))), null, 'The element that satisfies $Q$ may be different from the one that satisfies $P$.'],
    [Imp(Imp(Ex('x', p), All('x', q)), All('x', Imp(p, q))), 'If some $x$ satisfies $P$, then the left side gives $Q$ for all elements, so also for that $x$.'],
    [Ex('x', Imp(p, All('y', py))), 'If all elements satisfy $P$, any $x$ works. If not, choose an $x$ that fails $P$, and the implication is true.'],
    [Ex('x', All('y', Imp(py, p))), 'If some element satisfies $P$, choose it as $x$. If none does, every implication is true.'],
    [All('x', Imp(p, All('y', py))), null, 'One element that satisfies $P$ does not force the others to do so.'],
    [Imp(All('x', Ex('y', Or(p, qy))), Or(All('x', p), Ex('y', qy))), 'If no element satisfies $Q$, the left side makes $P$ true for every $x$.'],
    [Imp(Ex('x', Ex('y', And(p, qy))), Ex('x', And(p, q))), null, 'The left side allows two different elements.'],
    [Imp(Ex('x', All('y', Imp(p, qy))), Imp(All('x', p), All('y', qy))), 'If all satisfy $P$, then the chosen $x$ satisfies $P$ too, and so every $y$ satisfies $Q$.'],
    [Imp(All('x', Ex('y', Imp(p, qy))), Imp(Ex('x', p), Ex('y', qy))), 'Take an $x$ that satisfies $P$. The left side gives a $y$ that satisfies $Q$.'],
    [Imp(Not(All('x', Ex('y', r2))), Ex('x', All('y', Not(r2)))), 'Moving the negation inside changes each quantifier into the other one.'],
    [Imp(Not(Ex('x', All('y', r2))), All('x', All('y', Not(r2)))), null, 'The left side only says that every $x$ misses some $y$.'],
    [Imp(All('x', Ex('y', Not(r2))), Not(Ex('x', All('y', r2)))), 'If every $x$ misses some $y$, no $x$ is related to all $y$.'],
    [Iff(Ex('x', Or(p, q)), Or(Ex('x', p), Ex('x', q))), 'An existential quantifier distributes over $\\lor$ in both directions.'],
    [Iff(All('x', And(p, q)), And(All('x', p), All('x', q))), 'A universal quantifier distributes over $\\land$ in both directions.'],
    [Iff(Ex('x', Imp(p, q)), Imp(All('x', p), Ex('x', q))), 'The left side is $\\exists x\\,(\\lnot P(x) \\lor Q(x))$, which is $\\lnot\\forall x\\,P(x) \\lor \\exists x\\,Q(x)$.'],
    [Iff(All('x', Ex('y', And(p, qy))), And(All('x', p), Ex('y', qy))), 'The part with $x$ does not depend on $y$, so the quantifiers separate.'],
    [Imp(All('x', Ex('y', r2)), All('y', Ex('x', r2))), null, 'The first says every $x$ has a partner on the right. The second says every $y$ has a partner on the left.'],
    [Imp(Ex('x', All('y', r2)), All('y', Ex('x', r2))), 'The $x$ that is related to every $y$ serves for each $y$.'],
  ]
})()
const renamer = (r) => ({ m: r.pick([{ P: 'P', Q: 'Q', R: 'R' }, { P: 'A', Q: 'B', R: 'L' }, { P: 'F', Q: 'G', R: 'H' }, { P: 'S', Q: 'T', R: 'K' }]) })
const ren = (f, m) => (f.o === 'p' ? { ...f, p: m[f.p] } : f.f ? { ...f, f: ren(f.f, m) } : f.g ? { ...f, g: f.g.map((x) => ren(x, m)) } : f)
const renText = (t, m) => t.replace(/\$[^$]*\$/g, (x) => x.replace(/\b[PQR]\b/g, (c) => m[c]))
const checkedValid = lazy(() => VALID.map(([f, why, trap]) => { const c = counter(f); must(!c === !!why, tx(f)); return [f, why, trap] }))
F({
  id: 'dm-fol-valid', s, tp: 'logic', m: 1, w: 1.4, tpl: 'dm.folvalid', tags: ['first-order-logic', 'validity', 'quantifiers'], basis: ['cse-2017-1-cs-2', 'cse-2020-cs-39', 'cse-2023-cs-16', 'cse-2009-cs-26'],
  gen(r) {
    const { m } = renamer(r)
    const bank = checkedValid().map(([f, why, trap]) => { const g = ren(f, m); return why ? [D(g), true, `Valid. ${renText(why, m)}`] : [D(g), false, `Not valid. ${renText(trap, m)} It is false in ${counter(g)}.`] })
    const good = bank.filter((x) => x[1])
    const bad = bank.filter((x) => !x[1])
    const pre = `Here $${m.P}$ and $${m.Q}$ are predicates with one argument, $${m.R}$ is a predicate with two arguments, and domains are non-empty.`
    const st = (xs) => [['Method', 'Read each formula as a promise about every domain. For a valid one, find a short argument. For the others, look for a domain with one or two elements that makes the left side true and the right side false.'], ['Test the formulas', xs.map((x) => `- ${x[0]}: ${x[2]}`).join('\n')]]
    const base = { ap: 'A formula is valid when it is true in every domain and for every meaning of the predicates. Look for a small counterexample first.', con: ['Validity', 'Order of quantifiers', 'Counter-model'], ver: 'Each formula was evaluated in every model with 1, 2 or 3 elements.' }
    const kind = r.int(0, 2)
    if (!kind) { const nT = r.int(1, 3); const xs = r.shuffle([...r.sample(good, nT), ...r.sample(bad, 4 - nT)]); return { ...base, t: `Which of the following first-order formulas is/are valid? ${pre}`, msq: xs, st: st(xs) } }
    const [c, w] = kind === 1 ? [r.pick(good), r.sample(bad, 3)] : [r.pick(bad), r.sample(good, 3)]
    return { ...base, t: `Which one of the following first-order formulas is ${kind === 1 ? 'valid' : 'NOT valid'}? ${pre}`, mcq: { c: [c[0], c[2]], w: w.map((x) => [x[0], x[2]]) }, st: st(r.shuffle([c, ...w])) }
  },
})
// [formula, formula, why the first implies the second or null, why the second implies the first or null]
const PAIRS = (() => {
  const [p, q, r2] = [Pr('P', 'x'), Pr('Q', 'x'), Rxy()]
  const qy = Pr('Q', 'y')
  return [
    [Ex('x', All('y', r2)), All('y', Ex('x', r2)), 'The one $x$ that is related to every $y$ serves for each $y$.', null],
    [All('x', Ex('y', r2)), All('y', Ex('x', r2)), null, null],
    [Ex('x', All('y', r2)), Ex('y', All('x', r2)), null, null],
    [Ex('x', All('y', r2)), Ex('x', Pr('R', 'x', 'x')), 'That $x$ is related to every element, so also to itself.', null],
    [All('x', Ex('y', r2)), Ex('x', Pr('R', 'x', 'x')), null, null],
    [All('x', Pr('R', 'x', 'x')), All('x', Ex('y', r2)), 'For each $x$ choose $y = x$.', null],
    [All('x', Or(p, q)), Or(All('x', p), All('x', q)), null, 'If one predicate holds for all $x$, the disjunction holds for all $x$.'],
    [Ex('x', And(p, q)), And(Ex('x', p), Ex('x', q)), 'The common element serves for both parts.', null],
    [All('x', Imp(p, q)), Imp(All('x', p), All('x', q)), 'If all satisfy $P$, then all satisfy $Q$.', null],
    [All('x', Imp(p, q)), Imp(Ex('x', p), Ex('x', q)), 'The element that satisfies $P$ also satisfies $Q$.', null],
    [All('x', All('y', Imp(p, qy))), Imp(Ex('x', p), All('y', qy)), 'If some $x$ satisfies $P$, the given formula gives $Q$ for every $y$.', 'If $P$ holds for the given $x$, the left side of the implication is true, so $Q$ holds for every $y$.'],
    [Ex('x', Ex('y', Imp(p, qy))), Imp(All('x', p), Ex('y', qy)), 'If all satisfy $P$, the chosen $x$ satisfies $P$, so the chosen $y$ satisfies $Q$.', 'Either some $x$ fails $P$, which makes the implication true, or some $y$ satisfies $Q$.'],
    [All('x', Ex('y', Or(p, qy))), Or(All('x', p), Ex('y', qy)), 'If no $y$ satisfies $Q$, then every $x$ must satisfy $P$.', 'If all $x$ satisfy $P$, or some $y$ satisfies $Q$, a $y$ can be chosen for each $x$.'],
    [All('x', Ex('y', And(p, qy))), Ex('y', All('x', And(p, qy))), 'The value of $y$ does not have to depend on $x$: any element that satisfies $Q$ serves for all $x$.', 'One $y$ that works for all $x$ is a $y$ for each $x$.'],
    [Ex('x', Imp(p, q)), Imp(Ex('x', p), Ex('x', q)), null, 'If no element satisfies $P$, any $x$ makes the implication true. Otherwise some $x$ satisfies $Q$, and that $x$ works.'],
    [Not(Ex('x', All('y', r2))), All('x', Ex('y', Not(r2))), 'Move the negation inside: each quantifier changes.', 'It is the same step in the other direction.'],
    [Not(All('x', Ex('y', r2))), All('x', Ex('y', Not(r2))), null, null],
    [All('x', Iff(p, q)), Iff(All('x', p), All('x', q)), 'If $P$ and $Q$ agree on every element, they hold for all elements together or not at all.', null],
    [All('x', Or(p, q)), Or(All('x', p), Ex('x', q)), 'If no element satisfies $Q$, every element must satisfy $P$.', null],
    [Ex('x', All('y', Imp(p, qy))), All('y', Ex('x', Imp(p, qy))), 'The same $x$ serves for every $y$.', 'If some element fails $P$, take it as $x$. Otherwise the given formula makes $Q$ true for every $y$.'],
  ]
})()
const checkedPairs = lazy(() => PAIRS.map((x) => { must(!counter(Imp(x[0], x[1])) === !!x[2] && !counter(Imp(x[1], x[0])) === !!x[3], tx(And(x[0], x[1]))); return x }))
F({
  id: 'dm-fol-implies', s, tp: 'logic', m: 2, w: 1.4, lv: 3, tpl: 'dm.folvalid', tags: ['first-order-logic', 'implication', 'quantifiers', 'equivalence'], basis: ['cse-2009-cs-26', 'cse-2013-cs-47', 'cse-2016-2-cs-27', 'cse-2025-2-cs-5'],
  gen(r) {
    const { m } = renamer(r)
    let [a, b, ab, ba] = r.pick(checkedPairs())
    if (r.bool()) [a, b, ab, ba] = [b, a, ba, ab]
    ;[a, b] = [ren(a, m), ren(b, m)]
    const u = Object.keys(sig([a, b]))
    const O = (x, y) => (x && y ? '$S_1$ and $S_2$ are logically equivalent' : x ? '$S_1$ logically implies $S_2$, but $S_2$ does not logically imply $S_1$' : y ? '$S_2$ logically implies $S_1$, but $S_1$ does not logically imply $S_2$' : 'Neither of $S_1$ and $S_2$ logically implies the other')
    const why = (x, i, j, F1, F2) => (x ? `$S_${i}$ implies $S_${j}$. ${renText(x, m)}` : `$S_${i}$ does not imply $S_${j}$: $S_${i}$ is true and $S_${j}$ is false in ${counter(Imp(F1, F2))}.`)
    const [w1, w2] = [why(ab, 1, 2, a, b), why(ba, 2, 1, b, a)]
    const fix = (x, y) => (!!ab !== x ? w1 : w2)
    return {
      t: `Consider the following two first-order formulas, where ${andList(u.map((x) => `$${x}$`))} ${u.length > 1 ? 'are predicates' : 'is a predicate'} and the domain is non-empty.\n\n$S_1$: ${D(a)}\n\n$S_2$: ${D(b)}\n\nWhich one of the following statements is TRUE?`,
      mcq: { c: [O(ab, ba), `${w1} ${w2}`], w: r.shuffle([[true, true], [true, false], [false, true], [false, false]].filter(([x, y]) => x !== !!ab || y !== !!ba)).map(([x, y]) => [O(x, y), fix(x, y)]) },
      ap: 'Treat the two directions as two separate questions. For each one, give a short argument or a small domain that breaks it.', con: ['Logical implication', 'Quantifier order', 'Counter-model'],
      st: [['Does $S_1$ imply $S_2$?', w1], ['Does $S_2$ imply $S_1$?', w2], ['Combine', `${O(ab, ba)}.`]],
      ver: 'Both formulas were evaluated in every model with 1, 2 or 3 elements.', pit: R`$\exists y\, \forall x$ asks for one $y$ that works for all $x$. $\forall x\, \exists y$ allows a different $y$ for each $x$.`,
    }
  },
})

/* ── English to first-order logic ── */
// How many elements satisfy W: [phrase id, correct forms, wrong forms with the reason]
const COUNTF = {
  one: { n: (c) => c === 1, right: (W) => [[Ex('x', And(W('x'), All('y', Imp(W('y'), Eq('y', 'x')))))], [Ex('x', All('y', Iff(W('y'), Eq('y', 'x'))))]],
    wrong: (W) => [[All('x', All('y', Imp(And(W('x'), W('y')), Eq('x', 'y')))), 'It says "at most one", so it is also true when there is none.'], [Ex('x', All('y', Imp(W('y'), Eq('y', 'x')))), 'It is also true when there is none: then the implication is true for every $y$.'], [Ex('x', W('x')), 'It says "at least one".'], [Ex('x', And(W('x'), Ex('y', And(W('y'), Ne('y', 'x'))))), 'It says "at least two".'], [Ex('x', And(W('x'), All('y', Imp(Ne('y', 'x'), W('y'))))), 'It says that every element qualifies.']] },
  most1: { n: (c) => c <= 1, right: (W) => [[All('x', All('y', Imp(And(W('x'), W('y')), Eq('x', 'y'))))], [Not(Ex('x', Ex('y', And(W('x'), W('y'), Ne('x', 'y')))))]],
    wrong: (W) => [[Ex('x', And(W('x'), All('y', Imp(W('y'), Eq('y', 'x'))))), 'It says "exactly one", so it is false when there is none.'], [Ex('x', Ex('y', And(W('x'), W('y'), Eq('x', 'y')))), 'It says only that at least one exists.'], [All('x', All('y', Imp(Ne('x', 'y'), And(Not(W('x')), Not(W('y')))))), 'For a domain with two or more elements it says that there is none.'], [Ex('x', Ex('y', And(W('x'), W('y'), Ne('x', 'y')))), 'It says "at least two", which is the opposite.'], [Not(Ex('x', W('x'))), 'It says that there is none, so it is false when there is exactly one.']] },
  two: { n: (c) => c === 2, right: (W) => [[Ex('x', Ex('y', And(Ne('x', 'y'), W('x'), W('y'), All('z', Imp(W('z'), Or(Eq('z', 'x'), Eq('z', 'y')))))))], [Ex('x', Ex('y', And(Ne('x', 'y'), All('z', Iff(W('z'), Or(Eq('z', 'x'), Eq('z', 'y')))))))]],
    wrong: (W) => [[Ex('x', Ex('y', And(Ne('x', 'y'), W('x'), W('y')))), 'It says "at least two". Nothing stops a third one.'], [Ex('x', Ex('y', And(W('x'), W('y'), All('z', Imp(W('z'), Or(Eq('z', 'x'), Eq('z', 'y'))))))), R`The condition $x \ne y$ is missing, so it is also true when there is exactly one.`], [Ex('x', Ex('y', And(Ne('x', 'y'), All('z', Imp(W('z'), Or(Eq('z', 'x'), Eq('z', 'y'))))))), 'It does not say that $x$ and $y$ qualify, so it is also true when there is none or one.'], [All('x', All('y', All('z', Imp(And(W('x'), W('y'), W('z')), Or(Eq('x', 'y'), Eq('y', 'z'), Eq('x', 'z')))))), 'It says "at most two".']] },
  least2: { n: (c) => c >= 2, right: (W) => [[Ex('x', Ex('y', And(W('x'), W('y'), Ne('x', 'y'))))], [Not(All('x', All('y', Imp(And(W('x'), W('y')), Eq('x', 'y')))))]],
    wrong: (W) => [[Ex('x', Ex('y', And(W('x'), W('y')))), 'The variables $x$ and $y$ may stand for the same element, so it says "at least one".'], [All('x', All('y', Imp(And(W('x'), W('y')), Ne('x', 'y')))), 'Taking $x = y$ shows that it says that there is none.'], [Ex('x', Ex('y', And(Ne('x', 'y'), All('z', Iff(W('z'), Or(Eq('z', 'x'), Eq('z', 'y'))))))), 'It says "exactly two", so it is false when there are three.'], [Ex('x', Ex('y', And(Ne('x', 'y'), Or(W('x'), W('y'))))), 'Only one of the two has to qualify.']] },
  most2: { n: (c) => c <= 2, right: (W) => [[All('x', All('y', All('z', Imp(And(W('x'), W('y'), W('z')), Or(Eq('x', 'y'), Eq('y', 'z'), Eq('x', 'z'))))))]],
    wrong: (W) => [[Ex('x', Ex('y', And(Ne('x', 'y'), W('x'), W('y'), All('z', Imp(W('z'), Or(Eq('z', 'x'), Eq('z', 'y'))))))), 'It says "exactly two", so it is false when there is none or one.'], [Ex('x', Ex('y', And(W('x'), W('y')))), 'It says "at least one".'], [All('x', All('y', Imp(And(W('x'), W('y')), Eq('x', 'y')))), 'It says "at most one".'], [All('x', All('y', All('z', Imp(And(W('x'), W('y'), W('z')), And(Eq('x', 'y'), Eq('y', 'z')))))), 'All three variables must be equal, so it says "at most one".']] },
}
const PHR = { one: 'Exactly one', most1: 'At most one', two: 'Exactly two', least2: 'At least two', most2: 'At most two' }
F({
  id: 'dm-fol-how-many', s, tp: 'logic', m: 2, w: 1.5, lv: 3, tpl: 'dm.foltrans', tags: ['translation', 'first-order-logic', 'quantifiers'], basis: ['cse-2025-1-cs-38', 'cse-2014-3-cs-53', 'cse-2019-cs-35', 'cse-2013-cs-27'],
  gen(r) {
    const q = r.pick(Object.keys(COUNTF))
    const pl = (one, many) => (/One$|one$/.test(PHR[q]) ? one : many)
    const V = r.pick([
      () => { const [thing, st1, stm, P, dom] = r.pick([['server', 'is idle', 'are idle', 'I', 'servers'], ['process', 'is blocked', 'are blocked', 'B', 'processes'], ['student', 'has passed', 'have passed', 'P', 'students'], ['router', 'has failed', 'have failed', 'F', 'routers'], ['page', 'is dirty', 'are dirty', 'D', 'pages']]); const S = P; return { one: true, W: (v) => Pr(S, v), t: `${PHR[q]} ${pl(thing, dom)} ${pl(st1, stm)}.`, key: `Let $${S}(x)$ mean "$x$ ${st1}". The domain is the set of all ${dom}.`, sizes: [2, 3, 4] } },
      () => { const [thing, many, st1, stm, A, B, dom] = r.pick([['student', 'students', 'is absent', 'are absent', 'S', 'A', 'all people in a college'], ['file', 'files', 'is locked', 'are locked', 'F', 'L', 'all objects on a disk'], ['process', 'processes', 'is waiting', 'are waiting', 'P', 'W', 'all objects in an operating system'], ['router', 'routers', 'is faulty', 'are faulty', 'R', 'F', 'all devices in a network']]); return { W: (v) => And(Pr(A, v), Pr(B, v)), t: `${PHR[q]} ${pl(thing, many)} ${pl(st1, stm)}.`, key: `Let $${A}(x)$ mean "$x$ is a ${thing}" and $${B}(x)$ mean "$x$ ${st1}". The domain is ${dom}.`, sizes: [2, 3] } },
      () => { const [verb, dom, subj, Q] = r.pick([['calls', 'functions of a program', 'Every function', 'C'], ['follows', 'users of a site', 'Every user', 'F'], ['trusts', 'hosts of a network', 'Every host', 'T']]); return { pre: true, W: (v) => Pr(Q, 'w', v), t: `${subj} ${verb} ${PHR[q].toLowerCase()} ${pl(dom.split(' ')[0].replace(/s$/, ''), dom.split(' ')[0])} (a ${dom.split(' ')[0].replace(/s$/, '')} may ${verb.replace(/s$/, '')} itself).`, key: `Let $${Q}(x, y)$ mean "$x$ ${verb} $y$". The domain is the set of all ${dom}.`, sizes: [2, 3] } },
    ])()
    const wrapF = (f) => (V.pre ? All('w', f) : f)
    const flat = (f) => (f.g ? { ...f, g: f.g.map(flat).flatMap((x) => (f.o === 'and' && x.o === 'and' ? x.g : [x])) } : f.f ? { ...f, f: flat(f.f) } : f)
    const T1 = COUNTF[q]
    const make = (f) => flat(wrapF(f))
    const c = make(r.pick(T1.right(V.W))[0])
    // Meaning by direct counting, independent of the formula.
    const probe = sig([c])
    const truth = (M) => { const cnt = (w) => range(0, M.n - 1).filter((v) => ev(V.W('v'), M, { v, w })).length; return V.pre ? range(0, M.n - 1).every((w) => T1.n(cnt(w))) : T1.n(cnt(0)) }
    const agrees = (f) => { for (const M of models(probe, V.sizes)) if (ev(f, M) !== truth(M)) return false; return true }
    must(agrees(c), tx(c))
    const wrong = T1.wrong(V.W).map(([f, y]) => [make(f), V.pre ? y.replace(/^It says that there is/, 'For each $w$ it says that there is') : y])
    for (const [f] of wrong) must(!agrees(f), `should be wrong ${tx(f)}`)
    const w = r.shuffle(wrong).slice(0, 3)
    const what = { one: 'One element must qualify, and every element that qualifies must be equal to it.', most1: 'Any two elements that qualify must be the same element. Nothing says that one exists.', two: 'Two different elements must qualify, and every element that qualifies must be one of these two.', least2: 'Two different elements must qualify. A third one is allowed.', most2: 'Among any three elements that qualify, two must be equal. Nothing says that one exists.' }[q]
    return {
      t: `${V.key} Which one of the following first-order formulas correctly expresses the statement "${V.t.replace(/\.$/, '')}"?`,
      mcq: { c: [D(c), what], w: w.map(([f, y]) => [D(f), y]) },
      ap: 'Split the number into two parts: "at least" needs different elements that exist, and "at most" says that all elements that qualify are among them.', con: ['Counting with quantifiers', 'Equality in first-order logic', 'Translation'],
      st: [['Write the meaning', `${what}${V.pre ? ' This must hold for every $w$, so the formula starts with $\\forall w$.' : ''}`], ['Match it with a formula', `${D(c)} says exactly this.`], ['Reject the others', w.map(([f, y]) => `- ${D(f)}: ${y}`).join('\n')]],
      pit: 'Different variable names do not mean different elements. The formula must say so with $\\ne$.', ver: `The formulas were compared with direct counting in every model with ${V.sizes.join(', ').replace(/, (\d)$/, ' or $1')} elements.`,
    }
  },
})
const SAY = [
  { t: 'Only administrators can delete records', k: ['A(x)', '$x$ is an administrator', 'D(x)', '$x$ can delete records'], f: 'only' },
  { t: 'Only registered students can borrow books', k: ['A(x)', '$x$ is a registered student', 'D(x)', '$x$ can borrow books'], f: 'only' },
  { t: 'No one who is not a kernel process can access the device', k: ['A(x)', '$x$ is a kernel process', 'D(x)', '$x$ can access the device'], f: 'only' },
  { t: 'Not every router is a gateway', k: ['A(x)', '$x$ is a router', 'D(x)', '$x$ is a gateway'], f: 'notall' },
  { t: 'Not all compilers are cross-compilers', k: ['A(x)', '$x$ is a compiler', 'D(x)', '$x$ is a cross-compiler'], f: 'notall' },
  { t: 'No heap is a binary search tree', k: ['A(x)', '$x$ is a heap', 'D(x)', '$x$ is a binary search tree'], f: 'none' },
  { t: 'None of the interns has a badge', k: ['A(x)', '$x$ is an intern', 'D(x)', '$x$ has a badge'], f: 'none' },
  { t: 'Every sensor is active', k: ['A(x)', '$x$ is a sensor', 'D(x)', '$x$ is active'], f: 'all' },
  { t: 'All interrupts are masked', k: ['A(x)', '$x$ is an interrupt', 'D(x)', '$x$ is masked'], f: 'all' },
  { t: 'Some threads are detached', k: ['A(x)', '$x$ is a thread', 'D(x)', '$x$ is detached'], f: 'some' },
  { t: 'There is a user who follows every user', k: ['F(x, y)', '$x$ follows $y$'], f: 'rel1' },
  { t: 'Every user is followed by some user', k: ['F(x, y)', '$x$ follows $y$'], f: 'rel2' },
  { t: 'There is a host that trusts no host other than itself, and it does trust itself', k: ['F(x, y)', '$x$ trusts $y$'], f: 'rel3' },
  { t: 'No user follows every user', k: ['F(x, y)', '$x$ follows $y$'], f: 'rel4' },
]
const SAYF = (() => {
  const [a, d, f, g] = [Pr('A', 'x'), Pr('D', 'x'), Pr('F', 'x', 'y'), Pr('F', 'y', 'x')]
  const one = [[All('x', Imp(d, a)), 'whatever satisfies $D$ satisfies $A$'], [All('x', Imp(Not(a), Not(d))), 'whatever fails $A$ fails $D$, the contrapositive of $D \\rightarrow A$'], [Not(Ex('x', And(d, Not(a)))), 'nothing satisfies $D$ and fails $A$'], [All('x', Imp(a, d)), 'everything with $A$ has $D$'], [All('x', Imp(Not(d), Not(a))), 'whatever fails $D$ fails $A$, the contrapositive of $A \\rightarrow D$'], [Not(Ex('x', And(a, Not(d)))), 'nothing satisfies $A$ and fails $D$'], [Ex('x', And(a, Not(d))), 'something satisfies $A$ and fails $D$'], [Not(All('x', Imp(a, d))), 'at least one element with $A$ does not have $D$'], [Ex('x', Imp(a, Not(d))), 'some element fails $A$ or fails $D$. An element outside $A$ already makes this true'], [Ex('x', And(a, d)), 'something satisfies both'], [Not(All('x', Imp(a, Not(d)))), 'at least one element satisfies both'], [Ex('x', Imp(a, d)), 'some element fails $A$ or satisfies $D$. An element outside $A$ already makes this true'], [All('x', And(a, d)), 'every element of the domain satisfies both'], [All('x', Imp(a, Not(d))), 'whatever satisfies $A$ fails $D$'], [Not(Ex('x', And(a, d))), 'nothing satisfies both'], [All('x', Or(Not(a), Not(d))), 'every element fails $A$ or fails $D$'], [All('x', Not(d)), 'nothing in the domain satisfies $D$']]
  const two = [[Ex('x', All('y', f)), 'one $x$ is related to every $y$'], [Not(All('x', Ex('y', Not(f)))), 'it is not the case that every $x$ misses some $y$'], [All('y', Ex('x', f)), 'for every $y$ there is an $x$, possibly a different one each time'], [All('x', Ex('y', g)), 'for every $x$ some $y$ is related to it'], [Ex('y', All('x', f)), 'one $y$ is on the right side for every $x$'], [Not(Ex('y', All('x', Not(f)))), 'no $y$ is missed by every $x$'], [All('x', Ex('y', f)), 'every $x$ is related to at least one $y$'], [Not(Ex('x', All('y', f))), 'no $x$ is related to all $y$'], [All('x', Ex('y', Not(f))), 'every $x$ misses at least one $y$'], [All('x', All('y', Not(f))), 'nothing is related to anything'], [Ex('x', Ex('y', Not(f))), 'at least one pair is not related'], [Ex('x', All('y', Iff(f, Eq('x', 'y')))), 'some $x$ is related to itself and to nothing else'], [Ex('x', And(Pr('F', 'x', 'x'), All('y', Imp(f, Eq('y', 'x'))))), 'some $x$ is related to itself, and every $y$ it is related to is $x$'], [Ex('x', All('y', Imp(f, Eq('x', 'y')))), 'some $x$ is related to nothing else. It may be related to nothing at all'], [Ex('x', All('y', Imp(Eq('x', 'y'), f))), 'some $x$ is related to itself. Other relations of $x$ are not excluded']]
  const M = (m, how) => (fn) => range(0, m.n - 1)[how](fn)
  const has = (m, P, i) => (m.P[P] >> i) & 1
  const rel = (m, i, j) => (m.P.F >> (i * m.n + j)) & 1
  return { one, two, sem: {
    only: [one, (m) => M(m, 'every')((i) => !has(m, 'D', i) || has(m, 'A', i))], notall: [one, (m) => M(m, 'some')((i) => has(m, 'A', i) && !has(m, 'D', i))], none: [one, (m) => !M(m, 'some')((i) => has(m, 'A', i) && has(m, 'D', i))],
    all: [one, (m) => M(m, 'every')((i) => !has(m, 'A', i) || has(m, 'D', i))], some: [one, (m) => M(m, 'some')((i) => has(m, 'A', i) && has(m, 'D', i))],
    rel1: [two, (m) => M(m, 'some')((i) => range(0, m.n - 1).every((j) => rel(m, i, j)))], rel2: [two, (m) => M(m, 'every')((j) => range(0, m.n - 1).some((i) => rel(m, i, j)))],
    rel3: [two, (m) => M(m, 'some')((i) => range(0, m.n - 1).every((j) => !!rel(m, i, j) === (i === j)))], rel4: [two, (m) => M(m, 'every')((i) => !range(0, m.n - 1).every((j) => rel(m, i, j)))],
  } }
})()
F({
  id: 'dm-fol-only', s, tp: 'logic', m: 1, w: 1.3, tpl: 'dm.foltrans', tags: ['translation', 'first-order-logic', 'negation'], basis: ['cse-2026-2-cs-1', 'cse-2014-1-cs-1', 'cse-2012-cs-13', 'cse-2010-cs-30'],
  gen(r) {
    const x = r.pick(SAY)
    const [bank, truth] = SAYF.sem[x.f]
    // F(x, y) or A(x), D(x) under new letters
    const mp = x.k.length === 2 ? { F: r.pick(['F', 'R', 'G']) } : (([a, d]) => ({ A: a, D: d }))(r.pick([['A', 'D'], ['P', 'Q'], ['S', 'T'], ['G', 'H']]))
    const tt = (t) => t.replace(/\$[^$]*\$/g, (z) => z.replace(/\b[ADF]\b/g, (c) => mp[c]))
    const cls = bank.map(([f, m]) => { let ok = true; for (const M of models(x.k.length === 2 ? { F: 2 } : { A: 1, D: 1 })) if (ev(f, M) !== !!truth(M)) { ok = false; break } return [D(ren(f, mp)), ok, `It says that ${tt(m)}. This is ${ok ? 'the same as' : 'not the same as'} the given statement.`] })
    const [good, bad] = [cls.filter((z) => z[1]), cls.filter((z) => !z[1])]
    must(good.length >= 1 && bad.length >= 3, x.t)
    const nT = Math.min(good.length, r.int(1, 3))
    const four = r.shuffle([...r.sample(good, nT), ...r.sample(bad, 4 - nT)])
    const g0 = r.pick(good)
    const key = x.k.length === 2 ? `Let $${mp.F}(x, y)$ mean "${x.k[1]}".` : `Let $${mp.A}(x)$ mean "${x.k[1]}" and $${mp.D}(x)$ mean "${x.k[3]}".`
    const hint = { only: `"Only $${mp.A}$ are $${mp.D}$" means that being $${mp.D}$ requires being $${mp.A}$. It does not promise that every $${mp.A}$ is $${mp.D}$.`, notall: `"Not every" denies a universal statement, so there is at least one element with $${mp.A}$ and without $${mp.D}$.`, none: `No element has both properties. So whatever has $${mp.A}$ lacks $${mp.D}$.`, all: `A universal statement about a group uses an implication: if $x$ is in the group, then $x$ has the property.`, some: `"Some" means that at least one element has both properties. It uses $\\land$, not $\\rightarrow$.`, rel1: 'One and the same $x$ must work for every $y$, so $\\exists x$ comes before $\\forall y$.', rel2: 'For every user there must be a follower, and it may be a different one each time.', rel3: 'The set of elements related to this $x$ is exactly $\\{x\\}$.', rel4: 'Deny "some $x$ is related to all $y$": every $x$ misses at least one $y$.' }[x.f]
    return {
      t: `${key} The domain is ${x.k.length === 2 ? `the set of all ${/host/.test(x.t) ? 'hosts' : 'users'}` : 'the set of all objects under discussion, and it is not empty'}. Which of the following first-order formulas is/are correct translations of the statement "${x.t}"?`,
      msq: four, ap: 'Write the statement as "if … then …" or "there is … such that …", then compare each option with it. Remember the contrapositive and the rules for moving a negation inside.', con: ['Translation to logic', 'Contrapositive', 'Negating quantifiers'],
      st: [['Meaning of the sentence', hint], ['One correct form', g0[0]], ['Compare the options', four.map((z) => `- ${z[0]}: ${z[2]}`).join('\n')]],
      ver: 'Each formula was compared with the meaning of the sentence in every model with 1, 2 or 3 elements.',
    }
  },
})

/* ── Functions ── */
const FN = (() => {
  const inj = (f) => new Set(f).size === f.length
  const sur = (f, n) => new Set(f).size === n
  const items = [
    ['If $g \\circ f$ is one-to-one, then $f$ is one-to-one.', true, 'If $f(x) = f(y)$, then $g(f(x)) = g(f(y))$, so $x = y$.', (f, g, h) => !inj(h) || inj(f)],
    ['If $g \\circ f$ is one-to-one, then $g$ is one-to-one.', false, '$g$ may repeat values on elements of $B$ that $f$ never reaches.', (f, g, h) => !inj(h) || inj(g)],
    ['If $g \\circ f$ is onto, then $g$ is onto.', true, 'Every element of $C$ is $g(f(x))$ for some $x$, so it is a value of $g$.', (f, g, h, b, c) => !sur(h, c) || sur(g, c)],
    ['If $g \\circ f$ is onto, then $f$ is onto.', false, '$f$ may miss an element of $B$ whose image under $g$ is also reached in another way.', (f, g, h, b, c) => !sur(h, c) || sur(f, b)],
    ['If $f$ and $g$ are both one-to-one, then $g \\circ f$ is one-to-one.', true, 'Different $x$ give different $f(x)$, and these give different $g(f(x))$.', (f, g, h) => !(inj(f) && inj(g)) || inj(h)],
    ['If $f$ and $g$ are both onto, then $g \\circ f$ is onto.', true, 'Every element of $C$ comes from some element of $B$, which comes from some element of $A$.', (f, g, h, b, c) => !(sur(f, b) && sur(g, c)) || sur(h, c)],
    ['If $g \\circ f$ is a bijection, then both $f$ and $g$ are bijections.', false, 'It gives only that $f$ is one-to-one and $g$ is onto. $B$ may have extra elements.', (f, g, h, b, c) => !(inj(h) && sur(h, c)) || (inj(f) && sur(f, b) && inj(g) && sur(g, c))],
    ['If $g \\circ f$ is a bijection, then $f$ is one-to-one and $g$ is onto.', true, 'One-to-one passes to the inner function $f$, and onto passes to the outer function $g$.', (f, g, h, b, c) => !(inj(h) && sur(h, c)) || (inj(f) && sur(g, c))],
    ['If $g \\circ f$ is one-to-one and $f$ is onto, then $g$ is one-to-one.', true, 'Every element of $B$ is some $f(x)$. Equal values of $g$ then give equal $x$, so equal elements of $B$.', (f, g, h, b) => !(inj(h) && sur(f, b)) || inj(g)],
    ['If $g \\circ f$ is onto and $g$ is one-to-one, then $f$ is onto.', true, 'For $b$ in $B$, the value $g(b)$ is $g(f(x))$ for some $x$, and then $f(x) = b$.', (f, g, h, b, c) => !(sur(h, c) && inj(g)) || sur(f, b)],
    ['If $f$ is onto and $g$ is one-to-one, then $g \\circ f$ is one-to-one.', false, '$f$ itself may send two elements to the same place.', (f, g, h, b) => !(sur(f, b) && inj(g)) || inj(h)],
    ['If $f$ is one-to-one and $g$ is onto, then $g \\circ f$ is onto.', false, '$f$ may reach only elements of $B$ that $g$ sends to a part of $C$.', (f, g, h, b, c) => !(inj(f) && sur(g, c)) || sur(h, c)],
    ['If $g$ is onto and $f$ is not onto, then $g \\circ f$ is not onto.', false, 'The missed elements of $B$ may have images that are also reached from other elements.', (f, g, h, b, c) => !(sur(g, c) && !sur(f, b)) || !sur(h, c)],
    ['If $f$ is not one-to-one, then $g \\circ f$ is not one-to-one.', true, 'If $f(x) = f(y)$ with $x \\ne y$, then $g(f(x)) = g(f(y))$.', (f, g, h) => inj(f) || !inj(h)],
    ['If $g$ is not one-to-one, then $g \\circ f$ is not one-to-one.', false, 'The elements on which $g$ repeats may be outside the range of $f$.', (f, g, h) => inj(g) || !inj(h)],
    ['If $f$ is onto and $g$ is not onto, then $g \\circ f$ is not onto.', true, 'All values of $g \\circ f$ are values of $g$, and $g$ misses an element of $C$.', (f, g, h, b, c) => !(sur(f, b) && !sur(g, c)) || !sur(h, c)],
  ]
  const ok = items.map(() => true)
  for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) for (const c of [1, 2, 3]) for (const f of words(b, a)) for (const g of words(c, b)) { const h = f.map((x) => g[x]); items.forEach((it, i) => { if (ok[i] && !it[3](f, g, h, b, c)) ok[i] = false }) }
  items.forEach((it, i) => must(ok[i] === it[1], it[0]))
  return items.map((x) => x.slice(0, 3))
})()
pool({
  id: 'dm-pool-composition', s, tp: 'sets', m: 1, w: 1.4, tpl: 'dm.function', tags: ['functions', 'onto', 'bijection'], basis: ['cse-2023-cs-39', 'cse-2021-2-cs-11', 'cse-2025-1-cs-7', 'cse-2024-1-cs-22'],
  stem: 'Let $f: A \\to B$ and $g: B \\to C$ be functions, where $A$, $B$ and $C$ are non-empty sets. Let $g \\circ f$ be the function from $A$ to $C$ with $(g \\circ f)(x) = g(f(x))$. Which of the following statements is/are always TRUE?',
  idea: 'In $g \\circ f$ the function $f$ acts first. "One-to-one" passes from the composition to the inner function $f$, and "onto" passes to the outer function $g$. For the other claims, try sets with one or two elements.',
  items: FN,
})
F({
  id: 'dm-function-count', s, tp: 'sets', m: 2, w: 1.4, lv: 3, tpl: 'dm.function', tags: ['functions', 'counting', 'surjection', 'injective-functions'], basis: ['cse-2014-1-cs-50', 'cse-2014-3-cs-49', 'cse-2024-1-cs-22'],
  gen(r) {
    const setN = (n) => `$${oneTo(n)}$`
    const V = r.pick([
      () => { const [m, n] = r.pick([[4, 3], [5, 3], [6, 3], [5, 4], [6, 4], [4, 4], [7, 3]]); const on = sum(range(0, n).map((j) => (-1) ** j * C(n, j) * (n - j) ** m)); return { q: n, l: m, ok: (w) => new Set(w).size < n, v: n ** m - on, t: `The number of functions from a set of ${m} elements to a set of ${n} elements that are NOT onto is ______.`, st: [['All functions', `$${n}^{${m}} = ${n ** m}$`], ['Functions that miss a value', `Use inclusion-exclusion on the values that are missed: add the functions that miss one chosen value, subtract those that miss two, and so on.`], ['Compute', `$${range(1, n - 1).map((j) => `${j > 1 ? (j % 2 ? '+ ' : '- ') : ''}${C(n, j)} \\times ${n - j}^{${m}}`).join(' ')} = ${n ** m - on}$`]] } },
      () => { const n = r.int(3, 6); const v = sum(range(1, n).map((i) => C(n, i) * i ** (n - i))); return { q: n, l: n, ok: (w) => w.every((x) => w[x] === x), v, t: `Let $S$ be a set of ${n} elements. The number of functions $f: S \\to S$ with $f(f(x)) = f(x)$ for every $x$ in $S$ is ______.`, st: [['What the condition means', 'Every value of $f$ is sent to itself. So the range of $f$ is exactly the set of fixed points.'], ['Fix the range', R`If the range has $k$ elements, choose it in $\binom{${n}}{k}$ ways. The other $${n} - k$ elements each go to any of the $k$ fixed points: $k^{${n} - k}$ ways.`], ['Add', `$${range(1, n).map((i) => `${C(n, i)} \\times ${i}^{${n - i}}`).join(' + ')} = ${v}$`]] } },
      () => { const n = r.int(4, 6); const v = sum(range(0, Math.floor(n / 2)).map((i) => fact(n) / (fact(i) * 2 ** i * fact(n - 2 * i)))); return { q: n, l: n, ok: (w) => w.every((x, i) => w[x] === i), v, t: `Let $S$ be a set of ${n} elements. The number of functions $f: S \\to S$ with $f(f(x)) = x$ for every $x$ in $S$ is ______.`, st: [['What the condition means', '$f$ is its own inverse. Each element is fixed, or it is swapped with exactly one other element.'], ['Choose the swapped pairs', R`With $k$ swapped pairs there are $\frac{${n}!}{k! \, 2^k \, (${n} - 2k)!}$ ways.`], ['Add', `For $k = ${range(0, Math.floor(n / 2)).join(', ')}$: $${range(0, Math.floor(n / 2)).map((i) => fact(n) / (fact(i) * 2 ** i * fact(n - 2 * i))).join(' + ')} = ${v}$`]] } },
      () => { const m = r.int(3, 5); const n = r.int(m + 1, 8); const stt = r.bool(); const v = stt ? C(n, m) : C(n + m - 1, m); return { q: n, l: m, ok: (w) => w.every((x, i) => !i || (stt ? x > w[i - 1] : x >= w[i - 1])), v, t: `The number of functions $f$ from ${setN(m)} to ${setN(n)} such that $f(i) ${stt ? '<' : R`\le`} f(j)$ whenever $i < j$ is ______.`, st: stt ? [['What fixes the function', `The values must be ${m} different numbers in increasing order.`], ['Choose the set of values', R`Once the ${m} values are chosen, there is only one way to assign them.`], ['Compute', R`$\binom{${n}}{${m}} = ${v}$`]] : [['What fixes the function', `Only the number of times each value is used matters, because the order of the values is forced.`], ['Turn it into an equation', `Let $y_v$ be the number of times the value $v$ is used. Then $y_1 + \\dots + y_{${n}} = ${m}$ with $y_v \\ge 0$.`], ['Compute', R`$\binom{${m} + ${n} - 1}{${m}} = \binom{${n + m - 1}}{${m}} = ${v}$`]] } },
      () => { const m = r.int(4, 6); const n = r.int(4, 5); const q = r.int(2, 3); const on = sum(range(0, q).map((j) => (-1) ** j * C(q, j) * (q - j) ** m)); const v = C(n, q) * on; return { q: n, l: m, ok: (w) => new Set(w).size === q, v, t: `The number of functions from a set of ${m} elements to a set of ${n} elements whose range has exactly ${q} elements is ______.`, st: [['Choose the range', R`$\binom{${n}}{${q}} = ${C(n, q)}$ ways`], ['Functions onto the range', `$${range(0, q - 1).map((j) => `${j ? (j % 2 ? '- ' : '+ ') : ''}${C(q, j)} \\times ${(q - j) ** m}`).join(' ')} = ${on}$`], ['Multiply', R`$${C(n, q)} \times ${on} = ${v}$`]] } },
      () => { const n = r.int(4, 6); const m = r.int(3, 4); const v = sum(range(0, m).map((j) => ((-1) ** j * C(m, j) * fact(n - j)) / fact(n - m))); return { q: n, l: m, ok: (w) => new Set(w).size === m && w.every((x, i) => x !== i), v, t: `The number of one-to-one functions $f$ from $\\{${range(1, m).join(', ')}\\}$ to $\\{${range(1, n).join(', ')}\\}$ with $f(i) \\ne i$ for every $i$ is ______.`, st: [['Without the last condition', `$${range(0, m - 1).map((i) => n - i).join(R` \times `)} = ${fact(n) / fact(n - m)}$ one-to-one functions`], ['Force some fixed points', R`If $j$ chosen elements are sent to themselves, the other $${m} - j$ elements go one-to-one into the other $${n} - j$ values. For $j = ${range(0, m).join(', ')}$ this is $${range(0, m).map((j) => fact(n - j) / fact(n - m)).join(', ')}$ ways.`], ['Inclusion-exclusion', `$${range(0, m).map((j) => `${j ? (j % 2 ? '- ' : '+ ') : ''}${C(m, j)} \\times ${fact(n - j) / fact(n - m)}`).join(' ')} = ${v}$`]] } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Say in words what the condition does to the values of the function, then count by the size of the range or by inclusion-exclusion.', con: ['Counting functions', 'Inclusion-exclusion', 'Fixed points'], st: V.st, ver: 'Listing all the functions gives the same count.', chk: () => countWords(V.q, V.l, V.ok) }
  },
})

/* ── Degrees and edges ── */
const desc = (xs) => [...xs].sort((a, b) => b - a)
const erdosGallai = (d) => { const x = desc(d); return sum(x) % 2 === 0 && x.every((_, i) => sum(x.slice(0, i + 1)) <= (i + 1) * i + sum(x.slice(i + 1).map((y) => Math.min(y, i + 1)))) }
/** Havel-Hakimi with the lists it passes through. */
function havel(d) {
  let x = desc(d)
  const seen = [x]
  for (;;) {
    if (!x[0]) return { ok: true, seen }
    const [h, ...rest] = x
    if (h > rest.length || rest[h - 1] < 1) return { ok: false, seen, stuck: h, pos: rest.filter((y) => y > 0).length }
    x = desc(rest.map((y, i) => (i < h ? y - 1 : y)))
    seen.push(x)
  }
}
F({
  id: 'dm-degree-sequence', s, tp: 'graphs', m: 1, w: 1.3, tpl: 'dm.degree', tags: ['degree', 'handshaking-lemma', 'graph-theory'], basis: ['cse-2010-cs-28', 'cse-2014-1-cs-52', 'cse-2016-2-cs-28'],
  gen(r) {
    const n = r.int(6, 7)
    const good = new Map()
    const bad = new Map()
    for (let i = 0; i < 300; i++) {
      const d = desc(range(1, n).map(() => r.int(1, n - 1)))
      if (d[0] < 3) continue
      const h = havel(d)
      must(h.ok === erdosGallai(d), d.join())
      const T = `$${d.join(', ')}$`
      if (h.ok) good.set(T, [T, true, `Havel-Hakimi ends in zeros: ${h.seen.map((x) => `(${x.join(', ')})`).join(' → ')}.`])
      else bad.set(T, [T, false, sum(d) % 2 ? `The sum is ${sum(d)}, which is odd. The sum of all degrees must be even.` : `The sum ${sum(d)} is even, but Havel-Hakimi gets stuck: ${h.seen.map((x) => `(${x.join(', ')})`).join(' → ')}. A vertex of degree ${h.stuck} needs ${h.stuck} other vertices of non-zero degree, but only ${h.pos} such ${h.pos === 1 ? 'vertex is' : 'vertices are'} left.`, sum(d) % 2])
    }
    const [g, b] = [[...good.values()], [...bad.values()]]
    const [even, odd] = [b.filter((x) => !x[3]), b.filter((x) => x[3])]
    const nT = r.int(1, 2)
    if (g.length < 2 || !even.length || odd.length < 2) throw new Error('redraw')
    const e = r.sample(even, Math.min(even.length, r.int(1, 2)))
    const xs = r.shuffle([...r.sample(g, nT), ...e, ...r.sample(odd, 4 - nT - e.length)]).map((x) => x.slice(0, 3))
    if (xs.length !== 4) throw new Error('redraw')
    return { t: `Which of the following sequences is/are the degree sequence of some simple undirected graph with ${n} vertices?`, msq: xs, ap: 'First check that the sum is even. Then use Havel-Hakimi: remove the largest degree $d$ and subtract 1 from the next $d$ degrees, and repeat.', con: ['Handshaking lemma', 'Havel-Hakimi algorithm'], st: [['Quick test', 'The sum of the degrees is twice the number of edges, so it must be even. This test alone does not prove that a graph exists.'], ['Havel-Hakimi on each sequence', xs.map((x) => `- ${x[0]}: ${x[2]}`).join('\n')]], pit: 'An even sum is necessary but not sufficient.', ver: 'The Erdős-Gallai inequalities give the same answer for all four sequences.' }
  },
})
/** Partitions of n into exactly q parts. */
const parts = (n, q, mx = n) => (q === 0 ? (n === 0 ? [[]] : []) : range(1, Math.min(n, mx)).flatMap((x) => parts(n - x, q - 1, x).map((p) => [x, ...p])))
F({
  id: 'dm-edge-extremes', s, tp: 'graphs', m: 1, w: 1.3, tpl: 'dm.degree', tags: ['degree', 'edges', 'connected-components', 'tree'], basis: ['cse-2014-1-cs-51', 'cse-2014-2-cs-3', 'cse-2017-2-cs-23', 'cse-2018-cs-43'],
  gen(r) {
    const maxE = (n, q) => Math.max(...parts(n, q).map((p) => sum(p.map((x) => C(x, 2)))))
    const V = r.pick([
      () => { const n = r.int(8, 18); const q = r.int(2, 5); const v = C(n - q + 1, 2); return { t: `The maximum number of edges in a simple undirected graph with ${n} vertices and exactly ${q} connected components is ______.`, v, st: [['Shape of the best graph', 'Moving a vertex from a smaller component to a larger one never lowers the number of possible edges. So make one component as large as possible and leave single vertices as the others.'], ['Count', R`${q - 1} single ${q === 2 ? 'vertex' : 'vertices'} and a complete graph on $${n} - ${q - 1} = ${n - q + 1}$ vertices: $\binom{${n - q + 1}}{2} = ${v}$ edges.`]], chk: () => maxE(n, q) } },
      () => { const n = r.int(6, 20); const v = C(n - 1, 2) + 1; return { t: `The smallest integer $m$ such that every simple undirected graph with ${n} vertices and $m$ edges is connected is ______.`, v, st: [['Largest disconnected graph', R`A disconnected graph has the most edges when one vertex is alone and the other ${n - 1} form a complete graph: $\binom{${n - 1}}{2} = ${C(n - 1, 2)}$ edges.`], ['One more edge', `With $${C(n - 1, 2)} + 1 = ${v}$ edges the graph can no longer be disconnected.`]], chk: () => maxE(n, 2) + 1 } },
      () => { const d = r.int(3, 5); const m = r.int(20, 40); const v = Math.floor((2 * m) / d); return { t: `A simple undirected graph has ${m} edges, and every vertex has degree at least ${d}. The maximum possible number of vertices of the graph is ______.`, v, st: [['Handshaking lemma', R`The degrees add up to $2 \times ${m} = ${2 * m}$. With $n$ vertices of degree at least ${d}, $${d}n \le ${2 * m}$.`], ['Largest integer', R`$n \le \lfloor ${2 * m} / ${d} \rfloor = ${v}$`], ['It can be reached', `Give every vertex degree ${d}${2 * m % d ? ` and share the remaining ${2 * m - v * d} among the vertices` : ''}. A simple graph with these degrees exists.`]], chk: () => { let best = 0; for (let n = 2; n <= 2 * m; n++) { const x = 2 * m - n * d; if (x < 0) break; const e = range(0, n - 1).map((i) => d + Math.floor(x / n) + (i < x % n ? 1 : 0)); if (erdosGallai(e)) best = n } return best } } },
      () => { const a = [r.int(1, 5), r.int(1, 4), r.int(0, 3)]; const b2 = r.int(0, 5); const v = 2 + a[0] + 2 * a[1] + 3 * a[2]; const ds = [[2, b2], [3, a[0]], [4, a[1]], [5, a[2]]].filter((x) => x[1]); return { t: `A tree has ${andList(ds.map(([d, c]) => `${c} ${c === 1 ? 'vertex' : 'vertices'} of degree ${d}`))}. All its other vertices have degree 1. The number of vertices of degree 1 is ______.`, v, st: [['Two facts', `Let $x$ be the number of leaves. The tree has $${sum(ds.map((d) => d[1]))} + x$ vertices, so it has $${sum(ds.map((d) => d[1]))} + x - 1$ edges.`], ['Handshaking lemma', `$${ds.map(([d, c]) => `${c} \\times ${d}`).join(' + ')} + x = 2(${sum(ds.map((d) => d[1]))} + x - 1)$`], ['Solve', `$x = ${sum(ds.map((d) => d[0] * d[1]))} - ${2 * sum(ds.map((d) => d[1])) - 2} = ${v}$`]], sc: 'Each vertex of degree $d \\ge 3$ adds $d - 2$ leaves to the 2 leaves of a path.', chk: () => { let leaves = 2; for (const [d, c] of ds) for (let i = 0; i < c; i++) leaves += d - 2; return leaves } } },
      () => { const n = r.int(7, 21); const v = Math.floor((n * n) / 4); return { t: `The maximum number of edges in a simple bipartite graph with ${n} vertices is ______.`, v, st: [['One choice to make', `If the parts have $a$ and $${n} - a$ vertices, there are at most $a(${n} - a)$ edges.`], ['Best split', R`The product is largest when the parts are as equal as possible: $${Math.floor(n / 2)} \times ${Math.ceil(n / 2)} = ${v}$.`]], chk: () => Math.max(...range(1, n - 1).map((a) => a * (n - a))) } },
      () => { const n = r.int(8, 14); const q = r.int(1, 3); const m = n + r.int(2, 8); if (m > C(n - q + 1, 2)) throw new Error('redraw'); const v = m - n + q; return { t: `A simple undirected graph has ${n} vertices, ${m} edges and ${q === 1 ? 'is connected' : `exactly ${q} connected components`}. The minimum number of edges that must be removed so that no cycle remains is ______.`, v, st: [['What can stay', `A graph without cycles is a forest. We can keep one spanning tree of each component. Together they have $${n} - ${q} = ${n - q}$ edges.`], ['What must go', `$${m} - ${n - q} = ${v}$`]], chk: () => { const id = range(0, n - 1); let extra = 0; for (const [a, b] of kn(n - q + 1).E.slice(0, m)) { if (id[a] === id[b]) extra++; else { const o = id[b]; id.forEach((x, i) => { if (x === o) id[i] = id[a] }) } } return extra } } },
      () => { const [x, y, z] = [r.int(2, 5), r.int(2, 5), r.int(2, 5)]; const m2 = 5 * x + 4 * y + 3 * z; if (m2 % 2 || !erdosGallai([...Array(x).fill(5), ...Array(y).fill(4), ...Array(z).fill(3)])) throw new Error('redraw'); return { t: `A simple undirected graph has ${m2 / 2} edges. It has ${x} vertices of degree 5 and ${y} vertices of degree 4, and all its other vertices have degree 3. The total number of vertices of the graph is ______.`, v: x + y + z, st: [['Handshaking lemma', R`The sum of the degrees is $2 \times ${m2 / 2} = ${m2}$.`], ['Vertices of degree 3', R`$(${m2} - ${x} \times 5 - ${y} \times 4) / 3 = ${3 * z} / 3 = ${z}$`], ['Total', `$${x} + ${y} + ${z} = ${x + y + z}$`]], chk: () => range(1, 60).find((n) => n >= x + y && 5 * x + 4 * y + 3 * (n - x - y) === m2) } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Use the handshaking lemma (the degrees add up to twice the number of edges) and the fact that a tree with $n$ vertices has $n - 1$ edges.', con: ['Handshaking lemma', 'Connected components', 'Trees'], st: V.st, ...(V.sc ? { sc: V.sc } : {}), chk: V.chk }
  },
})

/* ── Relations ── */
const oneTo = (n) => (n < 6 ? `\\{${range(1, n).join(', ')}\\}` : `\\{1, 2, \\dots, ${n}\\}`)
const isSq = (x) => Number.isInteger(Math.sqrt(x))
const ones = (x) => x.toString(2).replace(/0/g, '').length
F({
  id: 'dm-relation-props', s, tp: 'sets', m: 2, w: 1.3, tpl: 'dm.relation', tags: ['relations', 'equivalence-relation', 'transitive'], basis: ['cse-2021-1-cs-43', 'cse-2026-2-cs-16', 'cse-2015-2-cs-16', 'cse-2020-cs-17'],
  gen(r) {
    const n = r.int(8, 20)
    const m = r.int(3, 6)
    const refl = 'Every element is related to itself'
    // [definition, test, why reflexive, why symmetric, why antisymmetric, why transitive]
    const [def, f, wr, ws, wa, wt] = r.pick([
      () => ['$ab$ is the square of an integer', (a, b) => isSq(a * b), R`$a \cdot a = a^2$ is a square.`, '$ab = ba$.', 0, 'If $ab$ and $bc$ are squares, then $ab \\cdot bc = b^2 (ac)$ is a square, so $ac$ is a square.'],
      () => [`$a + b$ is even`, (a, b) => (a + b) % 2 === 0, '$a + a = 2a$ is even.', '$a + b = b + a$.', 0, 'If $a + b$ and $b + c$ are even, then $a + c = (a + b) + (b + c) - 2b$ is even.'],
      () => ['$a$ divides $b$', (a, b) => b % a === 0, 'Every positive integer divides itself.', 0, 'If $a \\mid b$ and $b \\mid a$ for positive integers, then $a \\le b \\le a$.', 'If $b = ka$ and $c = lb$, then $c = kla$.'],
      () => [`$a + ${m - 1}b$ is divisible by ${m}`, (a, b) => (a + (m - 1) * b) % m === 0, `$a + ${m - 1}a = ${m}a$.`, `The condition is the same as "$a - b$ is divisible by ${m}", because $a + ${m - 1}b = (a - b) + ${m}b$.`, 0, `The condition means that $a$ and $b$ have the same remainder modulo ${m}.`],
      () => { const p = r.pick([3, 5]); return [`$a + b$ is divisible by ${p}`, (a, b) => (a + b) % p === 0, 0, '$a + b = b + a$.', 0, 0] },
      () => { const d = r.int(1, 3); return [R`$|a - b| \le ${d}$`, (a, b) => Math.abs(a - b) <= d, '$|a - a| = 0$.', '$|a - b| = |b - a|$.', 0, 0] },
      () => [R`$\gcd(a, b) = 1$`, (a, b) => gcd(a, b) === 1, 0, R`$\gcd(a, b) = \gcd(b, a)$.`, 0, 0],
      () => [`$b/a$ is a power of 2, that is, $b = 2^k a$ for some integer $k \\ge 0$`, (a, b) => { let x = a; while (x < b) x *= 2; return x === b }, 'Take $k = 0$.', 0, 'If $b = 2^k a$ and $a = 2^l b$, then $k + l = 0$, so $k = l = 0$.', 'If $b = 2^k a$ and $c = 2^l b$, then $c = 2^{k+l} a$.'],
      () => [`$b/a$ is a power of 2, that is, $b = 2^k a$ for some integer $k$ (positive, zero or negative)`, (a, b) => { let [x, y] = [a, b]; while (x < y) x *= 2; while (y < x) y *= 2; return x === y }, 'Take $k = 0$.', 'If $b = 2^k a$, then $a = 2^{-k} b$.', 0, 'If $b = 2^k a$ and $c = 2^l b$, then $c = 2^{k+l} a$.'],
      () => [`$a^2 - b^2$ is divisible by ${m + 2}`, (a, b) => (a * a - b * b) % (m + 2) === 0, '$a^2 - a^2 = 0$.', '$b^2 - a^2 = -(a^2 - b^2)$.', 0, '$a^2 - c^2 = (a^2 - b^2) + (b^2 - c^2)$.'],
      () => ['the binary representations of $a$ and $b$ have the same number of 1s', (a, b) => ones(a) === ones(b), 'A number has as many 1s as itself.', '"The same number" does not depend on the order.', 0, 'Equality of the numbers of 1s passes from $a$ to $b$ to $c$.'],
      () => [`$a = b$ or $a + b = ${n + 1}$`, (a, b) => a === b || a + b === n + 1, 'The case $a = b$ is allowed.', 'Both conditions stay the same when $a$ and $b$ are swapped.', 0, `If $a + b = ${n + 1}$ and $b + c = ${n + 1}$, then $a = c$. The other cases are clear.`],
      () => [R`$\lfloor a/${m} \rfloor \le \lfloor b/${m} \rfloor$`, (a, b) => Math.floor(a / m) <= Math.floor(b / m), 'Every number is at most equal to itself.', 0, 0, R`The order $\le$ on the values $\lfloor x/${m} \rfloor$ is transitive.`],
      () => ['$ab$ is even', (a, b) => (a * b) % 2 === 0, 0, '$ab = ba$.', 0, 0],
      () => ['$a = b$, or $a$ is even and $b$ is odd', (a, b) => a === b || (a % 2 === 0 && b % 2 === 1), 'The case $a = b$ is allowed.', 0, 'If $a \\ne b$, then $a$ is even and $b$ is odd, so $(b, a)$ is not in $\\mathcal{R}$.', 'After a step from an even to an odd number, only the step from that number to itself is possible.'],
      () => { const d = r.int(2, 3); return [`$a = b$ or $b - a \\ge ${d}$`, (a, b) => a === b || b - a >= d, 'The case $a = b$ is allowed.', 0, 'If $b - a$ is positive, then $a - b$ is negative.', `Differences of at least ${d} add up to at least ${2 * d}.`] },
    ])()
    const S = range(1, n)
    const find = (g) => { for (const a of S) for (const b of S) { const x = g(a, b); if (x) return x } return null }
    const cr = find((a) => !f(a, a) && [a])
    const cs = find((a, b) => f(a, b) && !f(b, a) && [a, b])
    const ca = find((a, b) => a !== b && f(a, b) && f(b, a) && [a, b])
    const ct = find((a, b) => { if (!f(a, b)) return null; const c = S.find((x) => f(b, x) && !f(a, x)); return c && [a, b, c] })
    must(!cr === !!wr && !cs === !!ws && !ca === !!wa && !ct === !!wt, def)
    const p = (...x) => `$(${x.join(', ')})$`
    const Rr = '$\\mathcal{R}$'
    const why = { r: wr || `${p(cr?.[0], cr?.[0])} is not in ${Rr}.`, s: ws || `${p(...(cs ?? []))} is in ${Rr}, but ${p(cs?.[1], cs?.[0])} is not.`, a: wa || `${p(...(ca ?? []))} and ${p(ca?.[1], ca?.[0])} are both in ${Rr}, but $${ca?.[0]} \\ne ${ca?.[1]}$.`, t: wt || `${p(ct?.[0], ct?.[1])} and ${p(ct?.[1], ct?.[2])} are in ${Rr}, but ${p(ct?.[0], ct?.[2])} is not.` }
    const eq = !cr && !cs && !ct
    const po = !cr && !ca && !ct
    const classes = eq ? [...new Set(S.map((a) => S.filter((b) => f(a, b)).join(', ')))] : []
    const count = classes.length
    const bn = eq ? r.pick([count, count, count + 1, count - 1]) : 0
    const bank = [
      [`${Rr} is reflexive.`, !cr, why.r], [`${Rr} is symmetric.`, !cs, why.s], [`${Rr} is antisymmetric.`, !ca, why.a], [`${Rr} is transitive.`, !ct, why.t],
      [`${Rr} is a partial order.`, po, po ? 'It is reflexive, antisymmetric and transitive.' : cr ? `It is not reflexive. ${why.r}` : ca ? `It is not antisymmetric. ${why.a}` : `It is not transitive. ${why.t}`],
      eq && bn > 0 ? [`${Rr} is an equivalence relation with exactly ${bn} equivalence class${bn === 1 ? '' : 'es'}.`, bn === count, `It is an equivalence relation. The classes are ${classes.map((c) => `$\\{${c}\\}$`).join(', ')}, so there are ${count}.`] : [`${Rr} is an equivalence relation.`, eq, eq ? 'It is reflexive, symmetric and transitive.' : cr ? `It is not reflexive. ${why.r}` : cs ? `It is not symmetric. ${why.s}` : `It is not transitive. ${why.t}`],
    ]
    const four = r.sample(bank, 4)
    if (!four.some((x) => x[1])) throw new Error('redraw')
    return {
      t: `Let $S = \\{1, 2, \\dots, ${n}\\}$. Define a relation ${Rr} on $S$ as follows: $(a, b) \\in \\mathcal{R}$ if and only if ${def}. Which of the following statements is/are TRUE?`,
      msq: four, ap: 'Test reflexive, symmetric, antisymmetric and transitive one at a time. Give a short argument, or find one pair or triple that breaks the property.', con: ['Properties of relations', 'Equivalence relation', 'Partial order'],
      st: [['Reflexive?', `${wr ? `Yes. ${refl}: ${wr}` : `No. ${why.r}`}`], ['Symmetric? Antisymmetric?', `- Symmetric: ${ws ? 'yes' : 'no'}. ${why.s}\n- Antisymmetric: ${wa ? 'yes' : 'no'}. ${why.a}`], ['Transitive?', `${wt ? 'Yes' : 'No'}. ${why.t}`], ['Conclusion', eq ? `${Rr} is an equivalence relation with ${count} class${count === 1 ? '' : 'es'}: ${classes.map((c) => `$\\{${c}\\}$`).join(', ')}.` : po ? `${Rr} is a partial order.` : `${Rr} is neither an equivalence relation nor a partial order.`]],
      ver: `All pairs and triples of elements of $S$ were tested.`, pit: 'Antisymmetric is not the opposite of symmetric. A relation can have both properties, or neither.',
    }
  },
})
F({
  id: 'dm-relation-count', s, tp: 'sets', m: 1, w: 1.2, tpl: 'dm.relation', tags: ['relations', 'equivalence-relation', 'counting', 'partition'], basis: ['cse-2020-cs-17', 'cse-2026-2-cs-16', 'cse-2015-3-cs-41', 'cse-2021-1-cs-43'],
  gen(r) {
    const closure = (n, P) => { const a = range(0, n - 1).map(() => Array(n).fill(false)); for (const [i, j] of P) a[i][j] = true; for (const q of range(0, n - 1)) for (const i of range(0, n - 1)) for (const j of range(0, n - 1)) if (a[i][q] && a[q][j]) a[i][j] = true; return a }
    const pairs = (P) => `\\{${P.map(([a, b]) => `(${a + 1}, ${b + 1})`).join(', ')}\\}`
    const V = r.pick([
      () => { const z = range(1, r.int(3, 4)).map(() => r.int(1, 5)); if (new Set(z).size === 1) z[0]++; const v = sum(z.map((x) => x * x)); return { t: `An equivalence relation on a set of ${sum(z)} elements has exactly ${z.length} equivalence classes, of sizes ${andList(z)}. The number of ordered pairs in the relation is ______.`, v, st: [['Pairs inside one class', 'Two elements are related exactly when they are in the same class. A class of size $c$ gives $c^2$ ordered pairs, with the pairs $(x, x)$ included.'], ['Add', `$${z.map((x) => `${x}^2`).join(' + ')} = ${v}$`]], chk: () => { const id = z.flatMap((x, i) => Array(x).fill(i)); return sum(id.map((a) => id.filter((b) => a === b).length)) } } },
      () => { const n = r.int(5, 8); const E = r.sample(kn(n).E, r.int(3, 4)).map((e) => (r.bool() ? e : [e[1], e[0]])); const all = closure(n, [...E, ...E.map(([a, b]) => [b, a]), ...range(0, n - 1).map((i) => [i, i])]); const cl = [...new Set(all.map((x) => x.map((y, j) => (y ? j + 1 : 0)).filter(Boolean).join(', ')))]; const v = sum(cl.map((c) => c.split(',').length ** 2)); return { t: `Let $\\mathcal{R}$ be the smallest equivalence relation on $${oneTo(n)}$ that contains all the pairs of $${pairs(E)}$. The number of ordered pairs in $\\mathcal{R}$ is ______.`, v, st: [['Build the classes', `Join the two elements of every given pair. Elements that are connected, directly or through others, are in the same class: ${cl.map((c) => `$\\{${c}\\}$`).join(', ')}.`], ['Count the pairs', `A class of size $c$ gives $c^2$ pairs: $${cl.map((c) => `${c.split(',').length}^2`).join(' + ')} = ${v}$.`]], chk: () => sum(all.map((x) => x.filter(Boolean).length)) } },
      () => { const n = r.int(3, 5); const [name, v, how, ok] = r.pick([
        ['reflexive and symmetric', 2 ** C(n, 2), R`The ${n} pairs $(x, x)$ are forced. For each of the $\binom{${n}}{2} = ${C(n, 2)}$ pairs of different elements, take both orders or none: 2 choices.`, (d, b) => d.every((x) => x) && b.every(([x, y]) => x === y)],
        ['symmetric', 2 ** (n + C(n, 2)), R`Each of the ${n} pairs $(x, x)$ is free: 2 choices. Each of the $\binom{${n}}{2} = ${C(n, 2)}$ pairs of different elements has 2 choices: both orders or none.`, (d, b) => b.every(([x, y]) => x === y)],
        ['symmetric but not reflexive', 2 ** (n + C(n, 2)) - 2 ** C(n, 2), R`Symmetric relations: $2^{${n + C(n, 2)}}$. Those that are also reflexive have all ${n} pairs $(x, x)$ fixed: $2^{${C(n, 2)}}$. Subtract.`, (d, b) => b.every(([x, y]) => x === y) && !d.every((x) => x)],
        ['reflexive and antisymmetric', 3 ** C(n, 2), R`The ${n} pairs $(x, x)$ are forced. For each of the $\binom{${n}}{2} = ${C(n, 2)}$ pairs of different elements, take one order, the other order, or none: 3 choices.`, (d, b) => d.every((x) => x) && b.every(([x, y]) => !(x && y))],
        ['antisymmetric', 2 ** n * 3 ** C(n, 2), R`Each of the ${n} pairs $(x, x)$ is free: 2 choices. Each of the $\binom{${n}}{2} = ${C(n, 2)}$ pairs of different elements has 3 choices: one order, the other, or none.`, (d, b) => b.every(([x, y]) => !(x && y))],
        ['both symmetric and antisymmetric', 2 ** n, `No pair of two different elements may be present, because symmetry would add the other order. Only the ${n} pairs $(x, x)$ are free.`, (d, b) => b.every(([x, y]) => x === y && !(x && y))],
      ]); if (v > 60000) throw new Error('redraw'); return { t: `The number of relations on a set of ${n} elements that are ${name} is ______.`, v, st: [['Choices for each pair', how], ['Multiply', `The number of relations is **${v}**.`]], chk: () => { if (n > 4) { const m = C(n, 2); const one = (d) => countWords(4, 1, ([x]) => ok(d, [[x & 1, x >> 1]])) ** m; let c = 0; for (const d of words(2, n)) c += one(d); return /not reflexive/.test(name) ? 2 ** (n + m) - 2 ** m : c } const E = kn(n).E; let c = 0; for (const d of words(2, n)) for (const w of words(4, E.length)) if (ok(d, w.map((x) => [x & 1, x >> 1]))) c++; return c } } },
      () => { const n = r.int(4, 7); const B = [1, 1, 2, 5, 15, 52, 203, 877]; const together = r.bool(); const v = together ? B[n - 1] : B[n] - B[n - 1]; return { t: `The number of equivalence relations on the set $${oneTo(n)}$ in which 1 and 2 are ${together ? '' : 'NOT '}in the same equivalence class is ______.`, v, st: [['Equivalence relations are partitions', `The number of partitions of a set of $n$ elements follows from $B_{n+1} = \\sum_i \\binom{n}{i} B_i$: ${range(1, n).map((i) => `$B_{${i}} = ${B[i]}$`).join(', ')}.`], ['1 and 2 together', `Treat 1 and 2 as one element. There are $B_{${n - 1}} = ${B[n - 1]}$ partitions of the ${n - 1} elements.`], ...(together ? [] : [['1 and 2 apart', `$B_{${n}} - B_{${n - 1}} = ${B[n]} - ${B[n - 1]} = ${v}$`]])], chk: () => { let c = 0; const go = (w, mx) => { if (w.length === n) { if ((w[0] === w[1]) === together) c++; return } for (let x = 0; x <= mx + 1; x++) go([...w, x], Math.max(mx, x)) }; go([0], 0); return c } } },
      () => { const n = r.int(4, 5); const E = r.sample(kn(n).E, r.int(4, 5)).map((e) => (r.bool(0.7) ? e : [e[1], e[0]])); const a = closure(n, E); const T = a.flatMap((x, i) => x.map((y, j) => y && [i, j]).filter(Boolean)); if (T.length === E.length) throw new Error('redraw'); const add = T.filter(([i, j]) => !E.some(([x, y]) => x === i && y === j)); return { t: `Let $\\mathcal{R} = ${pairs(E)}$ be a relation on $${oneTo(n)}$. The number of ordered pairs in the transitive closure of $\\mathcal{R}$ is ______.`, v: T.length, st: [['Draw it as a directed graph', `The pair $(a, b)$ is in the transitive closure when there is a directed path with at least one edge from $a$ to $b$.`], ['Pairs that must be added', `$${pairs(add)}$`], ['Count', `$${E.length} + ${add.length} = ${T.length}$`]], chk: () => { let c = 0; for (let i = 0; i < n; i++) { const seen = new Set(); const st = [i]; while (st.length) { const u = st.pop(); for (const [x, y] of E) if (x === u && !seen.has(y)) { seen.add(y); st.push(y) } } c += seen.size } return c } } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Turn the conditions into independent choices for pairs of elements, or into a partition of the set into classes.', con: ['Equivalence classes', 'Relations as sets of pairs'], st: V.st, chk: V.chk }
  },
})

/* ── Recurrences ── */
F({
  id: 'dm-recur-build', s, tp: 'recurrences', m: 2, w: 1.3, tpl: 'dm.recur', tags: ['recurrence', 'strings', 'counting'], basis: ['cse-2015-1-cs-49', 'cse-2016-1-cs-2', 'cse-2022-cs-41', 'cse-2014-1-cs-49'],
  gen(r) {
    const cf = (c, x) => (c === 1 ? x : `${c}${x}`)
    const lin = (p, q, x = 0, xt = '') => [`a_n = ${cf(p, 'a_{n-1}')} ${q < 0 ? '-' : '+'} ${cf(Math.abs(q), 'a_{n-2}')}${xt}`, (a, n) => p * a[n - 1] + q * a[n - 2] + (x ? x(n) : 0)]
    const str = (q) => `\\{${'abcd'.slice(0, q).split('').join(', ')}\\}`
    const noAA = (w) => w.every((x, i) => !i || x || w[i - 1])
    const V = r.pick([
      () => { const q = r.pick([2, 3, 4]); return { d: `strings of length $n$ over the alphabet $${str(q)}$ that do not contain $aa$ as a substring`, cnt: (n) => countWords(q, n, noAA), n0: 3, c: lin(q - 1, q - 1), w: [lin(q - 1, 1), lin(1, q - 1), lin(q, -1), lin(q, -(q - 1)), lin(1, 1, () => 1, ' + 1'), lin(q - 1, q)], why: [`The string ends in a symbol other than $a$: ${q - 1} ${q === 2 ? 'choice' : 'choices'}, after any good string of length $n - 1$. This gives $${cf(q - 1, 'a_{n-1}')}$.`, `The string ends in $a$: the symbol before it must not be $a$ (${q - 1} ${q === 2 ? 'choice' : 'choices'}), after any good string of length $n - 2$. This gives $${cf(q - 1, 'a_{n-2}')}$.`] } },
      () => ({ d: 'strings of length $n$ over the alphabet $\\{a, b\\}$ that contain $aa$ as a substring', cnt: (n) => countWords(2, n, (w) => !noAA(w)), n0: 3, c: lin(1, 1, (n) => 2 ** (n - 2), ' + 2^{n-2}'), w: [lin(1, 1), lin(1, 1, (n) => 2 ** (n - 1), ' + 2^{n-1}'), lin(1, 1, () => 1, ' + 1'), lin(2, 1), lin(2, -1, (n) => 2 ** (n - 2), ' + 2^{n-2}')], why: ['The string ends in $b$: the first $n - 1$ symbols must contain $aa$. This gives $a_{n-1}$.', 'The string ends in $ba$: the first $n - 2$ symbols must contain $aa$. This gives $a_{n-2}$.', 'The string ends in $aa$: the first $n - 2$ symbols are free. This gives $2^{n-2}$.'] }),
      () => ({ d: 'strings of length $n$ over the alphabet $\\{a, b\\}$ that do not contain $aaa$ as a substring', cnt: (n) => countWords(2, n, (w) => w.every((x, i) => i < 2 || x || w[i - 1] || w[i - 2])), n0: 4, c: ['a_n = a_{n-1} + a_{n-2} + a_{n-3}', (a, n) => a[n - 1] + a[n - 2] + a[n - 3]], w: [lin(1, 1), ['a_n = 2a_{n-1} - a_{n-3}', (a, n) => 2 * a[n - 1] - a[n - 3]], ['a_n = 2a_{n-1} - 1', (a, n) => 2 * a[n - 1] - 1], ['a_n = a_{n-1} + 2a_{n-2}', (a, n) => a[n - 1] + 2 * a[n - 2]]], why: ['The string ends in $b$: any good string of length $n - 1$ can stand before it. This gives $a_{n-1}$.', 'It ends in exactly one $a$, that is, in $ba$: $a_{n-2}$.', 'It ends in exactly two $a$\'s, that is, in $baa$: $a_{n-3}$.'] }),
      () => { const [c, d] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [3, 1], [1, 3], [2, 2]]); return { d: `ways to cover a $1 \\times n$ strip completely with square tiles of size $1 \\times 1$, available in ${NUM[c]} colour${c > 1 ? 's' : ''}, and tiles of size $1 \\times 2$, available in ${NUM[d]} colour${d > 1 ? 's' : ''}`, cnt: (n) => sum(range(0, Math.floor(n / 2)).map((j) => C(n - j, j) * c ** (n - 2 * j) * d ** j)), n0: 3, c: lin(c, d), w: [lin(d, c), lin(1, 1), lin(c + d, 1), lin(c, 2 * d), lin(c, c + d), lin(c + 1, d)], why: [`The last tile is a square: ${c} ${c > 1 ? 'colours' : 'colour'}, and the rest is a strip of length $n - 1$. This gives $${cf(c, 'a_{n-1}')}$.`, `The last tile has length 2: ${d} ${d > 1 ? 'colours' : 'colour'}, and the rest is a strip of length $n - 2$. This gives $${cf(d, 'a_{n-2}')}$.`] } },
      () => { const q = r.pick([3, 4]); const pw = ` + ${q}^{n-1}`; const e = (p, tail, g) => [`a_n = ${p ? cf(p, 'a_{n-1}') : ''}${tail}`, (a, n) => p * a[n - 1] + g(n)]; return { d: `strings of length $n$ over the alphabet $${str(q)}$ that contain an even number of $a$'s (zero is even)`, cnt: (n) => countWords(q, n, (w) => w.filter((x) => !x).length % 2 === 0), n0: 2, c: e(q - 2, pw, (n) => q ** (n - 1)), w: [e(q - 1, pw, (n) => q ** (n - 1)), e(q - 1, ' + 1', () => 1), e(q - 1, '', () => 0), e(1, pw, (n) => q ** (n - 1)), e(q - 2, ` + ${q - 1}^{n-1}`, (n) => (q - 1) ** (n - 1))], why: [`The last symbol is not $a$ (${q - 1} choices): the first $n - 1$ symbols have an even number of $a$'s. This gives $${q - 1}a_{n-1}$.`, `The last symbol is $a$: the first $n - 1$ symbols have an odd number of $a$'s. This gives $${q}^{n-1} - a_{n-1}$.`, `Add: $${q - 1}a_{n-1} + ${q}^{n-1} - a_{n-1} = ${cf(q - 2, 'a_{n-1}')} + ${q}^{n-1}$.`] } },
      () => { const fill = (n) => { const g = range(0, 2 * n - 1).map(() => false); const go = () => { const i = g.indexOf(false); if (i < 0) return 1; const [c, w] = [i >> 1, i & 1]; let t = 0; const put = (xs) => { if (xs.some((x) => x >= 2 * n || g[x])) return; xs.forEach((x) => (g[x] = true)); t += go(); xs.forEach((x) => (g[x] = false)) }; if (!w) { put([i, i + 1]); put([i, i + 1, i + 2, i + 3]) } put([2 * c + w, 2 * c + w + 2]); return t }; return go() }; return { d: 'ways to cover a $2 \\times n$ board completely with $1 \\times 2$ tiles, which may be placed in either direction, and $2 \\times 2$ tiles', cnt: fill, n0: 3, c: lin(1, 2), w: [lin(1, 1), lin(2, 1), lin(1, 3), lin(2, 2)], why: ['The last column is covered by one upright $1 \\times 2$ tile: $a_{n-1}$.', 'The last two columns are covered by two flat $1 \\times 2$ tiles, or by one $2 \\times 2$ tile: $2a_{n-2}$.'] } },
      () => { const j = r.int(3, 4); return { d: `ways to climb a staircase of $n$ steps if each move climbs either 1 step or ${j} steps, and the order of the moves matters`, cnt: (n) => sum(range(0, Math.floor(n / j)).map((i) => C(n - i * (j - 1), i))), n0: j + 1, c: [`a_n = a_{n-1} + a_{n-${j}}`, (a, n) => a[n - 1] + a[n - j]], w: [lin(1, 1), [`a_n = a_{n-1} + ${j}a_{n-${j}}`, (a, n) => a[n - 1] + j * a[n - j]], [`a_n = ${range(1, j).map((i) => `a_{n-${i}}`).join(' + ')}`, (a, n) => sum(range(1, j).map((i) => a[n - i]))], [`a_n = 2a_{n-1} - a_{n-${j}}`, (a, n) => 2 * a[n - 1] - a[n - j]], [`a_n = a_{n-1} + a_{n-${j - 1}} + 1`, (a, n) => a[n - 1] + a[n - j + 1] + 1]], why: ['The last move climbs 1 step: $a_{n-1}$ ways to get there.', `The last move climbs ${j} steps: $a_{n-${j}}$ ways to get there.`] } },
      () => ({ d: 'strings of length $n$ over the alphabet $\\{a, b, c\\}$ in which no $a$ is immediately followed by $b$', cnt: (n) => countWords(3, n, (w) => w.every((x, i) => !i || !(x === 1 && w[i - 1] === 0))), n0: 3, c: lin(3, -1), w: [lin(2, 2), lin(2, 1), lin(3, -2), lin(2, 3), lin(3, 1)], why: ['Add any of the 3 symbols to a good string of length $n - 1$: $3a_{n-1}$ strings.', 'The only bad ones end in $ab$. Before this $ab$ stands any good string of length $n - 2$, so remove $a_{n-2}$.'] }),
    ])()
    const a = [null, ...range(1, V.n0 + 5).map(V.cnt)]
    const test = (f) => range(V.n0, V.n0 + 5).every((n) => f(a, n) === a[n])
    must(test(V.c[1]), V.d)
    const base = range(1, V.n0 - 1).map((i) => `$a_{${i}} = ${a[i]}$`)
    const st = [['Look at the end', 'Split the objects by how they end. Every object must fall into exactly one case.'], ['The cases', V.why.map((x) => `- ${x}`).join('\n')], ['The recurrence', `$${V.c[0]}$ for $n \\ge ${V.n0}$, with ${andList(base)}.`]]
    const head = `Let $a_n$ denote the number of ${V.d}.`
    const common = { ap: 'Remove the last symbol, tile or move, and see which shorter objects can stand before it.', con: ['Recurrence from a counting problem', 'Case analysis on the last part'], ver: `Listing the objects gives ${range(1, V.n0 + 3).map((i) => `$a_{${i}} = ${a[i]}$`).join(', ')}.` }
    if (r.bool()) { const n = r.int(V.n0 + 2, V.n0 + 5); return { ...common, t: `${head} The value of $a_{${n}}$ is ______.`, nat: a[n], st: [...st, ['Compute', tbl(['$n$', ...range(1, n).map(String)], [['$a_n$', ...a.slice(1, n + 1)]])]], chk: () => { const b = a.slice(0, V.n0); for (let i = V.n0; i <= n; i++) b.push(V.c[1](b, i)); return b[n] } } }
    const bad = V.w.filter(([, f]) => !test(f)).map(([tex, f]) => { const n = range(V.n0, V.n0 + 5).find((i) => f(a, i) !== a[i]); return [`$${tex}$`, `For $n = ${n}$ it gives ${f(a, n)}, but the correct value is $a_{${n}} = ${a[n]}$.`] })
    return { ...common, t: `${head} Which one of the following recurrence relations does $a_n$ satisfy for all $n \\ge ${V.n0}$?`, mcq: { c: [`$${V.c[0]}$`, 'It adds the disjoint cases for the end of the object.'], w: r.shuffle(bad) }, st }
  },
})
F({
  id: 'dm-recur-closed', s, tp: 'recurrences', m: 1, w: 1.1, tpl: 'dm.recur', tags: ['recurrence', 'characteristic-equation', 'closed-form'], basis: ['cse-2016-1-cs-27', 'cse-2023-cs-5', 'cse-2024-2-cs-5', 'cse-2022-cs-41'],
  gen(r) {
    const pw = (b) => (b === 1 ? '' : b < 0 ? `(${b})^n` : `${b}^n`)
    const term = (c, b, first) => { const m = Math.abs(c); return `${c < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${b === 1 ? m : m === 1 ? pw(b) : `${m} \\cdot ${pw(b)}`}` }
    const cf = (c, x, first) => `${c < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}${x}`
    const two = (c, b, d, e) => [`$a_n = ${term(c, b, true)}${term(d, e)}$`, (n) => c * b ** n + d * e ** n]
    const V = r.pick([
      () => { const [x, y] = r.sample([-3, -2, -1, 1, 2, 3, 4, 5], 2); const [c, d] = [r.pick([1, 2, 3, 4, -1]), r.pick([1, 2, 3, 5, -2])]; if (x + y === 0 || c + d === 0) throw new Error('redraw'); const [p, q] = [x + y, -x * y]; return { rec: `a_n = ${cf(p, 'a_{n-1}', true)}${cf(q, 'a_{n-2}')}`, n0: 2, step: (a, n) => p * a[n - 1] + q * a[n - 2], c: two(c, x, d, y), w: [two(d, x, c, y), two(c, -x, d, -y), two(c + 1, x, d - 1, y), two(c - 1, x, d + 1, y), two(d, -x, c, -y)].filter((_, i) => (i !== 2 || d !== 1) && (i !== 3 || c !== 1)), st: [['Characteristic equation', `$t^2 ${p > 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}t ${q > 0 ? '-' : '+'} ${Math.abs(q)} = 0$ has the roots $t = ${x}$ and $t = ${y}$.`], ['General solution', `$a_n = A \\cdot ${pw(x) || '1^n'} + B \\cdot ${pw(y) || '1^n'}$`], ['Use the starting values', `$A + B = ${c + d}$ and $${x}A ${y < 0 ? '-' : '+'} ${Math.abs(y)}B = ${c * x + d * y}$ give $A = ${c}$ and $B = ${d}$.`]] } },
      () => { const x = r.pick([2, 3, 4, 5]); const [c, d] = [r.int(1, 4), r.int(1, 3)]; const f = (u, v, b) => [`$a_n = (${u}${cf(v, 'n')}) \\cdot ${b}^n$`, (n) => (u + v * n) * b ** n]; return { rec: `a_n = ${2 * x}a_{n-1} - ${x * x}a_{n-2}`, n0: 2, step: (a, n) => 2 * x * a[n - 1] - x * x * a[n - 2], c: f(c, d, x), w: [f(c, d * x, x), f(d, c, x), f(c, d + 1, x), two(c, x, d, 1), f(c + d, d, x)], st: [['Characteristic equation', `$t^2 - ${2 * x}t + ${x * x} = (t - ${x})^2 = 0$ has the double root $t = ${x}$.`], ['General solution', `A double root needs a factor $n$: $a_n = (A + Bn) \\cdot ${x}^n$.`], ['Use the starting values', `$a_0 = A = ${c}$, and $a_1 = ${x}(A + B) = ${(c + d) * x}$ gives $B = ${d}$.`]] } },
      () => { const x = r.pick([2, 3, 4, 5]); const e = r.pick([1, 2, 3, -1, -2]); const c = r.int(1, 5); if (c + e === 0) throw new Error('redraw'); const k0 = e * (1 - x); const f = two(c, x, e, 1); return { rec: `a_n = ${x}a_{n-1} ${k0 < 0 ? '-' : '+'} ${Math.abs(k0)}`, n0: 1, step: (a, n) => x * a[n - 1] + k0, c: f, w: [two(c + e, x, k0, 1), two(c, x, -e, 1), two(c + e, x, -e, 1), two(c + 1, x, e - 1, 1), two(c + e, x, e, 1)].filter((_, i) => i !== 3 || e !== 1), st: [['Fixed value', `Look for a constant solution: $L = ${x}L ${k0 < 0 ? '-' : '+'} ${Math.abs(k0)}$ gives $L = ${e}$.`], ['Difference from it', `$a_n ${e < 0 ? '+' : '-'} ${Math.abs(e)} = ${x}(a_{n-1} ${e < 0 ? '+' : '-'} ${Math.abs(e)})$, so the difference is multiplied by ${x} in each step.`], ['Use the starting value', `$a_0 ${e < 0 ? '+' : '-'} ${Math.abs(e)} = ${c}$, so $a_n = ${c === 1 ? '' : `${c} \\cdot `}${x}^n ${e < 0 ? '-' : '+'} ${Math.abs(e)}$.`]] } },
    ])()
    const a = range(0, V.n0 - 1).map(V.c[1])
    for (let n = V.n0; n < 9; n++) a.push(V.step(a, n))
    must(a.every((x, n) => V.c[1](n) === x), V.rec)
    const bad = V.w.filter(([, f]) => a.some((x, n) => f(n) !== x)).map(([t, f]) => { const n = a.findIndex((x, i) => f(i) !== x); return [t, `For $n = ${n}$ it gives ${f(n)}, but $a_{${n}} = ${a[n]}$.`] })
    return { t: `Consider the recurrence relation $${V.rec}$ for $n \\ge ${V.n0}$, with ${andList(range(0, V.n0 - 1).map((i) => `$a_${i} = ${a[i]}$`))}. Which one of the following is the solution for all $n \\ge 0$?`, mcq: { c: [V.c[0], 'It satisfies the recurrence and the starting values.'], w: r.shuffle(bad) }, ap: 'Solve the characteristic equation, write the general solution and fix the constants with the starting values.', con: ['Linear recurrence', 'Characteristic equation'], st: V.st, sc: `Compute $${range(0, 3).map((i) => `a_${i} = ${a[i]}`).join(', ')}$ and test the options.`, ver: 'The formula and the recurrence give the same first nine values.' }
  },
})

/* ── Covers, matchings, bridges, isomorphism ── */
const isoMap = (G, H) => { const [a, b] = [adjOf(G), adjOf(H)]; for (const p of perms(G.n)) if (a.every((x, i) => x.every((y, j) => y === b[p[i]][p[j]]))) return p; return null }
function maxMatching(G) { let best = []; const go = (i, used, M) => { if (M.length > best.length) best = M; for (let j = i; j < G.E.length; j++) { const m = (1 << G.E[j][0]) | (1 << G.E[j][1]); if (!(used & m)) go(j + 1, used | m, [...M, G.E[j]]) } }; go(0, 0, []); return best }
function minCover(G) { let best = range(0, G.n - 1); for (let m = 0; m < 1 << G.n; m++) { const v = bits(m); if (v.length < best.length && G.E.every(([a, b]) => (m >> a) & 1 || (m >> b) & 1)) best = v } return best }
function reach(G, skipV = -1) { const a = adjOf(G); const seen = new Set(); let c = 0; for (let i = 0; i < G.n; i++) if (i !== skipV && !seen.has(i)) { c++; const q = [i]; seen.add(i); for (const v of q) for (let u = 0; u < G.n; u++) if (a[v][u] && u !== skipV && !seen.has(u)) { seen.add(u); q.push(u) } } return c }
function dist(G) { const a = adjOf(G); return range(0, G.n - 1).map((s0) => { const d = Array(G.n).fill(-1); d[s0] = 0; const q = [s0]; for (const v of q) for (let u = 0; u < G.n; u++) if (a[v][u] && d[u] < 0) { d[u] = d[v] + 1; q.push(u) } return d }) }
F({
  id: 'dm-graph-parameters', s, tp: 'graphs', m: 2, w: 1.1, lv: 3, tpl: 'dm.graphmisc', tags: ['vertex-cover', 'independent-set', 'connectivity', 'diameter'], basis: ['cse-2026-1-cs-37', 'cse-2021-1-cs-36', 'cse-2015-2-cs-50', 'cse-2013-cs-26'],
  gen(r) {
    const n = r.int(7, 8)
    const G = randGraph(r, n, r.int(n, n + 2))
    const M = maxMatching(G)
    const W = minCover(G)
    if (M.length !== W.length) throw new Error('redraw')
    const [nu, al] = [M.length, n - W.length]
    const I = range(0, n - 1).filter((x) => !W.includes(x))
    const br = G.E.filter((e) => reach(without(G, e)) > 1)
    const cut = range(0, n - 1).filter((v) => reach(G, v) > 1)
    const ds = dist(G)
    const dia = Math.max(...ds.flat())
    const far = ds.flatMap((x, i) => x.map((d, j) => d === dia && i < j && [i, j]).filter(Boolean))[0]
    const near = (v) => r.pick([v, v, v + r.pick([-1, 1])])
    const mt = edgeText(M)
    const stm = [
      (() => { const v = near(nu); return [`A smallest vertex cover has ${v} vertices.`, v === nu, `$\\{${names(W)}\\}$ covers all edges, and the ${nu} edges ${mt} have no common vertex, so ${nu} vertices are necessary.`] })(),
      (() => { const v = near(al); return [`A largest independent set has ${v} vertices.`, v === al, `The vertices outside a vertex cover form an independent set, so the size is $${n} - ${W.length} = ${al}$, for example $\\{${names(I)}\\}$.`] })(),
      (() => { const v = near(nu); return [`A maximum matching has ${v} edges.`, v === nu, `${mt} is a matching with ${nu} edges. A larger one is impossible, because ${W.length} vertices cover all edges and each covers at most one matching edge.`] })(),
      (() => { const v = Math.max(0, near(br.length)); return [`The graph has exactly ${v} bridge${v === 1 ? '' : 's'} (cut edge${v === 1 ? '' : 's'}).`, v === br.length, `${br.length ? `The bridges are ${edgeText(br)}` : 'Every edge is on a cycle, so there is no bridge'}. An edge is a bridge exactly when it is on no cycle.`] })(),
      (() => { const v = Math.max(0, near(cut.length)); return [`The graph has exactly ${v} cut ${v === 1 ? 'vertex' : 'vertices'} (articulation point${v === 1 ? '' : 's'}).`, v === cut.length, cut.length ? `Removing ${cut.length === 1 ? L(cut[0]) : `any one of ${names(cut)}`} disconnects the graph. No other vertex does.` : 'Removing any single vertex leaves the graph connected.'] })(),
      (() => { const v = near(dia); return [`The diameter of the graph is ${v}.`, v === dia, `The greatest shortest-path distance is ${dia}, for example between ${L(far[0])} and ${L(far[1])}.`] })(),
      ['The graph has a perfect matching.', 2 * nu === n, n % 2 ? `The number of vertices, ${n}, is odd.` : 2 * nu === n ? `${mt} covers all ${n} vertices.` : `A maximum matching has only ${nu} edges, and ${n / 2} are needed.`],
    ]
    const four = r.sample(stm, 4)
    if (!four.some((x) => x[1]) || (four.every((x) => x[1]) && r.bool(0.7))) throw new Error('redraw')
    return {
      fig: drawG(G), t: 'Consider the undirected graph shown in the figure. All edges have length 1. Which of the following statements is/are TRUE?', msq: four,
      ap: 'Find a matching and a vertex cover of the same size: each proves that the other is best possible. Then check edges on cycles for bridges, and distances for the diameter.', con: ['Vertex cover and matching', 'Independent set', 'Bridges and cut vertices'],
      st: [['Matching and vertex cover', `The matching ${mt} has ${nu} edges, and $\\{${names(W)}\\}$ covers every edge with ${W.length} vertices. Every cover needs one vertex for each matching edge, so both are optimal.`], ['Independent set', `The other $${n} - ${W.length} = ${al}$ vertices, $\\{${names(I)}\\}$, form a largest independent set.`], ['Bridges, cut vertices, diameter', `- Bridges: ${br.length ? edgeText(br) : 'none'}\n- Cut vertices: ${cut.length ? names(cut) : 'none'}\n- Diameter: ${dia}`], ['Check the options', four.map((x) => `- *${x[0]}* **${x[1] ? 'True' : 'False'}**. ${x[2]}`).join('\n')]],
      ver: 'All vertex subsets, matchings and shortest paths of the graph were tried.',
    }
  },
})
F({
  id: 'dm-isomorphic', s, tp: 'graphs', m: 2, w: 0.9, tpl: 'dm.graphmisc', tags: ['isomorphism', 'degree', 'cycles'], basis: ['cse-2012-cs-26', 'cse-2014-2-cs-51', 'cse-2015-2-cs-28'],
  gen(r) {
    const n = 6
    const G = randGraph(r, n, r.int(7, 9))
    const inv = (H) => { const a = adjOf(H); const d = a.map(sum); return [desc(d).join(', '), countCycles(H, 3), countCycles(H, 4), countCycles(H, 5), H.E.map(([x, y]) => [d[x], d[y]].sort().join('–')).sort().join(', ')] }
    const g = inv(G)
    const cand = new Map()
    for (let i = 0; i < 120; i++) {
      let E = G.E
      for (let j = r.int(1, 3); j > 0; j--) { const free = kn(n).E.filter(([a, b]) => !E.some(([c, d]) => a === c && b === d)); const out = r.int(0, E.length - 1); E = [...E.filter((_, z) => z !== out), r.pick(free)] }
      const H = { n, E }
      const h = inv(H)
      const at = h.findIndex((x, z) => x !== g[z])
      if (at < 0 || reach(H) > 1) continue
      if (!cand.has(h.join('/'))) cand.set(h.join('/'), [H, h, at])
    }
    const all = [...cand.values()]
    const hard = all.filter((x) => x[2] > 0)
    if (!hard.length) throw new Error('redraw')
    const first = r.sample(hard, Math.min(2, hard.length))
    const three = [...first, ...r.sample(all.filter((x) => !first.includes(x)), 3 - first.length)]
    if (three.length < 3) throw new Error('redraw')
    const re = (H) => { const p = r.shuffle(range(0, n - 1)); return { p, E: H.E.map(([a, b]) => [p[a], p[b]].sort()).sort((a, b) => a[0] - b[0] || a[1] - b[1]) } }
    const show = (E) => E.map(([a, b]) => `${a + 1}–${b + 1}`).join(', ')
    const c = re(G)
    const what = (h, at) => [`Its degree sequence is (${h[0]}), but the graph in the figure has (${g[0]}).`, `It has ${h[1]} triangle${h[1] === 1 ? '' : 's'}, but the graph in the figure has ${g[1]}.`, `It has ${h[2]} cycle${h[2] === 1 ? '' : 's'} of length 4, but the graph in the figure has ${g[2]}.`, `It has ${h[3]} cycle${h[3] === 1 ? '' : 's'} of length 5, but the graph in the figure has ${g[3]}.`, `Its edges join vertices with the degrees ${h[4]}, but in the figure they are ${g[4]}.`][at]
    const W = three.map(([H, h, at]) => { const x = re(H); must(!isoMap(G, { n, E: x.E }), 'not isomorphic'); return [show(x.E), what(h, at)] })
    must(isoMap(G, { n, E: c.E }), 'isomorphic')
    return {
      fig: drawG(G), t: `Which one of the following edge lists on the vertices 1, 2, 3, 4, 5, 6 describes a graph that is isomorphic to the graph shown in the figure?`,
      mcq: { c: [show(c.E), `The mapping ${range(0, n - 1).map((i) => `${L(i)} → ${c.p[i] + 1}`).join(', ')} sends edges to edges.`], w: W },
      ap: 'Isomorphic graphs agree on every property that does not depend on names. Compare degree sequences first, then the numbers of short cycles. Finish with an explicit mapping.', con: ['Graph isomorphism', 'Graph invariants', 'Degree sequence'],
      st: [['Properties of the given graph', `It has ${G.E.length} edges, the degree sequence (${g[0]}), ${g[1]} triangle${g[1] === 1 ? '' : 's'} and ${g[2]} cycle${g[2] === 1 ? '' : 's'} of length 4.`], ['Rule out three options', W.map((x) => `- ${x[0]}: ${x[1]}`).join('\n')], ['Give a mapping for the last one', `For ${show(c.E)} use ${range(0, n - 1).map((i) => `${L(i)} → ${c.p[i] + 1}`).join(', ')}. The ${G.E.length} edges of the figure go to the ${G.E.length} edges of the list.`]],
      pit: 'The same degree sequence does not prove that two graphs are isomorphic.', ver: 'All 720 mappings were tried for every option.',
    }
  },
})

/* ── Groups: orders and subgroups ── */
const phi = (n) => range(1, n).filter((x) => gcd(x, n) === 1).length
const divs = (n) => range(1, n).filter((d) => n % d === 0)
const lcm = (a, b) => (a / gcd(a, b)) * b
F({
  id: 'dm-element-orders', s, tp: 'groups', m: 2, w: 1.1, lv: 3, tpl: 'dm.order', tags: ['group', 'lagrange', 'modular-arithmetic', 'counting'], basis: ['cse-2024-2-cs-53', 'cse-2021-1-cs-34', 'cse-2020-cs-18', 'cse-2014-3-cs-3'],
  gen(r) {
    const Zn = (n) => `$\\mathbb{Z}_{${n}}$`
    const ordAdd = (x, n) => n / gcd(x, n)
    const V = r.pick([
      () => { const [a, b] = r.pick([[4, 6], [6, 10], [4, 8], [6, 9], [8, 12], [6, 15], [10, 15], [4, 10], [6, 8], [9, 12], [12, 18], [4, 12], [6, 12], [10, 12]]); const d = r.pick(divs(lcm(a, b)).filter((x) => x > 2)); const pr = divs(a).flatMap((x) => divs(b).filter((y) => lcm(x, y) === d).map((y) => [x, y])); const v = sum(pr.map(([x, y]) => phi(x) * phi(y))); const sub = r.bool(0.35); return { t: `Let $\\mathbb{Z}_n$ be the group $\\{0, 1, \\dots, n-1\\}$ under addition modulo $n$. The number of ${sub ? `cyclic subgroups of order ${d}` : `elements of order ${d}`} in the group $\\mathbb{Z}_{${a}} \\times \\mathbb{Z}_{${b}}$ is ______.`, v: sub ? v / phi(d) : v, st: [['Order of a pair', `The order of $(x, y)$ is the least common multiple of the order of $x$ in ${Zn(a)} and the order of $y$ in ${Zn(b)}.`], ['Elements of each order', `For every divisor $c$ of $n$, $\\mathbb{Z}_n$ has $\\varphi(c)$ elements of order $c$.`], ['List the cases', tbl(['order of $x$', 'order of $y$', 'number of pairs'], pr.map(([x, y]) => [x, y, `$${phi(x)} \\times ${phi(y)} = ${phi(x) * phi(y)}$`])) + `\n\nTogether: ${v}.`], ...(sub ? [['From elements to subgroups', `Each cyclic subgroup of order ${d} has $\\varphi(${d}) = ${phi(d)}$ generators, and different subgroups share none: $${v} / ${phi(d)} = ${v / phi(d)}$.`]] : [])], chk: () => { const S = range(0, a - 1).flatMap((x) => range(0, b - 1).map((y) => [x, y])); const o = ([x, y]) => { let q = 1; while ((q * x) % a || (q * y) % b) q++; return q }; const E = S.filter((z) => o(z) === d); return sub ? new Set(E.map(([x, y]) => range(0, d - 1).map((q) => `${(q * x) % a}.${(q * y) % b}`).sort().join())).size : E.length } } },
      () => { const [n, d] = r.pick([[4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [6, 5], [6, 3], [6, 2]]); const ty = parts2(n).filter((p) => p.reduce(lcm, 1) === d); const cnt = (p) => { let x = fact(n); for (const l of p) x /= l; for (const l of new Set(p)) x /= fact(p.filter((y) => y === l).length); return x }; const v = sum(ty.map(cnt)); return { t: `Let $S_{${n}}$ be the group of all permutations of ${n} objects under composition. The number of elements of order ${d} in $S_{${n}}$ is ______.`, v, st: [['Order of a permutation', 'Write it as disjoint cycles. Its order is the least common multiple of the cycle lengths.'], ['Possible cycle lengths', `The lengths add up to ${n}, and their least common multiple must be ${d}.\n\n${tbl(['cycle lengths', 'number of permutations'], ty.map((p) => [p.join(' + '), cnt(p)]))}`], ['Add', `$${ty.map(cnt).join(' + ')}${ty.length > 1 ? ` = ${v}` : ''}$`]], chk: () => { let c = 0; for (const p of perms(n)) { let q = p; let o = 1; while (q.some((x, i) => x !== i)) { q = q.map((x) => p[x]); o++ } if (o === d) c++ } return c } } },
      () => { const m = r.pick([7, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 24]); const U = range(1, m - 1).filter((x) => gcd(x, m) === 1); const o = (x) => { let [y, q] = [x, 1]; while (y !== 1) { y = (y * x) % m; q++ } return q }; const g = r.pick(U.filter((x) => o(x) > 2 || (m === 24 && x > 1))); const v = o(g); if (U.length === v) throw new Error('redraw'); let y = g; const ps = [y]; while (y !== 1) { y = (y * g) % m; ps.push(y) } return { t: `Let $G$ be the group of all integers in $\\{1, 2, \\dots, ${m - 1}\\}$ that have no common factor with ${m} except 1, under multiplication modulo ${m}. Let $H$ be the subgroup generated by ${g}. The number of distinct left cosets of $H$ in $G$ is ______.`, v: U.length / v, st: [['Size of $G$', `$|G| = \\varphi(${m}) = ${U.length}$`], [`Powers of ${g}`, `${ps.map((x, i) => `$${g}^{${i + 1}} \\equiv ${x}$`).join(', ')} modulo ${m}. So ${g} has order ${v}, and $|H| = ${v}$.`], ['Lagrange', `The cosets have equal size and cover $G$: $${U.length} / ${v} = ${U.length / v}$.`]], chk: () => new Set(U.map((a) => ps.map((h) => (a * h) % m).sort((x, z) => x - z).join())).size } },
      () => { const n = r.pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60]); const mode = r.int(0, 3); const d = r.pick(divs(n).filter((x) => x > 2 && x < n)); const e = r.int(8, 50); const v = [phi(n), phi(d), divs(n).length, gcd(n, e)][mode]; return { t: `Let $G$ be a cyclic group of order ${n}${mode === 3 ? ' with identity $e$' : ''}. The number of ${['elements of $G$ that generate $G$', `elements of order ${d} in $G$`, 'subgroups of $G$ (including $G$ and the subgroup with one element)', `elements $x$ of $G$ with $x^{${e}} = e$`][mode]} is ______.`, v, st: [['Describe the group', `Let $g$ be a generator. The elements are $g^0, g^1, \\dots, g^{${n - 1}}$, and $g^i$ has order $${n} / \\gcd(i, ${n})$.`], [[`$g^i$ is a generator when`, 'Use the subgroup of that order', 'Use the divisors', 'Turn it into a divisibility condition'][mode], [`$\\gcd(i, ${n}) = 1$. There are $\\varphi(${n}) = ${v}$ such values of $i$.`, `$G$ has exactly one subgroup of order ${d}, it is cyclic, and it contains all elements of order ${d}. They are its generators: $\\varphi(${d}) = ${v}$.`, `A cyclic group of order $n$ has exactly one subgroup for each divisor of $n$. The divisors of ${n} are ${divs(n).join(', ')}: ${v} subgroups.`, `$g^{${e}i} = e$ when ${n} divides $${e}i$. This has $\\gcd(${e}, ${n}) = ${v}$ solutions $i$ in $\\{0, \\dots, ${n - 1}\\}$.`][mode]]], chk: () => { const Z = range(0, n - 1); return [() => Z.filter((x) => new Set(Z.map((q) => (q * x) % n)).size === n).length, () => Z.filter((x) => new Set(Z.map((q) => (q * x) % n)).size === d).length, () => new Set(Z.map((x) => [...new Set(Z.map((q) => (q * x) % n))].sort().join())).size, () => Z.filter((x) => (x * e) % n === 0).length][mode]() } } },
      () => { const zs = r.pick([[2, 3, 4], [2, 2, 4], [2, 4, 6], [4, 4, 2], [3, 4, 6], [2, 6, 10], [3, 6, 9], [2, 2, 3], [4, 6, 8]]); const p = zs.every((z) => z % 3 === 0) ? 3 : r.pick([2, 2, 3]); const v = zs.reduce((a, z) => a * gcd(z, p), 1); if (v === 1) throw new Error('redraw'); return { t: `Let $\\mathbb{Z}_n$ be the group $\\{0, 1, \\dots, n-1\\}$ under addition modulo $n$. The number of elements of $${zs.map((z) => `\\mathbb{Z}_{${z}}`).join(' \\times ')}$ ${p === 2 ? 'that are their own inverses' : 'whose order divides 3'} is ______.`, v, st: [['Condition on each component', p === 2 ? `$(x, y, z)$ is its own inverse when $2x$, $2y$ and $2z$ are all 0 in their groups.` : `The order of $(x, y, z)$ divides 3 when $3x$, $3y$ and $3z$ are all 0 in their groups.`], ['Count in one component', `In $\\mathbb{Z}_n$ the equation $${p}x = 0$ has $\\gcd(${p}, n)$ solutions: ${zs.map((z) => `${gcd(z, p)} for $n = ${z}$`).join(', ')}.`], ['Multiply', `$${zs.map((z) => gcd(z, p)).join(' \\times ')} = ${v}$. The identity is included.`]], chk: () => { let c = 0; for (let a = 0; a < zs[0]; a++) for (let b = 0; b < zs[1]; b++) for (let d = 0; d < zs[2]; d++) if ([a, b, d].every((x, i) => zs[i] % 1 === 0 && ordAdd(x, zs[i]) % p === 0 ? ordAdd(x, zs[i]) === p : ordAdd(x, zs[i]) === 1)) c++; return c } } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Reduce the question to orders of elements: use least common multiples for products and cycles, and $\\varphi$ for cyclic groups.', con: ['Order of an element', 'Cyclic groups', 'Lagrange theorem'], st: V.st, ver: 'Going through all the elements gives the same number.', chk: V.chk }
  },
})
function parts2(n, mx = n) { return n === 0 ? [[]] : range(1, Math.min(n, mx)).reverse().flatMap((x) => parts2(n - x, x).map((p) => [x, ...p])) }
pool({
  id: 'dm-pool-lagrange', s, tp: 'groups', m: 1, w: 1, tpl: 'dm.order', tags: ['group', 'subgroup', 'lagrange'], basis: ['cse-2018-cs-19', 'cse-2014-3-cs-50', 'cse-2021-1-cs-34', 'cse-2020-cs-18'],
  stem: 'Which of the following statements about finite groups is/are TRUE?',
  idea: 'By Lagrange, the order of a subgroup, and so the order of an element, divides the order of the group. The reverse direction is not true in general, but it holds for prime divisors (Cauchy) and for cyclic groups.',
  items: [
    ['A group of order 35 cannot have a subgroup of order 10.', true, '10 does not divide 35.'],
    ['Every group of order 13 is cyclic.', true, '13 is prime, so every element except the identity has order 13 and generates the group.'],
    ['Every group of order 6 is abelian.', false, '$S_3$ has order 6 and is not abelian.'],
    ['Every group of order 4 is abelian.', true, 'It has an element of order 4, or every element is its own inverse. Both cases give an abelian group.'],
    ['Every group of order 4 is cyclic.', false, R`In $\mathbb{Z}_2 \times \mathbb{Z}_2$ no element has order 4.`],
    ['A group of order 15 can have an element of order 6.', false, 'The order of an element divides the order of the group, and 6 does not divide 15.'],
    ['If every element of a group is its own inverse, then the group is abelian.', true, '$ab = (ab)^{-1} = b^{-1}a^{-1} = ba$.'],
    ['Every abelian group of finite order is cyclic.', false, R`$\mathbb{Z}_2 \times \mathbb{Z}_2$ is abelian but not cyclic.`],
    ['Every cyclic group is abelian.', true, '$g^i g^j = g^{i+j} = g^j g^i$.'],
    ['Every subgroup of a cyclic group is cyclic.', true, 'The smallest positive power of the generator in the subgroup generates it.'],
    ['If all proper subgroups of a group are cyclic, then the group is cyclic.', false, '$S_3$ has only cyclic proper subgroups, but it is not cyclic.'],
    ['Every group of order 10 has an element of order 5.', true, 'By the theorem of Cauchy, there is an element of order $p$ for each prime $p$ that divides the order.'],
    ['For every divisor $d$ of the order of a group, the group has a subgroup of order $d$.', false, 'The group of even permutations of 4 objects has order 12 but no subgroup of order 6.'],
    ['The largest proper subgroup of a group of order 77 has order at most 11.', true, 'The proper divisors of 77 are 1, 7 and 11.'],
    ['In a group of order $n$, $x^n$ is the identity for every element $x$.', true, 'The order of $x$ divides $n$.'],
    ['A group of even order always has an element, other than the identity, that is its own inverse.', true, 'Elements that differ from their inverse come in pairs, and the identity is alone. An even total needs one more element that is its own inverse.'],
    ['The union of two subgroups of a group is always a subgroup.', false, R`In $\mathbb{Z}_6$, $\{0, 2, 4\} \cup \{0, 3\}$ does not contain $2 + 3 = 5$.`],
    ['The intersection of two subgroups of a group is always a subgroup.', true, 'It contains the identity and is closed under products and inverses, because both subgroups are.'],
    ['If a group has exactly two subgroups, then its order is a prime number.', true, 'Any element other than the identity generates the whole group, so it is cyclic. A cyclic group has one subgroup for each divisor, so the order has exactly two divisors.'],
    ['If $a$ and $b$ are elements of a group with orders 2 and 3, then the order of $ab$ is always 6.', false, 'In $S_3$ a swap has order 2 and a 3-cycle has order 3, but their product is a swap of order 2.'],
  ],
})

/* ── Partial orders ── */
// Points (x, height) and covering pairs (lower, upper)
const POSETS = [
  [[[2, 0], [0, 1], [2, 1], [4, 1], [0, 2], [2, 2], [4, 2], [2, 3]], [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6], [4, 7], [5, 7], [6, 7]]],
  [[[2, 0], [1, 1], [3, 1], [1, 2], [3, 2], [2, 3]], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 5], [4, 5]]],
  [[[1, 0], [3, 0], [1, 1], [3, 1], [2, 2], [2, 3]], [[0, 2], [0, 3], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]],
  [[[2, 0], [1, 1], [1, 2], [3, 1.5], [2, 3], [2, 4]], [[0, 1], [1, 2], [2, 4], [0, 3], [3, 4], [4, 5]]],
  [[[2, 0], [2, 1], [0, 2], [2, 2], [4, 2], [2, 3]], [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]]],
  [[[1, 0], [0, 1], [2, 1], [1, 2], [3, 2], [2, 3]], [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]]],
  [[[2, 0], [1, 1], [3, 1], [0, 2], [1.6, 2], [3, 2], [4, 2]], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]],
  [[[2, 0], [0, 1], [2, 1], [4, 1], [1, 2], [3, 2], [2, 3]], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5], [4, 6], [5, 6]]],
  [[[0, 0], [2, 0], [0, 1], [2, 1], [4, 1], [1, 2]], [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5]]],
  [[[2, 0], [0, 1], [2, 1], [4, 1], [2, 2], [4, 2], [3, 3]], [[0, 1], [0, 2], [0, 3], [2, 4], [3, 5], [4, 6], [5, 6], [1, 4]]],
  [[[1, 0], [3, 0], [2, 1], [1, 2], [3, 2]], [[0, 2], [1, 2], [2, 3], [2, 4]]],
  [[[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [2, 2]], [[0, 3], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5]]],
]
function posetOf(r, okN = () => true) {
  const [pts0, cov0] = r.pick(POSETS.filter((x) => okN(x[0].length)))
  const n = pts0.length
  const H = Math.max(...pts0.map((x) => x[1]))
  const up = r.bool()
  const mir = r.bool()
  const p = r.shuffle(range(0, n - 1))
  const pts = Array(n)
  pts0.forEach(([x, y], i) => (pts[p[i]] = [mir ? 4 - x : x, up ? H - y : y]))
  const cov = cov0.map(([a, b]) => (up ? [p[b], p[a]] : [p[a], p[b]])).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const le = range(0, n - 1).map((i) => range(0, n - 1).map((j) => i === j))
  for (const [a, b] of cov) le[a][b] = true
  for (let q = 0; q < n; q++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (le[i][q] && le[q][j]) le[i][j] = true
  const nm = 'abcdefgh'
  const fig = () => graphFig(pts.map(([x, y], i) => ({ id: i, label: nm[i], x: 50 + x * 80, y: 40 + (H - y) * 78 })), cov, { title: `Hasse diagram. Lines from the lower to the upper element: ${cov.map(([a, b]) => `${nm[a]} to ${nm[b]}`).join(', ')}`, w: 420, h: 80 + H * 78, r: 17 })
  return { n, cov, le, nm, fig }
}
F({
  id: 'dm-hasse', s, tp: 'posets', m: 2, w: 1, tpl: 'dm.poset', tags: ['hasse-diagram', 'lattice', 'partial-order'], basis: ['cse-2015-1-cs-34', 'cse-2017-2-cs-21', 'cse-2025-2-cs-32'],
  gen(r) {
    const { n, le, nm, fig } = posetOf(r)
    const V = range(0, n - 1)
    const g = (i) => `$${nm[i]}$`
    const S = (xs) => (xs.length ? `$\\{${xs.map((i) => nm[i]).join(', ')}\\}$` : 'empty')
    const minl = V.filter((i) => V.every((j) => i === j || !le[j][i]))
    const maxl = V.filter((i) => V.every((j) => i === j || !le[i][j]))
    const ub = (i, j) => V.filter((q) => le[i][q] && le[j][q])
    const lb = (i, j) => V.filter((q) => le[q][i] && le[q][j])
    const lub = (i, j) => ub(i, j).find((q) => ub(i, j).every((z) => le[q][z]))
    const glb = (i, j) => lb(i, j).find((q) => lb(i, j).every((z) => le[z][q]))
    const inc = V.flatMap((i) => V.filter((j) => j > i && !le[i][j] && !le[j][i]).map((j) => [i, j]))
    const badU = inc.find(([i, j]) => lub(i, j) === undefined)
    const badL = inc.find(([i, j]) => glb(i, j) === undefined)
    const lat = !badU && !badL
    let chain = []
    const goC = (c) => { if (c.length > chain.length) chain = c; for (const j of V) if (!c.includes(j) && le[c.at(-1)][j]) goC([...c, j]) }
    V.forEach((i) => goC([i]))
    let anti = []
    for (let m = 1; m < 1 << n; m++) { const v = bits(m); if (v.length > anti.length && v.every((a) => v.every((b) => a === b || (!le[a][b] && !le[b][a])))) anti = v }
    const whyU = ([i, j]) => { const u = ub(i, j); return u.length ? `The upper bounds of ${g(i)} and ${g(j)} are ${S(u)}, and none of them is below all the others.` : `${g(i)} and ${g(j)} have no upper bound.` }
    const whyL = ([i, j]) => { const u = lb(i, j); return u.length ? `The lower bounds of ${g(i)} and ${g(j)} are ${S(u)}, and none of them is above all the others.` : `${g(i)} and ${g(j)} have no lower bound.` }
    const near = (v) => r.pick([v, v, v + 1, v > 1 ? v - 1 : v + 1])
    const bank = [
      ['The poset is a lattice.', lat, lat ? 'Every two elements have a least upper bound and a greatest lower bound.' : badU ? whyU(badU) : whyL(badL)],
      ['The poset has a least element.', minl.length === 1, minl.length === 1 ? `${g(minl[0])} is below every other element.` : `The minimal elements are ${S(minl)}. With more than one minimal element there is no least element.`],
      ['The poset has a greatest element.', maxl.length === 1, maxl.length === 1 ? `${g(maxl[0])} is above every other element.` : `The maximal elements are ${S(maxl)}. With more than one maximal element there is no greatest element.`],
      (() => { const v = near(chain.length); return [`A longest chain has ${v} elements.`, v === chain.length, `A longest chain is ${chain.map(g).join(' < ')}, with ${chain.length} elements.`] })(),
      (() => { const v = near(anti.length); return [`A largest set of pairwise incomparable elements has ${v} element${v === 1 ? '' : 's'}.`, v === anti.length, `A largest such set is ${S(anti)}, with ${anti.length} elements.`] })(),
      (() => { const [i, j] = r.pick(badU && r.bool() ? [badU] : inc); const l = lub(i, j); if (l === undefined) return [`The elements ${g(i)} and ${g(j)} have a least upper bound.`, false, whyU([i, j])]; const u = ub(i, j); const x = r.pick([l, l, ...u]); return [`The least upper bound of ${g(i)} and ${g(j)} is ${g(x)}.`, x === l, `Their upper bounds are ${S(u)}, and the least of these is ${g(l)}.`] })(),
      (() => { const [i, j] = r.pick(badL && r.bool() ? [badL] : inc); const l = glb(i, j); if (l === undefined) return [`The elements ${g(i)} and ${g(j)} have a greatest lower bound.`, false, whyL([i, j])]; const u = lb(i, j); const x = r.pick([l, l, ...u]); return [`The greatest lower bound of ${g(i)} and ${g(j)} is ${g(x)}.`, x === l, `Their lower bounds are ${S(u)}, and the greatest of these is ${g(l)}.`] })(),
      ...(lat ? (() => { let w = null; for (const a of V) for (const b of V) for (const c of V) if (!w && glb(a, lub(b, c)) !== lub(glb(a, b), glb(a, c))) w = [a, b, c]; const [a, b, c] = w ?? []; return [[R`The poset is a lattice in which $x \land (y \lor z) = (x \land y) \lor (x \land z)$ for all $x, y, z$, where $\lor$ is the least upper bound and $\land$ is the greatest lower bound.`, !w, w ? `Take $x = ${nm[a]}$, $y = ${nm[b]}$, $z = ${nm[c]}$: the left side is $${nm[glb(a, lub(b, c))]}$ and the right side is $${nm[lub(glb(a, b), glb(a, c))]}$.` : 'The equation holds for every choice of three elements. The lattice contains neither of the two forbidden five-element sublattices.']] })() : []),
    ]
    const four = r.sample(bank, 4)
    if (!four.some((x) => x[1])) throw new Error('redraw')
    return {
      fig: fig(), t: `The figure shows the Hasse diagram of a partial order on the set $\\{${V.map((i) => nm[i]).join(', ')}\\}$. An element is less than another one if there is an upward path between them. Which of the following statements is/are TRUE?`, msq: four,
      ap: 'Read the order as upward paths. For bounds, list all common upper (or lower) bounds first, and then look for the least (or greatest) one among them.', con: ['Hasse diagram', 'Least upper bound', 'Lattice'],
      st: [['Minimal and maximal elements', `Minimal: ${S(minl)}. Maximal: ${S(maxl)}.`], ['Is it a lattice?', lat ? 'Check every pair of incomparable elements. Each pair has a least upper bound and a greatest lower bound, so it is a lattice.' : `No. ${badU ? whyU(badU) : whyL(badL)}`], ['Check the options', four.map((x) => `- *${x[0]}* **${x[1] ? 'True' : 'False'}**. ${x[2]}`).join('\n')]],
      pit: 'A minimal element is not always a least element. A least element must be below all the others.', ver: 'All pairs of elements were tested by a program.',
    }
  },
})
F({
  id: 'dm-linear-extensions', s, tp: 'posets', m: 2, w: 1, lv: 3, tpl: 'dm.poset', tags: ['linear-extension', 'partial-order', 'counting', 'hasse-diagram'], basis: ['cse-2024-2-cs-24', 'cse-2017-2-cs-21'],
  gen(r) {
    const { n, cov, le, nm, fig } = posetOf(r, (x) => x <= 7)
    const V = range(0, n - 1)
    const inc = V.flatMap((i) => V.filter((j) => i !== j && !le[i][j] && !le[j][i]).map((j) => [i, j]))
    const extra = r.bool(0.6) ? [r.pick(inc)] : []
    const rel = [...cov, ...extra]
    // Number of ways to have placed exactly the elements of a set
    let layer = new Map([[0, 1]])
    const rows = []
    for (let i = 1; i <= n; i++) {
      const nx = new Map()
      for (const [m, c] of layer) for (const v of V) if (!((m >> v) & 1) && rel.every(([a, b]) => b !== v || (m >> a) & 1)) nx.set(m | (1 << v), (nx.get(m | (1 << v)) ?? 0) + c)
      layer = nx
      rows.push([i, [...nx].map(([m, c]) => `$\\{${bits(m).map((x) => nm[x]).join(', ')}\\}$: ${c}`).join('; ')])
    }
    const v = [...layer.values()][0]
    if (v < 3) throw new Error('redraw')
    const word = r.bool(0.4)
    const ex = extra.length ? extra[0] : null
    const t = word
      ? `${n} jobs ${V.map((i) => `$${nm[i]}$`).join(', ')} run one after another on one machine. The following rules must hold: ${andList(cov.map(([a, b]) => `$${nm[a]}$ before $${nm[b]}$`))}. The number of orders of the ${n} jobs that satisfy all the rules${ex ? ` and in which $${nm[ex[0]]}$ runs before $${nm[ex[1]]}$` : ''} is ______.`
      : `The figure shows the Hasse diagram of a partial order $P$ on the set $\\{${V.map((i) => nm[i]).join(', ')}\\}$. The number of total orders on this set that contain $P$${ex ? ` and in which $${nm[ex[0]]}$ is less than $${nm[ex[1]]}$` : ''} is ______.`
    return {
      ...(word ? {} : { fig: fig() }), t, nat: v, ap: 'Build the order from its smallest element upwards. An element can be placed only when everything below it is already placed. Count the ways for each set of placed elements.', con: ['Linear extension', 'Topological order', 'Counting by stages'],
      st: [['Rule for the next element', `The order starts with an element that has nothing below it${ex ? `. The extra condition acts as one more rule: $${nm[ex[0]]}$ before $${nm[ex[1]]}$` : ''}.`], ['Count by stages', `For each set of placed elements, add the numbers of ways of the smaller sets that lead to it.\n\n${tbl(['elements placed', 'set: number of ways'], rows)}`], ['Read the answer', `When all ${n} elements are placed, the number of ways is **${v}**.`]],
      ver: `Testing all $${n}! = ${fact(n)}$ orders gives the same count.`, chk: () => { let c = 0; for (const p of perms(n)) { const at = Array(n); p.forEach((x, i) => (at[x] = i)); if (rel.every(([a, b]) => at[a] < at[b])) c++ } return c },
    }
  },
})

/* ── Generating functions ── */
const mul = (a, b, n) => range(0, n).map((i) => sum(range(0, i).map((j) => (a[j] ?? 0) * (b[i - j] ?? 0))))
const pow = (a, q, n) => (q === 0 ? [1] : mul(pow(a, q - 1, n), a, n))
F({
  id: 'dm-generating-function', s, tp: 'recurrences', m: 2, w: 1.6, tpl: 'dm.genfun', tags: ['generating-function', 'recurrence', 'counting'], basis: ['cse-2016-1-cs-26', 'cse-2017-2-cs-47', 'cse-2018-cs-1', 'cse-2022-cs-26'],
  gen(r) {
    const V = r.pick([
      () => { const q = r.int(3, 4); const a = r.int(0, 2); const w = r.int(3, 6); const n = q * a + r.int(w, 2 * w); const m = n - q * a; const js = range(0, q).filter((j) => m >= j * w); const ways = js.map((j) => C(m - j * w + q - 1, q - 1)); const v = sum(js.map((j, i) => (-1) ** j * C(q, j) * ways[i])); const xp = (i) => (i === 0 ? '1' : i === 1 ? 'x' : `x^{${i}}`); return { t: `The coefficient of $x^{${n}}$ in the polynomial $(${w > 3 ? `${xp(a)} + ${xp(a + 1)} + \\cdots + ${xp(a + w - 1)}` : range(a, a + w - 1).map(xp).join(' + ')})^{${q}}$ is ______.`, v, st: [['Closed form', `The bracket is $${a ? `${xp(a)} \\cdot ` : ''}\\frac{1 - x^{${w}}}{1 - x}$. So the product is $${a ? `x^{${a * q}} ` : ''}(1 - x^{${w}})^{${q}} (1 - x)^{-${q}}$.`], ['What is needed', `${a ? `Take out $x^{${a * q}}$: we` : 'We'} need the coefficient of $x^{${m}}$ in $(1 - x^{${w}})^{${q}} (1 - x)^{-${q}}$. The coefficient of $x^i$ in $(1-x)^{-${q}}$ is $\\binom{i + ${q - 1}}{${q - 1}}$.`], ['Combine', `$${js.map((j, i) => `${j ? (j % 2 ? '- ' : '+ ') : ''}${C(q, j)} \\times ${ways[i]}`).join(' ')} = ${v}$`]], chk: () => pow(range(0, a + w - 1).map((i) => +(i >= a)), q, n)[n] } },
      () => { const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4]]); const n = r.int(4, 7); const v = (b ** (n + 1) - a ** (n + 1)) / (b - a); const f = (z) => `(1 - ${z === 1 ? '' : z}x)`; return { t: `Let $\\frac{1}{${f(a)}${f(b)}} = \\sum_{n \\ge 0} a_n x^n$. The value of $a_{${n}}$ is ______.`, v, st: [['Partial fractions', `$\\frac{1}{${f(a)}${f(b)}} = \\frac{1}{${b - a}}\\left(\\frac{${b}}{${f(b).slice(1, -1)}} - \\frac{${a}}{${f(a).slice(1, -1)}}\\right)$`], ['General coefficient', `$a_n = \\frac{${b}^{n+1} - ${a === 1 ? '1' : `${a}^{n+1}`}}{${b - a}}$`], ['Compute', `$a_{${n}} = \\frac{${b ** (n + 1)} - ${a ** (n + 1)}}{${b - a}} = ${v}$`]], chk: () => mul(range(0, n).map((i) => a ** i), range(0, n).map((i) => b ** i), n)[n] } },
      () => { const [p, q] = [r.int(2, 4), r.int(2, 4)]; const n = r.int(5, 9); const is = range(0, p); const v = sum(is.map((i) => C(p, i) * C(n - i + q - 1, q - 1))); return { t: `The coefficient of $x^{${n}}$ in the power series of $\\frac{(1 + x)^{${p}}}{(1 - x)^{${q}}}$ is ______.`, v, st: [['Two known series', `$(1 + x)^{${p}} = \\sum \\binom{${p}}{i} x^i$ and $(1 - x)^{-${q}} = \\sum \\binom{j + ${q - 1}}{${q - 1}} x^j$.`], ['Terms with $i + j = ' + n + '$', tbl(['$i$', `$\\binom{${p}}{i}$`, `$\\binom{${n} - i + ${q - 1}}{${q - 1}}$`], is.map((i) => [i, C(p, i), C(n - i + q - 1, q - 1)]))], ['Add the products', `$${is.map((i) => C(p, i) * C(n - i + q - 1, q - 1)).join(' + ')} = ${v}$`]], chk: () => mul(pow([1, 1], p, n), pow(Array(n + 1).fill(1), q, n), n)[n] } },
      () => { const c = r.pick([[1, 2, 5], [1, 2, 4], [1, 3, 5], [2, 3, 5], [1, 2, 3], [1, 3, 4]]); const n = r.int(9, 15); const by = range(0, Math.floor(n / c[2])).map((z) => [z, range(0, Math.floor((n - z * c[2]) / c[1])).filter((y) => (n - z * c[2] - y * c[1]) % c[0] === 0).length]); const v = sum(by.map((x) => x[1])); const f = c.map((x) => `(1 - x${x > 1 ? `^${x}` : ''})`).join(''); return { t: `The coefficient of $x^{${n}}$ in the power series of $\\frac{1}{${f}}$ is ______.`, v, st: [['Meaning of the coefficient', `Each factor $\\frac{1}{1 - x^d}$ is $1 + x^d + x^{2d} + \\cdots$. So the coefficient counts the non-negative integer solutions of $${c.map((d, i) => `${d === 1 ? '' : d}${'uvw'[i]}`).join(' + ')} = ${n}$.`], ['Fix $w$', tbl(['$w$', `solutions $(u, v)$ of $${c[0] === 1 ? '' : c[0]}u + ${c[1]}v = ${n} - ${c[2]}w$`], by)], ['Add', `$${by.map((x) => x[1]).join(' + ')} = ${v}$`]], chk: () => c.map((d) => range(0, n).map((i) => +(i % d === 0))).reduce((x, y) => mul(x, y, n))[n] } },
      () => { const [p, q] = [r.int(1, 3), r.int(1, 3)]; const [c, d] = [r.int(1, 3), r.pick([-2, -1, 1, 2, 3])]; const n = r.int(4, 6); const a = [c, d + p * c]; for (let i = 2; i <= n; i++) a.push(p * a[i - 1] + q * a[i - 2]); if (a[n] <= 0) throw new Error('redraw'); const co = (z, x) => `${Math.abs(z) === 1 ? '' : Math.abs(z)}${x}`; return { t: `Let $G(x) = \\sum_{n \\ge 0} a_n x^n = \\frac{${c} ${d < 0 ? '-' : '+'} ${co(d, 'x')}}{1 - ${co(p, 'x')} - ${co(q, 'x^2')}}$. The value of $a_{${n}}$ is ______.`, v: a[n], st: [['Multiply by the denominator', `$G(x)(1 - ${co(p, 'x')} - ${co(q, 'x^2')}) = ${c} ${d < 0 ? '-' : '+'} ${co(d, 'x')}$. Compare the coefficients of each power of $x$.`], ['First two values', `$a_0 = ${c}$. From $a_1 ${p === 1 ? '- a_0' : `- ${p}a_0`} = ${d}$ we get $a_1 = ${a[1]}$.`], ['Recurrence', `For $n \\ge 2$: $a_n = ${co(p, 'a_{n-1}')} + ${co(q, 'a_{n-2}')}$. This gives ${range(2, n).map((i) => `$a_{${i}} = ${a[i]}$`).join(', ')}.`]], chk: () => { let inv = [1]; let term = [1]; for (let i = 1; i <= n; i++) { term = mul(term, [0, p, q], n); inv = range(0, n).map((j) => (inv[j] ?? 0) + term[j]) } return mul([c, d], inv, n)[n] } } },
      () => {
        const p = r.int(1, 5); const q = r.int(1, 6)
        const ser = ([u, v, e]) => { const base = pow(Array(9).fill(1), e, 8); return mul([u, v], base, 8) }
        const form = ([u, v, e]) => `$\\frac{${u || ''}${v ? `${v < 0 ? (u ? ' - ' : '-') : u ? ' + ' : ''}${Math.abs(v) === 1 ? '' : Math.abs(v)}x` : ''}}{(1 - x)^${e}}$`
        const a = range(0, 8).map((n) => p * n + q)
        const c = [q, p - q, 2]
        must(ser(c).every((x, i) => x === a[i]), 'closed form')
        const w = [[q, p, 2], [q, p + q, 2], [p, q - p, 2], [q, 0, 2], [q, p - q, 3], [p + q, -q, 2]].filter((z) => ser(z).some((x, i) => x !== a[i])).map((z) => { const y = ser(z); const i = y.findIndex((x, j) => x !== a[j]); return [form(z), `The coefficient of $x^{${i}}$ is ${y[i]}, but $a_{${i}} = ${a[i]}$.`] })
        const pt = `${p === 1 ? '' : p}n + ${q}`
        return { t: `Which one of the following is the generating function $\\sum_{n \\ge 0} a_n x^n$ of the sequence $a_n = ${pt}$, $n = 0, 1, 2, \\dots$?`, mcq: { c: [form(c), 'Its first coefficients agree with the sequence, and the derivation holds for all $n$.'], w: r.shuffle(w) }, st: [['Two basic series', `$\\sum x^n = \\frac{1}{1-x}$ and $\\sum n x^n = \\frac{x}{(1-x)^2}$.`], ['Combine them', `$\\frac{${p === 1 ? '' : p}x}{(1-x)^2} + \\frac{${q}}{1-x} = \\frac{${p === 1 ? '' : p}x + ${q}(1 - x)}{(1-x)^2}$, which is ${form(c)}.`]] }
      },
    ])()
    return { t: V.t, ...(V.mcq ? { mcq: V.mcq } : { nat: V.v, chk: V.chk }), ap: 'Write the function with the known series of $1/(1-x)^k$, and collect the terms that give the wanted power of $x$.', con: ['Generating functions', 'Power series', 'Binomial series'], st: V.st, ver: 'Multiplying the series term by term gives the same coefficients.' }
  },
})

/* ── Sets ── */
const SETS = (() => {
  // Subsets of a universe of 3 elements as bit masks
  const U = 7
  const no = (a) => U & ~a
  const sub = (a, b) => (a & ~b) === 0
  const it = [
    [R`$A - (B \cup C) = (A - B) \cap (A - C)$`, true, 'Both sides hold the elements of $A$ that are neither in $B$ nor in $C$.', (a, b, c) => (a & no(b | c)) === (a & no(b) & a & no(c))],
    [R`$A - (B \cap C) = (A - B) \cap (A - C)$`, false, 'An element of $A$ that is in $B$ but not in $C$ is only on the left side.', (a, b, c) => (a & no(b & c)) === (a & no(b) & no(c))],
    [R`$(A - B) - C = A - (B \cup C)$`, true, 'Both sides hold the elements of $A$ that are neither in $B$ nor in $C$.', (a, b, c) => (a & no(b) & no(c)) === (a & no(b | c))],
    [R`$(A - B) - C = A - (B - C)$`, false, 'An element of $A$ and $C$ that is not in $B$ is only on the right side.', (a, b, c) => (a & no(b) & no(c)) === (a & no(b & no(c)))],
    [R`$(A \cup B) - C = (A - C) \cup (B - C)$`, true, 'An element outside $C$ is in $A \\cup B$ exactly when it is in $A - C$ or in $B - C$.', (a, b, c) => ((a | b) & no(c)) === ((a & no(c)) | (b & no(c)))],
    [R`$A \cup (B - C) = (A \cup B) - C$`, false, 'An element of $A$ and $C$ is only on the left side.', (a, b, c) => (a | (b & no(c))) === ((a | b) & no(c))],
    [R`$A \cap (B - C) = (A \cap B) - (A \cap C)$`, true, 'An element of $A$ is in $A \\cap C$ exactly when it is in $C$.', (a, b, c) => (a & b & no(c)) === (a & b & no(a & c))],
    [R`$A \cup (B - C) = (A \cup B) - (A \cup C)$`, false, 'Elements of $A$ are on the left side but never on the right side.', (a, b, c) => (a | (b & no(c))) === ((a | b) & no(a | c))],
    [R`$A \,\triangle\, (B \,\triangle\, C) = (A \,\triangle\, B) \,\triangle\, C$`, true, 'Both sides hold the elements that are in an odd number of the three sets.', (a, b, c) => (a ^ (b ^ c)) === ((a ^ b) ^ c)],
    [R`$A \cap (B \,\triangle\, C) = (A \cap B) \,\triangle\, (A \cap C)$`, true, 'An element of $A$ is in exactly one of $B$ and $C$ when it is in exactly one of $A \\cap B$ and $A \\cap C$.', (a, b, c) => (a & (b ^ c)) === ((a & b) ^ (a & c))],
    [R`$A \cup (B \,\triangle\, C) = (A \cup B) \,\triangle\, (A \cup C)$`, false, 'Elements of $A$ are on the left side. On the right side they are in both sets, so they cancel.', (a, b, c) => (a | (b ^ c)) === ((a | b) ^ (a | c))],
    [R`If $A \cup B = A \cup C$, then $B = C$.`, false, R`Take $A = \{1\}$, $B = \{1\}$ and $C = \emptyset$.`, (a, b, c) => (a | b) !== (a | c) || b === c],
    [R`If $A \cap B = A \cap C$, then $B = C$.`, false, R`Take $A = \emptyset$ and any two different sets $B$ and $C$.`, (a, b, c) => (a & b) !== (a & c) || b === c],
    [R`If $A \cup B = A \cup C$ and $A \cap B = A \cap C$, then $B = C$.`, true, 'The second condition fixes the part inside $A$, and the first one fixes the part outside $A$.', (a, b, c) => !((a | b) === (a | c) && (a & b) === (a & c)) || b === c],
    [R`If $A \,\triangle\, B = A \,\triangle\, C$, then $B = C$.`, true, R`Take the symmetric difference with $A$ on both sides: $A \,\triangle\, A = \emptyset$.`, (a, b, c) => (a ^ b) !== (a ^ c) || b === c],
    [R`If $A - B = A - C$, then $B = C$.`, false, 'The condition says nothing about the elements outside $A$.', (a, b, c) => (a & no(b)) !== (a & no(c)) || b === c],
    [R`If $A \subseteq B \cup C$, then $A \subseteq B$ or $A \subseteq C$.`, false, R`Take $A = \{1, 2\}$, $B = \{1\}$ and $C = \{2\}$.`, (a, b, c) => !sub(a, b | c) || sub(a, b) || sub(a, c)],
    [R`$A - B = B - A$ if and only if $A = B$.`, true, 'The two differences have no common element, so they are equal only when both are empty.', (a, b) => ((a & no(b)) === (b & no(a))) === (a === b)],
    [R`$2^{A \cap B} = 2^A \cap 2^B$, where $2^X$ is the power set of $X$.`, true, 'A set is a subset of $A \\cap B$ exactly when it is a subset of $A$ and of $B$.', (a, b) => range(0, 7).every((x) => sub(x, a & b) === (sub(x, a) && sub(x, b)))],
    [R`$2^{A \cup B} = 2^A \cup 2^B$, where $2^X$ is the power set of $X$.`, false, R`Take $A = \{1\}$ and $B = \{2\}$: $\{1, 2\}$ is only on the left side.`, (a, b) => range(0, 7).every((x) => sub(x, a | b) === (sub(x, a) || sub(x, b)))],
  ]
  for (const x of it) { let ok = true; for (const [a, b, c] of words(8, 3)) if (!x[3](a, b, c)) { ok = false; break } must(ok === x[1], x[0]) }
  return it.map((x) => x.slice(0, 3))
})()
pool({
  id: 'dm-pool-set-identities', s, tp: 'sets', m: 1, w: 1.5, tpl: 'dm.sets', tags: ['set-identities', 'symmetric-difference', 'power-set'], basis: ['cse-2014-2-cs-50', 'cse-2015-1-cs-16', 'cse-2015-2-cs-18', 'cse-2015-3-cs-23'],
  stem: R`For sets $X$ and $Y$, let $X - Y$ be the set of elements of $X$ that are not in $Y$, and let $X \,\triangle\, Y = (X - Y) \cup (Y - X)$. Which of the following statements is/are TRUE for all sets $A$, $B$ and $C$?`,
  idea: 'Follow one element. It is in or out of each of the three sets, so there are only eight cases. An identity holds when both sides agree in all eight. For a claim with "if", try sets with one or two elements.',
  items: SETS,
})

/* ── Planar graphs ── */
F({
  id: 'dm-planar-euler', s, tp: 'graphs', m: 1, w: 1.5, tpl: 'dm.planar', tags: ['planar-graph', 'euler-formula', 'planarity'], basis: ['cse-2012-cs-17', 'cse-2015-1-cs-54', 'cse-2021-1-cs-16', 'cse-2014-3-cs-52'],
  gen(r) {
    const inf = 'The outer (unbounded) face is counted as a face.'
    // Start with single vertices and add edges: an edge joins two components or splits a face.
    const build = (V, E, c) => { let [comp, f] = [V, 1]; for (let i = 0; i < E; i++) if (comp > c) comp--; else f++; return f }
    const V = r.pick([
      () => { const n = r.int(8, 20); const e = n + r.int(2, 2 * n - 7); const what = r.int(0, 2); const f = e - n + 2; const v = [f, e, n][what]; return { t: `A connected planar simple graph has ${[`${n} vertices and ${e} edges`, `${n} vertices, and its planar drawing has ${f} faces`, `${e} edges, and its planar drawing has ${f} faces`][what]}. The number of ${['faces in a planar drawing', 'edges', 'vertices'][what]} of the graph is ______. ${inf}`, v, st: [['Euler formula', 'For a connected planar graph, $V - E + F = 2$.'], ['Put in the numbers', [`$F = 2 - ${n} + ${e} = ${f}$`, `$E = ${n} + ${f} - 2 = ${e}$`, `$V = 2 + ${e} - ${f} = ${n}$`][what]]], chk: () => (what === 0 ? build(n, e, 1) : what === 1 ? range(n - 1, 80).find((x) => build(n, x, 1) === f) : range(1, e + 1).find((x) => build(x, e, 1) === f)) } },
      () => { const c = r.int(2, 5); const n = r.int(12, 24); const e = n + r.int(0, 8); const f = e - n + 1 + c; return { t: `A planar simple graph has ${n} vertices, ${e} edges and exactly ${c} connected components. The number of faces in a planar drawing of the graph is ______. ${inf}`, v: f, st: [['Euler formula with components', 'For a planar graph with $c$ components, $V - E + F = 1 + c$, because all components share the outer face or lie inside one another.'], ['Put in the numbers', `$F = 1 + ${c} - ${n} + ${e} = ${f}$`]], pit: 'The formula with 2 on the right side is only for connected graphs.', chk: () => build(n, e, c) } },
      () => { const d = r.int(3, 4); const n = d === 3 ? 2 * r.int(3, 12) : r.int(8, 20); const e = (n * d) / 2; const f = e - n + 2; return { t: `A connected planar simple graph has ${n} vertices, and every vertex has degree ${d}. The number of faces in a planar drawing of the graph is ______. ${inf}`, v: f, st: [['Edges', `The degrees add up to $${n} \\times ${d} = ${n * d}$, so $E = ${e}$.`], ['Euler formula', `$F = 2 - ${n} + ${e} = ${f}$`]], chk: () => build(n, e, 1) } },
      () => { const n = r.int(6, 25); const g = r.int(0, 2); const v = [3 * n - 6, 2 * n - 4, 0][g]; if (g === 2) { const f = 2 * n - 4; return { t: `A connected planar simple graph has ${n} vertices, and every face of its planar drawing, also the outer one, is bounded by a cycle of length 3. The number of faces is ______.`, v: f, st: [['Count edges by faces', 'Every edge is on two faces, so $3F = 2E$ and $E = 3F/2$.'], ['Euler formula', `$${n} - \\frac{3F}{2} + F = 2$, so $F = 2(${n} - 2) = ${f}$.`]], chk: () => range(2, 100).find((x) => x % 2 === 0 && n - (3 * x) / 2 + x === 2) } } return { t: `The maximum number of edges in a planar simple graph with ${n} vertices${g ? ' that has no triangle (cycle of length 3)' : ''} is ______.`, v, st: [['Edges and faces', `In a largest such graph every face has at least ${g ? 4 : 3} edges on its boundary, and every edge is counted twice: $${g ? 4 : 3}F \\le 2E$.`], ['Euler formula', g ? `$2 = V - E + F \\le V - E/2$, so $E \\le 2V - 4 = ${v}$.` : `$2 = V - E + F \\le V - E/3$, so $E \\le 3V - 6 = ${v}$.`], ['It can be reached', g ? `The complete bipartite graph $K_{2,${n - 2}}$ is planar, has no triangle and has ${v} edges.` : `Take a planar drawing and add edges until every face is a triangle.`]], chk: () => Math.max(...range(n, 3 * n).filter((x) => (g ? 4 : 3) * build(n, x, 1) <= 2 * x)) } },
      () => { const q = r.int(4, 12); const [tr, qd, big] = r.pick([[8, 6, null], [8, 18, null], [2 * q, 0, [2, q]], [0, q, [2, q]], [q, 0, [1, q]], [q, q, [1, q]]]); const F0 = tr + qd + (big ? big[0] : 0); if (big && (big[1] < 5)) throw new Error('redraw'); const e = (3 * tr + 4 * qd + (big ? big[0] * big[1] : 0)) / 2; const v = e - F0 + 2; const ls = [[tr, 3], [qd, 4], ...(big ? [big] : [])].filter((x) => x[0]); const poly = { 3: 'triangles', 4: 'quadrilaterals' }; return { t: `The faces of a convex polyhedron are ${andList(ls.map(([c, z]) => `${c} ${poly[z] && c > 1 ? poly[z] : `polygon${c > 1 ? 's' : ''} with ${z} sides`}`))}. The number of vertices of the polyhedron is ______.`, v, st: [['Edges', `Each edge belongs to two faces: $E = (${ls.map(([c, z]) => `${c} \\times ${z}`).join(' + ')}) / 2 = ${e}$.`], ['Faces', `$F = ${ls.map((x) => x[0]).join(' + ')} = ${F0}$`], ['Euler formula', `The corners and edges of a convex polyhedron form a connected planar graph: $V = 2 + ${e} - ${F0} = ${v}$.`]], chk: () => range(4, 200).find((x) => build(x, e, 1) === F0) } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Get the number of edges from degrees or from face lengths (each edge is counted twice), then use the Euler formula.', con: ['Euler formula', 'Handshaking for faces', 'Planar graphs'], st: V.st, ...(V.pit ? { pit: V.pit } : {}), chk: V.chk }
  },
})

/* ── Modular exponentiation ── */
F({
  id: 'dm-modular-power', s, tp: 'groups', m: 1, w: 1.1, tpl: 'dm.modexp', tags: ['modular-arithmetic', 'number-theory', 'group'], basis: ['cse-2016-2-cs-29', 'cse-2019-cs-21'],
  gen(r) {
    const mp = (a, b, m) => { let x = 1 % m; for (let i = 0; i < b; i++) x = (x * a) % m; return x }
    const big = (a, b, m) => Number(BigInt(a) ** BigInt(b) % BigInt(m))
    const ord = (a, m) => { let [x, q] = [a % m, 1]; while (x !== 1) { x = (x * a) % m; q++ } return q }
    const chain = (a, m, q) => range(1, q).map((i) => `$${a}^{${i}} \\equiv ${mp(a, i, m)}$`).join(', ')
    const V = r.pick([
      () => { const m = r.pick([7, 11, 13, 17, 19, 23]); const a = r.int(2, m - 1); const b = r.int(40, 900); const e = b % (m - 1); if (bits(e).length < 2) throw new Error('redraw'); const v = mp(a, b, m); const sq = bits(e); return { t: `The value of $${a}^{${b}} \\bmod ${m}$ is ______.`, v, st: [['Reduce the exponent', `${m} is prime and does not divide ${a}, so $${a}^{${m - 1}} \\equiv 1 \\pmod{${m}}$. Since $${b} = ${m - 1} \\times ${Math.floor(b / (m - 1))} + ${e}$, we need $${a}^{${e}} \\bmod ${m}$.`], ['Square again and again', `${range(0, sq.at(-1)).map((i) => `$${a}^{${2 ** i}} \\equiv ${mp(a, 2 ** i, m)}$`).join(', ')}`], ['Combine', `$${e} = ${sq.map((i) => 2 ** i).join(' + ')}$, so the result is $${sq.map((i) => mp(a, 2 ** i, m)).join(' \\times ')} \\equiv ${v} \\pmod{${m}}$.`]], chk: () => big(a, b, m) } },
      () => { const m = r.pick([9, 10, 14, 15, 16, 18, 20, 21, 25, 100]); const a = r.pick(m === 100 ? [7, 43, 49, 51, 57, 99, 93, 101] : [3, 7, 8, 11, 13, 17, 19, 23].filter((x) => gcd(x, m) === 1 && x % m > 1)); const b = r.int(50, 999); const o = ord(a, m); if (o > 12) throw new Error('redraw'); const e = b % o; const v = mp(a, b, m); if (m === 100 && v < 10) throw new Error('redraw'); return { t: m === 100 ? `The last two digits of $${a}^{${b}}$ form the number ______.` : `The remainder when $${a}^{${b}}$ is divided by ${m} is ______.`, v, st: [['Find when the powers repeat', `Modulo ${m}: ${chain(a, m, o)}.`], ['Reduce the exponent', `The powers repeat with period ${o}, and $${b} = ${o} \\times ${Math.floor(b / o)} + ${e}$.`], ['Answer', e ? `$${a}^{${b}} \\equiv ${a}^{${e}} \\equiv ${v} \\pmod{${m}}$` : `The exponent is a multiple of ${o}, so the remainder is 1.`]], chk: () => big(a, b, m) } },
      () => { const m = r.pick([7, 9, 10, 11, 13]); const [a, c] = r.sample([2, 3, 4, 5, 6, 7, 8].filter((x) => gcd(x, m) === 1 && x % m > 1), 2); const [b, d] = [r.int(20, 200), r.int(20, 200)]; const [x, y] = [mp(a, b, m), mp(c, d, m)]; const [o1, o2] = [ord(a, m), ord(c, m)]; return { t: `The remainder when $${a}^{${b}} + ${c}^{${d}}$ is divided by ${m} is ______.`, v: (x + y) % m, st: [['First power', `The powers of ${a} modulo ${m} repeat with period ${o1}: ${range(1, o1).map((i) => mp(a, i, m)).join(', ')}. Since $${b} \\bmod ${o1} = ${b % o1}$, the first power leaves ${x}.`], ['Second power', `The powers of ${c} modulo ${m} repeat with period ${o2}: ${range(1, o2).map((i) => mp(c, i, m)).join(', ')}. Since $${d} \\bmod ${o2} = ${d % o2}$, the second power leaves ${y}.`], ['Add', `$(${x} + ${y}) \\bmod ${m} = ${(x + y) % m}$`]], chk: () => Number((BigInt(a) ** BigInt(b) + BigInt(c) ** BigInt(d)) % BigInt(m)) } },
      () => { const m = r.int(15, 60); const a = r.int(5, m - 2); if (gcd(a, m) !== 1) throw new Error('redraw'); const v = range(1, m - 1).find((x) => (a * x) % m === 1); const rows = []; let [p, q] = [m, a]; while (q) { rows.push(`$${p} = ${Math.floor(p / q)} \\times ${q} + ${p % q}$`); [p, q] = [q, p % q] } return { t: `Consider the group of integers in $\\{1, 2, \\dots, ${m - 1}\\}$ that have no common factor with ${m} except 1, under multiplication modulo ${m}. The inverse of ${a} in this group is ______.`, v, st: [['What is needed', `Find $x$ with $${a}x \\equiv 1 \\pmod{${m}}$.`], ['Euclid', `${rows.join(', ')}. The last non-zero remainder is 1, so the inverse exists.`], ['Work backwards', `$${a} \\times ${v} = ${a * v} = ${(a * v - 1) / m} \\times ${m} + 1$, so $x = ${v}$.`]], chk: () => mp(a, phi(m) - 1, m) } },
    ])()
    return { t: V.t, nat: V.v, ap: 'Powers of a number modulo $m$ repeat. Find the period, reduce the exponent, and compute a small power.', con: ['Modular arithmetic', 'Order of an element'], st: V.st, ver: 'Exact arithmetic with big integers gives the same value.', chk: V.chk }
  },
})
