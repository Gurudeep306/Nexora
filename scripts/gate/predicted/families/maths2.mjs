/* Calculus and Probability: predicted question families. */
import { F, R, tbl, frac, range, sum, C, fact, fx, rawFig, T } from '../lib.mjs'

/* ── Shared helpers ── */
const D = (x) => '\n\n$$' + x + '$$\n\n'
/** An integer key when the value is whole, else a rounded one. */
const nt = (v, d = 2) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : { v, dp: d })
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b))
const par = (v) => (v < 0 ? `(${v})` : `${v}`)
const sgnp = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`)
const co = (c) => (c === 1 ? '' : c === -1 ? '-' : `${c}`)
/** Coefficients, highest power first, as LaTeX. */
const poly = (cs, x = 'x') => {
  const n = cs.length - 1
  let o = ''
  cs.forEach((c, i) => {
    if (!c) return
    const p = n - i
    const v = p === 0 ? '' : p === 1 ? x : `${x}^{${p}}`
    const a = Math.abs(c)
    const b = v ? `${a === 1 ? '' : fx(a, 3)}${v}` : fx(a, 3)
    o += o ? ` ${c < 0 ? '-' : '+'} ${b}` : `${c < 0 ? '-' : ''}${b}`
  })
  return o || '0'
}
/** A power, dropping the exponents 0 and 1. */
const pz = (b, e) => (e === 0 ? '' : e === 1 ? b : `${b}^{${e}}`)
const pv = (cs, x) => cs.reduce((a, c) => a * x + c, 0)
/** (x - a) as LaTeX, without "x - 0" or "x - -2". */
const xm = (a, b = true) => (a === 0 ? 'x' : b ? `(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})` : `x ${a < 0 ? '+' : '-'} ${Math.abs(a)}`)
/** Simpson's rule, used only by the checks. */
const quad = (f, a, b, n = 4000) => {
  const h = (b - a) / n
  let t = f(a) + f(b)
  for (let i = 1; i < n; i++) t += (i % 2 ? 4 : 2) * f(a + i * h)
  return (t * h) / 3
}
/** The limit of g at 0 by Richardson extrapolation. */
const lim0 = (g, h = 0.01) => { const m = (x) => (g(x) + g(-x)) / 2; const e = (x) => (4 * m(x / 2) - m(x)) / 3; return (16 * e(h / 2) - e(h)) / 15 }
/** One-sided slopes. */
const slope = (f, x, s, h = 1e-6) => (f(x + s * h) - f(x)) / (s * h)
const tuples = (xs, n) => (n === 0 ? [[]] : tuples(xs, n - 1).flatMap((t) => xs.map((x) => [...t, x])))
const perms = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])))
const pf = (p, q) => `$${frac(p, q)}$`
/** An MCQ of fractions [p, q, reason], keeping wrong values that differ. */
const mcqF = (c, w) => {
  const seen = [c[0] / c[1]]
  const out = []
  for (const [p, q, why] of w) {
    const v = p / q
    if (!(v > 0 && v < 1) || seen.some((x) => Math.abs(x - v) < 1e-9)) continue
    seen.push(v)
    out.push([pf(p, q), why])
  }
  return out.length < 3 ? null : { c: [pf(c[0], c[1]), c[2]], w: out }
}

/** m(p e^c + q)/d as LaTeX. */
const eForm = (m, p, c, q, d) => {
  if (p === 0) return `$${frac(m * q, d)}$`
  const g = c === 1 ? 'e' : `e^{${c}}`
  const f0 = frac(m * p, d)
  if (!q) return `$${f0 === '1' ? '' : f0 === '-1' ? '-' : f0}${g}$`
  const inner = p < 0 && q > 0 ? `${q} - ${co(-p)}${g}` : `${co(p)}${g} ${sgnp(q)}`
  const f = frac(m, d)
  return f === '1' ? `$${inner}$` : `$${f}\\left(${inner}\\right)$`
}
/** Options for m((k - 1)e^k + 1)/k^2, the value of the integrals of m x^(k-1) ln x on [1, e] and m x e^(kx) on [0, 1]. */
const eMcq = (m, k, why) => {
  const all = [[k - 1, 1, why], [k + 1, -1, 'The sign of the second term of the integration by parts is wrong.'], [k - 1, 0, 'The value at the lower limit is left out.'], [k - 1, -1, 'The value at the lower limit is added instead of subtracted.'], [k, -1, 'The remaining integral after the boundary term is not worked out correctly.']]
  const [c, ...w] = all.map(([p, q, y]) => [eForm(m, p, k, q, k * k), y])
  return { c, w: w.filter((x) => x[0] !== '$0$') }
}

/* ═════════════════════════ Calculus ═════════════════════════ */
const ODD = [
  [R`x^3\cos x`, (x) => x ** 3 * Math.cos(x)], [R`x\cos^2 x`, (x) => x * Math.cos(x) ** 2], [R`\sin^3 x`, (x) => Math.sin(x) ** 3],
  [R`\frac{x^3}{1 + x^2}`, (x) => x ** 3 / (1 + x * x)], [R`x\,e^{-x^2}`, (x) => x * Math.exp(-x * x)], [R`x^2\sin x`, (x) => x * x * Math.sin(x)], [R`x^5|x|`, (x) => x ** 5 * Math.abs(x)],
]
F({
  id: 'calc-int-sym', s: 'calc', tp: 'integration', m: 1, w: 1.4, tpl: 'calc.integral', tags: ['definite-integral', 'odd-function', 'symmetry'], basis: ['cse-2026-2-cs-17', 'cse-2014-3-cs-6', 'cse-2017-2-cs-10', 'cse-2025-2-cs-2'],
  gen(r) {
    const a = r.int(1, 3)
    const v = r.pick(['mix', 'mix', 'pair', 'abs'])
    if (v === 'mix') {
      const [h, g] = r.pick(ODD)
      const [m, q, s] = [r.pick([1, 2, 3, 5, 7]), r.int(1, 4), r.int(1, 6)]
      const key = 2 * (q * a ** 3 + s * a)
      return {
        t: `The value of the integral${D(R`\int_{-${a}}^{${a}} \left(${co(m)}${h} + ${3 * q}x^2 + ${s}\right) dx`)}is ______.`,
        nat: key,
        ap: 'The interval is symmetric about 0. Split the integrand into an odd part, which integrates to 0, and an even part, which gives twice the integral over the right half.',
        con: ['Odd and even functions', 'Definite integral'],
        st: [['Find the odd part', `Let $g(x) = ${co(m)}${h}$. Replacing $x$ by $-x$ gives $g(-x) = -g(x)$, so $g$ is odd and $\\int_{-${a}}^{${a}} g(x)\\,dx = 0$.`],
          ['Use the even part', `$$\\int_{-${a}}^{${a}} (${3 * q}x^2 + ${s})\\,dx = 2\\int_0^{${a}} (${3 * q}x^2 + ${s})\\,dx$$`],
          ['Integrate', `$$2\\left[${co(q)}x^3 + ${co(s)}x\\right]_0^{${a}} = 2(${q * a ** 3} + ${s * a}) = ${key}$$`]],
        pit: ['Do not try to integrate the odd term. Its value is not needed, and finding an antiderivative wastes time.'],
        chk: () => quad((x) => m * g(x) + 3 * q * x * x + s, -a, a),
      }
    }
    if (v === 'pair') {
      const [q, s] = [r.int(1, 4), r.int(1, 7)]
      const key = q * a ** 3 + s * a
      const f = r.pick(['f', 'g', 'h'])
      return {
        t: `Let $${f}: \\mathbb{R} \\to \\mathbb{R}$ be a continuous function such that${D(`${f}(x) + ${f}(-x) = ${3 * q}x^2 + ${s}`)}for every real $x$. The value of $\\displaystyle\\int_{-${a}}^{${a}} ${f}(x)\\,dx$ is ______.`,
        nat: key,
        ap: 'Substitute $x \\to -x$ in the integral. The two forms of the same integral add up to the integral of the given sum.',
        con: ['Substitution in a definite integral', 'Even part of a function'],
        st: [['Write the integral in two ways', `Let $I = \\int_{-${a}}^{${a}} ${f}(x)\\,dx$. Substituting $x \\to -x$ gives $I = \\int_{-${a}}^{${a}} ${f}(-x)\\,dx$ as well.`],
          ['Add them', `$$2I = \\int_{-${a}}^{${a}} (${3 * q}x^2 + ${s})\\,dx = 2\\int_0^{${a}} (${3 * q}x^2 + ${s})\\,dx$$`],
          ['Integrate', `$$I = \\left[${co(q)}x^3 + ${co(s)}x\\right]_0^{${a}} = ${q * a ** 3} + ${s * a} = ${key}$$`]],
        pit: [`Forgetting to divide by 2 gives ${2 * key}.`],
        ver: `Take $${f}(x) = \\frac{${3 * q}x^2 + ${s}}{2} + x$, which satisfies the condition. The term $x$ is odd and adds nothing, and the rest gives ${key}.`,
        chk: () => quad((x) => (3 * q * x * x + s) / 2 + 5 * Math.sin(x) + x, -a, a),
      }
    }
    const c = r.pick([-1, 1, 2])
    const lo = c - r.int(1, 4)
    const hi = c + r.int(1, 5)
    const m = r.pick([2, 4, 6])
    const [L, U] = [c - lo, hi - c]
    const key = (m * (L * L + U * U)) / 2
    return {
      t: `The value of $\\displaystyle\\int_{${lo}}^{${hi}} ${m}\\,|${xm(c, false)}|\\,dx$ is ______.`,
      nat: key,
      ap: 'The absolute value changes its formula where its argument is 0. Split the integral there, or read it as the area of two triangles.',
      con: ['Integral of |x - c|', 'Area of a triangle'],
      st: [['Split at the corner', `$|${xm(c, false)}|$ is 0 at $x = ${c}$, which is inside $[${lo}, ${hi}]$. The graph is a V with its corner there.`],
        ['Left triangle', `Base ${L}, height ${L}: area $\\frac{${L}^2}{2} = ${fx((L * L) / 2)}$.`],
        ['Right triangle', `Base ${U}, height ${U}: area $\\frac{${U}^2}{2} = ${fx((U * U) / 2)}$.`],
        ['Combine', `$${m}(${fx((L * L) / 2)} + ${fx((U * U) / 2)}) = ${key}$`]],
      pit: [`Integrating $${xm(c, false)}$ without the absolute value gives ${(m * (U * U - L * L)) / 2}, because the left part is counted as negative.`],
      chk: () => quad((x) => m * Math.abs(x - c), lo, c) + quad((x) => m * Math.abs(x - c), c, hi),
    }
  },
})
F({
  id: 'calc-int-king', s: 'calc', tp: 'integration', m: 2, w: 1.2, lv: 3, tpl: 'calc.integral', tags: ['definite-integral', 'symmetry', 'substitution'], basis: ['cse-2011-cs-31', 'cse-2014-3-cs-47', 'cse-2015-3-cs-45', 'cse-2018-cs-16'],
  gen(r) {
    const v = r.pick(['ratio', 'ratio', 'expo', 'xf', 'xsin'])
    if (v === 'ratio') {
      const lo = r.int(1, 4)
      const hi = lo + r.int(2, 7)
      const s = lo + hi
      const [g, f] = r.pick([[(u) => R`\sqrt{${u}}`, Math.sqrt], [(u) => R`\sqrt[3]{${u}}`, Math.cbrt], [(u) => R`\ln(1 + ${u})`, null], [(u) => (u === 'x' ? 'x^4' : `(${u})^4`), (x) => x ** 4]])
      const w = f ?? ((x) => Math.log(1 + x))
      const o = `${s} - x`
      const og = f ? g(o) : R`\ln(${s + 1} - x)`
      const [m, n] = r.pick([[1, 0], [2, 0], [3, 1], [5, 1], [4, 2], [5, 3]])
      const L = hi - lo
      const key = ((m + n) * L) / 2
      const num = n ? `${co(m)}${g('x')} + ${co(n)}${og}` : `${co(m)}${g('x')}`
      const den = `${g('x')} + ${og}`
      return {
        t: `The value of the integral${D(R`\int_{${lo}}^{${hi}} \frac{${num}}{${den}}\,dx`)}is ______.`,
        nat: nt(key, 1),
        ap: 'Replace $x$ by (lower limit + upper limit $- x$). The denominator stays the same, and the two forms of the integral add to something simple.',
        con: ['Reflection property of integrals', 'Definite integral'],
        st: [['Reflect the variable', `The limits add up to ${s}, and $\\int_a^b f(x)\\,dx = \\int_a^b f(a + b - x)\\,dx$. Under $x \\to ${s} - x$, the terms $${g('x')}$ and $${og}$ change places.`],
          ['Add the two forms', `Both integrals equal $I$ and have the same denominator, so ${D(R`2I = \int_{${lo}}^{${hi}} \frac{${m + n === 1 ? '' : m + n}\left(${den}\right)}{${den}}\,dx = \int_{${lo}}^{${hi}} ${m + n}\,dx`)}`],
          ['Finish', `$2I = ${m + n} \\times (${hi} - ${lo}) = ${(m + n) * L}$, so $I = ${fx(key)}$.`]],
        sc: `For this pattern the answer is (average of the two coefficients) × (length of the interval) $= ${fx((m + n) / 2)} \\times ${L}$.`,
        pit: [`The reflection works only because ${s} is the sum of the limits. Check this first.`],
        chk: () => quad((x) => (m * w(x) + n * w(s - x)) / (w(x) + w(s - x)), lo, hi),
      }
    }
    if (v === 'expo') {
      const [a, q, s, kk] = [r.int(1, 3), r.int(1, 4), r.int(1, 6), r.pick([1, 2, 3])]
      const key = q * a ** 3 + s * a
      const b = r.pick([['e', Math.E], ['2', 2], ['3', 3]])
      const ex = `${b[0]}^{${co(kk)}x}`
      return {
        t: `The value of the integral${D(R`\int_{-${a}}^{${a}} \frac{${3 * q}x^2 + ${s}}{1 + ${ex}}\,dx`)}is ______.`,
        nat: key,
        ap: 'Replace $x$ by $-x$ and add. The factors $\\frac{1}{1 + u}$ and $\\frac{1}{1 + 1/u}$ add up to 1.',
        con: ['Reflection property of integrals', 'Even function'],
        st: [['Replace $x$ by $-x$', `The numerator is even, and ${D(R`\frac{1}{1 + ${b[0]}^{-${co(kk)}x}} = \frac{${ex}}{1 + ${ex}}.`)} So $I = \\int_{-${a}}^{${a}} \\frac{(${3 * q}x^2 + ${s})\\,${ex}}{1 + ${ex}}\\,dx$ too.`],
          ['Add the two forms', `$$2I = \\int_{-${a}}^{${a}} (${3 * q}x^2 + ${s})\\,dx = 2\\int_0^{${a}} (${3 * q}x^2 + ${s})\\,dx$$`],
          ['Integrate', `$$I = \\left[${co(q)}x^3 + ${co(s)}x\\right]_0^{${a}} = ${key}$$`]],
        pit: [`The integral of the numerator over $[-${a}, ${a}]$ is ${2 * key}. The factor with the exponential halves it.`],
        chk: () => quad((x) => (3 * q * x * x + s) / (1 + b[1] ** (kk * x)), -a, a),
      }
    }
    if (v === 'xf') {
      const s = r.int(2, 9)
      const K = r.int(2, 12)
      const [m, n] = [r.int(1, 4), r.int(0, 5)]
      const key = (m * s * K) / 2 + n * K
      return {
        t: `A continuous function $f$ satisfies $f(x) = f(${s} - x)$ for all $x \\in [0, ${s}]$, and $\\displaystyle\\int_0^{${s}} f(x)\\,dx = ${K}$. The value of $\\displaystyle\\int_0^{${s}} ${n ? `(${co(m)}x + ${n})` : `${co(m)}x`}\\,f(x)\\,dx$ is ______.`,
        nat: nt(key, 1),
        ap: `The graph of $f$ is symmetric about $x = ${fx(s / 2)}$. Reflecting the variable turns $\\int x f(x)$ into an expression in $\\int f(x)$.`,
        con: ['Reflection property of integrals', 'Symmetric function'],
        st: [['Reflect the variable', `Let $J = \\int_0^{${s}} x f(x)\\,dx$. With $x \\to ${s} - x$, $J = \\int_0^{${s}} (${s} - x) f(${s} - x)\\,dx = \\int_0^{${s}} (${s} - x) f(x)\\,dx$.`],
          ['Add the two forms', `$2J = ${s}\\int_0^{${s}} f(x)\\,dx = ${s} \\times ${K} = ${s * K}$, so $J = ${fx((s * K) / 2)}$.`],
          ['Combine', n ? `$${co(m)}J + ${n} \\times ${K} = ${fx((m * s * K) / 2)} + ${n * K} = ${fx(key)}$` : `$${co(m)}J = ${fx(key)}$`]],
        sc: `Weight by symmetry: the average position is the centre ${fx(s / 2)}, so $\\int x f = ${fx(s / 2)} \\times ${K}$.`,
        pit: ['The product $x f(x)$ is not symmetric, even though $f$ is.'],
        chk: () => { const g = (x) => x * (s - x) + 1; const c = K / quad(g, 0, s); return quad((x) => (m * x + n) * c * g(x), 0, s) },
      }
    }
    const [m, n, p] = [r.int(1, 5), r.int(0, 6), r.pick([1, 3])]
    const base = p === 1 ? 2 : 4 / 3
    const key = ((m * Math.PI) / 2 + n) * base
    const sp = p === 1 ? R`\sin x` : R`\sin^3 x`
    return {
      t: `The value of the integral $\\displaystyle\\int_0^{\\pi} ${n ? `(${co(m)}x + ${n})` : `${co(m)}x`}\\,${sp}\\,dx$ is ______.`,
      nat: { v: key, dp: 2 },
      ap: `The factor $${sp}$ is unchanged by $x \\to \\pi - x$. The factor $x$ can then be replaced by its average value $\\pi/2$.`,
      con: ['Reflection property of integrals', 'Trigonometric integral'],
      st: [['Reflect the variable', `With $J = \\int_0^{\\pi} x\\,${sp}\\,dx$ and $x \\to \\pi - x$, we get $J = \\int_0^{\\pi} (\\pi - x)\\,${sp}\\,dx$. Adding, $J = \\frac{\\pi}{2}\\int_0^{\\pi} ${sp}\\,dx$.`],
        ['The basic integral', p === 1 ? `$\\int_0^{\\pi} \\sin x\\,dx = [-\\cos x]_0^{\\pi} = 2$` : `With $u = \\cos x$, $\\int_0^{\\pi} \\sin^3 x\\,dx = \\int_{-1}^{1} (1 - u^2)\\,du = 2 - \\frac{2}{3} = \\frac{4}{3}$.`],
        ['Combine', `$$\\left(\\frac{${co(m)}\\pi}{2}${n ? ` + ${n}` : ''}\\right) \\times ${p === 1 ? 2 : R`\frac{4}{3}`} = ${fx(key, 4)}$$`]],
      pit: ['Work in radians. A calculator in degree mode gives a wrong value for the limits.'],
      chk: () => quad((x) => (m * x + n) * Math.sin(x) ** p, 0, Math.PI),
    }
  },
})
F({
  id: 'calc-int-parts', s: 'calc', tp: 'integration', m: 1, w: 1.2, tpl: 'calc.integral', tags: ['integration-by-parts', 'definite-integral'], basis: ['cse-2023-cs-21', 'cse-2025-2-cs-2', 'cse-2024-2-cs-6', 'cse-2015-2-cs-26'],
  gen(r) {
    const v = r.pick(['fp', 'fp', 'fpp', 'log', 'exp'])
    const a = r.int(1, 5)
    if (v === 'fp') {
      const [fa, K, m] = [r.int(1, 9), r.int(1, 9), r.pick([1, 1, 2, 3])]
      const given = r.bool()
      const J = a * fa - K
      const key = given ? m * J : K
      const pre = `Let $f$ be a function with a continuous derivative on $[0, ${a}]$ and $f(${a}) = ${fa}$.`
      return {
        t: given ? `${pre} If $\\displaystyle\\int_0^{${a}} f(x)\\,dx = ${K}$, then the value of $\\displaystyle\\int_0^{${a}} ${co(m)}x f'(x)\\,dx$ is ______.` : `${pre} If $\\displaystyle\\int_0^{${a}} x f'(x)\\,dx = ${J}$, then the value of $\\displaystyle\\int_0^{${a}} f(x)\\,dx$ is ______.`,
        nat: key,
        ap: "Integrate $x f'(x)$ by parts: the derivative of $x$ is 1, and the integral of $f'$ is $f$ itself, so the formula of $f$ is not needed.",
        con: ['Integration by parts'],
        st: [['Integrate by parts', `$$\\int_0^{${a}} x f'(x)\\,dx = \\left[x f(x)\\right]_0^{${a}} - \\int_0^{${a}} f(x)\\,dx$$`],
          ['The boundary term', `$${a} \\cdot f(${a}) - 0 \\cdot f(0) = ${a} \\times ${fa} = ${a * fa}$. The value of $f(0)$ does not matter.`],
          ['Solve', given ? `$${a * fa} - ${K} = ${J}$${m > 1 ? `, and multiplying by ${m} gives ${key}` : ''}.` : `$${a * fa} - \\int_0^{${a}} f(x)\\,dx = ${J}$, so the integral of $f$ is $${a * fa} - ${par(J)} = ${K}$.`]],
        pit: ['The sign of the second term is minus. A plus sign is the usual slip.'],
        chk: () => { const b = (2 * (fa * a - K)) / (a * a); const c0 = fa - b * a; return given ? quad((x) => m * x * b, 0, a) : quad((x) => c0 + b * x, 0, a) },
      }
    }
    if (v === 'fpp') {
      const [f0, fa, d] = [r.int(-4, 6), r.int(-3, 8), r.int(-3, 6)]
      const key = a * d - fa + f0
      return {
        t: `Let $f$ be a twice differentiable function on $[0, ${a}]$ with a continuous second derivative. If $f(0) = ${f0}$, $f(${a}) = ${fa}$ and $f'(${a}) = ${d}$, then the value of $\\displaystyle\\int_0^{${a}} x f''(x)\\,dx$ is ______.`,
        nat: key,
        ap: "Integrate by parts once. What remains is the integral of $f'$, which is just a difference of values of $f$.",
        con: ['Integration by parts', 'Fundamental theorem of calculus'],
        st: [['Integrate by parts', `$$\\int_0^{${a}} x f''(x)\\,dx = \\left[x f'(x)\\right]_0^{${a}} - \\int_0^{${a}} f'(x)\\,dx$$`],
          ['Evaluate both terms', `The first is $${a} \\times ${par(d)} = ${a * d}$. The second is $f(${a}) - f(0) = ${fa} - ${par(f0)} = ${fa - f0}$.`],
          ['Subtract', `$${a * d} - ${par(fa - f0)} = ${key}$`]],
        pit: ["$f'(0)$ is not given, and it is not needed: it is multiplied by 0."],
        chk: () => { const A = fa - f0; const q = (d * a - 2 * A) / a ** 3; const p = (3 * A - d * a) / (a * a); return quad((x) => x * (2 * p + 6 * q * x), 0, a) },
      }
    }
    if (v === 'log') {
      const n = r.int(0, 3)
      const m = r.pick([1, 2, 3, 4])
      const c = r.pick([['e', Math.E, 1], ['2', 2, 0], ['3', 3, 0], ['4', 4, 0]])
      const N = n + 1
      const key = m * ((c[1] ** N * Math.log(c[1])) / N - (c[1] ** N - 1) / (N * N))
      const mc = c[2] === 1
      return {
        t: `The value of $\\displaystyle\\int_1^{${c[0]}} ${co(m)}${n ? `x${n > 1 ? `^{${n}}` : ''}` : ''}\\ln x\\,dx$, where $\\ln$ is the natural logarithm, is${mc ? '' : ' ______.'}`,
        ...(mc ? { mcq: eMcq(m, N, `Integration by parts gives this value, about ${fx(key, 4)}.`) } : { nat: nt(key, 2) }),
        ap: 'Take $\\ln x$ as the part to differentiate, because its derivative $1/x$ simplifies the rest.',
        con: ['Integration by parts', 'Natural logarithm'],
        st: [['Integrate by parts', n ? `$$\\int x^{${n}} \\ln x\\,dx = \\frac{x^{${N}}}{${N}}\\ln x - \\int \\frac{x^{${N}}}{${N}} \\cdot \\frac{1}{x}\\,dx = \\frac{x^{${N}}}{${N}}\\ln x - \\frac{x^{${N}}}{${N * N}}$$` : `$$\\int \\ln x\\,dx = x\\ln x - \\int x \\cdot \\frac{1}{x}\\,dx = x \\ln x - x$$`],
          ['Put the limits', `At $x = ${c[0]}$ the value is ${fx((c[1] ** N * Math.log(c[1])) / N - c[1] ** N / (N * N), 4)}. At $x = 1$ it is ${fx(-1 / (N * N), 4)}, because $\\ln 1 = 0$.`],
          ['Subtract', `${m > 1 ? `$${m} \\times ` : '$'}(${fx((c[1] ** N * Math.log(c[1])) / N - c[1] ** N / (N * N), 4)} + ${fx(1 / (N * N), 4)}) = ${fx(key, 4)}$`]],
        pit: ['At the lower limit only the logarithm vanishes. The other term does not.'],
        chk: () => { const y = quad((x) => m * x ** n * Math.log(x), 1, c[1]); return mc ? near(y, (m * ((N - 1) * Math.exp(N) + 1)) / (N * N)) : y },
      }
    }
    const kk = r.pick([-3, -2, -1, 1, 2])
    const u = r.pick([1, 2])
    const m = r.pick([1, 2, 3, 4, 6])
    const E = (x) => (x / kk - 1 / (kk * kk)) * Math.exp(kk * x)
    const key = m * (E(u) - E(0))
    const mc = u === 1
    return {
      t: `The value of $\\displaystyle\\int_0^{${u}} ${co(m)}x\\,e^{${co(kk)}x}\\,dx$ is${mc ? '' : ' ______.'}`,
      ...(mc ? { mcq: eMcq(m, kk, `Integration by parts gives this value, about ${fx(key, 4)}.`) } : { nat: nt(key, 2) }),
      ap: 'Differentiate $x$ and integrate the exponential. One step of integration by parts removes the factor $x$.',
      con: ['Integration by parts', 'Exponential function'],
      st: [['Integrate by parts', `$$\\int x e^{${co(kk)}x}\\,dx = ${kk === 1 ? 'x e^{x} - e^{x}' : kk === -1 ? '-x e^{-x} - e^{-x}' : `${frac(1, kk)}\\,x e^{${kk}x} - \\frac{1}{${kk * kk}}\\,e^{${kk}x}`}$$`],
        ['Put the limits', `At $x = ${u}$: ${fx(E(u), 4)}. At $x = 0$: ${fx(E(0), 4)}.`],
        ['Subtract', `$${m > 1 ? `${m} \\times ` : ''}(${fx(E(u), 4)} - ${par(+fx(E(0), 4))}) = ${fx(key, 4)}$`]],
      pit: ['At $x = 0$ the exponential is 1, not 0, so the lower limit contributes.'],
      chk: () => { const y = quad((x) => m * x * Math.exp(kk * x), 0, u); return mc ? near(y, (m * ((kk - 1) * Math.exp(kk) + 1)) / (kk * kk)) : y },
    }
  },
})

