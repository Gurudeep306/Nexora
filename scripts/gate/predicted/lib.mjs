/*
  The kit for predicted GATE questions (docs/gate/PREDICTED.md).

  A family is one recurring GATE question shape. It draws fresh values from a
  seeded generator, works the answer out in code and writes the solution from
  the same values, so the text, the key and the steps can never disagree.

    F({ id, s, tp, m, tags, basis, gen })
      s / tp   subject and topic ids of the bank      m  marks (1 or 2)
      basis    ids of past questions that show the pattern
      w        weight inside its topic (default 1)
      gen(r)   → { t, nat | mcq | msq, ap, con, st, sc, pit, ver, an, fig, run, chk }

    pool({ id, s, tp, m, stem, items })   statement questions: items are
      [statement, true/false, reason]; every set of four is used once.
*/
export const R = String.raw
export const FAMILIES = []

/** Seeded generator (mulberry32): the same seed always writes the same question. */
export function rng(seed) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1))
  const pick = (xs) => xs[int(0, xs.length - 1)]
  const shuffle = (xs) => {
    const x = [...xs]
    for (let i = x.length - 1; i > 0; i--) {
      const j = int(0, i)
      ;[x[i], x[j]] = [x[j], x[i]]
    }
    return x
  }
  return { next, int, pick, shuffle, sample: (xs, n) => shuffle(xs).slice(0, n), bool: (p = 0.5) => next() < p }
}
export const hash = (s) => {
  let h = 2166136261
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

export const F = (f) => {
  if (FAMILIES.some((x) => x.id === f.id)) throw new Error(`family ${f.id} twice`)
  FAMILIES.push({ tags: [], basis: [], ...f, w: f.w ?? 1 })
}

/* ── Text helpers ── */
export const k = (s) => '`' + s + '`'
export const code = (src, lang = 'c') => '```' + lang + '\n' + src.replace(/^\n|\s+$/g, '') + '\n```'
export const tbl = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}`
export const mat = (rows, b = 'bmatrix') => R`\begin{${b}} ${rows.map((r) => r.join(' & ')).join(R` \\ `)} \end{${b}}`
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
export const frac = (p, q) => {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(p, q) || 1
  p /= g
  q /= g
  return q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`
}
export const bin = (n, w) => (n >>> 0).toString(2).padStart(w, '0').slice(-w)
export const lg = (n) => Math.round(Math.log2(n))
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)
export const sum = (xs) => xs.reduce((a, b) => a + b, 0)
export const fx = (v, d = 2) => String(Number(v.toFixed(d)))
export const C = (n, r) => {
  if (r < 0 || r > n) return 0
  let x = 1
  for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i
  return Math.round(x)
}
export const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1))
export const sgn = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`)
export const mb = (b) => (b >= 2 ** 30 ? `${b / 2 ** 30} GB` : b >= 2 ** 20 ? `${b / 2 ** 20} MB` : b >= 1024 ? `${b / 1024} KB` : `${b} bytes`)
export const ORD = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']

/* ── Figures: black-on-paper drawings in currentColor, like the bank's redraws ── */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const wrap = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" fill="none" stroke="currentColor" stroke-width="1.6" font-family="Arial, Helvetica, sans-serif" font-size="16">\n<title>${esc(title)}</title>\n<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0.8 L10,5 L0,9.2 z" fill="currentColor" stroke="none"/></marker></defs>\n${body}\n</svg>\n`
export const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle" ${o}>${esc(s)}</text>`
const P = (n) => Number(n.toFixed(1))

