/*
  Nexora Motion, compiler, chapter 7: who reads whom. One rule at a time for
  S-attributed or L-attributed, and the attributes of a whole tree as a graph.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { classify, countOrders, dependencies, evaluate, every, instKey, named, order, parse, readScheme, show, stmtRefs, type Node, type Value } from './scheme.ts'

/** For each rule an arrow from what it reads to what it sets, and a verdict in the table. */
export function classLesson(lines: string[]): Lesson {
  const s = readScheme(lines, true)
  const judged = classify(s)
  if (!judged.length) throw new Error('Write at least one rule in braces, such as { P.i = A.i + 2 }.')
  if (judged.length > 12) throw new Error('Use at most 12 rules in braces.')
  const m = motion({ id: 'classes', eyebrow: 'Translation', title: 'S-attributed or L-attributed?' })
  const g = m.graph('rule', {}, [], { directed: true })
  const table = m.table('verdict', ['Rule', 'Fits'], [])
  table.s.textMode = 'wrap'
  table.s.wrapMax = 90
  let on = -1
  const place = (k: number) => {
    const p = s.prods[k]
    for (const id of Object.keys(g.s.at!)) m.removeBlock(id)
    g.s.at = {}
    // Only the symbols that carry attributes.
    const used = new Set(p.acts.flatMap(({ stmt }) => [...stmtRefs(stmt), ...(stmt.k === 'set' ? [stmt.to] : [])].map((r) => r.who)))
    const kids = p.rhs.filter((x) => /^[A-Z]/.test(x.sym) || used.has(x.name))
    const at = (name: string, x: number, y: number) => {
      const id = `p${k}:${name}`
      m.addBlock({ id, of: 'rule', shape: 'circle', fields: [{ key: 'v', value: name }] })
      g.s.at![id] = [x, y]
    }
    at(p.lhs, Math.max(0, (kids.length - 1) / 2), 0)
    kids.forEach((x, i) => at(x.name, i, 1))
    on = k
  }
  const first = judged[0].prod
  place(s.prods.indexOf(first))
  m.step(first.text, 'The parent is on top, its children below in their order. For each rule, draw an arrow from what it reads to what it sets.')
  let [S, L] = [true, true]
  for (const j of judged) {
    const k = s.prods.indexOf(j.prod)
    if (k !== on) place(k)
    for (const l of Object.keys(m.links)) m.unlink(l)
    m.calm(false)
    const { stmt } = j
    const id = (who: string) => `p${k}:${who}`
    const target = stmt.k === 'set' ? stmt.to.who : j.prod.lhs
    const reads = [...new Set(stmtRefs(stmt).map((r) => r.who))]
    for (const r of reads) if (r !== target) m.link(`${r}>${target}`, id(r), id(target), { tone: j.bad?.ref.who === r ? 'error' : 'active' })
    m.mark(id(target), j.bad && !reads.some((r) => r !== target && r === j.bad!.ref.who) ? 'error' : 'current')
    S &&= j.s
    L &&= j.l
    const row = table.add([stmt.text, j.s ? 'S, L' : j.l ? 'L' : '✗'])
    table.mark(row, j.l ? 'done' : 'error', 'Fits')
    const call = stmt.k !== 'set'
    m.step(
      stmt.text.slice(0, 60),
      call
        ? 'This only uses values at the end of the rule. It sets no attribute, so it breaks neither class.'
        : j.s
          ? `It sets ${stmt.to.who}, the parent: a synthesized attribute. That is allowed in both classes.`
          : j.l
            ? `It sets ${stmt.to.who}, a child: an inherited attribute, so S is lost. It reads only ${reads.length ? `${reads.join(' and ')}, known before ${stmt.to.who} is entered` : 'a constant'}, so L holds.`
            : `It sets ${stmt.to.who}, a child, so S is lost. ${j.bad!.why}, so L is lost too.`,
    )
  }
  // The last production once more, with all its arrows.
  for (const j of judged)
    if (s.prods.indexOf(j.prod) === on && j.stmt.k === 'set')
      for (const r of stmtRefs(j.stmt)) {
        const a: string = r.who
        const b: string = j.stmt.to.who
        const link: string = `${a}>${b}`
        if (a !== b && m.links[link]?.tone !== 'error') m.link(link, `p${on}:${a}`, `p${on}:${b}`, { tone: j.bad?.ref === r || (j.bad && j.bad.ref.who === a) ? 'error' : 'base' })
      }
  m.calm(false)
  const name = S ? 'S-attributed and L-attributed' : L ? 'L-attributed, not S-attributed' : 'neither S- nor L-attributed'
  m.step('Verdict', S ? 'Every rule sets the parent, so the definition is S-attributed. Then it is L-attributed as well.' : L ? 'Some rule sets a child, so it is not S-attributed. No rule reads anything that comes later, so it is L-attributed.' : 'One rule that breaks L is enough. It also sets a child, so S is lost as well.', { result: name })
  return m.done()
}

