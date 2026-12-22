/* Algorithms: predicted question families. */
import { F, pool, R, k, code, tbl, range, sum, C, fact, gcd, lg, graphFig, circlePts, gridPts } from '../lib.mjs'
const s = 'algo'

/* ── Weighted graph helpers ── */
const LETTERS = 'ABCDEFGH'
/** Random connected graph on n vertices with m edges and the given weights. */
function rgraph(r, n, m, ws) {
  const V = [...LETTERS.slice(0, n)]
  const E = []
  const has = new Set()
  const add = (a, b) => { const [x, y] = a < b ? [a, b] : [b, a]; if (x === y || has.has(x + y)) return; has.add(x + y); E.push([x, y]) }
  const p = r.shuffle(V)
  for (let i = 1; i < n; i++) add(p[i], p[r.int(0, i - 1)])
  while (E.length < m) add(r.pick(V), r.pick(V))
  const w = r.sample(ws, m)
  return { V, E: E.map((e, i) => [...e, w[i]]).sort((a, b) => a[2] - b[2]) }
}
function kruskal(V, E) {
  const f = Object.fromEntries(V.map((v) => [v, v]))
  const find = (x) => (f[x] === x ? x : find(f[x]))
  const T = []
  const log = []
  for (const [a, b, w] of [...E].sort((x, y) => x[2] - y[2])) { const [p, q] = [find(a), find(b)]; const ok = p !== q; if (ok) { f[p] = q; T.push([a, b, w]) } log.push([`${a}${b}`, w, ok ? 'taken' : 'rejected: closes a cycle']) }
  return { T, w: sum(T.map((e) => e[2])), log }
}
const describe = (E, d) => E.map(([a, b, w]) => `${a}${d ? '→' : '–'}${b}${w === undefined ? '' : ` (${w})`}`).join(', ')
function* subsets(a, m, i = 0, cur = []) { if (cur.length === m) { yield cur; return } for (let j = i; j < a.length; j++) yield* subsets(a, m, j + 1, [...cur, a[j]]) }
const spanning = (V, T) => kruskal(V, T.map((e) => [e[0], e[1], 1])).T.length === V.length - 1 && T.length === V.length - 1

/* ── MST ── */
pool({
  id: 'algo-pool-mst', s, tp: 'mst', m: 2, w: 3, tpl: 'algo.mstprop', tags: ['minimum-spanning-tree', 'cut-property', 'cycle-property'], basis: ['cse-2025-1-cs-8', 'cse-2025-2-cs-27', 'cse-2026-1-cs-39'],
  stem: 'Let $G$ be a connected undirected graph with at least three vertices, no parallel edges and positive edge weights. Which of the following statements is/are TRUE?',
  idea: 'Use the cut property (a lightest edge across a cut belongs to some MST) and the cycle property (an edge that is strictly heaviest on a cycle belongs to no MST).',
  items: [
    ['If all edge weights are distinct, $G$ has exactly one minimum spanning tree.', true, 'In every cut the lightest edge is unique, so every MST must contain the same edges.'],
    ['If $G$ has exactly one minimum spanning tree, all its edge weights are distinct.', false, 'If $G$ is itself a tree, it has one MST even when all weights are equal.'],
    ['Adding the same positive constant to every edge weight does not change the set of minimum spanning trees.', true, 'Every spanning tree has $n - 1$ edges, so all totals grow by the same amount.'],
    ['Adding the same positive constant to every edge weight does not change the shortest path between any two vertices.', false, 'A path with more edges grows by more, so a different path can become the shortest.'],
    ['Multiplying every edge weight by the same positive constant changes neither the minimum spanning trees nor the shortest paths.', true, 'Every total is scaled by the same factor, so all comparisons stay the same.'],
    ['An edge that is strictly the heaviest on some cycle belongs to no minimum spanning tree.', true, 'Replacing it by another edge of the cycle gives a cheaper spanning tree.'],
    ['The heaviest edge of $G$ never belongs to a minimum spanning tree.', false, 'If that edge is a bridge, every spanning tree must contain it.'],
    ['If all weights are distinct, the lightest edge of $G$ belongs to every minimum spanning tree.', true, "It is the lightest edge across the cut that separates its two ends. Kruskal's algorithm always takes it first."],
    ['If all weights are distinct, the second lightest edge of $G$ belongs to every minimum spanning tree.', true, "Two edges cannot form a cycle in a graph without parallel edges, so Kruskal's algorithm always accepts the second one."],
    ['If all weights are distinct, the third lightest edge of $G$ belongs to every minimum spanning tree.', false, 'It may close a triangle with the two lightest edges.'],
    ['The path between two vertices in a minimum spanning tree of $G$ is always a shortest path between them in $G$.', false, 'In a triangle with weights 2, 2 and 3, the MST path of weight 4 is longer than the direct edge of weight 3.'],
    ['Replacing every edge weight by its square does not change the set of minimum spanning trees.', true, 'Squaring keeps the order of positive weights, and only the order matters to an MST.'],
    ['Among all paths between $u$ and $v$, the path in a minimum spanning tree minimises the weight of the heaviest edge.', true, 'If some path had a lighter maximum, one of its edges could replace the heaviest tree edge and give a cheaper tree.'],
    ['If the weight of one edge outside a minimum spanning tree $T$ is increased, $T$ is still a minimum spanning tree.', true, 'The weight of $T$ is unchanged and no other spanning tree becomes cheaper.'],
    ['If the weight of one edge of a minimum spanning tree $T$ is decreased, $T$ may no longer be a minimum spanning tree.', false, '$T$ falls by the full amount and no other tree can fall by more, so $T$ stays minimum.'],
  ],
})
F({
  id: 'algo-mst-formula', s, tp: 'mst', m: 2, w: 2, tpl: 'algo.mstweight', tags: ['minimum-spanning-tree', 'complete-graph'], basis: ['cse-2020-cs-49', 'cse-2016-1-cs-39', 'cse-2025-1-cs-54'],
  gen(r) {
    const n = r.int(8, 30)
    const c = r.int(2, 5)
    const V = r.pick([
      [`$|i - j|$ multiplied by ${c}`, (i, j) => c * Math.abs(i - j), `The lightest edges join consecutive vertices and weigh ${c}. They already form a path through all the vertices.`, `$${n - 1} \\times ${c} = ${c * (n - 1)}$`],
      [`$i + j + ${c}$`, (i, j) => i + j + c, 'For a fixed vertex $j$ the lightest edge goes to vertex 1, so the star centred at vertex 1 is minimum.', `$\\sum_{j=2}^{${n}} (j + ${c + 1}) = ${sum(range(2, n).map((j) => j + c + 1))}$`],
      [`$\\max(i, j) + ${c}$`, (i, j) => Math.max(i, j) + c, 'Vertex $j$ needs an edge towards the smaller vertices, and each such edge weighs $j$ plus the constant, whichever smaller vertex is used.', `$\\sum_{j=2}^{${n}} (j + ${c}) = ${sum(range(2, n).map((j) => j + c))}$`],
      [`$i \\times j$`, (i, j) => i * j, 'For every vertex $j > 1$ the lightest edge is the one to vertex 1, with weight $j$, so the star centred at vertex 1 is minimum.', `$\\sum_{j=2}^{${n}} j = ${sum(range(2, n))}$`],
      [`$${c}$ if $i + j$ is odd and $1$ otherwise`, (i, j) => ((i + j) % 2 ? c : 1), 'Edges of weight 1 join vertices of the same parity. They connect all the odd vertices together and all the even vertices together, which gives two components.', `One edge of weight ${c} joins the two parts: $(${n} - 2) \\times 1 + ${c} = ${n - 2 + c}$`],
    ])
    const W = range(1, n).map(String)
    const E = []
    for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) E.push([String(i), String(j), V[1](i, j)])
    const w = kruskal(W, E).w
    return {
      t: `Let G be a complete undirected graph on ${n} vertices numbered 1 to ${n}. The weight of the edge between vertices $i$ and $j$ ($i \\ne j$) is ${V[0]}. The weight of a minimum spanning tree of G is ______.`,
      nat: w,
      ap: "Think as Kruskal's algorithm does: find the lightest edges first and see how much of the graph they connect.",
      con: ["Kruskal's algorithm", 'Cut property'],
      st: [['Find the light edges', V[2]], ['Count the tree edges', `A spanning tree has $${n} - 1 = ${n - 1}$ edges.`], ['Add the weights', `${V[3]}.`]],
      ver: "Running Kruskal's algorithm on all the edges gives the same total.",
    }
  },
})
F({
  id: 'algo-mst-fig', s, tp: 'mst', m: 2, w: 1.5, tpl: 'algo.mstweight', tags: ['minimum-spanning-tree', 'kruskal'], basis: ['cse-2025-1-cs-54', 'cse-2015-1-cs-43'],
  gen(r) {
    const n = 6
    const { V, E } = rgraph(r, n, 9, range(1, 14))
    const K = kruskal(V, E)
    // Largest integer weight that keeps a tree edge in every/some MST.
    const e = r.pick(K.T.filter(([a, b]) => { const rest = E.filter((x) => !(x[0] === a && x[1] === b)); return kruskal(V, rest).T.length === n - 1 }))
    const ask = e && r.bool()
    let best = 0
    if (ask) { const rest = kruskal(V, E.filter((x) => x !== e && !(x[0] === e[0] && x[1] === e[1]))); best = rest.w - (K.w - e[2]) }
    const fig = graphFig(circlePts(V), E, { title: `Weighted undirected graph with edges ${describe(E)}` })
    return {
      t: ask ? `Consider the weighted undirected graph shown in the figure. Suppose the weight of the edge ${e[0]}${e[1]} is replaced by a positive integer $x$, and all other weights stay the same. The largest value of $x$ for which the edge ${e[0]}${e[1]} belongs to at least one minimum spanning tree is ______.` : 'The weight of a minimum spanning tree of the graph shown in the figure is ______.',
      fig, nat: ask ? best : K.w,
      ap: ask ? `The edge can be used as long as no strictly lighter edge crosses the cut that is left when ${e[0]}${e[1]} is removed from the tree.` : "Take the edges in increasing order of weight and skip any edge that closes a cycle (Kruskal's algorithm).",
      con: ["Kruskal's algorithm", ask ? 'Cut property' : 'Cycle check'],
      st: [['Kruskal on the given weights', tbl(['Edge', 'Weight', 'Decision'], K.log)], ask ? ['Remove the edge from the tree', `Without ${e[0]}${e[1]}, the tree falls into two parts. The lightest other edge that joins the two parts has weight ${best}.`] : ['Add the weights', `$${K.T.map((x) => x[2]).join(' + ')} = ${K.w}$`], ...(ask ? [['Largest weight', `With $x \\le ${best}$ the edge is a lightest one across this cut and belongs to some MST. With $x = ${best + 1}$ it is strictly heavier than another crossing edge and belongs to none. So the answer is **${best}**.`]] : [])],
      ...(ask ? { chk: () => { let m = 0; const tot = (x, force) => { let b = Infinity; const EE = E.map((y) => (y === e || (y[0] === e[0] && y[1] === e[1]) ? [y[0], y[1], x] : y)); for (const T of subsets(EE, n - 1)) { if (force && !T.some((y) => y[0] === e[0] && y[1] === e[1])) continue; if (spanning(V, T)) b = Math.min(b, sum(T.map((y) => y[2]))) } return b }; for (let x = 1; x <= 16; x++) if (tot(x, true) === tot(x, false)) m = x; return m } } : { chk: () => { let b = Infinity; for (const T of subsets(E, n - 1)) if (spanning(V, T)) b = Math.min(b, sum(T.map((y) => y[2]))); return b } }),
    }
  },
})
F({
  id: 'algo-mst-count', s, tp: 'mst', m: 2, w: 1, tpl: 'algo.mstcount', tags: ['minimum-spanning-tree', 'counting'], basis: ['cse-2024-2-cs-49', 'cse-2021-1-cs-17', 'cse-2018-cs-47'],
  gen(r) {
    for (;;) {
      const n = 6
      const g = rgraph(r, n, 9, range(1, 14))
      const E = g.E.map(([a, b]) => [a, b, r.int(1, 3)])
      const V = g.V
      let best = Infinity
      let c = 0
      for (const T of subsets(E, n - 1)) { if (!spanning(V, T)) continue; const w = sum(T.map((x) => x[2])); if (w < best) { best = w; c = 1 } else if (w === best) c++ }
      if (c < 3 || c > 24) continue
      // Per weight class: number of ways, by the matrix-tree style contraction.
      const comp = (es) => { const f = Object.fromEntries(V.map((v) => [v, v])); const find = (x) => (f[x] === x ? x : find(f[x])); for (const [a, b] of es) f[find(a)] = find(b); return find }
      const rows = []
      for (const w of [1, 2, 3]) {
        const find = comp(E.filter((x) => x[2] < w))
        const cls = E.filter((x) => x[2] === w)
        const useful = cls.filter((x) => find(x[0]) !== find(x[1]))
        const nodes = [...new Set(V.map(find))]
        const Q = useful.map((x) => [find(x[0]), find(x[1]), 1])
        const need = kruskal(nodes, Q).T.length
        let ways = 0
        for (const T of subsets(Q, need)) if (kruskal(nodes, T).T.length === need) ways++
        rows.push([w, cls.map((x) => x[0] + x[1]).join(', ') || '–', useful.map((x) => x[0] + x[1]).join(', ') || '–', need, need ? ways : 1])
      }
      if (rows.reduce((a, x) => a * x[4], 1) !== c) throw new Error('class product')
      return {
        t: 'The number of distinct minimum spanning trees of the weighted undirected graph shown in the figure is ______.',
        fig: graphFig(circlePts(V), E, { title: `Weighted undirected graph with edges ${describe(E)}` }),
        nat: c,
        ap: 'Process the weights from the lightest. Every MST uses the same number of edges of each weight, and the choices within one weight do not affect those of another, so the counts multiply.',
        con: ['Counting MSTs', "Kruskal's algorithm"],
        st: [['Handle each weight class', `Merge everything connected by lighter edges, then count the ways to connect the pieces with edges of the current weight.\n\n${tbl(['Weight', 'Edges', 'Edges that join different pieces', 'Edges needed', 'Ways'], rows)}`], ['Multiply', `$${rows.map((x) => x[4]).join(' \\times ')} = ${c}$. Each such tree weighs ${best}.`]],
        ver: `Checking every spanning tree of the graph finds exactly ${c} of weight ${best}.`,
      }
    }
  },
})