/** Nodes on given points; edges [from, to, label]. Labels sit beside the line. */
export function graphFig(nodes, edges, { directed = false, title, w = 460, h = 300, r = 18, accept = [], start } = {}) {
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const has = new Set(edges.map((e) => `${e[0]}>${e[1]}`))
  const out = []
  // Labels keep clear of the other lines, the circles and each other, so that
  // each one can belong to one line only.
  const lines = edges.filter(([a, b]) => a !== b).map(([a, b]) => [at[a], at[b]])
  const labels = []
  const far = (x, y, A, B) => {
    const l2 = (B.x - A.x) ** 2 + (B.y - A.y) ** 2
    const t = Math.max(0, Math.min(1, ((x - A.x) * (B.x - A.x) + (y - A.y) * (B.y - A.y)) / l2))
    return Math.hypot(x - A.x - t * (B.x - A.x), y - A.y - t * (B.y - A.y))
  }
  const room = (x, y, A, B) => Math.min(
    ...lines.filter(([C, D]) => !(C === A && D === B) && !(C === B && D === A)).map(([C, D]) => far(x, y, C, D)),
    ...labels.map((l) => Math.hypot(l[0] - x, l[1] - y) - 8),
    ...nodes.map((n) => Math.hypot(n.x - x, n.y - y) - r + 3),
    60,
  )
  for (const [a, b, lab] of edges) {
    const A = at[a]
    const B = at[b]
    if (a === b) {
      out.push(`<path d="M${A.x - 9},${A.y - r + 2} C${A.x - 26},${A.y - r - 34} ${A.x + 26},${A.y - r - 34} ${A.x + 9},${A.y - r + 1}" marker-end="url(#ah)"/>`, T(A.x, A.y - r - 30, lab ?? ''))
      continue
    }
    const dx = B.x - A.x
    const dy = B.y - A.y
    const d = Math.hypot(dx, dy)
    const [ux, uy] = [dx / d, dy / d]
    const bend = directed && has.has(`${b}>${a}`) ? 22 : 0
    const [mx, my] = [(A.x + B.x) / 2 - uy * bend, (A.y + B.y) / 2 + ux * bend]
    // Leave and enter each circle towards the bend point.
    const toward = (p) => {
      const l = Math.hypot(mx - p.x, my - p.y)
      return [p.x + ((mx - p.x) / l) * r, p.y + ((my - p.y) / l) * r]
    }
    const [sx, sy] = toward(A)
    const [ex, ey] = toward(B)
    out.push(bend ? `<path d="M${P(sx)},${P(sy)} Q${P(mx - uy * 8)},${P(my + ux * 8)} ${P(ex)},${P(ey)}" marker-end="url(#ah)"/>` : `<line x1="${P(sx)}" y1="${P(sy)}" x2="${P(ex)}" y2="${P(ey)}"${directed ? ' marker-end="url(#ah)"' : ''}/>`)
    if (lab !== undefined && lab !== null) {
      const off = bend ? 17 : 13
      // Off-centre along the line, so labels of crossing diagonals stay apart.
      const sh = bend ? 0 : d * 0.12
      let [lx, ly] = [mx - uy * off + ux * sh, my + ux * off + uy * sh]
      if (!bend && !(room(lx, ly, A, B) >= 24)) {
        let top = -1
        for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73, 0.22, 0.78]) for (const side of [1, -1]) {
          const [x, y] = [A.x + dx * t - uy * 12 * side, A.y + dy * t + ux * 12 * side]
          const score = Math.min(24, room(x, y, A, B)) - Math.abs(t - 0.5) * 2
          if (score > top) [top, lx, ly] = [score, x, y]
        }
      }
      // A weight that could be read as another line's: draw another graph.
      if (!bend && room(lx, ly, A, B) < 16) throw new Error('redraw')
      labels.push([lx, ly])
      out.push(`<text x="${P(lx)}" y="${P(ly + 5)}" text-anchor="middle" fill="currentColor" stroke="none" font-size="15">${esc(lab)}</text>`)
    }
  }
  for (const n of nodes) {
    out.push(`<circle cx="${n.x}" cy="${n.y}" r="${r}"/>`)
    if (accept.includes(n.id)) out.push(`<circle cx="${n.x}" cy="${n.y}" r="${r - 4}"/>`)
    if (start === n.id) out.push(`<line x1="${n.x - r - 30}" y1="${n.y}" x2="${n.x - r - 1}" y2="${n.y}" marker-end="url(#ah)"/>`)
    out.push(T(n.x, n.y + 5, n.label ?? n.id))
  }
  return { svg: wrap(w, h, title, out.join('\n')), alt: title }
}
export const circlePts = (ids, { w = 460, h = 300, r = 110 } = {}) =>
  ids.map((id, i) => ({ id, x: Math.round(w / 2 + r * 1.45 * Math.cos((2 * Math.PI * i) / ids.length - Math.PI / 2)), y: Math.round(h / 2 + r * Math.sin((2 * Math.PI * i) / ids.length - Math.PI / 2)) }))
