/*
  Nexora Motion, grammars: from a grammar to the steps a reader watches. One
  function per kind of picture; each returns frames with a title that names the
  move, the reason for it, and a scene for any width. Everything said is worked
  out from the grammar and the string, so it is as true for the reader's own
  input as for ours.
*/
import {
  ambiguous, cutLong, cyk, dropEpsilon, dropUnits, dropUseless, EPS, furthest, generating, isUnit, isVar, keepOnly, leaves, liftTerminals, nullable, order,
  parses, parting, reachable, rhsText, ruleText, search, terminals, variables, versions, type Grammar, type Rule, type Tree,
} from './grammar.ts'
import { frontier, monoW, placeTree, planOf, rowOf, sansW, treePieces, type GrammarFrame, type Line, type Piece, type RuleRow, type Scene, type Tone } from './scene.ts'

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
export const num = (n: number) => NUM[n] ?? String(n)
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export const listed = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
export const show = (w: string[]) => w.join('') || EPS

/** The rules in rows, one alternative marked. */
export function ruleRows(g: Grammar, hot?: Rule | null, tone: Tone = 'hot'): RuleRow[] {
  return variables(g).map((v) => ({ lhs: v, alts: g.rules.filter((r) => r.lhs === v).map((r) => ({ text: rhsText(r.rhs), tone: hot && ruleText(hot) === ruleText(r) ? tone : undefined })) }))
}

/* ── derive: the tree grows and its leaves are the string ────────────── */

export function deriveFrames(g: Grammar, word: string[], means: Record<string, string> = {}, right = false): GrammarFrame[] {
  const whole = parses(g, word, 1)[0]
  const far = whole ? null : furthest(g, word)
  const tree = whole ?? far!.tree
  const steps = order(tree, right)
  const scene = (n: number, end?: 'good' | 'bad') => (width: number): Scene => {
    const place = placeTree(tree, 0, width)
    const open = new Set(steps.slice(0, n).map((x) => x.id))
    const y = place.h + 34
    const t = treePieces(tree, place, open, { now: steps[n]?.id, fresh: n ? steps[n - 1].id : undefined })
    const row = frontier(tree, place, open, y).map((p): Piece => (end && p.kind === 'term' ? { ...p, tone: end } : p))
    return { w: width, h: y + 15, pieces: [...t.pieces, ...row], lines: t.lines, plan: whole && planOf(tree, place, open) }
  }
  const out: GrammarFrame[] = [{ title: `Start with ${g.start}`, text: `${g.start} stands for every string the grammar can make. The bottom row is the string so far.`, rules: ruleRows(g), scene: scene(0) }]
  steps.forEach((x, i) => {
    const r = x.rule!
    out.push({ title: `Use ${ruleText(r)}`, text: means[ruleText(r)] ?? `${right ? 'The last' : 'The first'} variable, ${r.lhs}, becomes ${rhsText(r.rhs)}.`, rules: ruleRows(g, r), scene: scene(i + 1) })
  })
  if (whole) out.push({ title: 'No variable is left', text: `The leaves, read from left to right, spell ${show(word)}.`, result: `Generated in ${plural(steps.length, 'step')}.`, verdict: 'accept', rules: ruleRows(g), scene: scene(steps.length, 'good') })
  else {
    const { read, form } = far!
    const v = form.find(isVar)
    const rest = word.slice(read)
    const why = !v ? `No variable is left, but ${show(rest)} is still missing.` : rest.length ? `The next symbol must be ${rest[0]}, and no choice for ${v} can lead there.` : `The string is complete, but ${v} cannot disappear.`
    out.push({ title: 'Stuck', text: `${why} Every other path stops earlier.`, result: `${show(word)} is not generated.`, verdict: 'reject', rules: ruleRows(g), scene: scene(steps.length, 'bad') })
  }
  return out
}

/* ── tally: what each rule adds, and the relation that never changes ─── */

export interface TallySpec {
  columns: { sym: string; name: string }[]
  relation: { left: string[]; op: '=' | '≥'; right: string[] }
}
export function tallyFrames(g: Grammar, t: TallySpec, uses: Rule[]): GrammarFrame[] {
  const cols = t.columns
  const nameOf = (sym: string) => cols.find((c) => c.sym === sym)!.name
  const side = (xs: string[]) => xs.map(nameOf).join(' + ')
  const counts: number[][] = [cols.map(() => 0)]
  const adds = uses.map((r) => cols.map((c) => r.rhs.filter((s) => s === c.sym).length))
  for (const a of adds) counts.push(counts[counts.length - 1].map((n, i) => n + a[i]))
  const most = Math.max(1, ...counts[counts.length - 1])
  const total = (n: number, xs: string[]) => xs.reduce((s, x) => s + counts[n][cols.findIndex((c) => c.sym === x)], 0)
  const scene = (n: number, end = false) => (width: number): Scene => {
    const colW = Math.min(96, width / cols.length)
    const x0 = (width - colW * cols.length) / 2
    const x = (i: number) => x0 + colW * (i + 0.5)
    const base = 30 + most * 25
    const pieces: Piece[] = []
    const lines: Line[] = [{ id: 'floor', a: [x0 + 6, base + 1], b: [x0 + colW * cols.length - 6, base + 1], tone: 'quiet' }]
    const newest: string[] = []
    cols.forEach((c, i) => {
      for (let k = 0; k < counts[n][i]; k++) {
        const fresh = n > 0 && k >= counts[n - 1][i]
        pieces.push({ id: `${c.sym}${k}`, kind: 'term', x: x(i), y: base - 12 - k * 25, w: 34, h: 22, text: c.sym, mono: true, tone: fresh && !end ? 'hot' : undefined })
        if (fresh) newest.push(`${c.sym}${k}`)
      }
      pieces.push({ id: `n${c.sym}`, kind: 'text', x: x(i), y: base + 18, w: 0, h: 0, text: `${c.name} = ${counts[n][i]}`, mono: true, bold: true })
    })
    if (!end) for (let k = 1; k < newest.length; k++) lines.push({ id: 'pair' + k, a: newest[k - 1], b: newest[k], tone: 'hot' })
    const [l, r] = [`${side(t.relation.left)} = ${total(n, t.relation.left)}`, `${side(t.relation.right)} = ${total(n, t.relation.right)}`]
    const [lw, rw] = [monoW(l) + 24, monoW(r) + 24]
    const gap = 40
    const lx = (width - lw - rw - gap) / 2
    const y = base + 54
    pieces.push({ id: 'left', kind: 'chip', x: lx + lw / 2, y, w: lw, h: 30, text: l, mono: true, tone: end ? 'good' : undefined })
    pieces.push({ id: 'op', kind: 'text', x: lx + lw + gap / 2, y, w: 0, h: 0, text: total(n, t.relation.left) === total(n, t.relation.right) ? '=' : '>', mono: true, bold: true, size: 17 })
    pieces.push({ id: 'right', kind: 'chip', x: lx + lw + gap + rw / 2, y, w: rw, h: 30, text: r, mono: true, tone: end ? 'good' : undefined })
    return { w: width, h: y + 17, pieces, lines }
  }
  const out: GrammarFrame[] = [{ title: 'Nothing yet', text: 'One column for each letter. A rule drops its letters into the columns.', rules: ruleRows(g), scene: scene(0) }]
  uses.forEach((r, i) => {
    const got = cols.flatMap((c, k) => (adds[i][k] ? [`${num(adds[i][k])} ${c.sym}`] : []))
    const both = [t.relation.left, t.relation.right].map((xs) => xs.reduce((s, x) => s + adds[i][cols.findIndex((c) => c.sym === x)], 0))
    out.push({ title: `Use ${ruleText(r)}`, text: `${cap(listed(got))}. ${both[0] === both[1] ? 'Both totals grow by the same amount.' : `Only ${side(both[0] > both[1] ? t.relation.left : t.relation.right)} grows.`}`, rules: ruleRows(g, r), scene: scene(i + 1) })
  })
  const { left, op, right } = t.relation
  out.push({ title: 'Read off the condition', text: op === '=' ? 'No rule can change one total without the other, so they are equal in every string.' : `No rule can make ${side(right)} grow alone, so ${side(left)} never falls behind.`, result: `${side(left)} ${op} ${side(right)}`, rules: ruleRows(g), scene: scene(uses.length, true) })
  return out
}