/* ── Recurrences and growth ── */
F({
  id: 'algo-rec-mcq', s, tp: 'complexity', m: 2, w: 3, tpl: 'algo.rec', tags: ['recurrence', 'master-theorem', 'time-complexity'], basis: ['cse-2025-1-cs-10', 'cse-2026-1-cs-7', 'cse-2026-2-cs-15', 'cse-2024-1-cs-32'],
  gen(r) {
    const a = r.int(2, 4)
    const b = r.pick([2, 3, 4])
    const d = r.int(1, 2)
    const p = r.int(2, 5)
    const TH = (x) => `$T(n) = \\Theta(${x})$`
    const e = (x) => (x === 1 ? 'n' : x === 0 ? '1' : `n^{${x}}`)
    const V = [
      () => { const q = b ** d; return { rec: `T(n) = ${q}\\,T(n/${b}) + ${e(d)}`, ans: `${e(d)} \\log n`, w: [[e(d), 'This drops the log factor: every level of the recursion tree costs the same, and there are $\\Theta(\\log n)$ levels.'], [`n^{${d + 1}}`, 'The leaves contribute only as much as each other level.'], [`${e(d)} \\log^2 n`, 'Only one log factor appears when the extra work has no log factor of its own.']], st: [['Compare with the leaf term', `$n^{\\log_{${b}} ${q}} = ${e(d)}$, the same order as the extra work $${e(d)}$.`], ['Cost per level', `At depth $i$ there are $${q}^i$ calls of size $n/${b}^i$. Their total work is $${q}^i (n/${b}^i)^{${d}} = ${e(d)}$.`], ['Add the levels', `$\\log_{${b}} n$ levels, each costing $${e(d)}$, give $\\Theta(${e(d)} \\log n)$.`]] } },
      () => { const q = b ** (d + 1); return { rec: `T(n) = ${q}\\,T(n/${b}) + ${e(d)} \\log n`, ans: e(d + 1), w: [[`${e(d)} \\log n`, 'This is only the work at the root; the leaves cost more.'], [`${e(d + 1)} \\log n`, 'A log factor would appear only if every level cost the same.'], [`${e(d)} \\log^2 n`, 'This would need the leaf term to match $' + e(d) + '$.']], st: [['Compare with the leaf term', `$n^{\\log_{${b}} ${q}} = n^{${d + 1}}$.`], ['Which side is larger', `$${e(d)} \\log n = O(n^{${d + 1} - \\epsilon})$ for a small $\\epsilon > 0$, so the leaves dominate (case 1 of the master theorem).`], ['Conclude', `$T(n) = \\Theta(${e(d + 1)})$.`]] } },
      () => ({ rec: `T(n) = ${a}\\,T(n - 1) + ${a}^n`, ans: `n\\,${a}^n`, w: [[`${a}^n`, 'This is the size of each term, but there are $n$ equal terms.'], [`n^2 ${a}^n`, 'There are only $n$ terms, not $n^2$.'], [`${a + 1}^n`, `The growth is $${a}^n$ times a polynomial, which is smaller than $${a + 1}^n$.`]], st: [['Divide by the growth factor', `Let $S(n) = T(n)/${a}^n$. Then $S(n) = S(n-1) + 1$.`], ['Solve', '$S(n) = \\Theta(n)$.'], ['Return to T', `$T(n) = ${a}^n S(n) = \\Theta(n\\,${a}^n)$.`]] }),
      () => ({ rec: `T(n) = ${p === 5 ? 1 : p}\\,T(\\sqrt{n}) + \\log_2 n`.replace('= 1\\,', '= '), ans: p === 5 ? '\\log n' : p === 2 ? '\\log n \\log\\log n' : `(\\log n)^{\\log_2 ${p}}`.replace('(\\log n)^{\\log_2 4}', '(\\log n)^2'), w: [[p === 5 ? '\\log n \\log\\log n' : '\\log n', p === 5 ? 'The sizes of the terms halve, so the log log n levels do not all cost the same.' : 'This counts the work at the root only.'], ['\\log\\log n', 'This counts the levels, not the work done on them.'], ['\\sqrt{n} \\log n', 'The problem size falls to $\\sqrt n$, but the work depends only on $\\log n$.']], st: [['Change the variable', `Put $n = 2^m$ and $S(m) = T(2^m)$: $S(m) = ${p === 5 ? '' : p}S(m/2) + m$.`], ['Solve for S', p === 5 ? '$m + m/2 + m/4 + \\dots = \\Theta(m)$.' : p === 2 ? 'Every level costs $m$ and there are $\\log m$ levels: $S(m) = \\Theta(m \\log m)$.' : `The leaves dominate: $S(m) = \\Theta(m^{\\log_2 ${p}})$.`], ['Substitute back', 'Replace $m$ by $\\log_2 n$.']] }),
      () => { const [x, y] = r.pick([[2, 3], [2, 4], [3, 4], [2, 5], [3, 5]]); return { rec: `T(n) = T(n/${x}) + T(n/${y}) + n`, ans: 'n', w: [['n \\log n', `This would need the fractions to add up to 1, but $1/${x} + 1/${y} < 1$.`], ['n^2', 'Each level does less work than the one above it.'], ['n^{\\log_2 3}', 'The work at the root dominates; the number of leaves is smaller than $n$.']], st: [['Work on each level', `The subproblem sizes add up to $\\left(\\frac{1}{${x}} + \\frac{1}{${y}}\\right) n = \\frac{${x + y}}{${x * y}} n$.`], ['Add the levels', `The work shrinks by the factor $${x + y}/${x * y} < 1$ on each level, so the total is a geometric series: at most $n / (1 - ${x + y}/${x * y})$.`], ['Conclude', 'The total is $O(n)$, and the root alone costs $n$: $\\Theta(n)$.']] } },
      () => { const [x, y, z] = r.pick([[1, 2, 3], [1, 3, 4], [1, 4, 5], [2, 3, 5], [1, 9, 10]]); return { rec: `T(n) = T(${x === 1 ? 'n' : `${x}n`}/${z}) + T(${y}n/${z}) + n`, ans: 'n \\log n', w: [['n', 'The fractions add up to exactly 1, so the work does not shrink from level to level.'], ['n^2', 'Both parts are constant fractions of $n$, so the depth is $O(\\log n)$, not $n$.'], ['n \\log\\log n', 'The depth of the recursion tree is $\\Theta(\\log n)$.']], st: [['Work on each level', `$${x}/${z} + ${y}/${z} = 1$, so every complete level costs exactly $n$.`], ['Number of levels', `The shortest branch has $\\log_{${z}${x === 1 ? '' : `/${x}`}} n$ levels and the longest $\\log_{${z}/${y}} n$. Both are $\\Theta(\\log n)$.`], ['Conclude', '$T(n) = \\Theta(n \\log n)$.']] } },
      () => ({ rec: `T(n) = ${b}\\,T(n/${b}) + n \\log n`, ans: 'n \\log^2 n', w: [['n \\log n', 'This is the cost of the root level only.'], ['n^2', 'No level costs more than $n \\log n$.'], ['n \\log\\log n', 'This is even less than the work at the root.']], st: [['Compare with the leaf term', `$n^{\\log_{${b}} ${b}} = n$, and the extra work is larger only by a log factor, not by a power of $n$.`], ['Cost per level', `At depth $i$ the total work is $n \\log(n/${b}^i)$.`], ['Add the levels', `$\\sum_i n (\\log n - i \\log ${b}) = \\Theta(n \\log^2 n)$.`]] }),
    ]
    const v = r.pick(V)()
    return {
      t: `Consider the recurrence\n\n$$${v.rec}$$\n\nwhere $T(n)$ is a positive constant for small $n$. Which one of the following is correct?`,
      mcq: { c: [TH(v.ans), 'It is the sum of the work over all levels of the recursion tree.'], w: v.w.map(([x, y]) => [TH(x), y]) },
      ap: 'Compare the work on successive levels of the recursion tree: growing means the leaves dominate, equal means a log factor, shrinking means the root dominates.',
      con: ['Recurrences', 'Recursion tree'],
      st: v.st,
    }
  },
})
F({
  id: 'algo-rec-exact', s, tp: 'complexity', m: 2, w: 1.5, tpl: 'algo.rec', tags: ['recurrence', 'exact-solution'], basis: ['cse-2024-1-cs-32', 'cse-2020-cs-2'],
  gen(r) {
    const c = r.int(1, 5)
    const kk = r.int(5, 8)
    const [a, d] = [r.int(2, 3), r.int(1, 4)]
    const V = r.pick([
      () => { const n = 2 ** kk; const T = (x) => (x === 1 ? c : 2 * T(x / 2) + x); return [`T(1) = ${c}, \\quad T(n) = 2T(n/2) + n \\text{ for } n = 2^k,\\ k \\ge 1`, n, T(n), [['Divide by n', 'With $n = 2^k$, let $S(k) = T(2^k)/2^k$. Then $S(k) = S(k - 1) + 1$ and $S(0) = ' + c + '$.'], ['Solve', `$S(k) = k + ${c}$, so $T(n) = n(\\log_2 n + ${c})$.`], ['Substitute', `$T(${n}) = ${n} \\times (${kk} + ${c}) = ${n * (kk + c)}$`]]] },
      () => { const n = kk + 1; const T = (x) => (x === 0 ? c : a * T(x - 1) + d); return [`T(0) = ${c}, \\quad T(n) = ${a}T(n-1) + ${d} \\text{ for } n \\ge 1`, n, T(n), [['Find the fixed point', `$x = ${a}x + ${d}$ gives $x = -${d}${a === 3 ? '/2' : ''}$.`], ['Solve', `$T(n) = \\left(${c} + \\frac{${d}}{${a - 1}}\\right) ${a}^n - \\frac{${d}}{${a - 1}}$`], ['Substitute', `$${a}^{${n}} = ${a ** n}$, so $T(${n}) = ${T(n)}$.`]]] },
      () => { const n = r.int(20, 60); const T = (x) => (x === 1 ? c : T(x - 1) + 2 * x); return [`T(1) = ${c}, \\quad T(n) = T(n-1) + 2n \\text{ for } n \\ge 2`, n, T(n), [['Unroll', `$T(n) = ${c} + 2(2 + 3 + \\dots + n)$`], ['Closed form', `$T(n) = ${c} + n(n+1) - 2$`], ['Substitute', `$${c} + ${n} \\times ${n + 1} - 2 = ${T(n)}$`]]] },
      () => { const n = 2 ** kk; const T = (x) => (x === 1 ? c : 3 * T(x / 2) + 1); return [`T(1) = ${c}, \\quad T(n) = 3T(n/2) + 1 \\text{ for } n = 2^k,\\ k \\ge 1`, n, T(n), [['Change the variable', `With $n = 2^k$ and $S(k) = T(2^k)$: $S(k) = 3S(k-1) + 1$, $S(0) = ${c}$.`], ['Solve', `$S(k) = \\left(${c} + \\frac12\\right) 3^k - \\frac12$`], ['Substitute', `$k = ${kk}$ and $3^{${kk}} = ${3 ** kk}$, so $T(${n}) = ${T(n)}$.`]]] },
    ])()
    return { t: `Consider the recurrence\n\n$$${V[0]}$$\n\nThe value of $T(${V[1]})$ is ______.`, nat: V[2], ap: 'Find a closed form by unrolling or by a change of variable, then substitute.', con: ['Solving recurrences exactly'], st: V[3], ver: 'Applying the recurrence step by step from the base case gives the same value.' }
  },
})
F({
  id: 'algo-growth', s, tp: 'complexity', m: 1, w: 1.5, tpl: 'algo.growth', tags: ['asymptotic-notation', 'growth-rate'], basis: ['cse-2021-1-cs-3', 'cse-2026-2-cs-14', 'cse-2017-1-cs-4'],
  gen(r) {
    // [tex, comparison key: (power of 2^n..), log2 of f at n = 2^L for big L]
    const L = 4000
    const P = [['\\log_2 \\log_2 n', Math.log2(Math.log2(L)), 'doubly logarithmic'], ['(\\log_2 n)^3', 3 * Math.log2(L), 'a power of $\\log n$'], ['2^{\\sqrt{\\log_2 n}}', Math.sqrt(L), 'above every power of $\\log n$ but below every power of $n$'], ['\\sqrt{n}', L / 2, '$n^{0.5}$'], ['n / \\log_2 n', L - Math.log2(L), 'a little below $n$'], ['n \\log_2 n', L + Math.log2(L), 'a little above $n$'], ['n^{1.5}', 1.5 * L, '$n^{1.5}$'], ['4^{\\log_2 n}', 2 * L, '$4^{\\log_2 n} = n^2$'], ['n^2 \\log_2 n', 2 * L + Math.log2(L), 'a little above $n^2$'], ['n^{\\log_2 n}', L * L, '$2^{(\\log n)^2}$, above every polynomial'], ['1.5^n', 1e6, 'exponential'], ['2^n', 1.5e6, 'exponential with a larger base'], ['n!', 1e8, '$2^{\\Theta(n \\log n)}$, above every $c^n$']]
    const f = r.sample(P, 4)
    const sorted = [...f].sort((a, b) => a[1] - b[1])
    const nm = (x) => `$f_${f.indexOf(x) + 1}$`
    const S = (o) => o.map(nm).join(', ')
    const [w, x, y, z] = sorted
    return {
      t: `Consider the following functions of $n$.\n\n${f.map((q, i) => `- $f_${i + 1}(n) = ${q[0]}$`).join('\n')}\n\nWhich one of the following lists them in increasing order of asymptotic growth?`,
      mcq: { c: [S(sorted), 'Each function is $o$ of the next one.'], w: r.sample([[x, w, y, z], [w, y, x, z], [w, x, z, y], [y, w, x, z], [z, y, x, w]], 3).map((o) => { const i = [0, 1, 2].find((j) => o[j][1] > o[j + 1][1]); return [S(o), `$${o[i][0]}$ grows faster than $${o[i + 1][0]}$, so it cannot come before it.`] }) },
      ap: 'Take the logarithm of each function, or rewrite it as a power of 2, and compare the exponents.',
      con: ['Order of growth'],
      st: [['Rewrite each function', f.map((q, i) => `- $f_${i + 1} = ${q[0]}$: ${q[2]}`).join('\n')], ['Order them', `$${sorted.map((q) => q[0]).join(' \\;\\prec\\; ')}$`], ['Read the names', S(sorted)]],
      sc: 'Remember the ladder: powers of $\\log n$, then powers of $n$, then $n^{\\log n}$, then $c^n$, then $n!$.',
    }
  },
})
pool({
  id: 'algo-pool-asy', s, tp: 'complexity', m: 1, w: 1.2, tpl: 'algo.asyprop', tags: ['asymptotic-notation', 'big-o'], basis: ['cse-2022-cs-1', 'cse-2023-cs-19', 'cse-2015-3-cs-42'],
  stem: 'Let $f$ and $g$ be functions from positive integers to positive real numbers, both tending to infinity. Which of the following statements is/are TRUE?',
  idea: 'Big-O hides constant factors of the function itself. A constant factor in an exponent is not hidden, and two functions need not be comparable at all.',
  items: [
    ['If $f(n) = O(g(n))$, then $2^{f(n)} = O(2^{g(n)})$.', false, 'Take $f = 2n$ and $g = n$: $4^n$ is not $O(2^n)$.'],
    ['If $f(n) = O(g(n))$, then $\\log f(n) = O(\\log g(n))$.', true, '$\\log f \\le \\log c + \\log g$, and $\\log g$ tends to infinity.'],
    ['If $f(n) = O(g(n))$, then $g(n) = \\Omega(f(n))$.', true, 'This is the same inequality read from the other side.'],
    ['For all such $f$ and $g$, either $f(n) = O(g(n))$ or $g(n) = O(f(n))$.', false, 'Functions that take turns in being much larger than each other satisfy neither.'],
    ['$f(n) + g(n) = \\Theta(\\max(f(n), g(n)))$.', true, 'The sum lies between the maximum and twice the maximum.'],
    ['$f(n) = \\Theta(f(n/2))$ for every such $f$.', false, 'For $f(n) = 2^n$, $f(n/2) = 2^{n/2}$, which is of a smaller order.'],
    ['If $f(n) = O(g(n))$, then $f(n)^2 = O(g(n)^2)$.', true, 'Squaring $f \\le c\\,g$ gives $f^2 \\le c^2 g^2$.'],
    ['If $f(n) = o(g(n))$, then $f(n) = O(g(n))$.', true, 'Little-o is the stronger statement: it holds for every constant.'],
    ['If $f(n) = O(g(n))$ and $g(n) = O(h(n))$, then $f(n) = O(h(n))$.', true, 'Multiply the two constants.'],
    ['$\\log_2 (n!) = \\Theta(n \\log_2 n)$.', true, "Stirling's formula, or the bounds $(n/2)^{n/2} \\le n! \\le n^n$."],
    ['$(\\log_2 n)! = O(n^c)$ for some constant $c$.', false, 'Its logarithm is about $\\log n \\log\\log n$, which exceeds $c \\log n$ for every constant $c$.'],
    ['$2^{n+5} = O(2^n)$.', true, '$2^{n+5} = 32 \\cdot 2^n$.'],
    ['$2^{2n} = O(2^n)$.', false, '$2^{2n} = 4^n$, and $4^n / 2^n = 2^n$ is unbounded.'],
  ],
})
F({
  id: 'algo-loop-count', s, tp: 'complexity', m: 1, w: 1.2, tpl: 'algo.loopcount', tags: ['nested-loops', 'time-complexity'], basis: ['cse-2023-cs-44', 'cse-2015-1-cs-31', 'cse-2017-2-cs-38'],
  gen(r) {
    const V = r.pick([
      ['for (i = 1; i <= n; i = 2 * i)\n    for (j = 1; j <= i; j++)\n        c++;', 'n', [['n \\log n', 'The inner loop runs n times only in the last pass.'], ['\\log^2 n', 'The inner loop goes up by 1, so it runs i times, not log i times.'], ['\\log n', 'This counts the outer loop only.']], '$1 + 2 + 4 + \\dots + n < 2n$'],
      ['for (i = 1; i <= n; i++)\n    for (j = 1; j <= n; j = j + i)\n        c++;', 'n \\log n', [['n^2', 'The inner loop has only about n/i passes.'], ['n', 'For small i the inner loop is long; the harmonic sum adds a log factor.'], ['n \\sqrt{n}', 'The sum of n/i is n times the harmonic number, which is logarithmic.']], '$\\sum_{i=1}^{n} n/i = n H_n = \\Theta(n \\log n)$'],
      ['for (i = 1; i * i <= n; i++)\n    for (j = n; j > 0; j = j / 2)\n        c++;', '\\sqrt{n} \\log n', [['n \\log n', 'The outer loop stops at the square root of n.'], ['\\sqrt{n}', 'The inner loop has about log n passes each time.'], ['\\log^2 n', 'The outer loop goes up by 1, so it has a square root number of passes.']], '$\\sqrt n$ outer passes, each with $\\lfloor \\log_2 n \\rfloor + 1$ inner passes'],
      ['for (i = n; i > 0; i = i / 2)\n    for (j = 0; j < n; j = j + i)\n        c++;', 'n', [['n \\log n', 'The numbers of passes 1, 2, 4, … form a geometric series, so there is no log factor.'], ['\\log^2 n', 'In the last pass of the outer loop i = 1 and the inner loop runs n times.'], ['n^2', 'The outer loop has only log n passes.']], '$1 + 2 + 4 + \\dots + n < 2n$'],
      ['for (i = 2; i <= n; i = i * i)\n    for (j = 1; j <= n; j = 2 * j)\n        c++;', '\\log n \\log\\log n', [['\\log^2 n', 'i is squared, not doubled, so the outer loop has only log log n passes.'], ['\\log\\log n', 'This counts the outer loop only.'], ['n \\log\\log n', 'The inner loop doubles j, so it has only log n passes.']], '$\\log\\log n$ outer passes, each with $\\log n$ inner passes'],
      ['for (i = 1; i <= n; i++)\n    for (j = i; j > 0; j = j / 2)\n        c++;', 'n \\log n', [['n', 'The inner loop has about log i passes, not a constant number.'], ['\\log^2 n', 'The outer loop has n passes.'], ['n^2', 'j is halved each time, so the inner loop is short.']], '$\\sum_{i=1}^{n} (\\lfloor \\log_2 i \\rfloor + 1) = \\Theta(\\log n!) = \\Theta(n \\log n)$'],
      ['for (i = 1; i <= n; i++)\n    for (j = i * i; j <= n; j = j + i)\n        c++;', 'n \\log n', [['n^2', 'For each i the inner loop has fewer than n/i passes.'], ['n', 'The harmonic sum over i up to the square root of n still adds a log factor.'], ['\\sqrt{n} \\log n', 'For i = 1 alone the inner loop has n passes.']], '$\\sum_{i=1}^{\\sqrt n} (n - i^2)/i = \\Theta(n \\log \\sqrt n) = \\Theta(n \\log n)$'],
    ])
    return {
      t: `What is the value of ${k('c')}, as a function of n, after the following C code is executed? Assume n is large and c is 0 at the start.\n\n${code(V[0])}`,
      mcq: { c: [`$\\Theta(${V[1]})$`, 'It is the sum of the inner-loop passes over all values of i.'], w: V[2].map(([a, b]) => [`$\\Theta(${a})$`, b]) },
      ap: 'Write the number of inner passes as a function of i, then add over the values that i really takes.',
      con: ['Nested loops', 'Summation'],
      st: [['Passes of the inner loop', 'See how j changes: adding a constant gives a linear number of passes, doubling or halving gives a logarithmic one.'], ['Add over the outer loop', `${V[3]}.`], ['Conclude', `$c = \\Theta(${V[1]})$.`]],
      pit: ['Multiplying the largest inner count by the number of outer passes gives an upper bound that is often not tight.'],
    }
  },
})