/* ── Continuity and differentiability ── */
F({
  id: 'calc-cd-ab', s: 'calc', tp: 'limits', m: 2, w: 1.2, tpl: 'calc.contdiff', tags: ['continuity', 'differentiability', 'piecewise-functions'], basis: ['cse-2026-1-cs-22', 'cse-2014-1-cs-46', 'cse-2013-cs-22', 'cse-2025-1-cs-21'],
  gen(r) {
    const v = r.pick(['line', 'recip', 'exp', 'cont'])
    const cases = (l, lc, g, gc) => D(R`f(x) = \begin{cases} ${l}, & \text{if } ${lc} \\ ${g}, & \text{if } ${gc} \end{cases}`)
    const con = ['Continuity at a point', 'Differentiability at a point']
    const ap = 'Differentiable implies continuous. So two equations hold at the join: equal values and equal slopes. They fix the two unknowns.'
    let a, b, c, L, G, t, st
    if (v === 'line') {
      c = r.pick([-2, -1, 1, 2, 3])
      const [p, q] = [r.int(-5, 5), r.int(-6, 6)]
      a = 2 * c + p
      b = c * c + p * c + q - a * c
      L = (x) => x * x + p * x + q
      G = (x) => a * x + b
      t = cases(poly([1, p, q]), R`x \le ${c}`, 'ax + b', `x > ${c}`)
      st = [['Equal slopes', `The left derivative at $x = ${c}$ is $2(${c})${p ? ` ${p < 0 ? '-' : '+'} ${Math.abs(p)}` : ''} = ${a}$, and the right derivative is $a$. So $a = ${a}$.`],
        ['Equal values', `The left value is $${pv([1, p, q], c)}$, and the right limit is $${co(c)}a + b$. So $b = ${pv([1, p, q], c)} - ${par(a * c)} = ${b}$.`]]
    } else if (v === 'recip') {
      c = r.pick([1, 2])
      const m = r.pick(c === 1 ? [2, 4, 6, 8] : [16, 32, 48])
      a = -m / (2 * c ** 3)
      b = m / c - a * c * c
      L = (x) => a * x * x + b
      G = (x) => m / x
      t = cases('ax^2 + b', `x < ${c}`, R`\frac{${m}}{x}`, R`x \ge ${c}`)
      st = [['Equal slopes', `The left derivative at $x = ${c}$ is $2a(${c}) = ${2 * c}a$. The right derivative is $-\\frac{${m}}{x^2} = ${-m / (c * c)}$. So $a = ${a}$.`],
        ['Equal values', `$a(${c})^2 + b = \\frac{${m}}{${c}} = ${m / c}$, so $b = ${m / c} - ${par(a * c * c)} = ${b}$.`]]
    } else if (v === 'exp') {
      c = 0
      const [p, q, kk] = [r.pick([-6, -4, -2, 2, 4, 6, 8]), r.int(-5, 7), r.pick([1, 2])]
      a = p / kk
      b = q - a
      L = (x) => a * Math.exp(kk * x) + b
      G = (x) => x * x + p * x + q
      t = cases(`a\\,e^{${co(kk)}x} + b`, R`x \le 0`, poly([1, p, q]), 'x > 0')
      st = [['Equal slopes', `The left derivative at 0 is $${co(kk)}a\\,e^0 = ${co(kk)}a$, and the right derivative is $2(0) ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${p}$. So $a = ${a}$.`],
        ['Equal values', `The left value is $a + b$, and the right limit is ${q}. So $b = ${q} - ${par(a)} = ${b}$.`]]
    } else {
      c = 0
      const p = r.int(2, 9)
      const n = r.pick([1, 2, 3])
      a = p
      b = 2 * n * p
      const w = r.pick([[2, 'a + 2b'], [1, 'a + b'], [-1, 'b - a']])
      const key = w[0] === 2 ? a + 2 * b : w[0] === 1 ? a + b : b - a
      return {
        t: `The function $f$ defined by${D(R`f(x) = \begin{cases} \dfrac{\sin ${p}x}{x}, & \text{if } x < 0 \\ a, & \text{if } x = 0 \\ \dfrac{\sqrt{${n * n} + bx} - ${n}}{x}, & \text{if } x > 0 \end{cases}`)}is continuous at $x = 0$, where $a$ and $b$ are real constants. The value of $${w[1]}$ is ______.`,
        nat: key,
        ap: 'Continuity at 0 needs the left limit, the value and the right limit to be equal. Work out both limits.',
        con: ['Continuity at a point', 'Standard limits'],
        st: [['Left limit', `$\\lim_{x \\to 0^-} \\frac{\\sin ${p}x}{x} = ${p}$, so $a = ${p}$.`],
          ['Right limit', `Multiply and divide by $\\sqrt{${n * n} + bx} + ${n}$: ${D(R`\frac{bx}{x\left(\sqrt{${n * n} + bx} + ${n}\right)} \to \frac{b}{${2 * n}}`)}`],
          ['Match them', `$\\frac{b}{${2 * n}} = ${p}$ gives $b = ${b}$, and $${w[1]} = ${key}$.`]],
        pit: ['$\\frac{\\sin px}{x}$ tends to $p$, not to 1.'],
        chk: () => { const B = 2 * n * p; const rt = lim0((x) => (Math.sqrt(n * n + B * x) - n) / x, 1e-3); const lt = lim0((x) => Math.sin(p * x) / x); return near(rt, lt, 1e-5) ? Math.round(w[0] === 2 ? lt + 2 * B : w[0] === 1 ? lt + B : B - lt) : NaN },
      }
    }
    const ask = r.pick([['a + b', (x, y) => x + y], ['a - b', (x, y) => x - y], ['ab', (x, y) => x * y], ['a^2 + b^2', (x, y) => x * x + y * y]])
    const key = ask[1](a, b)
    return {
      t: `Let $a$ and $b$ be real constants, and let $f: \\mathbb{R} \\to \\mathbb{R}$ be defined as follows.${t}If $f$ is differentiable at $x = ${c}$, then the value of $${ask[0]}$ is ______.`,
      nat: key, ap, con,
      st: [...st, ['Answer', `$a = ${a}$ and $b = ${b}$, so $${ask[0]} = ${key}$.`]],
      pit: ['Equal slopes alone are not enough. If the values differ, the function jumps and is not differentiable.'],
      chk: () => (near(L(c), G(c)) && Math.abs(slope(L, c, -1) - slope(G, c, 1)) < 1e-3 ? key : NaN),
    }
  },
})
F({
  id: 'calc-cd-count', s: 'calc', tp: 'limits', m: 1, w: 1, tpl: 'calc.contdiff', tags: ['differentiability', 'absolute-value', 'continuity'], basis: ['cse-2026-2-cs-54', 'cse-2025-1-cs-21', 'cse-2024-1-cs-1'],
  gen(r) {
    const v = r.pick(['sum', 'prod', 'floor', 'xfloor'])
    if (v === 'floor' || v === 'xfloor') {
      const n = r.int(2, 5)
      if (v === 'floor') {
        const [p, m] = r.pick([[2, 1], [1, 2], [1, 3], [1, 4], [2, 2]])
        const top = m * n ** p
        const e = `${co(m)}x${p > 1 ? '^2' : ''}`
        return {
          t: `Let $\\lfloor y \\rfloor$ denote the greatest integer less than or equal to $y$. The number of points in the open interval $(0, ${n})$ at which the function $f(x) = \\lfloor ${e} \\rfloor$ is discontinuous is ______.`,
          nat: top - 1,
          ap: 'The floor function jumps exactly when its argument passes an integer. Count the integers that the argument reaches inside the interval.',
          con: ['Floor function', 'Jump discontinuity'],
          st: [['Range of the argument', `On $(0, ${n})$ the function $${e}$ is continuous and increasing, and it takes every value in $(0, ${top})$.`],
            ['Where the floor jumps', `$\\lfloor ${e} \\rfloor$ jumps at each $x$ with $${e} = 1, 2, \\dots, ${top - 1}$. Each value is reached at exactly one $x$.`],
            ['Count', `There are $${top} - 1 = ${top - 1}$ such points.`]],
          pit: ['The interval is open, so the end points are not counted.', ...(p > 1 ? [`The jumps are not only at integer $x$. That would give just ${n - 1}.`] : [])],
          chk: () => { let c = 0; for (let i = 1; i < 2000; i++) { const x = (i / m) ** (1 / p); if (x < n - 1e-9 && Math.floor(m * (x + 1e-7) ** p) !== Math.floor(m * (x - 1e-7) ** p)) c++ } return c },
        }
      }
      const z = r.pick([0, 0, 1, -1, 2])
      const lo = -r.int(3, 6)
      const hi = r.int(3, 6)
      const key = hi - lo - 1 - 1
      return {
        t: `Let $\\lfloor x \\rfloor$ denote the greatest integer less than or equal to $x$. The number of points in the open interval $(${lo}, ${hi})$ at which the function $f(x) = ${xm(z)}\\lfloor x \\rfloor$ is discontinuous is ______.`,
        nat: key,
        ap: 'The floor function jumps by 1 at every integer. The factor in front multiplies the jump, so check where that factor is 0.',
        con: ['Floor function', 'Jump discontinuity'],
        st: [['Possible points', `$\\lfloor x \\rfloor$ jumps at the integers. Inside $(${lo}, ${hi})$ they are ${lo + 1} to ${hi - 1}, that is ${key + 1} integers.`],
          ['Size of the jump', `At an integer $n$, the right limit minus the left limit is $${z ? `(n ${z < 0 ? '+' : '-'} ${Math.abs(z)})` : 'n'}(n - (n - 1)) = ${z ? `n ${z < 0 ? '+' : '-'} ${Math.abs(z)}` : 'n'}$.`],
          ['Exclude the zero', `The jump is 0 at $n = ${z}$, so $f$ is continuous there. The count is $${key + 1} - 1 = ${key}$.`]],
        pit: ['Counting every integer ignores the factor that vanishes at one of them.'],
        chk: () => { let c = 0; const f = (x) => (x - z) * Math.floor(x); for (let i = lo + 1; i < hi; i++) if (Math.abs(f(i + 1e-9) - f(i - 1e-9)) > 1e-3) c++; return c },
      }
    }
    const [p, q] = r.sample(range(-3, 5), 2).sort((x, y) => x - y)
    const qd = poly([1, -(p + q), p * q])
    if (v === 'sum') {
      const d = q - p
      const same = r.bool(0.6)
      const at = same ? r.pick([p, q]) : r.pick(range(-4, 6).filter((x) => x !== p && x !== q))
      const m = r.pick([d, d, d, d + 1, 1])
      const f = (x) => Math.abs((x - p) * (x - q)) - m * Math.abs(x - at)
      const key = same ? (m === d ? 1 : 2) : 3
      return {
        t: `The number of points at which the function $f: \\mathbb{R} \\to \\mathbb{R}$ given by${D(`f(x) = |${qd}| - ${co(m)}|${xm(at, false)}|`)}is NOT differentiable is ______.`,
        nat: key,
        ap: 'An absolute value can lose differentiability only where its argument is 0. At each such point compare the jumps in the slope of the two terms.',
        con: ['Corner points', 'One-sided derivatives'],
        st: [['Candidate points', `$${qd} = ${xm(p)}${xm(q)}$, so the first term has corners at $x = ${p}$ and $x = ${q}$. The second term has a corner at $x = ${at}$.`],
          ['Jump of the slope', `At each root the slope of the first term jumps from $-${d}$ to $+${d}$, a change of ${2 * d}. The slope of the second term, with its minus sign, changes by $-${2 * m}$ at $x = ${at}$.`],
          ['Compare', same ? (m === d ? `Both corners meet at $x = ${at}$ and the changes ${2 * d} and $-${2 * m}$ cancel. $f$ is differentiable there. Only $x = ${at === p ? q : p}$ remains.` : `At $x = ${at}$ the total change is $${2 * d} - ${2 * m} = ${2 * (d - m)} \\ne 0$, so the corner stays. The other root is a corner too.`) : `The three points are different, so no corner can cancel another.`],
          ['Count', `$f$ is not differentiable at ${key} point${key > 1 ? 's' : ''}.`]],
        pit: ['A sum or difference of two non-differentiable functions can be differentiable. Check the points where the corners meet.'],
        chk: () => [...new Set([p, q, at])].filter((x) => Math.abs(slope(f, x, 1) - slope(f, x, -1)) > 1e-3).length,
      }
    }
    const z = r.pick([p, q, r.int(6, 8)])
    const extra = r.pick(range(-6, -4))
    const roots = r.bool() ? [p, q] : [extra, p, q]
    const f = (x) => (x - z) * Math.abs(roots.reduce((a, t) => a * (x - t), 1))
    const key = roots.filter((t) => t !== z).length
    return {
      t: `The number of points at which the function $f: \\mathbb{R} \\to \\mathbb{R}$ given by${D(`f(x) = ${xm(z)}\\,|${roots.map((t) => xm(t)).join('')}|`)}is NOT differentiable is ______.`,
      nat: key,
      ap: 'Near a simple root $c$ of the expression inside the bars, $f$ behaves like $h(x)|x - c|$. That is differentiable at $c$ exactly when $h(c) = 0$.',
      con: ['Corner points', 'One-sided derivatives'],
      st: [['Candidate points', `The expression inside the bars is 0 at $x = ${roots.join(', ')}$. Everywhere else $f$ is a polynomial locally, so it is differentiable.`],
        ['Test each point', `The factor outside is 0 only at $x = ${z}$. ${roots.includes(z) ? `At $x = ${z}$, $f$ behaves like a constant times $${xm(z)}|${xm(z, false)}|$, whose slope is 0 from both sides. So $f$ is differentiable there.` : 'This is not one of the candidate points, so it removes no corner.'}`],
        ['Count', `A corner remains at ${roots.filter((t) => t !== z).map((t) => `$x = ${t}$`).join(', ')}: ${key} point${key > 1 ? 's' : ''}.`]],
      pit: ['$x|x|$ is differentiable at 0, although $|x|$ is not.'],
      chk: () => roots.filter((x) => Math.abs(slope(f, x, 1) - slope(f, x, -1)) > 1e-3).length,
    }
  },
})
F({
  id: 'calc-cd-msq', s: 'calc', tp: 'limits', m: 2, w: 0.9, tpl: 'calc.contdiff', tags: ['continuity', 'differentiability', 'derivative'], basis: ['cse-2024-1-cs-1', 'cse-2026-1-cs-36', 'cse-2013-cs-22'],
  gen(r) {
    if (r.bool(0.5)) {
      const [a, b] = [r.int(-3, 4), r.int(-3, 4)]
      const m = r.pick([1, 2, 3])
      const eq = a === b || r.bool(0.4)
      const z = eq ? a : b
      const f = (x) => m * (x - z) * Math.abs(x - a)
      const c = a + r.pick([-2, -1, 1, 2])
      const dv = m * (Math.abs(c - a) + (c - z) * Math.sign(c - a))
      const good = r.bool()
      const shown = good ? dv : -dv || 1
      const pool_ = [
        ['$f$ is continuous at every real number', true, 'It is a product of continuous functions.'],
        [`$f$ is differentiable at $x = ${a}$`, eq, eq ? `The one-sided slopes at ${a} are both 0, because the factor $${xm(z)}$ is also 0 there.` : `The one-sided slopes at ${a} are $${-m * (a - z)}$ and $${m * (a - z)}$, which differ.`],
        [`$f'(${c}) = ${shown}$`, good || shown === dv, `Near ${c}, $|${xm(a, false)}| = ${c > a ? '' : '-'}${xm(a)}$, and differentiating gives $f'(${c}) = ${dv}$.`],
        eq ? [`$f'$ is differentiable at $x = ${a}$`, false, `$f'(x) = ${2 * m}|${xm(a, false)}|$, which has a corner at ${a}.`] : [`$f$ is differentiable at $x = ${b}$`, true, `Near ${b}, $|${xm(a, false)}|$ has a fixed sign, so $f$ is a polynomial there.`],
      ]
      return {
        t: `Let $f: \\mathbb{R} \\to \\mathbb{R}$ be defined by${D(`f(x) = ${co(m)}${xm(z)}\\,|${xm(a, false)}|.`)}Which of the following statements is/are TRUE?`,
        msq: pool_,
        ap: `Write $f$ without the absolute value on each side of $x = ${a}$. Then compare values and slopes at that point.`,
        con: ['One-sided derivatives', 'Continuity'],
        st: [['Remove the absolute value', `$f(x) = ${co(m)}${xm(z)}${xm(a)}$ for $x \\ge ${a}$ and $f(x) = -${co(m)}${xm(z)}${xm(a)}$ for $x < ${a}$.`],
          ['Slopes at the corner', `The right derivative at ${a} is $${m * (a - z)}$ and the left derivative is $${m * (a - z) ? -m * (a - z) : 0}$. So $f$ is ${eq ? '' : 'not '}differentiable there.`],
          ['Test the statements', pool_.map((x) => `- *${x[0]}*: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')]],
        pit: ['Do not assume that an absolute value always gives a corner. The factor in front can remove it.'],
        chk: () => near(slope(f, a, 1), slope(f, a, -1), 1e-4) === eq && Math.abs(slope(f, c, 1) - dv) < 1e-4 && (pool_[2][1] === (Math.abs(shown - dv) < 1e-9)),
      }
    }
    const n = r.int(1, 3)
    const [p, m] = [r.pick([1, 2, 3, 5]), r.pick([-3, -2, -1, 1, 2, 3, 4])]
    const trig = r.pick([R`\sin`, R`\cos`])
    const body = `${co(p)}x${n > 1 ? `^${n}` : ''}\\,${trig}\\!\\left(\\frac{1}{x}\\right) ${m < 0 ? '-' : '+'} ${co(Math.abs(m))}x`
    const list = [
      ['$f$ is continuous at $x = 0$', true, `$|${co(p)}x${n > 1 ? `^${n}` : ''}\\,${trig}(1/x)| \\le ${co(p)}|x|${n > 1 ? `^${n}` : ''} \\to 0$, so $f(x) \\to 0 = f(0)$.`],
      ['$f$ is differentiable at $x = 0$', n >= 2, n >= 2 ? `$\\frac{f(h)}{h} = ${co(p)}h${n > 2 ? '^2' : ''}\\,${trig}(1/h) ${m < 0 ? '-' : '+'} ${Math.abs(m)} \\to ${m}$.` : `$\\frac{f(h)}{h} = ${co(p)}${trig}(1/h) ${m < 0 ? '-' : '+'} ${Math.abs(m)}$ oscillates and has no limit.`],
      r.bool() ? [`$f'(0)$ exists and is equal to ${m}`, n >= 2, n >= 2 ? `The limit of $f(h)/h$ is ${m}.` : "$f'(0)$ does not exist, because $f(h)/h$ oscillates."] : ["$f'(0)$ exists and is equal to 0", false, n >= 2 ? `The limit of $f(h)/h$ is ${m}, not 0.` : "$f'(0)$ does not exist, because $f(h)/h$ oscillates."],
      ["$f'$ is defined and continuous at $x = 0$", n >= 3, n >= 3 ? "For $x \\ne 0$ every term of $f'(x)$ other than the constant has a factor $x$, so $f'(x) \\to f'(0)$." : n === 2 ? `For $x \\ne 0$, $f'(x)$ contains the term $${trig === R`\sin` ? '-' : ''}${co(p)}${trig === R`\sin` ? R`\cos` : R`\sin`}(1/x)$, which has no limit at 0.` : "$f'(0)$ does not exist."],
    ]
    return {
      t: `Let $f: \\mathbb{R} \\to \\mathbb{R}$ be defined by${D(R`f(x) = \begin{cases} ${body}, & \text{if } x \ne 0 \\ 0, & \text{if } x = 0. \end{cases}`)}Which of the following statements is/are TRUE?`,
      msq: list,
      ap: 'Use the definition of the derivative at 0. Sine and cosine of $1/x$ stay between $-1$ and $1$ but have no limit as $x \\to 0$.',
      con: ['Squeeze theorem', 'Derivative from the definition'],
      st: [['Continuity', `The oscillating factor is bounded and it is multiplied by a power of $x$, so $f(x) \\to 0$. $f$ is continuous at 0.`],
        ['Derivative at 0', `$$\\frac{f(h) - f(0)}{h} = ${co(p)}${n === 1 ? '' : n === 2 ? 'h' : 'h^2'}\\,${trig}\\!\\left(\\frac{1}{h}\\right) ${m < 0 ? '-' : '+'} ${Math.abs(m)}$$ ${n === 1 ? 'This oscillates as $h \\to 0$, so there is no derivative.' : `This tends to ${m}, so $f'(0) = ${m}$.`}`],
        ['Continuity of the derivative', list[3][2]]],
      pit: ['Differentiating the formula for $x \\ne 0$ and then letting $x \\to 0$ does not decide whether $f\'(0)$ exists.'],
    }
  },
})

/* ── Limits ── */
F({
  id: 'calc-lim-zero', s: 'calc', tp: 'limits', m: 1, w: 1.3, tpl: 'calc.limit', tags: ['limits', 'standard-limit'], basis: ['cse-2022-cs-24', 'cse-2021-1-cs-20', 'cse-2019-cs-13', 'cse-2016-1-cs-3'],
  gen(r) {
    const [a, b] = r.sample(range(1, 9), 2)
    const c = r.pick([1, 2, 4, 5, 8])
    const v = r.int(0, 6)
    let e, key, g, s1, s2, at = 0
    if (v === 0) {
      e = R`\frac{e^{${co(a)}x} - e^{${co(b)}x}}{\sin ${co(c)}x}`; key = (a - b) / c; g = (x) => (Math.exp(a * x) - Math.exp(b * x)) / Math.sin(c * x)
      s1 = `Numerator: $${a}e^{${co(a)}x} - ${b}e^{${co(b)}x}$. Denominator: $${co(c)}\\cos ${co(c)}x$.`; s2 = `$\\frac{${a} - ${b}}{${c}} = ${fx(key, 4)}$`
    } else if (v === 1) {
      const p = r.int(1, 4)
      e = R`\frac{\sqrt{${p * p} + ${co(a)}x} - \sqrt{${p * p} - ${co(b)}x}}{x}`; key = (a + b) / (2 * p); g = (x) => (Math.sqrt(p * p + a * x) - Math.sqrt(p * p - b * x)) / x
      s1 = `Numerator: $\\frac{${a}}{2\\sqrt{${p * p} + ${co(a)}x}} + \\frac{${b}}{2\\sqrt{${p * p} - ${co(b)}x}}$. Denominator: 1.`; s2 = `$\\frac{${a}}{${2 * p}} + \\frac{${b}}{${2 * p}} = ${fx(key, 4)}$`
    } else if (v === 2) {
      e = R`\frac{1 - \cos ${co(a)}x}{x \sin ${co(c)}x}`; key = (a * a) / (2 * c); g = (x) => (2 * Math.sin((a * x) / 2) ** 2) / (x * Math.sin(c * x))
      s1 = `Use $1 - \\cos ${co(a)}x \\approx \\frac{${a * a}x^2}{2}$ and $\\sin ${co(c)}x \\approx ${co(c)}x$ near 0. (L'Hopital's rule, used twice, gives the same.)`; s2 = `$\\frac{${a * a}x^2/2}{${co(c)}x^2} = \\frac{${a * a}}{${2 * c}} = ${fx(key, 4)}$`
    } else if (v === 3) {
      e = R`\frac{\ln(1 + ${co(a)}x)}{e^{${co(c)}x} - 1}`; key = a / c; g = (x) => Math.log1p(a * x) / Math.expm1(c * x)
      s1 = `Numerator: $\\frac{${a}}{1 + ${co(a)}x}$. Denominator: $${co(c)}e^{${co(c)}x}$.`; s2 = `$\\frac{${a}}{${c}} = ${fx(key, 4)}$`
    } else if (v === 4) {
      e = R`\frac{e^{${co(a)}x} - 1 - ${co(a)}x}{${co(c)}x^2}`; key = (a * a) / (2 * c); g = (x) => (Math.exp(a * x) - 1 - a * x) / (c * x * x)
      s1 = `The first derivatives, $${co(a)}e^{${co(a)}x} - ${a}$ and $${2 * c}x$, are again both 0 at 0. Differentiate once more: $${co(a * a)}e^{${co(a)}x}$ and ${2 * c}.`; s2 = `$\\frac{${a * a}}{${2 * c}} = ${fx(key, 4)}$`
    } else if (v === 5) {
      const n = r.int(3, 6)
      const m = r.pick([1, 2])
      at = r.pick([1, 2, 3])
      if (n - m > 3 && at === 3) return this.gen(r)
      e = `\\frac{x^{${n}} - ${at ** n}}{${m === 1 ? 'x' : 'x^{2}'} - ${at ** m}}`; key = (n * at ** (n - m)) / m; g = (x) => ((at + x) ** n - at ** n) / ((at + x) ** m - at ** m)
      s1 = `Numerator: $${n}x^{${n - 1}}$. Denominator: ${m === 1 ? '1' : '$2x$'}.`; s2 = `At $x = ${at}$: $\\frac{${n * at ** (n - 1)}}{${m === 1 ? 1 : 2 * at}} = ${fx(key, 4)}$`
    } else {
      const u = r.int(1, 4)
      e = R`\frac{\tan ${co(u)}x - \sin ${co(u)}x}{x^3}`; key = u ** 3 / 2; g = (x) => (Math.tan(u * x) * 2 * Math.sin((u * x) / 2) ** 2) / x ** 3
      s1 = `$\\tan ${co(u)}x - \\sin ${co(u)}x = \\tan ${co(u)}x\\,(1 - \\cos ${co(u)}x)$. Near 0 this behaves like $${co(u)}x \\cdot \\frac{${co(u * u)}x^2}{2}$.`; s2 = `$\\frac{${u} \\times ${u * u}}{2} = ${fx(key, 4)}$`
    }
    return {
      t: `The value of the limit${D(`\\lim_{x \\to ${at}} ${e}`)}is ______.`,
      nat: nt(key, 2),
      ap: "Put the limit point in first. The form is $0/0$, so use L'Hopital's rule or replace each factor by its leading term.",
      con: ["L'Hopital's rule", 'Standard limits'],
      st: [['Check the form', `At $x = ${at}$ the numerator and the denominator are both 0, so the form is $0/0$.`], [v === 2 || v === 6 ? 'Use the leading terms' : 'Differentiate above and below', s1], ['Take the limit', s2]],
      pit: ['Differentiate the numerator and the denominator separately. Do not use the quotient rule.', ...(v === 4 ? ["Check the form again before each use of the rule."] : [])],
      chk: () => { const x = lim0(g); return near(x, key, 1e-4) ? key : x },
    }
  },
})
F({
  id: 'calc-lim-exp', s: 'calc', tp: 'limits', m: 1, w: 1.1, tpl: 'calc.limit', tags: ['limits', 'standard-limit', 'calculus'], basis: ['cse-2010-cs-5', 'cse-2015-1-cs-4', 'cse-2015-3-cs-9', 'cse-2017-1-cs-28'],
  gen(r) {
    const [a, b, c] = [r.int(1, 6), r.int(1, 6), r.int(1, 5)]
    const v = r.int(0, 6)
    const ex = (p, q = 1) => (p === 0 ? '$1$' : p === q ? '$e$' : `$e^{${frac(p, q).replace('\\frac', '\\tfrac')}}$`)
    if (v === 5 || v === 6) {
      if (v === 5) {
        const kk = r.int(2, 9)
        return {
          t: `If${D(`\\lim_{x \\to \\infty} \\left(1 + \\frac{k}{x}\\right)^{${co(b)}x + ${c}} = e^{${kk * b}},`)}then the value of the real constant $k$ is ______.`, nat: kk,
          ap: 'The base tends to 1 and the exponent to infinity. The limit is $e$ to the power lim (exponent) × (base − 1).', con: ['The form 1 to the power infinity', 'Number e'],
          st: [['Find the limit in terms of $k$', `$(${co(b)}x + ${c}) \\cdot \\frac{k}{x} = ${co(b)}k + \\frac{${co(c)}k}{x} \\to ${co(b)}k$, so the limit is $e^{${co(b)}k}$.`], ['Compare the exponents', `$${co(b)}k = ${kk * b}$, so $k = ${kk}$.`]],
          pit: [`The added constant ${c} in the exponent has no effect on the limit.`], chk: () => { const y = lim0((t) => (b / t + c) * Math.log1p(kk * t)); return near(y, kk * b, 1e-4) ? kk : y },
        }
      }
      const [p, q] = r.sample(range(1, 14), 2)
      const m = r.pick([1, 2, 3])
      const key = (p - q) / (2 * m)
      const h = m === 1 ? 'x^2' : `${m * m}x^2`
      return {
        t: `The value of $\\displaystyle\\lim_{x \\to \\infty} \\left(\\sqrt{${h} + ${co(p)}x} - \\sqrt{${h} + ${co(q)}x}\\right)$ is ______.`, nat: nt(key, 2),
        ap: 'The form is $\\infty - \\infty$. Multiply and divide by the sum of the two roots.', con: ['Rationalisation', 'Limit at infinity'],
        st: [['Rationalise', `The expression equals ${D(R`\frac{(${h} + ${co(p)}x) - (${h} + ${co(q)}x)}{\sqrt{${h} + ${co(p)}x} + \sqrt{${h} + ${co(q)}x}} = \frac{${co(p - q)}x}{\sqrt{${h} + ${co(p)}x} + \sqrt{${h} + ${co(q)}x}}`)}`], ['Divide by $x$', `For large $x$ each root behaves like $${co(m)}x$, so the limit is $\\frac{${p - q}}{${m} + ${m}} = ${fx(key, 4)}$.`]],
        pit: ['Both roots grow like the same multiple of $x$, but the difference does not tend to 0.'], chk: () => { const y = lim0((t) => (p - q) / (Math.sqrt(m * m + p * t) + Math.sqrt(m * m + q * t))); return near(y, key, 1e-5) ? key : y },
      }
    }
    let e, num, den = 1, g, to = R`\infty`, wrong
    if (v === 0) { e = `\\left(1 + \\frac{${a}}{x}\\right)^{${co(b)}x + ${c}}`; num = a * b; g = (t) => (b / t + c) * Math.log1p(a * t); wrong = [[a * b + c, 1, `The constant ${c} in the exponent multiplies a logarithm that tends to 0, so it adds nothing.`], [a + b, 1, 'The numbers multiply in the exponent; they do not add.'], [b, a, `The base is $1 + ${a}/x$, so ${a} multiplies, not divides.`]] }
    else if (v === 1) { if (a === b) return this.gen(r); e = `\\left(\\frac{x + ${a}}{x + ${b}}\\right)^{${co(c)}x}`; num = c * (a - b); g = (t) => (c / t) * (Math.log1p(a * t) - Math.log1p(b * t)); wrong = [[c * (b - a), 1, 'The sign is reversed: use numerator minus denominator.'], [c * (a + b), 1, 'The two shifts must be subtracted, not added.'], [c * a, b, 'The ratio of the shifts plays no role. Their difference does.']] }
    else if (v === 2) { e = `\\left(\\cos ${co(a)}x\\right)^{${b}/x^2}`; to = '0'; num = -a * a * b; den = 2; g = (x) => (b / x ** 2) * Math.log(Math.cos(a * x)); wrong = [[a * a * b, 2, 'The sign is wrong: $\\cos$ is less than 1 near 0, so the logarithm is negative.'], [-a * a * b, 1, 'The factor $\\frac{1}{2}$ from $1 - \\cos u \\approx u^2/2$ is missing.'], [-a * b, 2, `The coefficient ${a} must be squared.`]] }
    else if (v === 3) { e = `\\left(1 + ${co(a)}x\\right)^{${b}/\\sin ${co(c)}x}`; to = '0'; num = a * b; den = c; g = (x) => (b / Math.sin(c * x)) * Math.log1p(a * x); wrong = [[a * b * c, 1, `$\\sin ${co(c)}x \\approx ${co(c)}x$ is in the denominator, so ${c} divides.`], [b * c, a, `The coefficient ${a} of $x$ multiplies the exponent.`], [a + b, c, 'The numbers multiply in the exponent; they do not add.'], [a, c, `The factor ${b} is missing.`]] }
    else { e = `\\left(e^{x} + ${co(a)}x\\right)^{${b}/x}`; to = '0'; num = b * (a + 1); g = (x) => (b / x) * Math.log(Math.exp(x) + a * x); wrong = [[a * b, 1, 'The slope of $e^x$ at 0, which is 1, is left out.'], [b, 1, `The term $${co(a)}x$ also changes the base to first order.`], [a + b + 1, 1, 'The slope must be multiplied by the coefficient in the exponent.']] }
    const zero = to === '0'
    const seen = [num / den]
    const w = []
    for (const [p, q, why] of [...wrong, [0, 1, 'A base that tends to 1 does not give 1 when the exponent grows without limit.']]) { if (seen.some((x) => Math.abs(x - p / q) < 1e-9)) continue; seen.push(p / q); w.push([ex(p, q), why]) }
    return {
      t: `The value of $\\displaystyle\\lim_{x \\to ${to}} ${e}$ is`,
      mcq: w.length < 3 ? null : { c: [ex(num, den), `The exponent is the limit of (exponent) × (logarithm of the base), which is $${frac(num, den)}$.`], w },
      ap: 'The form is $1^{\\infty}$. Take logarithms: the limit is $e^L$, where $L$ is the limit of (exponent) × (base − 1).',
      con: ['The form 1 to the power infinity', 'Logarithm'],
      st: [['Recognise the form', `As $x \\to ${to}$ the base tends to 1 and the size of the exponent grows without limit.`],
        ['Find the exponent $L$', [`$L = \\lim (${co(b)}x + ${c}) \\cdot \\frac{${a}}{x} = ${a * b}$`, `Base − 1 $= \\frac{${a - b}}{x + ${b}}$, so $L = \\lim ${co(c)}x \\cdot \\frac{${a - b}}{x + ${b}} = ${num}$`, `$\\cos ${co(a)}x - 1 \\approx -\\frac{${a * a}x^2}{2}$, so $L = \\frac{${b}}{x^2} \\cdot \\left(-\\frac{${a * a}x^2}{2}\\right) = ${frac(num, den)}$`, `$L = \\lim \\frac{${b}}{\\sin ${co(c)}x} \\cdot ${co(a)}x = ${frac(num, den)}$, because $\\frac{x}{\\sin ${co(c)}x} \\to \\frac{1}{${c}}$`, `$e^x + ${co(a)}x \\approx 1 + ${co(a + 1)}x$ near 0, so $L = \\frac{${b}}{x} \\cdot ${co(a + 1)}x = ${num}$`][v] + '.'],
        ['Answer', `The limit is ${ex(num, den)}.`]],
      pit: ['Saying "the base tends to 1, so the limit is 1" ignores the growing exponent.'],
      chk: () => near(lim0(g, zero ? 0.01 : 0.01), num / den, 1e-4),
    }
  },
})

/* ── Maxima and minima ── */
F({
  id: 'calc-ext-value', s: 'calc', tp: 'maxmin', m: 2, w: 1.1, tpl: 'calc.extrema', tags: ['maxima-minima', 'derivative', 'polynomial'], basis: ['cse-2012-cs-9', 'cse-2020-cs-1', 'cse-2023-cs-18'],
  gen(r) {
    const v = r.pick(['closed', 'closed', 'mono', 'three', 'prod'])
    const [p, q] = r.sample(range(-2, 4), 2).sort((x, y) => x - y)
    // f' = 6(x - p)(x - q)
    const c0 = r.int(-9, 12)
    const cs = [2, -3 * (p + q), 6 * p * q, c0]
    const f = (x) => pv(cs, x)
    if (v === 'closed') {
      const lo = p - r.int(0, 2)
      const hi = q + r.int(0, 3)
      const pts = [...new Set([lo, p, q, hi])]
      const big = r.bool()
      const key = (big ? Math.max : Math.min)(...pts.map(f))
      const name = big ? 'maximum' : 'minimum'
      return {
        t: `The ${name} value of the function $f(x) = ${poly(cs)}$ in the interval $[${lo}, ${hi}]$ is ______.`, nat: key,
        ap: 'On a closed interval, the extreme values occur at critical points or at the end points. Compute $f$ at all of them and compare.', con: ['Critical points', 'Closed interval method'],
        st: [['Critical points', `$f'(x) = ${poly([6, -6 * (p + q), 6 * p * q])} = 6${xm(p)}${xm(q)}$, which is 0 at $x = ${p}$ and $x = ${q}$.`], ['Compare the values', tbl(['$x$', '$f(x)$'], pts.map((x) => [`$${x}$`, `$${f(x)}$`]))], ['Answer', `The ${big ? 'largest' : 'smallest'} value in the table is ${key}.`]],
        pit: ['A local extremum need not be the extremum on the interval. Always test the end points too.'],
        chk: () => { let b = f(lo); for (let i = 0; i <= (hi - lo) * 100; i++) b = (big ? Math.max : Math.min)(b, f(lo + i / 100)); return b },
      }
    }
    if (v === 'three') {
      const hiV = f(p)
      const loV = f(q)
      return {
        t: `The number of integers $k$ for which the equation $${poly([...cs.slice(0, 3), 0])} = k$ has three distinct real roots is ______.`, nat: hiV - loV - 1,
        ap: 'Draw the cubic on the left as a graph. A horizontal line $y = k$ meets it three times exactly when $k$ lies strictly between the local minimum and the local maximum.', con: ['Local maximum and minimum', 'Number of real roots'],
        st: [['Critical points', `The derivative is $6${xm(p)}${xm(q)}$. It changes from + to − at $x = ${p}$ (local maximum) and from − to + at $x = ${q}$ (local minimum).`], ['Extreme values', `Local maximum value: ${hiV - c0}. Local minimum value: ${loV - c0}.`], ['Count the integers', `$${loV - c0} < k < ${hiV - c0}$ contains $${hiV - c0} - ${par(loV - c0)} - 1 = ${hiV - loV - 1}$ integers.`]],
        pit: ['When $k$ equals an extreme value, two roots coincide. There are then only two distinct roots, so the ends are left out.'],
        chk: () => { let n = 0; for (let kk = -400; kk <= 400; kk++) { let z = 0; let s0 = null; for (let i = 0; i <= 4000; i++) { const x = -20 + i / 100 + 0.0033; const s1 = Math.sign(f(x) - c0 - kk); if (s0 !== null && s1 !== s0) z++; s0 = s1 } if (z === 3) n++ } return n },
      }
    }
    if (v === 'mono') {
      const m = r.int(1, 20)
      const c = r.int(-9, 9)
      const key = 2 * Math.floor(Math.sqrt(3 * m)) + 1
      return {
        t: `Let $f_a(x) = x^3 + ax^2 + ${co(m)}x${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}$, where $a$ is an integer. The number of values of $a$ for which $f_a$ is strictly increasing on the whole real line is ______.`, nat: key,
        ap: 'The cubic is strictly increasing on $\\mathbb{R}$ exactly when its derivative, a quadratic with positive leading coefficient, never becomes negative.', con: ['Increasing function', 'Discriminant'],
        st: [['Derivative', `$f_a'(x) = 3x^2 + 2ax + ${m}$`], ['Condition', `It is never negative when the discriminant is at most 0: $4a^2 - ${12 * m} \\le 0$, that is $a^2 \\le ${3 * m}$.`], ['Count', `$|a| \\le ${Math.floor(Math.sqrt(3 * m))}$, which gives $2 \\times ${Math.floor(Math.sqrt(3 * m))} + 1 = ${key}$ integers.`]],
        pit: ['A discriminant of exactly 0 is allowed. The derivative is then 0 at one point only, and the function is still strictly increasing (as $x^3$ is).'],
        chk: () => { let n = 0; for (let a = -60; a <= 60; a++) if (3 * (a / 3) ** 2 - (2 * a * a) / 3 + m >= -1e-9) n++; return n },
      }
    }
    const [m, n] = [r.int(1, 4), r.pick([1, 2, 3])]
    const L = r.pick([1, 2, 5, 10])
    const at = r.bool()
    const form = r.bool()
    if (form) {
      const x0 = (m * L) / (m + n)
      const g = (x) => x ** m * (L - x) ** n
      const key = at ? x0 : g(x0)
      const pw = (b, e) => (e === 1 ? b : `${b}^{${e}}`)
      return {
        t: `${at ? `The function $f(x) = ${pw('x', m)}${pw(`(${L} - x)`, n)}$ on the interval $[0, ${L}]$ attains its maximum at $x = $ ______.` : `The maximum value of $f(x) = ${pw('x', m)}${pw(`(${L} - x)`, n)}$ on the interval $[0, ${L}]$ is ______.`}`, nat: nt(key, at || key >= 1 ? 2 : 3),
        ap: 'The function is 0 at both ends and positive inside, so the maximum is at a critical point inside. Factor the derivative to find it.', con: ['Critical points', 'Product rule'],
        st: [['Differentiate', `$f'(x) = ${pz('x', m - 1)}${pz(`(${L} - x)`, n - 1)}\\left[${m}(${L} - x) - ${co(n)}x\\right]$`], ['Critical point', `Inside the interval only the bracket can be 0: $${m * L} = ${m + n}x$, so $x = ${fx(x0, 4)}$. The derivative changes from + to − there.`], ['Answer', at ? `The maximum is at $x = ${fx(x0, 4)}$.` : `$f(${fx(x0, 4)}) = ${fx(g(x0), 4)}$.`]],
        pit: ['The maximum is in the middle of the interval only when the two powers are equal.'],
        chk: () => { let [a, b] = [0, L]; for (let i = 0; i < 200; i++) { const [u, w] = [a + (b - a) / 3, b - (b - a) / 3]; g(u) < g(w) ? (a = u) : (b = w) } const x = (a + b) / 2; return at ? (Math.abs(x - x0) < 1e-5 ? x0 : x) : g(x) },
      }
    }
    const kk = r.pick([1, 2, 3, 4, 5])
    const M = r.pick([1, 2, 5, 10, 20, 100])
    const g = (x) => M * x ** m * Math.exp(-kk * x)
    const x0 = m / kk
    const key = at ? x0 : g(x0)
    const e = `${co(M)}x${m > 1 ? `^{${m}}` : ''}e^{-${co(kk)}x}`
    return {
      t: at ? `For $x > 0$, the function $f(x) = ${e}$ attains its maximum at $x = $ ______.` : `The maximum value of the function $f(x) = ${e}$ for $x > 0$ is ______.`, nat: nt(key, at || key >= 1 ? 2 : 3),
      ap: 'Differentiate the product and factor out the exponential, which is never 0. The sign of the rest decides where the function rises and falls.', con: ['Critical points', 'Product rule'],
      st: [['Differentiate', `$f'(x) = ${co(M)}${pz('x', m - 1)}e^{-${co(kk)}x}(${m} - ${co(kk)}x)$`], ['Critical point', `For $x > 0$ it is 0 only at $x = \\frac{${m}}{${kk}} = ${fx(x0, 4)}$. It is positive before and negative after, so this is the maximum.`], ['Answer', at ? `$x = ${fx(x0, 4)}$` : `$f(${fx(x0, 4)}) = ${fx(M * x0 ** m, 4)} \\times e^{-${m}} = ${fx(key, 4)}$`]],
      pit: ['For large $x$ the exponential wins over any power, so the function falls to 0.'],
      chk: () => { let [a, b] = [0, 20]; for (let i = 0; i < 200; i++) { const [u, w] = [a + (b - a) / 3, b - (b - a) / 3]; g(u) < g(w) ? (a = u) : (b = w) } const x = (a + b) / 2; return at ? (Math.abs(x - x0) < 1e-5 ? x0 : x) : g(x) },
    }
  },
})
F({
  id: 'calc-ext-sign', s: 'calc', tp: 'maxmin', m: 2, w: 1, tpl: 'calc.extrema', tags: ['maxima-minima', 'derivative', 'second-derivative-test'], basis: ['cse-2026-1-cs-36', 'cse-2023-cs-18', 'cse-2020-cs-1'],
  gen(r) {
    const z = r.sample(range(-3, 4), 3).sort((x, y) => x - y)
    const e = r.pick([[1, 2, 1], [2, 1, 1], [1, 1, 2], [1, 1, 1], [2, 1, 2], [1, 3, 2], [1, 2, 3]])
    const sg = r.pick([1, -1])
    const d = (x) => sg * z.reduce((a, c, i) => a * (x - c) ** e[i], 1)
    const kind = z.map((c) => { const [a, b] = [Math.sign(d(c - 0.3)), Math.sign(d(c + 0.3))]; return a === b ? 'none' : a > 0 ? 'max' : 'min' })
    const nm = kind.filter((x) => x === 'min').length
    const nM = kind.filter((x) => x === 'max').length
    const ivs = [[-Infinity, z[0]], [z[0], z[1]], [z[1], z[2]], [z[2], Infinity]]
    const sgI = ivs.map(([a, b]) => Math.sign(d(a === -Infinity ? b - 1 : b === Infinity ? a + 1 : (a + b) / 2)))
    const i0 = r.int(0, 2)
    const w = r.pick(['max', 'min'])
    const say = { max: 'local maximum', min: 'local minimum', none: 'neither a local maximum nor a local minimum' }
    const j = r.pick([1, 2])
    const inc = r.bool()
    const cnt = r.pick([['min', nm], ['max', nM]])
    const cshow = r.bool() ? cnt[1] : (cnt[1] + 1) % 3
    const u = r.int(0, 1)
    const s1 = Math.sign(d((z[u] + z[u + 1]) / 2))
    const cmp = r.bool()
    const list = [
      [`$f$ has a ${say[w]} at $x = ${z[i0]}$`, kind[i0] === w, `The sign of $f'$ ${kind[i0] === 'none' ? 'does not change' : `changes from ${kind[i0] === 'max' ? '+ to −' : '− to +'}`} at ${z[i0]}, so it is ${kind[i0] === 'none' ? '' : 'a '}${say[kind[i0]]}.`],
      [`$f$ is ${inc ? 'increasing' : 'decreasing'} on the interval $(${z[j - 1]}, ${z[j]})$`, (sgI[j] > 0) === inc, `$f'$ is ${sgI[j] > 0 ? 'positive' : 'negative'} on this interval.`],
      [`$f$ has exactly ${['zero', 'one', 'two'][cshow]} ${cshow === 1 ? say[cnt[0]] : say[cnt[0]].replace('um', 'a')}`, cshow === cnt[1], `The sign changes give ${['no', 'one', 'two', 'three'][cnt[1]]} ${cnt[1] === 1 ? say[cnt[0]] : say[cnt[0]].replace('um', 'a')}.`],
      [`$f(${z[u]}) ${cmp ? '<' : '>'} f(${z[u + 1]})$`, (s1 > 0) === cmp, `$f$ is ${s1 > 0 ? 'increasing' : 'decreasing'} from ${z[u]} to ${z[u + 1]}.`],
    ]
    if (!list.some((x) => x[1])) return this.gen(r)
    const show = r.bool()
    const X = (x) => 60 + ((x - z[0] + 0.7) / (z[2] - z[0] + 1.4)) * 360
    const pts = range(0, 240).map((i) => z[0] - 0.7 + (i / 240) * (z[2] - z[0] + 1.4))
    // Squash the heights so that every hump can be seen; signs and zeros are kept.
    const hs = pts.map((x) => 0.95 * sg * z.reduce((y, t, i) => y * Math.tanh((x - t) * 1.6) ** e[i], 1))
    const fig = rawFig(480, 240, "Graph of the derivative of f against x, crossing or touching the x axis at three points", [
      '<line x1="30" y1="120" x2="450" y2="120" marker-end="url(#ah)"/>', T(462, 125, 'x'), T(90, 24, "y = f '(x)"),
      `<path d="M${pts.map((x, i) => `${X(x).toFixed(1)},${(120 - 95 * hs[i]).toFixed(1)}`).join(' L')}" stroke-width="2"/>`,
      ...z.map((t) => `<circle cx="${X(t).toFixed(1)}" cy="120" r="3" fill="currentColor"/>`), ...z.map((t) => T(X(t).toFixed(1), 146, t)),
    ].join('\n'))
    const fac = `${sg < 0 ? '-' : ''}${z.map((c, i) => `${xm(c)}${e[i] > 1 ? `^${e[i]}` : ''}`).join('')}`
    const crossing = z.map((c, i) => `$x = ${c}$: ${kind[i] === 'none' ? 'no sign change' : kind[i] === 'max' ? '+ to −, a local maximum' : '− to +, a local minimum'}`)
    return {
      t: show ? `Let $f: \\mathbb{R} \\to \\mathbb{R}$ be a differentiable function. The figure shows the graph of its derivative $f'$ (not drawn to scale). $f'(x) = 0$ only at $x = ${z.join(', ')}$. Which of the following statements is/are TRUE?` : `The derivative of a function $f: \\mathbb{R} \\to \\mathbb{R}$ is${D(`f'(x) = ${fac}.`)}Which of the following statements is/are TRUE?`,
      msq: list, ...(show ? { fig } : {}),
      ap: "Only the sign of $f'$ matters. $f$ rises where $f' > 0$ and falls where $f' < 0$, and it has a local extremum exactly where the sign changes.",
      con: ['First derivative test', 'Increasing and decreasing'],
      st: [['Sign of the derivative', tbl(['Interval', "Sign of $f'$", '$f$ is'], ivs.map(([a, b], i) => [`$(${a === -Infinity ? R`-\infty` : a}, ${b === Infinity ? R`\infty` : b})$`, sgI[i] > 0 ? '+' : '−', sgI[i] > 0 ? 'increasing' : 'decreasing']))],
        ['Classify the critical points', crossing.map((x) => `- ${x}`).join('\n')],
        ['Test the statements', list.map((x) => `- *${x[0]}*: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')]],
      pit: [show ? "The figure shows $f'$, not $f$. A peak of the graph is not a maximum of $f$." : 'A factor with an even power does not change sign, so it gives no extremum.'],
      chk: () => { const F_ = (x) => quad(d, z[0], x, 400); return z.every((c, i) => { const [a, b, m] = [F_(c - 0.2), F_(c + 0.2), F_(c)]; const t = m > a && m > b ? 'max' : m < a && m < b ? 'min' : 'none'; return t === kind[i] }) && (F_(z[u]) < F_(z[u + 1])) === (s1 > 0) },
    }
  },
})

/* ── Mean value theorem ── */
F({
  id: 'calc-mvt', s: 'calc', tp: 'mvt', m: 1, w: 1.1, tpl: 'calc.mvt', tags: ['calculus', 'derivative', 'continuity'], basis: ['cse-2021-2-cs-25', 'cse-2014-1-cs-47', 'cse-2014-1-cs-6'],
  gen(r) {
    const v = r.pick(['point', 'point', 'bound', 'bound', 'zeros', 'flat'])
    if (v === 'point') {
      const u = r.int(0, 3)
      let f, a, b, key, d, eq
      if (u === 0) { a = 0; b = r.int(1, 9); const c = r.int(1, 7); f = [`x^3 + ${co(c)}x`, (x) => x ** 3 + c * x]; key = b / Math.sqrt(3); d = `3x^2 + ${c}`; eq = `$3c^2 + ${c} = ${b * b + c}$ gives $c^2 = \\frac{${b * b}}{3}$` }
      else if (u === 1) { const [p, q] = r.sample(range(1, 6), 2).sort((x, y) => x - y); a = p * p; b = q * q; f = [R`\sqrt{x}`, Math.sqrt]; key = ((p + q) / 2) ** 2; d = R`\frac{1}{2\sqrt{x}}`; eq = `$\\frac{1}{2\\sqrt{c}} = \\frac{1}{${p + q}}$ gives $\\sqrt{c} = ${fx((p + q) / 2)}$` }
      else if (u === 2) { [a, b] = r.sample(range(1, 9), 2).sort((x, y) => x - y); const m = r.pick([1, 2, 3, 6]); f = [`\\frac{${m}}{x}`, (x) => m / x]; key = Math.sqrt(a * b); d = `-\\frac{${m}}{x^2}`; eq = `$-\\frac{${m}}{c^2} = -\\frac{${m}}{${a * b}}$ gives $c^2 = ${a * b}$` }
      else { a = r.int(1, 3); b = a + r.int(1, 5); f = [R`\ln x`, Math.log]; key = (b - a) / Math.log(b / a); d = R`\frac{1}{x}`; eq = `$\\frac{1}{c} = ${fx(Math.log(b / a) / (b - a), 4)}$` }
      return {
        t: `The value of $c$ in the open interval $(${a}, ${b})$ that satisfies the conclusion of the mean value theorem for the function $f(x) = ${f[0]}$ on $[${a}, ${b}]$ is ______.`, nat: nt(key, 2),
        ap: "The mean value theorem gives a point $c$ inside the interval where $f'(c)$ equals the average slope between the end points.", con: ['Mean value theorem'],
        st: [['Average slope', `$$\\frac{f(${b}) - f(${a})}{${b} - ${a}} = ${fx((f[1](b) - f[1](a)) / (b - a), 4)}$$`], ['Derivative', `$f'(x) = ${d}$`], ['Solve for $c$', `${eq}, so $c = ${fx(key, 4)}$. It lies in $(${a}, ${b})$.`]],
        pit: ['The midpoint of the interval is correct only for quadratic functions.'],
        chk: () => { const m = (f[1](b) - f[1](a)) / (b - a); const g = (x) => (f[1](x + 1e-5) - f[1](x - 1e-5)) / 2e-5 - m; let [l, h] = [a + 1e-4, b - 1e-4]; for (let i = 0; i < 80; i++) { const x = (l + h) / 2; Math.sign(g(x)) === Math.sign(g(l)) ? (l = x) : (h = x) } return Math.abs(l - key) < 1e-3 ? key : l },
      }
    }
    if (v === 'bound') {
      const a = r.int(-4, 3)
      const n = r.int(2, 7)
      const b = a + n
      const [m, M] = r.sample(range(-3, 6), 2).sort((x, y) => x - y)
      const known = r.int(-5, 9)
      const ask = r.pick(['max', 'min', 'left'])
      const key = ask === 'max' ? known + M * n : ask === 'min' ? known + m * n : known - m * n
      return {
        t: `A function $f$ is continuous on $[${a}, ${b}]$ and differentiable on $(${a}, ${b})$, with $${m} \\le f'(x) \\le ${M}$ for every $x$ in $(${a}, ${b})$. If $f(${ask === 'left' ? b : a}) = ${known}$, then the ${ask === 'min' ? 'smallest' : 'largest'} possible value of $f(${ask === 'left' ? a : b})$ is ______.`, nat: key,
        ap: "By the mean value theorem, the total change of $f$ equals the length of the interval times some value of $f'$. The bounds on $f'$ then bound the change.", con: ['Mean value theorem', 'Bounds on a function'],
        st: [['Apply the theorem', `$f(${b}) - f(${a}) = ${n}\\,f'(c)$ for some $c$ in $(${a}, ${b})$.`], ['Bound the change', `$${m * n} \\le f(${b}) - f(${a}) \\le ${M * n}$`],
          ['Answer', `${ask === 'left' ? `$f(${a}) = ${known} - (f(${b}) - f(${a}))$ is largest when the change is smallest: $${known} - ${par(m * n)} = ${key}$` : `$f(${b})$ is ${ask === 'max' ? 'at most' : 'at least'} $${known} ${ask === 'max' ? sgnp(M * n) : sgnp(m * n)} = ${key}$`}. A straight line with slope ${ask === 'max' ? M : m} reaches this value.`]],
        pit: [ask === 'left' ? 'Here the value at the right end is known, so the smallest slope gives the largest value at the left end.' : 'Use the length of the interval, not the value of its right end.'],
        chk: () => { const s = ask === 'max' ? M : m; let y = known; for (let i = 0; i < n * 10; i++) y += ((ask === 'left' ? -1 : 1) * s) / 10; return Math.round(y * 1e6) / 1e6 },
      }
    }
    const xs = range(0, r.int(5, 7)).map((i) => i + r.pick([0]))
    const ys = [r.pick([-3, -2, 1, 2, 4])]
    while (ys.length < xs.length) { const y = r.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]); if (y !== ys.at(-1)) ys.push(y) }
    const table = tbl(['$x$', ...xs.map((x) => `$${x}$`)], [['$f(x)$', ...ys.map((y) => `$${y}$`)]])
    const L = xs.at(-1)
    if (v === 'zeros') {
      const ch = range(1, L).filter((i) => ys[i] * ys[i - 1] < 0)
      if (!ch.length) return this.gen(r)
      return {
        t: `The table gives some values of a continuous function $f: [0, ${L}] \\to \\mathbb{R}$.\n\n${table}\n\nThe minimum possible number of distinct solutions of $f(x) = 0$ in $[0, ${L}]$ is ______.`, nat: ch.length,
        ap: 'A continuous function takes every value between two of its values. So each change of sign between neighbouring points forces a zero between them.', con: ['Intermediate value theorem'],
        st: [['Find the sign changes', ch.map((i) => `- Between $x = ${i - 1}$ and $x = ${i}$: from ${ys[i - 1]} to ${ys[i]}`).join('\n')], ['At least this many', `Each of these ${ch.length} open interval${ch.length > 1 ? 's' : ''} contains a zero, and the intervals do not overlap.`], ['It is reached', `Joining the points by straight lines gives a continuous function with exactly ${ch.length} zero${ch.length > 1 ? 's' : ''}.`]],
        pit: ['Two neighbouring values of the same sign do not force a zero.'],
        chk: () => { let n = 0; for (let i = 0; i < L * 1000; i++) { const g = (t) => { const j = Math.min(L - 1, Math.floor(t)); return ys[j] + (ys[j + 1] - ys[j]) * (t - j) }; if (g(i / 1000 + 0.00037) * g((i + 1) / 1000 + 0.00037 * (i + 1 < L * 1000 ? 1 : 0)) < 0) n++ } return n },
      }
    }
    const dirs = range(1, L).map((i) => Math.sign(ys[i] - ys[i - 1]))
    const turns = range(1, L - 1).filter((i) => dirs[i] !== dirs[i - 1])
    if (!turns.length) return this.gen(r)
    return {
      t: `The table gives some values of a differentiable function $f: \\mathbb{R} \\to \\mathbb{R}$ whose derivative $f'$ is continuous.\n\n${table}\n\nThe minimum possible number of distinct solutions of $f'(x) = 0$ in the interval $(0, ${L})$ is ______.`, nat: turns.length,
      ap: "The mean value theorem gives the sign of $f'$ at some point between each pair of neighbours. Each change of that sign forces a zero of $f'$.", con: ['Mean value theorem', 'Intermediate value theorem'],
      st: [['Average slopes', `The differences of neighbouring values are ${range(1, L).map((i) => ys[i] - ys[i - 1]).join(', ')}. By the mean value theorem $f'$ takes each of these values inside its interval.`], ['Sign changes', `The sign changes ${turns.length} time${turns.length > 1 ? 's' : ''} along this list (around $x = ${turns.join(', ')}$).`], ['Conclusion', `$f'$ is continuous, so it is 0 at least once for each change of sign. A smooth curve that only rises or falls between its turns has exactly ${turns.length}.`]],
      pit: ["Look for changes of direction of $f$, not for changes of the sign of $f$."],
      chk: () => { let [n, last] = [0, 0]; for (let i = 1; i < ys.length; i++) { const s = ys[i] > ys[i - 1] ? 1 : -1; if (last && s !== last) n++; last = s } return n },
    }
  },
})


/* ═════════════════════════ Probability ═════════════════════════ */
F({
  id: 'prob-bayes-pick', s: 'prob', tp: 'basic', m: 2, w: 1.4, tpl: 'prob.bayes', tags: ['bayes-theorem', 'conditional-probability', 'total-probability'], basis: ['cse-2026-2-cs-53', 'cse-2025-1-cs-22', 'cse-2018-cs-44', 'cse-2021-1-cs-54'],
  gen(r) {
    // Types: [count, probability of the event as p/q].
    const kinds = r.pick([2, 2, 3])
    const st = r.pick([
      { box: (n) => `A box contains ${n} coins`, item: ['coin', 'coins'], ev: ['heads', 'tails'], act: (k) => `One coin is picked uniformly at random from the box and tossed ${k} times`, kind: (c, p) => `${c} of them show${c === 1 ? 's' : ''} heads with probability $${p}$ in each toss`, one: 'toss', name: 'coin', q: 'heads' },
      { box: (n) => `A shop has ${n} machines of the same look`, item: ['machine', 'machines'], ev: ['defective items', 'good items'], act: (k) => `One machine is chosen uniformly at random and makes ${k} items, where each item is defective independently of the others`, kind: (c, p) => `${c} of them make${c === 1 ? 's' : ''} a defective item with probability $${p}$`, one: 'item', name: 'machine', q: 'defective' },
      { box: (n) => `A cluster has ${n} servers`, item: ['server', 'servers'], ev: ['timeouts', 'normal answers'], act: (k) => `One server is chosen uniformly at random and is sent ${k} requests, where each request times out independently of the others`, kind: (c, p) => `for ${c} of them a request times out with probability $${p}$`, one: 'request', name: 'server', q: 'a timeout' },
    ])
    const ps = r.sample([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10]], kinds).sort((a, b) => a[0] / a[1] - b[0] / b[1])
    const cn = ps.map(() => r.int(1, 5))
    const N = sum(cn)
    const k = r.int(2, 4)
    const j = r.bool(0.45) ? k : r.int(1, k - 1)
    const ask = r.pick(['post', 'post', 'next'])
    const i0 = r.int(0, kinds - 1)
    const like = ps.map(([a, b]) => C(k, j) * (a / b) ** j * (1 - a / b) ** (k - j))
    const w = like.map((l, i) => (cn[i] / N) * l)
    const tot = sum(w)
    const key = ask === 'post' ? w[i0] / tot : sum(w.map((x, i) => (x / tot) * (ps[i][0] / ps[i][1])))
    if (key < 0.02 || key > 0.98) return this.gen(r)
    const res2 = { coin: j === k ? `All ${k} tosses show heads` : `Exactly ${j} of the ${k} tosses show${j === 1 ? 's' : ''} heads`, machine: j === k ? `All ${k} items are defective` : `Exactly ${j} of the ${k} items ${j === 1 ? 'is' : 'are'} defective`, server: j === k ? `All ${k} requests time out` : `Exactly ${j} of the ${k} requests time${j === 1 ? 's' : ''} out` }[st.name]
    const P0 = `${ps[i0][0]}/${ps[i0][1]}`
    const target = { coin: `the coin has probability $${P0}$ of heads`, machine: `the machine is one that makes a defective item with probability $${P0}$`, server: `the server is one whose requests time out with probability $${P0}$` }[st.name]
    const nextQ = { coin: 'the next toss of the same coin also shows heads', machine: 'the next item from the same machine is defective', server: 'the next request to the same server times out' }[st.name]
    return {
      t: `${st.box(N)}. ${ps.map((p, i) => st.kind(cn[i], `${p[0]}/${p[1]}`)).join(', ').replace(/, (?=[^,]*$)/, ', and ').replace(/^./, (c) => c.toUpperCase())}. ${st.act(k)}. ${res2}. The probability that ${ask === 'post' ? target : nextQ} is ______.`,
      nat: { v: key, dp: 3 },
      ap: ask === 'post' ? 'Weigh each type by (share of the type) × (probability of the observed result). Bayes theorem divides one weight by the sum of all.' : 'First find how likely each type is after the observation. Then average the success probabilities with these new weights.',
      con: ['Bayes theorem', 'Total probability'],
      st: [['Probability of the result for each type', tbl(['Type', 'Prior', 'P(result given type)', 'Product'], ps.map((p, i) => [`$p = ${p[0]}/${p[1]}$`, `$${frac(cn[i], N)}$`, `$${j === k ? '' : `${C(k, j)} \\times `}(${p[0]}/${p[1]})^{${j}}${j === k ? '' : `(${p[1] - p[0]}/${p[1]})^{${k - j}}`} = ${fx(like[i], 5)}$`, fx(w[i], 5)]))],
        ['Total probability of the result', `$${w.map((x) => fx(x, 5)).join(' + ')} = ${fx(tot, 5)}$`],
        ask === 'post' ? ['Posterior', `$$\\frac{${fx(w[i0], 5)}}{${fx(tot, 5)}} = ${fx(key, 4)}$$`] : ['New weights', `The types now have probabilities ${w.map((x) => fx(x / tot, 4)).join(', ')}.`],
        ...(ask === 'post' ? [] : [['Average', `$${w.map((x, i) => `${fx(x / tot, 4)} \\times \\frac{${ps[i][0]}}{${ps[i][1]}}`).join(' + ')} = ${fx(key, 4)}$`]])],
      pit: [ask === 'post' ? `The prior share $${frac(cn[i0], N)}$ is not the answer. The observed results change it.` : 'The results are independent only when the type is fixed. Overall, past results tell us something about the type, so they change the probability.', ...(j < k ? [`The factor ${C(k, j)} is the same for every type, so it cancels.`] : [])],
      chk: () => { let [a, b] = [0, 0]; for (const seq of tuples([1, 0], ask === 'post' ? k : k + 1)) { if (sum(seq.slice(0, k)) !== j) continue; cn.forEach((c, i) => { const p = ps[i][0] / ps[i][1]; const x = c * seq.reduce((y, s) => y * (s ? p : 1 - p), 1); b += x; if (ask === 'post' ? i === i0 : seq[k]) a += x }) } return a / b },
    }
  },
})
F({
  id: 'prob-urn-step', s: 'prob', tp: 'basic', m: 2, w: 1.4, lv: 3, tpl: 'prob.bayes', tags: ['conditional-probability', 'polya-urn', 'total-probability'], basis: ['cse-2026-1-cs-1', 'cse-2021-2-cs-33', 'cse-2024-1-cs-53', 'cse-2025-1-cs-22'],
  gen(r) {
    const [a, b] = [r.int(2, 6), r.int(2, 6)]
    const v = r.pick(['exact', 'back', 'move', 'moveback', 'swap'])
    const [X, Y] = r.pick([['red', 'blue'], ['white', 'black'], ['green', 'yellow']])
    const con = ['Conditional probability', 'Tree of cases']
    if (v === 'exact' || v === 'back') {
      const c = r.int(1, 3)
      const three = v === 'exact'
      const j = three ? r.int(1, 2) : 0
      const N = a + b
      const pr = (seq) => { let [x, y, p] = [a, b, 1]; for (const s of seq) { p *= (s ? x : y) / (x + y); if (s) x += c; else y += c } return p }
      const all = tuples([1, 0], three ? 3 : 2)
      let key, st
      if (three) {
        const good = all.filter((q) => sum(q) === j)
        key = sum(good.map(pr))
        const g0 = good[0]
        const f = (q) => { let [x, y] = [a, b]; return q.map((s) => { const t = `\\frac{${s ? x : y}}{${x + y}}`; if (s) x += c; else y += c; return t }).join(' \\cdot ') }
        st = [['One sequence', `Take ${g0.map((s) => (s ? X : Y)).join(', ')}: $${f(g0)} = ${fx(pr(g0), 5)}$. The total grows by ${c} after every draw, and so does the colour that was drawn.`],
          ['The other orders', `${good.slice(1).map((q) => `${q.map((s) => (s ? X : Y)).join(', ')}: $${f(q)} = ${fx(pr(q), 5)}$`).join('. ')}. The numerators are the same numbers in another order, so all sequences are equally likely.`],
          ['Add', `$3 \\times ${fx(pr(g0), 5)} = ${fx(key, 4)}$`]]
      } else {
        key = pr([1, 1]) / (pr([1, 1]) + pr([0, 1]))
        st = [['Both draws', `P(${X}, ${X}) $= \\frac{${a}}{${N}} \\cdot \\frac{${a + c}}{${N + c}} = ${fx(pr([1, 1]), 5)}$ and P(${Y}, ${X}) $= \\frac{${b}}{${N}} \\cdot \\frac{${a}}{${N + c}} = ${fx(pr([0, 1]), 5)}$.`],
          [`Second ball ${X}`, `The sum is ${fx(pr([1, 1]) + pr([0, 1]), 5)}, which equals $\\frac{${a}}{${N}}$, the same as for the first draw.`],
          ['Bayes theorem', `$$\\frac{${fx(pr([1, 1]), 5)}}{${fx(pr([1, 1]) + pr([0, 1]), 5)}} = \\frac{${a + c}}{${N + c}} = ${fx(key, 4)}$$`]]
      }
      return {
        t: `An urn contains ${a} ${X} and ${b} ${Y} balls. A ball is drawn uniformly at random, its colour is noted, and it is put back together with ${c} more ball${c > 1 ? 's' : ''} of the same colour. ${three ? `This is done three times. The probability that exactly ${j === 1 ? 'one' : 'two'} of the three drawn balls ${j === 1 ? 'is' : 'are'} ${X} is ______.` : `Then a second ball is drawn. Given that the second ball is ${X}, the probability that the first ball was ${X} is ______.`}`,
        nat: { v: key, dp: 3 }, con,
        ap: three ? 'Follow the contents of the urn through one sequence of colours. Every order with the same number of each colour has the same probability.' : 'The question goes backwards in time, so use Bayes theorem: compare the two ways in which the second ball can have this colour.',
        st, pit: [three ? 'The draws are not independent, so the binomial formula with a fixed probability does not apply.' : `The answer is not $\\frac{${a}}{${N}}$. A second ${X} ball is evidence that ${X} was reinforced.`],
        chk: () => {
          // Exact walk over the individual balls.
          let [g, t] = [0, 0]
          const go = (urn, d, n, h) => { if (d === n) { const x = 1 / h.w; if (three) { t += x; if (h.c.filter((q) => q).length === j) g += x } else if (h.c[1]) { t += x; if (h.c[0]) g += x } return } for (const q of urn) go([...urn, ...Array(c).fill(q)], d + 1, n, { w: h.w * urn.length, c: [...h.c, q] }) }
          go([...Array(a).fill(1), ...Array(b).fill(0)], 0, three ? 3 : 2, { w: 1, c: [] })
          return g / t
        },
      }
    }
    if (v === 'swap') {
      const seen = r.bool()
      const N = a + b
      const p1 = (a / N) * ((a - 1) / N)
      const p2 = (b / N) * ((a + 1) / N)
      const key = seen ? p1 / (p1 + p2) : p1 + p2
      return {
        t: `A bag contains ${a} ${X} and ${b} ${Y} balls. A ball is drawn uniformly at random and replaced by a ball of the other colour, so that the bag again has ${N} balls. A second ball is then drawn. ${seen ? `Given that the second ball is ${X}, the probability that the first ball was ${X} is ______.` : `The probability that the second ball is ${X} is ______.`}`,
        nat: { v: key, dp: 3 }, con, ap: 'Split on the colour of the first ball. Each case fixes the contents of the bag for the second draw.',
        st: [[`First ball ${X}`, `Probability $\\frac{${a}}{${N}}$. The bag now has ${a - 1} ${X} balls, so this path to a ${X} second ball has probability $\\frac{${a}}{${N}} \\cdot \\frac{${a - 1}}{${N}} = ${fx(p1, 5)}$.`], [`First ball ${Y}`, `The bag now has ${a + 1} ${X} balls: $\\frac{${b}}{${N}} \\cdot \\frac{${a + 1}}{${N}} = ${fx(p2, 5)}$.`], seen ? ['Bayes theorem', `$$\\frac{${fx(p1, 5)}}{${fx(p1, 5)} + ${fx(p2, 5)}} = ${fx(key, 4)}$$`] : ['Add the cases', `$${fx(p1, 5)} + ${fx(p2, 5)} = ${fx(key, 4)}$`]],
        pit: ['The number of balls stays the same, but the mix changes. Update the count of each colour.'],
        chk: () => { let [g, t, n] = [0, 0, 0]; const u = [...Array(a).fill(1), ...Array(b).fill(0)]; u.forEach((x, i) => { const w = [...u]; w[i] = 1 - x; w.forEach((y) => { n++; if (y) { t++; if (x) g++ } }) }); return seen ? g / t : t / n },
      }
    }
    const [c, d] = [r.int(1, 6), r.int(1, 6)]
    const [N, M] = [a + b, c + d + 1]
    const p1 = (a / N) * ((c + 1) / M)
    const p2 = (b / N) * (c / M)
    const back = v === 'moveback'
    const key = back ? p1 / (p1 + p2) : p1 + p2
    return {
      t: `Urn A contains ${a} ${X} and ${b} ${Y} balls. Urn B contains ${c} ${X} and ${d} ${Y} balls. A ball is drawn uniformly at random from A and put into B. Then a ball is drawn uniformly at random from B. ${back ? `If the ball drawn from B is ${X}, the probability that the ball moved from A to B was ${X} is ______.` : `The probability that the ball drawn from B is ${X} is ______.`}`,
      nat: { v: key, dp: 3 }, con, ap: 'Split on the colour of the ball that moves. In each case the contents of urn B are known.',
      st: [[`A ${X} ball moves`, `Urn B then has ${c + 1} ${X} balls out of ${M}: $\\frac{${a}}{${N}} \\cdot \\frac{${c + 1}}{${M}} = ${fx(p1, 5)}$.`], [`A ${Y} ball moves`, `Urn B then has ${c} ${X} ball${c > 1 ? 's' : ''} out of ${M}: $\\frac{${b}}{${N}} \\cdot \\frac{${c}}{${M}} = ${fx(p2, 5)}$.`], back ? ['Bayes theorem', `$$\\frac{${fx(p1, 5)}}{${fx(p1, 5)} + ${fx(p2, 5)}} = ${fx(key, 4)}$$`] : ['Total probability', `$${fx(p1, 5)} + ${fx(p2, 5)} = ${fx(key, 4)}$`]],
      pit: [`Urn B has ${M} balls at the second draw, not ${M - 1}.`],
      chk: () => { let [g, t, n] = [0, 0, 0]; for (let i = 0; i < N; i++) { const x = i < a; for (let q = 0; q < M; q++) { n++; if (q < c || (q === M - 1 && x)) { t++; if (x) g++ } } } return back ? g / t : t / n },
    }
  },
})
F({
  id: 'prob-bayes-test', s: 'prob', tp: 'basic', m: 2, w: 1, tpl: 'prob.bayes', tags: ['bayes-theorem', 'conditional-probability', 'independent-events'], basis: ['cse-2011-cs-3', 'cse-2017-2-cs-26', 'cse-2016-2-cs-5', 'cse-2015-3-cs-37'],
  gen(r) {
    const s = r.pick([
      { h: 'spam', intro: (p) => `Of all the messages that reach a mail server, ${p}% are spam`, tst: (a, b) => `A filter flags a spam message with probability ${a} and a genuine message with probability ${b}`, pos: 'flagged', neg: 'not flagged', obj: 'message', H: 'the message is spam', two: 'Two such filters examine the message. For a given kind of message their results are independent' },
      { h: 'a carrier', intro: (p) => `In a population, ${p}% of the people carry a certain virus`, tst: (a, b) => `A test is positive with probability ${a} for a carrier and with probability ${b} for a person who is not a carrier`, pos: 'positive', neg: 'negative', obj: 'person', H: 'the person is a carrier', two: 'The test is done twice on the same person. For a given person the two results are independent' },
      { h: 'an attack', intro: (p) => `Of the connections to a network, ${p}% are attacks`, tst: (a, b) => `A detector raises an alarm with probability ${a} for an attack and with probability ${b} for a normal connection`, pos: 'an alarm', neg: 'no alarm', obj: 'connection', H: 'the connection is an attack', two: 'Two such detectors watch each connection. For a given kind of connection they act independently' },
      { h: 'faulty', intro: (p) => `Of the memory chips made in a plant, ${p}% are faulty`, tst: (a, b) => `A tester rejects a faulty chip with probability ${a} and a good chip with probability ${b}`, pos: 'rejected', neg: 'accepted', obj: 'chip', H: 'the chip is faulty', two: 'The chip is tested twice. For a given chip the two results are independent' },
    ])
    const [p, a, b] = [r.pick([1, 2, 5, 8, 10, 20, 25, 30, 40]), r.pick([0.8, 0.85, 0.9, 0.95, 0.98]), r.pick([0.02, 0.04, 0.05, 0.1, 0.15, 0.2])]
    const v = r.pick(['one', 'two', 'mixed', 'neg', 'three'])
    const P = p / 100
    if (v === 'three') {
      const sh = r.pick([[50, 30, 20], [40, 35, 25], [60, 25, 15], [45, 30, 25]])
      const er = r.sample([1, 2, 3, 4, 5, 6, 8], 3)
      const t = r.pick([['Three compilers A, B and C build', 'the modules of a project', 'the modules built by A, B and C', 'fail a check', 'A module chosen at random fails the check', 'it was built by'], ['Three servers A, B and C handle', 'the requests to a site', 'the requests handled by A, B and C', 'end in an error', 'A request chosen at random ends in an error', 'it was handled by'], ['Three factories A, B and C make', 'the disks used by a company', 'the disks made in A, B and C', 'are defective', 'A disk chosen at random is defective', 'it was made in']])
      const i = r.int(0, 2)
      const w = sh.map((x, j) => x * er[j])
      return {
        t: `${t[0]} ${sh[0]}%, ${sh[1]}% and ${sh[2]}% of ${t[1]}. Of ${t[2]}, ${er[0]}%, ${er[1]}% and ${er[2]}%, respectively, ${t[3]}. ${t[4]}. The probability that ${t[5]} ${'ABC'[i]} is ______.`,
        nat: { v: w[i] / sum(w), dp: 3 }, ap: 'Count what happens to 10000 objects. The answer is the share of one source among all the bad ones.', con: ['Bayes theorem', 'Total probability'],
        st: [['Bad ones from each source, out of 10000', tbl(['Source', 'Total', 'Bad'], sh.map((x, j) => ['ABC'[j], x * 100, `$${x * 100} \\times ${er[j]}\\% = ${w[j]}$`]))], ['All bad ones', `$${w.join(' + ')} = ${sum(w)}$`], ['Share', `$$\\frac{${w[i]}}{${sum(w)}} = ${fx(w[i] / sum(w), 4)}$$`]],
        pit: ['The source with the highest failure rate need not be the most likely one. Its share of the total also counts.'],
        chk: () => { const t0 = sh.reduce((x, y, j) => x + (y / 100) * (er[j] / 100), 0); return ((sh[i] / 100) * (er[i] / 100)) / t0 },
      }
    }
    const [L, M, res] = { one: [a, b, `One ${s.obj} chosen at random gives the result "${s.pos}"`], neg: [1 - a, 1 - b, `One ${s.obj} chosen at random gives the result "${s.neg}"`], two: [a * a, b * b, `${s.two}. For a ${s.obj} chosen at random, both results are "${s.pos}"`], mixed: [2 * a * (1 - a), 2 * b * (1 - b), `${s.two}. For a ${s.obj} chosen at random, exactly one of the two results is "${s.pos}"`] }[v]
    const key = (P * L) / (P * L + (1 - P) * M)
    if (key < 0.01) return this.gen(r)
    const f = { one: (x) => `${x}`, neg: (x) => `1 - ${x}`, two: (x) => `${x}^2`, mixed: (x) => `2 \\times ${x} \\times ${fx(1 - x, 2)}` }[v]
    return {
      t: `${s.intro(p)}. ${s.tst(a, b)}. ${res}. The probability that ${s.H} is ______.`,
      nat: { v: key, dp: 3 }, ap: 'Find the probability of the observed result in both cases, multiply by the prior shares and compare the two products.', con: ['Bayes theorem', 'Conditional independence'],
      st: [['Probability of the result in each case', `If it is ${s.h}: $${f(a)}${v === 'one' ? '' : ` = ${fx(L, 5)}`}$. If not: $${f(b)}${v === 'one' ? '' : ` = ${fx(M, 5)}`}$.`], ['Multiply by the prior shares', `$${fx(P, 3)} \\times ${fx(L, 5)} = ${fx(P * L, 6)}$ and $${fx(1 - P, 3)} \\times ${fx(M, 5)} = ${fx((1 - P) * M, 6)}$`], ['Bayes theorem', `$$\\frac{${fx(P * L, 6)}}{${fx(P * L, 6)} + ${fx((1 - P) * M, 6)}} = ${fx(key, 4)}$$`]],
      pit: [v === 'two' || v === 'mixed' ? 'The two results are independent only for a fixed case. Do not multiply the two overall probabilities.' : `The number ${a} is the probability of the result given the case. The question asks for the reverse.`],
      chk: () => { const o = { one: [[1]], neg: [[0]], two: [[1, 1]], mixed: [[1, 0], [0, 1]] }[v]; const g = (x) => sum(o.map((q) => q.reduce((y, z) => y * (z ? x : 1 - x), 1))); const [A, B] = [P * g(a), (1 - P) * g(b)]; return A / (A + B) },
    }
  },
})
const EVENTS = [
  ['the sum of the two numbers is at least 8', (a, b) => a + b >= 8], ['the sum of the two numbers is at least 9', (a, b) => a + b >= 9], ['the sum of the two numbers is even', (a, b) => (a + b) % 2 === 0], ['the sum of the two numbers is a multiple of 3', (a, b) => (a + b) % 3 === 0],
  ['the sum of the two numbers is a prime number', (a, b) => [2, 3, 5, 7, 11].includes(a + b)], ['the first number is greater than the second', (a, b) => a > b], ['the two numbers are different', (a, b) => a !== b], ['at least one of the numbers is 6', (a, b) => a === 6 || b === 6],
  ['at least one of the numbers is 4', (a, b) => a === 4 || b === 4], ['the product of the two numbers is even', (a, b) => (a * b) % 2 === 0], ['the product of the two numbers is a perfect square', (a, b) => Number.isInteger(Math.sqrt(a * b))], ['the two numbers differ by exactly 1', (a, b) => Math.abs(a - b) === 1],
  ['the two numbers differ by at least 3', (a, b) => Math.abs(a - b) >= 3], ['the larger of the two numbers is at most 4', (a, b) => Math.max(a, b) <= 4], ['the smaller of the two numbers is at least 3', (a, b) => Math.min(a, b) >= 3], ['the second number is a multiple of the first', (a, b) => b % a === 0],
]
const DICE = tuples(range(1, 6), 2)
F({
  id: 'prob-cond-dice', s: 'prob', tp: 'basic', m: 1, w: 0.9, tpl: 'prob.bayes', tags: ['conditional-probability', 'dice', 'counting'], basis: ['cse-2009-cs-21', 'cse-2024-1-cs-53', 'cse-2016-1-cs-29'],
  gen(r) {
    const [A, B] = r.sample(EVENTS, 2)
    const b = DICE.filter((x) => B[1](...x))
    const ab = b.filter((x) => A[1](...x))
    const a = DICE.filter((x) => A[1](...x))
    if (b.length > 21 || !ab.length || ab.length === b.length) return this.gen(r)
    const c = r.pick(['A fair six-sided die is rolled twice, and the two numbers are noted in order.', 'A red die and a blue die, both fair and six-sided, are rolled. Call the number on the red die the first number and the number on the blue die the second number.', 'Two numbers are chosen independently and uniformly at random from $\\{1, 2, 3, 4, 5, 6\\}$, one after the other.'])
    const key = ab.length / b.length
    const L = (xs) => xs.map((x) => `(${x})`).join(', ')
    const m = r.bool()
    const w = [[ab.length, 36, 'This is the probability that both events happen, without the condition.'], [ab.length, a.length, 'This conditions on the wrong event.'], [a.length, 36, 'This ignores the given information.'], [b.length, 36, 'This is the probability of the condition itself.'], [b.length - ab.length, b.length, 'This is the probability of the opposite event.'], [ab.length + 1, b.length, 'One case is counted that does not satisfy both events.']]
    const mcq = m ? mcqF([ab.length, b.length, `${ab.length} of the ${b.length} equally likely pairs that satisfy the condition also satisfy the event.`], w) : null
    return {
      t: `${c} Given that ${B[0]}, the probability that ${A[0]} is${m ? '' : ' ______.'}`,
      ...(m ? { mcq } : { nat: { v: key, dp: 3 } }),
      ap: 'All 36 ordered pairs are equally likely. The condition cuts the sample space down, so count only inside it.', con: ['Conditional probability', 'Reduced sample space'],
      st: [['Pairs that satisfy the condition', `${b.length} pairs: ${L(b)}.`], ['Among them, pairs with the event', `${ab.length} pair${ab.length > 1 ? 's' : ''}: ${L(ab)}.`], ['Divide', `$$\\frac{${ab.length}}{${b.length}} = ${fx(key, 4)}$$`]],
      pit: ['Pairs are ordered: (1, 2) and (2, 1) are two different outcomes.'],
      chk: () => { let [x, y] = [0, 0]; for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) if (B[1](i, j)) { y++; if (A[1](i, j)) x++ } return m ? near(x / y, key) : x / y },
    }
  },
})

/* ── Expectation ── */
F({
  id: 'prob-exp-uniform', s: 'prob', tp: 'rv', m: 2, w: 1.1, lv: 3, tpl: 'prob.expect', tags: ['expectation', 'uniform-distribution', 'continuous-random-variable'], basis: ['cse-2025-2-cs-55', 'cse-2014-1-cs-2', 'cse-2011-cs-33', 'cse-2024-2-cs-34'],
  gen(r) {
    const v = r.pick(['order', 'order', 'gap', 'point', 'longer'])
    const a = r.pick([1, 2, 3, 5, 6, 10, 12, 20, 30, 60])
    if (v === 'order') {
      const n = r.int(2, 5)
      const j = r.pick([1, n, n, r.int(1, n)])
      const c = r.pick([0, 0, 2, 5, 10])
      const what = j === n ? 'largest' : j === 1 ? 'smallest' : `${['', '', 'second', 'third', 'fourth'][j]} smallest`
      const key = c + (a * j) / (n + 1)
      const s = r.pick([0, 1])
      const intro = s ? `A client sends the same request to ${n} servers at the same time. The response times, in milliseconds, are independent and uniformly distributed over $(${c}, ${c + a})$. ` : `Let ${n === 2 ? '$X_1$ and $X_2$' : n === 3 ? '$X_1$, $X_2$ and $X_3$' : `$X_1, \\dots, X_{${n}}$`} be independent random variables, each uniformly distributed over the interval $(${c}, ${c + a})$. `
      const q = s ? (j === 1 ? 'The expected time until the first response arrives, in milliseconds, is ______.' : j === n ? 'The expected time until all the responses have arrived, in milliseconds, is ______.' : `The expected time until ${j} of the responses have arrived, in milliseconds, is ______.`) : `The expected value of the ${what} of them is ______.`
      const F_ = (u) => sum(range(j, n).map((i) => C(n, i) * u ** i * (1 - u) ** (n - i)))
      return {
        t: intro + q, nat: nt(key, 2), ap: 'Scale the variables to $(0, 1)$. Then find the distribution of the ordered value, or use the fact that the points cut the interval into parts of equal expected length.', con: ['Minimum and maximum of variables', 'Expectation from the CDF'],
        st: [['Scale', `Write $X_i = ${c ? `${c} + ` : ''}${co(a)}U_i$ with $U_i$ uniform on $(0, 1)$. The order is kept.`],
          j === n ? ['Distribution', `$P(\\max U_i \\le u) = u^{${n}}$, so the density is $${n}${pz('u', n - 1)}$ and $E[\\max U_i] = \\int_0^1 ${n}u^{${n}}\\,du = \\frac{${n}}{${n + 1}}$.`] : j === 1 ? ['Distribution', `$P(\\min U_i > u) = (1 - u)^{${n}}$, so $E[\\min U_i] = \\int_0^1 (1 - u)^{${n}}\\,du = \\frac{1}{${n + 1}}$.`] : ['Use symmetry', `The ${n} points cut $(0, 1)$ into ${n + 1} parts. By symmetry each part has the expected length $\\frac{1}{${n + 1}}$, so the ${what} point is at $\\frac{${j}}{${n + 1}}$ on average.`],
          ['Scale back', `$${c ? `${c} + ` : ''}${a} \\times \\frac{${j}}{${n + 1}} = ${fx(key, 4)}$`]],
        sc: `For $n$ uniform points on $(0, 1)$, the expected value of the $j$-th smallest is $\\frac{j}{n + 1}$.`,
        pit: ['The mean of one variable is the middle of the interval. The mean of a maximum or a minimum is not.'],
        chk: () => c + a * quad((u) => 1 - F_(u), 0, 1),
      }
    }
    if (v === 'gap') {
      const sq = r.bool()
      const key = sq ? (a * a) / 6 : a / 3
      const s = r.pick([[`Two points are chosen independently and uniformly at random on a line segment of length ${a}.`, 'the distance between them'], [`Two jobs arrive at independent times, each uniformly distributed over an interval of ${a} seconds.`, 'the time between the two arrivals, in seconds,'], [`Let $X$ and $Y$ be independent random variables, each uniformly distributed over $(0, ${a})$.`, '$|X - Y|$']])
      return {
        t: `${s[0]} The expected value of ${sq ? 'the square of ' : ''}${s[1].replace(sq ? ', in seconds,' : /$^/, ',')} is ______.`.replace('arrivals, is', 'arrivals (in seconds) is'), nat: nt(key, 2), ap: sq ? 'For the square, the absolute value plays no role. Use $E[(X - Y)^2] = \\operatorname{Var}(X) + \\operatorname{Var}(Y)$ when the means are equal.' : 'The distance is the larger value minus the smaller value. Use the expected values of the maximum and the minimum.', con: ['Uniform distribution', 'Linearity of expectation'],
        st: sq ? [['Expand', '$E[(X - Y)^2] = \\operatorname{Var}(X - Y) + (E[X] - E[Y])^2 = \\operatorname{Var}(X) + \\operatorname{Var}(Y)$'], ['Variance of one variable', `$\\frac{${a}^2}{12} = ${fx((a * a) / 12, 4)}$`], ['Add', `$2 \\times ${fx((a * a) / 12, 4)} = ${fx(key, 4)}$`]] : [['Maximum and minimum', `$E[\\max] = \\frac{2}{3} \\times ${a}$ and $E[\\min] = \\frac{1}{3} \\times ${a}$.`], ['Subtract', `By linearity, $E[|X - Y|] = \\frac{2 \\times ${a}}{3} - \\frac{${a}}{3} = \\frac{${a}}{3} = ${fx(key, 4)}$.`]],
        pit: [sq ? `Squaring the expected distance $${a}/3$ gives ${fx((a * a) / 9, 3)}, which is too small: $E[D^2] \\ne (E[D])^2$.` : '$E[X] - E[Y] = 0$ is not the expected distance, because the sign must be removed before averaging.'],
        chk: () => quad((d) => (sq ? d * d : d) * (2 * (a - d)) / (a * a), 0, a),
      }
    }
    if (v === 'point') {
      const c = r.pick([1, 2, 3, 4, 6, 7, 8, 9])
      const L = r.pick([1, 10, 20])
      const x = (c * L) / 10
      const key = L / 2 + x - (x * x) / L
      return {
        t: `A stick of length ${L} metre${L > 1 ? 's' : ''} has a mark at a distance of ${fx(x)} metre${x === 1 ? '' : 's'} from its left end. The stick is cut at a point chosen uniformly at random along its length. The expected length, in metres, of the piece that contains the mark is ______.`, nat: nt(key, 2),
        ap: 'Let the cut be at $u$. The piece with the mark is the left one when $u$ is beyond the mark and the right one otherwise. Integrate its length.', con: ['Expectation of a function', 'Uniform distribution'],
        st: [['Length as a function of the cut', `If $u > ${fx(x)}$, the mark is on the left piece, of length $u$. If $u < ${fx(x)}$, it is on the right piece, of length $${L} - u$.`], ['Integrate', `$$\\frac{1}{${L}}\\left[\\int_0^{${fx(x)}} (${L} - u)\\,du + \\int_{${fx(x)}}^{${L}} u\\,du\\right]$$`], ['Evaluate', `$\\frac{1}{${L}}(${fx(L * x - (x * x) / 2, 4)} + ${fx((L * L - x * x) / 2, 4)}) = ${fx(key, 4)}$`]],
        pit: [`The answer is more than half of the length. A longer piece is more likely to contain the mark.`],
        chk: () => (quad((u) => L - u, 0, x) + quad((u) => u, x, L)) / L,
      }
    }
    const lng = r.bool()
    const L = r.pick([1, 4, 8, 10, 12, 20, 24, 36])
    const key = (lng ? 3 : 1) * L / 4
    return {
      t: `A stick of length ${L} is broken into two pieces at a point chosen uniformly at random along its length. The expected length of the ${lng ? 'longer' : 'shorter'} piece is ______.`, nat: nt(key, 2), ap: 'The shorter piece is the distance from the break point to the nearer end. Find its distribution first.', con: ['Uniform distribution', 'Expectation of a minimum'],
      st: [['Shorter piece', `The distance from a uniform point to the nearer end is uniform on $(0, ${fx(L / 2)})$, so its mean is $${fx(L / 4, 3)}$.`], [lng ? 'Longer piece' : 'Check with the longer piece', `The two lengths add up to ${L}, so the longer piece has the mean $${L} - ${fx(L / 4, 3)} = ${fx((3 * L) / 4, 3)}$.`]],
      pit: [`Each fixed piece (say, the left one) has the mean ${fx(L / 2)}. Choosing the ${lng ? 'longer' : 'shorter'} one changes the mean.`],
      chk: () => (quad((u) => (lng ? L - u : u), 0, L / 2) + quad((u) => (lng ? u : L - u), L / 2, L)) / L,
    }
  },
})
F({
  id: 'prob-exp-count', s: 'prob', tp: 'stats', m: 2, w: 1.1, lv: 3, tpl: 'prob.expect', tags: ['expectation', 'linearity', 'permutations'], basis: ['cse-2019-cs-46', 'cse-2021-1-cs-35', 'cse-2013-cs-24', 'cse-2014-2-cs-2'],
  gen(r) {
    const con = ['Linearity of expectation', 'Indicator variables']
    const ap = 'Write the count as a sum of 0-1 variables. The expectation of the sum is the sum of the probabilities, even when the variables depend on each other.'
    const v = r.pick(['bins', 'one', 'pairs', 'near', 'desc', 'inv', 'runs', 'pat', 'coupon', 'faces'])
    const mk = (t, key, st, pit, chk) => ({ t, nat: nt(key, 2), ap, con, st, pit: [pit], chk })
    const avg = (xs, f) => sum(xs.map(f)) / xs.length
    if (['bins', 'one', 'pairs'].includes(v)) {
      const m = r.int(3, 6)
      const n = r.int(3, m > 4 ? 6 : 7)
      const s = r.pick([[`${n} keys are inserted into a hash table with ${m} slots that uses chaining. Each key goes to a uniformly random slot, independently of the others.`, 'slots', 'keys', 'key'], [`${n} jobs are assigned to ${m} machines. Each job goes to a uniformly random machine, independently of the others.`, 'machines', 'jobs', 'job']])
      const all = () => tuples(range(0, m - 1), n)
      const cnt = (t) => range(0, m - 1).map((i) => t.filter((x) => x === i).length)
      if (v === 'bins') { const key = m * ((m - 1) / m) ** n; return mk(`${s[0]} The expected number of ${s[1]} that receive no ${s[3]} is ______.`, key, [['One slot or machine', `It stays empty when all ${n} ${s[2]} go elsewhere: probability $\\left(\\frac{${m - 1}}{${m}}\\right)^{${n}} = ${fx(key / m, 5)}$.`], ['Add over all of them', `$${m} \\times ${fx(key / m, 5)} = ${fx(key, 4)}$`]], 'The events "empty" are not independent, but linearity does not need independence.', () => avg(all(), (t) => cnt(t).filter((x) => !x).length)) }
      if (v === 'one') { const key = n * ((m - 1) / m) ** (n - 1); return mk(`${s[0]} The expected number of ${s[1]} that receive exactly one ${s[3]} is ______.`, key, [['One slot or machine', `Exactly one of the ${n} ${s[2]} goes there: $${n} \\times \\frac{1}{${m}} \\times \\left(\\frac{${m - 1}}{${m}}\\right)^{${n - 1}} = ${fx(key / m, 5)}$.`], ['Add over all of them', `$${m} \\times ${fx(key / m, 5)} = ${fx(key, 4)}$`]], `Leaving out the factor ${n} counts only one particular ${s[3]}.`, () => avg(all(), (t) => cnt(t).filter((x) => x === 1).length)) }
      const key = C(n, 2) / m
      return mk(`${s[0]} The expected number of pairs of ${s[2]} that share the same ${s[1].slice(0, -1)} is ______.`, key, [['One pair', `Whatever the first of the pair gets, the second gets the same with probability $\\frac{1}{${m}}$.`], ['Add over the pairs', `There are $\\binom{${n}}{2} = ${C(n, 2)}$ pairs, so the expected number is $\\frac{${C(n, 2)}}{${m}} = ${fx(key, 4)}$.`]], 'Three in the same place form three pairs, and all of them count.', () => avg(all(), (t) => sum(cnt(t).map((x) => (x * (x - 1)) / 2))))
    }
    if (['near', 'desc', 'inv'].includes(v)) {
      const n = r.int(4, v === 'near' ? 7 : 7)
      const N = r.pick([n, n, 10, 12, 20])
      const intro = `Let $\\pi$ be a permutation of $\\{1, 2, \\dots, ${N}\\}$ chosen uniformly at random.`
      const small = (g, form) => { const xs = perms(range(1, 6)); if (Math.abs(avg(xs, g) - form(6)) > 1e-9) return NaN; return form(N) }
      if (v === 'near') { const d = r.pick([1, 2]); const form = (z) => (2 * (z - d)) / z; return mk(`${intro} The expected number of positions $i$ for which $|\\pi(i) - i| = ${d}$ is ______.`, form(N), [['Allowed pairs', `$\\pi(i)$ must be $i - ${d}$ or $i + ${d}$. The number of pairs $(i, j)$ with $|i - j| = ${d}$ is $2(${N} - ${d}) = ${2 * (N - d)}$.`], ['One pair', `$P(\\pi(i) = j) = \\frac{1}{${N}}$ for every $i$ and $j$.`], ['Add', `$\\frac{${2 * (N - d)}}{${N}} = ${fx(form(N), 4)}$`]], 'Positions near the two ends have only one allowed value, not two.', () => small((p) => p.filter((x, i) => Math.abs(x - i - 1) === d).length, form)) }
      if (v === 'desc') { const form = (z) => (z - 2) / 3; return mk(`${intro} A position $i$ with $1 < i < ${N}$ is called a *peak* if $\\pi(i) > \\pi(i-1)$ and $\\pi(i) > \\pi(i+1)$. The expected number of peaks is ______.`, form(N), [['One position', 'Among three neighbouring values, each is equally likely to be the largest. The middle one is the largest with probability $\\frac{1}{3}$.'], ['Add over the positions', `There are ${N - 2} inner positions: $\\frac{${N - 2}}{3} = ${fx(form(N), 4)}$.`]], 'The two comparisons are not independent, so the probability is not $\\frac{1}{2} \\times \\frac{1}{2}$.', () => small((p) => range(1, 4).filter((i) => p[i] > p[i - 1] && p[i] > p[i + 1]).length, form)) }
      const form = (z) => sum(range(1, z).map((i) => 1 / i))
      return mk(`${intro} The value $\\pi(i)$ is called a *left-to-right maximum* if it is greater than all the values $\\pi(1), \\dots, \\pi(i-1)$; $\\pi(1)$ is always one. The expected number of left-to-right maxima is ______.`, form(N), [['One position', 'Among the first $i$ values, each position is equally likely to hold the largest. So position $i$ is a left-to-right maximum with probability $\\frac{1}{i}$.'], ['Add over the positions', `$1 + \\frac{1}{2} + \\dots + \\frac{1}{${N}} = ${fx(form(N), 4)}$`]], 'The probability is $1/i$, not $1/2$. The value must beat all the earlier values.', () => small((p) => p.filter((x, i) => p.slice(0, i).every((y) => y < x)).length, form))
    }
    if (v === 'runs' || v === 'pat') {
      const n = r.int(5, 12)
      const p = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 5]])
      const q = p[0] / p[1]
      const E = (g) => sum(tuples([1, 0], n).map((t) => t.reduce((a, x) => a * (x ? q : 1 - q), 1) * g(t)))
      const intro = `A coin shows heads with probability $${p[0]}/${p[1]}$. It is tossed ${n} times, independently.`
      if (v === 'runs') { const key = 1 + 2 * q * (1 - q) * (n - 1); return mk(`${intro} A *run* is a maximal block of consecutive equal results; for example, HHTHHH has three runs. The expected number of runs is ______.`, key, [['Count the borders', 'The number of runs is 1 plus the number of neighbouring tosses with different results.'], ['One pair of neighbours', `They differ with probability $2 \\times \\frac{${p[0]}}{${p[1]}} \\times \\frac{${p[1] - p[0]}}{${p[1]}} = ${fx(2 * q * (1 - q), 4)}$.`], ['Add', `$1 + ${n - 1} \\times ${fx(2 * q * (1 - q), 4)} = ${fx(key, 4)}$`]], 'Do not forget the first run, which needs no change before it.', () => E((t) => 1 + range(1, n - 1).filter((i) => t[i] !== t[i - 1]).length)) }
      const L = r.pick([['HH', 2], ['HT', 1], ['HHT', 2], ['HTH', 2], ['HHH', 3]])
      const one = q ** L[1] * (1 - q) ** (L[0].length - L[1])
      const pos = n - L[0].length + 1
      return mk(`${intro} The expected number of times that the pattern ${L[0]} appears as consecutive tosses (overlapping appearances are all counted) is ______.`, pos * one, [['One starting position', `The pattern starts at a fixed position with probability ${fx(one, 5)}, because the tosses are independent.`], ['Number of positions', `A pattern of length ${L[0].length} can start at $${n} - ${L[0].length} + 1 = ${pos}$ positions.`], ['Add', `$${pos} \\times ${fx(one, 5)} = ${fx(pos * one, 4)}$`]], `The pattern cannot start at the last ${L[0].length - 1} position${L[0].length > 2 ? 's' : ''}.`, () => E((t) => range(0, pos - 1).filter((i) => [...L[0]].every((c, z) => t[i + z] === (c === 'H' ? 1 : 0))).length))
    }
    if (v === 'faces') {
      const n = r.int(2, 6)
      const key = 6 * (1 - (5 / 6) ** n)
      return mk(`A fair six-sided die is rolled ${n} times. The expected number of different faces that appear at least once is ______.`, key, [['One face', `A given face appears at least once with probability $1 - \\left(\\frac{5}{6}\\right)^{${n}} = ${fx(key / 6, 5)}$.`], ['Add over the six faces', `$6 \\times ${fx(key / 6, 5)} = ${fx(key, 4)}$`]], 'It is easier to find the chance that a face is missing than to list the cases with 1, 2, 3, … faces.', () => avg(tuples(range(1, 6), n), (t) => new Set(t).size))
    }
    const n = r.int(3, 9)
    const have = r.int(0, n - 2)
    const key = n * sum(range(1, n - have).map((i) => 1 / i))
    const s = r.pick([[`Each packet of a snack contains one of ${n} different cards, chosen uniformly at random and independently.`, 'packets', 'cards'], [`A program repeatedly calls a function that returns one of ${n} different values, uniformly at random and independently.`, 'calls', 'values']])
    return mk(`${s[0]} ${have ? `A person has already seen ${have} different ${s[2]}. The expected number of further ${s[1]} needed to see all the ${n} ${s[2]} is ______.` : `The expected number of ${s[1]} needed to see all the ${n} ${s[2]} is ______.`}`, key, [['One stage', `When $i$ ${s[2]} are missing, the next one is new with probability $\\frac{i}{${n}}$, so the expected wait is $\\frac{${n}}{i}$.`], ['Add the stages', `$${n}\\left(${range(1, n - have).reverse().map((i) => (i === 1 ? '1' : `\\frac{1}{${i}}`)).join(' + ')}\\right) = ${fx(key, 4)}$`]], 'The last missing one takes the longest: its expected wait alone is the total number of kinds.', () => { const P = Array(n + 1).fill(0); P[have] = 1; let e = 0; for (let t = 0; t < 4000; t++) { e += 1 - P[n]; for (let i = n; i > have; i--) P[i] = (P[i] * i) / n + (P[i - 1] * (n - i + 1)) / n; P[have] = (P[have] * have) / n } return e })
  },
})
F({
  id: 'prob-var-lin', s: 'prob', tp: 'stats', m: 1, w: 0.9, tpl: 'prob.expect', tags: ['variance', 'covariance', 'expectation'], basis: ['cse-2011-cs-18', 'cse-2021-2-cs-29', 'cse-2014-2-cs-2'],
  gen(r) {
    const v = r.pick(['indep', 'cov', 'cov', 'second', 'data', 'solve'])
    const [a, b] = [r.int(1, 4), r.pick([-4, -3, -2, -1, 1, 2, 3])]
    const c = r.int(-6, 9)
    const expr = `${co(a)}X ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}Y${c ? ` ${sgnp(c)}` : ''}`
    if (v === 'indep' || v === 'cov' || v === 'solve') {
      const [sx, sy] = [r.int(1, 5), r.int(1, 5)]
      const cov = v === 'indep' ? 0 : r.pick(range(-sx * sy + 1, sx * sy - 1).filter((x) => x))
      if (cov === undefined) return this.gen(r)
      const key = a * a * sx * sx + b * b * sy * sy + 2 * a * b * cov
      const chk = () => { let e2 = 0; const rho = cov / (sx * sy); for (const s of [1, -1]) for (const t of [1, -1]) e2 += ((1 + s * t * rho) / 4) * (a * s * sx + b * t * sy) ** 2; return Math.round(e2 * 1e9) / 1e9 }
      const terms = [['Formula', `$$\\operatorname{Var}(aX + bY + c) = a^2\\operatorname{Var}(X) + b^2\\operatorname{Var}(Y) + 2ab\\operatorname{Cov}(X, Y)$$ The added constant has no effect.`]]
      if (v === 'solve') return {
        t: `Let $X$ and $Y$ be random variables with $\\operatorname{Var}(X) = ${sx * sx}$, $\\operatorname{Var}(Y) = ${sy * sy}$ and $\\operatorname{Var}(${expr}) = ${key}$. The covariance of $X$ and $Y$ is ______.`, nat: cov, ap: 'Write the variance of the linear combination. The covariance is the only unknown.', con: ['Variance of a linear combination', 'Covariance'],
        st: [...terms, ['Substitute', `$${key} = ${a * a} \\times ${sx * sx} + ${b * b} \\times ${sy * sy} + 2(${a})(${b})\\operatorname{Cov}(X, Y) = ${a * a * sx * sx + b * b * sy * sy} ${sgnp(2 * a * b)}\\operatorname{Cov}(X, Y)$`], ['Solve', `$\\operatorname{Cov}(X, Y) = \\frac{${key} - ${a * a * sx * sx + b * b * sy * sy}}{${2 * a * b}} = ${cov}$`]], pit: ['Covariance can be negative. Variance cannot.'], chk: () => (chk() === key ? cov : NaN),
      }
      const sd = r.bool()
      return {
        t: `${v === 'indep' ? 'Let $X$ and $Y$ be independent random variables' : 'Let $X$ and $Y$ be random variables'} with ${sd ? `standard deviations ${sx} and ${sy}` : `variances ${sx * sx} and ${sy * sy}`}, respectively${v === 'cov' ? `, and covariance ${cov}` : ''}. The variance of $${expr}$ is ______.`, nat: key, ap: 'Constants come out of a variance squared, an added constant disappears, and the covariance term is zero only for uncorrelated variables.', con: ['Variance of a linear combination', v === 'cov' ? 'Covariance' : 'Independence'],
        st: [...terms, ['Substitute', `$${a * a} \\times ${sx * sx} + ${b * b} \\times ${sy * sy}${v === 'cov' ? ` + 2(${a})(${b})(${cov})` : ''} = ${key}$`]],
        pit: [b < 0 ? 'Variances add even when the variables are subtracted, because $b$ is squared.' : sd ? 'Square the standard deviations before using the formula.' : 'The coefficients must be squared.'], chk,
      }
    }
    if (v === 'second') {
      const [mu, sg, d] = [r.int(-4, 6), r.int(1, 5), r.pick([-3, -2, -1, 0, 1, 2, 3])]
      const key = sg * sg + (mu + d) ** 2
      const e = d ? `(X ${sgnp(d)})^2` : 'X^2'
      return {
        t: `A random variable $X$ has mean ${mu} and standard deviation ${sg}. The value of $E[${e}]$ is ______.`, nat: key, ap: 'For any random variable $Z$, $E[Z^2] = \\operatorname{Var}(Z) + (E[Z])^2$. A shift changes the mean but not the variance.', con: ['Second moment', 'Variance'],
        st: [['Mean and variance', `$Z = ${d ? `X ${sgnp(d)}` : 'X'}$ has mean $${mu + d}$ and variance $${sg}^2 = ${sg * sg}$.`], ['Second moment', `$E[Z^2] = ${sg * sg} + (${mu + d})^2 = ${key}$`]], pit: [`$(E[Z])^2 = ${(mu + d) ** 2}$ alone is too small, because the spread also adds to the mean square.`], chk: () => ((mu + sg + d) ** 2 + (mu - sg + d) ** 2) / 2,
      }
    }
    const [n1, n2] = [r.pick([10, 20, 30, 40]), r.pick([10, 20, 30, 60])]
    const [m1, m2] = r.sample(range(4, 20), 2)
    const [s1, s2] = [r.int(1, 5), r.int(1, 5)]
    const N = n1 + n2
    const mean = (n1 * m1 + n2 * m2) / N
    const key = (n1 * (s1 * s1 + m1 * m1) + n2 * (s2 * s2 + m2 * m2)) / N - mean * mean
    return {
      t: `A data set of ${n1} numbers has mean ${m1} and standard deviation ${s1}. Another data set of ${n2} numbers has mean ${m2} and standard deviation ${s2}. (The variance is the average of the squared deviations from the mean.) The variance of the combined data set of ${N} numbers is ______.`, nat: nt(key, 2), ap: 'Sums and sums of squares can be added over the two sets. Means and variances cannot, so convert first.', con: ['Mean and variance', 'Combined data'],
      st: [['Combined mean', `$\\frac{${n1} \\times ${m1} + ${n2} \\times ${m2}}{${N}} = ${fx(mean, 4)}$`], ['Combined mean of squares', `$\\frac{${n1}(${s1 * s1} + ${m1 * m1}) + ${n2}(${s2 * s2} + ${m2 * m2})}{${N}} = ${fx(key + mean * mean, 4)}$`], ['Variance', `$${fx(key + mean * mean, 4)} - ${fx(mean, 4)}^2 = ${fx(key, 4)}$`]], pit: ['The average of the two variances ignores the distance between the two means.'],
      chk: () => { const xs = [...range(1, n1).map((i) => m1 + (i % 2 ? s1 : -s1)), ...range(1, n2).map((i) => m2 + (i % 2 ? s2 : -s2))]; const mu = sum(xs) / N; return sum(xs.map((x) => (x - mu) ** 2)) / N },
    }
  },
})
F({
  id: 'prob-pmf', s: 'prob', tp: 'stats', m: 2, w: 0.9, tpl: 'prob.expect', tags: ['expectation', 'variance', 'rv'], basis: ['cse-2026-1-cs-48', 'cse-2011-cs-18', 'cse-2014-2-cs-2'],
  gen(r) {
    const n = r.int(4, 5)
    const xs = r.sample(range(-2, 8), n).sort((a, b) => a - b)
    const w = xs.map(() => r.int(1, 5))
    const W = sum(w)
    const E = (f) => sum(xs.map((x, i) => (w[i] / W) * f(x)))
    const mu = E((x) => x)
    const vr = E((x) => x * x) - mu * mu
    const ask = r.pick(['var', 'sd', 'cond', 'sq', 'k'])
    const mid = xs[r.int(1, n - 3)]
    const cx = xs.filter((x) => x > mid)
    const cw = w.filter((_, i) => xs[i] > mid)
    const a = r.int(2, 4)
    const key = { var: vr, sd: Math.sqrt(vr), cond: sum(cx.map((x, i) => x * cw[i])) / sum(cw), sq: E((x) => (x - a) ** 2), k: mu }[ask]
    const t = tbl(['$x$', ...xs.map((x) => `$${x}$`)], [['$P(X = x)$', ...w.map((c) => `$${co(c)}k$`)]])
    const q = { var: 'The variance of $X$', sd: 'The standard deviation of $X$', cond: `The conditional expectation $E[X \\mid X > ${mid}]$`, sq: `The value of $E[(X - ${a})^2]$`, k: 'The expected value of $X$' }[ask]
    const eq = (f, g) => `$\\frac{1}{${W}}\\left(${xs.map((x, i) => `${w[i]} \\times ${g(x)}`).join(' + ')}\\right) = ${fx(E(f), 4)}$`
    return {
      t: `The probability distribution of a discrete random variable $X$ is given below, where $k$ is a constant.\n\n${t}\n\n${q} is ______.`, nat: nt(key, 2),
      ap: 'The probabilities add up to 1, which fixes $k$. Then use the definition of the expectation that is asked for.', con: ['Discrete distribution', { var: 'Variance', sd: 'Standard deviation', cond: 'Conditional expectation', sq: 'Expectation of a function', k: 'Expectation' }[ask]],
      st: [['Find $k$', `$(${w.join(' + ')})k = ${W}k = 1$, so $k = \\frac{1}{${W}}$.`],
        ...(ask === 'cond' ? [['Restrict to the condition', `$X > ${mid}$ leaves the values ${cx.join(', ')} with weights ${cw.join(', ')}. The total weight is ${sum(cw)}.`], ['Average', `$$\\frac{${cx.map((x, i) => `${cw[i]} \\times ${par(x)}`).join(' + ')}}{${sum(cw)}} = ${fx(key, 4)}$$`]]
          : ask === 'sq' ? [['Average the function', eq((x) => (x - a) ** 2, (x) => (x - a) ** 2)]]
            : [['Mean', eq((x) => x, par)], ...(ask === 'k' ? [] : [['Mean of the square', eq((x) => x * x, (x) => x * x)], ['Variance', `$${fx(vr + mu * mu, 4)} - ${mu < 0 ? `(${fx(mu, 4)})` : fx(mu, 4)}^2 = ${fx(vr, 4)}$${ask === 'sd' ? `, and the standard deviation is its square root, ${fx(key, 4)}` : ''}.`]])])],
      pit: [ask === 'cond' ? `Divide by the probability of the condition, $\\frac{${sum(cw)}}{${W}}$. Without this the value is not an average.` : ask === 'sd' ? 'The standard deviation is the square root of the variance.' : ask === 'sq' ? `$E[(X - ${a})^2]$ is the variance only when ${a} is the mean.` : 'Use the weighted average, not the plain average of the values.'],
      chk: () => { const ys = xs.flatMap((x, i) => Array(w[i]).fill(x)); const m = sum(ys) / ys.length; if (ask === 'k') return m; if (ask === 'cond') { const z = ys.filter((y) => y > mid); return sum(z) / z.length } const V = sum(ys.map((y) => (y - (ask === 'sq' ? a : m)) ** 2)) / ys.length; return ask === 'sd' ? Math.sqrt(V) : V },
    }
  },
})