/* ── pairs: both ends grow; does it matter who is paired with whom? ──── */

export function pairFrames(n: number, same: boolean): GrammarFrame[] {
  const [l, r] = ['0', same ? '0' : '1']
  const g: Grammar = { start: 'S', rules: [{ lhs: 'S', rhs: [l, 'S', r] }, { lhs: 'S', rhs: [l, r] }] }
  const word = [...l.repeat(n), ...r.repeat(n)]
  const scene = (k: number, mode: 'nest' | 'cut' | 'end') => (width: number): Scene => {
    const row = rowOf(2 * n, width, 40, 4)
    const y = 30 + Math.min(70, row.step * n * 0.55)
    const pieces: Piece[] = []
    const lines: Line[] = []
    word.forEach((c, i) => {
      const depth = Math.min(i, 2 * n - 1 - i)
      if (depth < k) pieces.push({ id: `t${i}`, kind: 'term', x: row.x(i), y, w: row.size, h: 32, text: c, mono: true, from: depth === k - 1 && mode === 'nest' ? 'S' : undefined, tone: mode === 'end' ? (same ? 'good' : undefined) : undefined })
    })
    if (k < n) pieces.push({ id: 'S', kind: 'var', x: width / 2, y, w: 28, h: 28, text: 'S', mono: true, tone: 'now' })
    if (mode === 'nest') for (let d = 0; d < k; d++) lines.push({ id: `p${d}`, a: `t${d}`, b: `t${2 * n - 1 - d}`, kind: 'arc', lift: 12 + (n - d) * Math.min(14, 60 / n), tone: d === k - 1 ? 'hot' : undefined })
    else for (let d = 0; d < n; d++) lines.push({ id: `p${d}`, a: `t${2 * d}`, b: `t${2 * d + 1}`, kind: 'arc', lift: 18, tone: mode === 'cut' ? 'hot' : undefined })
    return { w: width, h: y + 22, pieces, lines }
  }
  const out: GrammarFrame[] = [{ title: 'Start with S', text: 'Every use of the rule adds one symbol at each end, as a pair.', rules: ruleRows(g), scene: scene(0, 'nest') }]
  for (let k = 1; k <= n; k++) out.push({ title: `Use ${ruleText(g.rules[k < n ? 0 : 1])}`, text: k < n ? `A new pair, inside the pairs already there.` : 'The last pair closes the middle.', rules: ruleRows(g, g.rules[k < n ? 0 : 1]), scene: scene(k, 'nest') })
  const cuts = [...Array(n).keys()].map((d) => word[2 * d] + word[2 * d + 1])
  if (same) {
    out.push({ title: 'Forget who was paired with whom', text: 'All the symbols are equal, so nothing marks the middle. Cut from the left instead: 00 again and again.', rules: ruleRows(g), scene: scene(n, 'cut') })
    out.push({ title: 'Only the length matters', text: 'Reading 00 one or more times needs no counting, only even or odd.', result: 'The language is (00)⁺. It is regular.', verdict: 'accept', rules: ruleRows(g), scene: scene(n, 'end') })
  } else {
    out.push({ title: 'Now try the same cut', text: `From the left the pieces are ${listed(cuts)}. ${n > 1 ? 'They differ, so the cut says nothing about the two halves.' : 'With one pair it still works. Take more pairs and look again.'}`, rules: ruleRows(g), scene: scene(n, 'cut') })
    out.push({ title: 'The pairs matter', text: 'Different symbols mark the middle. The 0s must be counted and compared with the 1s.', result: 'The language is 0ⁿ1ⁿ. It is not regular.', verdict: 'reject', rules: ruleRows(g), scene: scene(n, 'end') })
  }
  return out
}

/* ── search: is this string generated? ───────────────────────────────── */

export interface Keeps {
  /** Two letters every rule keeps equal in number. */
  equal: [string, string]
}
export function searchFrames(g: Grammar, word: string[], keeps?: Keeps): GrammarFrame[] {
  const out: GrammarFrame[] = []
  const target = (width: number, tone?: (i: number) => Tone | undefined): Piece[] => {
    const row = rowOf(word.length, width, 30, 3)
    return word.map((c, i) => ({ id: `w${i}`, kind: 'term', x: row.x(i), y: 16, w: row.size, h: 28, text: c, mono: true, tone: tone?.(i) }))
  }
  if (keeps) {
    const [a, b] = keeps.equal
    const [x, y] = [a, b].map((s) => word.filter((c) => c === s).length)
    const ok = x === y
    const lines = (width: number): Scene => {
      const says = [`${a}: ${x}`, `${b}: ${y}`]
      const pieces = target(width, (i) => (word[i] === a ? 'hot' : undefined))
      says.forEach((s, i) => pieces.push({ id: `k${i}`, kind: 'chip', x: width / 2 + (i ? 42 : -42), y: 64, w: 68, h: 30, text: s, mono: true, tone: ok ? undefined : 'bad' }))
      return { w: width, h: 82, pieces, lines: [] }
    }
    if (!ok) return [
      { title: 'Count first', text: `Every string from this grammar has as many ${a}’s as ${b}’s. Count before you search.`, rules: ruleRows(g), scene: lines },
      { title: 'The counts differ', text: `${plural(x, `${a}`, `${a}’s`)} and ${plural(y, `${b}`, `${b}’s`)}. No derivation can end here, so there is nothing to search.`, result: `${show(word)} is not generated.`, verdict: 'reject', rules: ruleRows(g), scene: lines },
    ]
    out.push({ title: 'Count first', text: `${plural(x, `${a}`, `${a}’s`)} and ${plural(y, `${b}`, `${b}’s`)}: equal, as every string here must be. So it may be generated. Now search.`, rules: ruleRows(g), scene: lines })
  }
  const { rows, opened, found, cut } = search(g, word)
  const upto = opened.map((_, n) => rows.reduce((m, r, i) => (r.parent >= 0 && opened.indexOf(r.parent) <= n ? i + 1 : m), 1))
  const readOf = (form: string[]) => {
    const k = form.findIndex(isVar)
    return k < 0 ? form.length : k
  }
  const scene = (n: number, last = false) => (width: number): Scene => {
    const shown = n < 0 ? 1 : upto[n]
    const now = n < 0 ? 0 : opened[n]
    // Rows in tree order: a child sits under its parent.
    const kids = (p: number): number[] => rows.flatMap((r, i) => (r.parent === p ? [i, ...kids(i)] : []))
    const line = [0, ...kids(0)]
    const depth = Math.max(...rows.map((r) => r.depth))
    const wide = Math.max(...rows.map((r) => r.depth * 1 + 0)) ? Math.min(26, (width - 190) / Math.max(1, depth)) : 26
    const indent = Math.max(10, wide)
    const pieces = target(width, (i) => (i < readOf(rows[last && found ? rows.findIndex((r) => r.done) : now].form) ? (last && found ? 'good' : 'hot') : undefined))
    const links: Line[] = []
    // Every row has its place from the start, so nothing moves when a branch opens above it.
    const place = Object.fromEntries(line.map((i, k) => [i, 70 + 30 * k]))
    const plan: [number, number, number, number][] = []
    for (const i of line) {
      const r = rows[i]
      const y = place[i]
      if (r.parent >= 0 && i >= shown) {
        const px = 2 + rows[r.parent].depth * indent + 5
        plan.push([px, place[r.parent], px, y], [px, y, px + indent, y])
      }
      if (i >= shown) continue
      const text = r.form.join('') || EPS
      const w = monoW(text) + 16
      const x = 2 + r.depth * indent
      const tone: Tone | undefined = r.done ? 'good' : r.dead ? 'gone' : i === now && !last ? 'now' : undefined
      pieces.push({ id: `r${i}`, kind: 'chip', x: x + w / 2, y, w, h: 25, text, mono: true, tone, from: r.parent >= 0 ? `r${r.parent}` : undefined })
      if (r.dead) pieces.push({ id: `d${i}`, kind: 'text', x: x + w + 8, y, w: 0, h: 0, text: r.dead, anchor: 'start', tone: 'quiet', size: 12, from: `r${r.parent}` })
      if (r.parent >= 0) {
        const px = 2 + rows[r.parent].depth * indent + 5
        links.push({ id: `l${i}`, a: [px, place[r.parent] + 13], b: [px, y], tone: 'quiet' }, { id: `m${i}`, a: [px, y], b: [x - 1, y], tone: 'quiet' })
      }
    }
    return { w: width, h: 70 + 30 * (line.length - 1) + 14, pieces, lines: links, plan }
  }
  opened.forEach((at, n) => {
    const kids = rows.filter((r) => r.parent === at)
    const v = rows[at].form.find(isVar)!
    const alive = kids.filter((k) => !k.dead)
    const text = !kids.length ? 'This form was tried before.' : alive.length === 0 ? `None of the ${num(kids.length)} choices fits. Go back to the last open form.` : alive.length === kids.length ? `${kids.length === 1 ? 'One choice, and it fits' : `All ${num(kids.length)} choices fit`} so far.` : `${cap(num(kids.length - alive.length))} of ${num(kids.length)} choices cannot match the string any more. Drop ${kids.length - alive.length === 1 ? 'it' : 'them'} at once.`
    out.push({ title: at ? `Replace ${v} in ${rows[at].form.join('')}` : `Replace ${v}`, text, rules: ruleRows(g), scene: scene(n) })
  })
  if (!opened.length) out.push({ title: 'Start with S', text: 'Already too long for this string.', rules: ruleRows(g), scene: scene(-1) })
  if (found) out.push({ title: 'Found', text: `Read upwards from the green line: that path is the derivation.`, result: `${show(word)} is generated.`, verdict: 'accept', rules: ruleRows(g), scene: scene(opened.length - 1, true) })
  else if (cut) out.push({ title: 'Too many paths', text: 'The search goes on. Try a shorter string.', rules: ruleRows(g), scene: scene(opened.length - 1, true) })
  else out.push({ title: 'Every path is closed', text: 'No choice is left anywhere, so no derivation exists.', result: `${show(word)} is not generated.`, verdict: 'reject', rules: ruleRows(g), scene: scene(opened.length - 1, true) })
  return out
}

