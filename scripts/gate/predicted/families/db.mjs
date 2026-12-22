/* Databases: predicted question families. */
import { F, pool, R, k, code, tbl, range, sum, C, fx, lg, rng, rawFig, T } from '../lib.mjs'
const s = 'db'
const cap = (x) => x[0].toUpperCase() + x.slice(1)
const uniq = (xs) => [...new Set(xs)]
const perms = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])))
const and = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const sq = (x) => code(x, 'sql')
const NW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six']

/* ── Schedules ── */
const op = (o) => (o.a === 'C' ? R`$C_{${o.t}}$` : o.a === 'A' ? R`$A_{${o.t}}$` : `$${o.a}_{${o.t}}(${o.x})$`)
const line = (S) => S.map(op).join('; ')
const grid = (S, n) => tbl(['Time', ...range(1, n).map((i) => `$T_${i}$`)], S.map((o, i) => [i + 1, ...range(1, n).map((t) => (t === o.t ? (o.a === 'C' ? 'commit' : `${o.a === 'R' ? 'read' : 'write'}(${o.x})`) : ' '))]))
const clash = (a, b) => a.t !== b.t && a.x === b.x && (a.a === 'W' || b.a === 'W')
/** Conflict edges with the first pair of operations that causes each. */
function edgesOf(S) {
  const E = new Map()
  S.forEach((a, i) => S.slice(i + 1).forEach((b) => { if (clash(a, b)) { const key = `${a.t}>${b.t}`; if (!E.has(key)) E.set(key, { f: a.t, t: b.t, a, b, x: new Set() }); E.get(key).x.add(a.x) } }))
  return [...E.values()]
}
const orders = (n, E) => perms(range(1, n)).filter((p) => E.every((e) => p.indexOf(e.f) < p.indexOf(e.t)))
/** Independent test: a serial order is equivalent if it keeps every conflicting pair of operations in the same order. */
const pairsOf = (S) => { const c = {}; const L = S.map((o) => { c[o.t] = (c[o.t] ?? 0) + 1; return { ...o, id: `${o.t}.${c[o.t]}` } }); return L.flatMap((a, i) => L.slice(i + 1).filter((b) => clash(a, b)).map((b) => `${a.id}<${b.id}`)).sort().join() }
const serialOf = (S, p) => p.flatMap((t) => S.filter((o) => o.t === t))
const sameConf = (S, Q) => pairsOf(S) === pairsOf(Q)
const pg = (n, E) => ({ kind: 'graph', directed: true, layout: 'circle', nodes: range(1, n).map((i) => ({ id: `T${i}` })), edges: E.map((e) => ({ from: `T${e.f}`, to: `T${e.t}`, w: [...e.x].join(', ') })) })
const ord = (p) => R`$${p.map((i) => `T_${i}`).join(R` \to `)}$`
const edgeTxt = (E) => (E.length ? E.map((e) => R`- $T_${e.f} \to T_${e.t}$: ${op(e.a)} comes before ${op(e.b)}`).join('\n') : 'There is no conflicting pair, so there is no edge.')
function cycleOf(n, E) {
  for (let L = 2; L <= n; L++) for (const p of perms(range(1, n)).map((x) => x.slice(0, L))) if (p.every((v, i) => E.some((e) => e.f === v && e.t === p[(i + 1) % L]))) return [...p, p[0]]
  return null
}
function mix(r, progs) {
  const L = progs.map((p) => [...p])
  const out = []
  while (L.some((p) => p.length)) out.push(r.pick(L.flatMap((p) => p.map(() => p))).shift())
  return out
}
function randS(r, n, items, lo, hi, pw = 0.42) {
  return mix(r, range(1, n).map((t) => {
    const p = []
    const m = r.int(lo, hi)
    let tries = 0
    while (p.length < m && tries++ < 60) { const o = { t, a: r.bool(pw) ? 'W' : 'R', x: r.pick(items) }; if (!p.some((q) => q.x === o.x && (q.a === o.a || q.a === 'W'))) p.push(o); else if (p.length >= items.length * 2 - 1) break }
    return p
  }))
}
const RW = R`Here $R_i(X)$ and $W_i(X)$ denote a read and a write of data item $X$ by transaction $T_i$.`
const show = (r, S, n) => (r.bool(0.3) ? `in the table, where time runs downwards.\n\n${grid(S, n)}\n\n` : `$S$ of ${NW[n]} transactions. ${RW}\n\n$S$: ${line(S)}\n\n`)
const serBasis = ['cse-2022-cs-29', 'cse-2024-1-cs-36', 'cse-2025-2-cs-43', 'cse-2016-2-cs-22']
const brk = (p, E) => { const e = E.find((x) => p.indexOf(x.f) > p.indexOf(x.t)); return R`It places $T_${e.t}$ before $T_${e.f}$, but ${op(e.a)} comes before ${op(e.b)} in $S$.` }
F({
  id: 'db-serial-which', s, tp: 'transactions', m: 2, w: 1.1, tpl: 'db.serial', tags: ['conflict-serializability', 'precedence-graph', 'schedules'], basis: serBasis,
  gen(r) {
    for (;;) {
      const n = r.pick([3, 4, 4])
      const S = randS(r, n, r.pick([['X', 'Y'], ['X', 'Y', 'Z']]), 2, 3)
      const E = edgesOf(S)
      const O = orders(n, E)
      if (uniq(E.flatMap((e) => [e.f, e.t])).length < n || S.length < 7) continue
      const cyc = r.bool(0.3)
      if (cyc !== !O.length || (!cyc && O.length > (n === 4 ? 4 : 2))) continue
      const all = perms(range(1, n))
      const no = 'No serial schedule, because $S$ is not conflict serialisable'
      const bad = r.sample(all.filter((p) => !O.some((q) => `${q}` === `${p}`)), 3).map((p) => [ord(p), brk(p, E)])
      const c = cycleOf(n, E)
      const good = cyc ? null : r.pick(O)
      const mcq = cyc
        ? { c: [no, R`The precedence graph has the cycle ${ord(c)}.`], w: bad }
        : { c: [ord(good), 'It respects every edge of the precedence graph.'], w: r.bool(0.4) ? [...bad.slice(0, 2), [no, 'The precedence graph has no cycle, so $S$ is conflict serialisable.']] : bad }
      return {
        t: `Consider the schedule ${show(r, S, n)}To which one of the following serial schedules is $S$ conflict equivalent?`,
        mcq,
        ap: 'Draw the precedence graph: an edge from the transaction whose conflicting operation comes first. Every topological order of the graph is an equivalent serial order; a cycle means there is none.',
        con: ['Conflict serialisability', 'Precedence graph', 'Topological order'],
        st: [
          ['Find the conflicting pairs', `Two operations conflict if they belong to different transactions, use the same item and at least one is a write.\n\n${edgeTxt(E)}`, pg(n, E)],
          cyc ? ['Look for a cycle', R`${ord(c)} is a cycle. Each transaction on it would have to come before itself, so no serial order works.`] : ['Order the graph', `The graph has no cycle. ${O.length === 1 ? 'Its only topological order is' : `Its ${O.length} topological orders are`} ${and(O.map(ord))}.`],
          ['Compare with the options', cyc ? R`Every serial order breaks at least one edge, so $S$ is not conflict serialisable.` : `Among the options only ${ord(good)} respects every edge.`],
        ],
        pit: ['Two reads of the same item never conflict, so they give no edge.'],
        chk: () => all.every((p) => sameConf(S, serialOf(S, p)) === O.some((q) => `${q}` === `${p}`)),
      }
    }
  },
})
F({
  id: 'db-serial-msq', s, tp: 'transactions', m: 2, w: 1, tpl: 'db.serial', tags: ['conflict-serializability', 'precedence-graph', 'schedules'], basis: serBasis,
  gen(r) {
    for (;;) {
      const n = r.pick([3, 3, 4])
      const S = randS(r, n, ['X', 'Y', 'Z'], 2, 3)
      const E = edgesOf(S)
      const O = orders(n, E)
      if (S.length < 7 || O.length < 2 || O.length > 6 || E.length < 2) continue
      const all = perms(range(1, n))
      const nT = Math.min(O.length, r.int(1, 3))
      const bad = all.filter((p) => !O.some((q) => `${q}` === `${p}`))
      if (bad.length < 4 - nT) continue
      const pick = [...r.sample(O, nT).map((p) => [ord(p), true, 'It respects every edge of the precedence graph.']), ...r.sample(bad, 4 - nT).map((p) => [ord(p), false, brk(p, E)])]
      return {
        t: `Consider the schedule ${show(r, S, n)}Which of the following serial schedules is/are conflict equivalent to $S$?`,
        msq: pick,
        ap: 'Build the precedence graph once. Then test each option: it is equivalent exactly when every edge points forward in that order.',
        con: ['Conflict equivalence', 'Precedence graph', 'Topological order'],
        st: [['Edges of the precedence graph', edgeTxt(E), pg(n, E)], ['All equivalent serial orders', `The topological orders are ${and(O.map(ord))}: ${O.length} in all.`], ['Test the options', pick.map((o) => `- ${o[0]}: ${o[1] ? 'equivalent' : 'not equivalent'}. ${o[2]}`).join('\n')]],
        pit: ['A schedule can have more than one conflict equivalent serial schedule. Transactions without a path between them can come in either order.'],
        chk: () => pick.every((o) => all.some((p) => ord(p) === o[0] && sameConf(S, serialOf(S, p)) === o[1])),
      }
    }
  },
})
F({
  id: 'db-serial-count', s, tp: 'transactions', m: 2, w: 0.8, lv: 3, tpl: 'db.serial', tags: ['conflict-serializability', 'precedence-graph', 'schedules'], basis: serBasis,
  gen(r) {
    for (;;) {
      const n = r.pick([4, 4, 5])
      const S = randS(r, n, n === 5 ? ['X', 'Y', 'Z', 'V'] : ['X', 'Y', 'Z'], 2, 3, 0.36)
      const E = edgesOf(S)
      const O = orders(n, E)
      if (O.length < 2 || O.length > 10 || S.length > 13) continue
      const ed = r.bool(0.25)
      return {
        t: `Consider the schedule ${show(r, S, n)}${ed ? 'The precedence graph of $S$ has one node for each transaction and at most one edge from any node to any other node. The number of directed edges in it is ______.' : 'The number of serial schedules that are conflict equivalent to $S$ is ______.'}`,
        nat: ed ? E.length : O.length,
        ap: ed ? 'Check every pair of operations on the same item. Several conflicts in the same direction between the same two transactions still give one edge.' : 'The equivalent serial schedules are exactly the topological orders of the precedence graph, so count those orders.',
        con: ['Precedence graph', 'Conflict equivalence', 'Topological order'],
        st: [['Edges, with one reason for each', edgeTxt(E), pg(n, E)],
          ed ? ['Count the edges', `The list has **${E.length}** edges. Repeated conflicts between the same pair in the same direction are counted once.`]
            : ['Count the topological orders', `At each place, choose any transaction all of whose predecessors are already placed. This gives:\n\n${O.map((p) => `- ${ord(p)}`).join('\n')}\n\nThere are **${O.length}** orders.`]],
        pit: ed ? ['An edge needs a conflict, not just the use of the same item: two reads give no edge.'] : ['Do not stop at the first order that works; every order that keeps all edges counts.'],
        chk: () => (ed ? uniq(S.flatMap((a, i) => S.slice(i + 1).filter((b) => clash(a, b)).map((b) => `${a.t}${b.t}`))).length : perms(range(1, n)).filter((p) => sameConf(S, serialOf(S, p))).length),
      }
    }
  },
})
F({
  id: 'db-serial-four', s, tp: 'transactions', m: 2, w: 0.7, lv: 3, tpl: 'db.serial', tags: ['conflict-serializability', 'precedence-graph', 'transactions'], basis: ['cse-2025-2-cs-43', 'cse-2014-1-cs-29', 'cse-2014-3-cs-29'],
  gen(r) {
    for (;;) {
      const n = r.pick([2, 3, 3])
      const S0 = randS(r, n, n === 2 ? ['X', 'Y'] : ['X', 'Y', 'Z'], n === 2 ? 3 : 2, n === 2 ? 4 : 3)
      const pr = range(1, n).map((t) => S0.filter((o) => o.t === t))
      if (S0.length < 6 || S0.length > 8) continue
      const L = []
      for (let i = 0; i < 40; i++) { const S = mix(r, pr); if (!L.some((q) => line(q) === line(S)) && perms(range(1, n)).every((p) => line(serialOf(S, p)) !== line(S))) L.push(S) }
      const ok = L.filter((S) => orders(n, edgesOf(S)).length)
      const no = L.filter((S) => !orders(n, edgesOf(S)).length)
      const nT = r.int(1, 3)
      if (ok.length < nT || no.length < 4 - nT) continue
      const why = (S) => { const E = edgesOf(S); const O = orders(n, E); return O.length ? `The precedence graph has no cycle; $S$ is equivalent to ${ord(O[0])}.`.replace('$S$', 'the schedule') : `The precedence graph has the cycle ${ord(cycleOf(n, E))}.` }
      const op4 = [...r.sample(ok, nT), ...r.sample(no, 4 - nT)]
      return {
        t: `${cap(NW[n])} transactions carry out the following operations, each in the order shown.\n\n${pr.map((p, i) => `- $T_${i + 1}$: ${line(p)}`).join('\n')}\n\n${RW} Which of the following schedules is/are conflict serialisable?`,
        msq: op4.map((S) => [line(S), orders(n, edgesOf(S)).length > 0, why(S)]),
        ap: 'For each schedule, note the direction of each conflicting pair. A pair of opposite directions between two transactions, or a longer cycle, rules it out.',
        con: ['Conflict serialisability', 'Precedence graph'],
        st: [['Pairs that can conflict', pr.flatMap((p, i) => pr.slice(i + 1).flatMap((q) => p.flatMap((a) => q.filter((b) => clash(a, b)).map((b) => `- ${op(a)} and ${op(b)}`)))).join('\n')],
          ['Direction of the conflicts in each schedule', op4.map((S) => `- ${line(S)}\n  - Edges: ${edgesOf(S).map((e) => R`$T_${e.f} \to T_${e.t}$ (${[...e.x].join(', ')})`).join(', ')}. ${why(S)}`).join('\n')],
          ['Conclusion', 'A schedule is conflict serialisable exactly when its precedence graph has no cycle, so keep the schedules without a cycle.']],
        chk: () => op4.every((S) => perms(range(1, n)).some((p) => sameConf(S, serialOf(S, p))) === orders(n, edgesOf(S)).length > 0),
      }
    }
  },
})
function allMix(a, b) { if (!a.length || !b.length) return [[...a, ...b]]; return [...allMix(a.slice(1), b).map((x) => [a[0], ...x]), ...allMix(a, b.slice(1)).map((x) => [b[0], ...x])] }
F({
  id: 'db-serial-interleave', s, tp: 'transactions', m: 2, w: 0.6, lv: 3, tpl: 'db.serial', tags: ['conflict-serializability', 'schedules', 'transactions'], basis: ['cse-2014-1-cs-29', 'cse-2025-2-cs-43', 'cse-2017-2-cs-44'],
  gen(r) {
    for (;;) {
      const mk = (t, m) => { let p = []; let z = 0; while (p.length < m) { if (++z % 40 === 0) p = []; const o = { t, a: r.bool(0.5) ? 'W' : 'R', x: r.pick(['X', 'Y', 'Z']) }; if (!p.some((q) => q.x === o.x && (q.a === 'W' || q.a === o.a))) p.push(o) } return p }
      const [m, n] = r.pick([[2, 2], [3, 2], [2, 3], [3, 3], [4, 2]])
      const A = mk(1, m)
      const B = mk(2, n)
      const cf = A.flatMap((a, i) => B.map((b, j) => [i + 1, j + 1, a, b]).filter((z) => clash(z[2], z[3])))
      if (cf.length < 2) continue
      // p_j = number of operations of T1 placed before the j-th operation of T2
      const need = B.map((_, j) => Math.max(0, ...cf.filter((z) => z[1] === j + 1).map((z) => z[0])))
      const top = B.map((_, j) => Math.min(m, ...cf.filter((z) => z[1] === j + 1).map((z) => z[0] - 1)))
      const seqs = (lo, hi) => { const out = []; const go = (p) => { const j = p.length; if (j === n) return out.push(p); for (let v = Math.max(lo[j], p.at(-1) ?? 0); v <= hi[j]; v++) go([...p, v]) }; go([]); return out }
      const U = seqs(need, B.map(() => m))
      const V = seqs(B.map(() => 0), top)
      const tot = C(m + n, m)
      const no = r.bool(0.4)
      const v = U.length + V.length
      if (v >= tot || v < 3) continue
      const lst = (Q) => (Q.length <= 12 ? ` They are ${Q.map((q) => `(${q.join(', ')})`).join(', ')}.` : '')
      const vars = range(1, n).map((j) => `p_${j}`)
      return {
        t: `Transactions $T_1$ and $T_2$ carry out the following operations, each in the order shown.\n\n- $T_1$: ${line(A)}\n- $T_2$: ${line(B)}\n\n${RW} A schedule interleaves all the operations and keeps the order inside each transaction. Serial schedules are also counted as schedules. The number of schedules of $T_1$ and $T_2$ that are ${no ? '**not** ' : ''}conflict serialisable is ______.`,
        nat: no ? tot - v : v,
        ap: 'With two transactions, a schedule is conflict serialisable exactly when all conflicting pairs point the same way. Count the schedules with all conflicts from the first to the second transaction, then the other way round.',
        con: ['Conflict serialisability', 'Counting schedules'],
        st: [
          ['Conflicting pairs', `${cf.map((z) => `- ${op(z[2])} (operation ${z[0]} of $T_1$) and ${op(z[3])} (operation ${z[1]} of $T_2$)`).join('\n')}\n\nThere are $\\binom{${m + n}}{${m}} = ${tot}$ schedules in all.`],
          ['Describe a schedule by numbers', `Let $p_j$ be the number of operations of $T_1$ placed before operation $j$ of $T_2$. Then $0 \\le ${vars.join(R` \le `)} \\le ${m}$, and each such choice is one schedule.`],
          [R`Equivalent to T1 followed by T2`, `Each conflicting operation of $T_1$ must come first, so $${need.map((x, j) => `p_${j + 1} \\ge ${x}`).join(R`,\ `)}$. This gives ${U.length} choices.${lst(U)}`],
          [R`Equivalent to T2 followed by T1`, `Each conflicting operation of $T_2$ must come first, so $${top.map((x, j) => `p_${j + 1} \\le ${x}`).join(R`,\ `)}$. This gives ${V.length} choices.${lst(V)}`],
          ['Add', no ? `Conflict serialisable: $${U.length} + ${V.length} = ${v}$. Not conflict serialisable: $${tot} - ${v} = ${tot - v}$.` : `No schedule is in both groups, because there is a conflict. The total is $${U.length} + ${V.length} = ${v}$.`],
        ],
        pit: ['The two serial schedules are themselves conflict serialisable and must be counted.'],
        chk: () => { const all = allMix(A, B); const g = all.filter((S) => { const p = pairsOf(S); return p === pairsOf([...A, ...B]) || p === pairsOf([...B, ...A]) }).length; return no ? all.length - g : g },
      }
    }
  },
})
pool({
  id: 'db-pool-serial', s, tp: 'transactions', m: 1, w: 0.6, tpl: 'db.serial', tags: ['conflict-serializability', 'serializability', 'precedence-graph'], basis: ['cse-2026-2-cs-10', 'cse-2016-2-cs-22', 'cse-2020-cs-37'],
  stem: 'Which of the following statements about schedules of database transactions is/are TRUE?',
  idea: 'Two operations conflict if they come from different transactions, use the same data item and at least one of them is a write. A schedule is conflict serialisable exactly when its precedence graph has no cycle.',
  items: [
    ['Two read operations of different transactions on the same data item do not conflict.', true, 'At least one of the two operations must be a write.'],
    ['Two write operations of different transactions on the same data item conflict.', true, 'Exchanging them changes the final value of the item.'],
    ['Two operations of different transactions on different data items can conflict.', false, 'Conflicting operations must use the same data item.'],
    ['A schedule whose precedence graph has no cycle is conflict serialisable.', true, 'Any topological order of the graph is an equivalent serial order.'],
    ['Every serial schedule is conflict serialisable.', true, 'It is conflict equivalent to itself.'],
    ['Every conflict serialisable schedule is a serial schedule.', false, 'Its operations may be interleaved; it only has to be equivalent to a serial one.'],
    ['Every conflict serialisable schedule is view serialisable.', true, 'Conflict equivalence keeps all reads-from pairs and the final writes.'],
    ['Every view serialisable schedule is conflict serialisable.', false, 'Schedules with blind writes can be view serialisable but not conflict serialisable.'],
    ['A conflict serialisable schedule can be conflict equivalent to more than one serial schedule.', true, 'The precedence graph can have several topological orders.'],
    ['If the precedence graph of a schedule has a cycle, the schedule can still be conflict equivalent to some serial schedule.', false, 'Every transaction on the cycle would have to come before itself.'],
    ['Every conflict serialisable schedule is recoverable.', false, 'Serialisability does not restrict the order of the commits.'],
    ['Exchanging two adjacent non-conflicting operations of different transactions gives a conflict equivalent schedule.', true, 'This exchange is the basic step in the definition of conflict equivalence.'],
    ['A precedence graph with $n$ transactions and no edges has $n!$ equivalent serial schedules.', true, 'Every order of the transactions is a topological order.'],
    ['Every serial schedule of the same set of transactions leaves the database in the same final state.', false, 'Different serial orders may give different, equally correct, results.'],
  ],
})

