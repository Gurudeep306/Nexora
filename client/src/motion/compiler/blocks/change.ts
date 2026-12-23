/* Chapter 11, lesson 3: a block rewritten one change at a time, and the same for a loop and for a small window. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import type { Input, Task } from '../view.ts'
import { access, basicBlocks, COMMUTES, compute, isNumber, lineOf, readBlock, readProgram, type Line } from './program.ts'

export const RULES = {
  fold: 'Constant folding',
  algebra: 'Algebraic simplification',
  constant: 'Constant propagation',
  copy: 'Copy propagation',
  common: 'Common subexpression',
  strength: 'Strength reduction',
  dead: 'Dead code elimination',
} as const
export type Rule = keyof typeof RULES
const ORDER: Rule[] = ['fold', 'algebra', 'constant', 'copy', 'common', 'strength', 'dead']

export interface Change {
  rule: Rule
  /** The line that changes: its place in the block at that moment. */
  at: number
  before: Line
  /** null: the line is removed. */
  after: Line | null
  why: string
}

const power = (s: string) => (isNumber(s) && Number.isInteger(Math.log2(Number(s))) && Number(s) > 2 ? Math.log2(Number(s)) : 0)
const reads = (l: Line) => [...l.args, ...(access(l.dst!) ? [l.dst!] : [])].flatMap((x) => access(x) ?? [x])

/** What one rule can do to line `k`, or null. */
function tryRule(b: Line[], k: number, rule: Rule, live: string[]): Omit<Change, 'rule' | 'at' | 'before'> | null {
  const l = b[k]
  const { dst, op = '', args } = l
  const [x, y] = args as [string, string]
  const make = (o: string, a: string[]) => lineOf(l.n, dst!, o, a)
  /** The line that gave `name` its value, if it was written in this block before line k. */
  const lastDef = (name: string) => b.slice(0, k).findLast((p) => p.dst === name)
  /** Is `name` written between line `from` and line k? */
  const changed = (name: string, from: number) => b.slice(from + 1, k).some((p) => p.dst === name)
  if (rule === 'fold' && op && args.every(isNumber)) {
    if (op === '/' && Number(x) % Number(y) !== 0) return null
    const v = compute(op, Number(x), Number(y))
    return Number.isFinite(v) ? { after: make('', [String(v)]), why: `Both operands are numbers, so the compiler works out ${v} once and for all.` } : null
  }
  if (rule === 'algebra' && args.length > 1) {
    const zero = (s: string) => Number(s) === 0 && isNumber(s)
    const one = (s: string) => Number(s) === 1 && isNumber(s)
    if ((op === '+' && zero(x)) || (op === '*' && one(x))) return { after: make('', [y]), why: `${x} ${op} ${y} is ${y} for every value.` }
    if (((op === '+' || op === '-') && zero(y)) || ((op === '*' || op === '/') && one(y))) return { after: make('', [x]), why: `${x} ${op} ${y} is ${x} for every value.` }
    if (op === '*' && (zero(x) || zero(y))) return { after: make('', ['0']), why: 'Anything times 0 is 0.' }
    if (op === '-' && x === y) return { after: make('', ['0']), why: `${x} − ${x} is 0 for every value.` }
  }
  if (rule === 'constant' || rule === 'copy') {
    const want = (s: string) => {
      const d = lastDef(s)
      if (!d || d.op || access(d.args[0])) return null
      const v = d.args[0]
      if (isNumber(v) !== (rule === 'constant') || v === s) return null
      return rule === 'constant' || !changed(v, b.indexOf(d)) ? v : null
    }
    const swap = (s: string) => {
      const e = access(s)
      return e ? (want(e[1]) ? `${e[0]}[${want(e[1])}]` : s) : (want(s) ?? s)
    }
    const next = args.map(swap)
    const to = access(dst!) ? swap(dst!) : dst!
    if (next.join() !== args.join() || to !== dst) {
      const old = [...args, dst!].flatMap((s) => access(s)?.[1] ?? s).find((s) => want(s))!
      return { after: lineOf(l.n, to, op, next), why: rule === 'constant' ? `${old} holds ${want(old)} here, so the number takes its place.` : `${old} is only a copy of ${want(old)}, and ${want(old)} has not changed since.` }
    }
  }
  if (rule === 'common' && (op || access(x))) {
    const array = access(x)?.[0]
    const j = b.findIndex((p, i) => i < k && p.op === l.op && !access(p.dst!) && (p.args.join() === args.join() || (COMMUTES.has(op) && [...p.args].reverse().join() === args.join())) && p.dst !== undefined && !changed(p.dst, i) && !reads(p).includes(p.dst) && ![...reads(p)].some((r) => changed(r, i)) && !(array && b.slice(i + 1, k).some((q) => access(q.dst!)?.[0] === array)))
    if (j >= 0) return { after: make('', [b[j].dst!]), why: `${l.text.split(' = ')[1]} was worked out for ${b[j].dst}, and nothing in it has changed since.` }
  }
  if (rule === 'strength') {
    if (op === '**' && Number(y) === 2) return { after: make('*', [x, x]), why: 'One multiplication is cheaper than a power.' }
    if (op === '*' && (Number(x) === 2 || Number(y) === 2)) {
      const v = Number(x) === 2 ? y : x
      return { after: make('+', [v, v]), why: 'An addition is cheaper than a multiplication.' }
    }
    const [v, c] = op === '*' ? (power(y) ? [x, y] : power(x) ? [y, x] : ['', '']) : ['', '']
    if (v) return { after: make('<<', [v, String(power(c))]), why: `${c} is 2 to the power ${power(c)}, and a shift is cheaper than a multiplication.` }
  }
  if (rule === 'dead' && !access(dst!)) {
    if (x === dst && !op) return { after: null, why: `${dst} = ${dst} changes nothing.` }
    const next = b.slice(k + 1)
    const w = next.findIndex((p) => p.dst === dst)
    const used = (w < 0 ? next : next.slice(0, w + 1)).some((p) => reads(p).includes(dst!))
    if (!used && (w >= 0 || !live.includes(dst!))) return { after: null, why: w >= 0 ? `${dst} is written again before anyone reads this value.` : `Nobody reads ${dst} after this line, and it is not needed later.` }
  }
  return null
}