/* ── plane: two counts as a walk ─────────────────────────────────────── */

export function planeFrames(g: Grammar, word: string[], x: string, y: string, claim: string): GrammarFrame[] {
  const tree = parses(g, word, 1)[0]
  const count = (s: string[], c: string) => s.filter((k) => k === c).length
  const goal: [number, number] = [count(word, x), count(word, y)]
  const steps = tree ? order(tree).filter((n) => n.rule!.rhs.some((s) => !isVar(s))) : []
  const pts: [number, number][] = [[0, 0]]
  for (const n of steps) pts.push([pts[pts.length - 1][0] + count(n.rule!.rhs, x), pts[pts.length - 1][1] + count(n.rule!.rhs, y)])
  const size = Math.max(3, ...goal, ...pts.flat()) + 1
  const scene = (n: number, end?: Tone) => (width: number): Scene => {
    const u = Math.min(38, (width - 70) / size)
    const x0 = (width - u * size) / 2 + 12
    const y0 = 14 + u * size
    const P = ([a, b]: [number, number]): [number, number] => [x0 + a * u, y0 - b * u]
    const lines: Line[] = []
    const pieces: Piece[] = []
    lines.push({ id: 'ax', a: P([0, 0]), b: P([size, 0]) }, { id: 'ay', a: P([0, 0]), b: P([0, size]) }, { id: 'eq', a: P([0, 0]), b: P([size, size]), dashed: true })
    for (let k = 1; k < size; k++) pieces.push({ id: `tx${k}`, kind: 'text', x: x0 + k * u, y: y0 + 14, w: 0, h: 0, text: String(k), tone: 'quiet', size: 12, mono: true }, { id: `ty${k}`, kind: 'text', x: x0 - 13, y: y0 - k * u, w: 0, h: 0, text: String(k), tone: 'quiet', size: 12, mono: true })
    pieces.push({ id: 'nx', kind: 'text', x: x0 + size * u, y: y0 + 32, w: 0, h: 0, text: `number of ${x}’s`, tone: 'quiet', size: 12, anchor: 'end' })
    pieces.push({ id: 'ny', kind: 'text', x: x0 + 8, y: 8, w: 0, h: 0, text: `number of ${y}’s`, tone: 'quiet', size: 12, anchor: 'start' })
    const shown = tree ? pts.slice(0, n + 1) : [goal]
    // Two steps may land on one point; it is drawn once.
    const seen = new Set<string>()
    shown.forEach((p, i) => {
      const here = i === shown.length - 1
      const key = p.join()
      if (!here && (seen.has(key) || key === shown[shown.length - 1].join())) return
      seen.add(key)
      const [a, b] = P(p)
      pieces.push({ id: here ? 'at' : `p${i}`, kind: 'dot', x: a, y: b, w: here ? 15 : 9, h: here ? 15 : 9, text: '', tone: here ? (end ?? 'hot') : undefined })
    })
    for (let i = 1; i < shown.length; i++) if (shown[i].join() !== shown[i - 1].join()) lines.push({ id: `s${i}`, a: P(shown[i - 1]), b: P(shown[i]), tone: i === shown.length - 1 && !end ? 'hot' : 'named' })
    return { w: width, h: y0 + 42, pieces, lines }
  }
  const where = ([a, b]: [number, number]) => (a === b ? 'on the line' : a > b ? 'below the line' : 'above the line')
  if (!tree) {
    const above = goal[1] > goal[0]
    return [
      { title: `Mark ${show(word)}`, text: `It has ${plural(goal[0], x, `${x}’s`)} and ${plural(goal[1], y, `${y}’s`)}: a point ${where(goal)}.`, rules: ruleRows(g), scene: scene(0) },
      { title: above ? 'On the wrong side' : 'The counts allow it, the order does not', text: above ? `${claim} So this point can never be reached.` : 'Counts can rule a string out. They can never prove that it is generated.', result: `${show(word)} is not generated.`, verdict: 'reject', rules: ruleRows(g), scene: scene(0, 'bad') },
    ]
  }
  const out: GrammarFrame[] = [{ title: 'Start at (0, 0)', text: `Every rule is an arrow: how many ${x}’s to the right, how many ${y}’s up. On the dashed line the counts are equal.`, rules: ruleRows(g), scene: scene(0) }]
  steps.forEach((n, i) => {
    const r = n.rule!
    const add = [x, y].flatMap((c) => (count(r.rhs, c) ? [`${num(count(r.rhs, c))} ${c}`] : []))
    out.push({ title: `Use ${ruleText(r)}`, text: `${cap(listed(add) || 'no change')}. Now ${pts[i + 1].join(' and ')}: ${where(pts[i + 1])}.`, rules: ruleRows(g, r), scene: scene(i + 1) })
  })
  out.push({ title: `${show(word)} is complete`, text: claim, result: `${goal[0]} ${x}, ${goal[1]} ${y}: ${where(goal)}.`, verdict: 'accept', rules: ruleRows(g), scene: scene(steps.length, 'good') })
  return out
}