/* ── Graph traversal ── */
pool({
  id: 'algo-pool-bfsdfs', s, tp: 'graph-traversal', m: 2, w: 2.5, tpl: 'algo.bfsdfsprop', tags: ['bfs', 'dfs', 'edge-classification'], basis: ['cse-2025-1-cs-33', 'cse-2025-2-cs-19', 'cse-2026-1-cs-40'],
  idea: 'In an undirected graph DFS gives only tree and back edges, and BFS never skips a level. In a directed graph a back edge of DFS means a cycle.',
  items: [
    ['In a DFS of an undirected graph, every non-tree edge joins a vertex to one of its ancestors.', true, 'There are no cross edges: the later vertex would have been visited from the earlier one.'],
    ['In a BFS of an undirected graph, a non-tree edge can join two vertices whose levels differ by 2.', false, 'The deeper vertex would have been discovered from the other end one level earlier.'],
    ['If the BFS tree and the DFS tree of a connected simple undirected graph from the same start vertex are the same, the graph is a tree.', true, 'A non-tree edge would have to join an ancestor and a descendant (DFS) that are at most one level apart (BFS), and so would already be a tree edge.'],
    ['A directed graph has a cycle if and only if every DFS of it finds a back edge.', true, 'The first vertex of a cycle to be visited becomes an ancestor of the one just before it on the cycle.'],
    ['In a DFS of a directed acyclic graph, cross edges cannot occur.', false, 'Only back edges are impossible; cross and forward edges can both occur.'],
    ['BFS from $s$ finds a path with the fewest edges from $s$ to every reachable vertex.', true, 'Vertices are discovered level by level.'],
    ['BFS from $s$ finds shortest paths in every graph with positive edge weights.', false, 'BFS counts edges and ignores weights.'],
    ['With adjacency lists, both BFS and DFS take $\\Theta(|V| + |E|)$ time.', true, 'Every vertex and every list entry is handled a constant number of times.'],
    ['With an adjacency matrix, BFS of a graph takes $\\Theta(|V| + |E|)$ time.', false, 'Scanning a row for each vertex takes $\\Theta(|V|^2)$ in all.'],
    ['In a DFS of a directed graph, if $v$ is a descendant of $u$, then $v$ finishes before $u$.', true, 'The interval of $v$ lies inside the interval of $u$.'],
    ['The height of a DFS tree of a connected undirected graph is at least the height of the BFS tree from the same start vertex.', true, 'BFS depths are shortest distances, so no other tree has a smaller depth for any vertex.'],
    ['In a DFS of an undirected graph, the root is an articulation point if and only if it has at least two children in the DFS tree.', true, 'There are no edges between different subtrees of the root.'],
    ['A connected undirected graph is bipartite if and only if no edge joins two vertices on the same BFS level.', true, 'Such an edge closes an odd cycle; without one, even and odd levels are the two parts.'],
    ['In a BFS of a directed graph, a non-tree edge can go from a vertex to one that is two levels deeper.', false, 'The end vertex would have been discovered at the next level.'],
  ],
})
F({
  id: 'algo-bfs-order', s, tp: 'graph-traversal', m: 2, w: 1.5, tpl: 'algo.bfsdfsrun', tags: ['bfs', 'dfs', 'graph-traversal'], basis: ['cse-2024-1-cs-50', 'cse-2023-cs-46', 'cse-2016-2-cs-11'],
  gen(r) {
    const n = 7
    const dfs = r.bool(0.6)
    const { V, E: E0 } = rgraph(r, n, 9, range(1, 20))
    const E = E0.map((e) => [e[0], e[1]]).sort()
    const adj = Object.fromEntries(V.map((v) => [v, E.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0]))]))
    const run = (order) => { // order: preference list
      const pr = (v) => [...adj[v]].sort((a, b) => order.indexOf(a) - order.indexOf(b))
      const out = ['A']
      if (dfs) { const go = (v) => { for (const u of pr(v)) if (!out.includes(u)) { out.push(u); go(u) } }; go('A') } else for (let i = 0; i < out.length; i++) for (const u of pr(out[i])) if (!out.includes(u)) out.push(u)
      return out.join(' ')
    }
    // Validity from the definition, independent of run().
    const why = (o) => {
      if (dfs) {
        const st = [o[0]]
        for (let i = 1; i < o.length; i++) {
          while (!adj[st.at(-1)].includes(o[i])) { const t = st.at(-1); const un = adj[t].filter((x) => !o.slice(0, i).includes(x)); if (un.length) return [false, `After ${o[i - 1]}, the search is still at ${t}, which has the unvisited neighbour ${un[0]}; it cannot go back to visit ${o[i]}.`]; st.pop(); if (!st.length) return [false, 'not reachable'] }
          st.push(o[i])
        }
        return [true, 'Every vertex is entered from the most recent vertex that still has an unvisited neighbour.']
      }
      let i = 1
      for (const v of o) { const un = new Set(adj[v].filter((x) => !o.slice(0, i).includes(x))); while (un.size) { if (!un.delete(o[i])) return [false, `While the neighbours of ${v} are being visited, ${[...un][0]} must come before ${o[i]}.`]; i++ } }
      return [true, 'The neighbours of each vertex are visited in the order in which the vertices were discovered.']
    }
    const good = new Set()
    const bad = new Set()
    for (let i = 0; i < 300; i++) { good.add(run(r.shuffle(V))); }
    for (const g of good) { for (let i = 0; i < 6; i++) { const a = g.split(' '); const [x, y] = r.sample(range(2, n - 1), 2); [a[x], a[y]] = [a[y], a[x]]; const j = a.join(' '); if (!why(a)[0]) bad.add(j); else if (!good.has(j)) return this.gen(r) } }
    const nT = Math.min(good.size, r.int(1, 3))
    if (bad.size < 3 || good.size < 2) return this.gen(r)
    const o = [...r.sample([...good], nT), ...r.sample([...bad], 4 - nT)]
    return {
      t: `${dfs ? 'Depth' : 'Breadth'}-first search is started at vertex A in the undirected graph shown in the figure. Which of the following is/are possible orders in which the vertices are visited for the first time?`,
      fig: graphFig(circlePts(V), E, { title: `Undirected graph with edges ${describe(E)}` }),
      msq: o.map((x) => [x, ...why(x.split(' '))]),
      ap: dfs ? 'DFS always continues from the most recent vertex that still has an unvisited neighbour.' : 'BFS uses a queue: all unvisited neighbours of the first vertex come before those of the second, and so on.',
      con: [dfs ? 'DFS order' : 'BFS order'],
      st: [['List the neighbours', V.map((v) => `- ${v}: ${adj[v].join(', ')}`).join('\n')], ['Check each order', o.map((x) => `- ${x}: ${why(x.split(' '))[1]}`).join('\n')], ['Conclude', `${nT} of the four orders ${nT > 1 ? 'are' : 'is'} possible.`]],
    }
  },
})
F({
  id: 'algo-num-graph', s, tp: 'graph-traversal', m: 2, w: 1.5, tpl: 'algo.bfsdfsrun', tags: ['bfs', 'connected-components', 'implicit-graph'], basis: ['cse-2025-2-cs-49', 'cse-2023-cs-46', 'cse-2024-1-cs-50'],
  gen(r) {
    if (r.bool()) {
      const n = r.int(40, 120)
      const [a, b] = r.pick([[6, 10], [4, 6], [6, 9], [10, 15], [8, 12], [9, 15], [6, 14]])
      const g = gcd(a, b)
      const f = range(0, n)
      const find = (x) => (f[x] === x ? x : (f[x] = find(f[x])))
      for (let i = 1; i <= n; i++) for (const d of [a, b]) if (i + d <= n) f[find(i)] = find(i + d)
      return {
        t: `An undirected graph has the vertices 1, 2, …, ${n}. Vertices $i$ and $j$ are joined by an edge if and only if $|i - j| = ${a}$ or $|i - j| = ${b}$. The number of connected components of the graph is ______.`,
        nat: new Set(range(1, n).map(find)).size,
        ap: `Moving along edges changes a number by multiples of ${a} and ${b}, so it can change only by multiples of $\\gcd(${a}, ${b}) = ${g}$.`,
        con: ['Connected components', 'GCD'],
        st: [['What stays the same', `Along every edge the remainder modulo ${g} is unchanged, so there are at least ${g} components.`], ['Numbers with the same remainder are connected', `$\\gcd(${a}, ${b}) = ${g}$, so some combination of steps of ${a} and ${b} moves a number by exactly ${g}. The range 1 to ${n} is wide enough to carry out these steps without leaving it.`], ['Count', `One component for each remainder: **${g}**.`]],
      }
    }
    const t = r.int(20, 90)
    const [m, p] = r.pick([[2, 1], [3, 1], [2, 3], [3, 2]])
    const s0 = 1
    const lim = 4 * t
    const D = new Map([[s0, [0, null]]])
    const q = [s0]
    while (q.length) { const x = q.shift(); for (const y of [m * x, x + p]) if (y <= lim && !D.has(y)) { D.set(y, [D.get(x)[0] + 1, x]); q.push(y) } }
    if (!D.has(t) || D.get(t)[0] < 5) return this.gen(r)
    const path = [t]
    while (path[0] !== s0) path.unshift(D.get(path[0])[1])
    return {
      t: `A directed graph has the positive integers as vertices. From every vertex $i$ there are edges to $${m}i$ and to $i + ${p}$, and no others. Breadth-first search is started at vertex 1. The level of vertex ${t} in the BFS tree (vertex 1 is at level 0) is ______.`,
      nat: D.get(t)[0],
      ap: `The BFS level is the fewest steps from 1 to ${t}. Work backwards from ${t}: divide by ${m} when possible, or subtract ${p}.`,
      con: ['BFS levels', 'Shortest path in an unweighted graph'],
      st: [['Search backwards', `From a number $x$ the previous vertex is $x - ${p}$, or $x/${m}$ if ${m} divides $x$. Dividing shrinks a large number much faster.`], ['A shortest path', path.join(' → ')], ['Length', `The path has **${D.get(t)[0]}** edges, and BFS from vertex 1 reaches ${t} at no earlier level.`]],
    }
  },
})
F({
  id: 'algo-topo-count', s, tp: 'graph-traversal', m: 2, w: 1.2, tpl: 'algo.topo', tags: ['topological-sort', 'dag', 'counting'], basis: ['cse-2016-1-cs-11', 'cse-2014-1-cs-3', 'cse-2021-2-cs-46'],
  gen(r) {
    for (;;) {
      const V = [...'PQRSTU']
      const E = []
      for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (r.bool(0.42)) E.push([V[i], V[j]])
      if (E.length < 6 || E.length > 8) continue
      if (V.some((v) => !E.some((e) => e.includes(v)))) continue
      const memo = new Map([['', 1]])
      const f = (rem) => { if (memo.has(rem)) return memo.get(rem); let c = 0; for (const v of rem) if (!E.some((e) => e[1] === v && rem.includes(e[0]))) c += f(rem.replace(v, '')); memo.set(rem, c); return c }
      const c = f('PQRSTU')
      if (c < 3 || c > 40) continue
      const srcs = V.filter((v) => !E.some((e) => e[1] === v))
      let brute = 0
      const perm = (o, rest) => { if (!rest.length) { if (E.every((e) => o.indexOf(e[0]) < o.indexOf(e[1]))) brute++; return } rest.forEach((x, i) => perm([...o, x], rest.filter((_, j) => j !== i))) }
      const steps = [...memo].filter(([x]) => x.length >= 1 && x.length <= 4).sort((a, b) => a[0].length - b[0].length || (a[0] < b[0] ? -1 : 1))
      return {
        t: 'The number of different topological orderings of the vertices of the directed acyclic graph shown in the figure is ______.',
        fig: graphFig(circlePts(V), E, { directed: true, title: `Directed acyclic graph with edges ${describe(E, true)}` }),
        nat: c,
        ap: 'Any vertex with no incoming edge may come first. Remove it and count the orderings of what is left. Remaining sets repeat, so keep a table.',
        con: ['Topological sort', 'Counting with a table'],
        st: [['Possible first vertices', `Vertices without incoming edges: ${srcs.join(', ')}.`], ['Count for the remaining sets', `Let $f(S)$ be the number of orderings of the set $S$ of vertices still to be placed. Add $f$ over every vertex that can come first.\n\n${tbl(['S', 'f(S)'], steps.slice(-14).map(([a, b]) => [`{${[...a].join(', ')}}`, b]))}`], ['Total', srcs.map((v) => `starting with ${v}: ${f('PQRSTU'.replace(v, ''))}`).join('; ') + `. The sum is **${c}**.`]],
        chk: () => { perm([], V); return brute },
      }
    }
  },
})
F({
  id: 'algo-scc', s, tp: 'graph-traversal', m: 1, w: 0.8, tpl: 'algo.topo', tags: ['strongly-connected-components', 'directed-graph'], basis: ['cse-2018-cs-43', 'cse-2014-1-cs-3'],
  gen(r) {
    for (;;) {
      const V = [...'ABCDEFG']
      const E = []
      const has = new Set()
      while (E.length < 10) { const [a, b] = r.sample(V, 2); if (has.has(a + b)) continue; has.add(a + b); E.push([a, b]) }
      const reach = (v) => { const o = new Set([v]); const q = [v]; while (q.length) { const x = q.pop(); for (const [a, b] of E) if (a === x && !o.has(b)) { o.add(b); q.push(b) } } return o }
      const Rr = Object.fromEntries(V.map((v) => [v, reach(v)]))
      const comps = []
      for (const v of V) { const c = V.filter((u) => Rr[v].has(u) && Rr[u].has(v)); if (c[0] === v) comps.push(c) }
      if (comps.length < 2 || comps.length > 5) continue
      // Fewest edges to add is max(sources, sinks) of the condensation.
      const id = Object.fromEntries(comps.flatMap((c, i) => c.map((v) => [v, i])))
      const out = new Set(); const inn = new Set()
      for (const [a, b] of E) if (id[a] !== id[b]) { out.add(id[a]); inn.add(id[b]) }
      const S = comps.filter((_, i) => !inn.has(i)); const K = comps.filter((_, i) => !out.has(i))
      const ask = r.bool(0.4)
      const set = (c) => `{${c.join(', ')}}`
      const v = ask ? Math.max(S.length, K.length) : comps.length
      return {
        t: ask ? 'The minimum number of edges that must be added to the directed graph shown in the figure to make it strongly connected is ______.' : 'The number of strongly connected components of the directed graph shown in the figure is ______.',
        fig: graphFig(circlePts(V), E, { directed: true, title: `Directed graph with edges ${describe(E, true)}` }),
        nat: v,
        ap: 'Two vertices are in the same component when each can reach the other. Find the cycles and merge cycles that share a vertex.',
        con: ['Strongly connected components', ...(ask ? ['Condensation'] : [])],
        st: [['Components', comps.map((c) => `- ${set(c)}`).join('\n')], ask ? ['Shrink each component to one vertex', `Components with no incoming edge: ${S.map(set).join(', ')}. Components with no outgoing edge: ${K.map(set).join(', ')}.`] : ['Count', `There are **${comps.length}** components.`], ...(ask ? [['Edges needed', `Every component without an incoming edge needs one, and every component without an outgoing edge needs one. One new edge can serve one of each kind, so $\\max(${S.length}, ${K.length}) = ${v}$ edges are necessary and enough.`]] : [])],
        ...(ask ? { chk: () => { const all = V.flatMap((a) => V.filter((b) => b !== a && !has.has(a + b)).map((b) => [a, b])); const sc = (ex) => { const EE = [...E, ...ex]; const rr = (d) => { const o = new Set(['A']); const q = ['A']; while (q.length) { const x = q.pop(); for (const e of EE) if (e[d] === x && !o.has(e[1 - d])) { o.add(e[1 - d]); q.push(e[1 - d]) } } return o.size === 7 }; return rr(0) && rr(1) }; for (let m = 1; m <= 3; m++) for (const x of subsets(all, m)) if (sc(x)) return m; return v } } : {}),
      }
    }
  },
})

