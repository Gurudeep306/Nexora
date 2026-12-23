/* Nexora Motion, compiler, chapter 8: static single assignment and counting names. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { box, flush, many, small } from './draw.ts'
import { assigns, assignText, infix, names, operators, parse, program, ssa, ssaProgram, tac, type Assign } from './lang.ts'

const few = (code: Assign[]) => {
  if (!code.length) throw new Error('Write at least one line.')
  if (code.length > 8) throw new Error('Use at most 8 lines.')
  return code
}

export function rename(text: string): Lesson {
  const code = few(assigns(text))
  const rows = ssa(code)
  const written = new Set(code.map((a) => a.to))
  const m = motion({ id: 'rename', eyebrow: 'SSA', title: 'One name for each assignment' })
  const t = small(m, 'code', ['before', 'SSA'], flush(code.map(assignText)).map((x) => [x, '']))
  const now = m.scope('now', {}, { title: 'Newest version' })
  const id = t.ids()
  const after = flush(rows.map((r) => r.text))
  m.step('Two rules', 'Every write makes a new name. Every read takes the newest name of its variable.')
  const at: Record<string, number> = {}
  code.forEach((a, i) => {
    m.calm(false)
    now.settle()
    const old = [...new Set(a.args.filter((x) => written.has(x)))]
    old.forEach((x) => at[x] && now.read(x))
    at[a.to] = (at[a.to] ?? 0) + 1
    t.set(id[i], 1, after[i])
    t.mark(id[i], 'active')
    const read = old.map((x) => (rows[i].args.includes(`${x}0`) ? `${x} had a value before this code: version 0` : `${x} means ${rows[i].args.find((y) => y.replace(/\d+$/, '') === x)}`))
    now.set(a.to, rows[i].to)
    m.step(rows[i].text, `${read.length ? `Read first: ${read.join(', ')}. ` : 'Nothing that is read here was written before. '}Then ${a.to} is written, so it becomes ${rows[i].to}.`)
  })
  m.calm(false)
  now.settle()
  m.step('Finished', 'Each name is written once, so a name and its value belong together for ever.', { result: `${many(code.length, 'assignment')}, ${many(code.length, 'new name')}` })
  return m.done()
}

/** Counts the names of a block, or the temporaries of one expression. */
export function count(text: string): Lesson {
  const block = /=/.test(text)
  const m = motion({ id: 'count', eyebrow: 'Count the names', title: block ? 'Names in SSA form' : 'Temporaries in SSA form' })
  if (!block) {
    const root = parse(text)
    const { lines } = tac(root)
    if (lines.length > 9) throw new Error('Use at most 9 operators.')
    const t = small(m, 'code', ['code'])
    const shown = flush(lines.map((l) => l.text))
    m.set({ operators: 0, temporaries: 0 })
    m.step('One operator in each line', 'In SSA no name may be written twice, so no temporary can be used again.')
    lines.forEach((l, i) => {
      m.calm(false)
      t.mark(t.add([shown[i]]), 'active')
      m.set({ operators: i + 1, temporaries: i + 1 })
      m.step(l.text, `Operator ${i + 1}, new name ${l.to}.`)
    })
    m.calm(false)
    m.step('Count the operators', `${infix(root)} has ${many(operators(root), 'operator')}. The last result has no name in the program, so it needs a temporary too.`, { result: `${operators(root)} temporaries` })
    return m.done()
  }
  const code = few(assigns(text))
  const rows = ssa(code)
  const { came, made } = names(code)
  const t = small(m, 'code', ['SSA'])
  const shown = flush(rows.map((r) => r.text))
  const row = (id: string, title: string, n: number) => {
    const a = m.array(id, [], { title, index: false })
    a.s.dense = true
    a.s.order = Array.from({ length: Math.max(1, n) }, () => null)
    return a
  }
  const w = row('made', 'Written here', made.length), r = row('came', 'Came in from before', came.length)
  let nw = 0, nr = 0
  const seen = new Set<string>()
  m.set({ total: 0 })
  m.step('Two groups', 'A name is written in this code, or it had its value before the code began.')
  rows.forEach((x, i) => {
    m.calm(false)
    t.mark(t.add([shown[i]]), 'active')
    const fresh = [...new Set(x.args)].filter((a) => came.includes(a) && !seen.has(a))
    for (const a of fresh) {
      seen.add(a)
      r.set(nr++, a)
      m.mark(r.at(nr - 1), 'focus')
    }
    w.set(nw++, x.to)
    m.mark(w.at(nw - 1), 'active')
    m.set({ total: nw + nr })
    m.step(x.text, `${fresh.length ? `${fresh.join(' and ')} ${fresh.length > 1 ? 'are' : 'is'} read and never written before: ${fresh.length > 1 ? 'they come' : 'it comes'} in.` : 'Everything that is read here has been counted.'} ${x.to} is a new name.`)
  })
  m.calm(false)
  m.step('Add the two groups', `${made.length} written and ${came.length} that came in.`, { result: `${made.length} + ${came.length} = ${made.length + came.length} names` })
  return m.done()
}