/** Six points on a 3×2 grid: good for small weighted graphs. */
export const gridPts = (ids) => ids.map((id, i) => ({ id, x: 60 + 170 * Math.floor(i / 2), y: i % 2 ? 235 : 65 }))
export const rowPts = (ids, y = 110, gap = 115, x0 = 80) => ids.map((id, i) => ({ id, x: x0 + i * gap, y }))

/** Boxes of code joined by arrows: a control flow graph. */
export function cfgFig(blocks, edges, title) {
  const W = 480
  const lh = 20
  const at = {}
  let y = 20
  const rows = []
  for (const b of blocks) (rows[b.row] ??= []).push(b)
  for (const row of rows) {
    const h = Math.max(...row.map((b) => b.lines.length)) * lh + 14
    row.forEach((b, i) => (at[b.id] = { x: (W * (i + 1)) / (row.length + 1), y, h: b.lines.length * lh + 14, w: 142 }))
    y += h + 46
  }
  const out = []
  for (const [a, b] of edges) {
    const A = at[a]
    const B = at[b]
    if (B.y > A.y) out.push(`<line x1="${P(A.x + (B.x - A.x) * 0.12)}" y1="${A.y + A.h}" x2="${P(B.x + (A.x - B.x) * 0.12)}" y2="${B.y - 1}" marker-end="url(#ah)"/>`)
    else out.push(`<path d="M${P(A.x + A.w / 2)},${A.y + A.h / 2} H${W - 22} V${B.y + B.h / 2} H${P(B.x + B.w / 2 + 1)}" marker-end="url(#ah)"/>`)
  }
  for (const b of blocks) {
    const A = at[b.id]
    out.push(`<rect x="${P(A.x - A.w / 2)}" y="${A.y}" width="${A.w}" height="${A.h}"/>`, T(P(A.x - A.w / 2 - 15), A.y + 16, b.id, 'font-size="14"'))
    b.lines.forEach((l, i) => out.push(T(P(A.x), A.y + 21 + i * lh, l, 'font-size="15"')))
  }
  return { svg: wrap(W, y - 26, title, out.join('\n')), alt: title }
}
export const rawFig = (w, h, title, body) => ({ svg: wrap(w, h, title, body), alt: title })

/** A binary tree { v, l, r } drawn by inorder position. */
export function treeFig(root, title) {
  const nodes = []
  const edges = []
  let i = 0
  const go = (n, d) => {
    if (!n) return null
    const l = go(n.l, d + 1)
    const me = { id: `n${nodes.length}`, label: n.v, x: 36 + i++ * 46, y: 32 + d * 62 }
    nodes.push(me)
    const r = go(n.r, d + 1)
    for (const c of [l, r]) if (c) edges.push([me.id, c.id])
    return me
  }
  go(root, 0)
  return graphFig(nodes, edges, { title, w: 72 + (i - 1) * 46, h: 64 + 62 * Math.max(...nodes.map((n) => (n.y - 32) / 62)) })
}
/** The same tree as a solution scene. */
export const treeScene = (n) => (n ? { label: n.v, ...(n.l || n.r ? { children: [n.l ? treeScene(n.l) : null, n.r ? treeScene(n.r) : null] } : {}) } : null)

/* ── Building one question ── */
const LET = ['A', 'B', 'C', 'D']
const numOf = (s) => {
  const x = String(s).replace(/[$,]/g, '').trim()
  return /^-?[\d.]+(\s*[a-zA-Zμ%]+)?$/.test(x) ? parseFloat(x) : NaN
}

export function build(f, seed, item, as) {
  const r = rng(seed)
  r.item = item
  r.as = as
  // A draw whose wrong options coincide is drawn again; a failed check is not.
  for (let i = 0; ; i++) {
    try {
      return make(f, r)
    } catch (e) {
      if (i > 20 || !/^(redraw|fewer than 3|repeated option)/.test(e.message)) throw e
    }
  }
}
/** Turns a whole-number question into a single-choice one, as GATE also asks
 *  them. The wrong options are other results of the same working, so each has a
 *  true reason. Throws when the working does not offer three of them. */