/* ── Shortest paths ── */
F({
  id: 'algo-dijkstra', s, tp: 'shortest-paths', m: 2, w: 1.5, tpl: 'algo.spprop', tags: ['dijkstra', 'shortest-path'], basis: ['cse-2026-1-cs-31', 'cse-2020-cs-40', 'cse-2013-cs-19'],
  gen(r) {
    for (;;) {
      const V = [...'SABCDE']
      const E = []
      const has = new Set()
      while (E.length < 10) { const [a, b] = r.sample(V, 2); if (b === 'S' || has.has(a + b) || has.has(b + a)) continue; has.add(a + b); E.push([a, b, r.int(1, 12)]) }
      const D = Object.fromEntries(V.map((v) => [v, Infinity]))
      D.S = 0
      const done = []
      const rows = []
      let upd = 0
      while (done.length < 6) {
        const u = V.filter((v) => !done.includes(v)).sort((a, b) => D[a] - D[b])[0]
        if (D[u] === Infinity) break
        done.push(u)
        for (const [a, b, w] of E) if (a === u && D[u] + w < D[b]) { if (D[b] < Infinity) upd++; D[b] = D[u] + w }
        rows.push([`${u} (${D[u]})`, ...V.slice(1).map((v) => (D[v] === Infinity ? '∞' : D[v]))])
      }
      if (done.length < 6 || new Set(Object.values(D)).size < 6 || upd < 2) continue
      const far = done[5]
      const v = r.pick(['far', 'order', 'sum'])
      const mk = (o) => o.join(', ')
      const w = []
      if (v === 'order') { const o = done; for (const [i, j] of [[1, 2], [2, 3], [3, 4], [4, 5]]) { const p = [...o]; [p[i], p[j]] = [p[j], p[i]]; w.push([mk(p), `${o[i]} has distance ${D[o[i]]}, less than ${D[o[j]]} for ${o[j]}, so it leaves the queue first.`]) } }
      return {
        t: `Dijkstra's algorithm is run from vertex S on the directed graph shown in the figure. ${v === 'order' ? 'Which one of the following is the order in which the shortest distances become final?' : v === 'far' ? `The shortest distance from S to ${far} is ______.` : 'The sum of the shortest distances from S to all the other vertices is ______.'}`,
        fig: graphFig(circlePts(V), E, { directed: true, title: `Weighted directed graph with edges ${describe(E, true)}` }),
        ...(v === 'order' ? { mcq: { c: [mk(done), 'Vertices become final in increasing order of distance.'], w } } : { nat: v === 'far' ? D[far] : sum(Object.values(D)) }),
        ap: 'Repeatedly take the vertex with the smallest tentative distance, fix it, and relax its outgoing edges.',
        con: ["Dijkstra's algorithm", 'Edge relaxation'],
        st: [['Run the algorithm', `Tentative distances after each vertex is made final:\n\n${tbl(['Final', ...V.slice(1)], rows)}`], ['Read the answer', v === 'order' ? mk(done) : v === 'far' ? `The distance of ${far} is **${D[far]}**.` : `$${V.slice(1).map((x) => D[x]).join(' + ')} = ${sum(Object.values(D))}$`]],
        ...(v !== 'order' ? { chk: () => { const d = Object.fromEntries(V.map((x) => [x, Infinity])); d.S = 0; for (let i = 0; i < 6; i++) for (const [a, b, x] of E) d[b] = Math.min(d[b], d[a] + x); return v === 'far' ? d[far] : sum(Object.values(d)) } } : {}),
      }
    }
  },
})
pool({
  id: 'algo-pool-sp', s, tp: 'shortest-paths', m: 1, w: 1.5, tpl: 'algo.spalg', tags: ['dijkstra', 'bellman-ford', 'shortest-path'], basis: ['cse-2026-2-cs-27', 'cse-2013-cs-19', 'cse-2016-1-cs-38'],
  stem: 'Let $G$ be a directed graph with $n$ vertices and $m$ edges, and let $s$ be a source vertex from which every vertex is reachable. Which of the following statements is/are TRUE?',
  idea: 'Dijkstra needs non-negative weights, Bellman–Ford handles negative weights and detects negative cycles, and in a DAG one pass in topological order is enough.',
  items: [
    ["Dijkstra's algorithm gives correct distances whenever there is no negative-weight cycle.", false, 'One negative edge can improve a vertex that was already made final.'],
    ['The Bellman–Ford algorithm takes $O(nm)$ time.', true, 'It relaxes all $m$ edges in each of $n - 1$ passes.'],
    ['If a distance still improves in the $n$-th pass of Bellman–Ford, the graph has a negative-weight cycle reachable from $s$.', true, 'Without such a cycle, shortest paths have at most $n - 1$ edges.'],
    ['In a directed acyclic graph, single-source shortest paths can be found in $O(n + m)$ time even with negative weights.', true, 'Relax the edges in topological order of their start vertices.'],
    ["With a binary heap and adjacency lists, Dijkstra's algorithm takes $O((n + m) \\log n)$ time.", true, 'There are $n$ extract-min and at most $m$ decrease-key operations.'],
    ['Floyd–Warshall finds all-pairs shortest paths in $\\Theta(n^3)$ time.', true, 'It has three nested loops over the vertices.'],
    ['Floyd–Warshall cannot be used if some edge weight is negative.', false, 'Negative edges are allowed; only negative cycles are not.'],
    ['Adding a large constant to every edge weight to remove negative weights, and then running Dijkstra, always gives correct shortest paths.', false, 'Paths with more edges are penalised more, so a different path may win.'],
    ['Every subpath of a shortest path is itself a shortest path between its ends.', true, 'A shorter subpath could be put in its place.'],
    ['If all edges have weight 1, single-source shortest paths can be found in $O(n + m)$ time.', true, 'BFS does it.'],
    ['The longest simple path in a directed acyclic graph can be found in $O(n + m)$ time.', true, 'Negate the weights, or take maxima in topological order.'],
    ['If all edge weights are distinct, the shortest path from $s$ to each vertex is unique.', false, 'Two paths with different edges can have equal sums, such as 1 + 4 and 2 + 3.'],
  ],
})
F({
  id: 'algo-bellman', s, tp: 'shortest-paths', m: 2, w: 0.9, tpl: 'algo.spalg', tags: ['bellman-ford', 'edge-relaxation'], basis: ['cse-2013-cs-19', 'cse-2026-2-cs-27'],
  gen(r) {
    for (;;) {
      const V = [...'SABCD']
      const E = []
      const has = new Set()
      while (E.length < 8) { const [a, b] = r.sample(V, 2); if (b === 'S' || has.has(a + b) || has.has(b + a)) continue; has.add(a + b); E.push([a, b, r.int(-3, 9)]) }
      const run = (passes) => { const d = { S: 0, A: Infinity, B: Infinity, C: Infinity, D: Infinity }; const rows = []; let last = 0; for (let i = 1; i <= passes; i++) { let ch = false; for (const [a, b, w] of E) if (d[a] + w < d[b]) { d[b] = d[a] + w; ch = true } if (ch) last = i; rows.push([i, ...V.slice(1).map((v) => (d[v] === Infinity ? '∞' : d[v]))]) } return { d, rows, last } }
      const x = run(4)
      if (run(6).last > 4 || x.last < 2 || Object.values(x.d).includes(Infinity) || !E.some((e) => e[2] < 0)) continue
      const v = r.pick(V.slice(1))
      const ask = r.bool()
      const f = r.pick(V.slice(1).filter((q) => x.rows[0][V.indexOf(q)] !== x.d[q] && x.rows[0][V.indexOf(q)] !== '∞'))
      if (!f) continue
      return {
        t: `The Bellman–Ford algorithm is run from vertex S on a directed graph with vertices S, A, B, C, D. In every pass the edges are relaxed in the order given below, and a relaxation uses the most recent distances.\n\n${tbl(['Edge', ...E.map((e) => `(${e[0]}, ${e[1]})`)], [['Weight', ...E.map((e) => e[2])]])}\n\n${ask ? `The distance value stored for vertex ${f} at the end of the first pass is ______.` : 'The number of the last pass in which some distance value changes is ______. (Passes are numbered from 1.)'}`,
        nat: ask ? x.rows[0][V.indexOf(f)] : x.last,
        ap: 'Go through the edges in the given order. Edge (u, v) with weight w replaces d[v] by d[u] + w when that is smaller.',
        con: ['Bellman–Ford algorithm', 'Edge relaxation'],
        st: [['Start', 'd[S] = 0 and every other distance is ∞.'], ['Distances after each pass', tbl(['Pass', 'A', 'B', 'C', 'D'], x.rows)], ['Answer', ask ? `After pass 1, d[${f}] = **${x.rows[0][V.indexOf(f)]}**. It later falls to ${x.d[f]}.` : `Values change up to pass **${x.last}**${x.last < 4 ? ' and stay the same afterwards' : ''}.`]],
        pit: ['Within one pass, a new distance is used at once by the edges that come later in the order.'],
      }
    }
  },
})