/** Every change the rules find, one line at a time, until none applies. */
export function optimise(lines: Line[], live: string[], rules: Rule[] = ORDER): { changes: Change[]; end: Line[] } {
  let b = [...lines]
  const changes: Change[] = []
  for (let more = true; more && changes.length < 40; ) {
    more = false
    for (const rule of ORDER.filter((r) => rules.includes(r))) {
      // Dead code from the end, so a chain of useless lines goes in one sweep.
      const order = rule === 'dead' ? [...b.keys()].reverse() : [...b.keys()]
      for (const k of order) {
        const c = tryRule(b, k, rule, live)
        if (!c) continue
        changes.push({ rule, at: k, before: b[k], ...c })
        b = c.after ? b.map((l, i) => (i === k ? c.after! : l)) : b.filter((_, i) => i !== k)
        more = true
        break
      }
      if (more) break
    }
  }
  return { changes, end: b }
}

const join = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const SHORT: Record<Rule, string> = { fold: 'folded', algebra: 'simplified', constant: 'constant in', copy: 'copy in', common: 'reused', strength: 'cheaper', dead: 'dead' }

/** A block goes through the optimisations, one line changing at a time, each step named. */
export function rewrite(src: string, need: string, rules?: Rule[]): Lesson {
  const lines = readBlock(src)
  const names = new Set(lines.flatMap((l) => [l.dst!, ...reads(l)]))
  const live = need.split(/[\s,]+/).filter(Boolean)
  const odd = live.find((x) => !names.has(x))
  if (odd) throw new Error(`${odd} does not appear in this block.`)
  const { changes, end } = optimise(lines, live, rules)
  if (changes.length > 14) throw new Error('That block needs more than 14 changes. Try a shorter one.')
  const m = motion({ id: 'blocks-optimise', eyebrow: 'Local optimisation', title: 'One change at a time' })
  const L = m.listing('code', lines.map((l) => l.text))
  m.set({ lines: lines.length })
  m.step('The block as written', live.length ? `Needed after the block: ${join(live)}. Every change below keeps ${live.length > 1 ? 'their values' : 'its value'}.` : 'Nothing is needed after this block except what it stores in arrays.')
  let last = ''
  for (const c of changes) {
    m.calm(false)
    if (last && m.blocks[last]) L.beside(last, null)
    const id = L.at(c.at)
    last = id
    if (c.after) {
      L.set(id, c.after.text)
      L.beside(id, SHORT[c.rule])
      m.mark(id, 'named')
      m.step(RULES[c.rule], `${c.before.text} becomes ${c.after.text}. ${c.why}`)
    } else {
      L.remove(id)
      m.set({ lines: L.s.order!.length })
      m.step(RULES[c.rule], `${c.before.text} goes. ${c.why}`)
    }
  }
  m.calm(false)
  if (last && m.blocks[last]) L.beside(last, null)
  m.step(changes.length ? 'Nothing more to change' : 'Nothing to change', changes.length ? `${lines.length} lines became ${end.length}, and the needed values are the same.` : 'No rule applies: every line is needed and none can be cheaper.', { result: `${end.length} line${end.length === 1 ? '' : 's'}` })
  return m.done()
}