/* ── charge: every step pays for the symbols it writes ───────────────── */

export function chargeFrames(g: Grammar, word: string[]): GrammarFrame[] {
  const tree = parses(g, word, 1)[0]
  if (!tree) return deriveFrames(g, word)
  const steps = order(tree)
  const ends = leaves(tree).filter((t) => t.sym !== EPS)
  const writes = steps.map((s) => ends.flatMap((t, i) => (s.kids!.some((k) => k.id === t.id) ? [i] : [])))
  const silent = steps.flatMap((_, i) => (writes[i].length ? [] : [i]))
  const scene = (n: number, end = false) => (width: number): Scene => {
    const row = rowOf(ends.length, width, 38, 4)
    const pieces: Piece[] = []
    const lines: Line[] = []
    const y = 50
    writes.forEach((ws, s) => {
      if (s >= n) return
      const hot = s === n - 1 && !end
      ws.forEach((i) => {
        pieces.push({ id: `t${i}`, kind: 'term', x: row.x(i), y, w: row.size, h: 32, text: ends[i].sym, mono: true, tone: hot ? 'hot' : undefined })
        pieces.push({ id: `n${i}`, kind: 'text', x: row.x(i), y: y + 30, w: 0, h: 0, text: String(s + 1), mono: true, bold: true, tone: hot ? 'hot' : 'quiet' })
      })
      if (ws.length === 2) lines.push({ id: `a${s}`, a: `t${ws[0]}`, b: `t${ws[1]}`, kind: 'arc', lift: Math.min(30, 9 + 5 * (ws[1] - ws[0])), tone: hot ? 'hot' : undefined })
    })
    const y2 = y + 68
    pieces.push({ id: 'lab', kind: 'text', x: 0, y: y2, w: 0, h: 0, text: 'Wrote nothing:', anchor: 'start', tone: 'quiet' })
    const each = Math.floor((width - 146) / 34) + 1
    silent.forEach((s, k) => {
      if (s < n) pieces.push({ id: `q${s}`, kind: 'chip', x: 132 + (k % each) * 34, y: y2 + Math.floor(k / each) * 32, w: 28, h: 26, text: String(s + 1), mono: true, tone: s === n - 1 && !end ? 'hot' : undefined })
    })
    return { w: width, h: y2 + 16 + 32 * Math.max(0, Math.ceil(silent.length / each) - 1), pieces, lines }
  }
  const out: GrammarFrame[] = [{ title: 'Number the steps', text: 'Under each symbol goes the number of the step that wrote it. Steps that write nothing go in the bottom row.', rules: ruleRows(g), scene: scene(0) }]
  steps.forEach((s, i) => {
    const got = writes[i].map((k) => ends[k].sym)
    out.push({ title: `Step ${i + 1}: ${ruleText(s.rule!)}`, text: got.length ? `It writes ${listed(got)}${got.length === 2 ? ', so one step pays for two symbols' : ''}.` : 'It writes nothing, but it is still a step.', rules: ruleRows(g, s.rule), scene: scene(i + 1) })
  })
  const loud = steps.length - silent.length
  out.push({ title: 'Add them up', text: `${plural(loud, 'step')} wrote the ${plural(ends.length, 'symbol')}, and ${silent.length} wrote nothing.`, result: `${loud} + ${silent.length} = ${plural(steps.length, 'step')}.`, verdict: 'accept', rules: ruleRows(g), scene: scene(steps.length, true) })
  return out
}

/* ── splits: which operator sits at the top? ─────────────────────────── */

/** Trees of a string with n operators under E → E + E | id. */
export function catalan(n: number): number {
  const c = [1]
  for (let k = 1; k <= n; k++) c.push([...Array(k).keys()].reduce((s, i) => s + c[i] * c[k - 1 - i], 0))
  return c[n]
}
export function splitFrames(n: number): GrammarFrame[] {
  const g: Grammar = { start: 'E', rules: [{ lhs: 'E', rhs: ['E', '+', 'E'] }, { lhs: 'E', rhs: ['id'] }] }
  const word = [...Array(2 * n + 1).keys()].map((i) => (i % 2 ? '+' : 'id'))
  const parts = [...Array(n).keys()].map((k) => [catalan(k), catalan(n - 1 - k)])
  const scene = (k: number, end = false) => (width: number): Scene => {
    const row = rowOf(word.length, width, 40, 3)
    const y = 62
    const pieces: Piece[] = word.map((s, i) => ({ id: `t${i}`, kind: 'term', x: row.x(i), y, w: row.size, h: 30, text: s, mono: true, tone: !end && i === 2 * k + 1 && k >= 0 ? 'now' : undefined }))
    const lines: Line[] = []
    if (k >= 0 && !end) {
      const half = row.size / 2
      ;[[0, 2 * k], [2 * k + 2, 2 * n]].forEach(([a, b], i) => {
        lines.push({ id: `b${i}`, a: [row.x(a) - half, 40], b: [row.x(b) + half, 40], kind: 'bracket', lift: 6, tone: 'hot' })
        const text = plural(parts[k][i], 'tree')
        const w = sansW(text) / 2 + 1
        pieces.push({ id: `c${i}`, kind: 'text', x: Math.max(w, Math.min(width - w, (row.x(a) + row.x(b)) / 2)), y: 20, w: 0, h: 0, text, bold: true })
      })
    }
    const cw = Math.min(58, (width - 4) / n - 6)
    const x0 = (width - (cw + 6) * n + 6) / 2
    parts.forEach(([a, b], i) => {
      if (i <= k || end) pieces.push({ id: `p${i}`, kind: 'chip', x: x0 + cw / 2 + i * (cw + 6), y: 112, w: cw, h: 28, text: `${a}×${b}`, mono: true, tone: end ? 'good' : i === k ? 'hot' : undefined, from: `t${2 * i + 1}`, size: 12 })
    })
    return { w: width, h: 128, pieces, lines }
  }
  const known = [...Array(n).keys()].map((k) => `${plural(k + 1, 'id')}: ${catalan(k)}`).join(', ')
  const out: GrammarFrame[] = [{ title: 'Pick the + that is used first', text: `It sits at the top of the tree and cuts the string in two. Smaller strings are already counted. ${known}.`, rules: ruleRows(g), scene: scene(-1) }]
  parts.forEach(([a, b], k) => out.push({ title: `The top is + number ${k + 1}`, text: `${plural(a, 'tree')} on the left, ${plural(b, 'tree')} on the right. Any left with any right: ${a} × ${b} = ${a * b}.`, rules: ruleRows(g, g.rules[0]), scene: scene(k) }))
  out.push({ title: 'Add the cuts', text: 'Different top operators always give different trees, so nothing is counted twice.', result: `${parts.map(([a, b]) => a * b).join(' + ')} = ${plural(catalan(n), 'parse tree')}.`, verdict: 'accept', rules: ruleRows(g), scene: scene(n - 1, true) })
  return out
}

/* ── two trees for one string ────────────────────────────────────────── */