/* ── Hashing ── */
F({
  id: 'algo-probe', s, tp: 'hashing', m: 2, w: 3, tpl: 'algo.probe', tags: ['hashing', 'open-addressing', 'linear-probing'], basis: ['cse-2025-1-cs-55', 'cse-2026-1-cs-14', 'cse-2026-2-cs-20'],
  gen(r) {
    const m = r.pick([11, 13, 10])
    const mode = m === 10 ? r.pick(['linear', 'chain']) : r.pick(['linear', 'double', 'quad', 'double'])
    const n = mode === 'chain' ? 9 : r.int(6, 8)
    const keys = r.sample(range(11, 99), n)
    const h1 = (x) => x % m
    const p = m === 11 ? 7 : 11
    const h2 = (x) => 1 + (x % p)
    const step = { linear: (x, i) => h1(x) + i, double: (x, i) => h1(x) + i * h2(x), quad: (x, i) => h1(x) + i * i }[mode]
    const tab = Array(m).fill(null)
    const rows = []
    let tot = 0
    if (mode === 'chain') { const c = {}; for (const x of keys) c[h1(x)] = [...(c[h1(x)] ?? []), x]; const L = Math.max(...Object.values(c).map((x) => x.length)); if (L < 2) return this.gen(r)
      const empty = m - Object.keys(c).length
      const ask = r.bool()
      const cmp = sum(Object.values(c).map((x) => (x.length * (x.length + 1)) / 2))
      return {
        t: `The keys ${keys.join(', ')} are inserted into an empty hash table with ${m} slots, using the hash function $h(k) = k \\bmod ${m}$ and chaining. New keys are added at the end of a chain. ${ask ? 'The number of empty slots in the table is ______.' : 'Each of the keys is then searched for once. The total number of key comparisons made in these searches is ______.'}`,
        nat: ask ? empty : cmp,
        ap: 'Group the keys by their hash value. In a chain of length L, finding all its keys once takes 1 + 2 + … + L comparisons.', con: ['Hashing with chaining'],
        st: [['Chains', tbl(['Slot', 'Chain'], range(0, m - 1).filter((i) => c[i]).map((i) => [i, c[i].join(' → ')]))], ['Count', ask ? `${Object.keys(c).length} slots are used, so $${m} - ${Object.keys(c).length} = ${empty}$ are empty.` : `$${Object.values(c).map((x) => (x.length > 1 ? `(${range(1, x.length).join('+')})` : '1')).join(' + ')} = ${cmp}$`]],
      } }
    for (const x of keys) { let i = 0; const tr = []; while (true) { const j = step(x, i) % m; tr.push(j); if (tab[j] === null) { tab[j] = x; break } i++; if (i > m) return this.gen(r) } tot += tr.length; rows.push([x, h1(x), ...(mode === 'double' ? [h2(x)] : []), tr.join(' → '), tr.length]) }
    if (tot < n + 3) return this.gen(r)
    const last = keys.at(-1)
    const ask = rows.at(-1).at(-1) > 1 ? r.pick(['slot', 'probes', 'slot']) : 'probes'
    const rule = { linear: `$h(k) = k \\bmod ${m}$ and linear probing`, double: `double hashing with $h_1(k) = k \\bmod ${m}$ and $h_2(k) = 1 + (k \\bmod ${p})$; the $i$-th probe ($i = 0, 1, 2, \\dots$) is at $(h_1(k) + i\\,h_2(k)) \\bmod ${m}$`, quad: `quadratic probing, where the $i$-th probe ($i = 0, 1, 2, \\dots$) is at $((k \\bmod ${m}) + i^2) \\bmod ${m}$` }[mode]
    return {
      t: `The keys ${keys.join(', ')} are inserted, in this order, into an empty hash table with ${m} slots numbered 0 to ${m - 1}. Collisions are resolved by ${mode === 'linear' ? 'linear probing with ' + rule.replace(' and linear probing', '') : rule}. ${ask === 'slot' ? `The slot in which the key ${last} is stored is ______.` : 'The total number of probes (slots examined, including the empty slot where the key is placed) for all the insertions is ______.'}`,
      nat: ask === 'slot' ? tab.indexOf(last) : tot,
      ap: 'Insert the keys one by one. For each key, examine the slots of its probe sequence until an empty one is found.',
      con: ['Open addressing', { linear: 'Linear probing', double: 'Double hashing', quad: 'Quadratic probing' }[mode]],
      an: { kind: 'array', cells: tab.map((x) => (x === null ? '' : x)), label: 'table' },
      st: [['Insert the keys', tbl(['Key', 'First slot', ...(mode === 'double' ? ['Step'] : []), 'Slots examined', 'Probes'], rows)], ['Final table', tab.map((x, i) => `${i}: ${x ?? 'empty'}`).join(', ')], ['Answer', ask === 'slot' ? `Key ${last} is in slot **${tab.indexOf(last)}**.` : `$${rows.map((x) => x.at(-1)).join(' + ')} = ${tot}$ probes`]],
    }
  },
})
F({
  id: 'algo-hash-prob', s, tp: 'hashing', m: 1, w: 1.5, tpl: 'algo.hashprob', tags: ['hashing', 'load-factor', 'expected-value'], basis: ['cse-2023-cs-10', 'cse-2022-cs-6', 'cse-2015-3-cs-17'],
  gen(r) {
    const m = r.pick([10, 20, 25, 50, 100])
    const n = r.int(3, 6)
    const V = r.pick([
      () => { const kk = r.int(20, 60); const v = (kk * (kk - 1)) / 2 / m; return [`${kk} distinct keys are hashed into ${m} slots by simple uniform hashing. The expected number of pairs of keys that collide is ______.`, v, 'Each pair of keys collides with probability $1/m$; add this over all the pairs.', [['Number of pairs', `$\\binom{${kk}}{2} = ${(kk * (kk - 1)) / 2}$`], ['Expected collisions', `$${(kk * (kk - 1)) / 2} / ${m} = ${Number(v.toFixed(4))}$`]]] },
      () => { let p = 1; for (let i = 0; i < n; i++) p *= (m - i) / m; return [`${n} keys are inserted into a hash table with ${m} slots by simple uniform hashing with chaining. The probability that no two keys go to the same slot is ______.`, p, 'Every new key must avoid all the slots already used.', [['Multiply the probabilities', `$${range(0, n - 1).map((i) => `\\frac{${m - i}}{${m}}`).join(' \\cdot ')}$`], ['Value', `$\\approx ${p.toFixed(4)}$`]]] },
      () => { const v = m * (1 - 1 / m) ** (2 * n); return [`${2 * n} keys are inserted into a hash table with ${m} slots by simple uniform hashing with chaining. The expected number of empty slots is ______.`, v, 'A given slot stays empty when every key misses it. Add this probability over all the slots.', [['One slot', `$P(\\text{empty}) = \\left(1 - \\frac{1}{${m}}\\right)^{${2 * n}} = ${((1 - 1 / m) ** (2 * n)).toFixed(4)}$`], ['All slots', `$${m} \\times ${((1 - 1 / m) ** (2 * n)).toFixed(4)} \\approx ${v.toFixed(4)}$`]]] },
      () => { const a = r.pick([0.5, 0.6, 0.75, 0.8, 0.9]); return [`An open-addressing hash table has load factor ${a}. Under uniform hashing, the expected number of probes in an unsuccessful search is at most ______.`, 1 / (1 - a), 'Under uniform hashing each further probe is needed only if the previous slot was full, which gives a geometric series.', [['Bound', '$1 + \\alpha + \\alpha^2 + \\dots = \\frac{1}{1 - \\alpha}$'], ['Value', `$\\frac{1}{1 - ${a}} = ${Number((1 / (1 - a)).toFixed(4))}$`]]] },
    ])()
    return { t: V[0], nat: { v: V[1], dp: 2 }, ap: V[2], con: ['Simple uniform hashing', 'Linearity of expectation'], st: V[3] }
  },
})