/** Name the change between two versions of a block. The right name is worked out, not written down. */
export function nameTask(before: string[], after: string[], live: string[]): Task {
  const b = readBlock(before.join('\n'))
  const a = readBlock(after.join('\n')).map((l) => l.text).join('\n')
  const fits = ORDER.filter((r) => {
    let now = b
    for (const c of optimise(b, live, [r]).changes) {
      now = c.after ? now.map((l, i) => (i === c.at ? c.after! : l)) : now.filter((_, i) => i !== c.at)
      if (now.map((l) => l.text).join('\n') === a) return true
    }
    return false
  })
  if (fits.length !== 1) throw new Error(`${fits.length} rules make this change; a task needs exactly one`)
  const right = RULES[fits[0]]
  const is: Record<Rule, string> = {
    fold: 'Folding works out an operation on numbers.',
    algebra: 'Algebraic simplification uses a law such as x + 0 = x.',
    constant: 'Constant propagation puts a number in place of a name that holds it.',
    copy: 'Copy propagation puts y in place of x after x = y.',
    common: 'A common subexpression is one already worked out and still valid.',
    strength: 'Strength reduction puts a cheaper operation in place of a dearer one.',
    dead: 'Dead code elimination removes a line whose result nobody reads.',
  }
  return {
    ask: 'Which one optimisation turns the first block above into the second?',
    clue: 'Look at the one line that changed. Did an operation go away, a name change, or a whole line vanish?',
    gaps: [{ key: 'name', label: 'Its name', options: Object.values(RULES) }],
    answer: { name: right },
    check: ({ name }: Input) => (name === right ? { ok: true, say: `Right. ${is[fits[0]]}` } : { ok: false, say: `${is[ORDER.find((r) => RULES[r] === name)!]} That is not what happened here.` }),
  }
}

/* ------------------------------------------------------------------ loops */

interface Loop {
  lines: Line[]
  /** 0-based first and last line of the loop. */
  from: number
  to: number
}

export function readLoop(src: string): Loop {
  const p = readProgram(src.split('\n'))
  if (p.lines.length > 11) throw new Error('Use at most 11 lines.')
  const back = p.lines.flatMap((l, i): number[] => (l.to !== undefined && l.to <= i ? [i] : []))
  if (back.length !== 1) throw new Error('Use exactly one loop: one jump that goes back.')
  const to = back[0]
  const from = p.lines[to].to!
  if (p.lines.some((l, i) => i !== to && l.to !== undefined)) throw new Error('Use a loop with one jump only, at its end.')
  if (basicBlocks(p).length > 3) throw new Error('Use a loop that is one basic block.')
  const long = p.lines.find((l) => l.text.length > 20)
  if (long) throw new Error(`Line ${long.n} is too long to draw. Use at most 20 characters.`)
  return { lines: p.lines, from, to }
}

export interface Motion1 {
  /** The lines of the program after it. */
  before: Line[]
  body: Line[]
  after: Line[]
  moved: { line: Line; why: string }[]
  stay: { line: Line; why: string }[]
}