/* ---------------------------------------------------- the attributes of a tree */

/** L, L1, L2 … from the top: the names used in the graph. */
function namesOf(root: Node): Map<number, string> {
  const count = new Map<string, number>()
  const out = new Map<number, string>()
  let level = [root]
  while (level.length) {
    for (const n of level) {
      const k = count.get(n.sym) ?? 0
      count.set(n.sym, k + 1)
      out.set(n.id, n.prod ? `${n.sym}${k || ''}` : n.text!)
    }
    level = level.flatMap((n) => n.kids)
  }
  return out
}

export function dependLesson(lines: string[], input: string): Lesson {
  const s = readScheme(lines)
  const root = parse(s, input)
  // A token's own value is there from the start, so it is no node of the picture.
  const all = dependencies(root)
  const list = all.filter((x) => x.node.prod).map((x) => ({ ...x, needs: x.needs.filter((k) => all.find((y) => y.key === k)!.node.prod) }))
  if (list.length > 14) throw new Error('This input has too many attributes for one picture. Use a shorter one.')
  const name = namesOf(root)
  const depth = (n: Node): number => (n.up ? depth(n.up) + 1 : 0)
  const label = (key: string) => {
    const x = list.find((i) => i.key === key)!
    return `${name.get(x.node.id)}.${x.attr}`
  }
  const m = motion({ id: 'depend', eyebrow: 'Translation', title: 'The dependency graph', code: { lang: 'Rules', lines: s.lines } })
  // One row for each level of the tree; within it the order of the tree, a value from above before a value from below.
  const spot = new Map(every(root).map((n, i) => [n.id, i]))
  const isDown = (k: string) => list.find((i) => i.key === k)!.by?.node.id !== list.find((i) => i.key === k)!.node.id
  const rows = new Map<number, string[]>()
  for (const x of [...list].sort((a, b) => spot.get(a.node.id)! - spot.get(b.node.id)! || Number(isDown(b.key)) - Number(isDown(a.key)))) rows.set(depth(x.node), [...(rows.get(depth(x.node)) ?? []), x.key])
  const levels = [...rows.keys()].sort((a, b) => a - b)
  const wide = Math.max(...[...rows.values()].map((r) => r.length))
  const at: Record<string, [number, number]> = {}
  levels.forEach((l, y) => rows.get(l)!.forEach((k, i) => (at[k] = [i + (wide - rows.get(l)!.length) / 2, y])))
  const g = m.graph('g', {}, [], { directed: true })
  g.s.dense = true
  for (const [k, p] of Object.entries(at)) {
    m.addBlock({ id: k, of: 'g', shape: 'circle', group: 'valued', fields: [{ key: 'v', value: label(k) }] })
    g.s.at![k] = p
  }
  m.step('The attributes of this tree', 'One node for each attribute, on the level of its tree node. No arrows yet.')
  for (const x of list) for (const k of x.needs) m.link(`${k}>${x.key}`, k, x.key)
  m.step('What waits for what', 'An arrow goes from an attribute to one that is worked out from it. Any order that follows all arrows is right.')
  const { order: seq, stuck } = order(list)
  const done = new Set<string>()
  const value = new Map<string, Value>()
  seq.forEach((k, i) => {
    const x = list.find((e) => e.key === k)!
    const ready = list.filter((e) => !done.has(e.key) && e.needs.every((n) => done.has(n))).map((e) => label(e.key))
    m.calm(false)
    for (const d of done) m.mark(d, 'visited')
    for (const l of Object.values(m.links)) l.tone = l.to === k ? 'active' : 'base'
    m.mark(k, 'current')
    value.set(k, x.by ? evaluate(x.by.stmt.expr, (r) => value.get(instKey(named(x.by!.node, r.who), r.attr)) ?? named(x.by!.node, r.who).at[r.attr], new Map()) : (x.node.at[x.attr] ?? '?'))
    m.block(k).under = show(value.get(k)!)
    done.add(k)
    m.step(`${i + 1}. ${label(k)} = ${show(value.get(k)!)}`.slice(0, 60), `${x.by ? `${x.by.stmt.text}.` : 'It is given.'} ${ready.length > 1 ? `Ready at this moment: ${ready.join(', ')}. Any of them may go first.` : 'It is the only one that is ready.'}`.slice(0, 260))
  })
  m.calm(false)
  for (const l of Object.values(m.links)) l.tone = 'base'
  if (stuck.length) {
    for (const k of stuck) m.mark(k, 'error')
    m.step('A circle', `${stuck.map(label).join(', ')} wait for each other, so none can be first. No order exists and the rules cannot be carried out.`.slice(0, 260), { result: 'no evaluation order' })
  } else {
    const n = countOrders(list)
    m.step('All done', n === 1 ? 'Only one order was possible: the arrows form one chain.' : `No arrow points back. ${n} different orders follow the arrows, and all give the same values.`, { result: `${n} evaluation order${n === 1 ? '' : 's'}` })
  }
  return m.done()
}