/* ── Named distributions and densities ── */
F({
  id: 'prob-dist-named', s: 'prob', tp: 'rv', m: 1, w: 1.2, tpl: 'prob.dist', tags: ['poisson', 'binomial-distribution', 'normal-distribution'], basis: ['cse-2013-cs-2', 'cse-2017-2-cs-31', 'cse-2017-1-cs-19', 'cse-2021-2-cs-22'],
  gen(r) {
    const v = r.pick(['pratio', 'pratio', 'psum', 'binmv', 'binmv', 'normsym', 'normsym', 'normcut'])
    const pois = (l, k) => (Math.exp(-l) * l ** k) / fact(k)
    if (v === 'pratio') {
      const a = r.int(0, 3)
      const d = r.pick([1, 1, 2])
      const [p, q] = r.pick([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [2, 3]])
      // p P(X = a) = q P(X = a + d)
      const ff = fact(a + d) / fact(a)
      const l = ((p * ff) / q) ** (1 / d)
      if (l > 8) return this.gen(r)
      const ask = r.pick(['mean', 'zero', 'second', 'atleast'])
      const key = { mean: l, zero: Math.exp(-l), second: l + l * l, atleast: 1 - Math.exp(-l) }[ask]
      if (key < 0.01 || ((ask === 'zero' || ask === 'atleast') && key > 0.98)) return this.gen(r)
      const lhs = (m, k) => `${co(m)}P(X = ${k})`
      return {
        t: `A random variable $X$ has a Poisson distribution with $${lhs(p, a)} = ${lhs(q, a + d)}$. The value of $${{ mean: 'E[X]', zero: 'P(X = 0)', second: 'E[X^2]', atleast: R`P(X \ge 1)` }[ask]}$ is ______.`,
        nat: nt(key, ask === 'zero' || ask === 'atleast' ? 3 : 2), ap: 'Write both probabilities with the Poisson formula. The exponential cancels and leaves a simple equation for the mean $\\lambda$.', con: ['Poisson distribution', 'Mean and variance'],
        st: [['Write the condition', `$$${co(p)}\\frac{e^{-\\lambda}\\lambda^{${a}}}{${a}!} = ${co(q)}\\frac{e^{-\\lambda}\\lambda^{${a + d}}}{${a + d}!}$$`], ['Solve for $\\lambda$', `$\\lambda${d > 1 ? '^2' : ''} = \\frac{${p} \\times ${a + d}!}{${q} \\times ${a}!} = ${fx((p * ff) / q, 4)}$${d > 1 ? `, so $\\lambda = ${fx(l, 4)}$` : ''}.`],
          ['Answer', { mean: `The mean of a Poisson variable is $\\lambda = ${fx(l, 4)}$.`, zero: `$P(X = 0) = e^{-\\lambda} = e^{-${fx(l, 4)}} = ${fx(key, 4)}$`, second: `The variance is also $\\lambda$, so $E[X^2] = \\lambda + \\lambda^2 = ${fx(key, 4)}$.`, atleast: `$P(X \\ge 1) = 1 - e^{-\\lambda} = 1 - e^{-${fx(l, 4)}} = ${fx(key, 4)}$` }[ask]]],
        pit: [ask === 'second' ? '$E[X^2]$ is not $\\lambda^2$. The variance must be added.' : 'Keep the factorials. They do not cancel.'],
        chk: () => { const P = range(0, 80).map((k) => pois(l, k)); if (!near(p * P[a], q * P[a + d])) return NaN; return { mean: sum(P.map((x, k) => k * x)), zero: P[0], second: sum(P.map((x, k) => k * k * x)), atleast: sum(P.slice(1)) }[ask] },
      }
    }
    if (v === 'psum') {
      const [l1, l2, t] = [r.int(1, 4), r.int(1, 4), r.pick([1, 0.5, 2])]
      const L = (l1 + l2) * t
      const k = r.int(0, 3)
      const key = sum(range(0, k).map((i) => pois(L, i)))
      if (key < 0.02 || key > 0.98) return this.gen(r)
      const w = t === 1 ? 'one second' : t === 2 ? 'two seconds' : 'half a second'
      return {
        t: `Read requests and write requests reach a server as independent Poisson processes with average rates of ${l1} and ${l2} requests per second, respectively. The probability that ${k ? `at most ${k} request${k > 1 ? 's' : ''} (of both kinds together)` : 'no request at all'} arrive${k ? '' : 's'} in ${w} is ______.`, nat: { v: key, dp: 3 },
        ap: 'The sum of independent Poisson variables is a Poisson variable whose mean is the sum of the means. Scale the mean to the length of the interval.', con: ['Poisson distribution', 'Sum of independent variables'],
        st: [['Mean number of requests', `$(${l1} + ${l2}) \\times ${t} = ${L}$ in ${w}.`], ['Probability', `$$${range(0, k).map((i) => (i < 2 ? (i ? `${L}\\,e^{-${L}}` : `e^{-${L}}`) : `\\frac{${L}^{${i}}}{${i}!}e^{-${L}}`)).join(' + ')} = ${fx(key, 4)}$$`]], pit: [k ? '"At most" includes the case of no request.' : 'Scale the mean to the interval before using the formula.'],
        chk: () => { let s = 0; for (let i = 0; i <= k; i++) for (let j = 0; i + j <= k; j++) s += pois(l1 * t, i) * pois(l2 * t, j); return s },
      }
    }
    if (v === 'binmv') {
      const [n, [a, b]] = [r.int(4, 18), r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]])]
      const p = a / b
      const [mu, vr] = [(n * a) / b, (n * a * (b - a)) / (b * b)]
      if (Math.abs(vr * 100 - Math.round(vr * 100)) > 1e-9 || Math.abs(mu * 10 - Math.round(mu * 10)) > 1e-9) return this.gen(r)
      const ask = r.pick(['n', 'p1', 'pk'])
      const k = Math.min(n, r.int(1, 3))
      const pk = (z) => C(n, z) * p ** z * (1 - p) ** (n - z)
      const key = ask === 'n' ? n : ask === 'p1' ? 1 - pk(0) : pk(k)
      if (ask !== 'n' && (key < 0.02 || key > 0.98)) return this.gen(r)
      return {
        t: `A binomial random variable $X$ has mean ${fx(mu)} and variance ${fx(vr)}. ${ask === 'n' ? 'The number of trials is ______.' : `The value of $${ask === 'p1' ? R`P(X \ge 1)` : `P(X = ${k})`}$ is ______.`}`, nat: ask === 'n' ? n : { v: key, dp: 3 },
        ap: 'The mean is $np$ and the variance is $np(1 - p)$. Their ratio gives $1 - p$ directly.', con: ['Binomial distribution', 'Mean and variance'],
        st: [['Find $p$', `$1 - p = \\frac{${fx(vr)}}{${fx(mu)}} = ${frac(b - a, b)}$, so $p = ${frac(a, b)}$.`], ['Find $n$', `$n = \\frac{${fx(mu)}}{p} = ${n}$`], ...(ask === 'n' ? [] : [['Probability', ask === 'p1' ? `$$1 - (1 - p)^{${n}} = 1 - \\left(${frac(b - a, b)}\\right)^{${n}} = ${fx(key, 4)}$$` : `$$\\binom{${n}}{${k}}\\left(${frac(a, b)}\\right)^{${k}}\\left(${frac(b - a, b)}\\right)^{${n - k}} = ${fx(key, 4)}$$`]])],
        pit: ['The ratio variance/mean gives the probability of failure, not of success.'],
        chk: () => { for (let N = 1; N <= 60; N++) { const q = mu / N; if (q <= 1 && near(N * q * (1 - q), vr)) { if (ask === 'n') return N; const P = range(0, N).map((z) => C(N, z) * q ** z * (1 - q) ** (N - z)); return ask === 'p1' ? sum(P.slice(1)) : P[k] } } return NaN },
      }
    }
    const mu = r.int(3, 20) * 5
    const d = r.int(2, 12)
    if (v === 'normsym') {
      const q = r.pick([0.05, 0.1, 0.12, 0.15, 0.18, 0.2, 0.25, 0.3, 0.35])
      const ask = r.pick(['mid', 'half', 'mean'])
      const what = r.pick([['The marks in a test are', 'mark', 'marks'], ['The lifetime of a battery, in hours, is', 'lifetime', 'hours'], ['The response time of a server, in milliseconds, is', 'response time', 'milliseconds']])
      if (ask === 'mean') return {
        t: `A random variable $X$ is normally distributed, and $P(X \\le ${mu - d}) = P(X \\ge ${mu + d + 2 * (d % 3)})$. The mean of $X$ is ______.`, nat: nt(mu + (d % 3), 1), ap: 'The normal density is symmetric about its mean. Equal tails on the two sides mean that the two cut points are at the same distance from the mean.', con: ['Normal distribution', 'Symmetry about the mean'],
        st: [['Use the symmetry', `$P(X \\le ${mu - d})$ and $P(X \\ge ${mu + d + 2 * (d % 3)})$ are tails on opposite sides. They are equal only when both points are equally far from the mean $\\mu$.`], ['Midpoint', `$\\mu = \\frac{${mu - d} + ${mu + d + 2 * (d % 3)}}{2} = ${mu + (d % 3)}$`]], pit: ['The variance cannot be found from this condition, and it is not needed.'],
        chk: () => (mu - d + mu + d + 2 * (d % 3)) / 2,
      }
      const key = ask === 'mid' ? 1 - 2 * q : 0.5 - q
      return {
        t: `${what[0]} normally distributed with mean ${mu}. The probability that a ${what[1]} is less than ${mu - d} is ${q}. The probability that a ${what[1]} is between ${ask === 'mid' ? mu - d : mu} and ${mu + d} is ______.`, nat: { v: key, dp: 2 }, ap: 'Mark the mean and the two cut points on the bell curve. Points at the same distance from the mean have equal tails.', con: ['Normal distribution', 'Symmetry about the mean'],
        st: [['The other tail', `${mu - d} and ${mu + d} are both ${d} away from the mean ${mu}, so $P(X > ${mu + d}) = P(X < ${mu - d}) = ${q}$.`], ['The part that is asked for', ask === 'mid' ? `$1 - ${q} - ${q} = ${fx(key)}$` : `Half of the probability lies above the mean: $0.5 - ${q} = ${fx(key)}$.`]], pit: ['No table of the normal distribution is needed. The symmetry is enough.'],
        chk: () => { let [lo, hi] = [0.01, 5]; const phi = (z) => 0.5 + quad((x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), 0, z, 400); for (let i = 0; i < 60; i++) { const z = (lo + hi) / 2; 1 - phi(z) > q ? (lo = z) : (hi = z) } const z = phi(lo) - 0.5; return ask === 'mid' ? 2 * z : z },
      }
    }
    const sg = r.pick([2, 4, 5, 8, 10])
    const PHI = { 0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 2: 0.9772, 2.5: 0.9938 }
    const [z1, z2] = [r.pick([0.5, 1, 1.5, 2]), r.pick([0.5, 1, 1.5, 2, 2.5])]
    const key = PHI[z1] + PHI[z2] - 1
    return {
      t: `Let $\\Phi$ be the distribution function of the standard normal variable, with $\\Phi(${z1}) = ${PHI[z1]}$${z1 === z2 ? '' : ` and $\\Phi(${z2}) = ${PHI[z2]}$`}. If $X$ is normally distributed with mean ${mu} and variance ${sg * sg}, then $P(${mu - z1 * sg} < X < ${mu + z2 * sg})$ is ______.`, nat: { v: key, dp: 3 }, ap: 'Change to the standard normal variable $Z = (X - \\mu)/\\sigma$. Then use $\\Phi(-z) = 1 - \\Phi(z)$.', con: ['Normal distribution', 'Standard normal variable'],
      st: [['Standardise', `$\\sigma = \\sqrt{${sg * sg}} = ${sg}$. The limits become $\\frac{${mu - z1 * sg} - ${mu}}{${sg}} = -${z1}$ and $\\frac{${mu + z2 * sg} - ${mu}}{${sg}} = ${z2}$.`], ['Use the table values', `$\\Phi(${z2}) - \\Phi(-${z1}) = ${PHI[z2]} - (1 - ${PHI[z1]}) = ${fx(key, 4)}$`]], pit: [`Divide by the standard deviation ${sg}, not by the variance ${sg * sg}.`],
      chk: () => { const y = quad((x) => Math.exp(-((x - mu) ** 2) / (2 * sg * sg)) / (sg * Math.sqrt(2 * Math.PI)), mu - z1 * sg, mu + z2 * sg); return Math.abs(y - key) < 2e-4 ? key : y },
    }
  },
})
F({
  id: 'prob-dist-cont', s: 'prob', tp: 'rv', m: 2, w: 1.2, tpl: 'prob.dist', tags: ['exponential-distribution', 'uniform-distribution', 'conditional-probability'], basis: ['cse-2021-1-cs-18', 'cse-2025-1-cs-46', 'cse-2019-cs-47', 'cse-2026-2-cs-4'],
  gen(r) {
    const v = r.pick(['mem', 'first', 'minp', 'root', 'ineq', 'life'])
    if (v === 'mem') {
      const [m, s, t] = [r.pick([2, 4, 5, 8, 10, 20]), r.int(1, 12), r.int(1, 12)]
      const upto = r.bool()
      const key = upto ? 1 - Math.exp(-t / m) : Math.exp(-t / m)
      if (key < 0.02 || key > 0.98) return this.gen(r)
      const w = r.pick([[`The lifetime of a component is exponentially distributed with a mean of ${m} years.`, `the component has already worked for ${s} year${s > 1 ? 's' : ''}`, upto ? `it fails within the next ${t} year${t > 1 ? 's' : ''}` : `it works for at least ${t} more year${t > 1 ? 's' : ''}`], [`The length of a phone call is exponentially distributed with a mean of ${m} minutes.`, `a call has already lasted ${s} minute${s > 1 ? 's' : ''}`, upto ? `it ends within the next ${t} minute${t > 1 ? 's' : ''}` : `it goes on for at least ${t} more minute${t > 1 ? 's' : ''}`]])
      return {
        t: `${w[0]} Given that ${w[1]}, the probability that ${w[2]} is ______.`, nat: { v: key, dp: 3 }, ap: 'The exponential distribution has no memory. The time already spent does not change the distribution of the remaining time.', con: ['Exponential distribution', 'Memoryless property'],
        st: [['Rate', `The mean is ${m}, so $\\lambda = \\frac{1}{${m}}$ and $P(X > x) = e^{-x/${m}}$.`], ['Condition on the past', `$$P(X > ${s + t} \\mid X > ${s}) = \\frac{e^{-${s + t}/${m}}}{e^{-${s}/${m}}} = e^{-${t}/${m}} = ${fx(Math.exp(-t / m), 4)}$$`], ...(upto ? [['Opposite event', `$1 - ${fx(Math.exp(-t / m), 4)} = ${fx(key, 4)}$`]] : [])],
        pit: [`Using ${s + t} in the exponent gives the unconditional probability.`, `The rate is $1/${m}$, not ${m}.`],
        chk: () => { const f = (x) => Math.exp(-x / m) / m; const T_ = s + 40 * m; const hi = quad(f, s + t, T_ + t); const all = quad(f, s, s + t) + hi; return Math.abs((upto ? 1 - hi / all : hi / all) - key) < 1e-5 ? key : NaN },
      }
    }
    if (v === 'first' || v === 'minp') {
      const [a, b] = r.sample([2, 3, 4, 5, 6, 8, 10, 12, 15, 20], 2)
      const L = 1 / a + 1 / b
      const t = r.int(1, 5)
      const ask = v === 'first' ? 'first' : r.pick(['mean', 'surv'])
      const key = ask === 'first' ? 1 / a / L : ask === 'mean' ? 1 / L : Math.exp(-t * L)
      if (key < 0.02) return this.gen(r)
      return {
        t: `Two processes P and Q start at the same time on two different processors. Their running times are independent and exponentially distributed with means ${a} ms and ${b} ms, respectively. ${{ first: 'The probability that P finishes before Q is ______.', mean: 'The expected time, in ms, until the first of the two finishes is ______.', surv: `The probability that neither of them has finished after ${t} ms is ______.` }[ask]}`, nat: ask === 'mean' ? nt(key, 2) : { v: key, dp: 3 }, ap: 'The minimum of two independent exponential variables is again exponential, and its rate is the sum of the two rates.', con: ['Exponential distribution', 'Minimum of two variables'],
        st: [['Rates', `$\\lambda_P = \\frac{1}{${a}}$ and $\\lambda_Q = \\frac{1}{${b}}$, so $\\lambda_P + \\lambda_Q = ${frac(a + b, a * b)}$.`], { first: ['P is first', `$$\\int_0^{\\infty} \\lambda_P e^{-\\lambda_P x}\\,e^{-\\lambda_Q x}\\,dx = \\frac{\\lambda_P}{\\lambda_P + \\lambda_Q} = ${frac(b, a + b)} = ${fx(key, 4)}$$`], mean: ['Mean of the minimum', `$$\\frac{1}{\\lambda_P + \\lambda_Q} = ${frac(a * b, a + b)} = ${fx(key, 4)}$$`], surv: ['Both still running', `$$e^{-\\lambda_P \\cdot ${t}} \\times e^{-\\lambda_Q \\cdot ${t}} = e^{-${t} \\times ${fx(L, 5)}} = ${fx(key, 4)}$$`] }[ask]],
        pit: [ask === 'first' ? 'The process with the smaller mean has the larger rate, so it is more likely to finish first.' : 'Add the rates, not the means.'],
        chk: () => { const S = (x) => Math.exp(-x / a) * Math.exp(-x / b); const y = ask === 'first' ? quad((x) => S(x) / a, 0, 300, 60000) : ask === 'mean' ? quad(S, 0, 300, 60000) : 1 - quad((x) => S(x) * L, 0, t); return Math.abs(y - key) < 1e-5 ? key : y },
      }
    }
    if (v === 'root') {
      const n = r.pick([4, 5, 6, 8, 10])
      const q = r.pick([1, 1, 4, 9])
      const sym = r.bool()
      const c = 2 * Math.sqrt(q)
      if (c >= n) return this.gen(r)
      const key = sym ? (2 * (n - c)) / (2 * n) : (n - c) / n
      return {
        t: `A real number $B$ is chosen uniformly at random from the interval $[${sym ? -n : 0}, ${n}]$. The probability that the quadratic equation $x^2 + Bx + ${q} = 0$ has two distinct real roots is ______.`, nat: { v: key, dp: 2 }, ap: 'The roots are real and distinct exactly when the discriminant is positive. Turn this into a condition on $B$ and compare lengths.', con: ['Uniform distribution', 'Discriminant'],
        st: [['Condition', `$B^2 - ${4 * q} > 0$, that is $|B| > ${c}$.`], ['Favourable length', sym ? `$[${-n}, -${c})$ and $(${c}, ${n}]$ have the total length $2 \\times ${n - c} = ${2 * (n - c)}$.` : `Only $(${c}, ${n}]$ is in the range. Its length is ${n - c}.`], ['Divide', `$$\\frac{${sym ? 2 * (n - c) : n - c}}{${sym ? 2 * n : n}} = ${fx(key, 4)}$$`]], pit: [sym ? 'Large negative values of $B$ also give real roots.' : 'Do not count negative values of $B$. They are outside the range.'],
        chk: () => { let g = 0; const N = 100000; for (let i = 0; i < N; i++) { const B = (sym ? -n : 0) + ((i + 0.5) / N) * (sym ? 2 * n : n); if (B * B - 4 * q > 0) g++ } return Math.abs(g / N - key) < 5e-5 ? key : g / N },
      }
    }
    if (v === 'ineq') {
      const [p, q] = r.sample(range(1, 8), 2).sort((x, y) => x - y)
      const n = r.int(q + 1, q + 4)
      const given = r.pick(range(p, q - 1).filter((x) => x > p))
      const cond = given !== undefined && r.bool()
      const lt = r.bool()
      const inL = (lo) => { const a = Math.max(lo, p); return Math.max(0, q - a) }
      const lo = cond ? given : 0
      const tot = n - lo
      const g = lt ? inL(lo) : tot - inL(lo)
      const key = g / tot
      return {
        t: `A random variable $X$ is uniformly distributed over the interval $(0, ${n})$. The ${cond ? 'conditional probability' : 'probability'} $P(X^2 - ${p + q}X + ${p * q} ${lt ? '<' : '>'} 0${cond ? R` \mid X > ${given}` : ''})$ is ______.`, nat: { v: key, dp: 2 }, ap: 'Factor the quadratic and solve the inequality. For a uniform variable, probability is length divided by length.', con: ['Uniform distribution', 'Quadratic inequality'],
        st: [['Solve the inequality', `$X^2 - ${p + q}X + ${p * q} = (X - ${p})(X - ${q})$ is ${lt ? `negative for $${p} < X < ${q}$` : `positive for $X < ${p}$ or $X > ${q}$`}.`], [cond ? 'Restrict to the condition' : 'Favourable length', `${cond ? `Given $X > ${given}$, $X$ is uniform on $(${given}, ${n})$, of length ${tot}. ` : ''}The favourable part has length ${g}.`], ['Divide', `$$\\frac{${g}}{${tot}} = ${fx(key, 4)}$$`]], pit: [cond ? 'The condition shortens the whole range, so the denominator changes too.' : `The denominator is the length of the whole interval, ${n}.`],
        chk: () => { let [a, b] = [0, 0]; const N = 100000; for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N) * n; if (cond && x <= given) continue; b++; const y = x * x - (p + q) * x + p * q; if (lt ? y < 0 : y > 0) a++ } return Math.abs(a / b - key) < 1e-3 ? key : a / b },
      }
    }
    const n = r.int(2, 5)
    const [m, t] = [r.pick([100, 200, 500, 1000]), r.pick([0.1, 0.2, 0.5, 1, 1.5])]
    const all = r.bool()
    const p = Math.exp(-t)
    const key = all ? p ** n : 1 - (1 - p) ** n
    if (key > 0.98 || key < 0.02) return this.gen(r)
    return {
      t: `A system has ${n} disks. The lifetimes of the disks are independent and exponentially distributed with a mean of ${m} days. The system works as long as ${all ? (n === 2 ? 'both disks work' : 'all the disks work') : 'at least one of the disks works'}. The probability that the system works for more than ${fx(m * t)} days is ______.`, nat: { v: key, dp: 3 }, ap: 'Find the probability that one disk lives that long. Then combine the independent disks with the product rule.', con: ['Exponential distribution', 'Independent events'],
      st: [['One disk', `$P(X > ${fx(m * t)}) = e^{-${fx(m * t)}/${m}} = e^{-${t}} = ${fx(p, 4)}$`], ['The system', all ? `${n === 2 ? 'Both' : `All ${n}`} disks must survive: $${fx(p, 4)}^{${n}} = e^{-${fx(t * n)}} = ${fx(key, 4)}$.` : `It fails only if ${n === 2 ? 'both' : `all ${n}`} disks fail: $1 - (1 - ${fx(p, 4)})^{${n}} = ${fx(key, 4)}$.`]], pit: [all ? 'More disks make this system less reliable, because each one is needed.' : 'Multiply the failure probabilities, not the survival probabilities.'],
      chk: () => sum(tuples([1, 0], n).filter((q) => (all ? sum(q) === n : sum(q) > 0)).map((q) => q.reduce((a, x) => a * (x ? p : 1 - p), 1))),
    }
  },
})
F({
  id: 'prob-density', s: 'prob', tp: 'rv', m: 2, w: 1.1, lv: 3, tpl: 'prob.dist', tags: ['pdf', 'cdf', 'continuous-random-variable'], basis: ['cse-2025-1-cs-48', 'cse-2016-1-cs-4', 'cse-2012-cs-21', 'cse-2021-1-cs-18'],
  gen(r) {
    const v = r.pick(['power', 'power', 'tri', 'quad', 'cdf'])
    const con = ['Probability density function', 'Total probability is 1']
    let f, a, b, dens, norm, intro
    if (v === 'power') {
      const n = r.pick([1, 2, 3, -2])
      a = n < 0 ? 1 : r.int(0, 2)
      b = a + r.int(2, 4)
      const G = (x) => x ** (n + 1) / (n + 1)
      const c = 1 / (G(b) - G(a))
      f = (x) => c * x ** n
      dens = n < 0 ? R`\dfrac{c}{x^2}` : `c\\,${pz('x', n)}`
      norm = `$c\\int_{${a}}^{${b}} ${n < 0 ? 'x^{-2}' : pz('x', n)}\\,dx = ${fx(1 / c, 4)}\\,c = 1$, so $c = ${fx(c, 5)}$.`
    } else if (v === 'tri') {
      a = 0
      b = r.pick([2, 4, 6, 10])
      const h = b / 2
      f = (x) => (x <= h ? x : b - x) / (h * h)
      norm = `The graph is a triangle with base ${b} and height $${co(h)}c$. Its area is $\\frac{1}{2} \\times ${b} \\times ${co(h)}c = ${h * h}c = 1$, so $c = ${frac(1, h * h)}$.`
      intro = `f(x) = \\begin{cases} cx, & \\text{for } 0 \\le x \\le ${h} \\\\ c(${b} - x), & \\text{for } ${h} < x \\le ${b} \\\\ 0, & \\text{otherwise} \\end{cases}`
    } else if (v === 'quad') {
      a = 0
      b = r.int(1, 6)
      f = (x) => (6 * x * (b - x)) / b ** 3
      dens = `c\\,x(${b} - x)`
      norm = `$c\\int_0^{${b}} (${co(b)}x - x^2)\\,dx = c\\left(\\frac{${b ** 3}}{2} - \\frac{${b ** 3}}{3}\\right) = ${frac(b ** 3, 6)}\\,c = 1$, so $c = ${frac(6, b ** 3)}$.`
    } else {
      const n = r.pick([2, 3, 4])
      a = 0
      b = r.int(2, 6)
      f = (x) => (n * x ** (n - 1)) / b ** n
      const ask = r.pick(['mean', 'median', 'prob', 'cond'])
      const u = r.int(1, b - 1)
      const key = { mean: (n * b) / (n + 1), median: b / 2 ** (1 / n), prob: 1 - (u / b) ** n, cond: 0 }[ask === 'cond' ? 'prob' : ask]
      if (key < 0.02 || (ask === 'prob' && key > 0.98)) return this.gen(r)
      return {
        t: `The cumulative distribution function of a continuous random variable $X$ is${D(R`F(x) = \begin{cases} 0, & \text{for } x < 0 \\ c\,x^{${n}}, & \text{for } 0 \le x \le ${b} \\ 1, & \text{for } x > ${b} \end{cases}`)}where $c$ is a constant. ${ask === 'mean' ? 'The mean of $X$' : ask === 'median' ? 'The median of $X$' : `The value of $P(X > ${u})$`} is ______.`, nat: nt(key, ask === 'mean' || ask === 'median' ? 2 : 3), ap: 'A continuous variable has a continuous distribution function. This fixes the constant at the right end of the range.', con: ['Cumulative distribution function', 'Density from the CDF'],
        st: [['Find $c$', `$F(${b}) = 1$ gives $c = \\frac{1}{${b}^{${n}}} = ${frac(1, b ** n)}$.`], ask === 'mean' ? ['Differentiate and integrate', `The density is $f(x) = \\frac{${n}${pz('x', n - 1)}}{${b ** n}}$, so ${D(R`E[X] = \int_0^{${b}} \frac{${n}x^{${n}}}{${b ** n}}\,dx = \frac{${n} \times ${b}}{${n + 1}} = ${fx(key, 4)}`)}`] : ask === 'median' ? ['Solve $F(x) = 1/2$', `$\\left(\\frac{x}{${b}}\\right)^{${n}} = \\frac{1}{2}$, so $x = ${b} \\times 2^{-1/${n}} = ${fx(key, 4)}$.`] : ['Use the complement', `$P(X > ${u}) = 1 - F(${u}) = 1 - \\frac{${u ** n}}{${b ** n}} = ${fx(key, 4)}$`]], pit: [ask === 'mean' ? '$F$ is not the density. Differentiate it before finding the mean.' : ask === 'median' ? 'The median is not the middle of the range, because the density is not symmetric.' : '$F(x)$ gives the probability below $x$, not above it.'],
        chk: () => { if (ask === 'mean') return quad((x) => x * f(x), 0, b); if (ask === 'median') { let [l, h] = [0, b]; for (let i = 0; i < 60; i++) { const x = (l + h) / 2; quad(f, 0, x, 200) < 0.5 ? (l = x) : (h = x) } return l } return quad(f, u, b) },
      }
    }
    intro ??= `f(x) = \\begin{cases} ${dens}, & \\text{for } ${a} \\le x \\le ${b} \\\\ 0, & \\text{otherwise} \\end{cases}`
    const I = (g, x, y) => { const h = b / 2; return v === 'tri' && x < h && y > h ? quad(g, x, h) + quad(g, h, y) : quad(g, x, y) }
    const ask = r.pick(['prob', 'cond', 'cond', 'mean', 'var'])
    const u = r.int(a, b - 1)
    const w = r.int(u + 1, b)
    const g0 = r.int(a, b - 1)
    let key, q, st, pit
    if (ask === 'prob') {
      if (u === a && w === b) return this.gen(r)
      key = I(f, u, w)
      q = `$P(${u} \\le X \\le ${w})$`
      st = [['Integrate over the interval', `$$\\int_{${u}}^{${w}} f(x)\\,dx = ${fx(key, 4)}$$`]]
      pit = 'Find the constant first. Without it the integral is not a probability.'
    } else if (ask === 'cond') {
      const t = r.int(g0 + 1, b)
      if (g0 === a || t === b) return this.gen(r)
      const [x, y] = [I(f, t, b), I(f, g0, b)]
      key = x / y
      q = `$P(X > ${t} \\mid X > ${g0})$`
      st = [['Two tail probabilities', `$P(X > ${t}) = \\int_{${t}}^{${b}} f(x)\\,dx = ${fx(x, 5)}$ and $P(X > ${g0}) = \\int_{${g0}}^{${b}} f(x)\\,dx = ${fx(y, 5)}$`], ['Divide', `$X > ${t}$ implies $X > ${g0}$, so the answer is $\\frac{${fx(x, 5)}}{${fx(y, 5)}} = ${fx(key, 4)}$.`]]
      pit = 'This variable is not memoryless like an exponential one, so the condition must be used.'
    } else {
      const m1 = I((x) => x * f(x), a, b)
      const m2 = I((x) => x * x * f(x), a, b)
      key = ask === 'mean' ? m1 : m2 - m1 * m1
      q = ask === 'mean' ? 'The mean of $X$' : 'The variance of $X$'
      st = [['Mean', v === 'power' ? `$E[X] = \\int_{${a}}^{${b}} x f(x)\\,dx = ${fx(m1, 4)}$` : `The density is symmetric about $x = ${fx(b / 2)}$, so $E[X] = ${fx(m1, 4)}$.`], ...(ask === 'var' ? [['Variance', `$E[X^2] = \\int_{${a}}^{${b}} x^2 f(x)\\,dx = ${fx(m2, 4)}$, so the variance is $${fx(m2, 4)} - ${fx(m1, 4)}^2 = ${fx(key, 4)}$.`]] : [])]
      if (ask === 'mean' && v !== 'power') return this.gen(r)
      pit = ask === 'mean' ? 'The mean is not the middle of the interval unless the density is symmetric.' : 'Subtract the square of the mean. $E[X^2]$ alone is not the variance.'
    }
    if (!(key > 0.02) || ((ask === 'prob' || ask === 'cond') && key > 0.98)) return this.gen(r)
    // Keep the constant out of the numerical value and normalise again in the check.
    const raw = v === 'power' ? (x) => f(x) / f(b) : v === 'tri' ? (x) => Math.min(x, b - x) : (x) => x * (b - x)
    const mid = (g, x, y) => { const N = 20000; const h = (y - x) / N; let s = 0; for (let i = 0; i < N; i++) s += g(x + (i + 0.5) * h); return s * h }
    const tq = q
    return {
      t: `The probability density function of a random variable $X$ is${D(intro)}where $c$ is a constant. ${tq.startsWith('$') ? `The value of ${tq}` : tq} is ______.`, nat: nt(key, (ask === 'mean' || ask === 'var') && key > 1 ? 2 : 3), ap: 'The density must integrate to 1, which gives the constant. After that every quantity is an integral of the density.', con,
      st: [['Find the constant', norm], ...st], pit: [pit],
      chk: () => { const Z = mid(raw, a, b); let y; if (ask === 'prob') y = mid(raw, u, w) / Z; else if (ask === 'cond') { const [, t, g] = tq.match(/X > (\d+) \\mid X > (\d+)/).map(Number); y = mid(raw, t, b) / mid(raw, g, b) } else { const m = mid((x) => x * raw(x), a, b) / Z; y = ask === 'mean' ? m : mid((x) => (x - m) ** 2 * raw(x), a, b) / Z } return Math.abs(y - key) < 1e-5 ? key : y },
    }
  },
})