export function twoTreeFrames(g: Grammar, word: string[]): GrammarFrame[] {
  const all = parses(g, word, 100)
  if (!all.length) return deriveFrames(g, word)
  const pair = all.slice(0, 2)
  const steps = pair.map((t) => order(t))
  const n = Math.max(...steps.map((s) => s.length))
  const split = pair[1] ? parting(pair[0], pair[1]) : null
  const at = split ? steps[0].findIndex((x) => x.id === split) : -1
  const scene = (k: number, end = false) => (width: number): Scene => {
    const beside = width >= 440 && pair.length > 1
    const w = beside ? (width - 32) / 2 : width
    const out: Scene = { w: width, h: 0, pieces: [], lines: [], plan: [] }
    pair.forEach((t, i) => {
      const key = i ? 'y:' : 'x:'
      const x0 = beside ? i * (w + 32) : 0
      const y0 = beside || !i ? (pair.length > 1 ? 24 : 0) : out.h + 34
      const place = placeTree(t, x0, w, y0)
      const open = new Set(steps[i].slice(0, k).map((x) => x.id))
      const marks: Record<string, Tone> = split && k > at ? { [split]: 'named' } : {}
      const p = treePieces(t, place, open, { key, fresh: k && !end ? steps[i][k - 1]?.id : undefined, marks, now: end ? undefined : steps[i][k]?.id })
      const fy = y0 + place.h + 30
      if (pair.length > 1) out.pieces.push({ id: `${key}name`, kind: 'text', x: x0 + w / 2, y: y0 - 14, w: 0, h: 0, text: `Tree ${i + 1}`, bold: true })
      out.pieces.push(...p.pieces, ...frontier(t, place, open, fy, `${key}f:`).map((q): Piece => (end ? { ...q, tone: 'good' } : q)))
      out.lines.push(...p.lines)
      out.plan!.push(...planOf(t, place, open))
      out.h = Math.max(out.h, fy + 15)
    })
    return out
  }
  const out: GrammarFrame[] = [{ title: `Start with ${g.start}`, text: pair.length > 1 ? 'Two leftmost derivations of the same string, side by side.' : 'In both hands the same start.', rules: ruleRows(g), scene: scene(0) }]
  if (pair.length === 1) out[0].text = `Build ${show(word)} by always replacing the first variable.`
  for (let k = 1; k <= n; k++) {
    const [a, b] = steps.map((s) => s[k - 1]?.rule)
    const agree = !b || (a && ruleText(a) === ruleText(b))
    const title = pair.length === 1 ? `Use ${ruleText(a!)}` : k - 1 < at ? 'The same so far' : k - 1 === at ? 'Here they part' : agree ? 'The same rule, in different trees' : 'Each goes its own way'
    const text = pair.length === 1 ? 'No other choice leads to this string.' : agree ? `Both use ${ruleText(a!)}${k - 1 === at ? ', but the parts will cover different pieces of the string' : ''}.` : `${a ? `Tree 1 uses ${ruleText(a)}` : 'Tree 1 is finished'}, ${b ? `tree 2 uses ${ruleText(b)}` : 'tree 2 is finished'}.`
    out.push({ title, text, rules: ruleRows(g, agree ? a : undefined), scene: scene(k) })
  }
  const many = all.length >= 100 ? 'at least 100' : String(all.length)
  if (pair.length > 1) out.push({ title: 'Same string, different trees', text: `Read the leaves: both say ${show(word)}. One such string is enough to call the grammar ambiguous.${all.length > 2 ? ` This one has ${many} trees; two are shown.` : ''}`, result: `${many === '2' ? 'Two' : cap(many)} parse trees. The grammar is ambiguous.`, verdict: 'reject', rules: ruleRows(g), scene: scene(n, true) })
  else out.push({ title: 'Only one tree', text: 'This string does not show any ambiguity. Another string still might.', result: `${show(word)} has one parse tree.`, verdict: 'accept', rules: ruleRows(g), scene: scene(n, true) })
  return out
}

/* ── blocks: S → SS joins in any order; the language itself is easy ──── */

export const BLOCKS: Grammar = { start: 'S', rules: [{ lhs: 'S', rhs: ['S', 'S'] }, { lhs: 'S', rhs: ['a', 'S', 'b'] }, { lhs: 'S', rhs: ['a', 'b'] }] }
export function blockFrames(word: string[]): GrammarFrame[] {
  const heights = [0]
  for (const c of word) heights.push(heights[heights.length - 1] + (c === 'a' ? 1 : -1))
  const good = word.length > 0 && heights.every((h) => h >= 0) && heights[word.length] === 0
  // Runs of neighbouring blocks at one level; the longest run is where SS can be cut.
  const runs: [number, number][][] = []
  if (good) {
    const level = (from: number, to: number) => {
      const blocks: [number, number][] = []
      let s = from
      for (let i = from; i < to; i++) if (heights[i + 1] === heights[from]) {
        blocks.push([s, i])
        s = i + 1
      }
      runs.push(blocks)
      for (const [a, b] of blocks) if (b - a > 1) level(a + 1, b)
    }
    level(0, word.length)
    runs.sort((a, b) => b.length - a.length)
  }
  const three = runs[0]?.length >= 3 ? runs[0] : null
  const trees = good ? parses(BLOCKS, word, 100).length : 0
  const lo = Math.min(0, ...heights)
  const hi = Math.max(1, ...heights)
  const scene = (mode: 'blocks' | 'left' | 'right' | 'walk' | 'end') => (width: number): Scene => {
    const row = rowOf(word.length, width - 8, 36, 4)
    const X = (i: number) => row.x(i) + 4
    const half = row.size / 2
    const y = 58
    const tone: Tone | undefined = mode === 'end' ? (good ? 'good' : 'bad') : undefined
    const pieces: Piece[] = word.map((c, i) => ({ id: `t${i}`, kind: 'term', x: X(i), y, w: row.size, h: 30, text: c, mono: true, tone }))
    const lines: Line[] = []
    const br = (id: string, a: number, b: number, up: number, hot = false) => lines.push({ id, a: [X(a) - half, up], b: [X(b) + half, up], kind: 'bracket', lift: 6, tone: hot ? 'hot' : undefined })
    if (good && runs.length) {
      const bs = three ?? runs[0]
      const end = bs[bs.length - 1][1]
      const join = (x: [number, number], y: [number, number], left: boolean) => {
        br('b0', x[0], x[1], 34, left)
        br('b1', y[0], y[1], 34, !left)
        br('b2', x[0], y[1], 16)
      }
      if (mode === 'blocks') bs.forEach(([a, b], i) => br(`b${i}`, a, b, 34))
      if (mode === 'left' && three) join([bs[0][0], bs[1][1]], [bs[2][0], end], true)
      if (mode === 'right' && three) join([bs[0][0], bs[0][1]], [bs[1][0], end], false)
    }
    const u = Math.min(20, 70 / (hi - lo))
    const zero = 96 + hi * u
    const h = zero - lo * u + 16
    if (mode === 'walk' || mode === 'end') {
      lines.push({ id: 'zero', a: [X(0) - half, zero], b: [X(word.length - 1) + half, zero], tone: 'quiet' })
      const P = (i: number): [number, number] => [X(0) - row.step / 2 + i * row.step, zero - heights[i] * u]
      heights.forEach((v, i) => {
        pieces.push({ id: `h${i}`, kind: 'dot', x: P(i)[0], y: P(i)[1], w: 7, h: 7, text: '', tone: v < 0 ? 'bad' : mode === 'end' && i === word.length ? (good ? 'good' : 'bad') : undefined })
        if (i) lines.push({ id: `w${i}`, a: P(i - 1), b: P(i), tone: v < 0 || heights[i - 1] < 0 ? 'bad' : 'named' })
      })
    }
    return { w: width, h, pieces, lines }
  }
  const rows = ruleRows(BLOCKS)
  const walk: GrammarFrame = { title: 'Now forget the grammar', text: 'Read the string once: up on a, down on b. The height is all you must remember, and no step has a choice.', rules: rows, scene: scene('walk') }
  if (!good) return [
    { ...walk, title: 'Up on a, down on b' },
    { title: heights.some((h) => h < 0) ? 'It drops below the line' : word.length ? 'It does not come back to the line' : 'Nothing to read', text: heights.some((h) => h < 0) ? 'A b came before its a.' : 'Every a needs its own b later.', result: `${show(word)} is not in the language.`, verdict: 'reject', rules: rows, scene: scene('end') },
  ]
  const out: GrammarFrame[] = [{ title: 'Cut the string into blocks', text: `Each bracket is one S.${three ? ` ${cap(num(three.length))} of them stand side by side, and S → SS joins only two at a time.` : ' There are fewer than three side by side.'}`, rules: rows, scene: scene('blocks') }]
  if (three) out.push(
    { title: 'Join the first two first', text: 'One way to use S → SS: the first two blocks form one S, the rest the other.', rules: ruleRows(BLOCKS, BLOCKS.rules[0]), scene: scene('left') },
    { title: 'Or join the last ones first', text: 'The same string, cut at another place. A different tree.', result: `This string has ${trees >= 100 ? 'at least 100' : trees} parse trees. G is ambiguous.`, rules: ruleRows(BLOCKS, BLOCKS.rules[0]), scene: scene('right') },
  )
  else out.push({ title: 'Only one way to join', text: 'Two blocks can be joined in one way only. Add a third block and look again.', result: `This string has ${plural(trees, 'parse tree')}.`, rules: rows, scene: scene('blocks') })
  out.push(walk, { title: 'Back on the line, never below it', text: 'One counter and no guessing: a deterministic pushdown automaton does this. So the grammar is ambiguous, but the language is not hard.', result: 'Ambiguous grammar, deterministic language.', verdict: 'accept', rules: rows, scene: scene('end') })
  return out
}