/** Two versions meet: φ takes the one of the edge that was used. */
export function meet(d: { test: string; yes: string; no: string; phi: string; from: [string, string] }, way: string): Lesson {
  const m = motion({ id: `phi-${way}`, eyebrow: 'φ', title: 'Two versions meet' })
  const g = m.graph('flow', {}, [], { directed: true })
  g.s.textMode = 'wrap'
  g.s.wrapMax = 74
  box(m, g, 'B1', d.test, [0.5, 0], 'B1')
  box(m, g, 'B2', d.yes, [0, 1], 'B2')
  box(m, g, 'B3', d.no, [1, 1], 'B3')
  box(m, g, 'B4', d.phi, [0.5, 2], 'B4')
  g.edge('B1', 'B2', 'true').edge('B1', 'B3', 'false').edge('B2', 'B4').edge('B3', 'B4')
  m.step('Which name should be read?', `After the branches the value is ${d.from[0]} or ${d.from[1]}. One name is needed for both, so a new one is made with φ.`)
  const [b, k] = way === 'true' ? ['B2', 0] : ['B3', 1]
  m.mark('B1', 'active')
  g.markEdge('B1', b, 'active')
  m.step(`The test is ${way}`, `This time the program goes through ${b}.`)
  m.calm(false)
  g.markEdge('B1', b, null)
  m.mark(b, 'active')
  g.markEdge(b, 'B4', 'active')
  m.step(`${d.from[k]} gets its value`, `${d.from[1 - k]} is not written on this way. Its value must not be used.`)
  m.calm(false)
  g.markEdge(b, 'B4', null)
  m.mark('B4', 'done')
  m.step(`φ takes ${d.from[k]}`, `φ looks at the edge that was used, not at the values. The compiler removes φ later by a copy at the end of each branch.`, { result: `φ(${d.from.join(', ')}) = ${d.from[k]}` })
  return m.done()
}

/** The φ of a loop: the first turn takes the value from before, each later turn the value of the body. */
export function turns(n: number): Lesson {
  const m = motion({ id: 'phi-loop', eyebrow: 'φ', title: 'φ at the head of a loop' })
  const g = m.graph('flow', {}, [], { directed: true })
  box(m, g, 'P', 'i1 = 0', [0, 0], 'before')
  box(m, g, 'H', 'i2 = φ(i1, i3)', [0, 1], 'head')
  box(m, g, 'B', 'i3 = i2 + 1', [0, 2], 'body')
  g.edge('P', 'H').edge('H', 'B').edge('B', 'H')
  const v = m.scope('v', {}, { title: 'Values' })
  m.mark('P', 'active')
  v.set('i1', 0)
  m.step('Before the loop', 'i1 is written once, here.')
  for (let t = 1; t <= n; t++) {
    m.calm(false)
    v.settle()
    g.markEdge('P', 'H', t === 1 ? 'active' : null)
    g.markEdge('B', 'H', t === 1 ? null : 'active')
    g.markEdge('H', 'B', null)
    m.mark('H', 'active')
    v.set('i2', t - 1)
    m.step(`Turn ${t}: φ takes ${t === 1 ? 'i1' : 'i3'}`, t === 1 ? 'The loop is entered from before, so the first name is taken.' : 'The loop comes back from the body, so the second name is taken.')
    m.calm(false)
    v.settle()
    g.markEdge('P', 'H', null)
    g.markEdge('B', 'H', null)
    g.markEdge('H', 'B', 'active')
    m.mark('B', 'active')
    v.set('i3', t)
    m.step(`Turn ${t}: i3 is ${t}`, 'The line is the same in every turn. Single assignment counts lines in the code, not how often they run.')
  }
  return m.done()
}

/** A program with branches and loops in SSA form, φ lines lit. */
export function phis(text: string): Lesson {
  const rows = ssaProgram(program(text))
  if (rows.length > 14) throw new Error('This gives more than 14 lines. Write a shorter program.')
  const m = motion({ id: 'phis', eyebrow: 'SSA', title: 'Where φ is needed' })
  const t = small(m, 'code', ['SSA'])
  const shown = flush(rows.map((r) => `${'  '.repeat(r.indent)}${r.text}`))
  const phi = rows.filter((r) => r.phi).length
  m.set({ φ: 0 })
  m.step('Look for places where paths meet', 'After an if, and at the head of a loop, two versions of one variable can arrive.')
  let n = 0
  for (const [i, r] of rows.entries()) {
    m.calm()
    const row = t.add([shown[i]])
    if (r.phi) m.set({ φ: ++n })
    t.mark(row, 'active')
    m.step(r.text, r.why)
    if (r.phi) t.mark(row, 'done')
  }
  m.calm()
  m.step('Finished', phi ? `${phi} φ, one for each variable that arrives in two versions.` : 'No variable arrives in two versions, so no φ is needed.', { result: `${phi} φ` })
  return m.done()
}
