/*
  Nexora Motion, compiler, chapter 7: a scheme carried out on a parse tree
  (values rise, types go across, actions print, names enter the symbol table),
  and the same work done on a parser's stack.
*/
import { motion, type ArrayApi, type TableApi } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { parseTree } from '../draw.ts'
import { EPS } from '../grammar.ts'
import { endsOnly, every, instKey, named, parse, readScheme, show, stmtRefs, walk, type Event, type Node, type Scheme, type Value } from './scheme.ts'

export interface RunData {
  scheme: string[]
  /** Attributes written under a node, in this order. None: only the actions matter. */
  show?: string[]
  /** Draw the actions inside a rule as square leaves of the tree. */
  leaves?: boolean
  /** Reductions of a bottom-up parser: the stack is shown, and every rule is named. */
  parser?: boolean
  /** Types of names that are declared elsewhere. */
  names?: Record<string, string>
  /** An attribute shown as a sentence beside the tree (it is too long to stand under a node). */
  tell?: string
  /** Leave the rules out: the lesson has them just above. */
  plain?: boolean
  output?: string
}

const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
const under = (n: Node, attrs: string[]) => attrs.filter((a) => a in n.at).map((a) => show(n.at[a])).join(' · ') || undefined

/** The tree on the stage; the ids are those of the nodes. */
function plant(m: ReturnType<typeof motion>, root: Node) {
  const tree = parseTree(m, 'tree')
  tree.s.dense = true
  const id = (n: Node) => `n${n.id}`
  const put = (n: Node) => {
    m.block(tree.node(n.text ?? n.sym, id(n))).group = 'valued'
    n.kids.forEach((k, i) => {
      put(k)
      tree.attach(id(n), id(k), i)
    })
    if (n.prod && !n.kids.length) {
      tree.attach(id(n), tree.node(EPS, `${id(n)}e`), 0)
      m.block(`${id(n)}e`).group = 'valued'
    }
  }
  put(root)
  tree.setRoot(id(root))
  return { tree, id }
}

/** What a parser's stack holds just after n is reduced. */
function stackAfter(n: Node): string {
  const out = [n.sym]
  for (let x = n; x.up; x = x.up) out.unshift(...x.up.kids.slice(0, x.up.kids.indexOf(x)).map((k) => k.text ?? k.sym))
  return out.join(' ')
}