/** Loop-invariant code motion on a loop that is one block, tested at its end (so its body runs at least once). */
export function hoist({ lines, from, to }: Loop): Motion1 {
  const before = lines.slice(0, from)
  let body = lines.slice(from, to + 1)
  const moved: Motion1['moved'] = []
  const stay: Motion1['stay'] = []
  for (let more = true; more; ) {
    more = false
    for (const l of body) {
      if (l.dst === undefined || access(l.dst) || l.to !== undefined || !l.op) continue
      const written = new Set(body.map((x) => x.dst))
      const once = body.filter((x) => x.dst === l.dst).length === 1
      const early = body.slice(0, body.indexOf(l)).some((x) => x.args.flatMap((a) => access(a) ?? [a]).includes(l.dst!) || [...(access(x.dst ?? '') ?? [])].includes(l.dst!))
      if (!once || early || l.args.some((a) => access(a) || written.has(a))) continue
      const again = l.args.filter((a) => moved.some((x) => x.line.dst === a))
      const names = l.args.filter((a) => !isNumber(a))
      moved.push({ line: l, why: again.length ? `${join(again)} moved out already, so nothing in this line changes in the loop now.` : names.length ? `The loop never writes ${join([...new Set(names)])}, so every turn gets the same value.` : 'It uses numbers only.' })
      body = body.filter((x) => x !== l)
      more = true
      break
    }
  }
  const written = new Set(body.map((x) => x.dst))
  for (const l of body) if (l.dst && !access(l.dst) && l.op) {
    const w = l.args.find((a) => written.has(a) || access(a))
    stay.push({ line: l, why: w ? `${w} changes in the loop` : `${l.dst} is written or read elsewhere in the loop` })
  }
  return { before, body, after: lines.slice(to + 1), moved, stay }
}

const bare = (l: Line, first?: string) => (l.to === undefined ? l.text : l.text.replace(/goto .*/, `goto ${first ?? 'L'}`))

/** What never changes in the loop glides out in front of it. */
export function moveOut(src: string): Lesson {
  const loop = readLoop(src)
  const r = hoist(loop)
  const m = motion({ id: 'blocks-motion', eyebrow: 'Loops', title: 'Move it out of the loop' })
  const L = m.listing('code', loop.lines.map((l) => bare(l)))
  const ids = new Map(loop.lines.map((l, i) => [l, L.at(i)]))
  const cuts = (body: Line[], n: number) => {
    L.s.cuts = [{ before: L.at(0), name: n ? 'Before the loop' : 'L: loop' }]
    if (n) L.cut(ids.get(body[0])!, 'L: loop')
    if (r.after.length) L.cut(ids.get(r.after[0])!, 'After')
  }
  let body = loop.lines.slice(loop.from, loop.to + 1)
  let n = r.before.length
  const work = () => body.filter((l) => l.op && l.dst).length
  cuts(body, n)
  m.set({ 'lines per turn': work() })
  m.step('Everything in the loop runs every turn', `${work()} operation${work() === 1 ? '' : 's'} in each turn. Look for a line whose operands the loop never writes.`)
  for (const { line, why } of r.moved) {
    m.calm(false)
    const id = ids.get(line)!
    body = body.filter((l) => l !== line)
    L.move(id, n++)
    cuts(body, n)
    m.mark(id, 'named')
    m.set({ 'lines per turn': work() })
    m.step(`${line.dst} moves out`, `${line.text}: ${why}`)
  }
  m.calm(false)
  m.step(r.moved.length ? 'The rest must stay' : 'Nothing can move', r.stay.length ? `${r.stay.slice(0, 2).map((s) => `${s.line.text}: ${s.why}`).join('. ')}.` : 'What is left counts the turns, stores a value or jumps.', { result: `${r.moved.length} line${r.moved.length === 1 ? '' : 's'} moved` })
  return m.done()
}