/* ── overlap: a language where two trees cannot be avoided ───────────── */

export function overlapFrames(i: number, j: number, k: number): GrammarFrame[] {
  const word = ['a', 'b', 'c'].flatMap((c, n) => Array<string>([i, j, k][n]).fill(c))
  const first = i === j
  const second = j === k
  const scene = (upto: number) => (width: number): Scene => {
    const out: Scene = { w: width, h: 0, pieces: [], lines: [] }
    const row = rowOf(word.length, width, 32, 3)
    ;[0, 1].forEach((n) => {
      const y = 78 + n * 112
      const on = upto > n
      const [from, a, b] = n ? [i, j, k] : [0, i, j]
      const ok = n ? second : first
      const pairs = Math.min(a, b)
      const text = n ? 'Reading 2: every b with a c, any a’s' : 'Reading 1: every a with a b, any c’s'
      out.pieces.push({ id: `l${n}`, kind: 'text', x: width / 2, y: y - 64, w: 0, h: 0, text, bold: on, tone: on ? undefined : 'quiet' })
      word.forEach((c, t) => {
        const inside = t >= from && t < from + a + b
        const spare = on && inside && (t < from + a - pairs || t >= from + a + pairs)
        out.pieces.push({ id: `t${n}.${t}`, kind: 'term', x: row.x(t), y, w: row.size, h: 28, text: c, mono: true, tone: !on ? undefined : spare ? 'bad' : inside ? (ok ? 'good' : undefined) : 'read' })
      })
      if (on) for (let m = 0; m < pairs; m++) out.lines.push({ id: `a${n}.${m}`, a: `t${n}.${from + a - 1 - m}`, b: `t${n}.${from + a + m}`, kind: 'arc', lift: 9 + m * 8, tone: ok ? 'good' : undefined })
      out.h = y + 16
    })
    return out
  }
  const say = (ok: boolean, x: string, y: string, p: number, q: number) => (ok ? `${p} and ${q}: they match. The string is in the language, and this gives one tree.` : `${p} and ${q}: ${p > q ? `some ${x}’s` : `some ${y}’s`} are left over. This reading fails.`)
  const trees = Number(first) + Number(second)
  return [
    { title: 'The language asks “i = j or j = k”', text: 'So a grammar needs one part that pairs a with b, and one part that pairs b with c.', scene: scene(0) },
    { title: 'Pair the a’s with the b’s', text: say(first, 'a', 'b', i, j), scene: scene(1) },
    { title: 'Pair the b’s with the c’s', text: say(second, 'b', 'c', j, k), scene: scene(2) },
    trees === 2
      ? { title: 'Both readings work', text: 'Every string aⁿbⁿcⁿ is in the overlap. It is a theorem that no grammar for this language can avoid two trees there.', result: 'Two trees, whatever the grammar: the language is inherently ambiguous.', verdict: 'reject', scene: scene(2) }
      : trees === 1
        ? { title: 'Only one reading works', text: 'Outside the overlap there is no trouble. Make i, j and k equal and look again.', result: 'One tree.', verdict: 'accept', scene: scene(2) }
        : { title: 'No reading works', text: 'Neither i = j nor j = k holds.', result: 'This string is not in the language.', verdict: 'reject', scene: scene(2) },
  ]
}

/* ── simplify: the rules themselves move ─────────────────────────────── */

export type Stage = 'epsilon' | 'unit' | 'useless' | 'cnf'

interface Shelf {
  rules: { rule: Rule; tone?: Tone; from?: string }[]
  marks?: Record<string, Tone>
}
const keyOf = (r: Rule) => `${r.lhs}>${rhsText(r.rhs)}`
function shelfScene(s: Shelf) {
  return (width: number): Scene => {
    const pieces: Piece[] = []
    const lines: Line[] = []
    let y = 17
    for (const v of [...new Set(s.rules.map((r) => r.rule.lhs))]) {
      pieces.push({ id: `v:${v}`, kind: 'var', x: 17, y, w: 30, h: 30, text: v, mono: true, tone: s.marks?.[v] })
      pieces.push({ id: `>:${v}`, kind: 'text', x: 46, y, w: 0, h: 0, text: '→', tone: 'quiet', mono: true })
      let x = 62
      for (const { rule, tone, from } of s.rules.filter((r) => r.rule.lhs === v)) {
        const text = rhsText(rule.rhs)
        const w = Math.max(34, monoW(text) + 20)
        if (x + w > width && x > 62) {
          x = 62
          y += 36
        }
        pieces.push({ id: `c:${keyOf(rule)}`, kind: 'chip', x: x + w / 2, y, w, h: 30, text, mono: true, tone, from: from ?? `v:${v}` })
        x += w + 6
      }
      y += 44
    }
    return { w: width, h: y - 27, pieces, lines }
  }
}
const plain = (g: Grammar): Shelf => ({ rules: g.rules.map((rule) => ({ rule })) })
const has = (g: Grammar, r: Rule) => g.rules.some((x) => keyOf(x) === keyOf(r))