/* ── Probability by counting ── */
F({
  id: 'prob-count-dice', s: 'prob', tp: 'basic', m: 2, w: 1.1, tpl: 'prob.countprob', tags: ['probability', 'counting', 'dice'], basis: ['cse-2024-2-cs-8', 'cse-2014-1-cs-48', 'cse-2014-2-cs-48', 'cse-2014-3-cs-48'],
  gen(r) {
    const k = r.int(3, 5)
    const N = 6 ** k
    const v = r.pick(['distinct', 'distinct', 'max', 'min', 'incr', 'sum', 'mult'])
    let ev, cnt, test, st, pit
    if (v === 'distinct') {
      const j = r.int(2, k)
      const onto = sum(range(0, j).map((i) => (i % 2 ? -1 : 1) * C(j, i) * (j - i) ** k))
      cnt = C(6, j) * onto
      ev = j === k ? `all the ${k} numbers are different` : `exactly ${j} different numbers appear`
      test = (t) => new Set(t).size === j
      st = [['Choose the numbers that appear', `$\\binom{6}{${j}} = ${C(6, j)}$ ways.`], ['Place them on the rolls', j === k ? `The ${k} numbers can come in $${k}! = ${fact(k)}$ orders.` : `Sequences of length ${k} that use all ${j} chosen numbers: $${range(0, j - 1).map((i) => `${i ? (i % 2 ? ' - ' : ' + ') : ''}${C(j, i) > 1 ? `${C(j, i)} \\cdot ` : ''}${j - i}^{${k}}`).join('')} = ${onto}$ (inclusion and exclusion).`]]
      pit = j === k ? 'Do not divide by the number of orders. The sample space consists of ordered results.' : `$${j}^{${k}}$ also counts the sequences that use fewer than ${j} of the chosen numbers.`
    } else if (v === 'max' || v === 'min') {
      const m = r.int(2, 5)
      const [hi, lo] = v === 'max' ? [m, m - 1] : [7 - m, 6 - m]
      cnt = hi ** k - lo ** k
      ev = `the ${v === 'max' ? 'largest' : 'smallest'} number that appears is ${m}`
      test = (t) => (v === 'max' ? Math.max(...t) : Math.min(...t)) === m
      st = [[`All numbers ${v === 'max' ? 'at most' : 'at least'} ${m}`, `Each roll has ${hi} choices: $${hi}^{${k}} = ${hi ** k}$ sequences.`], [`Remove those without a ${m}`, `Sequences with all numbers ${v === 'max' ? 'below' : 'above'} ${m}: $${lo}^{${k}} = ${lo ** k}$. This leaves $${hi ** k} - ${lo ** k} = ${cnt}$.`]]
      pit = `The number ${m} must appear at least once, so $${hi}^{${k}}$ is too many.`
    } else if (v === 'incr') {
      const strict = r.bool()
      cnt = strict ? C(6, k) : C(5 + k, k)
      ev = strict ? 'each number is greater than the one before it' : 'no number is smaller than the one before it'
      test = (t) => t.every((x, i) => !i || (strict ? x > t[i - 1] : x >= t[i - 1]))
      st = strict ? [['Reduce to a choice', `An increasing sequence is fixed by its set of ${k} different numbers. There is one order for each set.`], ['Count the sets', `$\\binom{6}{${k}} = ${cnt}$`]] : [['Reduce to a choice', `A sequence that never goes down is fixed by how often each of the 6 numbers appears. Repeats are allowed.`], ['Count the selections with repetition', `$\\binom{6 + ${k} - 1}{${k}} = \\binom{${5 + k}}{${k}} = ${cnt}$`]]
      pit = strict ? `The event is not the same as "all different". Only one of the ${fact(k)} orders is increasing.` : 'Equal neighbours are allowed here, so sets of different numbers are not enough.'
    } else if (v === 'sum') {
      if (k > 4) return this.gen(r)
      const s = r.int(k + 2, k + 5)
      const all = tuples(range(1, 6), k).filter((t) => sum(t) === s)
      cnt = all.length
      ev = `the sum of the numbers is ${s}`
      test = (t) => sum(t) === s
      st = [['Shift the variables', `Let $y_i = x_i - 1 \\ge 0$. Then $y_1 + \\dots + y_{${k}} = ${s} - ${k} = ${s - k}$.`], ['Count the solutions', `Since ${s - k} is at most 5, no $x_i$ can be more than 6. The count is $\\binom{${s - k} + ${k} - 1}{${k} - 1} = \\binom{${s - 1}}{${k - 1}} = ${cnt}$.`]]
      pit = 'For larger sums, solutions with a number above 6 would have to be removed.'
    } else {
      const d = r.pick([2, 3, 5])
      const bad = { 2: 3, 3: 4, 5: 5 }[d]
      cnt = N - bad ** k
      ev = `the product of the numbers is divisible by ${d}`
      test = (t) => t.reduce((a, b) => a * b, 1) % d === 0
      st = [['Use the opposite event', `The product is not divisible by ${d} exactly when no roll gives ${{ 2: '2, 4 or 6', 3: '3 or 6', 5: '5' }[d]}.`], ['Count it', `Each roll then has ${bad} choices: $${bad}^{${k}} = ${bad ** k}$ sequences. So $${N} - ${bad ** k} = ${cnt}$ are favourable.`]]
      pit = `One suitable roll is enough. ${d} is prime, so it must divide one of the factors.`
    }
    const key = cnt / N
    if (key < 0.01 || key > 0.99) return this.gen(r)
    const c = r.pick([`A fair six-sided die is rolled ${k} times.`, `${['', '', '', 'Three', 'Four', 'Five'][k]} fair six-sided dice of different colours are rolled${v === 'incr' ? ' one after the other' : ' together'}.`])
    return {
      t: `${c} The probability that ${ev} is ______.`, nat: { v: key, dp: 3 }, ap: `There are $6^{${k}}$ equally likely ordered results. Count the favourable ones without listing them.`, con: ['Equally likely outcomes', 'Counting'],
      st: [...st, ['Divide', `$$\\frac{${cnt}}{6^{${k}}} = \\frac{${cnt}}{${N}} = ${fx(key, 4)}$$`]], pit: [pit], chk: () => tuples(range(1, 6), k).filter(test).length / N,
    }
  },
})
F({
  id: 'prob-count-perm', s: 'prob', tp: 'basic', m: 1, w: 1.1, tpl: 'prob.countprob', tags: ['permutations', 'probability', 'counting'], basis: ['cse-2015-2-cs-54', 'cse-2024-2-cs-8', 'cse-2020-cs-45', 'cse-2018-cs-15'],
  gen(r) {
    const n = r.int(5, 9)
    const [a, b, c] = r.sample('PQRSTUVW'.slice(0, Math.min(8, n)).split(''), 3)
    const s = r.pick([[`${n} jobs, including ${a}, ${b} and ${c}, are run one after another in an order chosen uniformly at random.`, 'runs', 'job', 'run'], [`${n} people, including ${a}, ${b} and ${c}, stand in a queue in an order chosen uniformly at random.`, 'stands', 'person', 'stand'], [`${n} different files, including ${a}, ${b} and ${c}, are sent one by one in an order chosen uniformly at random.`, 'is sent', 'file', 'are sent']])
    const k = r.int(1, 3)
    const V = {
      order: [`${a} ${s[1]} before ${b}, and ${b} ${s[1]} before ${c}`, 1, 6, (p) => p[a] < p[b] && p[b] < p[c], `Only the relative order of ${a}, ${b} and ${c} matters. All $3! = 6$ orders are equally likely, and one is right.`],
      firstof: [`${a} ${s[1]} before both ${b} and ${c}`, 1, 3, (p) => p[a] < p[b] && p[a] < p[c], `Each of the three is equally likely to be the earliest.`],
      afterboth: [`${a} ${s[1]} before ${b} or before ${c} (or both)`, 2, 3, (p) => p[a] < p[b] || p[a] < p[c], `The event fails only when ${a} is the last of the three, which has probability $\\frac{1}{3}$.`],
      adj: [`${a} and ${b} are next to each other in the order`, 2, n, (p) => Math.abs(p[a] - p[b]) === 1, `Treat the two as one block: $2 \\times ${n - 1}!$ orders out of $${n}!$, which is $\\frac{2}{${n}}$.`],
      gap: [`exactly ${k} other ${s[2]}${k > 1 ? (s[2] === 'person' ? '' : 's') : ''} ${k > 1 ? 'are' : 'is'} between ${a} and ${b}`.replace('other person are', 'other people are'), 2 * (n - k - 1), n * (n - 1), (p) => Math.abs(p[a] - p[b]) === k + 1, `The pair of places can be chosen in ${n - k - 1} ways and filled in 2 ways, out of $${n} \\times ${n - 1} = ${n * (n - 1)}$ ordered pairs of places.`],
      firstgiven: [`${a} is the very first, given that ${a} ${s[1]} before ${b}`, 2, n, (p) => p[a] === 0, `$P(${a}\\text{ first}) = \\frac{1}{${n}}$, and being first implies being before ${b}, which has probability $\\frac{1}{2}$. So the answer is $\\frac{1/${n}}{1/2}$.`, (p) => p[a] < p[b]],
      ends: [`${a} and ${b} are at the two ends of the order`, 2, n * (n - 1), (p) => p[a] + p[b] === n - 1 && Math.abs(p[a] - p[b]) === n - 1, `The two end places can be filled by them in 2 ways, out of $${n} \\times ${n - 1}$ ordered pairs of places.`],
      split: [`${a} is somewhere between ${b} and ${c} (not necessarily next to them)`, 1, 3, (p) => (p[a] - p[b]) * (p[a] - p[c]) < 0, `Each of the three is equally likely to be the middle one.`],
    }
    const v = r.pick(Object.keys(V))
    const [ev, x, y, test, why, cond] = V[v]
    const w = [[1, 2, 'This compares only two of them, or treats two events as equally likely when they are not.'], [1, 6, `This is the probability of one full order of ${a}, ${b} and ${c}.`], [1, 3, 'This is the probability that one particular one of three comes first (or last, or in the middle).'], [1, 4, 'This multiplies $\\frac{1}{2}$ by $\\frac{1}{2}$, but the two comparisons are not independent.'], [2, 3, 'This is the probability of the opposite of a one-in-three event.'], [1, n, `This is the probability of one fixed place for ${a}.`], [2, n, 'This is the probability that two given ones are neighbours.'], [2, n * (n - 1), 'This counts one fixed pair of places only.'], [1, n * (n - 1), 'This forgets that the two can change places.'], [1, n - 1, 'This uses the wrong number of places.']]
    const three = ['order', 'firstof', 'afterboth', 'split'].includes(v)
    const near_ = r.shuffle((three ? w.slice(0, 5) : w.slice(5)).filter((q) => Math.abs(q[0] / q[1] - x / y) > 1e-9))
    const small = Math.min(n, 7)
    return {
      t: `${s[0]} The probability that ${ev} is`, mcq: mcqF([x, y, why], near_), ap: 'All orders are equally likely. Look only at the relative positions that the event speaks about, and ignore the rest.', con: ['Random permutation', 'Symmetry'],
      st: [['What matters', three ? `Restrict the random order to ${a}, ${b} and ${c}. The other ${n - 3} do not affect the event, and all 6 relative orders are equally likely.` : `Only the places of ${a} and ${b} matter. All $${n} \\times ${n - 1} = ${n * (n - 1)}$ ordered pairs of places are equally likely.`], ['Count', why], ['Answer', `The probability is ${pf(x, y)}.`]],
      pit: ['There is no need to work with all the orders. The factorials of the others cancel.'],
      // The formula of each kind is tested on small orders by listing them all.
      chk: () => { if (small !== n) { const [p2, q2] = v === 'adj' || v === 'firstgiven' ? [2, n] : v === 'ends' ? [2, n * (n - 1)] : v === 'gap' ? [2 * (n - k - 1), n * (n - 1)] : [x, y]; let [g, t] = [0, 0]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let m = 0; m < n; m++) { if (i === j || j === m || i === m) continue; const p = { [a]: i, [b]: j, [c]: m }; if (cond && !cond(p)) continue; t++; if (test(p)) g++ } return near(g / t, p2 / q2) } let [g, t] = [0, 0]; for (const q of perms(range(0, n - 1))) { const p = { [a]: q[0], [b]: q[1], [c]: q[2] }; if (cond && !cond(p)) continue; t++; if (test(p)) g++ } return near(g / t, x / y) },
    }
  },
})
F({
  id: 'prob-count-sets', s: 'prob', tp: 'basic', m: 2, w: 1.1, lv: 3, tpl: 'prob.countprob', tags: ['probability', 'counting', 'birthday-problem'], basis: ['cse-2014-3-cs-48', 'cse-2010-cs-27', 'cse-2011-cs-34', 'cse-2019-cs-22'],
  gen(r) {
    const v = r.pick(['subset', 'subset', 'strings', 'strings', 'hash', 'hash', 'draw', 'draw'])
    const mk = (t, key, ap, st, pit, chk) => (key < 0.01 || key > 0.99 ? this.gen(r) : { t, nat: { v: key, dp: 3 }, ap, con: ['Equally likely outcomes', 'Counting'], st, pit: [pit], chk })
    if (v === 'subset') {
      const n = r.int(2, 7)
      const S = `S = \\{1, 2, \\dots, ${n}\\}`.replace('\\{1, 2, \\dots, 2\\}', '\\{1, 2\\}').replace('\\{1, 2, \\dots, 3\\}', '\\{1, 2, 3\\}')
      const V = {
        sub: [R`A \subseteq B`, (a, b) => (a & ~b) === 0, 3, 'be in $A$ but not in $B$'], dis: [R`A \cap B = \emptyset`, (a, b) => (a & b) === 0, 3, 'be in both sets'], cov: [R`A \cup B = S`, (a, b) => (a | b) === 2 ** n - 1, 3, 'be outside both sets'],
        one: [R`|A \cap B| = 1`, (a, b) => { const x = a & b; return x && (x & (x - 1)) === 0 }, 0], comp: [R`|A \cup B| = 1`, (a, b) => { const x = a | b; return x && (x & (x - 1)) === 0 }, 1],
      }
      const q = r.pick(['sub', 'dis', 'cov', 'one', 'comp'])
      const [e, f, , no] = V[q]
      const cnt = q === 'one' ? n * 3 ** (n - 1) : q === 'comp' ? n * 3 : 3 ** n
      const key = cnt / 4 ** n
      return mk(`Two subsets $A$ and $B$ of the set $${S}$ are chosen independently and uniformly at random from the $2^{${n}}$ subsets of $S$. The probability that $${e}$ is ______.`, key, 'Look at one element at a time. It has four equally likely positions: in both sets, only in $A$, only in $B$, or in neither. The elements are independent.', [['One element', q === 'one' ? 'It is in both sets with probability $\\frac{1}{4}$ and not in both with probability $\\frac{3}{4}$.' : q === 'comp' ? 'It is in the union with probability $\\frac{3}{4}$ and outside both sets with probability $\\frac{1}{4}$.' : `The element must not ${no}. This leaves 3 of the 4 positions, with probability $\\frac{3}{4}$.`], ['All elements', q === 'one' ? `Choose the common element in ${n} ways: $${n} \\times \\frac{1}{4} \\times \\left(\\frac{3}{4}\\right)^{${n - 1}} = ${fx(key, 4)}$.` : q === 'comp' ? `Choose the one element of the union in ${n} ways: $${n} \\times \\frac{3}{4} \\times \\left(\\frac{1}{4}\\right)^{${n - 1}} = ${fx(key, 4)}$.` : `By independence, $\\left(\\frac{3}{4}\\right)^{${n}} = ${fx(key, 4)}$.`]], 'The sizes of $A$ and $B$ are not fixed. Do not start by choosing a size.', () => { let c = 0; for (let a = 0; a < 2 ** n; a++) for (let b = 0; b < 2 ** n; b++) if (f(a, b)) c++; return c / 4 ** n })
    }
    if (v === 'strings') {
      const n = r.int(5, 10)
      const q = r.pick(['no11', 'no11', 'pal', 'kgiven', 'more'])
      const count = (f) => range(0, 2 ** n - 1).filter((x) => f(x.toString(2).padStart(n, '0'))).length
      const intro = `A binary string of length ${n} is chosen uniformly at random.`
      if (q === 'no11') { const F_ = [1, 2]; while (F_.length <= n) F_.push(F_.at(-1) + F_.at(-2)); const z = r.pick(['1', '0']); return mk(`${intro} The probability that it does not contain two consecutive ${z}s is ______.`, F_[n] / 2 ** n, `Let $a_n$ be the number of good strings of length $n$. Look at how such a string ends to get a recurrence.`, [['Recurrence', `A good string ends in ${z === '1' ? 0 : 1} (after any good string of length $n - 1$) or in ${z === '1' ? '01' : '10'} (after any good string of length $n - 2$). So $a_n = a_{n-1} + a_{n-2}$ with $a_0 = 1$, $a_1 = 2$.`], ['Values', `$${F_.join(', ')}$, so $a_{${n}} = ${F_[n]}$.`], ['Divide', `$\\frac{${F_[n]}}{2^{${n}}} = ${fx(F_[n] / 2 ** n, 4)}$`]], 'Neighbouring pairs of positions overlap, so $(3/4)^{n-1}$ is not correct.', () => count((s) => !s.includes(z + z)) / 2 ** n) }
      if (q === 'pal') { const h = Math.ceil(n / 2); const cnt = 2 ** h; return mk(`${intro} The probability that it is a palindrome (it reads the same from both ends) is ______.`, cnt / 2 ** n, 'Count the free positions. The second half of a palindrome is fixed by the first half.', [['Free positions', `The first ${h} bits can be chosen freely${n % 2 ? ', including the middle bit' : ''}. The other ${n - h} bits are copies.`], ['Divide', `$\\frac{2^{${h}}}{2^{${n}}} = 2^{-${n - h}} = ${fx(cnt / 2 ** n, 4)}$`]], 'For odd length the middle bit has no partner, so it is free.', () => count((s) => s === [...s].reverse().join('')) / 2 ** n) }
      if (q === 'kgiven') { const k = r.int(2, n - 3); const all = C(n, k); const good = C(n - k + 1, k); if (!good) return this.gen(r); return mk(`${intro} Given that it contains exactly ${k} ones, the probability that no two of the ones are next to each other is ______.`, good / all, 'Place the zeros first. The ones then go into different gaps between them.', [['All strings with this number of ones', `$\\binom{${n}}{${k}} = ${all}$, all equally likely.`], ['Good strings', `The ${n - k} zeros make ${n - k + 1} gaps (with the two ends). Choose ${k} different gaps: $\\binom{${n - k + 1}}{${k}} = ${good}$.`], ['Divide', `$\\frac{${good}}{${all}} = ${fx(good / all, 4)}$`]], 'Do not forget the gaps before the first zero and after the last zero.', () => { const xs = range(0, 2 ** n - 1).map((x) => x.toString(2).padStart(n, '0')).filter((s) => [...s].filter((c) => c === '1').length === k); return xs.filter((s) => !s.includes('11')).length / xs.length }) }
      const tie = n % 2 ? 0 : C(n, n / 2)
      if (!tie) return this.gen(r)
      return mk(`${intro} The probability that it contains more ones than zeros is ______.`, (2 ** n - tie) / 2 ** (n + 1), 'Exchange zeros and ones. "More ones" and "more zeros" are equally likely, and only ties are left over.', [['Ties', `Equal numbers: $\\binom{${n}}{${n / 2}} = ${tie}$ strings.`], ['Use the symmetry', `$\\frac{1}{2}\\left(2^{${n}} - ${tie}\\right) = ${(2 ** n - tie) / 2}$ strings have more ones.`], ['Divide', `$\\frac{${(2 ** n - tie) / 2}}{${2 ** n}} = ${fx((2 ** n - tie) / 2 ** (n + 1), 4)}$`]], 'The answer is not $\\frac{1}{2}$, because ties are possible for even length.', () => count((s) => [...s].filter((c) => c === '1').length > n / 2) / 2 ** n)
    }
    if (v === 'hash') {
      const m = r.pick([5, 6, 7, 8, 10])
      const n = r.int(3, 5)
      const q = r.pick(['none', 'some', 'pair', 'three'])
      const ff = (a, b) => range(0, b - 1).reduce((x, i) => x * (a - i), 1)
      const cnt = q === 'none' ? ff(m, n) : q === 'some' ? m ** n - ff(m, n) : q === 'pair' ? C(n, 2) * ff(m, n - 1) : (m - 1) ** (n - 1) * n
      const ev = { none: 'no two keys go to the same slot', some: 'at least two keys go to the same slot', pair: 'exactly one pair of keys collides (two keys share a slot and all the other keys are alone in their slots)', three: 'slot 0 receives exactly one key' }[q]
      return mk(`${n} different keys are hashed into a table with ${m} slots, numbered 0 to ${m - 1}. Each key goes to each slot with equal probability, independently of the other keys. The probability that ${ev} is ______.`, cnt / m ** n, 'Each key has the same number of equally likely slots. Count the assignments of slots to keys.', [['All assignments', `$${m}^{${n}} = ${m ** n}$`], q === 'pair' ? ['Favourable assignments', `Choose the pair in $\\binom{${n}}{2} = ${C(n, 2)}$ ways. The pair and the other ${n - 2} key${n > 3 ? 's' : ''} need ${n - 1} different slots: $${range(0, n - 2).map((i) => m - i).join(' \\times ')} = ${ff(m, n - 1)}$. Total ${cnt}.`] : q === 'three' ? ['Favourable assignments', `Choose the key for slot 0 in ${n} ways. The other ${n - 1} keys go to the other ${m - 1} slots: $${n} \\times ${m - 1}^{${n - 1}} = ${cnt}$.`] : ['Different slots', `$${range(0, n - 1).map((i) => m - i).join(' \\times ')} = ${ff(m, n)}$ assignments have no collision${q === 'some' ? `, so $${m ** n} - ${ff(m, n)} = ${cnt}$ have one` : ''}.`], ['Divide', `$\\frac{${cnt}}{${m ** n}} = ${fx(cnt / m ** n, 4)}$`]], 'The keys are different objects, so assignments that only exchange two keys are counted separately.', () => { const T_ = tuples(range(0, m - 1), n); return T_.filter((t) => { const d = new Set(t).size; return q === 'none' ? d === n : q === 'some' ? d < n : q === 'pair' ? d === n - 1 : t.filter((x) => x === 0).length === 1 }).length / T_.length })
    }
    const [g, b] = [r.int(4, 9), r.int(2, 6)]
    const k = r.int(2, 4)
    const N = g + b
    const q = r.pick(['atleast', 'exact', 'same'])
    const j = r.int(1, Math.min(k, b) - (k > 2 ? 1 : 0))
    const cnt = q === 'atleast' ? C(N, k) - C(g, k) : q === 'exact' ? C(b, j) * C(g, k - j) : C(g, k) + C(b, k)
    const s = r.pick([[`A lot of ${N} chips contains ${b} defective chips.`, 'chips', 'defective'], [`A team of ${k} is chosen from ${N} engineers, of whom ${b} know Rust.`, 'engineers', 'know Rust']])
    const team = s[1] === 'engineers'
    const ev = q === 'atleast' ? (team ? 'at least one member of the team knows Rust' : 'at least one of them is defective') : q === 'exact' ? (team ? `exactly ${j} member${j > 1 ? 's' : ''} of the team know${j > 1 ? '' : 's'} Rust` : `exactly ${j} of them ${j > 1 ? 'are' : 'is'} defective`) : team ? 'either all members of the team know Rust or none of them does' : 'either all of them are defective or none of them is'
    return mk(`${s[0]} ${team ? 'All teams are equally likely.' : `${['', '', 'Two', 'Three', 'Four'][k]} chips are drawn at random without replacement.`} The probability that ${ev} is ______.`, cnt / C(N, k), 'The drawing is without replacement, so count sets. All sets of the given size are equally likely.', [['All selections', `$\\binom{${N}}{${k}} = ${C(N, k)}$`], ['Favourable selections', q === 'atleast' ? `Subtract the selections from the other ${g} only: $${C(N, k)} - \\binom{${g}}{${k}} = ${C(N, k)} - ${C(g, k)} = ${cnt}$.` : q === 'exact' ? `$\\binom{${b}}{${j}} \\times \\binom{${g}}{${k - j}} = ${C(b, j)} \\times ${C(g, k - j)} = ${cnt}$` : `$\\binom{${b}}{${k}} + \\binom{${g}}{${k}} = ${C(b, k)} + ${C(g, k)} = ${cnt}$`], ['Divide', `$\\frac{${cnt}}{${C(N, k)}} = ${fx(cnt / C(N, k), 4)}$`]], 'The binomial formula assumes replacement. Here the draws depend on each other.', () => { let [x, y] = [0, 0]; for (let mask = 0; mask < 2 ** N; mask++) { let [c, d] = [0, 0]; for (let i = 0; i < N; i++) if ((mask >> i) & 1) { c++; if (i < b) d++ } if (c !== k) continue; y++; if (q === 'atleast' ? d > 0 : q === 'exact' ? d === j : d === 0 || d === k) x++ } return x / y })
  },
})