/** t = c * i, with i going up by k: the multiplication becomes t = t + c·k. */
export function reduceLoop(src: string): Lesson {
  const loop = readLoop(src)
  const body = loop.lines.slice(loop.from, loop.to + 1)
  const once = (l: Line) => body.filter((x) => x.dst === l.dst).length === 1
  const steps = body.filter((l) => l.op === '+' && l.dst === l.args[0] && isNumber(l.args[1]) && once(l))
  if (!steps.length) throw new Error('No loop counter found: the loop needs one line like i = i + 1.')
  const product = (s: Line) => body.find((l) => l.op === '*' && l.dst !== s.dst && l.args.includes(s.dst!) && l.args.some(isNumber) && once(l))
  const step = steps.find(product) ?? steps[0]
  const i = step.dst!
  const mult = product(step)
  if (!mult) throw new Error(`No multiplication of ${i} by a number found, such as t = 4 * ${i}.`)
  if (body.indexOf(mult) > body.indexOf(step)) throw new Error(`Put the multiplication before ${step.text}.`)
  const uses = (l: Line) => [...l.args, l.dst ?? ''].flatMap((x) => access(x) ?? (x === l.dst ? [] : [x])).includes(mult.dst!)
  const near = (l: Line) => body.indexOf(l) > body.indexOf(mult) && body.indexOf(l) < body.indexOf(step)
  const far = loop.lines.slice(loop.from).find((l) => l !== mult && !near(l) && uses(l))
  if (far) throw new Error(`“${far.text}” reads ${mult.dst} outside the lines between ${mult.text} and ${step.text}, so ${mult.dst} would be one step off there.`)
  const c = Number(mult.args.find(isNumber))
  const k = Number(step.args[1])
  const t = mult.dst!
  const init = loop.lines.slice(0, loop.from).findLast((l) => l.dst === i)
  const first = init && !init.op && isNumber(init.args[0]) ? Number(init.args[0]) : null
  const m = motion({ id: 'blocks-reduce', eyebrow: 'Loops', title: 'A multiplication becomes an addition' })
  const L = m.listing('code', loop.lines.map((l) => bare(l)))
  const ids = new Map(loop.lines.map((l, q) => [l, L.at(q)]))
  const cut = () => {
    const top = body.find((l) => m.blocks[ids.get(l)!])!
    L.s.cuts = loop.from ? [{ before: L.at(0), name: 'Before the loop' }, { before: ids.get(top)!, name: 'L: loop' }] : [{ before: L.at(0), name: 'L: loop' }]
    const after = loop.lines[loop.to + 1]
    if (after) L.cut(ids.get(after)!, 'After')
  }
  const turns = [0, 1, 2, 3].map((q) => (first ?? 0) + q * k)
  const T = m.grid('T', [turns.map(String), turns.map(() => null)], { rowHeads: [i, t], title: first === null ? `If ${i} starts at 0` : undefined })
  cut()
  m.mark(ids.get(step)!, 'group1')
  m.step(`${i} goes up by ${k} each turn`, `${step.text} is the only line that writes ${i}. Such a variable is called an induction variable.`)
  m.calm(false)
  m.mark(ids.get(mult)!, 'group1')
  turns.forEach((v, q) => T.set(1, q, c * v))
  m.step(`${t} goes up by ${c * k} each turn`, `${mult.text}, so when ${i} grows by ${k}, ${t} grows by ${c} × ${k} = ${c * k}. No multiplication is needed to follow it.`)
  m.calm(false)
  L.remove(ids.get(mult)!)
  const at0 = (loop.from ? L.s.order!.indexOf(ids.get(body.find((l) => l !== mult)!)!) : 0)
  const start = L.add(first === null ? mult.text : `${t} = ${c * first}`, at0)
  const add = L.add(`${t} = ${t} + ${c * k}`, L.s.order!.indexOf(ids.get(step)!) + 1)
  L.s.cuts = []
  if (!loop.from) {
    L.cut(start, 'Before the loop')
    L.cut(ids.get(body.find((l) => l !== mult)!)!, 'L: loop')
  } else cut()
  m.mark([start, add], 'group1')
  m.step('Start it once, then add', `One line in front of the loop gives the first value. In the loop, ${t} follows right after ${i}, so both stay in step.`, { result: `× ${c} became + ${c * k}` })
  return m.done()
}

/* --------------------------------------------------------------- peephole */

export interface Peep {
  title: string
  why: string
  /** The lines looked at (0-based, before the change), and the program after it. */
  look: number[]
  next: PeepLine[]
}
export interface PeepLine {
  key: number
  label?: string
  text: string
}

const target = (s: string) => s.match(/goto (\w+)$/)?.[1]
const plainJump = (s: string) => /^goto /.test(s)