export function simplifyFrames(start: Grammar, stages: Stage[]): GrammarFrame[] {
  let g = start
  const out: GrammarFrame[] = [{ title: 'The grammar', text: 'Each tile is one right side. Watch which ones go and which ones are added.', scene: shelfScene(plain(g)) }]
  for (const stage of stages) {
    if (stage === 'epsilon') {
      const found = nullable(g)
      const all = found[found.length - 1] ?? new Set<string>()
      if (!all.size) {
        out.push({ title: 'No variable can vanish', text: 'There is no ε-rule, so this part is already done.', scene: shelfScene(plain(g)) })
        continue
      }
      found.forEach((set, n) => {
        const before = found[n - 1] ?? new Set<string>()
        const fresh = [...set].filter((v) => !before.has(v))
        const why = g.rules.filter((r) => fresh.includes(r.lhs) && r.rhs.every((s) => before.has(s)))
        out.push({
          title: `${listed(fresh)} can vanish`,
          text: n ? `${listed(why.map(ruleText))}: everything on the right can vanish, so the left side can too.` : `${fresh.length > 1 ? 'They have' : 'It has'} an ε-rule. Mark every variable that can become ε.`,
          scene: shelfScene({ rules: g.rules.map((rule) => ({ rule, tone: why.includes(rule) ? 'hot' : undefined })), marks: Object.fromEntries([...set].map((v) => [v, 'named' as Tone])) }),
        })
      })
      const marks = Object.fromEntries([...all].map((v) => [v, 'named' as Tone]))
      let now = plain(g)
      for (const v of variables(g)) {
        const more = g.rules.filter((r) => r.lhs === v && r.rhs.some((s) => all.has(s))).flatMap((r) => versions(r, all).map((rhs) => ({ rule: { lhs: v, rhs }, from: `c:${keyOf(r)}` })))
        const fresh = more.filter((m, i) => !has(g, m.rule) && more.findIndex((x) => keyOf(x.rule) === keyOf(m.rule)) === i)
        if (!fresh.length) continue
        now = { rules: [...now.rules.map((r) => ({ rule: r.rule })), ...fresh.map((m) => ({ ...m, tone: 'hot' as Tone }))], marks }
        out.push({ title: `${v}: write each rule with and without`, text: `Leave out the marked variables in every possible way. New here: ${listed(fresh.map((m) => rhsText(m.rule.rhs)))}.`, scene: shelfScene(now) })
      }
      out.push({ title: 'Now the ε-rules can go', text: 'Every use of them is already written out.', scene: shelfScene({ rules: now.rules.map((r) => ({ rule: r.rule, tone: r.rule.rhs.length ? undefined : 'gone' })), marks }) })
      const next = dropEpsilon(g)
      if (!next.rules.some((r) => r.lhs === g.start)) return [...out, { title: 'Nothing else was there', text: 'Every string this grammar can make is empty, so no rule is left.', result: 'The language has no string but ε.', scene: out[out.length - 1].scene }]
      out.push({ title: 'No ε-rule is left', text: all.has(g.start) ? `The language is the same except for ε itself. If ε is needed, only a new start symbol may have it.` : 'The language has not changed.', scene: shelfScene({ rules: inOrder(now.rules.map((r) => r.rule), next) }) })
      g = next
    }
    if (stage === 'unit') {
      const units = g.rules.filter(isUnit)
      if (!units.length) {
        out.push({ title: 'No unit rule', text: 'No right side is a single variable, so there is nothing to replace.', scene: shelfScene(plain(g)) })
        continue
      }
      const next = dropUnits(g)
      for (const v of variables(g)) {
        const mine = units.filter((r) => r.lhs === v)
        if (!mine.length) continue
        const fresh = next.rules.filter((r) => r.lhs === v && !has(g, r))
        const source = (r: Rule) => g.rules.find((x) => x.lhs !== v && !isUnit(x) && rhsText(x.rhs) === rhsText(r.rhs))
        const done = g.rules.filter((r) => r.lhs !== v || !isUnit(r))
        out.push({
          title: `Replace ${listed(mine.map(ruleText))}`,
          text: `${v} only passes the work on. ${fresh.length ? `Copy the right sides it leads to: ${listed(fresh.map((r) => rhsText(r.rhs)))}.` : 'It leads to nothing new.'}`,
          scene: shelfScene({ rules: [...g.rules.map((rule) => ({ rule, tone: mine.includes(rule) ? ('gone' as Tone) : undefined })), ...fresh.map((rule) => ({ rule, tone: 'hot' as Tone, from: source(rule) && `c:${keyOf(source(rule)!)}` }))].sort((a, b) => variables(g).indexOf(a.rule.lhs) - variables(g).indexOf(b.rule.lhs)) }),
        })
        g = { start: g.start, rules: [...done, ...fresh].sort((a, b) => variables(start).indexOf(a.lhs) - variables(start).indexOf(b.lhs)) }
      }
      g = next
      if (!g.rules.some((r) => r.lhs === g.start)) return [...out, { title: 'Nothing is left', text: 'The variables only pointed at each other, so no string can be made.', result: 'L(G) = ∅', scene: out[out.length - 1].scene }]
      out.push({ title: 'No unit rule is left', text: 'Every step now writes a terminal or makes the form longer.', scene: shelfScene(plain(g)) })
    }
    if (stage === 'useless') {
      const gen = generating(g)
      const can = gen[gen.length - 1] ?? new Set<string>()
      const bad = variables(g).filter((v) => !can.has(v))
      const out1 = (r: Rule) => bad.includes(r.lhs) || r.rhs.some((s) => bad.includes(s))
      out.push({ title: 'Who can ever finish?', text: bad.length ? `${listed(bad)} never becomes a string of terminals. Every rule that mentions ${bad.length > 1 ? 'them' : 'it'} goes.` : 'Every variable can become a string of terminals.', scene: shelfScene({ rules: g.rules.map((rule) => ({ rule, tone: out1(rule) ? 'gone' : undefined })), marks: Object.fromEntries([...can].map((v) => [v, 'named' as Tone])) }) })
      g = keepOnly(g, can)
      if (!g.rules.length) {
        out.push({ title: 'Nothing is left', text: 'Even the start symbol cannot finish, so the language is empty.', result: 'L(G) = ∅', scene: () => ({ w: 0, h: 0, pieces: [], lines: [] }) })
        return out.map((f, i) => (i === out.length - 1 ? { ...f, scene: out[i - 1].scene } : f))
      }
      const seen = reachable(g)
      const met = seen[seen.length - 1]
      const lost = variables(g).filter((v) => !met.has(v))
      out.push({ title: `Who can be met from ${g.start}?`, text: lost.length ? `No derivation from ${g.start} ever reaches ${listed(lost).replace(' and ', ' or ')}.` : 'Every variable that is left can be reached.', scene: shelfScene({ rules: g.rules.map((rule) => ({ rule, tone: lost.includes(rule.lhs) ? 'gone' : undefined })), marks: Object.fromEntries([...met].map((v) => [v, 'named' as Tone])) }) })
      if (lost.length || bad.length) out.push({ title: 'Only useful rules are left', text: 'First “can it finish”, then “can it be met”. In the other order something useless may survive.', scene: shelfScene(plain((g = keepOnly(g, met)))) })
    }
    if (stage === 'cnf') {
      const clean = dropUseless(dropUnits(dropEpsilon(g)))
      if (!clean.rules.length) return [...out, { title: 'Nothing to convert', text: 'This grammar makes no string of length 1 or more.', result: 'No rule is left.', scene: out[out.length - 1].scene }]
      if (clean.rules.length !== g.rules.length || g.rules.some((r) => !has(clean, r))) out.push({ title: 'First clean up', text: 'The ε-rules, the unit rules and the useless variables go first, in that order.', scene: shelfScene(plain((g = clean))) })
      const one = liftTerminals(g)
      if (one.rules.some((r) => !has(g, r))) out.push({ title: 'A variable for each terminal', text: `Inside a right side of two or more symbols, only variables are allowed. New: ${listed(one.rules.filter((r) => !has(g, r) && r.rhs.length === 1).map(ruleText)) || 'none, the needed variables were there'}.`, scene: shelfScene({ rules: one.rules.map((rule) => ({ rule, tone: has(g, rule) ? undefined : 'hot' })) }) })
      const two = cutLong(one)
      const cuts = two.rules.filter((r) => !has(one, r))
      if (cuts.length) out.push({ title: 'Cut long rules into pairs', text: 'Keep the first symbol. A new variable stands for all the rest, and is cut again if it is still too long.', scene: shelfScene({ rules: two.rules.map((rule) => ({ rule, tone: has(one, rule) ? undefined : 'hot' })) }) })
      g = two
      out.push({ title: 'Chomsky normal form', text: 'Every right side is two variables or one terminal. Nothing else is allowed.', result: plural(g.rules.length, 'rule'), scene: shelfScene(plain(g)) })
    }
  }
  return out
}
/** The rules of `next` in the order the reader already sees them. */
const inOrder = (seen: Rule[], next: Grammar) => seen.filter((r) => has(next, r)).map((rule) => ({ rule }))

