/*
  Nexora Motion, grammars: four more pictures. Nested blocks, the order of the
  operators, the loop that makes a language infinite, and how much fits in a
  tree of a given height. Same contract as views.ts: frames worked out from the
  grammar and the reader's input.
*/
import { dropEpsilon, dropUnits, dropUseless, EPS, isVar, leaves, nullable, order, parses, ruleText, variables, type Grammar, type Rule, type Tree } from './grammar.ts'
import { placeTree, planOf, rowOf, treePieces, type GrammarFrame, type Line, type Piece, type Scene, type Tone } from './scene.ts'
import { cap, listed, num, plural, ruleRows, show, simplifyFrames } from './views.ts'

/* ── nests: three blocks, and who is paired with whom ────────────────── */

/** Rules that write one symbol on each side of a variable: one pair, one arc. */
const isNest = (r: Rule) => r.rhs.length === 3 && isVar(r.rhs[1]) && !isVar(r.rhs[0]) && !isVar(r.rhs[2])
export const nestRules = (g: Grammar) => g.rules.filter(isNest)

/** The string made with counts[k] uses of the k-th nested rule. */
export function nestWord(g: Grammar, counts: number[]): string[] {
  const nests = nestRules(g)
  const write = (v: string): string[] => {
    const k = nests.findIndex((r) => r.lhs === v)
    const inner = (g.rules.find((r) => r.lhs === v && !isNest(r))?.rhs ?? []).flatMap((s) => (isVar(s) ? write(s) : [s]))
    if (k < 0) return inner
    return [...Array<string>(counts[k]).fill(nests[k].rhs[0]), ...inner, ...Array<string>(counts[k]).fill(nests[k].rhs[2])]
  }
  return write(g.start)
}