export function runLesson(d: RunData, input: string): Lesson {
  const s = readScheme(d.scheme)
  const root = parse(s, input)
  if (d.parser && !endsOnly(s)) throw new Error('A bottom-up parser runs an action when it reduces, so write every action at the end of its rule.')
  const names = new Map(Object.entries(d.names ?? {}))
  const shown = d.show ?? []
  const todo = walk(root, names)
  const values = new Map(every(root).map((n) => [n.id, { ...n.at }]))
  // Drawn from the finished tree, so the values are taken off again and put back one at a time.
  const known = new Map<number, Record<string, Value>>(every(root).map((n) => [n.id, n.prod ? {} : values.get(n.id)!]))
  const m = motion({ id: 'attributes', eyebrow: 'Translation', title: 'Attributes on a parse tree', code: d.plain ? undefined : { lang: 'Rules', lines: s.lines } })
  const { tree, id } = plant(m, root)
  const prints = s.prods.some((p) => p.acts.some((a) => a.stmt.k === 'print'))
  const adds = s.prods.some((p) => p.acts.some((a) => a.stmt.k === 'add'))
  const out: ArrayApi | null = prints ? m.array('out', [], { title: d.output ?? 'Output', index: false }) : null
  if (out) out.s.dense = true
  const table: TableApi | null = adds ? m.table('names', ['Name', 'Type'], [], { title: 'Symbol table' }) : null
  const written: string[] = []
  const label = (n: Node) => {
    m.block(id(n)).under = under({ ...n, at: known.get(n.id)! }, shown)
  }

  // Actions inside a rule become leaves: the parse tree with its actions.
  const squares = new Map<string, string>()
  if (d.leaves)
    for (const n of every(root)) {
      const acts = (n.prod?.acts ?? []).map((a, i) => ({ ...a, i })).filter((a) => a.stmt.k === 'print')
      if (!acts.length) continue
      const kids = n.kids.map(id)
      if (!kids.length) kids.push(`${id(n)}e`)
      for (const a of [...acts].reverse()) {
        const ev = todo.find((t): t is { event: Event } => 'event' in t && t.event.node === n && t.event.stmt === a.stmt)!.event
        const b = `${id(n)}a${a.i}`
        m.addBlock({ id: b, of: 'tree', shape: 'cell', fields: [{ key: 'v', value: ev.out! }], tone: 'muted' })
        tree.s.children![b] = []
        kids.splice(n.kids.length ? a.at : 1, 0, b)
        squares.set(`${n.id} ${a.i}`, b)
      }
      tree.s.children![id(n)] = kids
    }
  if (d.parser) for (const n of every(root)) if (n.prod) m.mark(id(n), 'muted')

  const start = d.parser
    ? 'A bottom-up parser builds this tree from the leaves. It runs the action of a rule at the moment it reduces by that rule.'
    : d.leaves
      ? 'Every action is a square leaf, at the place where it is written. Walk the tree from the first leaf to the last and carry out each square.'
      : endsOnly(s)
        ? `This is the parse tree. Every value is made from the values below it, so the work starts at the leaves.`
        : 'This is the parse tree. A child may take values from its parent and from the brothers before it, so walk down and across, then up.'
  m.step('The parse tree', start)

  let copy: { from: Node; via: string[]; line: number; last: Node } | null = null
  const line = (n: Node) => ({ line: n.prod!.line })
  const flush = () => {
    if (!copy) return
    const { via, last } = copy
    m.calm(false)
    m.mark(id(last), 'current')
    const value = m.block(id(last)).under ?? ''
    m.step(`${last.sym} gets ${value}`.slice(0, 60), via.length > 1 ? `${via.join(', then ')}. Each of these rules only hands the value on.` : last.kids[0].prod ? `${via[0]}: this rule only hands the value on.` : `${via[0]}: the value comes from the token.`, { line: copy.line })
    copy = null
  }
  /** A rule with one symbol that passes the shown values on, or reads a token. */
  const isCopy = (n: Node, evs: Event[]) => shown.length > 0 && n.kids.length === 1 && evs.length > 0 && evs.every((e) => e.stmt.k === 'set' && e.to === n && ((e.stmt.expr.k === 'ref' && e.reads[0].node === n.kids[0]) || (!n.kids[0].prod && e.stmt.expr.k === 'lit' && show(e.value!) === n.kids[0].text)))

  const put = (e: Event) => {
    if (e.stmt.k === 'set') {
      known.get(e.to!.id)![e.stmt.to.attr] = e.value!
      label(e.to!)
      if (d.tell && e.stmt.to.attr === d.tell) m.set({ [`${e.to!.sym}.${d.tell}`]: show(e.value!) })
    }
    if (e.stmt.k === 'print' && e.out) {
      const words = e.out.split(' ')
      for (const w of words) {
        out!.s.order!.push(out!.make(w))
        written.push(w)
      }
      m.mark(out!.at(out!.length - 1), 'done')
    }
    if (e.stmt.k === 'add') {
      const [list, type] = [e.out!.split(' ').slice(0, -1), e.out!.split(' ').at(-1)!]
      for (const x of list) table!.mark(table!.add([x, type]), 'done')
    }
  }
  const say = (e: Event): string => {
    if (e.stmt.k === 'print') return `It prints ${e.out || 'nothing'}.`
    if (e.stmt.k === 'add') {
      const names = e.out!.split(' ').slice(0, -1)
      return `${names.join(' and ')} ${names.length > 1 ? 'enter' : 'enters'} the symbol table as ${e.out!.split(' ').at(-1)}.`
    }
    const plain = e.stmt.text.replace(/\s*=\s*/, ' = ')
    const [left, right] = [plain.slice(0, plain.indexOf(' = ')), plain.slice(plain.indexOf(' = ') + 3)]
    const v = show(e.value!)
    return right === v ? `${left} = ${v}.` : e.sum === v ? `${left} = ${right} = ${v}.` : `${left} = ${right}, so ${e.sum} = ${v}.`
  }

  let held: Event[] = []
  const step = (n: Node, evs: Event[], reduced: boolean) => {
    if (reduced && isCopy(n, evs)) {
      if (copy && copy.last !== n.kids[0]) flush()
      evs.forEach(put)
      copy = { from: copy?.from ?? n.kids[0], via: [...(copy?.via ?? []), n.prod!.text], line: n.prod!.line, last: n }
      return
    }
    flush()
    m.calm(false)
    if (out) for (const b of out.s.order!) m.mark(b!, null)
    if (d.parser) for (const x of every(root)) if (x.prod) m.mark(id(x), seen.has(x.id) || x === n ? 'visited' : 'muted')
    const to = evs.find((e) => e.to)?.to ?? n
    const from = [...new Set(evs.flatMap((e) => e.reads.map((r) => r.node)))].filter((x) => x !== to)
    if (from.length <= 2 && !d.parser) for (const x of from) m.mark(id(x), 'compared')
    evs.forEach(put)
    m.mark(id(to), evs.some((e) => e.value === 'error') ? 'error' : 'current')
    const sq = d.leaves && evs.length === 1 && evs[0].stmt.k === 'print' ? squares.get(`${n.id} ${n.prod!.acts.findIndex((a) => a.stmt === evs[0].stmt)}`) : undefined
    if (sq) {
      m.calm(false)
      m.mark(sq, 'current')
    }
    for (const [k, b] of squares) if (b !== sq && !ran.has(k)) m.mark(b, 'muted')
    if (sq) ran.add([...squares].find((x) => x[1] === sq)![0])
    if (d.parser) m.set({ stack: stackAfter(n) })
    const text = evs.length ? evs.map(say).join(' ') : 'This rule has no action, so nothing happens.'
    const title = sq ? `Print ${evs[0].out}` : d.parser || reduced ? `${d.parser ? 'Reduce by' : 'Use'} ${n.prod!.text}` : evs[0].stmt.k === 'set' ? `${evs[0].to!.sym} gets ${show(evs[0].value!)}` : cap(evs[0].stmt.text)
    const place = sq ? `The walk reaches this square inside ${n.prod!.text}. ` : ''
    m.step(title.slice(0, 60), (place + text).slice(0, 260), line(n))
  }
  const seen = new Set<number>()
  const ran = new Set<string>()
  for (const t of todo) {
    if ('event' in t) {
      const e = t.event
      const inside = e.at < e.node.prod!.rhs.length
      if (d.leaves && e.stmt.k === 'print') step(e.node, [e], false)
      else if (inside) step(e.node, [e], false)
      else held.push(e)
      continue
    }
    const n = t.visit
    const evs = held.filter((e) => e.node === n)
    held = held.filter((e) => e.node !== n)
    seen.add(n.id)
    if (evs.length || d.parser) step(n, evs, true)
  }
  flush()
  m.calm(false)
  if (d.parser) for (const x of every(root)) if (x.prod) m.mark(id(x), 'visited')
  if (out) for (const b of out.s.order!) m.mark(b!, null)
  const mistakes = every(root).filter((n) => Object.values(n.at).includes('error'))
  for (const n of mistakes) if (n.kids.every((k) => !Object.values(k.at).includes('error'))) m.mark(id(n), 'error')
  const end = [
    shown.length ? `${s.start}.${shown[0]} = ${root.at[shown[0]] === undefined ? '' : show(root.at[shown[0]])}` : '',
    d.tell && d.tell in root.at ? `${s.start}.${d.tell} = ${show(root.at[d.tell])}` : '',
    out ? `Printed: ${written.join(' ')}` : '',
    table ? `The symbol table holds ${[...names.keys()].filter((x) => !(x in (d.names ?? {}))).join(', ')}` : '',
  ].filter((x) => x && !x.endsWith('= '))
  if (mistakes.length) m.step('Refused', 'One part has the type error. Every rule above it passes the error on, so the whole input is refused.', { result: 'type error' })
  else m.step('The result', end.length > 1 ? `${end.slice(1).join('. ')}.`.slice(0, 260) : 'Nothing is left to do.', { result: end[0]?.slice(0, 80) })
  return m.done()
}