/* ── the binary tree of a CNF derivation ─────────────────────────────── */

export function cnfTreeFrames(n: number, lean: boolean): GrammarFrame[] {
  const build = (k: number, id: string): Tree => {
    const sym = id === 'r' ? 'S' : 'A'
    if (k === 1) return { id, sym, kids: [{ id: `${id}.0`, sym: 'a' }] }
    const left = lean ? 1 : Math.ceil(k / 2)
    return { id, sym, kids: [build(left, `${id}.0`), build(k - left, `${id}.1`)] }
  }
  const tree = build(n, 'r')
  const inner = order(tree)
  const steps = [...inner.filter((x) => x.kids!.length === 2), ...inner.filter((x) => x.kids!.length === 1)]
  const scene = (k: number, end = false) => (width: number): Scene => {
    const place = placeTree(tree, 0, width)
    const open = new Set(steps.slice(0, k).map((x) => x.id))
    const t = treePieces(tree, place, open, { fresh: k && !end ? steps[k - 1].id : undefined })
    const pieces = t.pieces.map((p): Piece => {
      const at = steps.findIndex((x) => x.id === p.id)
      return at >= 0 && at < k ? { ...p, text: String(at + 1), tone: end ? undefined : at === k - 1 ? 'now' : 'read' } : p
    })
    const y = place.h + 32
    const [b, l] = [Math.min(k, n - 1), Math.max(0, k - n + 1)]
    const says = [`branch steps: ${b}`, `leaf steps: ${l}`]
    says.forEach((s, i) => pieces.push({ id: `s${i}`, kind: 'chip', x: width / 2 + (i ? 64 : -64), y, w: 120, h: 30, text: s, tone: end ? 'good' : undefined }))
    return { w: width, h: y + 17, pieces, lines: t.lines, plan: planOf(tree, place, open) }
  }
  const out: GrammarFrame[] = [{ title: 'One variable, S', text: `We need ${plural(n, 'symbol')}. A CNF rule either splits one variable into two, or turns one into a terminal.`, scene: scene(0) }]
  for (let k = 1; k <= steps.length; k++) {
    const branch = k < n
    if (branch) out.push({ title: `Step ${k}: split`, text: `One variable becomes two. There are now ${k + 1}.`, scene: scene(k) })
    else out.push({ title: `Step ${k}: write a symbol`, text: `One variable becomes one terminal. ${steps.length - k ? `${cap(num(steps.length - k))} to go.` : 'No variable is left.'}`, scene: scene(k) })
  }
  out.push({ title: 'The shape does not matter', text: `Going from 1 variable to ${n} takes ${n - 1} splits. Then each of the ${n} is turned into a terminal.`, result: `${n - 1} + ${n} = ${2 * n - 1} = 2 × ${n} − 1 steps.`, verdict: 'accept', scene: scene(steps.length, true) })
  return out
}

/* ── CYK: a table over every piece of the string ─────────────────────── */

export function cykFrames(g: Grammar, word: string[]): GrammarFrame[] {
  const n = word.length
  if (!n) return [{ title: 'Nothing to fill', text: 'A grammar in Chomsky normal form with these rules never makes the empty string.', result: 'ε is not generated.', verdict: 'reject', rules: ruleRows(g), scene: () => ({ w: 0, h: 0, pieces: [], lines: [] }) }]
  const cells = cyk(g, word)
  const cellText = (vs: string[]) => vs.join(',') || '–'
  const scene = (k: number, end = false) => (width: number): Scene => {
    const u = Math.min(78, width / n)
    const x0 = (width - u * n) / 2
    const H = 36
    const y = (len: number) => (n - len) * (H + 5) + H / 2
    const now = k >= n && !end ? cells[k] : undefined
    const uses = new Set(now?.joins.flatMap((j) => [`${now.i}.${j.split}`, `${j.split + 1}.${now.j}`]))
    const pieces: Piece[] = []
    cells.forEach((c, at) => {
      const id = `${c.i}.${c.j}`
      const shown = at < n ? k >= n - 1 : at <= k
      const last = end && at === cells.length - 1
      pieces.push({ id, kind: 'cell', x: x0 + ((c.i + c.j) / 2 + 0.5) * u, y: y(c.j - c.i + 1), w: u - 5, h: H, text: shown ? cellText(c.vars) : '', mono: true, size: u < 50 ? 12 : 13, tone: last ? (c.vars.includes(g.start) ? 'good' : 'bad') : c === now ? 'now' : uses.has(id) ? 'hot' : shown ? undefined : 'quiet' })
    })
    const base = y(1) + H / 2 + 24
    word.forEach((c, i) => pieces.push({ id: `w${i}`, kind: 'term', x: x0 + (i + 0.5) * u, y: base, w: Math.min(34, u - 5), h: 28, text: c, mono: true, tone: now && i >= now.i && i <= now.j ? 'hot' : undefined }))
    return { w: width, h: base + 15, pieces, lines: [] }
  }
  const piece = (c: { i: number; j: number }) => word.slice(c.i, c.j + 1).join('')
  const out: GrammarFrame[] = [
    { title: 'A cell for every piece', text: 'Each cell stands over the piece of the string it covers. In it go the variables that can make that piece.', rules: ruleRows(g), scene: scene(-1) },
    { title: 'Bottom row: single symbols', text: `Look for rules that give one terminal. ${[...new Set(word)].map((c) => `${c}: ${cellText(cells[word.indexOf(c)].vars)}`).join('; ')}.`, rules: ruleRows(g), scene: scene(n - 1) },
  ]
  for (let k = n; k < cells.length; k++) {
    const c = cells[k]
    const parts = [...Array(c.j - c.i).keys()].map((d) => {
      const at = c.i + d
      const js = c.joins.filter((j) => j.split === at)
      return `${word.slice(c.i, at + 1).join('')}·${word.slice(at + 1, c.j + 1).join('')}: ${js.length ? js.map((j) => `${j.head} → ${j.left}${j.right}`).join(', ') : 'nothing'}`
    })
    out.push({ title: `Piece ${piece(c)}`, text: `Try every cut. ${parts.join('; ')}.`, rules: ruleRows(g), scene: scene(k) })
  }
  const top = cells[cells.length - 1]
  const ok = top.vars.includes(g.start)
  out.push({ title: 'Read the top cell', text: ok ? `${g.start} is there, so ${g.start} can make the whole string.` : `${g.start} is not there${top.vars.length ? ', whatever else is' : ''}.`, result: `${show(word)} is ${ok ? '' : 'not '}generated.`, verdict: ok ? 'accept' : 'reject', rules: ruleRows(g), scene: scene(cells.length, true) })
  return out
}

/** The shortest string with two trees, looked for among strings of at most n symbols. */
export const firstAmbiguous = (g: Grammar, n = 8) => ambiguous(g, n)
/** Letters a reader may type for a grammar. */
export const alphabetOf = (g: Grammar) => terminals(g)