/** The first small change a window sliding over the code finds. */
export function peep(p: PeepLine[]): Peep | null {
  /** Without line k. Its label goes to the line after it, or, when that line has one, its jumps do. */
  const without = (k: number): PeepLine[] => {
    const old = p[k].label
    const after = p[k + 1]
    const keep = old && after?.label
    return p.flatMap((l, i) => (i === k ? [] : [{ ...l, label: i === k + 1 ? (l.label ?? old) : l.label, text: keep && target(l.text) === old ? l.text.replace(/goto \w+$/, `goto ${after.label}`) : l.text }]))
  }
  const drop = (k: number, title: string, why: string, look = [k]): Peep => ({ title, why, look, next: without(k) })
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[i + 1]
    const set = a.text.match(/^(\S+) = (.+)$/)
    if (set) {
      const [, x, e] = set
      // The last line's label would have no line to go to.
      const free = !a.label || b
      if (free && (e === x || e === `${x} + 0` || e === `${x} - 0` || e === `${x} * 1` || e === `0 + ${x}` || e === `1 * ${x}`)) return drop(i, 'It changes nothing', `${a.text} leaves ${x} as it was.`)
      const back = b?.text.match(/^(\S+) = (.+)$/)
      if (back && !b.label && back[1] === e && back[2] === x) return drop(i + 1, 'The value is there already', `After ${a.text} both hold the same value, so copying it back does nothing.`, [i, i + 1])
    }
    const to = target(a.text)
    if (to && b?.label === to) return drop(i, 'A jump to the next line', `Without the jump, control reaches ${to} anyway.`, [i, i + 1])
    if (plainJump(a.text) && b && !b.label) return drop(i + 1, 'Nobody can reach this line', 'It stands after a goto and has no label, so control never gets there.', [i, i + 1])
    const j = to ? p.findIndex((l) => l.label === to) : -1
    if (j >= 0 && plainJump(p[j].text) && target(p[j].text) !== to) return { title: 'A jump to a jump', why: `${to} only jumps on to ${target(p[j].text)}, so go there at once.`, look: [i, j], next: p.map((l, q) => (q === i ? { ...l, text: l.text.replace(/goto \w+$/, `goto ${target(p[j].text)}`) } : l)) }
  }
  return null
}

export function peephole(src: string): Lesson {
  const { lines } = readProgram(src.split('\n'))
  if (lines.length > 11) throw new Error('Use at most 11 lines.')
  const jump = lines.find((l) => l.to !== undefined && !lines[l.to].label)
  if (jump) throw new Error(`Line ${jump.n} jumps to a number. Use labels here, such as L1: x = y.`)
  if (lines.some((l) => l.text.length > 20)) throw new Error('Use at most 20 characters in a line.')
  let p: PeepLine[] = lines.map((l, key) => ({ key, label: l.label, text: l.text }))
  const wide = Math.max(0, ...lines.map((l) => (l.label ? l.label.length + 1 : 0)))
  const show = (l: PeepLine) => `${(l.label ? `${l.label}:` : '').padEnd(wide, '\u00a0')}${wide ? '\u00a0' : ''}${l.text}`
  const m = motion({ id: 'blocks-peephole', eyebrow: 'Peephole', title: 'A small window over the code' })
  const L = m.listing('code', p.map(show))
  const ids = p.map((_, i) => L.at(i))
  m.step('Look at two or three lines at a time', 'The window slides over the finished code. It needs no graph and no analysis, only the lines it can see.')
  let n = 0
  for (let c = peep(p); c; c = peep(p)) {
    if (++n > 12) throw new Error('That code needs more than 12 changes. Try a shorter one.')
    m.calm(false)
    m.mark(c.look.map((k) => ids[p[k].key]), 'group1')
    m.step(c.title, c.why)
    const left = new Set(c.next.map((l) => l.key))
    for (const l of p) if (!left.has(l.key)) L.remove(ids[l.key])
    p = c.next
    m.calm(false)
    for (const l of p) L.set(ids[l.key], show(l))
    const gone = m.frames.at(-1)!.structures[0].order!.length - p.length
    m.step(gone ? 'Remove it' : 'Go there directly', gone ? 'One line less, and the program does the same.' : 'The first jump saves a step each time it is taken.')
  }
  m.calm(false)
  m.step('The window finds nothing more', n ? `${lines.length} lines became ${p.length}. One change often opens the next, so the window goes over the code again.` : 'No pair of lines can be made shorter.', { result: `${p.length} lines` })
  return m.done()
}