function numeric(g) {
  if (g.chk && Math.abs(g.chk() - g.nat) > 1e-6) throw new Error(`check ${g.chk()} ≠ ${g.nat}`)
  const seen = new Set([g.nat])
  const w = []
  for (const [title, body] of g.st) {
    for (const m of body.matchAll(/(?<==\s*)(-?\d+)(?![\d.^/]|\s*[\^+*/]|\s*-\s*\d|\s*\\)/g)) {
      const v = Number(m[1])
      if (seen.has(v) || v < Math.min(0, g.nat) || Math.abs(v) > 12 * Math.abs(g.nat) + 12 || Math.abs(v) * 12 + 12 < Math.abs(g.nat)) continue
      seen.add(v)
      w.push([String(v), `This number appears in the step "${title.replace(/[$\\]/g, '')}" of the working, but it is not the quantity that is asked for.`])
    }
  }
  if (w.length < 3) throw new Error('no single-choice form')
  g.mcq = { c: [String(g.nat), 'It is the result of the last step of the working.'], w: w.slice(-3) }
  delete g.nat
  delete g.chk
}
function make(f, r) {
  const g = f.gen(r)
  if (!g || g.mcq === null) throw new Error('redraw')
  const q = { family: f.id, subject: f.s, topic: f.tp, marks: f.m, tags: f.tags, figures: [], options: [] }
  const answer = { matchesKey: true }
  if (r.as === 'MCQ' && typeof g.nat === 'number') numeric(g)
  let optionAnalysis
  if (g.nat !== undefined) {
    q.type = 'NAT'
    const n = typeof g.nat === 'object' ? g.nat : { v: g.nat, dp: 0 }
    if (!Number.isFinite(n.v)) throw new Error('NAT is not a number')
    if (!n.dp) {
      if (!Number.isInteger(n.v)) throw new Error(`NAT ${n.v} is not an integer`)
      q.answer = `${n.v} to ${n.v}`
      q.text = `${g.t} (answer in integer)`
      answer.number = n.v
    } else {
      const v = Number((n.v + 1e-9).toFixed(n.dp))
      const e = 10 ** -n.dp
      q.answer = `${Number((v - e).toFixed(n.dp))} to ${Number((v + e).toFixed(n.dp))}`
      q.text = `${g.t} (rounded off to ${{ 1: 'one decimal place', 2: 'two decimal places', 3: 'three decimal places' }[n.dp]})`
      answer.number = v
    }
    answer.value = `**${answer.number}**${n.unit ? ` ${n.unit}` : ''}`
    if (g.chk) {
      const c = g.chk()
      if (Math.abs(c - n.v) > 1e-6 * Math.max(1, Math.abs(n.v))) throw new Error(`check ${c} ≠ ${n.v}`)
    }
  } else {
    let opts
    if (g.mcq) {
      q.type = 'MCQ'
      const seen = new Set([g.mcq.c[0]])
      const wrong = []
      for (const w of g.mcq.w) {
        if (wrong.length === 3) break
        if (seen.has(w[0])) continue
        seen.add(w[0])
        wrong.push(w)
      }
      if (wrong.length < 3) throw new Error('fewer than 3 distinct wrong options')
      opts = [[g.mcq.c[0], true, g.mcq.c[1]], ...wrong.map((w) => [w[0], false, w[1]])]
      const nums = opts.map((o) => numOf(o[0]))
      opts = nums.every((n) => !Number.isNaN(n)) ? opts.map((o, i) => [o, nums[i]]).sort((a, b) => a[1] - b[1]).map((x) => x[0]) : r.shuffle(opts)
    } else {
      q.type = 'MSQ'
      opts = g.keep ? g.msq : r.shuffle(g.msq)
      if (opts.length !== 4 || !opts.some((o) => o[1])) throw new Error('an MSQ needs four options and a true one')
      if (new Set(opts.map((o) => o[0])).size !== 4) throw new Error('repeated option')
    }
    q.text = g.t
    q.options = opts.map((o, i) => ({ l: LET[i], t: String(o[0]) }))
    const right = LET.filter((_, i) => opts[i][1])
    q.answer = right.join('; ')
    answer.choice = right
    const flat = q.type === 'MCQ' && !/\n/.test(opts.find((o) => o[1])[0]) && opts.find((o) => o[1])[0].length < 90
    answer.value = q.type === 'MCQ' ? `${flat ? `${opts.find((o) => o[1])[0]}, ` : ''}option **${right[0]}**` : `Options **${right.join(', ')}**`.replace(/^Options (\*\*.\*\*)$/, 'Option $1')
    optionAnalysis = opts.map((o, i) => ({ option: LET[i], correct: !!o[1], reason: o[2] }))
    if (g.chk && g.chk() !== true) throw new Error('check failed')
  }
  if (g.fig) q.fig = g.fig
  q.run = g.run
  const st = g.st.map(([title, body, scene]) => ({ title, body, ...(scene ? { scene } : {}) }))
  q.sol = {
    approach: g.ap,
    concepts: g.con ?? f.tags.slice(0, 4),
    steps: st,
    answer,
    ...(optionAnalysis ? { optionAnalysis } : {}),
    ...(g.sc ? { shortcut: g.sc } : {}),
    ...(g.pit ? { pitfalls: [].concat(g.pit) } : {}),
    ...(g.ver ? { verification: g.ver } : {}),
    ...(g.an ? { animation: g.an } : {}),
  }
  return q
}