/* --------------------------------------------------------- values on a stack */

export interface StackData {
  scheme: string[]
  show: string
}
/** The shift-reduce parser with a value beside every symbol. An inherited value is not stored: it is read below. */
export function stackLesson(d: StackData, input: string): Lesson {
  const s: Scheme = readScheme(d.scheme)
  const root = parse(s, input)
  walk(root, new Map())
  const m = motion({ id: 'value-stack', eyebrow: 'Translation', title: 'Values on the parser stack', code: { lang: 'Rules', lines: s.lines } })
  const leaves = every(root).filter((n) => !n.prod)
  const inp = m.array('input', [...leaves.map((n) => n.text!), '$'], { title: 'Input', index: false })
  inp.s.dense = true
  const table = m.table('stack', ['Stack', 'Value'], [], { title: 'Stack, top first' })
  const names: TableApi | null = s.prods.some((p) => p.acts.some((a) => a.stmt.k === 'add')) ? m.table('names', ['Name', 'Type'], [], { title: 'Symbol table' }) : null
  const stack: { n: Node; row: string }[] = []
  let read = 0
  const push = (n: Node) => {
    const v = n.prod ? n.at[d.show] : /^(\d|[a-z]\w*$)/i.test(n.text!) && ['id', 'num'].includes(n.sym) ? n.text! : undefined
    // An attribute that comes from above is not on the stack.
    const own = n.prod ? n.prod.acts.some((a) => a.stmt.k === 'set' && a.stmt.to.who === n.prod!.lhs && a.stmt.to.attr === d.show) : true
    const row = table.add([n.text ?? n.sym, own && v !== undefined ? show(v) : ''], 0)
    stack.unshift({ n, row })
    return row
  }
  const seen = () => {
    m.calm(false)
    leaves.forEach((_, i) => i < read && m.mark(inp.at(i), 'visited'))
  }
  // Where an attribute really is: follow the rules that hand it on until a value on the stack makes it.
  const source = (n: Node, attr: string): Node | null => {
    const set = n.up?.prod?.acts.find((a) => a.stmt.k === 'set' && a.stmt.to.attr === attr && named(n.up!, a.stmt.to.who) === n)?.stmt
    if (!set || set.k !== 'set') return n
    if (set.expr.k !== 'ref') return null
    return source(named(n.up!, set.expr.ref.who), set.expr.ref.attr)
  }
  m.point('next', inp.at(0))
  m.step('Two columns', 'Each symbol on the stack has its value beside it. A rule reads the values of its right side at the top, then leaves one symbol with one value.')
  const go = (n: Node) => {
    if (!n.prod) {
      seen()
      const row = push(n)
      table.mark(row, 'current')
      m.mark(inp.at(read), 'visited')
      m.point('next', inp.at(++read))
      m.step(`Shift ${n.text}`, n.sym === 'id' || n.sym === 'num' ? `${n.text} goes on the stack, with its own text as the value.` : `${n.text} goes on the stack. It carries no value.`)
      return
    }
    n.kids.forEach(go)
    seen()
    const said: string[] = []
    let deep: string | null = null
    for (const { stmt } of n.prod.acts) {
      if (stmt.k === 'set' && stmt.to.who !== n.prod.lhs) continue
      for (const r of stmtRefs(stmt)) {
        const x = named(n, r.who)
        const from = source(x, r.attr)
        const at = from ? stack.findIndex((e) => e.n === from) : -1
        if (at < 0) throw new Error(`${r.who}.${r.attr} is not on the stack at a known place. The rule needs a marker.`)
        if (from !== x) {
          deep = stack[at].row
          said.push(`${r.who}.${r.attr} is not stored: it lies ${at} below the top, beside ${from!.sym}.`)
        }
      }
      if (stmt.k === 'set') said.push(`${stmt.text}: the new value is ${show(n.at[stmt.to.attr])}.`)
      if (stmt.k === 'add') {
        const get = (k: number) => (stmt.of[k].k === 'ref' ? show(named(n, stmt.of[k].ref.who).at[stmt.of[k].ref.attr]) : '')
        for (const x of get(0).split(' ')) names!.mark(names!.add([x, get(1)]), 'done')
        said.push(`${get(0)} enters the symbol table as ${get(1)}.`)
      }
    }
    if (deep) {
      // Show where the value lies before the right side leaves the stack.
      table.mark(deep, 'current')
      m.step(`Look below for ${n.prod.text}`.slice(0, 60), said.filter((t) => t.includes('below')).join(' '), { line: n.prod.line })
      seen()
    }
    for (const _ of n.kids) table.remove(stack.shift()!.row)
    table.mark(push(n), 'current')
    m.step(`Reduce by ${n.prod.text}`.slice(0, 60), said.filter((t) => !t.includes('below')).join(' ').slice(0, 260) || (n.kids.length ? `${n.kids.length === 1 ? 'One symbol leaves' : `${n.kids.length} symbols leave`} the stack and ${n.sym} takes their place.` : `Nothing leaves the stack, and ${n.sym} is put on top.`), { line: n.prod.line })
  }
  go(root)
  return m.done()
}

export { instKey }