/* ── Sorting and searching ── */
F({
  id: 'algo-inversions', s, tp: 'sorting', m: 1, w: 1.8, tpl: 'algo.inversion', tags: ['inversions', 'insertion-sort', 'bubble-sort'], basis: ['cse-2025-1-cs-23', 'cse-2026-2-cs-22', 'cse-2024-2-cs-25'],
  gen(r) {
    const n = r.int(7, 8)
    const a = r.sample(range(2, 60), n)
    const inv = a.map((x, i) => a.slice(i + 1).filter((y) => y < x).length)
    const I = sum(inv)
    const v = r.pick(['swaps', 'sel', 'cmp', 'half'])
    if (v === 'half') { const N = r.int(10, 40); return { t: `The expected number of inversions in a uniformly random permutation of ${N} distinct numbers is ______.`, nat: { v: (N * (N - 1)) / 4, dp: 1 }, ap: 'Each pair of positions is inverted with probability 1/2. Add over all pairs.', con: ['Inversions', 'Linearity of expectation'], st: [['Pairs', `$\\binom{${N}}{2} = ${(N * (N - 1)) / 2}$`], ['Expected inversions', `$\\frac{1}{2} \\times ${(N * (N - 1)) / 2} = ${(N * (N - 1)) / 4}$`]] } }
    if (v === 'sel') {
      const b = [...a]; let sw = 0; const rows = []
      for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) if (b[j] < b[m]) m = j; const d = m !== i; if (d) { [b[i], b[m]] = [b[m], b[i]]; sw++ } rows.push([i + 1, b[i], d ? 'yes' : 'no', b.join(' ')]) }
      return { t: `Selection sort (ascending order) is run on the array [${a.join(', ')}]. In each pass the smallest element of the unsorted part is exchanged with the first element of that part, and no exchange is made if it is already there. The number of exchanges is ______.`, nat: sw, ap: 'Simulate the passes and count those in which the smallest element is not already in place.', con: ['Selection sort'], st: [['Passes', tbl(['Pass', 'Smallest', 'Exchange?', 'Array after'], rows)], ['Count', `**${sw}** exchanges.`]], sc: 'For distinct keys the number of exchanges is n minus the number of cycles of the permutation that sorts the array.' }
    }
    if (v === 'cmp') {
      const b = [...a]; let c = 0; const rows = []
      for (let i = 1; i < n; i++) { const x = b[i]; let j = i - 1; let t = 0; while (j >= 0) { t++; if (b[j] > x) { b[j + 1] = b[j]; j-- } else break } b[j + 1] = x; c += t; rows.push([x, t, b.join(' ')]) }
      return { t: `Insertion sort (ascending order) is run on the array [${a.join(', ')}]. Each element is compared with the sorted elements on its left, from right to left, until a smaller one or the start of the array is reached. The total number of comparisons between elements is ______.`, nat: c, ap: 'Inserting an element costs one comparison for every larger element on its left, plus one more if a smaller element stops the scan.', con: ['Insertion sort'], st: [['Insert one by one', tbl(['Element', 'Comparisons', 'Array after'], rows)], ['Add', `$${rows.map((x) => x[1]).join(' + ')} = ${c}$`]] }
    }
    return {
      t: `${r.pick(['Bubble sort', 'Insertion sort by exchanges of neighbouring elements'])} is used to sort the array [${a.join(', ')}] in ascending order. The number of exchanges of neighbouring elements is ______.`,
      nat: I, ap: 'Each exchange of neighbours that are out of order removes exactly one inversion, so the number of exchanges equals the number of inversions.', con: ['Inversions'],
      an: { kind: 'array', cells: a.map((x, i) => ({ v: x, sub: String(inv[i]) })), caption: 'Under each element: smaller elements to its right' },
      st: [['Count the inversions', `For each element, count the smaller elements to its right.\n\n${tbl(['Element', ...a], [['Smaller to the right', ...inv]])}`], ['Add', `$${inv.join(' + ')} = ${I}$`]],
      chk: () => { const b = [...a]; let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j + 1 < n; j++) if (b[j] > b[j + 1]) { [b[j], b[j + 1]] = [b[j + 1], b[j]]; c++ } return c },
    }
  },
})
pool({
  id: 'algo-pool-sort', s, tp: 'sorting', m: 1, w: 1.5, tpl: 'algo.sortfacts', tags: ['sorting', 'time-complexity', 'stable-sort'], basis: ['cse-2021-1-cs-9', 'cse-2016-1-cs-13', 'cse-2016-2-cs-13'],
  idea: 'Know the best and worst cases, the extra space and the stability of each sorting algorithm, and the $\\Omega(n \\log n)$ bound for comparison sorting.',
  items: [
    ['Insertion sort takes $\\Theta(n)$ time on an array that is already sorted.', true, 'Each element needs a single comparison.'],
    ['Selection sort takes $\\Theta(n)$ time on an array that is already sorted.', false, 'It scans the whole unsorted part in every pass, so it is always $\\Theta(n^2)$.'],
    ['Merge sort takes $\\Theta(n \\log n)$ time in the best case and in the worst case.', true, 'It always divides in halves and merges all the elements on every level.'],
    ['Quicksort that takes the first element as pivot takes $\\Theta(n^2)$ time on a sorted array.', true, 'One part is always empty, so the sizes are $n - 1, n - 2, \\dots$'],
    ['Heapsort needs $\\Theta(n)$ extra space.', false, 'It works inside the array with constant extra space.'],
    ['Every comparison-based sorting algorithm makes $\\Omega(n \\log n)$ comparisons in the worst case.', true, 'A decision tree with $n!$ leaves has height at least $\\log_2 n!$.'],
    ['Selection sort makes at most $n - 1$ exchanges.', true, 'It makes at most one per pass.'],
    ['$n$ integers in the range 0 to $n^3 - 1$ can be sorted in $O(n)$ time.', true, 'Radix sort with base $n$ needs three passes of counting sort.'],
    ['Insertion sort runs in $O(n)$ time on every array with at most $n$ inversions.', true, 'Its running time is $\\Theta(n + I)$ for $I$ inversions.'],
    ['In-place heapsort is a stable sorting algorithm.', false, 'Exchanging the root with the last element can reverse equal keys.'],
    ['Randomised quicksort has worst-case running time $O(n \\log n)$.', false, 'That is its expected time; unlucky pivots still give $\\Theta(n^2)$.'],
    ['If the median is found in linear time and used as the pivot, quicksort runs in $O(n \\log n)$ time in the worst case.', true, 'Both halves have at most $n/2$ elements: $T(n) = 2T(n/2) + \\Theta(n)$.'],
    ['Merging two sorted lists of $n$ elements each needs at most $2n - 1$ comparisons.', true, 'Each comparison outputs one element, and the last one needs none.'],
  ],
})
F({
  id: 'algo-quick', s, tp: 'sorting', m: 2, w: 1.2, tpl: 'algo.quick', tags: ['quicksort', 'partition', 'comparisons'], basis: ['cse-2015-1-cs-2', 'cse-2019-cs-20', 'cse-2015-2-cs-45'],
  gen(r) {
    if (r.bool(0.35)) {
      const n = r.int(8, 30); const t = r.int(1, Math.floor(n / 4))
      const good = n - 2 * t
      return { t: `An array has ${n} distinct elements. Quicksort chooses the pivot uniformly at random. The probability that, in the first partition, both parts have at least ${t} element${t > 1 ? 's' : ''} is ______.`, nat: { v: good / n, dp: 2 }, ap: 'The sizes of the parts depend only on the rank of the pivot.', con: ['Random pivot', 'Partition'], st: [['Good ranks', `A pivot of rank $k$ gives parts of sizes $k - 1$ and $${n} - k$. Both are at least ${t} when $${t + 1} \\le k \\le ${n - t}$.`], ['Probability', `$\\frac{${good}}{${n}} \\approx ${(good / n).toFixed(4)}$`]] }
    }
    const n = r.int(8, 10)
    const a = r.sample(range(1, 70), n)
    const last = r.bool()
    const rows = []
    let c = 0
    // The parts keep the order of their elements, so the text says so.
    const go = (x) => { if (x.length < 2) return; const p = last ? x.at(-1) : x[0]; const o = x.filter((y) => y !== p); c += o.length; const [l, h] = [o.filter((y) => y < p), o.filter((y) => y > p)]; rows.push([x.join(', '), p, l.join(', ') || '–', h.join(', ') || '–', o.length]); go(l); go(h) }
    go(a)
    return {
      t: `Quicksort is run on the list [${a.join(', ')}]. The ${last ? 'last' : 'first'} element of a list is its pivot. The pivot is compared once with every other element of the list, and the smaller and the larger elements form two lists that keep their original order. Lists with at most one element need no comparison. The total number of comparisons is ______.`,
      nat: c,
      ap: 'A list of size m costs m − 1 comparisons. Draw the recursion and add the costs.',
      con: ['Quicksort', 'Counting comparisons'],
      st: [['Partition each list', tbl(['List', 'Pivot', 'Smaller', 'Larger', 'Comparisons'], rows)], ['Add', `$${rows.map((x) => x[4]).join(' + ')} = ${c}$`]],
      ver: 'The recursion tree is the binary search tree built from the pivots, and the total equals the sum of the depths of its nodes.',
      chk: () => { let t = null; let d = 0; const xs = last ? null : a; if (!xs) return c; for (const x of xs) { if (!t) { t = { v: x }; continue } let q = t; for (;;) { d++; const s1 = x < q.v ? 'l' : 'r'; if (!q[s1]) { q[s1] = { v: x }; break } q = q[s1] } } return d },
    }
  },
})
F({
  id: 'algo-minmax', s, tp: 'searching', m: 1, w: 1.2, tpl: 'algo.minmax', tags: ['minimum-comparisons', 'selection'], basis: ['cse-2021-1-cs-2', 'cse-2025-2-cs-10', 'cse-2015-2-cs-22'],
  gen(r) {
    const n = r.int(20, 260)
    const V = r.pick([
      [`The minimum number of comparisons that is always enough to find both the minimum and the maximum of ${n} distinct numbers is ______.`, Math.ceil((3 * n) / 2) - 2, [['Compare in pairs', `Compare the numbers two at a time: $${Math.floor(n / 2)}$ comparisons. Only the smaller ones can be the minimum and only the larger ones the maximum.`], ['Total', `$\\lceil 3n/2 \\rceil - 2 = \\lceil ${(3 * n) / 2} \\rceil - 2 = ${Math.ceil((3 * n) / 2) - 2}$, and this is known to be the best possible.`]], 'Pair the numbers first, so that each one is compared for only one of the two roles.'],
      [`The minimum number of comparisons that is always enough to find the second smallest of ${n} distinct numbers is ______.`, n - 1 + Math.ceil(Math.log2(n)) - 1, [['Knockout tournament', `Finding the smallest takes $n - 1 = ${n - 1}$ comparisons, arranged as a balanced tournament.`], ['Second smallest', `It lost directly to the smallest, which played at most $\\lceil \\log_2 ${n} \\rceil = ${Math.ceil(Math.log2(n))}$ matches. Finding the smallest of these losers takes ${Math.ceil(Math.log2(n)) - 1} more.`], ['Total', `$${n - 1} + ${Math.ceil(Math.log2(n)) - 1} = ${n - 2 + Math.ceil(Math.log2(n))}$`]], 'The second smallest number can lose only to the smallest.'],
      [`An array has ${n} distinct numbers. The minimum number of comparisons that is always enough to find one element that is neither the minimum nor the maximum of the array is ______.`, 3, [['Three elements are enough', 'Take any three elements. The middle one of these is larger than one element and smaller than another, so it is neither extreme.'], ['Cost', 'Finding the middle one of three elements takes 3 comparisons in the worst case.'], ['Two are not enough', 'After two comparisons no element need have both won and lost, so nothing can be certified.']], 'Only three elements need to be looked at, however large the array is.'],
      [`Two sorted lists of ${n} and ${n + 3} elements are merged into one sorted list by the usual merge procedure. The maximum number of comparisons needed is ______.`, 2 * n + 2, [['Each comparison outputs one element', 'The procedure compares the first elements of the two lists and moves the smaller one to the output.'], ['The last element needs no comparison', `In the worst case only one element is left when a list becomes empty: $${n} + ${n + 3} - 1 = ${2 * n + 2}$.`]], 'Count output elements: every comparison sends exactly one element to the output.'],
    ])
    return { t: V[0], nat: V[1], ap: V[3], con: ['Comparison counting'], st: V[2] }
  },
})
F({
  id: 'algo-bsearch', s, tp: 'searching', m: 1, w: 1.5, tpl: 'algo.bsearch', tags: ['binary-search', 'comparisons'], basis: ['cse-2025-2-cs-31', 'cse-2021-2-cs-8', 'cse-2017-1-cs-48'],
  gen(r) {
    const n = r.int(10, 30)
    const probes = (x) => { let [l, h, c] = [0, n - 1, 0]; const o = []; while (l <= h) { const m = (l + h) >> 1; c++; o.push([l, h, m]); if (m === x) return [c, o]; if (m < x) l = m + 1; else h = m - 1 } return [c, o] }
    const cnt = range(0, n - 1).map((i) => probes(i)[0])
    const mx = Math.max(...cnt)
    const by = range(1, mx).map((c) => cnt.filter((x) => x === c).length)
    const N = r.int(100, 5000)
    const V = r.pick(['avg', 'worst', 'path'])
    const pre = `Binary search on a sorted array ${k(`A[0..${n - 1}]`)} of distinct elements uses mid = ⌊(low + high)/2⌋ and compares the key with ${k('A[mid]')} once in each pass.`
    if (V === 'worst') return { t: `Binary search is used on a sorted array of ${N} distinct elements. Each pass examines the middle element once. The maximum number of elements examined in any search is ______.`, nat: Math.floor(Math.log2(N)) + 1, ap: 'Each pass leaves at most half of the elements.', con: ['Binary search'], st: [['Halving', `After $k$ passes at most $\\lfloor ${N}/2^k \\rfloor$ elements remain.`], ['Count', `$2^{${Math.floor(Math.log2(N))}} = ${2 ** Math.floor(Math.log2(N))} \\le ${N} < ${2 ** (Math.floor(Math.log2(N)) + 1)}$, so the maximum is $\\lfloor \\log_2 ${N} \\rfloor + 1 = ${Math.floor(Math.log2(N)) + 1}$.`]] }
    if (V === 'path') { const x = r.pick(range(0, n - 1).filter((i) => cnt[i] >= 3)); const [c, o] = probes(x); const S = sum(o.map((q) => q[2])); return { t: `${pre} The key being searched for is at index ${x}. The sum of all the values taken by mid during the search is ______.`, nat: S, ap: 'Follow low, high and mid until mid equals the index of the key.', con: ['Binary search'], st: [['Trace', tbl(['low', 'high', 'mid', 'next'], o.map((q) => [...q, q[2] === x ? 'found' : q[2] < x ? 'go right' : 'go left']))], ['Add', `$${o.map((q) => q[2]).join(' + ')} = ${S}$ (${c} passes)`]] } }
    return { t: `${pre} Every element is equally likely to be searched for. The average number of comparisons in a successful search is ______.`, nat: { v: sum(cnt) / n, dp: 2 }, ap: 'The elements found after k comparisons are those on level k of the decision tree. Every level is full except perhaps the last.', con: ['Binary search', 'Decision tree'], st: [['Elements on each level', tbl(['Comparisons', ...by.map((_, i) => i + 1)], [['Elements', ...by]])], ['Average', `$\\frac{${by.map((x, i) => `${x} \\times ${i + 1}`).join(' + ')}}{${n}} = \\frac{${sum(cnt)}}{${n}} \\approx ${(sum(cnt) / n).toFixed(4)}$`]] }
  },
})
F({
  id: 'algo-best-alg', s, tp: 'complexity', m: 1, w: 2, tpl: 'algo.bestalg', tags: ['time-complexity', 'algorithm-design'], basis: ['cse-2026-2-cs-28', 'cse-2024-1-cs-7', 'cse-2019-cs-37'],
  gen(r) {
    const V = r.pick([
      ['decide whether a sorted array of $n$ distinct integers has two elements whose sum is a given number $x$', 'n', [['\\log n', 'In the worst case all the elements matter, so a constant fraction must be read.'], ['n \\log n', 'A binary search for each element works, but moving two pointers is faster.'], ['n^2', 'Testing all pairs ignores that the array is sorted.']], 'Start with one pointer at each end. If the sum is too small move the left pointer, if too large move the right one. Each move discards an element for good.'],
      ['find the median of the union of two sorted arrays of $n$ elements each', '\\log n', [['n', 'Merging works, but uses the sorted order poorly.'], ['1', 'The median depends on more than a constant number of elements.'], ['n \\log n', 'There is no need to sort again.']], 'Compare the medians of the two arrays. Half of each array can be thrown away, so the size halves in every step.'],
      ['find the largest element of an array of $n$ distinct integers that first increases and then decreases', '\\log n', [['n', 'A linear scan works, but one comparison of neighbours already tells which side the peak is on.'], ['1', 'The peak can be at any position.'], ['\\sqrt{n}', 'Halving is faster than jumping in blocks.']], 'Compare A[mid] with A[mid + 1]. If it is smaller the peak is to the right, otherwise it is at mid or to the left.'],
      ['find the smallest element of a binary max-heap with $n$ distinct elements', 'n', [['\\log n', 'The minimum can be in any of the leaves, not on one particular path.'], ['1', 'Only the maximum is at the root.'], ['n \\log n', 'There is no need to sort; scanning the leaves is enough.']], 'The minimum is in a leaf, there are $\\lceil n/2 \\rceil$ leaves, and no order holds between them. All of them must be examined.'],
      ['count the inversions in an array of $n$ distinct integers by a comparison-based method', 'n \\log n', [['n^2', 'Comparing every pair works but is not the fastest.'], ['n', 'If two elements that are neighbours in sorted order are never compared, exchanging them changes the count unnoticed, so the comparisons must fix the whole order.'], ['\\log n', 'All the elements must be read.']], 'Count while merging in merge sort: when an element of the right half is output, it forms an inversion with every element left in the left half.'],
      ['find the median of an unsorted array of $n$ distinct integers', 'n', [['n \\log n', 'Sorting works but does more than needed.'], ['\\log n', 'Every element must be read.'], ['n^2', 'This is the worst case of quickselect with a bad pivot, not of the best algorithm.']], 'The median-of-medians method picks a pivot that always removes a constant fraction of the elements: $T(n) \\le T(n/5) + T(7n/10) + O(n) = O(n)$.'],
      ['decide whether an unsorted array of $n$ integers, compared only with $<$, $=$ and $>$, contains two equal elements', 'n \\log n', [['n', 'With comparisons alone, element distinctness has the same lower bound as sorting.'], ['n^2', 'Sorting first and then comparing neighbours is faster.'], ['\\log n', 'Every element must be read.']], 'Sort and compare neighbours. The decision-tree lower bound for element distinctness is also $\\Omega(n \\log n)$.'],
      ['find the length of the longest contiguous part of an array of $n$ integers in which all the elements are equal', 'n', [['n \\log n', 'One scan with a counter is enough.'], ['\\log n', 'Every element must be read.'], ['n^2', 'It is not necessary to try each starting point separately.']], 'Scan once and restart a counter whenever the element changes.'],
      ['find the maximum sum of a contiguous subarray of an array of $n$ integers', 'n', [['n \\log n', 'This is the cost of the divide-and-conquer method; one scan does better.'], ['n^2', 'Trying all pairs of ends is not needed.'], ['n^3', 'This adds each subarray again from the beginning.']], 'Keep the best sum that ends at the current position: it is either the element alone, or the element added to the previous best sum.'],
    ])
    return {
      t: `What is the worst-case running time of the fastest algorithm to ${V[0]}?`,
      mcq: { c: [`$\\Theta(${V[1]})$`, 'An algorithm reaches this bound and no algorithm can do better.'], w: V[2].map(([a, b]) => [`$\\Theta(${a})$`, b]) },
      ap: 'Look for what the given structure allows you to throw away in one step, then check that nothing faster is possible.',
      con: ['Algorithm design', 'Lower bounds'],
      st: [['A fast algorithm', V[3]], ['Rule out the others', V[2].map(([a, b]) => `- $\\Theta(${a})$: ${b}`).join('\n')], ['Conclude', `The best worst-case time is $\\Theta(${V[1]})$.`]],
    }
  },
})