/**
 * Statement questions. `items` are [statement, true?, reason]. Each question
 * takes four statements; sets already used are avoided by the assembler,
 * which keeps every question text unique.
 */
export function pool({ id, s, tp, m = 1, stem = 'Which of the following statements is/are TRUE?', neg = false, items, idea, tags, basis, w, tpl }) {
  const good = items.filter((x) => x[1])
  const bad = items.filter((x) => !x[1])
  const want = (x) => (neg ? !x[1] : x[1])
  F({
    id, s, tp, m, tags, basis, w, tpl, pool: items.length,
    gen(r) {
      if (r.as === 'MCQ') {
        // One statement stands out: the only true one, or the only false one.
        const odd = good.length < 3 ? false : bad.length < 3 ? true : r.bool()
        const [one, rest] = odd ? [r.pick(bad), r.sample(good, 3)] : [r.pick(good), r.sample(bad, 3)]
        const one1 = stem.replace(/Which of the following ([^?]*?) is\/are (TRUE|true)/, `Which one of the following $1 is ${odd ? 'FALSE' : 'TRUE'}`)
        if (one1 === stem) throw new Error('no single-choice form')
        const why = (x) => `${x[1] ? 'True.' : 'False.'} ${x[2]}`
        return {
          t: one1,
          mcq: { c: [one[0], why(one)], w: rest.map((x) => [x[0], why(x)]) },
          ap: idea,
          st: [
            ['What the question tests', idea],
            ['Test each statement on its own', r.shuffle([one, ...rest]).map((x) => `- *${x[0].replace(/\n[\s\S]*/, '').replace(/[.:]$/, '')}*: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')],
            ['Choose', `Three of the statements are ${odd ? 'true and one is false' : 'false and one is true'}. The ${odd ? 'false' : 'true'} one is the answer.`],
          ],
        }
      }
      const nT = Math.min(r.pick([1, 2, 2, 2, 3]), (neg ? bad : good).length)
      const picked = [...r.sample(neg ? bad : good, nT), ...r.sample(neg ? good : bad, 4 - nT)]
      const all = r.shuffle(picked)
      return {
        t: neg ? stem.replace('TRUE', 'FALSE') : stem,
        msq: all.map((x) => [x[0], want(x), `${x[1] ? 'True.' : 'False.'} ${x[2]}`]),
        ap: idea,
        st: [
          ['What the question tests', idea],
          [`Test each statement on its own`, all.map((x) => `- *${x[0].replace(/\n[\s\S]*/, '').replace(/[.:]$/, '')}*: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')],
          ['Collect the answer', `${neg ? 'The question asks for the false statements' : 'Keep only the true statements'}: ${nT === 1 ? 'one option qualifies' : `${['', 'one', 'two', 'three', 'four'][nT]} options qualify`}. An MSQ gives marks only when every correct option and no wrong option is chosen.`],
        ],
        pit: ['There is no partial credit in an MSQ: one wrong tick, or one missed option, gives zero. There is no negative mark either.'],
      }
    },
  })
}