/* ── Functional dependencies: attribute sets are bit masks ── */
const LS = 'ABCDEFGH'
const bits = (x) => range(0, 7).filter((i) => (x >> i) & 1)
const st = (x) => bits(x).map((i) => LS[i]).join('')
const cl = (X, Fs) => { let c = X; for (let ch = true; ch;) { ch = false; for (const [l, q] of Fs) if ((c & l) === l && (c | q) !== c) { c |= q; ch = true } } return c }
/** Independent closure: works on letters, one pass per attribute until nothing changes. */
const clS = (X, Fs) => { const G = Fs.map(([l, q]) => [st(l), st(q)]); let c = new Set(st(X)); for (let i = 0; i < 9; i++) { const add = G.filter(([l]) => [...l].every((a) => c.has(a))).map((f) => f[1]).join(''); c = new Set([...c, ...add]) } return [...c].sort().join('') }
const keysOf = (n, Fs) => { const U = (1 << n) - 1; const S = range(1, U).filter((X) => cl(X, Fs) === U); return S.filter((X) => !S.some((Y) => Y !== X && (Y & X) === Y)) }
const has = (Fs, [l, q]) => (cl(l, Fs) & q) === q
const eqF = (A, B) => A.every((f) => has(B, f)) && B.every((f) => has(A, f))
const merge = (Fs) => { const m = new Map(); for (const [l, q] of Fs) m.set(l, (m.get(l) ?? 0) | q); return [...m] }
const fd = ([l, q]) => R`${st(l)} \to ${st(q)}`
const fds = (Fs) => `$${Fs.map(fd).join(R`,\ `)}$`
const setT = (x) => R`\{${bits(x).map((i) => LS[i]).join(', ')}\}`
const clT = (X, Fs) => R`$(${st(X)})^+ = ${setT(cl(X, Fs))}$`
const rel = (n, nm = 'R') => `$${nm}(${[...LS.slice(0, n)].join(', ')})$`
const NF = ['1NF but not 2NF', '2NF but not 3NF', '3NF but not BCNF', 'BCNF']
function nfOf(n, Fs) {
  const U = (1 << n) - 1
  const K = keysOf(n, Fs)
  const P = K.reduce((a, b) => a | b, 0)
  const sup = (X) => K.some((q) => (q & X) === q)
  const G = Fs.flatMap(([l, q]) => bits(q & ~l).map((i) => [l, 1 << i]))
  let part = null
  for (const q of K) for (let X = 1; X < q; X++) if ((X & q) === X && !part) { const z = cl(X, Fs) & ~X & ~P; if (z) part = [X, z & -z, q] }
  const t3 = G.find(([l, a]) => !sup(l) && !(a & P))
  const tb = G.find(([l]) => !sup(l))
  return { K, P, U, part, t3, tb, nf: part ? 0 : t3 ? 1 : tb ? 2 : 3 }
}
/** The definitions applied to every attribute set, not only to the given dependencies. */
function nfFull(n, Fs) {
  const U = (1 << n) - 1
  const sup = (X) => clS(X, Fs).length === n
  const K = range(1, U).filter((X) => sup(X) && bits(X).every((i) => !sup(X & ~(1 << i))))
  const P = K.reduce((a, b) => a | b, 0)
  let nf = 3
  for (let X = 1; X <= U; X++) for (const a of clS(X, Fs)) {
    const b = 1 << LS.indexOf(a)
    if (X & b || sup(X)) continue
    nf = Math.min(nf, P & b ? 2 : K.some((q) => (q & X) === X) ? 0 : 1)
  }
  return nf
}
const nfWhy = (n, Fs) => {
  const z = nfOf(n, Fs)
  const h = `Candidate key${z.K.length > 1 ? 's' : ''}: ${z.K.map((x) => `$${st(x)}$`).join(', ')}. `
  if (z.nf === 0) return `${h}$${fd(z.part)}$ is a partial dependency: $${st(z.part[0])}$ is a proper part of the key $${st(z.part[2])}$ and $${st(z.part[1])}$ is not prime. So the relation is not in 2NF.`
  if (z.nf === 1) return `${h}There is no partial dependency, so it is in 2NF. In $${fd(z.t3)}$ the left side is not a superkey and $${st(z.t3[1])}$ is not prime, so it is not in 3NF.`
  if (z.nf === 2) return `${h}Every dependency has a superkey on the left or a prime attribute on the right, so it is in 3NF. In $${fd(z.tb)}$ the left side is not a superkey, so it is not in BCNF.`
  return `${h}The left side of every non-trivial dependency is a superkey, so it is in BCNF.`
}
let CAT = null
/** Sets of two or three dependencies on four attributes, sorted by normal form. */
const cat = () => {
  if (CAT) return CAT
  const L = range(1, 15).filter((l) => bits(l).length < 3).flatMap((l) => range(0, 3).filter((i) => !((l >> i) & 1)).map((i) => [l, 1 << i]))
  CAT = [[], [], [], []]
  const put = (Fs) => { if (Fs.some((f, i) => has(Fs.filter((_, j) => j !== i), f))) return; if (Fs.reduce((a, f) => a | f[0] | f[1], 0) !== 15) return; CAT[nfOf(4, Fs).nf].push(merge(Fs)) }
  L.forEach((a, i) => L.slice(i + 1).forEach((b, j) => { put([a, b]); L.slice(i + j + 2).forEach((c) => put([a, b, c])) }))
  return CAT
}
const ONLY = 'Assume that every relation is in 1NF and that only the given functional dependencies, and those implied by them, hold.'
F({
  id: 'db-nf-classify', s, tp: 'normalization', m: 2, w: 1.4, lv: 3, tpl: 'db.nf', tags: ['normal-forms', 'bcnf', '3nf', 'candidate-key'], basis: ['cse-2025-2-cs-36', 'cse-2016-1-cs-23', 'cse-2018-cs-42', 'cse-2013-cs-55'],
  gen(r) {
    const c = cat()
    const [q, ok] = r.pick([['in 3NF but **not** in BCNF', (x) => x === 2], ['in 3NF but **not** in BCNF', (x) => x === 2], ['in 2NF but **not** in 3NF', (x) => x === 1], ['in BCNF', (x) => x === 3], ['in 3NF', (x) => x >= 2], ['**not** in 2NF', (x) => x === 0]])
    const T_ = range(0, 3).filter(ok)
    const F_ = range(0, 3).filter((x) => !ok(x))
    const nT = r.int(1, 3)
    const seen = new Set()
    const draw = (l) => { for (;;) { const f = r.pick(c[l]); const z = fds(f); if (!seen.has(z)) { seen.add(z); return f } } }
    const four = [...range(1, nT).map(() => draw(r.pick(T_))), ...r.sample([...F_, ...F_, ...F_], 4 - nT).map(draw)]
    return {
      t: `Each option gives a relation ${rel(4)} with a set of functional dependencies. ${ONLY} In which of the options is the relation ${q}?`,
      msq: four.map((f) => [fds(f), ok(nfOf(4, f).nf), nfWhy(4, f)]),
      ap: 'For each set, find all candidate keys and the prime attributes first. Then test each dependency: partial (2NF), non-prime attribute depending on a non-superkey (3NF), any left side that is not a superkey (BCNF).',
      con: ['Candidate keys', 'Prime attributes', '3NF and BCNF'],
      st: [['The tests', '- 2NF: no non-prime attribute depends on a proper part of a candidate key.\n- 3NF: in every non-trivial $X \\to A$, $X$ is a superkey or $A$ is prime.\n- BCNF: in every non-trivial $X \\to A$, $X$ is a superkey.'], ['Work through the four sets', four.map((f) => `- ${fds(f)}. ${nfWhy(4, f)}`).join('\n')], ['Highest normal form of each', four.map((f) => `- ${fds(f)}: ${NF[nfOf(4, f).nf]}`).join('\n')]],
      pit: ['Find **all** the candidate keys. A missed key makes a prime attribute look non-prime and gives a wrong normal form.'],
      chk: () => four.every((f) => nfFull(4, f) === nfOf(4, f).nf),
    }
  },
})
const NFS = [
  ['Enrol', ['roll', 'course', 'grade', 'room'], ['roll, course → grade', 'course → room'], 'Each course is held in one room.'],
  ['Teach', ['student', 'subject', 'teacher'], ['student, subject → teacher', 'teacher → subject'], 'A student has one teacher for each subject, and each teacher teaches one subject.'],
  ['Employee', ['empid', 'dept', 'head', 'phone'], ['empid → dept', 'dept → head', 'empid → phone'], 'Each department has one head.'],
  ['Booking', ['room', 'slot', 'guest', 'fee'], ['room, slot → guest', 'room, slot → fee', 'guest, slot → room'], 'A guest has at most one room in a slot.'],
  ['Order', ['orderno', 'item', 'qty', 'date'], ['orderno, item → qty', 'orderno → date'], 'Each order has one date.'],
  ['Flight', ['fno', 'day', 'gate', 'pilot', 'base'], ['fno, day → gate', 'fno, day → pilot', 'pilot → base'], 'Each pilot has one home base.'],
  ['Address', ['street', 'city', 'pin'], ['street, city → pin', 'pin → city'], 'Each PIN code belongs to one city.'],
  ['Exam', ['course', 'date', 'hall', 'invigilator'], ['course → date', 'course → hall', 'course → invigilator', 'date, hall → course'], 'Only one course has its exam in a hall on a given date.'],
  ['Loan', ['loanno', 'branch', 'city', 'amount'], ['loanno → branch', 'loanno → amount', 'branch → city'], 'Each branch is in one city.'],
  ['Score', ['player', 'match', 'runs', 'team'], ['player, match → runs', 'player → team'], 'Each player plays for one team.'],
  ['Shift', ['nurse', 'day', 'ward', 'incharge'], ['nurse, day → ward', 'ward, day → incharge', 'incharge → ward'], 'Each person in charge looks after one ward.'],
  ['Lab', ['machine', 'slot', 'user', 'project'], ['machine, slot → user', 'user, slot → machine', 'machine, slot → project'], 'A user has at most one machine in a slot.'],
]
F({
  id: 'db-nf-highest', s, tp: 'normalization', m: 2, w: 1, tpl: 'db.nf', tags: ['normal-forms', '3nf', 'bcnf', 'functional-dependencies'], basis: ['cse-2013-cs-55', 'cse-2018-cs-42', 'cse-2020-cs-36', 'cse-2025-2-cs-36'],
  gen(r) {
    let n
    let Fs
    let head
    let nm = (x) => `$${x}$`
    let sto = ''
    let map = ''
    if (r.bool(0.35)) {
      const [N, at0, G, why] = r.pick(NFS)
      const at = at0
      n = at.length
      const m = (x) => x.split(', ').reduce((a, y) => a | (1 << at.indexOf(y)), 0)
      Fs = G.map((g) => g.split(' → ').map(m))
      sto = `Consider the relation \`${N}(${r.shuffle(at).join(', ')})\` with the functional dependencies below. ${why}\n\n${r.shuffle(G).map((g) => `- \`${g}\``).join('\n')}`
      map = `Write ${at.map((a, i) => `$${LS[i]}$ for \`${a}\``).join(', ')}. The dependencies are ${fds(Fs)}.\n\n`
    } else {
      const want = r.int(0, 3)
      n = 5
      for (;;) {
        Fs = []
        const m = r.int(3, 4)
        while (Fs.length < m) { const l = r.sample(range(0, 4), r.pick([1, 1, 2, 2])).reduce((a, i) => a | (1 << i), 0); const q = r.sample(range(0, 4).filter((i) => !((l >> i) & 1)), r.pick([1, 1, 2])).reduce((a, i) => a | (1 << i), 0); if (!Fs.some((f) => f[0] === l)) Fs.push([l, q]) }
        if (Fs.some((f, i) => has(Fs.filter((_, j) => j !== i), f))) continue
        if (nfOf(5, Fs).nf === want && nfOf(5, Fs).K.length < 5) break
      }
      sto = `Consider the relation ${rel(5)} with the functional dependencies ${fds(Fs)}.`
    }
    const z = nfOf(n, Fs)
    const sayNo = ['', '', '', '']
    range(0, 3).forEach((i) => { sayNo[i] = i > z.nf ? `The relation fails an earlier test: it is ${z.nf === 0 ? 'not in 2NF' : z.nf === 1 ? 'not in 3NF' : 'not in BCNF'}.` : `The relation also satisfies the next normal form${z.nf - i > 1 ? 's' : ''}, up to ${['1NF', '2NF', '3NF', 'BCNF'][z.nf]}.` })
    return {
      t: `${sto}\n\n${ONLY} The relation is in`,
      mcq: { c: [NF[z.nf], nfWhy(n, Fs)], w: range(0, 3).filter((i) => i !== z.nf).map((i) => [NF[i], sayNo[i]]) },
      ap: 'Find the candidate keys with closures, mark the prime attributes, then test 2NF, 3NF and BCNF in this order and stop at the first failure.',
      con: ['Candidate keys', 'Normal forms', 'Partial and transitive dependency'],
      st: [
        ['Candidate keys', `${map}${z.K.map((x) => clT(x, Fs)).join(', ')}, and no smaller part of ${z.K.length > 1 ? 'these sets' : 'this set'} gives all attributes. ${z.K.length > 1 ? `The ${z.K.length} candidate keys are` : 'The only candidate key is'} ${and(z.K.map((x) => `$${st(x)}$`))}. Prime attributes: $${st(z.P)}$.${z.U & ~z.P ? ` Non-prime: $${st(z.U & ~z.P)}$.` : ' There is no non-prime attribute.'}`],
        ['Test 2NF', z.nf === 0 ? `$${fd(z.part)}$ holds, $${st(z.part[0])}$ is a proper part of the key $${st(z.part[2])}$, and $${st(z.part[1])}$ is non-prime. This partial dependency breaks 2NF.` : 'No non-prime attribute depends on a proper part of a candidate key, so the relation is in 2NF.'],
        ...(z.nf > 0 ? [['Test 3NF', z.nf === 1 ? `In $${fd(z.t3)}$ the left side is not a superkey and $${st(z.t3[1])}$ is non-prime. This breaks 3NF.` : 'In every non-trivial dependency the left side is a superkey or the right side is prime, so the relation is in 3NF.']] : []),
        ...(z.nf > 1 ? [['Test BCNF', z.nf === 2 ? `In $${fd(z.tb)}$ the left side is not a superkey (${clT(z.tb[0], Fs)}). This breaks BCNF.` : `Left sides: ${Fs.map((f) => clT(f[0], Fs)).join(', ')}. Each one is a superkey, so the relation is in BCNF.`]] : []),
      ],
      pit: ['A relation with several overlapping keys can have no non-prime attribute at all. It is then in 3NF automatically, but it may still fail BCNF.'],
      chk: () => nfFull(n, Fs) === z.nf,
    }
  },
})
pool({
  id: 'db-pool-nf', s, tp: 'normalization', m: 1, w: 1.2, tpl: 'db.nf', tags: ['normal-forms', 'bcnf', '3nf', 'dependency-preservation'], basis: ['cse-2026-1-cs-21', 'cse-2022-cs-4', 'cse-2024-1-cs-12', 'cse-2012-cs-2'],
  stem: 'Which of the following statements about normal forms is/are TRUE?',
  idea: 'Use the definitions. 2NF: no non-prime attribute depends on a proper part of a candidate key. 3NF: each non-trivial $X \\to A$ has a superkey $X$ or a prime $A$. BCNF: each non-trivial $X \\to A$ has a superkey $X$.',
  items: [
    ['A relation with exactly two attributes is always in BCNF.', true, 'Any non-trivial dependency between the two attributes has a key on its left side.'],
    ['If every attribute of a relation in 1NF is prime, the relation is in 3NF.', true, 'The right side of each dependency is then always prime.'],
    ['If every attribute of a relation is prime, the relation is in BCNF.', false, 'Take $AB \\to C$ and $C \\to B$: all attributes are prime but $C$ is not a superkey.'],
    ['Every relation schema has a lossless and dependency-preserving decomposition into 3NF relations.', true, 'The 3NF synthesis algorithm always finds one.'],
    ['Every relation schema has a dependency-preserving decomposition into BCNF relations.', false, 'For $R(A, B, C)$ with $AB \\to C$ and $C \\to B$, no BCNF decomposition keeps $AB \\to C$.'],
    ['Every relation schema has a lossless decomposition into BCNF relations.', true, 'Splitting on a violating dependency is lossless and can be repeated until no violation is left.'],
    ['Every relation in BCNF is also in 3NF.', true, 'BCNF drops the exception for prime attributes, so it is the stricter condition.'],
    ['Every relation in 3NF is also in BCNF.', false, 'A dependency with a prime right side and a left side that is not a superkey is allowed in 3NF only.'],
    ['A relation in 1NF in which every candidate key has a single attribute is always in 2NF.', true, 'A single attribute has no non-empty proper part, and with a one-attribute key no partial dependency is possible.'],
    ['A relation in 1NF in which every candidate key has a single attribute is always in 3NF.', false, 'A transitive dependency such as $A \\to B$, $B \\to C$ can still exist.'],
    ['A relation in 1NF may have a candidate key of several attributes.', true, '1NF only asks for atomic attribute values.'],
    ['A relation in 3NF never has more than one candidate key.', false, 'The number of candidate keys is not restricted by any normal form.'],
    ['A relation in which the only candidate key is the set of all its attributes is in BCNF.', true, 'No non-trivial dependency can hold, because its left side together with the remaining attributes would give a smaller key.'],
    ['A relation in 3NF can still store the same fact more than once.', true, 'A dependency whose left side is not a superkey can remain, and it repeats its value pair.'],
    ['A relation in 2NF cannot have a transitive dependency of a non-prime attribute on a candidate key.', false, 'That is excluded by 3NF, not by 2NF.'],
    ['Decomposing a relation into BCNF relations by splitting on a violating dependency can lose the information needed to rebuild the original relation.', false, 'Each split shares the left side of the dependency, which is a key of one part, so it is lossless.'],
  ],
})

F({
  id: 'db-fd-implied', s, tp: 'normalization', m: 2, w: 1.1, tpl: 'db.fd', tags: ['functional-dependency', 'attribute-closure', 'armstrong-axioms'], basis: ['cse-2015-3-cs-20', 'cse-2014-1-cs-30', 'cse-2021-2-cs-40', 'cse-2024-1-cs-34'],
  gen(r) {
    for (;;) {
      const n = r.pick([5, 6, 6])
      const Fs = []
      const m = r.int(4, 5)
      while (Fs.length < m) { const l = r.sample(range(0, n - 1), r.pick([1, 1, 2])).reduce((a, i) => a | (1 << i), 0); const q = 1 << r.pick(range(0, n - 1).filter((i) => !((l >> i) & 1))); if (!Fs.some((f) => f[0] === l)) Fs.push([l, q]) }
      if (Fs.some((f, i) => has(Fs.filter((_, j) => j !== i), f)) || Fs.reduce((a, f) => a | f[0] | f[1], 0) !== (1 << n) - 1) continue
      const cand = range(1, (1 << n) - 1).filter((l) => bits(l).length < 3).flatMap((l) => range(0, n - 1).filter((i) => !((l >> i) & 1)).map((i) => [l, 1 << i]))
        .filter(([l, q]) => !Fs.some((f) => f[0] === l && f[1] === q))
      // Skip implied ones that follow at once by adding an attribute to a given left side.
      const yes = cand.filter((f) => has(Fs, f) && !Fs.some((g) => (g[0] & f[0]) === g[0] && g[1] === f[1]))
      const no = cand.filter((f) => !has(Fs, f) && (cl(f[0], Fs) !== f[0]))
      const nT = r.int(1, 3)
      if (yes.length < nT + 1 || no.length < 6) continue
      const mode = r.pick(['in', 'in', 'add', 'not'])
      const pick = [...r.sample(yes, mode === 'not' ? 4 - nT : nT), ...r.sample(no, mode === 'not' ? nT : 4 - nT)]
      const good = (f) => has(Fs, f) !== (mode === 'not')
      const why = (f) => `${clT(f[0], Fs)}, which ${has(Fs, f) ? 'contains' : 'does not contain'} $${st(f[1])}$.`
      return {
        t: `Consider the relation ${rel(n)} and the set of functional dependencies $F = \\{${Fs.map(fd).join(R`,\ `)}\\}$. ${{ in: 'Which of the following functional dependencies is/are implied by $F$?', add: 'Which of the following functional dependencies can be added to $F$ without changing its closure $F^+$?', not: 'Which of the following functional dependencies is/are **not** implied by $F$?' }[mode]}`,
        msq: pick.map((f) => [`$${fd(f)}$`, good(f), why(f)]),
        ap: `Compute the closure of the left side of each option. $X \\to Y$ follows from $F$ exactly when $Y \\subseteq X^+$.${mode === 'add' ? ' Adding a dependency leaves $F^+$ unchanged exactly when it is already implied.' : ''}`,
        con: ['Attribute closure', 'Implied dependencies'],
        st: [['Closures of the left sides', pick.map((f) => { let c = f[0]; const used = []; for (let ch = true; ch;) { ch = false; for (const g of Fs) if ((c & g[0]) === g[0] && (c | g[1]) !== c) { c |= g[1]; used.push(g); ch = true } } return `- ${clT(f[0], Fs)}${used.length ? `, using ${fds(used)}` : ''}` }).join('\n')], ['Compare with the right sides', pick.map((f) => `- $${fd(f)}$ is ${has(Fs, f) ? '' : '**not** '}implied: $${st(f[1])} ${has(Fs, f) ? R`\in` : R`\notin`} (${st(f[0])})^+$.`).join('\n')], ['Conclusion', mode === 'not' ? 'Keep the dependencies that do **not** follow from $F$.' : 'Keep the dependencies that follow from $F$.']],
        chk: () => pick.every((f) => clS(f[0], Fs).includes(st(f[1])) === has(Fs, f)),
      }
    }
  },
})
F({
  id: 'db-fd-instance', s, tp: 'normalization', m: 1, w: 1, tpl: 'db.fd', tags: ['functional-dependency', 'instance'], basis: ['cse-2021-2-cs-40', 'cse-2015-3-cs-20', 'cse-2026-1-cs-20'],
  gen(r) {
    for (;;) {
      const n = r.pick([3, 4, 4])
      const m = r.int(4, 6)
      const sty = r.pick([[1, 1, 1, 1], [1, 10, 5, 3]])
      const rows = range(1, m).map(() => range(0, n - 1).map((i) => sty[i] * r.int(1, i === 0 ? 4 : 3)))
      if (uniq(rows.map(String)).length < m) continue
      const bad = ([l, q]) => { for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) if (bits(l).every((a) => rows[i][a] === rows[j][a]) && bits(q).some((a) => rows[i][a] !== rows[j][a])) return [i, j]; return null }
      const cand = range(1, (1 << n) - 1).filter((l) => bits(l).length < 3).flatMap((l) => range(0, n - 1).filter((i) => !((l >> i) & 1)).map((i) => [l, 1 << i]))
      const yes = cand.filter((f) => !bad(f))
      const no = cand.filter((f) => bad(f))
      const nT = r.int(1, 3)
      if (yes.length < nT || no.length < 4 - nT || !yes.some((f) => bits(f[0]).length === 1)) continue
      const pick = [...r.sample(yes, nT), ...r.sample(no, 4 - nT)]
      const vio = r.bool(0.3)
      const why = (f) => { const b = bad(f); return b ? `Rows ${b[0] + 1} and ${b[1] + 1} agree on $${st(f[0])}$ but differ on $${st(f[1])}$.` : uniq(rows.map((x) => bits(f[0]).map((a) => x[a]).join())).length === m ? `No two rows agree on $${st(f[0])}$, so nothing can violate it.` : `Whenever two rows agree on $${st(f[0])}$ they also agree on $${st(f[1])}$.` }
      return {
        t: `Consider the following instance of the relation ${rel(n)}.\n\n${tbl([...LS.slice(0, n)], rows)}\n\nWhich of the following functional dependencies is/are ${vio ? '**violated**' : 'satisfied'} by this instance?`,
        msq: pick.map((f) => [`$${fd(f)}$`, !bad(f) !== vio, why(f)]),
        ap: 'For $X \\to Y$, group the rows that have equal values of $X$. The instance satisfies the dependency exactly when every group has a single value of $Y$.',
        con: ['Functional dependency', 'Relation instance'],
        st: [['Rule', 'An instance violates $X \\to Y$ exactly when it has two rows with the same $X$ value and different $Y$ values. Rows are numbered from the top.'], ['Test each dependency', pick.map((f) => `- $${fd(f)}$: ${why(f)}`).join('\n')], ['Collect', `${vio ? 'Violated' : 'Satisfied'}: ${pick.filter((f) => !bad(f) !== vio).map((f) => `$${fd(f)}$`).join(', ')}.`]],
        pit: ['An instance can only disprove a functional dependency of the schema. Here the question asks about this instance alone.'],
        chk: () => pick.every(([l, q]) => { const g = {}; for (const x of rows) (g[bits(l).map((a) => x[a]).join('|')] ??= new Set()).add(bits(q).map((a) => x[a]).join('|')); return Object.values(g).every((v) => v.size === 1) === !bad([l, q]) }),
      }
    }
  },
})
const isMin = (G) => G.every((f, i) => !has(G.filter((_, j) => j !== i), f) && bits(f[0]).every((b) => bits(f[0]).length === 1 || !has(G, [f[0] & ~(1 << b), f[1]])))
F({
  id: 'db-fd-cover', s, tp: 'normalization', m: 2, w: 0.7, lv: 3, tpl: 'db.fd', tags: ['functional-dependencies', 'attribute-closure', 'closure'], basis: ['cse-2017-1-cs-16', 'cse-2014-1-cs-30', 'cse-2021-2-cs-40'],
  gen(r) {
    for (;;) {
      const n = r.pick([4, 5])
      const G = []
      const m = r.int(3, 4)
      while (G.length < m) { const l = r.sample(range(0, n - 1), r.pick([1, 1, 2])).reduce((a, i) => a | (1 << i), 0); const q = 1 << r.pick(range(0, n - 1).filter((i) => !((l >> i) & 1))); if (!G.some((f) => f[0] === l && f[1] === q)) G.push([l, q]) }
      if (!isMin(G) || G.reduce((a, f) => a | f[0] | f[1], 0) !== (1 << n) - 1) continue
      // F: G with a longer left side in one place and one implied dependency added.
      const i = r.int(0, m - 1)
      const ex = range(0, n - 1).filter((b) => !((G[i][0] | G[i][1]) & (1 << b)) && has(G, [G[i][0], 1 << b]))
      const imp = range(1, (1 << n) - 1).filter((l) => bits(l).length < 3).flatMap((l) => bits(cl(l, G) & ~l).map((b) => [l, 1 << b])).filter((f) => !G.some((g) => g[1] === f[1] && (g[0] & f[0]) === g[0]))
      if (!imp.length) continue
      const extra = r.pick(imp)
      const F0 = G.map((f, j) => (j === i && ex.length ? [f[0] | (1 << ex[0]), f[1]] : f))
      const Fs = r.shuffle([...F0, extra])
      if (!eqF(Fs, G) || new Set(Fs.map(fd)).size !== Fs.length) continue
      const dropped = G.filter((_, j) => j !== r.int(0, m - 1))
      const red = [...G, extra]
      const two = G.findIndex((f) => bits(f[0]).length === 2)
      const W = [[red, `It is equivalent to $F$, but $${fd(extra)}$ is redundant: it already follows from the other dependencies.`]]
      const j0 = r.int(0, m - 1)
      const drop = G.filter((_, j) => j !== j0)
      W.push([drop, `$${fd(G[j0])}$ no longer follows: ${clT(G[j0][0], drop)}.`])
      if (two >= 0) { const g = G.map((f, j) => (j === two ? [f[0] & -f[0], f[1]] : f)); if (new Set(g.map(fd)).size === m) W.push([g, `$${fd(g[two])}$ does not follow from $F$: ${clT(g[two][0], Fs)}.`]) }
      const j1 = r.int(0, m - 1)
      const rev = G.map((f, j) => (j === j1 && bits(f[0]).length === 1 ? [f[1], f[0]] : f))
      if (!eqF(rev, Fs)) { const x = rev.find((f) => !has(Fs, f)); if (x) W.push([rev, `$${fd(x)}$ does not follow from $F$: ${clT(x[0], Fs)}.`]) }
      if (ex.length && !eqF([], [])) continue
      if (ex.length) W.push([[...F0], `In $${fd(F0[i])}$ the attribute $${LS[ex[0]]}$ is extraneous: $${fd(G[i])}$ already follows.`])
      const key = (g) => g.map(fd).sort().join()
      const wr = W.filter(([g]) => !(eqF(g, Fs) && isMin(g)) && key(g) !== key(G))
      if (new Set(wr.map(([g]) => key(g))).size < 3 || dropped.length < 2) continue
      const tx = (g) => fds(r.shuffle(g))
      return {
        t: `Consider the set of functional dependencies $F = \\{${Fs.map(fd).join(R`,\ `)}\\}$ on the relation ${rel(n)}. A minimal cover of $F$ is a set of functional dependencies that is equivalent to $F$, has a single attribute on every right side, has no attribute that can be removed from a left side, and has no dependency that can be removed. Which one of the following is a minimal cover of $F$?`,
        mcq: { c: [tx(G), 'It is equivalent to $F$, and nothing can be removed from it.'], w: r.shuffle(wr).map(([g, why]) => [tx(g), why]) },
        ap: 'Remove extra attributes from the left sides, then remove each dependency that follows from the rest. An option fails if it is not equivalent to $F$ or if something in it can still be removed.',
        con: ['Minimal cover', 'Attribute closure', 'Redundant dependency'],
        st: [
          ['Shorten the left sides', Fs.filter((f) => bits(f[0]).length > 1).map((f) => { const b = bits(f[0]).find((x) => has(Fs, [f[0] & ~(1 << x), f[1]])); return `- $${fd(f)}$: ${bits(f[0]).map((x) => clT(1 << x, Fs)).join(', ')}, so ${b === undefined ? 'no attribute can be dropped' : `$${LS[b]}$ can be dropped`}.` }).join('\n') || 'Every left side has one attribute, so there is nothing to shorten.'],
          ['Remove redundant dependencies', `$${fd(extra)}$ follows from the others: ${clT(extra[0], G)} even without it. What remains is ${fds(G)}.`],
          ['Check that nothing more can go', G.map((f, j) => `- Without $${fd(f)}$: ${clT(f[0], G.filter((_, q) => q !== j))}, so it is needed.`).join('\n')],
        ],
        pit: ['A set can be equivalent to $F$ and still not be minimal.', 'A minimal cover need not be unique, so test the options instead of looking only for your own answer.'],
        chk: () => { const eq = (A, B) => range(1, (1 << n) - 1).every((X) => clS(X, A) === clS(X, B)); return eq(G, Fs) && G.every((_, j) => !eq(G.filter((_2, q) => q !== j), Fs)) && wr.every(([g]) => !eq(g, Fs) || !isMin(g)) },
      }
    }
  },
})
F({
  id: 'db-fd-count', s, tp: 'normalization', m: 2, w: 0.6, lv: 3, tpl: 'db.fd', tags: ['functional-dependency', 'attribute-closure', 'closure'], basis: ['cse-2024-2-cs-46', 'cse-2021-2-cs-40', 'cse-2015-3-cs-20'],
  gen(r) {
    for (;;) {
      const n = 4
      const Fs = []
      const m = r.int(2, 3)
      while (Fs.length < m) { const l = r.sample(range(0, 3), r.pick([1, 1, 2])).reduce((a, i) => a | (1 << i), 0); const q = 1 << r.pick(range(0, 3).filter((i) => !((l >> i) & 1))); if (!Fs.some((f) => f[0] === l)) Fs.push([l, q]) }
      if (Fs.some((f, i) => has(Fs.filter((_, j) => j !== i), f))) continue
      const X = range(1, 15).sort((a, b) => bits(a).length - bits(b).length || a - b)
      const add = X.map((x) => bits(cl(x, Fs) & ~x).length)
      const shut = X.filter((x) => cl(x, Fs) === x)
      const mode = r.bool(0.6)
      return {
        t: mode
          ? `Consider the relation ${rel(n)} with the functional dependencies ${fds(Fs)}. Count the functional dependencies of the form $X \\to Y$ that are implied by this set, where $X$ is a non-empty set of attributes and $Y$ is a **single** attribute that is not in $X$. The number of such dependencies is ______.`
          : `Consider the relation ${rel(n)} with the functional dependencies ${fds(Fs)}. A non-empty set of attributes $X$ is called closed if $X^+ = X$. The number of closed sets is ______.`,
        nat: mode ? sum(add) : shut.length,
        ap: mode ? 'For each non-empty $X$, the possible $Y$ are the attributes in $X^+$ that are not in $X$. Add their number over all 15 sets.' : 'Compute the closure of each of the 15 non-empty sets and count the sets that do not grow.',
        con: ['Attribute closure', 'Counting dependencies'],
        st: [['Closure of every set', tbl(['$X$', '$X^+$', 'New attributes'], X.map((x, i) => [st(x), st(cl(x, Fs)), add[i] ? `${st(cl(x, Fs) & ~x)} (${add[i]})` : 'none']))], mode ? ['Add the new attributes', `$${add.filter((x) => x).join(' + ')} = ${sum(add)}$`] : ['Count the sets that do not grow', `The closed sets are ${shut.map((x) => `$${st(x)}$`).join(', ')}: **${shut.length}** sets.`]],
        pit: [mode ? 'Dependencies such as $AC \\to B$ that follow from $A \\to B$ by augmentation are also counted.' : 'The set of all attributes is always closed.'],
        chk: () => (mode ? sum(X.map((x) => clS(x, Fs).length - bits(x).length)) : X.filter((x) => clS(x, Fs) === st(x)).length),
      }
    }
  },
})
pool({
  id: 'db-pool-fd', s, tp: 'normalization', m: 1, w: 0.7, tpl: 'db.fd', tags: ['functional-dependency', 'armstrong-axioms'], basis: ['cse-2026-1-cs-20', 'cse-2024-1-cs-34', 'cse-2026-2-cs-32'],
  stem: 'Let $W$, $X$, $Y$ and $Z$ be non-empty sets of attributes of a relation, and let $XY$ mean $X \\cup Y$. Which of the following statements is/are TRUE for every such relation?',
  idea: 'Prove a rule with closures, or break it with a small table: $X \\to Y$ fails only if two rows agree on $X$ and differ on $Y$.',
  items: [
    ['If $X \\to Y$ and $X \\to Z$, then $X \\to YZ$.', true, 'This is the union rule.'],
    ['If $X \\to YZ$, then $X \\to Y$ and $X \\to Z$.', true, 'This is the decomposition rule.'],
    ['If $XY \\to Z$, then $X \\to Z$ or $Y \\to Z$.', false, 'Both parts of the left side may be needed, as in roll number and course giving a grade.'],
    ['If $X \\to Y$ and $YW \\to Z$, then $XW \\to Z$.', true, 'This is the pseudotransitivity rule.'],
    ['If $X \\to Y$ and $Z \\to Y$, then $X \\to Z$.', false, 'Two sets can determine the same attribute without determining each other.'],
    ['If $X \\to Y$, then $Y \\to X$.', false, 'Many $X$ values may share one $Y$ value.'],
    ['If $X \\to Y$, then $XZ \\to YZ$.', true, 'This is the augmentation rule.'],
    ['If $Y \\subseteq X$, then $X \\to Y$.', true, 'This is the reflexivity rule; the dependency is trivial.'],
    ['If $X \\to Y$, then $XZ \\to Y$.', true, 'Adding attributes to the left side never breaks a dependency.'],
    ['If $XZ \\to YZ$, then $X \\to Y$.', false, 'Augmentation cannot be reversed: $Z$ may be needed to determine $Y$.'],
    ['If $X \\to Y$ and $W \\to Z$, then $XW \\to YZ$.', true, 'This is the composition rule.'],
    ['If $X \\to YZ$, then $XY \\to Z$.', true, '$X$ alone already determines $Z$.'],
    ['If $XY \\to Z$ and $X \\to Z$, then $Y \\to Z$.', false, 'Only $X$ may be responsible for $Z$.'],
    ['If $XY \\to Z$ and $X \\to Y$, then $X \\to Z$.', true, '$X^+$ contains $Y$, so it contains $XY$ and then $Z$.'],
    ['If $X \\to Z$ and $Y \\to Z$, then $X \\cap Y \\to Z$ whenever $X \\cap Y$ is not empty.', false, 'The common attributes alone may not determine $Z$; take keys $AB$ and $AC$ of a relation.'],
    ['If $X \\to Y$ does not hold, then $Y \\to X$ must hold.', false, 'Two attribute sets can be independent of each other.'],
  ],
})

/* ── Keys ── */
const supCount = (n, K) => range(1, (1 << n) - 1).filter((X) => K.some((q) => (q & X) === q)).length
F({
  id: 'db-keys-super', s, tp: 'normalization', m: 1, w: 1.1, tpl: 'db.keys', tags: ['superkey', 'candidate-key', 'candidate-keys'], basis: ['cse-2026-1-cs-55', 'cse-2022-cs-21', 'cse-2014-2-cs-21'],
  gen(r) {
    for (;;) {
      const n = r.int(5, 7)
      const c = r.pick([1, 2, 2, 2, 3])
      const K = []
      let guard = 0
      while (K.length < c && guard++ < 50) { const x = r.sample(range(0, n - 1), r.pick([1, 2, 2, 3])).reduce((a, i) => a | (1 << i), 0); if (!K.some((q) => (q & x) === q || (q & x) === x)) K.push(x) }
      if (K.length < c) continue
      const non = r.bool(0.3)
      const tot = supCount(n, K)
      const pw = (x) => 2 ** (n - bits(x).length)
      const pr = K.flatMap((a, i) => K.slice(i + 1).map((b) => a | b))
      const terms = [K.map(pw).join(' + '), ...(pr.length ? [`- ${c === 2 ? pw(pr[0]) : `(${pr.map(pw).join(' + ')})`}`] : []), ...(c === 3 ? [`+ ${pw(K[0] | K[1] | K[2])}`] : [])].join(' ')
      return {
        t: `${c === 1 ? `The only candidate key of the relation ${rel(n)} is $${setT(K[0])}$.` : `The relation ${rel(n)} has exactly ${NW[c]} candidate keys: ${and(K.map((x) => `$${setT(x)}$`))}.`} The number of superkeys of $R$${non ? ' that are **not** candidate keys' : ''} is ______.`,
        nat: non ? tot - c : tot,
        ap: `A superkey is any set of attributes that contains a candidate key.${c > 1 ? ' Count the supersets of each key and correct for sets that contain more than one key.' : ' Each remaining attribute may be in or out.'}`,
        con: ['Superkey', 'Candidate key', ...(c > 1 ? ['Inclusion–exclusion'] : [])],
        st: [
          ['Supersets of each key', K.map((x) => `- $${st(x)}$: ${n - bits(x).length} other attributes, so $2^{${n - bits(x).length}} = ${pw(x)}$ sets.`).join('\n')],
          ...(c > 1 ? [['Sets counted more than once', [...pr.map((x) => `- Two keys together need $${st(x)}$: $2^{${n - bits(x).length}} = ${pw(x)}$ sets.`), ...(c === 3 ? [`- All three keys need $${st(K[0] | K[1] | K[2])}$: ${pw(K[0] | K[1] | K[2])} sets.`] : [])].join('\n')]] : []),
          ['Total', `$${terms} = ${tot}$ superkeys.${non ? ` Leaving out the ${c === 1 ? 'candidate key itself' : `${c} candidate keys`} gives $${tot} - ${c} = ${tot - c}$.` : ''}`],
        ],
        pit: ['Every candidate key is itself a superkey, and so is the set of all attributes.'],
        chk: () => { let q = 0; for (let X = 0; X < 1 << n; X++) { const S = st(X); if (K.some((y) => [...st(y)].every((a) => S.includes(a)))) q++ } return non ? q - c : q },
      }
    }
  },
})
F({
  id: 'db-keys-cand', s, tp: 'normalization', m: 2, w: 1.3, lv: 3, tpl: 'db.keys', tags: ['candidate-key', 'attribute-closure', 'superkey'], basis: ['cse-2013-cs-54', 'cse-2022-cs-21', 'cse-2014-1-cs-21', 'cse-2014-3-cs-22'],
  gen(r) {
    for (;;) {
      const n = r.pick([5, 6, 6, 7])
      const Fs = []
      const m = r.int(3, 5)
      while (Fs.length < m) { const l = r.sample(range(0, n - 1), r.pick([1, 1, 2, 2])).reduce((a, i) => a | (1 << i), 0); const q = r.sample(range(0, n - 1).filter((i) => !((l >> i) & 1)), r.pick([1, 1, 2])).reduce((a, i) => a | (1 << i), 0); if (!Fs.some((f) => f[0] === l)) Fs.push([l, q]) }
      const K = keysOf(n, Fs)
      if (K.length < 2 || K.length > 5 || Fs.some((f, i) => has(Fs.filter((_, j) => j !== i), f))) continue
      const U = (1 << n) - 1
      const R_ = Fs.reduce((a, f) => a | f[1], 0)
      const must = U & ~R_
      const ask = r.pick(['keys', 'keys', 'prime', 'super'])
      const P = K.reduce((a, b) => a | b, 0)
      const S = supCount(n, K)
      const v = { keys: K.length, prime: bits(P).length, super: S }[ask]
      return {
        t: `Consider the relation ${rel(n)} with the functional dependencies ${fds(Fs)}. The number of ${{ keys: 'candidate keys', prime: 'prime attributes', super: 'superkeys' }[ask]} of $R$ is ______.${ask === 'prime' ? ' (An attribute is prime if it belongs to at least one candidate key.)' : ''}`,
        nat: v,
        ap: 'An attribute that is on no right side must be in every key. Start from those attributes and add as few others as possible until the closure has all attributes. Then replace key attributes by left sides that determine them, to find the other keys.',
        con: ['Attribute closure', 'Candidate key', ...(ask === 'super' ? ['Superkey'] : ask === 'prime' ? ['Prime attribute'] : [])],
        st: [
          ['Attributes that every key needs', must ? `$${st(must)}$ ${bits(must).length > 1 ? 'appear' : 'appears'} on no right side, so ${bits(must).length > 1 ? 'they are' : 'it is'} in every key. ${clT(must, Fs)}${cl(must, Fs) === U ? '.' : ', which is not everything yet.'}` : 'Every attribute appears on some right side, so no attribute is forced. Test small sets first.'],
          ['Candidate keys', `${K.map((x) => `- $${st(x)}$: closure is $${setT(cl(x, Fs))}$; ${bits(x).length > 1 ? `without one attribute: ${bits(x).map((b) => clT(x & ~(1 << b), Fs)).join(', ')}` : 'a single attribute is always minimal'}.`).join('\n')}\n\nEvery other set either contains one of these or has a closure that misses an attribute.`],
          ask === 'keys' ? ['Count', `There are **${K.length}** candidate keys: ${and(K.map((x) => `$${st(x)}$`))}.`] : ask === 'prime' ? ['Prime attributes', `The union of the keys is $${setT(P)}$: **${v}** prime attributes.`]
            : ['Superkeys', `Count the sets that contain at least one of the keys ${and(K.map((x) => `$${st(x)}$`))}, by size:\n\n${tbl(['Size', 'Superkeys'], range(1, n).map((z) => [z, range(1, U).filter((X) => bits(X).length === z && K.some((q) => (q & X) === q)).length]).filter((x) => x[1]))}\n\nThe total is **${S}**.`],
        ],
        pit: ['After the first key is found, look for more: any left side that determines a key attribute can lead to another key.'],
        chk: () => { const sup = range(1, U).filter((X) => clS(X, Fs).length === n); if (ask === 'super') return sup.length; const mn = sup.filter((X) => bits(X).every((b) => clS(X & ~(1 << b), Fs).length < n)); return ask === 'keys' ? mn.length : new Set(mn.map(st).join('')).size },
      }
    }
  },
})

/* ── Decomposition ── */
/** Chase: true if joining the parts gives back exactly the original relation. */
function chase(n, Fs, parts) {
  const M = parts.map((p, i) => range(0, n - 1).map((a) => ((p >> a) & 1 ? 0 : i + 1)))
  for (let ch = true; ch;) {
    ch = false
    for (const [l, q] of Fs) for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) if (bits(l).every((a) => M[i][a] === M[j][a])) for (const a of bits(q)) if (M[i][a] !== M[j][a]) { const lo = Math.min(M[i][a], M[j][a]); const hi = Math.max(M[i][a], M[j][a]); M.forEach((w) => { if (w[a] === hi) w[a] = lo }); ch = true }
  }
  return { ok: M.some((w) => w.every((v) => v === 0)), M }
}
/** Closure of X using only dependencies that can be checked inside single parts. */
const clP = (X, Fs, parts) => { let z = X; for (let o = -1; o !== z;) { o = z; for (const p of parts) z |= cl(z & p, Fs) & p } return z }
const projF = (Fs, p) => range(1, p).filter((X) => (X & p) === X).map((X) => [X, cl(X, Fs) & p & ~X]).filter((f) => f[1])
const bcnfPart = (Fs, p) => projF(Fs, p).find(([X]) => (cl(X, Fs) & p) !== p) ?? null
const sch = (p, i) => `$R_${i + 1}(${bits(p).map((x) => LS[x]).join(', ')})$`
function randDec(r, n, c) {
  for (;;) {
    const Fs = []
    const m = r.int(3, 4)
    while (Fs.length < m) { const l = r.sample(range(0, n - 1), r.pick([1, 1, 1, 2])).reduce((a, i) => a | (1 << i), 0); const q = 1 << r.pick(range(0, n - 1).filter((i) => !((l >> i) & 1))); if (!Fs.some((f) => f[0] === l && f[1] === q)) Fs.push([l, q]) }
    if (Fs.some((f, i) => has(Fs.filter((_, j) => j !== i), f))) continue
    const P = range(1, c).map(() => r.sample(range(0, n - 1), r.int(2, n - 1)).reduce((a, i) => a | (1 << i), 0))
    if (P.reduce((a, b) => a | b, 0) !== (1 << n) - 1 || P.some((p, i) => P.some((q, j) => i !== j && (p & q) === p))) continue
    if (!P.every((p) => P.some((q) => q !== p && p & q))) continue
    return { Fs, P }
  }
}
const depTxt = (Fs, P) => Fs.map((f) => { const i = P.findIndex((p) => ((f[0] | f[1]) & p) === (f[0] | f[1])); const z = clP(f[0], Fs, P); return i >= 0 ? `- $${fd(f)}$ can be checked inside $R_${i + 1}$.` : `- $${fd(f)}$ does not fit in one relation. Using only dependencies inside single relations, $${st(f[0])}$ reaches $${setT(z)}$, so it is ${(z & f[1]) === f[1] ? 'still preserved' : '**lost**'}.` }).join('\n')
const decBasis = ['cse-2019-cs-32', 'cse-2021-1-cs-33', 'cse-2025-1-cs-37']
F({
  id: 'db-decomp-two', s, tp: 'normalization', m: 2, w: 1, tpl: 'db.decomp', tags: ['lossless-join', 'dependency-preservation', 'functional-dependencies'], basis: decBasis,
  gen(r) {
    for (;;) {
      const n = r.pick([4, 5])
      const want = [r.bool(0.65), r.bool()]
      const { Fs, P } = randDec(r, n, 2)
      const I = P[0] & P[1]
      if (!I) continue
      const lo = has(Fs, [I, P[0]]) || has(Fs, [I, P[1]])
      const dp = Fs.every((f) => (clP(f[0], Fs, P) & f[1]) === f[1])
      if (lo !== want[0] || dp !== want[1]) continue
      const o = (a, b) => `${a ? 'Lossless' : 'Lossy'} and ${b ? '' : '**not** '}dependency preserving`
      const w = [[true, true], [true, false], [false, true], [false, false]].filter(([a, b]) => a !== lo || b !== dp).map(([a, b]) => [o(a, b), a !== lo ? `The common attributes ${lo ? 'determine one of the two relations, so the join is lossless' : 'determine neither relation, so the join can create extra tuples'}.` : dp ? 'Every dependency still follows from those inside the two relations.' : 'At least one dependency can no longer be checked inside a single relation.'])
      return {
        t: `The relation ${rel(n)} has the functional dependencies ${fds(Fs)}. It is decomposed into ${sch(P[0], 0)} and ${sch(P[1], 1)}. This decomposition is`,
        mcq: { c: [o(lo, dp), 'Both tests give this result.'], w },
        ap: 'Two parts join without loss exactly when their common attributes are a superkey of one of them. For dependency preservation, test each dependency using only what can be checked inside single parts.',
        con: ['Lossless join', 'Dependency preservation', 'Attribute closure'],
        st: [['Lossless join', `The common attributes are $${st(I)}$, and ${clT(I, Fs)}. This ${lo ? `contains all attributes of $R_${has(Fs, [I, P[0]]) ? 1 : 2}$, so the decomposition is **lossless**` : 'contains neither all of $R_1$ nor all of $R_2$, so the decomposition is **lossy**'}.`], ['Dependency preservation', depTxt(Fs, P)], ['Conclusion', `The decomposition is ${lo ? 'lossless' : 'lossy'} and ${dp ? 'preserves every dependency' : 'does not preserve every dependency'}.`]],
        pit: ['Projected dependencies come from the closure of $F$. A dependency can be implied inside a part even if it is not listed in $F$.'],
        chk: () => { const u = P.flatMap((p) => projF(Fs, p)); return chase(n, Fs, P).ok === lo && Fs.every((f) => has(u, f)) === dp },
      }
    }
  },
})
F({
  id: 'db-decomp-three', s, tp: 'normalization', m: 2, w: 0.75, lv: 3, tpl: 'db.decomp', tags: ['lossless-join', 'dependency-preservation', 'bcnf'], basis: decBasis,
  gen(r) {
    for (;;) {
      const n = 5
      const { Fs, P } = randDec(r, n, 3)
      const ch = chase(n, Fs, P)
      const dp = Fs.every((f) => (clP(f[0], Fs, P) & f[1]) === f[1])
      const vb = P.map((p) => bcnfPart(Fs, p))
      const bc = vb.every((x) => !x)
      const nf = nfOf(n, Fs)
      const s3 = r.bool()
      const ans = [ch.ok, dp, bc]
      if (!ans.some(Boolean) && nf.nf === 0) continue
      if (!ch.ok && r.bool(0.7)) continue
      const o4 = s3 ? ['$R$ is in 3NF', nf.nf >= 2, nfWhy(n, Fs)] : ['$R$ is in 2NF', nf.nf >= 1, nfWhy(n, Fs)]
      if (![...ans, o4[1]].some(Boolean) || [...ans, o4[1]].every(Boolean)) continue
      const why = [ch.ok ? 'The chase gives a row in which every symbol is distinguished.' : 'The chase ends without a row of distinguished symbols only.', dp ? 'Each dependency follows from dependencies inside single relations.' : (() => { const f = Fs.find((x) => (clP(x[0], Fs, P) & x[1]) !== x[1]); return `$${fd(f)}$ is lost.` })(), bc ? 'In each of the three relations, every non-trivial dependency has a superkey on the left.' : (() => { const i = vb.findIndex(Boolean); return `In $R_${i + 1}$, $${fd(vb[i])}$ holds but $${st(vb[i][0])}$ is not a superkey of $R_${i + 1}$.` })()]
      return {
        t: `The relation ${rel(n)} is in 1NF and has the functional dependencies ${fds(Fs)}. It is decomposed into ${P.slice(0, 2).map(sch).join(', ')} and ${sch(P[2], 2)}. Which of the following statements is/are TRUE?`,
        msq: [['The decomposition is lossless', ans[0], why[0]], ['The decomposition preserves all the functional dependencies', ans[1], why[1]], ['Each of $R_1$, $R_2$ and $R_3$ is in BCNF', ans[2], why[2]], o4],
        ap: 'With three parts, use the chase to test for a lossless join. For the other statements, compute closures and restrict them to each part.',
        con: ['Chase test', 'Dependency preservation', 'BCNF'],
        st: [
          ['Chase for lossless join', `Start with one row for each part. Write $a$ where the part has the attribute and a different $b$ symbol elsewhere. Make symbols equal whenever two rows agree on the left side of a dependency. The final table is:\n\n${tbl(['', ...LS.slice(0, n)], ch.M.map((w, i) => [`$R_${i + 1}$`, ...w.map((v, c) => (v ? `$b_{${v}${LS[c]}}$` : '$a$'))]))}\n\n${ch.ok ? 'One row has only $a$, so the join is **lossless**.' : 'No row has only $a$, so the join is **lossy**.'}`],
          ['Dependency preservation', depTxt(Fs, P)],
          ['BCNF of the parts', P.map((p, i) => `- $R_${i + 1}$: ${vb[i] ? `$${fd(vb[i])}$ holds and $${st(vb[i][0])}$ is not a superkey, so it is not in BCNF.` : projF(Fs, p).length ? 'every non-trivial dependency that holds here has a superkey on its left side, so it is in BCNF.' : 'no non-trivial dependency holds here, so it is in BCNF.'}`).join('\n')],
          ['Normal form of R', nfWhy(n, Fs)],
        ],
        pit: ['A common attribute between every two parts does not prove that a three-way join is lossless.'],
        chk: () => {
          const u = P.flatMap((p) => projF(Fs, p))
          // Lossless again: binary joins in some order are sufficient; a counterexample instance is the chase table itself.
          const inst = ch.M
          const pr = P.map((p) => uniq(inst.map((w) => bits(p).map((a) => w[a]).join())))
          const vals = range(0, n - 1).map((a) => uniq(inst.map((w) => w[a])))
          let extra = false
          const go = (w) => { if (w.length === n) { if (P.every((p, i) => pr[i].includes(bits(p).map((a) => w[a]).join())) && !inst.some((v) => `${v}` === `${w}`)) extra = true; return } for (const v of vals[w.length]) go([...w, v]) }
          go([])
          return extra === !ch.ok && Fs.every((f) => has(u, f)) === dp && nfFull(n, Fs) === nf.nf
        },
      }
    }
  },
})