/* ── Dynamic programming and greedy ── */
F({
  id: 'algo-dp-table', s, tp: 'dp', m: 2, w: 1.8, tpl: 'algo.dprec', tags: ['dynamic-programming', 'recurrence'], basis: ['cse-2026-2-cs-29', 'cse-2021-2-cs-55', 'cse-2021-1-cs-40'],
  gen(r) {
    const V = r.pick(['coin', 'grid', 'subset', 'edit'])
    if (V === 'coin') {
      const c = [1, ...r.sample([3, 4, 5, 6, 7], 2)].sort((a, b) => a - b); const n = r.int(12, 20); const min = r.bool()
      const D = [min ? 0 : 1]
      if (min) for (let i = 1; i <= n; i++) D[i] = 1 + Math.min(...c.filter((x) => x <= i).map((x) => D[i - x]))
      else { for (let i = 1; i <= n; i++) D[i] = 0; for (const x of c) for (let i = x; i <= n; i++) D[i] += D[i - x] }
      return { t: min ? `Coins of values ${c.join(', ')} are available in unlimited supply. Let $C(0) = 0$ and $C(n) = 1 + \\min\\{C(n - c)\\}$ over all coin values $c \\le n$. The value of $C(${n})$ is ______.` : `Coins of values ${c.join(', ')} are available in unlimited supply. The number of different ways to pay the amount ${n}, where the order of the coins does not matter, is ______.`, nat: D[n], ap: min ? 'Fill C from small amounts to large ones.' : 'Add one coin type at a time, so that the same set of coins is not counted in different orders.', con: ['Coin change', 'Bottom-up table'], st: [['Recurrence', min ? '$C(n)$ tries every possible last coin.' : `For each coin $c$ in turn: ways(i) = ways(i) + ways(i − c). Using only the coin 1 there is exactly 1 way for each amount.`], ['Table', tbl(['Amount', ...range(0, n)], [[min ? 'C' : 'ways', ...D]])], ['Answer', `**${D[n]}**`]], ...(min ? {} : { pit: ['Looping over amounts first and coins second counts ordered sequences, which is a different problem.'] }), chk: () => { let b = min ? Infinity : 0; const [x, y, z] = c; for (let i = 0; i * z <= n; i++) for (let j = 0; i * z + j * y <= n; j++) { const q = n - i * z - j * y; if (min) b = Math.min(b, i + j + q / x); else b++ } return b } }
    }
    if (V === 'grid') {
      const [m, n] = [4, r.int(4, 5)]; const g = range(1, m).map(() => range(1, n).map(() => r.int(1, 9))); const mx = r.bool(); const D = g.map((x) => [...x])
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const p = [i && D[i - 1][j], j && D[i][j - 1]].filter((x, q) => (q ? j : i)); if (p.length) D[i][j] += mx ? Math.max(...p) : Math.min(...p) }
      return { t: `A path in the grid below starts at the top-left cell and ends at the bottom-right cell. Each step goes one cell to the right or one cell down. The cost of a path is the sum of the numbers in all its cells, including the first and the last.\n\n${tbl(['', ...range(1, n)], g.map((x, i) => [i + 1, ...x]))}\n\nThe ${mx ? 'maximum' : 'minimum'} cost of a path is ______.`, nat: D[m - 1][n - 1], ap: 'The best path to a cell comes from the cell above it or the cell to its left.', con: ['Grid path DP'], st: [['Recurrence', `$D(i, j) = g(i, j) + \\${mx ? 'max' : 'min'}(D(i-1, j), D(i, j-1))$`], ['Fill the table', tbl(['D', ...range(1, n)], D.map((x, i) => [i + 1, ...x]))], ['Answer', `The value in the bottom-right cell is **${D[m - 1][n - 1]}**.`]], chk: () => { const f = (i, j) => { if (i === m - 1 && j === n - 1) return g[i][j]; const o = []; if (i < m - 1) o.push(f(i + 1, j)); if (j < n - 1) o.push(f(i, j + 1)); return g[i][j] + (mx ? Math.max(...o) : Math.min(...o)) }; return f(0, 0) } }
    }
    if (V === 'subset') {
      const a = r.sample(range(2, 12), 6).sort((x, y) => x - y); const t = r.int(12, 24); let D = Array(t + 1).fill(0); D[0] = 1; const rows = []
      for (const x of a) { const N = [...D]; for (let i = x; i <= t; i++) N[i] += D[i - x]; D = N; rows.push([x, ...D]) }
      if (D[t] < 2) return this.gen(r)
      return { t: `The number of subsets of {${a.join(', ')}} whose elements add up to ${t} is ______.`, nat: D[t], ap: 'Let N(i, s) be the number of subsets of the first i elements with sum s. Each element is either left out or taken.', con: ['Subset sum DP'], st: [['Recurrence', '$N(i, s) = N(i - 1, s) + N(i - 1, s - a_i)$, with $N(0, 0) = 1$'], [`Column s = ${t} after each element`, tbl(['Element added', `N(i, ${t})`], rows.map((x) => [x[0], x.at(-1)]))], ['Answer', `**${D[t]}** subsets: ${range(0, 63).map((m) => a.filter((_, i) => m & (1 << i))).filter((x) => sum(x) === t).map((x) => `{${x.join(', ')}}`).join(', ')}.`]], chk: () => range(0, 63).filter((m) => sum(a.filter((_, i) => m & (1 << i))) === t).length }
    }
    const W = r.pick([['KITTEN', 'SITTING'], ['SUNDAY', 'SATURDAY'], ['STACK', 'TRACKS'], ['PARSE', 'SPARSE'], ['CACHE', 'COACH'], ['GRAPH', 'GIRAFFE'], ['TOKEN', 'BROKEN'], ['THREAD', 'READY'], ['ROUTER', 'OUTER'], ['SOCKET', 'ROCKETS'], ['INTEL', 'SENTINEL'], ['PLANE', 'PANEL']])
    const [x, y] = W; const D = range(0, x.length).map((i) => range(0, y.length).map((j) => (i ? (j ? 0 : i) : j)))
    for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) D[i][j] = x[i - 1] === y[j - 1] ? D[i - 1][j - 1] : 1 + Math.min(D[i - 1][j - 1], D[i - 1][j], D[i][j - 1])
    const v = D[x.length][y.length]
    return { t: `The minimum number of operations needed to change the string ${x} into the string ${y}, where one operation inserts, deletes or replaces a single character, is ______.`, nat: v, ap: 'Let D(i, j) be the least number of operations that change the first i characters of one string into the first j characters of the other.', con: ['Edit distance'], st: [['Recurrence', 'If the characters are equal, $D(i,j) = D(i-1,j-1)$; otherwise $D(i,j) = 1 + \\min(D(i-1,j-1), D(i-1,j), D(i,j-1))$.'], ['Fill the table', tbl(['', '–', ...y], D.map((q, i) => [i ? x[i - 1] : '–', ...q]))], ['Answer', `The last entry is **${v}**.`]] }
  },
})
F({
  id: 'algo-lcs-lis', s, tp: 'dp', m: 2, w: 1.5, tpl: 'algo.seqdp', tags: ['longest-common-subsequence', 'dynamic-programming', 'kadane'], basis: ['cse-2014-2-cs-37', 'cse-2019-cs-25', 'cse-2024-2-cs-25'],
  gen(r) {
    const V = r.pick(['lcs', 'lis', 'cnt'])
    if (V === 'lis') { const n = r.int(9, 10); const a = r.sample(range(1, 50), n); const L = []; for (let i = 0; i < n; i++) L[i] = 1 + Math.max(0, ...range(0, i - 1).filter((j) => a[j] < a[i]).map((j) => L[j])); const S = []; for (let i = 0; i < n; i++) S[i] = a[i] + Math.max(0, ...range(0, i - 1).filter((j) => a[j] < a[i]).map((j) => S[j])); const w = r.bool()
      const X = w ? S : L
      return { t: `Consider the sequence ${a.join(', ')}. The ${w ? 'largest possible sum of the elements of a strictly increasing subsequence' : 'length of a longest strictly increasing subsequence'} is ______.`, nat: Math.max(...X), ap: 'For each position find the best increasing subsequence that ends there, using the earlier smaller elements.', con: ['Increasing subsequence DP'], an: { kind: 'array', cells: a.map((x, i) => ({ v: x, sub: String(X[i]) })), caption: 'Under each element: the best value for subsequences ending there' }, st: [['Recurrence', w ? '$S(i) = a_i + \\max\\{S(j) : j < i,\\ a_j < a_i\\}$ (0 if there is no such $j$)' : '$L(i) = 1 + \\max\\{L(j) : j < i,\\ a_j < a_i\\}$ (0 if there is no such $j$)'], ['Table', tbl(['Element', ...a], [[w ? 'S' : 'L', ...X]])], ['Answer', `The largest entry is **${Math.max(...X)}**.`]], chk: () => { let b = 0; for (let m = 1; m < 1 << n; m++) { const q = a.filter((_, i) => m & (1 << i)); if (q.every((x, i) => !i || q[i - 1] < x)) b = Math.max(b, w ? sum(q) : q.length) } return b } } }
    const al = [...'abcd'].slice(0, V === 'cnt' ? 3 : 4)
    const [x, y] = [range(1, r.int(6, 7)).map(() => r.pick(al)).join(''), range(1, 7).map(() => r.pick(al)).join('')]
    const D = range(0, x.length).map(() => Array(y.length + 1).fill(0))
    for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) D[i][j] = x[i - 1] === y[j - 1] ? D[i - 1][j - 1] + 1 : Math.max(D[i - 1][j], D[i][j - 1])
    const L = D[x.length][y.length]
    const subs = (z) => { const S = new Set(); for (let m = 0; m < 1 << z.length; m++) { let q = ''; for (let i = 0; i < z.length; i++) if (m & (1 << i)) q += z[i]; if (q.length === L) S.add(q) } return S }
    const sy = subs(y); const all = [...subs(x)].filter((q) => sy.has(q)).sort()
    const v = V === 'cnt' ? all.length : L
    return { t: `Let X = ${k(x)} and Y = ${k(y)}. The ${V === 'cnt' ? 'number of distinct strings that are longest common subsequences of X and Y' : 'length of a longest common subsequence of X and Y'} is ______.`, nat: v, ap: 'Fill the LCS table row by row. Equal characters extend the diagonal value by one; otherwise take the larger neighbour.', con: ['Longest common subsequence'], st: [['Recurrence', 'If $x_i = y_j$ then $L(i,j) = L(i-1,j-1) + 1$, otherwise $L(i,j) = \\max(L(i-1,j), L(i,j-1))$.'], ['Table', tbl(['', '–', ...y], D.map((q, i) => [i ? x[i - 1] : '–', ...q]))], ['Answer', `The length is ${L}. The longest common subsequence${all.length > 1 ? 's are' : ' is'} ${all.map(k).join(', ')}, so the answer is **${v}**.`]] }
  },
})
F({
  id: 'algo-huffman', s, tp: 'greedy', m: 2, w: 1.6, tpl: 'algo.huffman', tags: ['huffman-coding', 'greedy'], basis: ['cse-2021-2-cs-26', 'cse-2017-2-cs-50', 'cse-2014-2-cs-38'],
  gen(r) {
    const n = r.int(5, 7)
    const f = r.sample(range(3, 45), n).sort((a, b) => a - b)
    const L = 'abcdefg'
    const merge = r.bool(0.35)
    let q = f.map((x, i) => ({ f: x, n: [L[i]] }))
    const len = {}
    const rows = []
    let tot = 0
    while (q.length > 1) { q.sort((a, b) => a.f - b.f); const [a, b] = q; if (q.length > 2 && q[1].f === q[2].f) return this.gen(r); rows.push([a.f, b.f, a.f + b.f]); tot += a.f + b.f; for (const x of [...a.n, ...b.n]) len[x] = (len[x] ?? 0) + 1; q = [{ f: a.f + b.f, n: [...a.n, ...b.n] }, ...q.slice(2)] }
    if (merge) return { t: `${n} sorted files with ${f.join(', ')} records are to be merged into one sorted file by a sequence of two-way merges. Merging files with $m$ and $n$ records takes $m + n$ record movements. The minimum total number of record movements is ______.`, nat: tot, ap: 'Always merge the two smallest files. This is the Huffman greedy rule.', con: ['Optimal merge pattern'], st: [['Merge the two smallest each time', tbl(['First', 'Second', 'Movements'], rows)], ['Add', `$${rows.map((x) => x[2]).join(' + ')} = ${tot}$`]] }
    const S = sum(f)
    const ask = r.pick(['total', 'avg', 'save'])
    const fl = Math.ceil(Math.log2(n))
    return {
      t: `A file has ${S} characters. The characters ${[...L.slice(0, n)].join(', ')} occur ${f.join(', ')} times respectively, and no others occur. ${{ total: 'The number of bits needed to store the file with a Huffman code is ______.', avg: 'The average number of bits per character with a Huffman code is ______.', save: `Compared with a fixed-length code that uses the fewest bits per character, the number of bits saved by a Huffman code is ______.` }[ask]}`,
      nat: ask === 'avg' ? { v: tot / S, dp: 2 } : ask === 'save' ? fl * S - tot : tot,
      ap: 'Repeatedly merge the two smallest frequencies. The total length in bits is the sum of all the merged values.',
      con: ['Huffman coding'],
      st: [['Merges', tbl(['Smallest', 'Next', 'Merged'], rows)], ['Code lengths', [...L.slice(0, n)].map((x, i) => `${x}: ${len[x]} bits × ${f[i]}`).join(', ')], ['Total bits', `$${rows.map((x) => x[2]).join(' + ')} = ${tot}$`], ...(ask === 'avg' ? [['Average', `$${tot} / ${S} \\approx ${(tot / S).toFixed(4)}$`]] : ask === 'save' ? [['Saving', `A fixed-length code needs ${fl} bits per character: $${fl} \\times ${S} = ${fl * S}$ bits. The saving is $${fl * S} - ${tot} = ${fl * S - tot}$.`]] : [])],
      ver: `The sum of frequency times code length is also $${[...L.slice(0, n)].map((x, i) => `${f[i]} \\cdot ${len[x]}`).join(' + ')} = ${tot}$.`,
    }
  },
})
F({
  id: 'algo-matchain', s, tp: 'dp', m: 2, w: 1.2, tpl: 'algo.matchain', tags: ['matrix-chain-multiplication', 'dynamic-programming'], basis: ['cse-2018-cs-31', 'cse-2016-2-cs-38', 'cse-2011-cs-38'],
  gen(r) {
    const p = range(0, 4).map(() => 5 * r.int(1, 10))
    const M = {}
    const sp = {}
    for (let i = 1; i <= 4; i++) M[`${i}${i}`] = 0
    for (let l = 2; l <= 4; l++) for (let i = 1; i + l - 1 <= 4; i++) { const j = i + l - 1; M[`${i}${j}`] = Infinity; for (let q = i; q < j; q++) { const c = M[`${i}${q}`] + M[`${q + 1}${j}`] + p[i - 1] * p[q] * p[j]; if (c < M[`${i}${j}`]) { M[`${i}${j}`] = c; sp[`${i}${j}`] = q } } }
    const par = (i, j) => (i === j ? `M_${i}` : `(${par(i, sp[`${i}${j}`])}${par(sp[`${i}${j}`] + 1, j)})`)
    const row = (i, j) => [`m[${i}, ${j}]`, range(i, j - 1).map((q) => `${M[`${i}${q}`]} + ${M[`${q + 1}${j}`]} + ${p[i - 1]}·${p[q]}·${p[j]}`).join('; '), M[`${i}${j}`]]
    return {
      t: `Four matrices $M_1, M_2, M_3, M_4$ have dimensions $${range(1, 4).map((i) => `${p[i - 1]} \\times ${p[i]}`).join(',\\ ')}$ respectively. Multiplying a $p \\times q$ matrix by a $q \\times r$ matrix takes $pqr$ scalar multiplications. The minimum number of scalar multiplications needed to compute $M_1 M_2 M_3 M_4$ is ______.`,
      nat: M['14'], ap: 'Let m[i, j] be the least cost of the product from matrix i to matrix j. Try every place for the last multiplication.', con: ['Matrix-chain multiplication'],
      st: [['Recurrence', '$m[i,j] = \\min_{i \\le k < j} \\left( m[i,k] + m[k+1,j] + p_{i-1} p_k p_j \\right)$'], ['Fill by length', tbl(['Entry', 'Candidates', 'Minimum'], [row(1, 2), row(2, 3), row(3, 4), row(1, 3), row(2, 4), row(1, 4)])], ['Answer', `$${par(1, 4)}$ costs **${M['14']}**.`]],
      chk: () => { const f = (d) => (d.length === 2 ? 0 : Math.min(...range(1, d.length - 2).map((i) => d[i - 1] * d[i] * d[i + 1] + f(d.filter((_, j) => j !== i))))); return f(p) },
    }
  },
})
F({
  id: 'algo-knap', s, tp: 'greedy', m: 2, w: 1, tpl: 'algo.knap', tags: ['knapsack', 'greedy', 'dynamic-programming'], basis: ['cse-2018-cs-48'],
  gen(r) {
    for (;;) {
      const n = 4; const w = r.sample(range(2, 12), n); const v = range(1, n).map(() => r.int(4, 40)); const W = r.int(12, 20)
      const best = (() => { let b = 0; let q = 0; for (let m = 0; m < 16; m++) { const ws = sum(w.filter((_, i) => m & (1 << i))); const vs = sum(v.filter((_, i) => m & (1 << i))); if (ws <= W && vs > b) { b = vs; q = m } } return [b, q] })()
      const o = range(0, 3).sort((a, b) => v[b] / w[b] - v[a] / w[a]); if (new Set(o.map((i) => v[i] / w[i])).size < 4) continue
      let [c, g] = [W, 0]; const t = []; for (const i of o) { if (w[i] <= c) { c -= w[i]; g += v[i]; t.push(i + 1) } }
      if (sum(w) <= W + 2) continue
      let [cf, fr] = [W, 0]; const fs = []; for (const i of o) { const z = Math.min(1, cf / w[i]); if (z > 0) fs.push(`${z === 1 ? '' : `${Math.round(z * w[i])}/${w[i]} of `}item ${i + 1}`); fr += z * v[i]; cf -= z * w[i] }
      const ask = best[0] > g ? 'gap' : 'frac'
      const it = range(0, 3).filter((i) => best[1] & (1 << i)).map((i) => i + 1)
      return {
        t: `A knapsack can hold a weight of at most ${W}. Four items are available.\n\n${tbl(['Item', 1, 2, 3, 4], [['Weight', ...w], ['Value', ...v]])}\n\n${ask === 'gap' ? 'Items cannot be divided. A greedy method considers the items in decreasing order of value per unit weight and takes an item whenever it fits. The value of the best possible selection minus the value obtained by the greedy method is ______.' : 'Any fraction of an item can be taken, for the same fraction of its value. The largest total value that can be carried is ______.'}`,
        nat: ask === 'gap' ? best[0] - g : { v: fr, dp: 2 },
        ap: ask === 'gap' ? 'Run the greedy method, then find the true optimum by checking the selections that fit.' : 'For divisible items, taking the highest value per unit weight first is optimal.',
        con: [ask === 'gap' ? '0/1 knapsack' : 'Fractional knapsack'],
        st: [['Value per unit weight', tbl(['Item', 1, 2, 3, 4], [['Ratio', ...w.map((x, i) => (v[i] / x).toFixed(2))]])], ask === 'gap' ? ['Greedy', `Order ${o.map((i) => i + 1).join(', ')}. Items ${t.join(', ')} are taken, with value ${g}.`] : ['Fill the knapsack', `Take ${fs.join(', ')}.`], ask === 'gap' ? ['Optimum', `The best selection that fits is ${it.length > 1 ? 'items' : 'item'} ${it.join(', ')}: weight ${sum(it.map((i) => w[i - 1]))}, value ${best[0]}.`] : ['Total value', `$\\approx ${fr.toFixed(4)}$`], ...(ask === 'gap' ? [['Difference', `$${best[0]} - ${g} = ${best[0] - g}$`]] : [])],
      }
    }
  },
})
pool({
  id: 'algo-pool-paradigm', s, tp: 'greedy', m: 1, w: 1.3, tpl: 'algo.paradigm', tags: ['algorithm-design', 'greedy', 'dynamic-programming'], basis: ['cse-2017-1-cs-5', 'cse-2017-2-cs-3', 'cse-2016-2-cs-14'],
  idea: 'Greedy algorithms fix a choice and never change it, dynamic programming stores answers of overlapping subproblems, and divide and conquer splits into independent ones.',
  items: [
    ["Kruskal's algorithm for minimum spanning trees is a greedy algorithm.", true, 'It takes the lightest safe edge and never gives it up.'],
    ['The Floyd–Warshall algorithm is a divide-and-conquer algorithm.', false, 'It is dynamic programming over the set of allowed intermediate vertices.'],
    ["Strassen's matrix multiplication is a divide-and-conquer algorithm.", true, 'It makes seven recursive multiplications of half-size blocks.'],
    ['The greedy choice by value per unit weight always solves the 0/1 knapsack problem.', false, 'It is optimal only when items can be divided.'],
    ['Choosing the activity that finishes first is optimal for selecting the most non-overlapping activities.', true, 'The earliest finish leaves the most room for the rest.'],
    ['Choosing the shortest activity first is optimal for selecting the most non-overlapping activities.', false, 'A short activity can overlap two others that do not overlap each other.'],
    ['Memoised recursion and a bottom-up table for the same recurrence have the same asymptotic worst-case time.', true, 'Each subproblem is solved once in both.'],
    ["Dijkstra's algorithm is a greedy algorithm.", true, 'It fixes the closest remaining vertex at every step.'],
    ['Merge sort benefits from memoisation because its subproblems overlap.', false, 'Its subproblems are different parts of the array and never repeat.'],
    ['The dynamic-programming algorithm for 0/1 knapsack with $n$ items and capacity $W$ takes $O(nW)$ time.', true, 'There are $nW$ entries, each computed in constant time.'],
    ['A Huffman code gives the most frequent character a code no longer than any other character.', true, 'Otherwise exchanging two codes would make the file shorter.'],
    ['Greedy coin change (always take the largest coin that fits) uses the fewest coins for every set of coin values.', false, 'With coins 1, 3, 4 and amount 6 it uses three coins, while 3 + 3 uses two.'],
  ],
})
F({
  id: 'algo-power', s, tp: 'dnc', m: 1, w: 0.9, tpl: 'algo.arith', tags: ['fast-exponentiation', 'multiplications'], basis: ['cse-2015-3-cs-49', 'cse-2014-3-cs-11'],
  gen(r) {
    const n = r.int(20, 250)
    let c = 0
    const rows = []
    const f = (x) => { if (x === 1) return; const h = x >> 1; f(h); const m = x % 2 ? 2 : 1; c += m; rows.push([x, x % 2 ? `(a^${h})² · a` : `(a^${h})²`, m, c]) }
    f(n)
    return {
      t: `Consider the following recursive function, where ${k('*')} is multiplication.\n\n${code('int power(int a, int n) {\n    if (n == 1) return a;\n    int h = power(a, n / 2);\n    if (n % 2 == 0) return h * h;\n    return h * h * a;\n}')}\n\nThe number of multiplications performed by ${k(`power(a, ${n})`)} is ______.`,
      nat: c, ap: 'Halving n costs one multiplication for the square and one more when n is odd.', con: ['Fast exponentiation'],
      st: [['Trace from the smallest call', tbl(['n', 'Computed as', 'Multiplications', 'Total so far'], rows)], ['Shortcut', `$${n}$ in binary is $${n.toString(2)}$: $${n.toString(2).length} - 1 = ${n.toString(2).length - 1}$ squarings, and one extra multiplication for each 1 after the first: ${n.toString(2).split('1').length - 2}. Total **${c}**.`]],
      chk: () => n.toString(2).length - 1 + n.toString(2).split('1').length - 2,
    }
  },
})
