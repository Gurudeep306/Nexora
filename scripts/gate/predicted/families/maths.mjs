/* Linear Algebra, Calculus and Probability: predicted question families. */
import { F, pool, R, tbl, mat, gcd, frac, range, sum, C, fact, fx, sgn, graphFig, circlePts } from '../lib.mjs'

/* ── Shared helpers ── */
const D = (x) => '\n\n$$' + x + '$$\n\n'
const dp = (v, d = 2) => ({ v, dp: d })
/** An MCQ from [text, value, reason] entries; null when fewer than three wrong values differ. */
const mcqV = (c, w) => {
  const seen = [c[1]]
  const out = []
  for (const [t, v, why] of w) {
    if (!Number.isFinite(v) || seen.some((x) => Math.abs(x - v) < 1e-6 * Math.max(1, Math.abs(x)))) continue
    seen.push(v)
    out.push([t, why])
  }
  return out.length < 3 ? null : { c: [c[0], c[2]], w: out }
}
/** The same for fractions [p, q, reason]; `unit` keeps only values strictly between 0 and 1. */
const mcqF = (c, w, unit = false) => {
  const f = ([p, q, why]) => [`$${frac(p, q)}$`, p / q, why]
  return mcqV(f(c), w.map(f).filter((x) => !unit || (x[1] > 0 && x[1] < 1)))
}
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b))
const S = (vs, sep = ' + ') => vs.map((v) => (v < 0 ? `(${v})` : `${v}`)).join(sep)
const par = (v) => (v < 0 ? `(${v})` : `${v}`)
/** Coefficients, highest power first, as LaTeX. */
const poly = (cs, x = 'x') => {
  const n = cs.length - 1
  let o = ''
  cs.forEach((c, i) => {
    if (!c) return
    const p = n - i
    const v = p === 0 ? '' : p === 1 ? x : `${x}^{${p}}`
    const a = Math.abs(c)
    const body = v ? (a === 1 ? v : `${fx(a, 3)}${v}`) : fx(a, 3)
    o += o ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`
  })
  return o || '0'
}
const pv = (cs, x) => cs.reduce((a, c) => a * x + c, 0)
/** A linear form: lin([2, -1], ['x', 'y']). */
const lin = (cs, vs) => {
  let o = ''
  cs.forEach((c, i) => {
    if (!c) return
    const a = Math.abs(c)
    const b = `${a === 1 ? '' : a}${vs[i]}`
    o += o ? ` ${c < 0 ? '-' : '+'} ${b}` : `${c < 0 ? '-' : ''}${b}`
  })
  return o || '0'
}
const eqs = (rows) => D(R`\begin{aligned} ${rows.map(([l, rr]) => `${l} &= ${rr}`).join(R` \\ `)} \end{aligned}`)
const mm = (A, B) => A.map((row) => B[0].map((_, j) => sum(row.map((v, i) => v * B[i][j]))))
const eye = (n) => range(1, n).map((i) => range(1, n).map((j) => (i === j ? 1 : 0)))
const mpow = (A, n) => { let P = eye(A.length); for (let i = 0; i < n; i++) P = mm(P, A); return P }
const tr = (A) => sum(A.map((r, i) => r[i]))
const tp = (A) => A[0].map((_, j) => A.map((r) => r[j]))
const minor = (A, i, j) => A.filter((_, a) => a !== i).map((r) => r.filter((_, b) => b !== j))
/** Determinant by cofactors. */
const det = (A) => (A.length === 1 ? A[0][0] : sum(A[0].map((v, j) => (v ? (j % 2 ? -1 : 1) * v * det(minor(A, 0, j)) : 0))))
const adj = (A) => tp(A.map((r, i) => r.map((_, j) => ((i + j) % 2 ? -1 : 1) * det(minor(A, i, j)))))
/** Row echelon form with partial pivoting; gives rank and determinant by another route. */
const elim = (A) => {
  const M = A.map((r) => [...r])
  let rk = 0
  let d = 1
  for (let c = 0; c < M[0].length && rk < M.length; c++) {
    let p = rk
    for (let i = rk; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i
    if (Math.abs(M[p][c]) < 1e-9) { d = 0; continue }
    if (p !== rk) { [M[p], M[rk]] = [M[rk], M[p]]; d = -d }
    d *= M[rk][c]
    for (let i = rk + 1; i < M.length; i++) { const f = M[i][c] / M[rk][c]; for (let j = c; j < M[0].length; j++) M[i][j] -= f * M[rk][j] }
    rk++
  }
  return { rk, d: rk < M.length ? 0 : d }
}
const rank = (A) => elim(A).rk
/** An integer matrix with the given eigenvalues, and P whose columns are the eigenvectors. */
const conj = (r, ls, k = 3) => {
  const n = ls.length
  const A = ls.map((l, i) => ls.map((_, j) => (i === j ? l : 0)))
  const P = eye(n)
  for (let z = 0; z < k; z++) {
    const [i, j] = r.sample(range(0, n - 1), 2)
    const c = r.pick([1, -1, 1, -1, 2])
    for (let x = 0; x < n; x++) A[i][x] += c * A[j][x]
    for (let x = 0; x < n; x++) A[x][j] -= c * A[x][i]
    for (let x = 0; x < n; x++) P[i][x] += c * P[j][x]
  }
  return { A, P }
}
const col = (v) => mat(v.map((x) => [x]))
/** Composite 5-point Gauss rule: never evaluates the ends of a cell. */
const GX = [0, 0.5384693101056831, -0.5384693101056831, 0.906179845938664, -0.906179845938664]
const GW = [0.5688888888888889, 0.47862867049936647, 0.47862867049936647, 0.23692688505618908, 0.23692688505618908]
const integ = (f, a, b, n = 400) => {
  const h = (b - a) / n
  let s = 0
  for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * h; for (let q = 0; q < 5; q++) s += GW[q] * f(m + (GX[q] * h) / 2) }
  return (s * h) / 2
}
/** Limit at 0 of an analytic g, by symmetric points and Richardson extrapolation. */
const lim0 = (g, h = 0.02) => { const m = (x) => (g(x) + g(-x)) / 2; const e = (x) => (4 * m(x / 2) - m(x)) / 3; return (16 * e(h / 2) - e(h)) / 15 }
/** Every tuple over a list. */
const tuples = (xs, n) => (n === 0 ? [[]] : tuples(xs, n - 1).flatMap((t) => xs.map((x) => [...t, x])))
const perms = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])))
const pf = (p, q) => `$${frac(p, q)}$`

/* ═════════════════════════ Linear Algebra ═════════════════════════ */
F({
  id: 'la-eig-power', s: 'la', tp: 'eigen', m: 2, w: 1, tpl: 'la.eigen', tags: ['eigenvalues', 'matrix-power', 'cayley-hamilton'], basis: ['cse-2025-1-cs-31', 'cse-2025-2-cs-1', 'cse-2018-cs-26'],
  gen(r) {
    const a = r.int(-3, 3)
    const b = r.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5])
    const c = r.bool(0.4) ? b : r.pick([-3, -2, -1, 1, 2, 3, 4, 5, 6])
    const q = a * a + b * c
    if (![2, 3, 5, 6, 7, 10, 11, 13].includes(q)) return this.gen(r)
    const A = [[a, b], [c, -a]]
    const odd = r.bool(0.65)
    const m = r.int(2, q > 7 ? 3 : q > 3 ? 4 : 6)
    const n = 2 * m + (odd ? 1 : 0)
    const sq = [`A^2 = (${lin([1], [''])})`]
    const step1 = ['Square the matrix', `$A^2 = ${mat(A)}${mat(A)} = ${mat([[q, 0], [0, q]])} = ${q}I$. The off-diagonal entries cancel because the trace is 0.`]
    void sq
    const ev = (v) => R`$${v === 1 ? '' : v}\sqrt{${q}},\ -${v === 1 ? '' : v}\sqrt{${q}}$`
    const id = (v) => `$${mat([[v, 0], [0, v]])}$`
    return {
      t: `Let${D(`A = ${mat(A)}.`)}${odd ? `The eigenvalues of $A^{${n}}$ are` : `Which one of the following is $A^{${n}}$?`}`,
      mcq: mcqV([odd ? ev(q ** m) : id(q ** m), q ** m, `$A^{${n}} = (A^2)^{${m}}${odd ? ' A' : ''} = ${q}^{${m}}${odd ? 'A' : 'I'}$.`], [
        [odd ? ev(q ** (m - 1)) : id(q ** (m - 1)), q ** (m - 1), `This uses $${q}^{${m - 1}}$, one factor $A^2$ too few.`],
        [odd ? ev(q ** (m + 1)) : id(q ** (m + 1)), q ** (m + 1), `This uses $${q}^{${m + 1}}$, one factor $A^2$ too many.`],
        [odd ? ev(1) : id(q * m), odd ? 1 : q * m, odd ? 'These are the eigenvalues of $A$ itself, not of the power.' : 'The exponent must be applied as a power, not as a multiplication.'],
        [odd ? ev(q * m) : id(2 * q ** m), odd ? q * m : 2 * q ** m, 'The powers of a multiple of $I$ multiply; they do not add.'],
      ]),
      ap: 'A 2 × 2 matrix with trace 0 satisfies $A^2 = cI$. High powers then need no diagonalisation.', con: ['Cayley-Hamilton theorem', 'Eigenvalues of a power'],
      st: [step1, ['Split the exponent', `$${n} = 2 \\times ${m}${odd ? ' + 1' : ''}$, so $A^{${n}} = (A^2)^{${m}}${odd ? 'A' : ''} = ${q}^{${m}}${odd ? 'A' : 'I'} = ${q ** m}${odd ? 'A' : 'I'}$.`],
        odd ? ['Eigenvalues', `The characteristic equation of $A$ is $\\lambda^2 - ${q} = 0$, so its eigenvalues are $\\pm\\sqrt{${q}}$. Multiplying the matrix by ${q ** m} multiplies the eigenvalues by ${q ** m}: ${ev(q ** m)}.`] : ['Write the matrix', `$${q}^{${m}}I = ${mat([[q ** m, 0], [0, q ** m]])}$.`]],
      sc: 'For any 2 × 2 matrix, $A^2 = \\operatorname{tr}(A)A - \\det(A)I$. With trace 0 this is $A^2 = -\\det(A)I$ at once.',
      pit: ['The eigenvalues of $A^n$ are $\\lambda^n$, not $n\\lambda$.'],
      chk: () => { const P = mpow(A, n); return odd ? tr(P) === 0 && -det(P) === q ** n : P[0][0] === q ** m && P[1][1] === q ** m && P[0][1] === 0 && P[1][0] === 0 },
    }
  },
})
F({
  id: 'la-eig-trdet', s: 'la', tp: 'eigen', m: 2, w: 1.1, tpl: 'la.eigen', tags: ['eigenvalues', 'trace', 'determinant'], basis: ['cse-2014-2-cs-47', 'cse-2015-1-cs-36', 'cse-2016-1-cs-5', 'cse-2019-cs-44'],
  gen(r) {
    const nz = [-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]
    const form = r.pick(['tr2', 'xy', 'sing', 'inv'])
    if (form === 'xy') {
      const [l1, l2] = r.sample(nz, 2)
      const p = r.int(-3, 5)
      const y = l1 + l2 - p
      const q = r.pick([1, 2, 3, 4, -1, -2])
      const num = p * y - l1 * l2
      if (num % q || num === 0 || Math.abs(num / q) > 20) return this.gen(r)
      const x = num / q
      const ask = r.pick([['x + y', x + y], ['xy', x * y], ['x', x]])
      return {
        t: `Consider the matrix${D(`A = ${mat([[p, q], ['x', 'y']])}`)}where $x$ and $y$ are real numbers. If the eigenvalues of $A$ are ${l1} and ${l2}, then the value of $${ask[0]}$ is ______.`, nat: ask[1],
        ap: 'The sum of the eigenvalues is the trace and their product is the determinant. That gives two equations for two unknowns.', con: ['Trace and eigenvalues', 'Determinant and eigenvalues'],
        st: [['Use the trace', `$${p} + y = ${S([l1, l2])} = ${l1 + l2}$, so $y = ${y}$.`], ['Use the determinant', `$${p}y - ${par(q)}x = ${par(l1)} \\times ${par(l2)} = ${l1 * l2}$. With $y = ${y}$ this is $${p * y} - ${par(q)}x = ${l1 * l2}$, so $x = ${x}$.`], ['Answer', `$${ask[0]} = ${ask[1]}$ for $x = ${x}$ and $y = ${y}$.`]],
        ver: `For $x = ${x}$, $y = ${y}$ the characteristic equation is $\\lambda^2 ${sgn(-(l1 + l2))}\\lambda ${sgn(l1 * l2)} = 0$, whose roots are ${l1} and ${l2}.`,
        chk: () => { for (let X = -40; X <= 40; X++) for (let Y = -40; Y <= 40; Y++) if ([l1, l2].every((l) => (p - l) * (Y - l) - q * X === 0)) return { 'x + y': X + Y, xy: X * Y, x: X }[ask[0]]; return NaN },
      }
    }
    const [p, q, t] = r.sample(nz, 3)
    const ls = form === 'sing' ? [0, q, t] : [p, q, t]
    const T = sum(ls)
    const Dt = ls[0] * ls[1] * ls[2]
    const T2 = sum(ls.map((l) => l * l))
    const { A } = conj(r, ls)
    if (form === 'sing') {
      return {
        t: `A is a singular $3 \\times 3$ real matrix with $\\operatorname{trace}(A) = ${T}$ and $\\operatorname{trace}(A^2) = ${T2}$. Exactly one of the eigenvalues of $A$ is 0. The product of the other two eigenvalues is ______.`, nat: q * t,
        ap: 'Write both traces in terms of the two unknown eigenvalues, then use the identity for the square of a sum.', con: ['Trace of a power', 'Singular matrix'],
        st: [['Eigenvalues of the square', 'If the eigenvalues of $A$ are $0, \\alpha, \\beta$, then those of $A^2$ are $0, \\alpha^2, \\beta^2$.'], ['Two equations', `$\\alpha + \\beta = ${T}$ and $\\alpha^2 + \\beta^2 = ${T2}$.`], ['Product', `$\\alpha\\beta = \\frac{(\\alpha+\\beta)^2 - (\\alpha^2+\\beta^2)}{2} = \\frac{${T * T} - ${T2}}{2} = ${q * t}$.`]],
        ver: `The values ${q} and ${t} satisfy both equations.`,
        chk: () => (tr(A) * tr(A) - tr(mm(A, A))) / 2,
      }
    }
    const inv = form === 'inv'
    // trace(adj A) = det(A) × trace(A⁻¹) = sum of the products in pairs.
    const v = inv ? p * q + q * t + p * t : T2
    return {
      t: `A $3 \\times 3$ real matrix $A$ has trace ${T} and determinant ${Dt}. One of its eigenvalues is ${p}. The trace of ${inv ? 'the adjoint (adjugate) of $A$' : '$A^2$'} is ______.`, nat: v,
      ap: 'Use the trace and the determinant to get the sum and the product of the other two eigenvalues. There is no need to find them one by one.', con: ['Trace and determinant', inv ? 'Eigenvalues of the adjoint' : 'Trace of a power'],
      st: [['Sum and product of the other two', `Let them be $\\alpha, \\beta$. Then $\\alpha + \\beta = ${T} - ${par(p)} = ${q + t}$ and $\\alpha\\beta = \\frac{${Dt}}{${p}} = ${q * t}$.`],
        inv ? ['Trace of the adjoint', `$\\operatorname{adj}(A) = \\det(A)A^{-1}$ has the eigenvalues $\\alpha\\beta,\\ ${p}\\alpha,\\ ${p}\\beta$. Their sum is $\\alpha\\beta + ${par(p)}(\\alpha+\\beta)$.`] : ['Trace of the square', `The eigenvalues of $A^2$ are the squares, so its trace is $${par(p)}^2 + (\\alpha+\\beta)^2 - 2\\alpha\\beta$.`],
        ['Put in the numbers', inv ? `$${q * t} + ${par(p)} \\times ${par(q + t)} = ${v}$.` : `$${p * p} + ${(q + t) ** 2} - 2 \\times ${par(q * t)} = ${v}$.`]],
      ver: `The other two eigenvalues are ${q} and ${t}, which give the same value directly.`,
      pit: [inv ? 'The trace of the adjoint is not the determinant times the trace of $A$; it needs the reciprocals of the eigenvalues.' : 'The trace of $A^2$ is not the square of the trace of $A$.'],
      chk: () => tr(inv ? adj(A) : mm(A, A)),
    }
  },
})
/** Largest eigenvalue of a matrix with real eigenvalues, by power iteration on a shifted matrix. */
const top = (A, sg = 1) => {
  const n = A.length
  const s0 = Math.max(...A.map((r) => sum(r.map(Math.abs))))
  let v = range(1, n).map((i) => 1 + 0.137 * i * (i % 2 ? 1 : -1))
  let l = 0
  for (let z = 0; z < 6000; z++) {
    const w = A.map((r, i) => sg * sum(r.map((x, j) => x * v[j])) + s0 * v[i])
    const nn = Math.hypot(...w)
    l = nn / Math.hypot(...v) - s0
    v = w.map((x) => x / nn)
  }
  return sg * l
}
F({
  id: 'la-eig-struct', s: 'la', tp: 'eigen', m: 1, w: 1, tpl: 'la.eigen', tags: ['eigenvalues', 'rank-one', 'symmetric-matrix'], basis: ['cse-2021-1-cs-52', 'cse-2014-1-cs-5', 'cse-2017-1-cs-31', 'cse-2024-1-cs-2'],
  gen(r) {
    const form = r.pick(['J', 'J', 'uv', 'ij', 'K'])
    if (form === 'J') {
      const n = r.int(4, 5)
      const b = r.pick([1, 1, 2, 3, -1, -2])
      const a = r.int(-1, 7)
      if (a === b) return this.gen(r)
      const A = range(1, n).map((i) => range(1, n).map((j) => (i === j ? a : b)))
      const e1 = a - b
      const e2 = a + (n - 1) * b
      const ask = r.pick(['largest', 'smallest'])
      const v = ask === 'largest' ? Math.max(e1, e2) : Math.min(e1, e2)
      return {
        t: `The ${ask} eigenvalue of the matrix${D(mat(A))}is ______.`, nat: v,
        ap: 'Write the matrix as a multiple of the all-ones matrix plus a multiple of the identity. The all-ones matrix has known eigenvalues.', con: ['All-ones matrix', 'Eigenvalue shift'],
        st: [['Split the matrix', `The matrix is $${b === 1 ? '' : b === -1 ? '-' : b}J ${sgn(e1)}I$, where $J$ is the all-ones matrix of order ${n} and $${a} - ${par(b)} = ${e1}$.`], ['Eigenvalues of J', `$J$ has rank 1 and trace ${n}, so its eigenvalues are ${n} (once) and 0 (${n - 1} times).`], ['Shift', `The matrix has the eigenvalue $${b} \\times ${n} ${sgn(e1)} = ${e2}$ once, and $${e1}$ with multiplicity ${n - 1}. The ${ask} one is **${v}**.`]],
        sc: 'Every row has the same sum, so that sum is an eigenvalue with the all-ones vector as its eigenvector.',
        ver: `Trace: $${e2} + ${n - 1} \\times ${par(e1)} = ${n * a}$, which equals the sum of the diagonal.`,
        chk: () => Math.round(top(A, ask === 'largest' ? 1 : -1) * 1e5) / 1e5,
      }
    }
    if (form === 'K') {
      const [m, n] = r.pick([[1, 4], [2, 8], [4, 9], [3, 12], [1, 9], [2, 2], [3, 3], [2, 18], [1, 16], [5, 5], [4, 4]])
      const N = m + n
      const A = range(0, N - 1).map((i) => range(0, N - 1).map((j) => (i < m !== j < m ? 1 : 0)))
      const v = Math.sqrt(m * n)
      return {
        t: `Let $A$ be the adjacency matrix of the complete bipartite graph $K_{${m},${n}}$. The largest eigenvalue of $A$ is ______.`, nat: v,
        ap: 'Look for an eigenvector that takes one value on each side of the graph. The matrix has rank 2, so only two eigenvalues are non-zero.', con: ['Adjacency matrix', 'Rank and eigenvalues'],
        st: [['Choose the vector', `Give the ${m} vertices of one side the value $x$ and the ${n} vertices of the other side the value $y$.`], ['Eigenvalue equations', `Each vertex sums over the other side: $${n}y = \\lambda x$ and $${m}x = \\lambda y$.`], ['Solve', `Multiplying gives $\\lambda^2 = ${m} \\times ${n} = ${m * n}$, so $\\lambda = \\pm ${v}$. All other eigenvalues are 0 because the rank is 2.`]],
        ver: `The sum of the squares of the eigenvalues is $2 \\times ${m * n}$, which is twice the number of edges, as it must be.`,
        chk: () => Math.round(top(A) * 1e5) / 1e5,
      }
    }
    if (form === 'ij') {
      const n = r.int(3, 6)
      const e = r.pick([['i \\times j', (i, j) => i * j, 'the column vector $(1, 2, \\dots, n)^T$ times its transpose', 'i^2'], ['i', (i) => i, 'the column vector $(1, 2, \\dots, n)^T$ times the row $(1, 1, \\dots, 1)$', 'i'], ['j^2', (i, j) => j * j, 'the column $(1, 1, \\dots, 1)^T$ times the row $(1, 4, 9, \\dots, n^2)$', 'j^2'], ['2i - 0 \\cdot j', null]].slice(0, 3))
      const A = range(1, n).map((i) => range(1, n).map((j) => e[1](i, j)))
      const v = tr(A)
      return {
        t: `Let $M$ be the $${n} \\times ${n}$ matrix whose entry in row $i$ and column $j$ is $${e[0]}$, for $1 \\le i, j \\le ${n}$. The largest eigenvalue of $M$ is ______.`, nat: v,
        ap: 'All rows are multiples of one row, so the rank is 1. A rank 1 matrix has at most one non-zero eigenvalue, and the trace gives it.', con: ['Rank 1 matrix', 'Trace'],
        st: [['Rank', `$M$ is ${e[2].replace(/n(?=[)^,])/g, String(n))}, so its rank is 1.`], ['Zero eigenvalues', `The null space has dimension $${n} - 1 = ${n - 1}$, so 0 is an eigenvalue with multiplicity at least ${n - 1}.`], ['The remaining one', `The trace is the sum of all eigenvalues: $\\sum ${e[3]} = ${S(A.map((x, i) => x[i]))} = ${v}$. This is the only non-zero eigenvalue.`]],
        chk: () => Math.round(top(A) * 1e5) / 1e5,
      }
    }
    const u = range(1, 3).map(() => r.pick([1, 2, 3, 4, -1, -2]))
    const w = range(1, 3).map(() => r.pick([1, 2, 3, 5, -1, -2]))
    const A = u.map((x) => w.map((y) => x * y))
    const v = tr(A)
    const c = r.int(1, 5)
    if (Math.abs(v) < 2) return this.gen(r)
    return {
      t: `Let $u = ${col(u)}$ and $v = ${col(w)}$. The matrix $B = uv^T + ${c === 1 ? '' : c}I$, where $I$ is the $3 \\times 3$ identity matrix, has exactly two distinct eigenvalues. Their sum is ______.`, nat: v + 2 * c,
      ap: 'The matrix $uv^T$ has rank 1, so its only non-zero eigenvalue is $v^Tu$. Adding a multiple of the identity shifts every eigenvalue.', con: ['Rank 1 matrix', 'Eigenvalue shift'],
      st: [['Eigenvalues of the product', `$(uv^T)u = (v^Tu)u$, so $v^Tu = ${u.map((x, i) => `${par(x)} \\times ${par(w[i])}`).join(' + ')} = ${v}$ is an eigenvalue. The other two are 0.`], ['Shift by the identity', `The eigenvalues of $B$ are $${v} + ${c} = ${v + c}$ (once) and $${c}$ (twice).`], ['Sum of the distinct values', `$${v + c} + ${c} = ${v + 2 * c}$.`]],
      pit: ['The question asks for the distinct eigenvalues. The trace counts the repeated one twice.'],
      chk: () => { const B = A.map((x, i) => x.map((y, j) => y + (i === j ? c : 0))); const T = tr(B); const roots = range(-90, 90).filter((l) => elim(B.map((x, i) => x.map((y, j) => y - (i === j ? l : 0)))).rk < 3); void T; return sum(roots) },
    }
  },
})
F({
  id: 'la-eig-vector', s: 'la', tp: 'eigen', m: 2, w: 0.8, lv: 3, tpl: 'la.eigen', tags: ['eigenvector', 'eigenvalues'], basis: ['cse-2022-cs-43', 'cse-2016-1-cs-5', 'cse-2014-3-cs-4'],
  gen(r) {
    const rep = r.bool(0.6)
    const l = r.int(-3, 4)
    let m = r.int(-4, 6)
    if (m === l) m = l + 2
    const ls = rep ? [l, l, m] : [l, m, l + m === l || l + m === m ? 7 : l + m]
    const { A, P } = conj(r, ls, 4)
    if (A.flat().some((x) => Math.abs(x) > 25) || A.flat().filter((x) => x === 0).length > 3) return this.gen(r)
    const V = tp(P)
    const add = (x, y, c = 1) => x.map((a, i) => a + c * y[i])
    const cand = [V[0], V[1], V[2], V[0].map((x) => -2 * x), V[2].map((x) => 2 * x), add(V[0], V[1]), add(V[0], V[2]), add(V[1], V[2]), add(V[0], V[1], -1), add(V[1], V[2], -1), add(V[2], [0, 1, 0]), add(V[0], [1, 0, 0])]
    const test = (v) => { const w = mm(A, v.map((x) => [x])).map((x) => x[0]); const i = v.findIndex((x) => x); return { w, ok: i >= 0 && v.every((x, j) => x * w[i] === w[j] * v[i]), lam: w[i] / v[i] } }
    const uniq = []
    for (const v of r.shuffle(cand)) if (v.some((x) => x) && !uniq.some((u) => u.every((x, i) => x === v[i]))) uniq.push(v)
    const good = uniq.filter((v) => test(v).ok)
    const bad = uniq.filter((v) => !test(v).ok)
    const nT = r.pick([1, 2, 2, 3])
    if (good.length < nT || bad.length < 4 - nT) return this.gen(r)
    const four = r.shuffle([...good.slice(0, nT), ...bad.slice(0, 4 - nT)])
    return {
      t: `Which of the following is/are eigenvector(s) of the matrix${D(`A = ${mat(A)}\\ ?`)}`,
      msq: four.map((v) => { const q = test(v); return [`$${col(v)}$`, q.ok, q.ok ? `$Av = ${col(q.w)} = ${q.lam}\\,v$, so it is an eigenvector for the eigenvalue ${q.lam}.` : `$Av = ${col(q.w)}$, which is not a multiple of $v$.`] }),
      ap: 'Do not solve the characteristic equation. Multiply the matrix by each vector and see whether the result is a multiple of that vector.', con: ['Eigenvector definition', 'Eigenspace'],
      st: [['The test', 'A non-zero vector $v$ is an eigenvector exactly when $Av = \\lambda v$ for some number $\\lambda$. If $\\lambda = 0$, then $Av$ is the zero vector.'],
        ['Multiply', four.map((v) => { const q = test(v); return `- $A${col(v)} = ${col(q.w)}$: ${q.ok ? `this is $${q.lam}$ times the vector, **yes**` : 'not a multiple of the vector, **no**'}`}).join('\n')],
        ['Collect', `${nT === 1 ? 'One vector passes' : `${['', '', 'Two', 'Three'][nT]} vectors pass`} the test.${rep ? ` The eigenvalue ${l} is repeated and its eigenspace has dimension 2, so sums of its eigenvectors are eigenvectors too.` : ' A sum of eigenvectors for different eigenvalues is not an eigenvector.'}`]],
      pit: ['The sum of two eigenvectors is an eigenvector only when both belong to the same eigenvalue (and the sum is not zero).'],
      chk: () => four.every((v) => { const cross = ls.some((x) => elim([...A.map((row, i) => row.map((y, j) => y - (i === j ? x : 0)))]).rk < 3 && A.every((row, i) => sum(row.map((y, j) => y * v[j])) === x * v[i])); return cross === test(v).ok }),
    }
  },
})
F({
  id: 'la-eig-matpoly', s: 'la', tp: 'eigen', m: 2, w: 0.9, lv: 3, tpl: 'la.eigen', tags: ['eigenvalues', 'matrix-polynomial', 'determinant'], basis: ['cse-2017-2-cs-52', 'cse-2018-cs-17', 'cse-2014-2-cs-47', 'cse-2025-1-cs-31'],
  gen(r) {
    const ls = r.sample([-3, -2, -1, 1, 2, 3, 4], 3).sort((x, y) => x - y)
    const form = r.pick(['det', 'tr', 'inv', 'cubic'])
    const a = r.pick([-4, -3, -2, -1, 1, 2, 3])
    const b = r.int(1, 6)
    const d = ls[0] * ls[1] * ls[2]
    const { A } = conj(r, ls)
    let f
    let tex
    if (form === 'inv') { f = (l) => l + d / l; tex = `A ${sgn(d)}A^{-1}` } else if (form === 'cubic') { f = (l) => l ** 3 + a * l; tex = `A^3 ${a === 1 ? '+ ' : a === -1 ? '- ' : sgn(a)}A` } else { f = (l) => l * l + a * l + b; tex = `A^2 ${a === 1 ? '+ ' : a === -1 ? '- ' : sgn(a)}A + ${b === 1 ? '' : b}I` }
    tex = tex.replace(/([+-]) 1A/, '$1 A')
    const mu = ls.map(f)
    const isTr = form === 'tr' || (form === 'cubic' && r.bool())
    const v = isTr ? sum(mu) : mu[0] * mu[1] * mu[2]
    if (v === 0 || Math.abs(v) > 3000) return this.gen(r)
    const give = r.bool()
    const cp = [1, -sum(ls), ls[0] * ls[1] + ls[1] * ls[2] + ls[0] * ls[2], -d]
    return {
      t: `${give ? `The eigenvalues of a $3 \\times 3$ matrix $A$ are ${ls.join(', ')}` : `The characteristic equation of a $3 \\times 3$ matrix $A$ is $${poly(cp, '\\lambda')} = 0$`}. Let $B = ${tex}$${form === 'inv' ? '' : form === 'cubic' ? '' : ', where $I$ is the identity matrix'}. The ${isTr ? 'trace' : 'determinant'} of $B$ is ______.`, nat: v,
      ap: 'If $\\lambda$ is an eigenvalue of $A$, then the same expression in $\\lambda$ is an eigenvalue of $B$. Then take the sum or the product.', con: ['Eigenvalues of a matrix polynomial', isTr ? 'Trace' : 'Determinant as a product'],
      st: [[give ? 'Rule' : 'Eigenvalues of A', `${give ? '' : `The cubic factors as $${ls.map((l) => `(\\lambda ${sgn(-l)})`).join('')}$, so the eigenvalues are ${ls.join(', ')}. `}If $Av = \\lambda v$, then $A^kv = \\lambda^kv$${form === 'inv' ? ' and $A^{-1}v = \\frac{1}{\\lambda}v$' : ''}, so $v$ is also an eigenvector of $B$.`],
        ['Eigenvalues of B', tbl(['$\\lambda$', 'Eigenvalue of $B$'], ls.map((l, i) => [`$${l}$`, `$${mu[i]}$`]))],
        [isTr ? 'Add them' : 'Multiply them', `$${S(mu, isTr ? ' + ' : ' \\times ')} = ${v}$.`]],
      pit: [isTr ? 'The trace is linear, but the trace of $A^2$ is the sum of the squares, not the square of the trace.' : 'The determinant of a sum is not the sum of the determinants.'],
      chk: () => { const n = 3; const A2 = mm(A, A); const I = eye(n); const Adj = adj(A); const B = form === 'inv' ? A.map((x, i) => x.map((y, j) => y + Adj[i][j])) : form === 'cubic' ? mm(A2, A).map((x, i) => x.map((y, j) => y + a * A[i][j])) : A2.map((x, i) => x.map((y, j) => y + a * A[i][j] + b * I[i][j])); return isTr ? tr(B) : det(B) },
    }
  },
})
F({
  id: 'la-eig-graph', s: 'la', tp: 'eigen', m: 1, w: 0.8, tpl: 'la.eigen', tags: ['eigenvalues', 'adjacency-matrix', 'trace'], basis: ['cse-2023-cs-20', 'cse-2021-1-cs-52', 'cse-2024-1-cs-2'],
  gen(r) {
    const n = r.int(5, 6)
    const ids = range(1, n).map(String)
    const all = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => [a, b]))
    const E = r.sample(all, r.int(n, n + 3))
    if (ids.some((v) => !E.some((e) => e.includes(v)))) return this.gen(r)
    const form = r.pick(['sq', 'cube', 'loop', 'loopsq'])
    const loops = form.startsWith('loop') ? r.sample(ids, r.int(2, 3)) : []
    const A = ids.map((a) => ids.map((b) => (E.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) || (a === b && loops.includes(a)) ? 1 : 0)))
    const has = (a, b) => A[a - 1][b - 1]
    const tri = ids.flatMap((a) => ids.flatMap((b) => ids.filter((c) => +a < +b && +b < +c && has(a, b) && has(b, c) && has(a, c)).map((c) => `${a}-${b}-${c}`)))
    if (form === 'cube' && !tri.length) return this.gen(r)
    const e = E.length
    const v = form === 'sq' ? 2 * e : form === 'cube' ? 6 * tri.length : form === 'loop' ? loops.length : 2 * e + loops.length
    const pw = { sq: 2, cube: 3, loop: 1, loopsq: 2 }[form]
    const name = { 1: 'sum', 2: 'sum of the squares', 3: 'sum of the cubes' }[pw]
    return {
      t: `Let $A$ be the $${n} \\times ${n}$ adjacency matrix of the undirected graph shown in the figure: $A_{ij} = 1$ if there is an edge between vertices $i$ and $j$, and 0 otherwise.${loops.length ? ' A self-loop at vertex $i$ gives $A_{ii} = 1$.' : ''} The ${name} of all the eigenvalues of $A$, counted with multiplicity, is ______.`, nat: v,
      fig: graphFig(circlePts(ids, { h: 340 }), [...E, ...loops.map((x) => [x, x, ''])], { title: `An undirected graph on the vertices 1 to ${n}`, h: 340 }),
      ap: `The ${name} of the eigenvalues is the trace of ${pw === 1 ? '$A$' : `$A^${pw}$`}. No eigenvalue has to be computed.`, con: ['Trace of a power', 'Adjacency matrix'],
      st: [['Turn it into a trace', `The eigenvalues of $A^${pw}$ are the powers $\\lambda_i^${pw}$, so $\\sum \\lambda_i^${pw} = \\operatorname{tr}(A^${pw})$.`],
        pw === 1 ? ['Read the diagonal', `$A_{ii} = 1$ exactly at the vertices with a self-loop: ${[...loops].sort().join(', ')}.`] : pw === 2 ? ['Diagonal of the square', `The entry $(A^2)_{ii}$ counts the ones in row $i$. So the trace of $A^2$ is the number of ones in $A$.`] : ['Diagonal of the cube', `$(A^3)_{ii}$ counts closed walks of length 3 from $i$. Each triangle gives 6 such walks: 3 starting points and 2 directions.`],
        ['Count in the figure', pw === 1 ? `There are ${loops.length} self-loops, so the sum is **${v}**.` : pw === 2 ? `Each of the ${e} ordinary edges gives two ones${loops.length ? ` and each of the ${loops.length} self-loops gives one` : ''}: $2 \\times ${e}${loops.length ? ` + ${loops.length}` : ''} = ${v}$.` : `The triangles are ${tri.join(', ')}, so the sum is $6 \\times ${tri.length} = ${v}$.`]],
      chk: () => tr(mpow(A, pw)),
    }
  },
})
pool({
  id: 'la-pool-eigen', s: 'la', tp: 'eigen', m: 1, w: 1.1, tpl: 'la.eigen', tags: ['eigenvalues', 'eigenvector', 'symmetric-matrix'], basis: ['cse-2026-1-cs-3', 'cse-2012-cs-11', 'cse-2014-3-cs-4', 'cse-2016-2-cs-6'],
  stem: 'Let $A$ be an $n \\times n$ matrix with real entries, where $n > 1$. Which of the following statements is/are always TRUE?',
  idea: 'Work from the definition $Av = \\lambda v$ with $v \\ne 0$, and test each statement on small matrices such as a triangular matrix or a rotation.',
  items: [
    ['If 0 is an eigenvalue of $A$, then $A$ is not invertible.', true, 'There is a non-zero $v$ with $Av = 0$, so $A$ is singular.'],
    ['$A$ and $A^T$ have the same eigenvalues.', true, '$\\det(A - \\lambda I) = \\det(A^T - \\lambda I)$, so the characteristic polynomials are equal.'],
    ['$A$ and $A^T$ have the same eigenvectors.', false, 'For $\\begin{bmatrix} 1 & 1 \\\\ 0 & 2 \\end{bmatrix}$ the vector $(1, 0)^T$ is an eigenvector of $A$ but not of $A^T$.'],
    ['If $A$ is symmetric, then all its eigenvalues are real.', true, 'This is a basic property of real symmetric matrices.'],
    ['All eigenvalues of $A$ are real because all its entries are real.', false, 'A rotation by $90^\\circ$ has the eigenvalues $i$ and $-i$.'],
    ['If $A$ is symmetric, then eigenvectors for two different eigenvalues are orthogonal.', true, '$\\lambda_1 u^Tv = (Au)^Tv = u^TAv = \\lambda_2 u^Tv$, so $u^Tv = 0$.'],
    ['If $A$ is upper triangular, then its eigenvalues are its diagonal entries.', true, '$\\det(A - \\lambda I)$ is the product of the terms $a_{ii} - \\lambda$.'],
    ['Adding a multiple of one row of $A$ to another row does not change the eigenvalues.', false, 'This row operation keeps the determinant but it can change the trace.'],
    ['If $A$ has $n$ distinct real eigenvalues, then it has $n$ linearly independent eigenvectors.', true, 'Eigenvectors for distinct eigenvalues are linearly independent.'],
    ['If $A$ has a repeated eigenvalue, then it cannot have $n$ linearly independent eigenvectors.', false, 'The identity matrix has one eigenvalue repeated $n$ times and $n$ independent eigenvectors.'],
    ['If $\\lambda$ is an eigenvalue of an invertible matrix $A$, then $1/\\lambda$ is an eigenvalue of $A^{-1}$.', true, 'From $Av = \\lambda v$ we get $A^{-1}v = \\frac{1}{\\lambda}v$, and $\\lambda \\ne 0$.'],
    ['If $\\lambda$ is an eigenvalue of $A$ and $\\mu$ is an eigenvalue of $B$, then $\\lambda + \\mu$ is an eigenvalue of $A + B$.', false, 'This needs a common eigenvector. With $A = \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}$ and $B = A^T$, the sum has the eigenvalues 1 and $-1$, but $0 + 0 = 0$ is not one of them.'],
    ['If $A^2 = A$, then every eigenvalue of $A$ is 0 or 1.', true, '$\\lambda^2 = \\lambda$ has only the roots 0 and 1.'],
    ['If all the eigenvalues of $A$ are 0, then $A$ is the zero matrix.', false, '$\\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}$ has only the eigenvalue 0 but is not zero.'],
    ['If $n$ is odd, then $A$ has at least one real eigenvalue.', true, 'A real polynomial of odd degree has a real root.'],
    ['The matrices $A$ and $P^{-1}AP$ have the same eigenvalues for every invertible matrix $P$.', true, 'Similar matrices have the same characteristic polynomial.'],
    ['Every non-zero multiple of an eigenvector of $A$ is also an eigenvector of $A$.', true, '$A(cv) = c\\lambda v = \\lambda(cv)$ and $cv \\ne 0$.'],
    ['The sum of any two eigenvectors of $A$ is an eigenvector of $A$.', false, 'For $\\operatorname{diag}(1, 2)$, the sum $(1, 1)^T$ of two eigenvectors is not an eigenvector.'],
  ],
})

/* ── Systems, rank, null space ── */
F({
  id: 'la-sys-param', s: 'la', tp: 'systems', m: 1, w: 1, tpl: 'la.system', tags: ['linear-equations', 'consistency', 'rank'], basis: ['cse-2026-2-cs-21', 'cse-2025-1-cs-13', 'cse-2015-3-cs-33'],
  gen(r) {
    const form = r.pick(['ab', 'ab', 'nosol', 'homog'])
    if (form === 'homog') {
      const rows = [range(1, 3).map(() => r.int(-3, 4)), range(1, 3).map(() => r.int(-3, 4)), range(1, 3).map(() => r.int(-3, 4))]
      const p = r.int(0, 8)
      const [i, j] = [Math.floor(p / 3), p % 3]
      const at = (k) => det(rows.map((x, a) => x.map((y, b) => (a === i && b === j ? k : y))))
      const c0 = at(0)
      const c1 = at(1) - c0
      if (!c1 || c0 % c1 || rows.flat().filter((x) => !x).length > 1 || Math.abs(c0 / c1) > 12) return this.gen(r)
      const k = -c0 / c1
      const show = rows.map((x, a) => { const cs = [...x]; if (a === i && b0(cs)) cs[j] = 0; return cs })
      function b0() { return true }
      const V = ['x', 'y', 'z']
      const line = show.map((x, a) => (a !== i ? lin(x, V) : (() => { const parts = V.map((v, b) => (b === j ? `+ k${v}` : x[b] ? `${x[b] < 0 ? '-' : '+'} ${Math.abs(x[b]) === 1 ? '' : Math.abs(x[b])}${v}` : '')).filter(Boolean).join(' '); return parts.replace(/^\+ /, '').replace(/^- /, '-') })()))
      return {
        t: `The system of linear equations${eqs(line.map((l) => [l, 0]))}has a solution other than $x = y = z = 0$. The value of $k$ is ______.`, nat: k,
        ap: 'A homogeneous square system has a non-zero solution exactly when its determinant is 0. The determinant is linear in $k$.', con: ['Homogeneous system', 'Determinant'],
        st: [['Condition', 'If the determinant is not 0, the only solution is the zero solution. So the determinant of the coefficient matrix must be 0.'], ['Determinant', `Expanding $${mat(rows.map((x, a) => x.map((y, b) => (a === i && b === j ? 'k' : y))), 'vmatrix')}$ gives $${poly([c1, c0], 'k')}$.`], ['Solve', `$${poly([c1, c0], 'k')} = 0$ gives $k = ${k}$.`]],
        chk: () => range(-20, 20).find((q) => rank(rows.map((x, a) => x.map((y, b) => (a === i && b === j ? q : y)))) < 3),
      }
    }
    const s0 = r.int(2, 9)
    const fs = range(1, s0 * s0).filter((p) => (s0 * s0) % p === 0 && p <= 12 && (s0 * s0) / p <= 40)
    const p = r.pick(fs)
    const m = (s0 * s0) / p
    if (form === 'nosol') {
      // k x + p y = u,  m x + k y = v ; consistent only at k = -s or k = s.
      const good = r.pick([-1, 1]) * s0
      const u = p * r.int(1, 3) * (r.bool() ? 1 : -1)
      const v = (good * u) / p
      return {
        t: `Consider the following system of linear equations in $x$ and $y$, where $k$ is a real constant.${eqs([[`kx ${p === 1 ? '+ ' : sgn(p)}y`, u], [`${m === 1 ? '' : m}x + ky`, v]])}The value of $k$ for which the system has no solution is ______.`, nat: -good,
        ap: 'A zero determinant gives the candidates for $k$. For each one, compare the constants to tell "no solution" from "infinitely many".', con: ['Consistency', 'Determinant'],
        st: [['Zero determinant', `$k \\cdot k - ${p} \\times ${m} = 0$ gives $k^2 = ${s0 * s0}$, so $k = ${s0}$ or $k = -${s0}$. For any other $k$ there is one solution.`], ['Test $k = ' + good + '$', `Multiply the first equation by $\\frac{k}{${p}}$: the left sides agree, and the constant becomes $\\frac{${good} \\times ${par(u)}}{${p}} = ${v}$. It equals the constant of the second equation, so there are infinitely many solutions.`], ['Test $k = ' + -good + '$', `The constant becomes $${-v}$, but the second equation has ${v}. The two lines are parallel and different, so there is no solution.`]],
        pit: [`Both $k = ${s0}$ and $k = -${s0}$ make the determinant zero, but only one of them gives no solution.`],
        chk: () => range(-60, 60).find((q) => rank([[q, p], [m, q]]) < rank([[q, p, u], [m, q, v]])),
      }
    }
    // a x + p y = b, m x + a y = d with a² = pm
    const sg = r.pick([1, 1, -1])
    const a = s0 * sg
    const d = s0 * r.int(1, 6)
    const b = (p * d) / a
    if (!Number.isInteger(b)) return this.gen(r)
    const ask = r.bool(0.45) ? ['the product $ab$', a * b] : [`$a + b$`, a + b]
    const cond = ask[0].includes('ab') ? '' : ` and that $a$ is ${sg > 0 ? 'positive' : 'negative'}`
    return {
      t: `Consider the system of linear equations given below.${eqs([[`ax ${p === 1 ? '+ ' : sgn(p)}y`, 'b'], [`${m === 1 ? '' : m}x + ay`, d]])}Suppose that the system has infinitely many solutions${cond}. The value of ${ask[0]} is ______.`, nat: ask[1],
      ap: 'Two equations have infinitely many common solutions exactly when one is a multiple of the other, so all three ratios are equal.', con: ['Infinitely many solutions', 'Ratio of coefficients'],
      st: [['Equal ratios', `$\\frac{a}{${m}} = \\frac{${p}}{a} = \\frac{b}{${d}}$.`], ['Find a', `The first pair gives $a^2 = ${p * m}$, so $a = \\pm ${s0}$${cond ? `; the condition leaves $a = ${a}$` : ''}.`], ['Find the answer', ask[0].includes('ab') ? `The second pair gives $ab = ${p} \\times ${d} = ${a * b}$, for both signs of $a$.` : `$b = \\frac{${p} \\times ${d}}{${a}} = ${b}$, so $a + b = ${a + b}$.`]],
      chk: () => { const out = new Set(); for (let A = -30; A <= 30; A++) for (let B = -240; B <= 240; B++) if (A * A === p * m && A * d === B * m && rank([[A, p, B], [m, A, d]]) === 1 && (!cond || Math.sign(A) === sg)) out.add(cond ? A + B : A * B); return out.size === 1 ? [...out][0] : NaN },
    }
  },
})
F({
  id: 'la-sys-lambda', s: 'la', tp: 'systems', m: 2, w: 1, lv: 3, tpl: 'la.system', tags: ['linear-systems', 'consistency', 'rank'], basis: ['cse-2015-3-cs-33', 'cse-2016-2-cs-4', 'cse-2024-1-cs-39', 'cse-2025-1-cs-13'],
  gen(r) {
    const r1 = [1, r.int(1, 3), r.int(-2, 3), r.int(1, 9)]
    const r2 = [r.int(1, 3), r.int(-2, 4), r.int(-2, 4), r.int(1, 12)]
    if (r1[0] * r2[1] === r1[1] * r2[0] || [...r1, ...r2].includes(0)) return this.gen(r)
    const [p, q] = [r.pick([1, 2, -1]), r.pick([1, 1, -1, 2])]
    const r3 = r1.map((x, i) => p * x + q * r2[i])
    if (!r3[0] || !r3[1]) return this.gen(r)
    const [L, M] = [r3[2], r3[3]]
    const V = ['x', 'y', 'z']
    const kind = (l, m) => { const A = [r1.slice(0, 3), r2.slice(0, 3), [r3[0], r3[1], l]]; const B = [r1, r2, [r3[0], r3[1], l, m]]; const [a, b] = [rank(A), rank(B)]; return a < b ? 'none' : a === 3 ? 'one' : 'inf' }
    const L1 = L + r.pick([-2, -1, 1, 2, 3])
    const M1 = M + r.pick([-3, -1, 1, 2, 5])
    const g = range(-3, 3)
    const items = [
      [`For every $\\lambda \\ne ${L}$ and every value of $\\mu$, the system has exactly one solution.`, true, `The last row reduces to $(\\lambda ${sgn(-L)})z = \\mu ${sgn(-M)}$, which fixes $z$, and then $y$ and $x$.`, () => g.every((a) => !a || g.every((b) => kind(L + a, M + b) === 'one'))],
      [`For $\\lambda = ${L}$ and $\\mu = ${M}$, the system has infinitely many solutions.`, true, 'The last row becomes $0 = 0$, and $z$ is free.', () => kind(L, M) === 'inf'],
      [`For $\\lambda = ${L}$ and $\\mu = ${M1}$, the system has no solution.`, true, `The last row becomes $0 \\cdot z = ${M1 - M}$, which is impossible.`, () => kind(L, M1) === 'none'],
      [`For $\\lambda = ${L1}$ and $\\mu = ${M}$, every solution has $z = 0$.`, true, `The last row is $${L1 - L}z = 0$, so $z = 0$.`, () => { const w = det([[r1[0], r1[1], r1[3]], [r2[0], r2[1], r2[3]], [r3[0], r3[1], M]]); return kind(L1, M) === 'one' && w === 0 }],
      [`For $\\lambda = ${L}$ and $\\mu = ${M1}$, the system has exactly one solution.`, false, `The last row becomes $0 \\cdot z = ${M1 - M}$, so there is no solution.`, () => kind(L, M1) === 'one'],
      [`For $\\mu = ${M}$, the system has infinitely many solutions for every value of $\\lambda$.`, false, `For $\\lambda \\ne ${L}$ the determinant is not 0, so there is exactly one solution.`, () => g.every((a) => kind(L + a, M) === 'inf')],
      [`The system has no solution whenever $\\mu \\ne ${M}$.`, false, `If $\\lambda \\ne ${L}$, there is one solution for every $\\mu$.`, () => g.every((a) => g.every((b) => !b || kind(L + a, M + b) === 'none'))],
      [`For $\\lambda = ${L1}$ and $\\mu = ${M1}$, the system has no solution.`, false, `Here $${L1 - L}z = ${M1 - M}$ has one solution for $z$, so the system has exactly one solution.`, () => kind(L1, M1) === 'none'],
    ]
    const nT = r.pick([1, 2, 2, 3])
    const four = r.shuffle([...r.sample(items.filter((x) => x[1]), nT), ...r.sample(items.filter((x) => !x[1]), 4 - nT)])
    const comb = `${p === 1 ? '' : p === -1 ? '-' : p}R_1 ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}R_2`
    return {
      t: `Consider the system of linear equations below, where $\\lambda$ and $\\mu$ are real constants.${eqs([[lin(r1.slice(0, 3), V), r1[3]], [lin(r2.slice(0, 3), V), r2[3]], [`${lin(r3.slice(0, 2), V)} + \\lambda z`, '\\mu']])}Which of the following statements is/are TRUE?`,
      msq: four.map((x) => x.slice(0, 3)),
      ap: 'Eliminate $x$ and $y$ from the third equation. What remains is one equation in $z$ that contains both parameters.', con: ['Gaussian elimination', 'Rank test for consistency'],
      st: [['Relation between the rows', `The first two coefficients of the third equation equal those of $${comb}$. That combination is $${lin(r3.slice(0, 3), V)} = ${M}$.`], ['Reduced last row', `Subtract it from the third equation: $(\\lambda ${sgn(-L)})z = \\mu ${sgn(-M)}$.`], ['Three cases', `- $\\lambda \\ne ${L}$: one value of $z$, so exactly one solution.\n- $\\lambda = ${L},\\ \\mu = ${M}$: $0 = 0$, infinitely many solutions.\n- $\\lambda = ${L},\\ \\mu \\ne ${M}$: no solution.`], ['Check the statements', four.map((x) => `- ${x[0]} **${x[1] ? 'True' : 'False'}**.`).join('\n')]],
      pit: ['The value of $\\mu$ matters only when the coefficient determinant is zero.'],
      chk: () => four.every((x) => x[3]() === x[1]),
    }
  },
})
F({
  id: 'la-rank-null', s: 'la', tp: 'matrices', m: 1, w: 1, tpl: 'la.system', tags: ['rank', 'null-space', 'rank-nullity'], basis: ['cse-2021-2-cs-24', 'cse-2017-1-cs-3', 'cse-2017-2-cs-22', 'cse-2014-1-cs-4'],
  gen(r) {
    const form = r.pick(['line', 'two', 'prod', 'mat', 'mat', 'max'])
    const diag = (m, n, k) => range(1, m).map((i) => range(1, n).map((j) => (i === j && i <= k ? 1 : 0)))
    if (form === 'line' || form === 'two') {
      const n = r.int(4, 7)
      const m = r.int(form === 'line' ? n - 1 : n - 2, n + 2)
      const v = range(1, n).map(() => r.int(1, 6))
      let w = range(1, n).map(() => r.int(-3, 6))
      if (rank([v, w]) < 2) w = v.map((x, i) => x + (i === 0 ? 1 : 0))
      const d = form === 'line' ? 1 : 2
      const vec = (x) => `[${x.join('\\ \\ ')}]^T`
      return {
        t: `Suppose that $P$ is a $${m} \\times ${n}$ real matrix such that the solutions of $P\\mathbf{x} = \\mathbf{0}$ are exactly ${d === 1 ? `the scalar multiples of $${vec(v)}$` : `the linear combinations of $${vec(v)}$ and $${vec(w)}$`}. The rank of $P$ is ______.`, nat: n - d,
        ap: 'The number of columns equals the rank plus the dimension of the null space. The number of rows is not needed.', con: ['Rank-nullity theorem', 'Null space'],
        st: [['Dimension of the null space', d === 1 ? 'All solutions are multiples of one non-zero vector, so the nullity is 1.' : 'The two vectors are not multiples of each other, so they are linearly independent and the nullity is 2.'], ['Rank-nullity theorem', `$\\operatorname{rank}(P) + \\operatorname{nullity}(P) = $ number of columns $= ${n}$.`], ['Rank', `$\\operatorname{rank}(P) = ${n} - ${d} = ${n - d}$.`]],
        pit: [`Use the number of columns (${n}), not the number of rows (${m}).`],
        chk: () => { const B = d === 1 ? [v] : [v, w]; return n - rank(B) },
      }
    }
    if (form === 'prod') {
      const n = r.int(3, 6)
      const m = n + r.int(0, 3)
      const p = r.int(4, 9)
      const k = r.int(1, Math.min(n, p) - 1)
      return {
        t: `Let $A$ be a real $${m} \\times ${n}$ matrix whose columns are linearly independent, and let $B$ be a real $${n} \\times ${p}$ matrix of rank ${k}. The dimension of the null space of the product $AB$ is ______.`, nat: p - k,
        ap: 'A matrix with independent columns sends only the zero vector to zero. So multiplying by it on the left does not change the null space.', con: ['Rank of a product', 'Null space'],
        st: [['Null space of the product', '$ABx = 0$ means $A(Bx) = 0$. The columns of $A$ are independent, so $Bx = 0$. Hence $AB$ and $B$ have the same null space.'], ['Rank', `So $\\operatorname{rank}(AB) = \\operatorname{rank}(B) = ${k}$.`], ['Nullity', `$AB$ has ${p} columns, so its nullity is $${p} - ${k} = ${p - k}$.`]],
        pit: [`The size of the null space depends on the ${p} columns of $B$, not on the ${n} columns of $A$.`],
        chk: () => p - rank(mm(diag(m, n, n).map((x, i) => x.map((y, j) => y + (i > j ? 1 : 0))), diag(n, p, k))),
      }
    }
    if (form === 'max') {
      const a = r.int(4, 8)
      const b = r.int(2, 5)
      const c = r.int(4, 9)
      if (b >= Math.min(a, c)) return this.gen(r)
      return {
        t: `Let $A$ be a real $${a} \\times ${b}$ matrix and $B$ be a real $${b} \\times ${c}$ matrix. The smallest possible dimension of the null space of $AB$ is ______.`, nat: c - b,
        ap: 'The nullity is the number of columns minus the rank, so make the rank of the product as large as possible.', con: ['Rank of a product', 'Rank-nullity theorem'],
        st: [['Largest rank', `$\\operatorname{rank}(AB) \\le \\min(\\operatorname{rank}A, \\operatorname{rank}B) \\le ${b}$. The value ${b} is reached when both matrices have full rank ${b}.`], ['Columns of the product', `$AB$ is a $${a} \\times ${c}$ matrix, so it has ${c} columns.`], ['Smallest nullity', `$${c} - ${b} = ${c - b}$.`]],
        chk: () => c - rank(mm(diag(a, b, b), diag(b, c, b))),
      }
    }
    const n = r.pick([4, 4, 5])
    const [u, v] = [range(1, n).map(() => r.int(-2, 4)), range(1, n).map(() => r.int(-2, 4))]
    const co = r.pick([[1, 1], [2, 1], [1, -1], [1, 2], [2, -1]])
    const w = u.map((x, i) => co[0] * x + co[1] * v[i])
    const four = r.bool() ? [u, v, w, u.map((x, i) => x - v[i])] : [u, v, w]
    if (rank([u, v]) < 2 || u.filter((x) => !x).length > 1) return this.gen(r)
    const z = u.findIndex((x) => x)
    void z
    const nul = r.bool()
    return {
      t: `The ${nul ? 'dimension of the null space' : 'rank'} of the matrix${D(`M = ${mat(four)}`)}is ______.`, nat: nul ? n - 2 : 2,
      ap: 'Look for rows that are combinations of other rows. The rank is the number of independent rows.', con: ['Rank', ...(nul ? ['Rank-nullity theorem'] : ['Linear dependence'])],
      st: [['Dependent rows', `$R_3 = ${co[0] === 1 ? '' : co[0]}R_1 ${co[1] < 0 ? '-' : '+'} ${Math.abs(co[1]) === 1 ? '' : Math.abs(co[1])}R_2$${four.length > 3 ? ' and $R_4 = R_1 - R_2$' : ''}. These rows become zero in row reduction.`], ['Independent rows', 'The first two rows are not multiples of each other, so the rank is 2.'], ['Answer', nul ? `The matrix has ${n} columns, so the nullity is $${n} - 2 = ${n - 2}$.` : 'The row echelon form has exactly two non-zero rows, so the rank is **2**.']],
      pit: [nul ? 'The nullity is counted from the number of columns, not of rows.' : 'A matrix with no zero entries can still have a small rank.'],
      chk: () => (nul ? n - rank(tp(four)) : rank(tp(four))),
    }
  },
})
F({
  id: 'la-sys-countk', s: 'la', tp: 'systems', m: 1, w: 0.8, tpl: 'la.system', tags: ['linear-equations', 'consistency'], basis: ['cse-2025-1-cs-13', 'cse-2026-2-cs-21'],
  gen(r) {
    const m = r.int(1, 5)
    const p = r.pick([1, 2, 3, 4, -1, -2, -3, 5])
    const cs = r.pick(['one', 'one', 'both'])
    const sg = r.pick([1, -1])
    const q = cs === 'one' ? sg * m * p : r.pick([1, 2, 3, 5, 7, -4]) * (r.bool() ? 1 : -1)
    if (cs === 'both' && Math.abs(q) === Math.abs(m * p)) return this.gen(r)
    const m2 = m * m
    const good = q / p
    const kind = (k) => { const a = rank([[1, k], [k, m2]]); const b = rank([[1, k, p], [k, m2, q]]); return a < b ? 0 : a === 2 ? 1 : 2 }
    const all = range(-60, 60).map(kind)
    const n0 = all.filter((x) => x === 0).length
    const n2 = all.filter((x) => x === 2).length
    const w0 = cs === 'one' ? `At $k = ${-good}$ the lines are parallel and different. At $k = ${good}$ they are the same line.` : `At $k = ${m}$ and at $k = -${m}$ the lines are parallel and different.`
    const it = [
      ['There is exactly one value of $k$ for which the system has no solution.', n0 === 1, w0],
      ['There are exactly two values of $k$ for which the system has no solution.', n0 === 2, w0],
      ['There is exactly one value of $k$ for which the system has infinitely many solutions.', n2 === 1, w0],
      ['There is no value of $k$ for which the system has infinitely many solutions.', n2 === 0, w0],
      ['There are infinitely many values of $k$ for which the system has exactly one solution.', true, `Every $k$ other than ${m} and $-${m}$ gives a non-zero determinant.`],
      ['There is exactly one value of $k$ for which the system has exactly one solution.', false, `Every $k$ other than ${m} and $-${m}$ gives exactly one solution.`],
      ['There are infinitely many values of $k$ for which the system has no solution.', false, `The determinant is zero only for $k = ${m}$ and $k = -${m}$.`],
    ]
    const four = r.sample(it, 4)
    if (!four.some((x) => x[1]) || four.every((x) => x[1])) return this.gen(r)
    return {
      t: `Consider the following system of linear equations in $x$ and $y$, where $k$ is a real constant.${eqs([['x + ky', p], [`kx + ${m2 === 1 ? '' : m2}y`, q]])}Which of the following statements is/are TRUE?`,
      msq: four, ap: 'Find the values of $k$ with zero determinant, then compare the constants at each of them.', con: ['Consistency', 'Determinant'],
      st: [['Determinant', `$1 \\times ${m2} - k \\times k = ${m2} - k^2$ is 0 only for $k = \\pm ${m}$. For every other $k$ there is exactly one solution.`], ['Compare the constants', `At a zero determinant the left side of the second equation is $k$ times that of the first. So the system is consistent only if $${q} = k \\times ${par(p)}$.`], ['The two special values', `- $k = ${m}$: $k \\times ${par(p)} = ${m * p}$, which is ${m * p === q ? 'equal to' : 'different from'} ${q}: ${m * p === q ? 'infinitely many solutions' : 'no solution'}.\n- $k = -${m}$: $k \\times ${par(p)} = ${-m * p}$, which is ${-m * p === q ? 'equal to' : 'different from'} ${q}: ${-m * p === q ? 'infinitely many solutions' : 'no solution'}.`]],
      pit: ['A zero determinant does not by itself mean "no solution".'],
      chk: () => { const at = (k) => (k * k !== m2 ? 1 : k * p === q ? 2 : 0); return range(-60, 60).every((k) => at(k) === kind(k)) && all.filter((x) => x === 1).length > 100 },
    }
  },
})
pool({
  id: 'la-pool-system', s: 'la', tp: 'systems', m: 2, w: 1, tpl: 'la.system', tags: ['linear-systems', 'rank', 'null-space'], basis: ['cse-2024-1-cs-39', 'cse-2026-1-cs-10', 'cse-2016-2-cs-4', 'cse-2017-1-cs-3'],
  stem: 'Let $A$ be a real $m \\times n$ matrix and $b$ a real column vector with $m$ entries. Which of the following statements about the system $Ax = b$ is/are always TRUE?',
  idea: 'Compare three numbers: the rank of $A$, the rank of the augmented matrix $[A \\mid b]$ and the number of unknowns $n$.',
  items: [
    ['If $m < n$ and $b = 0$, then the system has infinitely many solutions.', true, 'The rank is at most $m < n$, so there is at least one free variable.'],
    ['If $m < n$, then the system has at least one solution for every $b$.', false, 'The rows of $A$ may be dependent, for example if $A$ is the zero matrix and $b \\ne 0$.'],
    ['If $m > n$, then the system has no solution.', false, 'It is consistent whenever $b$ is a combination of the columns, for example $b = 0$.'],
    ['If the system has two different solutions, then it has infinitely many solutions.', true, 'If $x$ and $y$ are solutions, then so is $x + t(y - x)$ for every real $t$.'],
    ['If the rank of $A$ is $n$, then the system has at most one solution.', true, 'The null space is $\\{0\\}$, so two solutions cannot differ.'],
    ['If the rank of $A$ is $m$, then the system has at least one solution for every $b$.', true, 'The columns then span the whole space of vectors with $m$ entries.'],
    ['If the rank of $A$ is $n$, then the system has at least one solution for every $b$.', false, 'With $m > n$ the columns cannot span the whole space.'],
    ['If $m = n$ and $Ax = 0$ has only the zero solution, then $Ax = b$ has exactly one solution.', true, '$A$ is then invertible and $x = A^{-1}b$.'],
    ['If $m = n$ and $\\det(A) = 0$, then $Ax = b$ has no solution.', false, 'It has either no solution or infinitely many; for $b = 0$ there are infinitely many.'],
    ['The system has a solution if and only if the ranks of $A$ and $[A \\mid b]$ are equal.', true, 'Equal ranks mean that $b$ is a linear combination of the columns of $A$.'],
    ['If $x_1$ and $x_2$ are solutions of $Ax = b$ with $b \\ne 0$, then $x_1 + x_2$ is also a solution.', false, '$A(x_1 + x_2) = 2b$, which is not $b$.'],
    ['If $x_1$ and $x_2$ are solutions of $Ax = b$, then $x_1 - x_2$ is a solution of $Ax = 0$.', true, '$A(x_1 - x_2) = b - b = 0$.'],
    ['The dimension of the null space of $A$ is $m$ minus the rank of $A$.', false, 'It is $n$ minus the rank, because the null space consists of vectors with $n$ entries.'],
    ['If $Ax = 0$ has infinitely many solutions, then $Ax = b$ has infinitely many solutions.', false, '$Ax = b$ may have no solution at all.'],
    ['The rank of $A$ equals the rank of $A^T$.', true, 'Row rank and column rank are equal.'],
  ],
})

/* ── Determinants and identities ── */
F({
  id: 'la-det-scale', s: 'la', tp: 'matrices', m: 1, w: 1.1, tpl: 'la.det', tags: ['determinant', 'inverse', 'adjoint'], basis: ['cse-2026-2-cs-52', 'cse-2024-2-cs-37', 'cse-2025-2-cs-4', 'cse-2014-2-cs-4'],
  gen(r) {
    const n = r.int(3, 5)
    const d = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6])
    const k = r.pick([2, 3, -1, -2])
    const e = d * r.pick([-3, -2, 2, 3, 4])
    const mk = (x) => { const { A } = conj(r, range(1, n).map((i) => (i === 1 ? x : 1)), 4); return A }
    const A = mk(d)
    const B = mk(e)
    const sc = (M, c) => M.map((x) => x.map((y) => c * y))
    const forms = [
      [`$\\det(${k === -1 ? '-' : k}A)$`, k ** n * d, 'A', [['Pull the number out of every row', `Multiplying the matrix by ${k} multiplies each of its ${n} rows by ${k}, so $\\det(${k === -1 ? '-' : k}A) = ${par(k)}^{${n}}\\det(A)$.`], ['Compute', `$${par(k)}^{${n}} \\times ${par(d)} = ${k ** n} \\times ${par(d)} = ${k ** n * d}$.`]], () => det(sc(A, k)), `The factor is $${par(k)}^{${n}}$, not ${k}.`],
      ['$\\det(\\operatorname{adj}(A))$', d ** (n - 1), 'A', [['Relation for the adjoint', `$A \\operatorname{adj}(A) = \\det(A)I$. Taking determinants, $\\det(A)\\det(\\operatorname{adj}A) = \\det(A)^{${n}}$.`], ['Compute', `So $\\det(\\operatorname{adj}A) = \\det(A)^{${n - 1}} = ${par(d)}^{${n - 1}} = ${d ** (n - 1)}$.`]], () => det(adj(A)), `The exponent is $n - 1 = ${n - 1}$, not $n$.`],
      [`$\\det(${k === -1 ? '-' : k}A^{-1}B)$`, (k ** n * e) / d, 'AB', [['Split the product', `$\\det(${k === -1 ? '-' : k}A^{-1}B) = ${par(k)}^{${n}} \\times \\frac{\\det(B)}{\\det(A)}$.`], ['Compute', `$${k ** n} \\times \\frac{${e}}{${d}} = ${(k ** n * e) / d}$.`]], () => det(sc(mm(adj(A), B), k)) / d ** n, 'The number in front contributes one factor for every row.'],
      [`$\\det(A^TB^{-1}A)$`, (d * d) / e, 'AB', [['Split the product', '$\\det(A^T) = \\det(A)$ and $\\det(B^{-1}) = \\frac{1}{\\det(B)}$, so the value is $\\frac{\\det(A)^2}{\\det(B)}$.'], ['Compute', `$\\frac{${d * d}}{${e}} = ${(d * d) / e}$.`]], () => det(mm(mm(tp(A), adj(B)), A)) / e ** n, 'Transposing a matrix does not change the sign of its determinant.'],
      [`$\\det(${Math.abs(k) === 1 ? 2 : Math.abs(k)}AA^T)$`, (Math.abs(k) === 1 ? 2 : Math.abs(k)) ** n * d * d, 'A', [['Split the product', `$\\det(AA^T) = \\det(A)^2 = ${d * d}$.`], ['Multiply by the scalar', `The scalar contributes $${Math.abs(k) === 1 ? 2 : Math.abs(k)}^{${n}} = ${(Math.abs(k) === 1 ? 2 : Math.abs(k)) ** n}$, so the value is ${(Math.abs(k) === 1 ? 2 : Math.abs(k)) ** n * d * d}.`]], () => det(sc(mm(A, tp(A)), Math.abs(k) === 1 ? 2 : Math.abs(k))), 'The scalar acts on each row of the product once, not twice.'],
    ].filter((f) => Number.isInteger(f[1]) && Math.abs(f[1]) < 20000)
    const f = r.pick(forms)
    return {
      t: `${f[2] === 'A' ? `The determinant of a $${n} \\times ${n}$ real matrix $A$ is ${d}.` : `Let $A$ and $B$ be $${n} \\times ${n}$ real matrices with $\\det(A) = ${d}$ and $\\det(B) = ${e}$.`} The value of ${f[0]} is ______.`, nat: f[1],
      ap: 'Use the product rule for determinants, and remember that a scalar comes out once for every row.', con: ['Determinant of a product', 'Scalar multiple'],
      st: [['Rules', `For matrices of order $n$: $\\det(XY) = \\det X\\det Y$, $\\det(cX) = c^n\\det X$, $\\det(X^T) = \\det X$, $\\det(X^{-1}) = \\frac{1}{\\det X}$. Here $n = ${n}$.`], ...f[3]], pit: [f[5]],
      chk: f[4],
    }
  },
})
F({
  id: 'la-det-cayley', s: 'la', tp: 'matrices', m: 2, w: 0.9, lv: 3, tpl: 'la.det', tags: ['cayley-hamilton', 'matrix-powers', 'characteristic-equation'], basis: ['cse-2025-2-cs-1', 'cse-2025-2-cs-4', 'cse-2025-1-cs-31'],
  gen(r) {
    const A = [[r.int(-2, 4), r.pick([1, 2, 3, -1])], [r.pick([1, 2, -1, -2, 3]), r.int(-2, 4)]]
    const t = tr(A)
    const d = det(A)
    if (!t || !d || Math.abs(d) > 6) return this.gen(r)
    const n = r.int(3, 6)
    const seq = [[0, 1], [1, 0]]
    for (let i = 2; i <= n; i++) seq.push([t * seq[i - 1][0] + seq[i - 1][1], -d * seq[i - 1][0]])
    const [a, b] = seq[n]
    const ask = r.pick([['\\alpha + \\beta', a + b], ['\\alpha', a], ['\\alpha - \\beta', a - b], ['\\beta', b]])
    if (Math.abs(a) > 900 || Math.abs(b) > 900) return this.gen(r)
    const ex = (x, y) => `${x === 1 ? '' : x === -1 ? '-' : x}A ${sgn(y)}I`
    return {
      t: `Let${D(`A = ${mat(A)}`)}and let $I$ be the $2 \\times 2$ identity matrix. If $A^{${n}} = \\alpha A + \\beta I$ for real numbers $\\alpha$ and $\\beta$, then the value of $${ask[0]}$ is ______.`, nat: ask[1],
      ap: 'Every 2 × 2 matrix satisfies its characteristic equation. Use that to replace $A^2$ each time it appears.', con: ['Cayley-Hamilton theorem', 'Recurrence for powers'],
      st: [['Characteristic equation', `The trace is ${t} and the determinant is ${d}, so $A^2 ${sgn(-t)}A ${sgn(d)}I = 0$, that is $A^2 = ${ex(t, -d)}$.`],
        ['Raise the power one at a time', `If $A^k = pA + qI$, then $A^{k+1} = pA^2 + qA = (${t === 1 ? '' : t === -1 ? '-' : t}p + q)A ${d > 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}pI$.\n\n${tbl(['Power', 'Coefficient of $A$', 'Coefficient of $I$'], range(2, n).map((i) => [`$A^${i}$`, ...seq[i]]))}`],
        ['Answer', `$\\alpha = ${a}$ and $\\beta = ${b}$, so $${ask[0]} = ${ask[1]}$.`]],
      ver: 'Compare the off-diagonal entry: the entry in row 1, column 2 of the power must be $\\alpha$ times the same entry of $A$.',
      chk: () => { const P = mpow(A, n); const al = P[0][1] / A[0][1]; const be = P[0][0] - al * A[0][0]; return { '\\alpha + \\beta': al + be, '\\alpha': al, '\\alpha - \\beta': al - be, '\\beta': be }[ask[0]] },
    }
  },
})
F({
  id: 'la-det-rowops', s: 'la', tp: 'matrices', m: 1, w: 0.8, tpl: 'la.det', tags: ['determinant', 'elementary-row-operations', 'row-swap'], basis: ['cse-2023-cs-8', 'cse-2015-2-cs-27', 'cse-2013-cs-3', 'cse-2024-2-cs-37'],
  gen(r) {
    const n = r.int(3, 5)
    const d = r.pick([-4, -3, -2, 2, 3, 5, 6, 7])
    const { A } = conj(r, range(1, n).map((i) => (i === 1 ? d : 1)), 5)
    let v = d
    const ops = []
    const M = A.map((x) => [...x])
    let non = 0
    for (let z = 0; z < r.int(3, 4); z++) {
      const [i, j] = r.sample(range(0, n - 1), 2)
      const c = r.pick([2, 3, -2, 4, -3])
      const o = r.pick(['swap', 'mul', 'add', 'comb', 'tr'])
      if (ops.some((x) => x[2] === o) && o !== 'swap') continue
      if (o === 'swap') { [M[i], M[j]] = [M[j], M[i]]; v = -v; ops.push([`Interchange rows ${i + 1} and ${j + 1}.`, 'the sign changes', o, v]); non++ } else if (o === 'mul') { M[i] = M[i].map((x) => c * x); v *= c; ops.push([`Multiply row ${i + 1} by ${c}.`, `the determinant is multiplied by ${c}`, o, v]); non++ } else if (o === 'add') { M[j] = M[j].map((x, q) => x + c * M[i][q]); ops.push([`Add ${c} times row ${i + 1} to row ${j + 1}.`, 'no change', o, v]) } else if (o === 'comb') { M[j] = M[j].map((x, q) => Math.abs(c) * x + M[i][q]); v *= Math.abs(c); ops.push([`Replace row ${j + 1} by $${Math.abs(c)}R_{${j + 1}} + R_{${i + 1}}$.`, `row ${j + 1} itself is multiplied by ${Math.abs(c)}, so the determinant is multiplied by ${Math.abs(c)}`, o, v]); non++ } else { const Q = tp(M); Q.forEach((x, q) => (M[q] = x)); ops.push(['Take the transpose.', 'no change', o, v]) }
    }
    if (ops.length < 3 || non < 2) return this.gen(r)
    return {
      t: `Let $A$ be a $${n} \\times ${n}$ real matrix with $\\det(A) = ${d}$. A matrix $B$ is obtained from $A$ by the following operations, done one after another in this order:\n\n${ops.map((o, i) => `${i + 1}. ${o[0]}`).join('\n')}\n\nThe determinant of $B$ is ______.`, nat: v,
      ap: 'Follow the determinant through the operations. Only an interchange of rows and a scaling of a row change it.', con: ['Row operations and determinants'],
      st: [['Effect of each kind of operation', 'An interchange changes the sign. Multiplying a row by $c$ multiplies the determinant by $c$. Adding a multiple of another row, or transposing, changes nothing.'], ['Follow the value', tbl(['Operation', 'Effect', 'Determinant'], [['start', '', d], ...ops.map((o) => [o[0].replace(/\.$/, ''), o[1], o[3]])])], ['Answer', `$\\det(B) = ${v}$.`]],
      pit: ['Replacing a row by $cR_j + R_i$ also scales row $j$ by $c$, so it is not the same as adding a multiple of another row.'],
      chk: () => Math.round(elim(M).d * 1e4) / 1e4,
    }
  },
})
F({
  id: 'la-det-struct', s: 'la', tp: 'matrices', m: 2, w: 0.8, tpl: 'la.det', tags: ['determinant', 'block-matrix', 'tridiagonal'], basis: ['cse-2019-cs-9', 'cse-2014-2-cs-4', 'cse-2023-cs-8', 'cse-2013-cs-3'],
  gen(r) {
    const form = r.pick(['block', 'tri', 'diagJ', 'vand'])
    let A
    let v
    let st
    let ap
    let sc
    if (form === 'block') {
      const P = [[r.int(1, 5), r.int(-3, 4)], [r.int(-3, 4), r.int(1, 5)]]
      const Q = [[r.int(1, 5), r.int(-3, 4)], [r.int(-3, 4), r.int(1, 5)]]
      const X = range(1, 2).map(() => [r.int(2, 9), r.int(2, 9)])
      const low = r.bool()
      if (!det(P) || !det(Q)) return this.gen(r)
      A = low ? [...P.map((x) => [...x, 0, 0]), ...Q.map((x, i) => [...X[i], ...x])] : [...P.map((x, i) => [...x, ...X[i]]), ...Q.map((x) => [0, 0, ...x])]
      v = det(P) * det(Q)
      ap = 'A 2 × 2 block of zeros makes the matrix block triangular. Its determinant is the product of the determinants of the diagonal blocks.'
      st = [['See the blocks', `Split the matrix into $2 \\times 2$ blocks. The ${low ? 'upper right' : 'lower left'} block is zero.`], ['Diagonal blocks', `$${mat(P, 'vmatrix')} = ${det(P)}$ and $${mat(Q, 'vmatrix')} = ${det(Q)}$.`], ['Multiply', `$${par(det(P))} \\times ${par(det(Q))} = ${v}$. The other non-zero block does not matter.`]]
    } else if (form === 'tri') {
      const n = r.int(4, 6)
      const [a, b, c] = [r.int(1, 5), r.pick([1, 2, -1]), r.pick([1, -1, 2])]
      A = range(1, n).map((i) => range(1, n).map((j) => (i === j ? a : j === i + 1 ? b : j === i - 1 ? c : 0)))
      const q = b * c
      const d = [1, a]
      for (let i = 2; i <= n; i++) d.push(a * d[i - 1] - q * d[i - 2])
      v = d[n]
      ap = 'Expand along the first row. The determinant of order $n$ then depends only on those of orders $n-1$ and $n-2$.'
      st = [['Recurrence', `Let $D_k$ be the determinant of the same pattern of order $k$. Expanding along the first row, $D_k = ${a === 1 ? '' : a}D_{k-1} ${q > 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}D_{k-2}$.`], ['Start values', `$D_0 = 1$ and $D_1 = ${a}$.`], ['Work upwards', tbl(['$k$', ...range(1, n)], [['$D_k$', ...d.slice(1)]])]]
    } else if (form === 'diagJ') {
      const x = r.sample([1, 2, 3, 4, 5, 6, -1, -2], r.pick([3, 4]))
      A = x.map((a, i) => x.map((_, j) => (i === j ? 1 + a : 1)))
      const pr = x.reduce((a, b) => a * b, 1)
      const parts = x.map((a) => pr / a)
      v = pr + sum(parts)
      const n = x.length
      ap = 'Subtract the first row from every other row. The matrix becomes almost diagonal.'
      st = [['Row operations', `$R_i \\leftarrow R_i - R_1$ for $i = 2, \\dots, ${n}$ leaves the determinant unchanged. Row $i$ now has only $-${par(x[0])}$ in column 1 and $x_i$ on the diagonal, where $x = (${x.join(', ')})$ are the diagonal entries minus 1.`], ['Clear the first column', `Add $\\frac{${x[0]}}{x_i}$ times column $i$ to column 1 for each $i \\ge 2$. The matrix is now upper triangular, and its determinant is $x_1x_2\\cdots x_{${n}}\\left(1 + \\sum \\frac{1}{x_i}\\right)$.`], ['Compute', `$${pr} + ${S(parts)} = ${v}$.`]]
      sc = 'For a matrix $J + \\operatorname{diag}(x_1, \\dots, x_n)$ with the all-ones matrix $J$, the determinant is $\\prod x_i\\,(1 + \\sum \\frac{1}{x_i})$.'
    } else {
      const x = r.sample([-3, -2, -1, 1, 2, 3, 4, 5], r.pick([3, 4]))
      const n = x.length
      A = x.map((a) => range(0, n - 1).map((p) => a ** p))
      const fs = x.flatMap((a, i) => x.slice(i + 1).map((b) => b - a))
      v = fs.reduce((a, b) => a * b, 1)
      ap = 'Each row holds the powers of one number, so this is a Vandermonde determinant: the product of all differences.'
      st = [['Pattern', `Row $i$ is $(1, x_i, x_i^2${n === 4 ? ', x_i^3' : ''})$ with $x = (${x.join(', ')})$.`], ['Formula', '$\\det = \\prod_{i<j}(x_j - x_i)$. It is zero when two rows are equal, as it must be.'], ['Compute', `$${S(fs, ' \\times ')} = ${v}$.`]]
    }
    if (!v || Math.abs(v) > 5000) return this.gen(r)
    return { t: `The determinant of the matrix${D(mat(A))}is ______.`, nat: v, ap, con: ['Determinant', { block: 'Block triangular matrix', tri: 'Tridiagonal recurrence', diagJ: 'Row operations', vand: 'Vandermonde determinant' }[form]], st, ...(sc ? { sc } : {}), chk: () => Math.round(elim(A).d * 1e4) / 1e4 }
  },
})
pool({
  id: 'la-pool-det', s: 'la', tp: 'matrices', m: 1, w: 1.2, tpl: 'la.det', tags: ['determinant', 'invertibility', 'trace'], basis: ['cse-2022-cs-10', 'cse-2024-2-cs-37', 'cse-2020-cs-27', 'cse-2024-2-cs-7'],
  stem: 'Let $A$ and $B$ be $n \\times n$ matrices with real entries, where $n > 1$. Which of the following statements is/are always TRUE?',
  idea: 'The determinant respects products but not sums. The trace respects sums but not products. Test doubtful statements on 2 × 2 matrices.',
  items: [
    ['$\\det(AB) = \\det(BA)$', true, 'Both sides equal $\\det(A)\\det(B)$.'],
    ['$\\operatorname{tr}(AB) = \\operatorname{tr}(BA)$', true, 'Both sides equal $\\sum_{i,j} a_{ij}b_{ji}$.'],
    ['$\\operatorname{tr}(AB) = \\operatorname{tr}(A)\\operatorname{tr}(B)$', false, 'For $A = B = I$ the left side is $n$ and the right side is $n^2$.'],
    ['$\\det(A + B) = \\det(A) + \\det(B)$', false, 'For $A = B = I$ the left side is $2^n$ and the right side is 2.'],
    ['If $AB = 0$, then $A = 0$ or $B = 0$.', false, 'Take $A = \\begin{bmatrix} 1 & 0 \\\\ 0 & 0 \\end{bmatrix}$ and $B = \\begin{bmatrix} 0 & 0 \\\\ 0 & 1 \\end{bmatrix}$.'],
    ['If $AB = 0$ and $A$ is invertible, then $B = 0$.', true, 'Multiply by $A^{-1}$ on the left.'],
    ['If $AB$ is invertible, then both $A$ and $B$ are invertible.', true, '$\\det(A)\\det(B) \\ne 0$ means that both factors are non-zero.'],
    ['If $A$ and $B$ are invertible, then $A + B$ is invertible.', false, 'Take $B = -A$; then $A + B$ is the zero matrix.'],
    ['If $A$ and $B$ are symmetric, then $AB$ is symmetric.', false, '$(AB)^T = BA$, which equals $AB$ only when the two matrices commute.'],
    ['$AA^T$ is symmetric.', true, '$(AA^T)^T = AA^T$.'],
    ['If $A$ and $B$ are invertible, then $(AB)^{-1} = B^{-1}A^{-1}$.', true, '$(AB)(B^{-1}A^{-1}) = AIA^{-1} = I$.'],
    ['If $A^T = -A$ and $n$ is odd, then $\\det(A) = 0$.', true, '$\\det(A) = \\det(A^T) = (-1)^n\\det(A) = -\\det(A)$.'],
    ['If $A^T = A^{-1}$, then $\\det(A) = 1$.', false, '$\\det(A)^2 = 1$, so the determinant can also be $-1$, as for a reflection.'],
    ['$\\det(-A) = -\\det(A)$', false, '$\\det(-A) = (-1)^n\\det(A)$, so the sign does not change for even $n$.'],
    ['If two rows of $A$ are equal, then $\\det(A) = 0$.', true, 'Exchanging the equal rows changes the sign but not the matrix, so the determinant is 0.'],
    ['If $A^k$ is the zero matrix for some positive integer $k$, then $\\det(A) = 0$.', true, '$\\det(A)^k = 0$.'],
    ['$(A + B)^2 = A^2 + 2AB + B^2$', false, 'The middle terms are $AB + BA$, and matrices need not commute.'],
    ['If $\\det(A) = 0$, then some row of $A$ is a zero row.', false, 'All entries equal to 1 also gives determinant 0.'],
  ],
})

/* ── LU decomposition ── */
const luMake = (r) => {
  const L = [[1, 0, 0], [r.pick([-3, -2, -1, 1, 2, 3, 4]), 1, 0], [r.pick([-3, -2, -1, 1, 2, 3, 4]), r.pick([-3, -2, -1, 2, 3, 4]), 1]]
  const U = [[r.pick([1, 2, 3, -1, 4]), r.int(-3, 4), r.int(-3, 4)], [0, r.pick([1, 2, 3, -1, -2, 4]), r.pick([-3, -2, -1, 1, 2, 3])], [0, 0, r.pick([1, 2, 3, -1, -2, 4, 5])]]
  return { L, U, P: mm(L, U) }
}
/** Elimination without row exchanges, straight from P. */
const luOf = (P) => { const U = P.map((x) => [...x]); const L = eye(3); for (let c = 0; c < 3; c++) for (let i = c + 1; i < 3; i++) { L[i][c] = U[i][c] / U[c][c]; for (let j = 0; j < 3; j++) U[i][j] -= L[i][c] * U[c][j] } return { L, U } }
const Lsym = [['1', 0, 0], ['l_{21}', '1', 0], ['l_{31}', 'l_{32}', '1']]
const Usym = [['u_{11}', 'u_{12}', 'u_{13}'], [0, 'u_{22}', 'u_{23}'], [0, 0, 'u_{33}']]
F({
  id: 'la-lu-entry', s: 'la', tp: 'decomp', m: 2, w: 0.7, tpl: 'la.lu', tags: ['lu-decomposition', 'gaussian-elimination', 'triangular-matrix'], basis: ['cse-2022-cs-35', 'cse-2025-2-cs-34', 'cse-2015-1-cs-18'],
  gen(r) {
    const { L, U, P } = luMake(r)
    const crout = r.bool(0.35)
    if (P.flat().filter((x) => !x).length > 1) return this.gen(r)
    const l32 = L[2][1]
    const [d1, d2, d3] = [U[0][0], U[1][1], U[2][2]]
    const steps = [['First column', `$l_{21} = \\frac{${P[1][0]}}{${P[0][0]}} = ${L[1][0]}$ and $l_{31} = \\frac{${P[2][0]}}{${P[0][0]}} = ${L[2][0]}$ are the multipliers that clear column 1.`],
      ['Second row of U', `$R_2 - ${par(L[1][0])}R_1 = (0, ${U[1][1]}, ${U[1][2]})$, so $u_{22} = ${d2}$ and $u_{23} = ${U[1][2]}$.`],
      ['Third row', `$R_3 - ${par(L[2][0])}R_1 = (0, ${P[2][1] - L[2][0] * P[0][1]}, ${P[2][2] - L[2][0] * P[0][2]})$. Clearing column 2 needs $l_{32} = \\frac{${l32 * d2}}{${d2}} = ${l32}$, and then $u_{33} = ${P[2][2] - L[2][0] * P[0][2]} - ${par(l32)} \\times ${par(U[1][2])} = ${d3}$.`]]
    if (crout) {
      const ask = r.pick([['l_{33}', d3], ['l_{22} + l_{33}', d2 + d3], ['l_{32}', l32 * d2], ['l_{32} + l_{33}', l32 * d2 + d3]])
      return {
        t: `The matrix${D(`P = ${mat(P)}`)}is written as $P = LU$, where $L$ is lower triangular with diagonal entries $l_{11}, l_{22}, l_{33}$ and $U$ is upper triangular with every diagonal entry equal to 1. The value of $${ask[0]}$ is ______.`, nat: ask[1],
        ap: 'Here the ones are on the diagonal of $U$, so the pivots go into $L$. Compare the entries of $P$ with those of $LU$, column by column.', con: ['LU decomposition', 'Pivots'],
        st: [['First column of L and first row of U', `Column 1 of $L$ is column 1 of $P$: $${P.map((x) => x[0]).join(', ')}$. Row 1 of $U$ is row 1 of $P$ divided by ${d1}: $1, ${P[0][1] ? frac(P[0][1], d1) : 0}, ${P[0][2] ? frac(P[0][2], d1) : 0}$.`],
          ['Second column of L', `$l_{22} = ${P[1][1]} - ${par(P[1][0])} \\times ${P[0][1] ? `\\left(${frac(P[0][1], d1)}\\right)` : 0} = ${d2}$ and $l_{32} = ${P[2][1]} - ${par(P[2][0])} \\times ${P[0][1] ? `\\left(${frac(P[0][1], d1)}\\right)` : 0} = ${l32 * d2}$. Then $u_{23} = ${frac(U[1][2], d2)}$.`],
          ['Last entry', `$l_{33} = ${P[2][2]} - l_{31}u_{13} - l_{32}u_{23} = ${P[2][2]} - ${par(L[2][0] * P[0][2])} - ${par(l32 * U[1][2])} = ${d3}$. So $${ask[0]} = ${ask[1]}$.`]],
        ver: `$l_{11}l_{22}l_{33} = ${par(d1)} \\times ${par(d2)} \\times ${par(d3)} = ${d1 * d2 * d3}$, which equals $\\det(P)$.`,
        chk: () => { const q = luOf(P); const [a, b, c] = [q.L[2][1] * q.U[1][1], q.U[1][1], det(P) / det([[P[0][0], P[0][1]], [P[1][0], P[1][1]]])]; return { 'l_{33}': c, 'l_{22} + l_{33}': b + c, 'l_{32}': a, 'l_{32} + l_{33}': a + c }[ask[0]] },
      }
    }
    const ask = r.pick([['l_{32}', l32], ['u_{33}', d3], ['l_{32} + u_{33}', l32 + d3], ['u_{22} + u_{33}', d2 + d3], ['l_{21} + l_{31} + l_{32}', L[1][0] + L[2][0] + l32]])
    return {
      t: `The matrix${D(`P = ${mat(P)}`)}is factored as $P = LU$, where${D(`L = ${mat(Lsym)}, \\quad U = ${mat(Usym)}.`)}The value of $${ask[0]}$ is ______.`, nat: ask[1],
      ap: 'Do Gaussian elimination without row exchanges. The multipliers go into $L$ and the final triangular matrix is $U$.', con: ['LU decomposition', 'Gaussian elimination'],
      st: [...steps, ['Answer', `$L = ${mat(L)}$ and $U = ${mat(U)}$, so $${ask[0]} = ${ask[1]}$.`]],
      ver: `$u_{11}u_{22}u_{33} = ${d1 * d2 * d3}$, which equals $\\det(P)$.`,
      pit: ['$l_{ij}$ is the multiplier that is subtracted: $R_i \\leftarrow R_i - l_{ij}R_j$. A common mistake is to store it with the opposite sign.'],
      chk: () => { const q = luOf(P); return { 'l_{32}': q.L[2][1], 'u_{33}': q.U[2][2], 'l_{32} + u_{33}': q.L[2][1] + q.U[2][2], 'u_{22} + u_{33}': q.U[1][1] + q.U[2][2], 'l_{21} + l_{31} + l_{32}': q.L[1][0] + q.L[2][0] + q.L[2][1] }[ask[0]] },
    }
  },
})
F({
  id: 'la-lu-solve', s: 'la', tp: 'decomp', m: 2, w: 0.6, lv: 3, tpl: 'la.lu', tags: ['lu-decomposition', 'linear-equations', 'back-substitution'], basis: ['cse-2022-cs-35', 'cse-2025-2-cs-34'],
  gen(r) {
    const { L, U, P } = luMake(r)
    const x = range(1, 3).map(() => r.int(-3, 4))
    const y = U.map((u) => sum(u.map((v, i) => v * x[i])))
    const b = L.map((l) => sum(l.map((v, i) => v * y[i])))
    if (P.flat().filter((v) => !v).length > 1 || y[2] === x[2] || !y[2]) return this.gen(r)
    const l = L[2][1]
    const u = U[2][2]
    const y3 = y[2]
    const row3 = P[2][2] - L[2][0] * P[0][2]
    const f = (a, bb, c) => `$l_{32} = ${a},\\ u_{33} = ${bb},\\ y_3 = ${c}$`
    const w = [
      [f(-l, u, y3), `The sign of $l_{32}$ is wrong: with ${-l} the product $LU$ does not give the entry ${P[2][1]} in row 3, column 2.`],
      [f(l, row3, y3), `$u_{33} = ${row3}$ forgets to subtract $l_{32}u_{23}$.`],
      [f(l, u, x[2]), `${x[2]} is $x_3$, found by back substitution, not $y_3$.`],
      [f(-l, row3, y3), 'Both the sign of $l_{32}$ and the last elimination step are wrong.'],
      [f(l, u, b[2]), `${b[2]} is the right side before the forward substitution.`],
    ].filter((z) => z[0] !== f(l, u, y3))
    if (new Set(w.map((z) => z[0])).size < 3) return this.gen(r)
    const V = ['x_1', 'x_2', 'x_3']
    return {
      t: `The system of equations${eqs(P.map((p, i) => [lin(p, V), b[i]]))}is solved with the decomposition $LU$ of its coefficient matrix, where $L$ is lower triangular with ones on its diagonal and $U = (u_{ij})$ is upper triangular. First $Ly = b$ is solved, and then $Ux = y$, where $b$ is the vector of the right sides. Which one of the following is the correct combination of values?`,
      mcq: { c: [f(l, u, y3), 'These values come from elimination and forward substitution, and $LU$ gives back the coefficient matrix.'], w: r.shuffle(w) },
      ap: 'Eliminate to get $L$ and $U$, then solve $Ly = b$ from the top down.', con: ['LU decomposition', 'Forward substitution'],
      st: [['Column 1', `The multipliers are $l_{21} = ${L[1][0]}$ and $l_{31} = ${L[2][0]}$. The rows become $(0, ${U[1][1]}, ${U[1][2]})$ and $(0, ${l * U[1][1]}, ${row3})$.`], ['Column 2', `$l_{32} = \\frac{${l * U[1][1]}}{${U[1][1]}} = ${l}$ and $u_{33} = ${row3} - ${par(l)} \\times ${par(U[1][2])} = ${u}$.`], ['Forward substitution', `$y_1 = ${y[0]}$, $y_2 = ${b[1]} - ${par(L[1][0])} \\times ${par(y[0])} = ${y[1]}$, $y_3 = ${b[2]} - ${par(L[2][0])} \\times ${par(y[0])} - ${par(l)} \\times ${par(y[1])} = ${y3}$.`]],
      ver: `Back substitution gives $x_3 = \\frac{${y3}}{${u}} = ${x[2]}$, $x_2 = ${x[1]}$, $x_1 = ${x[0]}$, and these values satisfy all three equations.`,
      chk: () => { const q = luOf(P); const z = []; q.L.forEach((row, i) => z.push(b[i] - sum(z.map((v, j) => row[j] * v)))); return near(q.L[2][1], l) && near(q.U[2][2], u) && near(z[2], y3) },
    }
  },
})
pool({
  id: 'la-pool-lu', s: 'la', tp: 'decomp', m: 2, w: 0.5, tpl: 'la.lu', tags: ['lu-decomposition', 'triangular-matrix', 'invertibility'], basis: ['cse-2025-2-cs-34', 'cse-2015-1-cs-18'],
  stem: 'Suppose that a real $n \\times n$ matrix $P$ has a decomposition $P = LU$, where $L$ is lower triangular with every diagonal entry equal to 1 and $U$ is upper triangular. Which of the following statements is/are always TRUE?',
  idea: 'Because $L$ has ones on its diagonal, $\\det(L) = 1$ and $L$ is always invertible. Everything about singularity is decided by the diagonal of $U$.',
  items: [
    ['$PX = Q$ can be solved by solving $LY = Q$ first and then $UX = Y$.', true, '$LUX = LY = Q$, so an $X$ found in this way solves the system.'],
    ['$PX = Q$ can be solved by solving $UY = Q$ first and then $LX = Y$.', false, 'This solves $ULX = Q$, and $UL$ is in general different from $LU$.'],
    ['$\\det(P)$ is the product of the diagonal entries of $U$.', true, '$\\det(P) = \\det(L)\\det(U)$ and $\\det(L) = 1$.'],
    ['If $P$ is singular, then at least one diagonal entry of $U$ is 0.', true, 'The product of these entries is $\\det(P) = 0$.'],
    ['If $P$ is singular, then $L$ is singular.', false, '$\\det(L) = 1$ always.'],
    ['If $P$ is symmetric, then $U = L^T$.', false, 'The diagonal of $U$ holds the pivots, which need not be 1. For example $P = 2I$ gives $L = I$ and $U = 2I$.'],
    ['The first row of $U$ equals the first row of $P$.', true, 'The first row of $L$ is $(1, 0, \\dots, 0)$.'],
    ['The first column of $L$ equals the first column of $P$.', false, 'The first column of $P$ is $u_{11}$ times the first column of $L$.'],
    ['The diagonal entries of $U$ are the eigenvalues of $P$.', false, 'They are the pivots. Their product is $\\det(P)$, but one by one they need not be eigenvalues.'],
    ['$P$ and $U$ have the same rank.', true, 'Multiplying by the invertible matrix $L$ does not change the rank.'],
    ['If $P$ is invertible, then $U$ is invertible.', true, '$\\det(U) = \\det(P) \\ne 0$.'],
    ['If $P$ is upper triangular, then $L = I$ and $U = P$ is a valid decomposition.', true, '$I$ is lower triangular with ones on its diagonal.'],
    ['If $P$ is invertible, then $P^{-1} = L^{-1}U^{-1}$.', false, 'The order is reversed: $P^{-1} = U^{-1}L^{-1}$.'],
    ['If $P$ is invertible, then $L$ and $U$ are uniquely determined.', true, 'If $LU = L_1U_1$, then $L_1^{-1}L = U_1U^{-1}$ is both lower triangular with unit diagonal and upper triangular, so it is $I$.'],
  ],
})

/* ── Vectors and linear independence ── */
F({
  id: 'la-vec-calc', s: 'la', tp: 'matrices', m: 1, w: 0.7, tpl: 'la.vec', tags: ['vectors', 'linear-independence', 'orthogonality'], basis: ['cse-2021-2-cs-37', 'cse-2017-1-cs-30', 'cse-2014-3-cs-5'],
  gen(r) {
    const form = r.pick(['orth', 'dep', 'norm', 'span'])
    if (form === 'orth') {
      const n = 3 + r.int(0, 1)
      const u = range(1, n).map(() => r.pick([-3, -2, -1, 1, 2, 3, 4, 5]))
      const w = range(1, n).map(() => r.pick([-3, -2, -1, 1, 2, 3, 4]))
      const i = r.int(0, n - 1)
      const rest = sum(u.map((x, q) => (q === i ? 0 : x * w[q])))
      if (rest % u[i]) return this.gen(r)
      const k = -rest / u[i]
      const show = w.map((x, q) => (q === i ? 'k' : x))
      return {
        t: `The vectors $${col(u)}$ and $${col(show)}$ are orthogonal. The value of $k$ is ______.`, nat: k, ap: 'Two vectors are orthogonal exactly when their dot product is 0. This is one linear equation in $k$.', con: ['Dot product', 'Orthogonal vectors'],
        st: [['Dot product', `$${u.map((x, q) => `${par(x)} \\times ${q === i ? 'k' : par(w[q])}`).join(' + ')} = 0$.`], ['Simplify', `$${poly([u[i], rest], 'k')} = 0$.`], ['Solve', `$k = ${k}$.`]], chk: () => range(-80, 80).find((q) => sum(u.map((x, z) => x * (z === i ? q : w[z]))) === 0),
      }
    }
    if (form === 'dep') {
      const [u, v] = [range(1, 3).map(() => r.int(-2, 4)), range(1, 3).map(() => r.int(-2, 4))]
      const [a, b] = [r.pick([1, 2, -1]), r.pick([1, 2, -1, 3])]
      const w = u.map((x, i) => a * x + b * v[i])
      const i = r.int(0, 2)
      const rest = [0, 1, 2].filter((q) => q !== i)
      const c = u[rest[0]] * v[rest[1]] - u[rest[1]] * v[rest[0]]
      if (!c) return this.gen(r)
      const show = w.map((x, q) => (q === i ? 'k' : x))
      return {
        t: `The vectors $${col(u)}$, $${col(v)}$ and $${col(show)}$ are linearly dependent. The value of $k$ is ______.`, nat: w[i], ap: 'Three vectors with three entries are dependent exactly when the matrix with these columns has determinant 0.', con: ['Linear dependence', 'Determinant'],
        st: [['Condition', `The first two vectors are not multiples of each other. So the third must be a combination $\\alpha u + \\beta v$ of them.`], ['Use the two known entries', `Entries ${rest[0] + 1} and ${rest[1] + 1} give $${lin([u[rest[0]], v[rest[0]]], ['\\alpha', '\\beta'])} = ${w[rest[0]]}$ and $${lin([u[rest[1]], v[rest[1]]], ['\\alpha', '\\beta'])} = ${w[rest[1]]}$, so $\\alpha = ${a}$ and $\\beta = ${b}$.`], ['Find k', `$k = ${par(a)} \\times ${par(u[i])} + ${par(b)} \\times ${par(v[i])} = ${w[i]}$.`]],
        chk: () => range(-60, 60).find((q) => det([u, v, w.map((x, z) => (z === i ? q : x))]) === 0),
      }
    }
    if (form === 'norm') {
      const [p, q] = [r.int(2, 7), r.int(2, 7)]
      const d = r.int(-p * q + 1, p * q - 1)
      const [a, b] = [r.int(1, 3), r.pick([-3, -2, -1, 1, 2])]
      const orth = r.bool(0.3)
      const e = orth ? 0 : d
      const v = a * a * p * p + 2 * a * b * e + b * b * q * q
      return {
        t: `Let $u$ and $v$ be real vectors with $\\lVert u \\rVert = ${p}$, $\\lVert v \\rVert = ${q}$ and ${orth ? '$u$ orthogonal to $v$' : `$u^Tv = ${e}$`}. The value of $\\lVert ${lin([a, b], ['u', 'v'])} \\rVert^2$ is ______.`, nat: v, ap: 'Expand the squared length as a dot product of the vector with itself.', con: ['Dot product', 'Norm'],
        st: [['Expand', `$\\lVert ${lin([a, b], ['u', 'v'])} \\rVert^2 = ${a * a}\\lVert u \\rVert^2 ${sgn(2 * a * b)}u^Tv + ${b * b}\\lVert v \\rVert^2$.`], ['Put in the values', `$${a * a} \\times ${p * p} ${sgn(2 * a * b)} \\times ${par(e)} + ${b * b} \\times ${q * q}$${orth ? ', because the dot product of orthogonal vectors is 0' : ''}.`], ['Add', `$${a * a * p * p} ${sgn(2 * a * b * e)} + ${b * b * q * q} = ${v}$.`]],
        chk: () => { const [x, y] = [[p, 0], [e / p, Math.sqrt(q * q - (e / p) ** 2)]]; return (a * x[0] + b * y[0]) ** 2 + (b * y[1]) ** 2 },
      }
    }
    const n = 4
    const base = range(1, r.int(2, 3)).map(() => range(1, n).map(() => r.int(-1, 3)))
    const comb = [r.pick([1, 2]), r.pick([1, -1])]
    const vs = [...base, base[0].map((x, i) => comb[0] * x + comb[1] * base[1][i])]
    if (vs.length < 4) vs.push(base[0].map((x, i) => x - comb[1] * 2 * base[1][i]))
    const k = base.length
    if (rank(base) < k) return this.gen(r)
    return {
      t: `The maximum number of linearly independent vectors that can be chosen from the vectors $${vs.map((x) => `(${x.join(', ')})`).join('$, $')}$ is ______.`, nat: k, ap: 'The largest number of linearly independent vectors among them is the rank of the matrix with these rows.', con: ['Linear independence', 'Rank'],
      st: [['Look for dependences', `Call the vectors $v_1, \\dots, v_4$. ${k === 3 ? `$v_4 = ${lin(comb, ['v_1', 'v_2'])}$.` : `$v_3 = ${lin(comb, ['v_1', 'v_2'])}$ and $v_4 = ${lin([1, -2 * comb[1]], ['v_1', 'v_2'])}$.`}`], ['Independent vectors', k === 3 ? 'Row reduction of $v_1, v_2, v_3$ gives three non-zero rows, so they are linearly independent.' : '$v_1$ and $v_2$ are not multiples of each other, so they are linearly independent.'], ['Answer', `The matrix with these rows has rank ${k}, so at most **${k}** of the vectors can be linearly independent.`]], chk: () => rank(tp(vs)),
    }
  },
})
pool({
  id: 'la-pool-subspace', s: 'la', tp: 'matrices', m: 2, w: 0.6, tpl: 'la.vec', tags: ['linear-independence', 'vectors', 'homogeneous-system'], basis: ['cse-2017-1-cs-30', 'cse-2014-3-cs-5', 'cse-2021-2-cs-37'],
  idea: 'Vectors are linearly dependent exactly when the homogeneous system with these vectors as columns has a non-zero solution.',
  items: [
    ['A set of 4 vectors in $\\mathbb{R}^3$ is always linearly dependent.', true, 'With the vectors as columns, the homogeneous system has 3 equations and 4 unknowns, so it has a non-zero solution.'],
    ['A set of 3 vectors in $\\mathbb{R}^4$ is always linearly independent.', false, 'The three vectors may be multiples of one vector.'],
    ['A set of vectors that contains the zero vector is linearly dependent.', true, 'The coefficient of the zero vector can be 1 and all the others 0.'],
    ['If $u$ and $v$ are linearly independent, then $u + v$ and $u - v$ are linearly independent.', true, '$\\alpha(u + v) + \\beta(u - v) = 0$ gives $\\alpha + \\beta = 0$ and $\\alpha - \\beta = 0$, so $\\alpha = \\beta = 0$.'],
    ['If $u, v, w$ are linearly independent, then $u - v,\\ v - w,\\ w - u$ are linearly independent.', false, 'The sum of the three differences is 0.'],
    ['If every two of the vectors $u, v, w$ are linearly independent, then $u, v, w$ are linearly independent.', false, '$(1, 0)$, $(0, 1)$ and $(1, 1)$ are pairwise independent, but the third is the sum of the first two.'],
    ['If $u, v, w$ are linearly dependent, then each of them is a linear combination of the other two.', false, 'For $u = (1, 0)$, $v = (2, 0)$ and $w = (0, 1)$, the vector $w$ is not a combination of $u$ and $v$.'],
    ['Every subset with at least one vector of a linearly independent set of vectors is linearly independent.', true, 'A dependence of the subset is also a dependence of the whole set, with coefficient 0 for the other vectors.'],
    ['The columns of an $n \\times n$ real matrix $A$ are linearly independent if and only if $\\det(A) \\ne 0$.', true, 'Both conditions say that $Ax = 0$ has only the zero solution.'],
    ['If the rows of a square matrix are linearly independent, then its columns are also linearly independent.', true, 'A matrix and its transpose have the same determinant.'],
    ['For every matrix with more columns than rows, the rows are linearly independent.', false, 'Two rows can be equal, whatever the number of columns.'],
    ['If $x_1$ and $x_2$ are solutions of $Ax = 0$, then $3x_1 - 2x_2$ is also a solution.', true, '$A(3x_1 - 2x_2) = 3Ax_1 - 2Ax_2 = 0$.'],
    ['If $x_1$ and $x_2$ are solutions of $Ax = b$ with $b \\ne 0$, then $x_1 + x_2$ is also a solution.', false, '$A(x_1 + x_2) = 2b$, which is not $b$ because $b \\ne 0$.'],
    ['If $x_1$ and $x_2$ are solutions of $Ax = b$, then $x_1 - x_2$ is a solution of $Ax = 0$.', true, '$A(x_1 - x_2) = b - b = 0$.'],
    ['Any set of non-zero real vectors with $u^Tv = 0$ for every two different vectors $u$ and $v$ in it is linearly independent.', true, 'Taking the dot product of a dependence with each vector shows that all coefficients are 0.'],
    ['If $u$ and $v$ are linearly independent vectors in $\\mathbb{R}^n$, then $u^Tv = 0$.', false, '$(1, 0)$ and $(1, 1)$ are independent, but their dot product is 1.'],
  ],
})