export function nestFrames(g: Grammar, counts: number[], relation: { left: string[]; right: string[] }): GrammarFrame[] {
  const word = nestWord(g, counts)
  const tree = parses(g, word, 1)[0]
  const steps = order(tree)
  const slot = new Map(leaves(tree).filter((l) => l.sym !== EPS).map((l, i) => [l.id, i]))
  const under = (t: Tree) => leaves(t).flatMap((l) => (slot.has(l.id) ? [slot.get(l.id)!] : []))
  const pairs = steps.filter((x) => isNest(x.rule!)).map((x) => ({ id: x.id, a: slot.get(x.kids![0].id)!, b: slot.get(x.kids![2].id)! }))
  const inside = (p: { a: number; b: number }) => pairs.filter((q) => q.a > p.a && q.b < p.b).length
  const scene = (n: number, end = false) => (width: number): Scene => {
    const row = rowOf(word.length, width, 34, 4)
    const y = 40 + 9 * Math.max(0, ...pairs.map(inside))
    const pieces: Piece[] = []
    const lines: Line[] = []
    const done = steps.slice(0, n)
    const placed = new Set<number>()
    for (const x of done) for (const k of x.kids!) if (slot.has(k.id)) {
      const i = slot.get(k.id)!
      placed.add(i)
      pieces.push({ id: `t${i}`, kind: 'term', x: row.x(i), y, w: row.size, h: 28, text: word[i], mono: true, from: `v${x.id}`, tone: end ? 'good' : x === done[done.length - 1] ? 'hot' : undefined })
    }
    pairs.forEach((p) => {
      if (placed.has(p.a)) lines.push({ id: `a${p.id}`, a: `t${p.a}`, b: `t${p.b}`, kind: 'arc', lift: 9 + 9 * inside(p), tone: end ? 'good' : p.id === done[done.length - 1]?.id ? 'hot' : undefined })
    })
    // A waiting variable stands over the places it still has to fill.
    const waiting = [tree, ...done.flatMap((x) => x.kids!)].filter((x) => isVar(x.sym) && !done.includes(x))
    let free = -Infinity
    for (const v of waiting.sort((a, b) => all.indexOf(leaves(a)[0]) - all.indexOf(leaves(b)[0]))) {
      const own = under(v)
      const before = [...placed].filter((i) => !own.length && i < firstAfter(v)).length
      const wish = own.length ? (row.x(own[0]) + row.x(own[own.length - 1])) / 2 : row.x(before) - row.step / 2
      // Two empty variables would stand in one place.
      const x = Math.max(wish, free)
      free = x + 34
      pieces.push({ id: `v${v.id}`, kind: 'var', x, y: y + 48, w: 28, h: 28, text: v.sym, mono: true, tone: v === steps[n] ? 'now' : undefined, from: upOf.get(v.id) })
      for (const i of own.length > 1 ? [own[0], own[own.length - 1]] : own) lines.push({ id: `w${v.id}.${i}`, a: `v${v.id}`, b: [row.x(i), y + 16], tone: 'quiet', dashed: true })
    }
    return { w: width, h: y + 64, pieces, lines, plan: word.flatMap((_, i) => (placed.has(i) ? [] : [[row.x(i), y, row.x(i), y] as [number, number, number, number]])) }
  }
  const upOf = new Map(steps.flatMap((x) => x.kids!.map((k) => [k.id, `v${x.id}`] as const)))
  const all = leaves(tree)
  /** The first place to the right of a variable that writes nothing. */
  const firstAfter = (v: Tree) => {
    const last = leaves(v)[leaves(v).length - 1]
    for (let i = all.indexOf(last) + 1; i < all.length; i++) if (slot.has(all[i].id)) return slot.get(all[i].id)!
    return word.length
  }
  const out: GrammarFrame[] = [{ title: `Start with ${g.start}`, text: `Every arc will be one use of a rule. It joins the two symbols written in the same step.`, rules: ruleRows(g), scene: scene(0) }]
  steps.forEach((x, i) => {
    const r = x.rule!
    const text = isNest(r)
      ? `One ${r.rhs[0]} and one ${r.rhs[2]} in the same step. ${r.rhs[1]} stays between them, so later pairs go inside this arc.`
      : r.rhs.length > 1 ? `Two nests, one after the other. Neither can reach into the other.`
        : r.rhs.length ? `${r.lhs} has finished its pairs. ${r.rhs[0]} now writes the inner nest.` : `${r.lhs} has no more pairs to write.`
    out.push({ title: `Use ${ruleText(r)}`, text, rules: ruleRows(g, r), scene: scene(i + 1) })
  })
  const count = (c: string) => word.filter((w) => w === c).length
  const side = (xs: string[], f: (c: string) => string | number) => xs.map(f).join(' + ')
  out.push({ title: 'No two arcs cross', text: `Every symbol has exactly one partner: ${side(relation.left, (c) => `#${c}`)} = ${side(relation.right, (c) => `#${c}`)}.`, result: `${show(word)}: ${side(relation.left, count)} = ${side(relation.right, count)}`, verdict: 'accept', rules: ruleRows(g), scene: scene(steps.length, true) })
  return out
}

/* ── order: which operator is done first ─────────────────────────────── */

interface Op {
  id: string
  op?: string
  value: number
  text: string
  kids?: [Op, Op]
}
const WORK: Record<string, (a: number, b: number) => number> = { '-': (a, b) => a - b, '+': (a, b) => a + b, '*': (a, b) => a * b }
export const OPERATORS = Object.keys(WORK)

/** The parse tree without its chains: only operators and digits. */
export function readOrder(g: Grammar, word: string[]): Op | null {
  const t = parses(g, word.map((c) => (/\d/.test(c) ? 'd' : c)), 1)[0]
  if (!t) return null
  let k = 0
  const digits = word.filter((c) => /\d/.test(c))
  const go = (x: Tree): Op => {
    if (!x.kids) return { id: x.id, value: Number(digits[k]), text: digits[k++] }
    if (x.kids.length === 1) return go(x.kids[0])
    const [l, op, r] = [go(x.kids[0]), x.kids[1].sym, go(x.kids[2])]
    return { id: x.id, op, value: WORK[op](l.value, r.value), text: `(${l.text}${op}${r.text})`, kids: [l, r] }
  }
  return go(t)
}

export function orderFrames(g: Grammar, word: string[]): GrammarFrame[] {
  const root = readOrder(g, word)
  if (!root) return [{ title: 'Not an expression', text: 'Write digits with one operator between every two of them, like 8-3-2.', result: `${show(word)} is not generated.`, verdict: 'reject', rules: ruleRows(g), scene: () => ({ w: 0, h: 0, pieces: [], lines: [] }) }]
  const asTree = (x: Op): Tree => ({ id: x.id, sym: x.op ?? x.text, kids: x.kids?.map(asTree) })
  const tree = asTree(root)
  const steps: Op[] = []
  const walk = (x: Op) => {
    if (!x.kids) return
    x.kids.forEach(walk)
    steps.push(x)
  }
  walk(root)
  const scene = (n: number, end = false) => (width: number): Scene => {
    const place = placeTree(tree, 0, width)
    const done = new Set(steps.slice(0, n).map((x) => x.id))
    const now = n && !end ? steps[n - 1].id : ''
    const pieces: Piece[] = []
    const lines: Line[] = []
    const draw = (x: Op, up?: Op) => {
      const [cx, cy] = place.at[x.id]
      const used = up && done.has(up.id) && up.id !== now
      const text = x.op && !done.has(x.id) ? x.op : String(x.value)
      const tone: Tone | undefined = x === root && end ? 'good' : x.id === now ? 'now' : used ? 'read' : undefined
      pieces.push({ id: x.id, kind: x.op ? 'var' : 'term', x: cx, y: cy, w: x.op ? 34 : 28, h: x.op ? 34 : 28, text, mono: true, tone, size: text.length > 3 ? 11 : 13 })
      if (up) lines.push({ id: `${up.id}>${x.id}`, a: up.id, b: x.id, tone: up.id === now ? 'hot' : undefined })
      x.kids?.forEach((k) => draw(k, x))
    }
    draw(root)
    // What is left to work out, as a line of tiles.
    const line: { id: string; text: string }[] = []
    const say = (x: Op) => {
      if (!x.kids || done.has(x.id)) return void line.push({ id: `l${x.id}`, text: String(x.value) })
      say(x.kids[0])
      line.push({ id: `o${x.id}`, text: x.op! })
      say(x.kids[1])
    }
    say(root)
    const y = place.h + 40
    const w = line.map((c) => Math.max(24, c.text.length * 8 + 10))
    let at = (width - w.reduce((a, b) => a + b, 0) - 3 * (w.length - 1)) / 2
    line.forEach((c, i) => {
      pieces.push({ id: c.id, kind: 'chip', x: at + w[i] / 2, y, w: w[i], h: 26, text: c.text, mono: true, tone: end ? 'good' : c.id === `l${now}` ? 'hot' : undefined })
      at += w[i] + 3
    })
    return { w: width, h: y + 15, pieces, lines }
  }
  const out: GrammarFrame[] = [{ title: 'The one tree this grammar allows', text: 'Only operators and digits are drawn. The lower an operator stands, the earlier it is done.', rules: ruleRows(g), scene: scene(0) }]
  steps.forEach((x, i) => {
    const [l, r] = x.kids!
    out.push({ title: `Work out ${l.value} ${x.op} ${r.value}`, text: x === root ? 'The top operator comes last. It needs both of its sides.' : `${i ? 'Next' : 'First'}, because the operator above it needs this result.`, rules: ruleRows(g), scene: scene(i + 1) })
  })
  if (steps.length) out.push({ title: 'The value the tree gives', text: 'The grammar has put in the brackets. Choose another grammar and compare.', result: `${root.text.slice(1, -1)} = ${root.value}`, verdict: 'accept', rules: ruleRows(g), scene: scene(steps.length, true) })
  return out
}

/* ── loops: empty, finite or infinite ────────────────────────────────── */

export type Size = { kind: 'empty' } | { kind: 'infinite'; loop: { from: string; to: string; rule: Rule }[] } | { kind: 'finite'; words: Set<string> | null }
const CAP = 200

/** How large the language is, and the loop that proves it when it is infinite. */
export function sizeOf(start: Grammar): Size {
  const g = dropUseless(start)
  if (!g.rules.length) return { kind: 'empty' }
  const vanish = nullable(g)
  const only = (s: string) => vanishOnly.has(s)
  // Variables that can make nothing but ε.
  const writes = new Set<string>()
  for (let more = true; more;) {
    more = false
    for (const r of g.rules) if (!writes.has(r.lhs) && r.rhs.some((s) => !isVar(s) || writes.has(s))) {
      writes.add(r.lhs)
      more = true
    }
  }
  const vanishOnly = new Set([...(vanish[vanish.length - 1] ?? [])].filter((v) => !writes.has(v)))
  const edges = g.rules.flatMap((rule) => rule.rhs.flatMap((to, i) => (isVar(to) ? [{ from: rule.lhs, to, rule, grows: rule.rhs.some((s, k) => k !== i && !only(s)) }] : [])))
  // The shortest loop with a step that writes something.
  let best: typeof edges | null = null
  for (const e of edges.filter((x) => x.grows)) {
    const back = new Map<string, typeof edges>([[e.to, []]])
    const queue = [e.to]
    while (queue.length && !back.has(e.from)) {
      const v = queue.shift()!
      for (const f of edges) if (f.from === v && !back.has(f.to)) {
        back.set(f.to, [...back.get(v)!, f])
        queue.push(f.to)
      }
    }
    const rest = back.get(e.from)
    if (rest && (!best || rest.length + 1 < best.length)) best = [e, ...rest]
  }
  if (best) return { kind: 'infinite', loop: best }
  // No such loop: without ε- and unit rules nothing comes back at all, so the strings can be listed.
  const clean = dropUseless(dropUnits(dropEpsilon(g)))
  const made = new Map<string, Set<string> | null>()
  const list = (v: string): Set<string> | null => {
    if (made.has(v)) return made.get(v)!
    const all = new Set<string>()
    for (const r of clean.rules.filter((x) => x.lhs === v)) {
      let part = new Set([''])
      for (const s of r.rhs) {
        const next = isVar(s) ? list(s) : new Set([s])
        if (!next || part.size * next.size > CAP * 5) return made.set(v, null), null
        part = new Set([...part].flatMap((p) => [...next].map((q) => p + q)))
      }
      part.forEach((w) => all.add(w))
      if (all.size > CAP) return made.set(v, null), null
    }
    made.set(v, all)
    return all
  }
  const words = clean.rules.length ? list(g.start) : new Set<string>()
  if (words && vanish[vanish.length - 1]?.has(g.start)) words.add('')
  return { kind: 'finite', words }
}

export function loopFrames(start: Grammar): GrammarFrame[] {
  const size = sizeOf(start)
  const before = simplifyFrames(start, ['useless'])
  if (size.kind === 'empty') return [...before.slice(0, -1), { ...before[before.length - 1], text: 'The start symbol can never become a string of terminals.', result: 'The language is empty.', verdict: 'reject' }]
  const g = dropUseless(start)
  const vs = variables(g)
  const links = new Map<string, { from: string; to: string }>()
  for (const r of g.rules) for (const s of r.rhs) if (isVar(s)) links.set(r.lhs + s, { from: r.lhs, to: s })
  const scene = (loop: { from: string; to: string }[] = [], tone?: Tone) => (width: number): Scene => {
    const n = vs.length
    const R = n < 2 ? 0 : n === 2 ? 62 : 72
    const cy = 34 + (n === 2 ? 0 : R)
    const turn = (i: number) => (n === 2 ? Math.PI * (1 - i) : -Math.PI / 2 + (2 * Math.PI * i) / n)
    const at = (i: number): [number, number] => [width / 2 + (n === 2 ? R * (i ? 1 : -1) : R * Math.cos(turn(i))), cy + (n === 2 ? 0 : R * Math.sin(turn(i)))]
    const on = new Set(loop.map((l) => l.from + l.to))
    const met = new Set(loop.flatMap((l) => [l.from, l.to]))
    const pieces = vs.map((v, i): Piece => ({ id: v, kind: 'var', x: at(i)[0], y: at(i)[1], w: 34, h: 34, text: v, mono: true, tone: met.has(v) ? 'named' : tone }))
    const lines = [...links.values()].map((l): Line => {
      const hot: Tone | undefined = on.has(l.from + l.to) ? 'hot' : undefined
      if (l.from === l.to) return { id: l.from + l.to, a: l.from, b: l.to, kind: 'loop', lift: n <= 2 ? -90 : (turn(vs.indexOf(l.from)) * 180) / Math.PI, tone: hot }
      return { id: l.from + l.to, a: l.from, b: l.to, head: true, lift: links.has(l.to + l.from) ? 6 : 0, tone: hot }
    })
    const h = n < 3 ? cy + 20 : Math.max(...vs.map((_, i) => at(i)[1])) + 48
    return { w: width, h: n < 3 ? h : h, pieces, lines }
  }
  const dropped = variables(start).length > vs.length || start.rules.length > g.rules.length
  const out = dropped ? before.slice(0, 3) : [before[0]]
  out.push({ title: 'Draw who calls whom', text: `An arrow goes from a variable to every variable in its right sides. ${dropped ? 'The useless rules are already gone.' : 'Every rule here is useful.'}`, rules: ruleRows(g), scene: scene() })
  if (size.kind === 'infinite') {
    const { loop } = size
    const way = [loop[0].from, ...loop.map((l) => l.to)].join(' → ')
    out.push({ title: `A way back: ${way}`, text: `${loop.length === 1 ? 'The rule' : 'The rules'} ${listed([...new Set(loop.map((l) => ruleText(l.rule)))])} ${loop.length === 1 ? 'leads' : 'lead'} back to ${loop[0].from} and ${loop.length === 1 ? 'writes' : 'write'} something on the way.`, rules: ruleRows(g, loop[0].rule), scene: scene(loop) })
    out.push({ title: 'Go round as often as you like', text: 'Each round makes the string longer, and every variable here can still finish.', result: 'The language is infinite.', verdict: 'accept', rules: ruleRows(g), scene: scene(loop) })
    return out
  }
  const ring = hasRing([...links.values()])
  const { words } = size
  const some = words && [...words].sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map((w) => w || EPS)
  const list = some && (some.join(', ').length <= 60 ? `: ${some.join(', ')}` : `, the longest has length ${Math.max(...[...words].map((w) => w.length))}`)
  out.push({ title: ring ? 'The way back writes nothing' : 'No way back', text: ring ? 'Going round returns to the same form, so it never makes a new string.' : 'Every arrow leads on. Each derivation runs out of variables after a few steps.', result: `The language is finite${words ? `. ${cap(plural(words.size, 'string'))}${list}.` : ', with more than 200 strings.'}`, verdict: 'accept', rules: ruleRows(g), scene: scene([], 'good') })
  return out
}
function hasRing(links: { from: string; to: string }[]) {
  const go = (v: string, seen: string[]): boolean => seen.includes(v) || links.some((l) => l.from === v && go(l.to, [...seen, v]))
  return links.some((l) => go(l.from, []))
}

/* ── height: how much fits in a CNF tree ─────────────────────────────── */

export function heightFrames(h: number, thin: boolean): GrammarFrame[] {
  const build = (left: number, id: string): Tree => {
    const sym = id === 'r' ? 'S' : 'A'
    if (left === 1) return { id, sym, kids: [{ id: `${id}.0`, sym: 'a' }] }
    return { id, sym, kids: [build(thin ? 1 : left - 1, `${id}.0`), build(left - 1, `${id}.1`)] }
  }
  const tree = build(h, 'r')
  const levels: Tree[][] = [[tree]]
  while (levels[levels.length - 1].some((x) => x.kids)) levels.push(levels[levels.length - 1].flatMap((x) => x.kids ?? []))
  const total = leaves(tree).length
  const scene = (n: number, end = false) => (width: number): Scene => {
    const place = placeTree(tree, 0, width - 46)
    const open = new Set(levels.slice(0, n).flat().map((x) => x.id))
    const t = treePieces(tree, place, open)
    const last = new Set(n && !end ? levels[n - 1].map((x) => x.id) : [])
    const lines = t.lines.map((l) => ({ ...l, tone: last.has(String(l.a)) ? ('hot' as Tone) : undefined }))
    const pieces = t.pieces.map((p) => (end && p.kind === 'term' ? { ...p, tone: 'good' as Tone } : p))
    levels.slice(0, n + 1).forEach((row, k) => pieces.push({ id: `c${k}`, kind: 'text', x: width - 2, y: place.at[row[0].id][1], w: 0, h: 0, text: String(row.length), anchor: 'end', mono: true, bold: k === n && !end, tone: k === n || end ? undefined : 'quiet' }))
    return { w: width, h: place.h, pieces, lines, plan: planOf(tree, place, open) }
  }
  const out: GrammarFrame[] = [{ title: 'Height counts the steps down', text: 'From S down to a terminal along the longest path. The numbers on the right count the nodes of each level.', scene: scene(0) }]
  for (let k = 1; k <= h; k++) {
    const last = k === h
    const vars = levels[k].filter((x) => x.kids).length
    out.push({
      title: last ? `Level ${k}: only terminals` : `Level ${k}: ${plural(vars, 'variable')}`,
      text: last ? 'The last step down cannot split. A variable becomes one terminal.' : thin ? 'One variable stops at once. Only the other one splits again.' : 'Every variable splits into two, so the level doubles.',
      scene: scene(k),
    })
  }
  out.push({ title: thin ? 'The shortest string for this height' : 'The longest string for this height', text: thin ? 'Every level adds one symbol.' : `${cap(num(h - 1))} ${h === 2 ? 'level doubles' : 'levels double'}, and the last one only writes.`, result: thin ? `Height ${h}: at least ${plural(total, 'symbol')}.` : `Height ${h}: at most 2${"⁰¹²³"[h - 1]} = ${plural(total, 'symbol')}.`, verdict: 'accept', scene: scene(h, true) })
  return out
}