/** A graph given by its arrows: how many orders follow them? */
export function orderLesson(d: { nodes: Record<string, [number, number]>; arrows: [string, string][] }): Lesson {
  const list = Object.keys(d.nodes).map((key) => ({ key, needs: d.arrows.filter((a) => a[1] === key).map((a) => a[0]) }))
  const m = motion({ id: 'orders', eyebrow: 'Translation', title: 'Evaluation orders' })
  const g = m.graph('g', d.nodes, d.arrows.map(([a, b]) => [a, b]), { directed: true })
  m.step('Who waits for whom', 'An arrow a → b says: a must be known before b.')
  const { order: seq, stuck } = order(list)
  const done: string[] = []
  for (const k of seq) {
    const ready = list.filter((e) => !done.includes(e.key) && e.needs.every((n) => done.includes(n))).map((e) => e.key)
    m.calm(false)
    for (const x of done) m.mark(x, 'visited')
    m.mark(k, 'current')
    for (const [a, b] of d.arrows) g.markEdge(a, b, b === k ? 'active' : null)
    done.push(k)
    g.setLabel(k, String(done.length))
    m.step(`Take ${k}`, ready.length > 1 ? `Ready: ${ready.join(', ')}. This is a real choice, and each choice gives other orders.` : `Only ${k} is ready, so there is no choice here.`)
  }
  m.calm(false)
  for (const [a, b] of d.arrows) g.markEdge(a, b, null)
  if (stuck.length) {
    m.mark(stuck, 'error')
    m.step('A circle', `${stuck.join(', ')} wait for each other. None of them can be first.`, { result: 'no order' })
  } else {
    const n = countOrders(list)
    m.step('Count the orders', n === 1 ? 'There was never a choice, so there is one order.' : `Count the orders of the choices: ${n} orders follow all the arrows.`, { result: `${n} order${n === 1 ? '' : 's'}` })
  }
  return m.done()
}
