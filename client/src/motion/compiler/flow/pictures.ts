/* Chapter 12: sets that move over a flow graph, one variable's walk, and constants that fall at a join. */
import { motion, type Motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { flowGraph, type FlowArrow } from '../draw.ts'
import { allDefs, constants, preds, reused, SHAPE, solve, through, tight, walkFrom, type Block, type Env, type Kind, type Place, type Value } from './analyses.ts'
import { liveAfter, type Line } from './program.ts'

export const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export const setText = (xs: string[]) => (xs.length ? `{${xs.map(tight).join(', ')}}` : '{ }')
const less = (a: string[], b: string[]) => a.filter((x) => !b.includes(x))
const arrows = (g: Block[]): FlowArrow[] => g.flatMap((b) => b.to.map((t): FlowArrow => [b.name, t]))

function draw(m: Motion, g: Block[], title?: string, words: (b: Block) => string[] = (b) => b.lines.map((l) => l.text)) {
  return flowGraph(m, 'cfg', g.map((b) => ({ name: b.name, lines: words(b) })), arrows(g), { title })
}
/** Lines with the number of the definition each one makes. */
const numbered = (g: Block[]) => {
  const ds = allDefs(g)
  return (b: Block) => b.lines.map((l, i) => {
    const d = ds.find((x) => x.block === b.name && x.line === i)
    return d ? `${d.id}: ${l.text}` : l.text
  })
}

const HOW: Record<Kind, { first: string; join: string }> = {
  live: { first: 'Every set starts empty. Work from the last block to the first, because what is needed later decides what is live now.', join: 'is needed on some path' },
  avail: { first: 'Every set starts full, except before the first block. Then each visit can only take expressions away.', join: 'arrives on every path' },
  reach: { first: 'Every set starts empty. Each definition moves forward until its variable is written again.', join: 'arrives on some path' },
  busy: { first: 'Every set starts full, except after the last block. Work backwards and keep only what every path will compute.', join: 'is computed on every path' },
}

/** One analysis, block by block, round by round. Later rounds show only the blocks that change. */
export function rounds(g: Block[], kind: Kind): Lesson {
  const { name, back, all } = SHAPE[kind]
  const m = motion({ id: `flow-${kind}`, eyebrow: 'Data flow', title: name })
  const f = draw(m, g, undefined, kind === 'reach' ? numbered(g) : undefined)
  const s = solve(g, kind)
  const start = all ? 'all' : '{ }'
  for (const b of g) f.sets(b.name, { over: `IN ${start}`, under: `OUT ${start}` })
  m.step(back ? 'Start at the end' : 'Start at the beginning', HOW[kind].first)
  const seen = s.visits.filter((v) => v.round === 1 || v.changed)
  const [near, far] = back ? ['OUT', 'IN'] : ['IN', 'OUT']
  for (const v of seen) {
    const b = g.find((x) => x.name === v.block)!
    f.rest()
    for (const t of v.from) f.markEdge(...((back ? [b.name, t] : [t, b.name]) as [string, string]), 'active')
    m.mark(f.id(b.name), 'active')
    f.sets(b.name, back ? { over: `IN ${setText(v.leaves)}`, under: `OUT ${setText(v.arrives)}` } : { over: `IN ${setText(v.arrives)}`, under: `OUT ${setText(v.leaves)}` })
    const edge = back ? !b.to.length : b === g[0]
    const where = v.from.length ? (v.from.length > 1 ? `${near} keeps what ${HOW[kind].join}, through ${and(v.from)}` : `${near} is copied from ${v.from[0]}`) : edge ? `Nothing ${back ? 'is needed after the end' : 'comes in at the start'}` : 'No path comes here'
    const gone = less(v.arrives, v.leaves)
    const more = less(v.leaves, v.arrives)
    const stay: string[] = back ? through(g, b, kind, []) : []
    const change = [gone.length ? `${b.name} removes ${and(gone.map(tight))}` : '', more.length ? `adds ${and(more.map(tight))}` : ''].filter(Boolean)
    const how = !change.length ? `${b.name} changes nothing.` : `${gone.length ? '' : `${b.name} `}${change.join(' and ')}.`
    const both = kind === 'live' ? stay.filter((x) => v.arrives.includes(x) && b.lines.some((l) => l.def === x)) : []
    m.step(`${v.round > 1 ? `Round ${v.round}, ` : ''}${b.name}: ${far} ${setText(v.leaves)}`.slice(0, 60), `${where}: ${setText(v.arrives)}. ${how}${both.length ? ` ${and(both)} ${both.length > 1 ? 'are' : 'is'} read before being written, so ${both.length > 1 ? 'they stay' : 'it stays'}.` : ''}`)
  }
  f.rest()
  m.step(`Round ${s.rounds} changes nothing`, 'Every equation holds now, so the sets are final. Without a loop one round is enough, if the blocks are taken in the right order.', { result: `${s.rounds} rounds` })
  return m.done()
}

/** Is x live at this place? Walk forward until every path has met a read, a write or the end. */
export function walk(g: Block[], x: string, at: Place): Lesson {
  const m = motion({ id: 'flow-walk', eyebrow: 'Data flow', title: 'Is it live here?' })
  const f = draw(m, g)
  const here = g.find((b) => b.name === at.block)!
  m.mark(f.id(at.block), 'active')
  const from = at.line ? `after ${at.block}` : `before ${at.block}`
  f.sets(at.block, at.line ? { under: `${x} here?` } : { over: `${x} here?` })
  m.step(`Is ${x} live ${from}?`, `Walk forward from this place on every path. The first thing that happens to ${x} decides: a read makes it live, a write ends that path.`)
  const { live, waves } = walkFrom(g, x, at)
  const seen: { b: string; i: number; read: boolean }[] = []
  for (const w of waves) {
    f.rest()
    for (const p of seen) f.line(p.b, p.i, { tone: p.read ? 'active' : 'warn' })
    const words: string[] = []
    for (const p of w) {
      const b = g.find((y) => y.name === p.place.block)!
      if (p.meets === 'read' || p.meets === 'write') {
        seen.push({ b: b.name, i: p.place.line, read: p.meets === 'read' })
        f.line(b.name, p.place.line, { tone: p.meets === 'read' ? 'active' : 'warn' })
        const line = b.lines[p.place.line]
        words.push(p.meets === 'read' ? `${b.name} reads ${x} in ${line.text}${line.def === x ? ', before it writes the new value' : ''}.` : `${b.name} writes ${x} first: this path ends.`)
      } else {
        words.push(p.meets === 'end' ? `${b.name} is the end, and nobody asked for ${x}.` : b === here && p.place.line === at.line && at.line ? `Go on to ${and(b.to)}.` : `${b.name} does not touch ${x}, so go on to ${and(b.to)}.`)
        for (const t of b.to) f.markEdge(b.name, t, 'active')
      }
    }
    const hit = w.some((p) => p.meets === 'read')
    m.step(hit ? `A read of ${x}` : w.some((p) => p.meets === 'write') ? `A write of ${x}` : w.every((p) => p.meets === 'end') ? 'The end of the program' : 'Follow the arrows', words.join(' '))
    if (hit) break
  }
  f.rest()
  for (const p of seen) f.line(p.b, p.i, { tone: p.read ? 'active' : 'warn' })
  f.sets(at.block, { ...(at.line ? { under: `${x} ${live ? 'live' : 'dead'}` } : { over: `${x} ${live ? 'live' : 'dead'}` }) })
  m.step(live ? `${x} is live ${from}` : `${x} is dead ${from}`, live ? 'One path with a read is enough. The other paths do not matter any more.' : `No path reads this value of ${x}: each one writes ${x} first or ends.`, { result: live ? 'live' : 'dead' })
  return m.done()
}

/** One expression on its way through the graph: where is it still good? */
export function follow(g: Block[], expr: string): Lesson {
  const m = motion({ id: 'flow-follow', eyebrow: 'Data flow', title: 'Is it available?' })
  const f = draw(m, g)
  const e = tight(expr)
  const s = solve(g, 'avail')
  const parts: string[] = expr.match(/[A-Za-z_]\w*/g) ?? []
  const again = reused(g).filter((r) => r.expr === expr)
  for (const b of g) f.sets(b.name, { over: '?', under: '?' })
  m.step(`Follow ${e}`, `A block may reuse ${e} only if every path to it has computed ${e}, and ${and(parts)} ${parts.length > 1 ? 'were' : 'was'} not written since.`)
  const word = (yes: boolean) => (yes ? `has ${e}` : `no ${e}`)
  const old: { b: string; i: number }[] = []
  for (const b of g) {
    f.rest()
    for (const o of old) f.line(o.b, o.i, { tone: 'active' })
    const from = preds(g, b.name)
    const inn = s.IN[b.name].includes(expr)
    const out = s.OUT[b.name].includes(expr)
    // A marked line cannot be read inside a marked block, so the line alone shows where we are.
    if (!again.some((r) => r.block === b.name)) m.mark(f.id(b.name), 'active')
    from.forEach((p) => f.markEdge(p, b.name, s.OUT[p].includes(expr) ? 'active' : null))
    f.sets(b.name, { over: word(inn), under: word(out) })
    const without = from.filter((p) => !s.OUT[p].includes(expr))
    const come = b === g[0] ? 'Nothing has been computed before the first block.' : !from.length ? 'No path comes here.' : inn ? `${from.length > 1 ? `It arrives through ${and(from)}` : `It arrives from ${from[0]}`}.` : `It does not arrive through ${and(without)}, and one such path is enough to lose it.`
    const here = b.lines.flatMap((l, i) => {
      const hit = again.find((r) => r.block === b.name && r.line === i)
      if (hit) {
        old.push({ b: b.name, i })
        f.line(b.name, i, { tone: 'active' })
      }
      const k = l.def && parts.includes(l.def)
      return [...(l.expr === expr ? [hit ? `${l.text} can reuse it.` : `${l.text} computes it.`] : []), ...(k ? [`${l.text} changes ${l.def}, so the old value is useless.`] : [])]
    })
    m.step(`${b.name}: ${word(inn)} before, ${word(out)} after`.length > 60 ? `${b.name}` : `${b.name}: ${word(inn)} before, ${word(out)} after`, `${come} ${here.join(' ') || `${b.name} does not touch it.`}`)
  }
  f.rest()
  for (const o of old) f.line(o.b, o.i, { tone: 'active' })
  m.step(again.length ? `${e} is redundant in ${and([...new Set(again.map((r) => r.block))])}` : `${e} is redundant nowhere`, again.length ? 'The marked line may use the value that was computed before.' : 'Every line that computes it can be reached without a good old value.', { result: again.length ? 'reuse it' : 'compute it again' })
  return m.done()
}

/* ------------------------------------------------------------ constants */

const show = (v: Value) => (v === undefined ? '?' : v === 'x' ? '✕' : String(v))
const envText = (e: Env, names: string[]) => names.map((n) => `${n}=${show(e[n])}`).join(' ')

export function values(g: Block[], only?: string[]): Lesson {
  const s = constants(g)
  const names = only ?? Object.keys(s.IN[g[0].name]).filter((n) => g.some((b) => b.lines.some((l) => l.def === n)))
  if (names.length > 4) throw new Error('Write at most 4 different variables.')
  if (!names.length) throw new Error('Write at least one variable.')
  const m = motion({ id: 'flow-values', eyebrow: 'Data flow', title: 'Constants through joins' })
  const f = draw(m, g)
  const none = Object.fromEntries(names.map((n) => [n, undefined]))
  for (const b of g) f.sets(b.name, { over: envText(none, names), under: envText(none, names) })
  m.step('Nothing is known yet', '? means that no path has arrived. A number is a constant. ✕ means not a constant. A value can only fall: from ? to a number, from a number to ✕.')
  for (const v of s.visits.filter((x) => x.round === 1 || x.changed)) {
    const b = g.find((x) => x.name === v.block)!
    f.rest()
    m.mark(f.id(b.name), 'active')
    v.from.forEach((p) => f.markEdge(p, b.name, 'active'))
    f.sets(b.name, { over: envText(v.arrives, names), under: envText(v.leaves, names) })
    const before = s.visits.slice(0, s.visits.indexOf(v))
    const outOf = (p: string) => before.filter((x) => x.block === p).at(-1)?.leaves ?? {}
    const clash = names.find((n) => v.from.length > 1 && v.arrives[n] === 'x' && !v.from.some((p) => outOf(p)[n] === 'x'))
    const joins = names.find((n) => v.from.length > 1 && typeof v.arrives[n] === 'number')
    const come = b === g[0] && !v.from.length ? 'Before the first block no variable has a known value.' : clash ? `${clash} is ${and(v.from.map((p) => show(outOf(p)[clash])))} on different arrows: two values, so ${clash} is not a constant.` : joins ? `${joins} is ${show(v.arrives[joins])} on every arrow that has a value, so it stays ${show(v.arrives[joins])}.` : v.from.length ? `The values come from ${and(v.from)}.` : 'No path comes here.'
    const made = b.lines.filter((l) => l.def && names.includes(l.def))
    const env = { ...v.arrives }
    const did = made.map((l) => {
      env[l.def!] = v.leaves[l.def!]
      return `${l.text} gives ${show(v.leaves[l.def!])}.`
    })
    m.step(`${v.round > 1 ? `Round ${v.round}, ` : ''}${b.name}`, `${come} ${did.length > 3 ? '' : did.join(' ')}`.trim())
  }
  f.rest()
  m.step(`Round ${s.rounds} changes nothing`, 'The values are final. Wherever a variable has a number, the compiler may write that number in its place.', { result: `${s.rounds} rounds` })
  return m.done()
}

/* ------------------------------------------------ two statements, dead code */

/** S1 then S2, and one equation for OUT(S1) held against the truth. */
export const EQUATIONS: Record<string, { name: string; words: string }> = {
  A: { name: 'IN(S2)', words: 'IN(S2)' },
  B: { name: 'IN(S1) ∪ USE(S1)', words: 'IN(S1) ∪ USE(S1)' },
  C: { name: 'IN(S2) ∪ OUT(S2)', words: 'IN(S2) ∪ OUT(S2)' },
  D: { name: 'USE(S1) ∪ IN(S2)', words: 'USE(S1) ∪ IN(S2)' },
}
export function twoLines(p: Line[], end: string[], eq: string): Lesson {
  const m = motion({ id: 'flow-two', eyebrow: 'Data flow', title: 'Between two statements' })
  const [s1, s2] = p
  const out1 = [...liveAfter(p, end)[0]].sort()
  const step = (l: Line, out: string[]) => [...new Set([...out.filter((x) => x !== l.def), ...l.uses])].sort()
  const in2 = step(s2, end)
  const in1 = step(s1, out1)
  const f = flowGraph(m, 'cfg', [{ name: 'S1', lines: [s1.text] }, { name: 'S2', lines: [s2.text] }], [['S1', 'S2']])
  f.sets('S1', { over: 'IN ?', under: 'OUT ?' }).sets('S2', { over: 'IN ?', under: `OUT ${setText(end)}` })
  m.step('Start after S2', `Suppose ${end.length ? and(end) : 'nothing'} ${end.length > 1 ? 'are' : 'is'} needed later. Now go up, one statement at a time.`)
  m.mark(f.id('S2'), 'active')
  f.sets('S2', { over: `IN ${setText(in2)}` })
  m.step(`IN(S2) is ${setText(in2)}`, `Remove ${s2.def ?? 'nothing'}, which S2 writes. Add ${and(s2.uses) || 'nothing'}, which S2 reads.`)
  f.rest().markEdge('S1', 'S2', 'active')
  f.sets('S1', { under: `OUT ${setText(out1)}`, tone: 'active' })
  m.step(`OUT(S1) is ${setText(out1)}`, 'Nothing happens between the two statements. The place after S1 and the place before S2 are the same place, so the sets are the same.')
  f.rest()
  m.mark(f.id('S1'), 'active')
  f.sets('S1', { over: `IN ${setText(in1)}`, tone: null })
  m.step(`IN(S1) is ${setText(in1)}`, `Remove ${s1.def ?? 'nothing'}, add ${and(s1.uses) || 'nothing'}.`)
  const said = [...new Set(eq === 'A' ? in2 : eq === 'B' ? [...in1, ...s1.uses] : eq === 'C' ? [...in2, ...end] : [...s1.uses, ...in2])].sort()
  const [extra, missing] = [less(said, out1), less(out1, said)]
  f.rest()
  const ok = !extra.length && !missing.length
  m.mark(f.id('S1'), ok ? 'done' : 'error')
  m.step(`${EQUATIONS[eq].name} gives ${setText(said)}`, ok ? (eq === 'A' ? 'It is the true set, here and for every pair of statements.' : 'It agrees in this case. Try other statements: agreeing once proves nothing.') : `The true set is ${setText(out1)}. ${extra.length ? `${and(extra)} ${extra.length > 1 ? 'are' : 'is'} too much. ` : ''}${missing.length ? `${and(missing)} ${missing.length > 1 ? 'are' : 'is'} missing. ` : ''}So this equation is wrong.`, { result: ok ? 'agrees' : 'wrong' })
  return m.done()
}

/** Lines whose result is never read go, and then the lines that only served them. */
export function sweep(p: Line[], end: string[]): Lesson {
  const m = motion({ id: 'flow-sweep', eyebrow: 'Data flow', title: 'Remove dead code' })
  const L = m.listing('code', p.map((l) => l.text))
  const ids = p.map((_, i) => L.at(i))
  let left = p.map((_, i) => i)
  const sets = () => {
    const after = liveAfter(left.map((i) => p[i]), end)
    left.forEach((i, k) => L.beside(ids[i], setText([...after[k]].sort())))
    return after
  }
  let after = sets()
  m.step('Write what is live after each line', `From the last line up${end.length ? `, with ${and(end)} needed at the end` : ''}. A line is useful only if the name it writes is live right after it.`)
  for (let pass = 1; ; pass++) {
    const dead = left.filter((i, k) => p[i].def && !after[k].has(p[i].def!))
    if (!dead.length) break
    m.calm(false)
    dead.forEach((i) => m.mark(ids[i], 'warn'))
    m.step(`${dead.length > 1 ? `${dead.length} lines are` : 'One line is'} dead`, `${and(dead.map((i) => p[i].text))}: the result is not live after the line, so nobody reads it.`)
    dead.forEach((i) => L.remove(ids[i]))
    left = left.filter((i) => !dead.includes(i))
    after = sets()
    const more = left.some((i, k) => p[i].def && !after[k].has(p[i].def!))
    m.step(pass > 1 ? 'Remove, and look once more' : 'Remove, and look again', `${dead.length > 1 ? 'The removed lines no longer read their' : 'The removed line no longer reads its'} operands, so the live sets above get smaller. ${more ? 'That makes another line dead.' : 'No other line dies.'}`)
  }
  m.calm(false)
  const n = p.length - left.length
  m.step(n ? `${left.length} of ${p.length} lines are left` : 'Nothing is dead', n ? 'Every line that is left writes a name that somebody reads.' : 'Every line writes a name that is live after it.', { result: n ? `${n} removed` : 'no dead code' })
  return m.done()
}