/* ── Independence ── */
F({
  id: 'prob-indep', s: 'prob', tp: 'basic', m: 1, w: 1.5, tpl: 'prob.indep', tags: ['independence', 'independent-events', 'conditional-probability'], basis: ['cse-2024-1-cs-17', 'cse-2023-cs-43', 'cse-2024-1-cs-4'],
  gen(r) {
    const v = r.pick(['num', 'num', 'dice', 'find'])
    if (v === 'dice') {
      const E = [['the first number is even', (a) => a % 2 === 0], ['the second number is even', (a, b) => b % 2 === 0], ['the sum of the two numbers is even', (a, b) => (a + b) % 2 === 0], ['the sum of the two numbers is 7', (a, b) => a + b === 7], ['the sum of the two numbers is 8', (a, b) => a + b === 8], ['the first number is 4', (a) => a === 4], ['the first number is at most 2', (a) => a <= 2], ['the two numbers are equal', (a, b) => a === b], ['the second number is 6', (a, b) => b === 6], ['the first number is greater than the second', (a, b) => a > b], ['the sum of the two numbers is a multiple of 3', (a, b) => (a + b) % 3 === 0], ['at least one of the numbers is 1', (a, b) => a === 1 || b === 1]]
      const ev = r.sample(E, 3)
      const P = (f) => DICE.filter((x) => f(...x)).length
      const nm = ['A', 'B', 'C']
      const pr = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => ({ i, j, x: P(ev[i][1]), y: P(ev[j][1]), z: P((a, b) => ev[i][1](a, b) && ev[j][1](a, b)) }))
      const ind = (o) => o.x * o.y === o.z * 36
      const o = r.pick(pr)
      const last = r.pick([0, 1])
      const all3 = P((a, b) => ev.every((e) => e[1](a, b)))
      const list = [...pr.map((q) => [`$${nm[q.i]}$ and $${nm[q.j]}$ are independent`, ind(q), `$P(${nm[q.i]}) = \\frac{${q.x}}{36}$, $P(${nm[q.j]}) = \\frac{${q.y}}{36}$ and $P(${nm[q.i]} \\cap ${nm[q.j]}) = \\frac{${q.z}}{36}$. The product of the first two is ${ind(q) ? 'equal to' : 'different from'} the third.`]),
        last ? [`$P(${nm[o.i]} \\mid ${nm[o.j]}) = P(${nm[o.i]})$`, ind(o), `$P(${nm[o.i]} \\mid ${nm[o.j]}) = \\frac{${o.z}}{${o.y}}$ and $P(${nm[o.i]}) = \\frac{${o.x}}{36}$, which are ${ind(o) ? 'equal' : 'different'}.`] : ['$P(A \\cap B \\cap C) = P(A)\\,P(B)\\,P(C)$', ev.reduce((a, e) => a * P(e[1]), 1) === all3 * 1296, `$P(A \\cap B \\cap C) = \\frac{${all3}}{36}$, and the product of the three probabilities is ${fx(ev.reduce((a, e) => a * P(e[1]) / 36, 1), 4)}.`]]
      if (!list.some((x) => x[1])) return this.gen(r)
      return {
        t: `A fair six-sided die is rolled twice. Consider the following events.\n\n${ev.map((e, i) => `- $${nm[i]}$: ${e[0]}`).join('\n')}\n\nWhich of the following statements is/are TRUE?`, msq: list, ap: 'Two events are independent exactly when the probability of both equals the product of the two probabilities. Count over the 36 ordered pairs.', con: ['Independent events', 'Product rule'],
        st: [['Count each event', tbl(['Event', 'Pairs out of 36'], ev.map((e, i) => [`$${nm[i]}$`, P(e[1])]))], ['Count the intersections', tbl(['Events', 'Pairs in both', 'Pairs needed for independence'], pr.map((q) => [`$${nm[q.i]} \\cap ${nm[q.j]}$`, q.z, `$${q.x} \\times ${q.y} / 36 = ${fx((q.x * q.y) / 36, 3)}$`]))], ['Decide', list.map((x) => `- ${x[0]}: **${x[1] ? 'true' : 'false'}**`).join('\n')]],
        pit: ['Independence cannot be seen from the words alone. Two events about the same roll can still be independent.'],
        chk: () => list.slice(0, 3).every((x, i) => { const q = pr[i]; let [a, b, c] = [0, 0, 0]; for (let p = 1; p < 7; p++) for (let t = 1; t < 7; t++) { const [u, w] = [ev[q.i][1](p, t), ev[q.j][1](p, t)]; a += u; b += w; c += u && w } return near((a / 36) * (b / 36), c / 36) === x[1] }),
      }
    }
    const [a, b] = [r.pick([20, 25, 30, 40, 50, 60]), r.pick([20, 30, 40, 50, 60, 70, 80])]
    if (v === 'find') {
      const q = r.pick(['union', 'b', 'one', 'cond'])
      const u = a + b - (a * b) / 100
      const key = { union: u, b, one: a + b - (2 * a * b) / 100, cond: a / u * 100 }[q] / 100
      const d3 = q === 'cond'
      return {
        t: q === 'b' ? `Let $A$ and $B$ be independent events with $P(A) = ${a / 100}$ and $P(A \\cup B) = ${fx(u / 100, 4)}$. The value of $P(B)$ is ______.` : `Let $A$ and $B$ be independent events with $P(A) = ${a / 100}$ and $P(B) = ${b / 100}$. The ${{ union: 'value of $P(A \\cup B)$', one: 'probability that exactly one of the two events happens', cond: 'value of the conditional probability $P(A \\mid A \\cup B)$' }[q]} is ______.`,
        nat: { v: key, dp: d3 ? 3 : 2 }, ap: 'Independence gives the probability of the intersection as a product. All other probabilities follow from it.', con: ['Independent events', 'Addition rule'],
        st: q === 'b' ? [['Write the union', `$P(A \\cup B) = P(A) + P(B) - P(A)P(B)$, so $${fx(u / 100, 4)} = ${a / 100} + ${fx(1 - a / 100)}\\,P(B)$.`], ['Solve', `$P(B) = \\frac{${fx((u - a) / 100, 4)}}{${fx(1 - a / 100)}} = ${b / 100}$`]] : [['Intersection', `$P(A \\cap B) = ${a / 100} \\times ${b / 100} = ${fx((a * b) / 1e4, 4)}$`], { union: ['Addition rule', `$${a / 100} + ${b / 100} - ${fx((a * b) / 1e4, 4)} = ${fx(key, 4)}$`], one: ['Exactly one', `$P(A) + P(B) - 2P(A \\cap B) = ${fx(key, 4)}$`], cond: ['Conditional probability', `$P(A \\cup B) = ${fx(u / 100, 4)}$, and $A \\cap (A \\cup B) = A$. So the value is $\\frac{${a / 100}}{${fx(u / 100, 4)}} = ${fx(key, 4)}$.`] }[q]],
        pit: ['Independent events are not disjoint. The intersection has a positive probability and must be subtracted.'],
        chk: () => { const [x, y] = [a / 100, b / 100]; const [p11, p10, p01] = [x * y, x * (1 - y), (1 - x) * y]; return { union: p11 + p10 + p01, b: p11 + p01, one: p10 + p01, cond: (p11 + p10) / (p11 + p10 + p01) }[q] },
      }
    }
    const indep = r.bool()
    const lo = Math.max(a + b - 100, 5)
    const z = indep ? (a * b) / 100 : r.pick(range(Math.ceil(lo / 5), Math.floor(Math.min(a, b) / 5) - 1).map((x) => 5 * x).filter((x) => x !== (a * b) / 100))
    if (z === undefined) return this.gen(r)
    const p = (x) => fx(x / 100, 4)
    const giveU = r.bool()
    const L = [
      ['$A$ and $B$ are independent', a * b === z * 100, `$P(A)P(B) = ${p((a * b) / 100)}$ and $P(A \\cap B) = ${p(z)}$.`],
      giveU ? [`$P(A \\cap B) = ${p(z)}$`, true, `$P(A) + P(B) - P(A \\cup B) = ${p(z)}$.`] : [`$P(A \\cup B) = ${p(a + b - z)}$`, true, `$${p(a)} + ${p(b)} - ${p(z)} = ${p(a + b - z)}$.`],
      ['$A$ and $B$ are mutually exclusive', false, `$P(A \\cap B) = ${p(z)}$ is not 0.`],
      ...[r.bool() ? a - z : a].map((x) => [`$P(A \\cap B^c) = ${p(x)}$`, x === a - z, `$P(A) - P(A \\cap B) = ${p(a - z)}$.`]),
      ...[r.bool() ? 100 - a - b + z : 100 - z].map((x) => [`$P(A^c \\cap B^c) = ${p(x)}$`, x === 100 - a - b + z, `$1 - P(A \\cup B) = ${p(100 - a - b + z)}$.`]),
      ['$P(A \\mid B) > P(A)$', z * 100 > a * b, `$P(A \\mid B) = \\frac{${p(z)}}{${p(b)}} = ${fx(z / b, 4)}$, and $P(A) = ${p(a)}$.`],
      ['$A^c$ and $B$ are independent', a * b === z * 100, `$P(A^c \\cap B) = ${p(b - z)}$ and $P(A^c)P(B) = ${p(((100 - a) * b) / 100)}$.`],
    ]
    const list = [r.pick([L[0], L[6]]), ...r.sample(L.slice(1, 6), 3)]
    if (!list.some((x) => x[1])) return this.gen(r)
    return {
      t: `Let $A$ and $B$ be two events in a probability space with $P(A) = ${p(a)}$, $P(B) = ${p(b)}$ and $P(A ${giveU ? '\\cup' : '\\cap'} B) = ${p(giveU ? a + b - z : z)}$. $A^c$ and $B^c$ denote the complements of $A$ and $B$. Which of the following statements is/are TRUE?`,
      msq: list, ap: 'Fill the four regions of the Venn diagram first: only $A$, only $B$, both, and neither. Every statement can then be read off.', con: ['Independent events', 'Addition rule'],
      st: [['The four regions', tbl(['Both', 'Only $A$', 'Only $B$', 'Neither'], [[p(z), p(a - z), p(b - z), p(100 - a - b + z)]])], ['Independence', `$P(A)P(B) = ${p(a)} \\times ${p(b)} = ${p((a * b) / 100)}$, which is ${a * b === z * 100 ? 'equal to' : 'different from'} $P(A \\cap B) = ${p(z)}$.`], ['Test the statements', list.map((x) => `- ${x[0]}: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')]],
      pit: ['Independent and mutually exclusive are different ideas. Two events with positive probability cannot be both.'],
      chk: () => z > 0 && a - z >= 0 && b - z >= 0 && 100 - a - b + z >= 0,
    }
  },
})
