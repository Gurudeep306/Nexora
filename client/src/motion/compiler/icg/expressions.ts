/* Nexora Motion, compiler, chapter 8: pictures of one expression (its forms, its tree, its postfix, its lines, its tables). */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { parseTree } from '../draw.ts'
import { label, many, flush, small, syntaxTree } from './draw.ts'
import { dag, fromPostfix, infix, isLeaf, leaves, NAMEOF as word, operators, parse, postfix, prefix, shunt, tac, tokens, triples, USUAL, type Node, type Strength } from './lang.ts'

/** One expression in one of the forms, and whether the program can be read back from it. */
export function form(text: string, kind: string): Lesson {
  const root = parse(text)
  if (leaves(root).length > 7) throw new Error('Use at most 7 operands.')
  const m = motion({ id: `form-${kind}`, eyebrow: 'Intermediate forms', title: infix(root) })
  const back = (how: string) => m.step('Can the program be read back?', `${how} It gives ${infix(root)}, so this form is the program written in another way.`, { result: 'an intermediate form' })
  if (kind === 'tree') {
    const { tree, at } = syntaxTree(m, 'tree', root)
    m.step('Operators over operands', 'Each operator is a node and its operands hang under it. Brackets are gone: the shape holds the order.')
    m.mark([tree.root!], 'active')
    m.step('The last operation is the root', `${label(root)} is done last, when everything under it is known.`)
    m.calm()
    m.mark([...at.values()], 'done')
    back('Walk the tree and write each operator between its children.')
  } else if (kind === 'dag') {
    const d = dag(root)
    const g = graphOf(m, d)
    const twice = d.nodes.map((_, i) => i).filter((i) => d.nodes.reduce((s, n) => s + n.kids.filter((k) => k === i).length, 0) > 1)
    m.step('A tree that shares', `Equal parts are kept once. The tree has ${many(leaves(root).length + operators(root), 'node')}, this graph has ${d.nodes.length}.`)
    const shared = twice.filter((i) => d.nodes[i].kids.length).at(-1) ?? twice.at(-1)
    if (shared !== undefined) {
      m.mark(g(shared), 'active')
      m.step('One node, two users', `${d.nodes[shared].label} is used from two places, so it has two arrows coming in and is worked out once.`)
      m.calm()
    }
    m.mark(d.nodes.map((_, i) => g(i)), 'done')
    back('Follow the arrows from the root.')
  } else if (kind === 'postfix') {
    const out = postfix(root)
    const a = m.array('postfix', out.map(word), { title: 'Postfix', index: false })
    a.s.fitted = true
    m.step('Operands first, then the operator', 'No brackets and no rules of strength are needed: the place of each operator says what it works on.')
    const first = out.findIndex((x) => x in USUAL || x === 'uminus' || x === 'not')
    if (first > 0) {
      m.mark(a.at(first), 'active')
      m.step(`The first operator is ${word(out[first])}`, 'It works on the values directly before it.')
      m.calm()
    }
    a.mark(out.map((_, i) => i), 'done')
    back('Each operator takes the last values made.')
  } else if (kind === 'code') {
    const { lines } = tac(root)
    const t = small(m, 'code', ['three-address code'], flush(lines.map((l) => l.text)).map((x) => [x]))
    m.step('One operator in each line', `${many(operators(root), 'operator')}, so ${many(lines.length, 'line')}. A temporary holds each result until it is read.`)
    m.mark(t.ids().map((r) => t.cell(r, 0)), 'done')
    back('Put the right side of each temporary in its place.')
  } else {
    const all = [...new Set(leaves(root))]
    const t = small(m, 'symbols', ['name', 'type'], all.map((x) => [x, /^\d/.test(x) ? 'constant' : 'int']))
    m.step('Facts about names', 'The symbol table says what each name is: its type, its scope, its place in memory.')
    m.mark(t.ids().flatMap((r) => [t.cell(r, 0), t.cell(r, 1)]), 'warn')
    m.step('Can the program be read back?', `No. ${all.join(', ')} are here, but no operator and no order. Any other statement with these names has the same table.`, { result: 'not an intermediate form' })
  }
  return m.done()
}

/** Places a DAG in levels; gives the block of node i. */
function graphOf(m: ReturnType<typeof motion>, d: ReturnType<typeof dag>) {
  const level: number[] = []
  d.nodes.forEach((n, i) => (level[i] = n.kids.length ? 1 + Math.max(...n.kids.map((k) => level[k])) : 0))
  const top = Math.max(...level)
  const x: number[] = []
  let leaf = 0
  for (let l = 0; l <= top; l++) {
    const here = d.nodes.map((_, i) => i).filter((i) => level[i] === l)
    for (const i of here) x[i] = l ? d.nodes[i].kids.reduce((s, k) => s + x[k], 0) / d.nodes[i].kids.length : leaf++
    here.sort((a, b) => x[a] - x[b])
    for (let k = 1; k < here.length; k++) x[here[k]] = Math.max(x[here[k]], x[here[k - 1]] + 1)
  }
  const g = m.graph('dag', {}, [], { title: 'DAG', directed: true })
  const id = (i: number) => `d${i}`
  d.nodes.forEach((n, i) => {
    g.node(id(i), [x[i], top - level[i]])
    m.block(id(i)).fields[0].value = word(n.label)
  })
  d.nodes.forEach((n, i) => [...new Set(n.kids)].forEach((k) => g.edge(id(i), id(k), n.kids.filter((z) => z === k).length > 1 ? '2' : undefined)))
  return id
}

/* ------------------------------------------------------------ parse tree to syntax tree */

interface Tree {
  s: string
  kids: Tree[]
}
/** The parse tree with E → E + T | T, T → T * F | F, F → ( E ) | - F | name. */
function parsed(text: string): Tree {
  const t = tokens(text)
  let i = 0
  const T = (s: string, ...kids: Tree[]): Tree => ({ s, kids })
  const chain = (v: string, ops: string[], sub: () => Tree): Tree => {
    let a = T(v, sub())
    while (ops.includes(t[i])) {
      const o = t[i++]
      a = T(v, a, T(o), sub())
    }
    return a
  }
  const E = (): Tree => chain('E', ['+', '-'], () => chain('T', ['*', '/'], F))
  const F = (): Tree => {
    const x = t[i++]
    if (x === '(') {
      const e = E()
      if (t[i++] !== ')') throw new Error('A bracket is not closed.')
      return T('F', T('('), e, T(')'))
    }
    if (x === '-') return T('F', T('-'), F())
    if (!x || !/^\w+$/.test(x)) throw new Error(x ? `An operand should stand where “${x}” is.` : 'An operand is missing at the end.')
    return T('F', T(x))
  }
  const e = E()
  if (i < t.length) throw new Error(`“${t[i]}” cannot stand here. Use + - * / and brackets.`)
  return e
}

export function shed(text: string): Lesson {
  const root = parsed(text)
  const size = (t: Tree): number => (t.kids.length ? t.kids.reduce((s, k) => s + size(k), 0) : 1)
  if (size(root) > 9) throw new Error('Use at most 9 tokens.')
  const m = motion({ id: 'shed', eyebrow: 'Syntax tree', title: 'From parse tree to syntax tree' })
  const tree = parseTree(m, 'tree', 'Tree')
  tree.s.tight = true
  interface Live {
    id: string
    s: string
    kids: Live[]
  }
  const make = (t: Tree): Live => {
    const id = tree.node(t.s)
    const kids = t.kids.map(make)
    kids.forEach((k, i) => tree.attach(id, k.id, i))
    return { id, s: t.s, kids }
  }
  let live = make(root)
  tree.setRoot(live.id)
  const all = (n: Live): Live[] => [n, ...n.kids.flatMap(all)]
  const link = (n: Live) => {
    tree.s.children![n.id] = n.kids.map((k) => k.id)
    n.kids.forEach(link)
  }
  const before = all(live).length
  m.step('The parse tree', `Every rule that was used is here: ${before} nodes for ${many(tokens(text).length, 'token')}.`)
  const brackets = all(live).filter((n) => n.s === '(' || n.s === ')')
  if (brackets.length) {
    m.mark(brackets.map((b) => b.id), 'active')
    m.step('Brackets have done their work', 'They decided what goes under what. The tree has that shape now, so they are not needed.')
    const cut = (n: Live) => {
      n.kids = n.kids.filter((k) => !brackets.includes(k))
      n.kids.forEach(cut)
    }
    cut(live)
    brackets.forEach((b) => tree.remove(b.id))
    link(live)
  }
  const ups = all(live).filter((n) => n.kids.some((k) => '+-*/'.includes(k.s)))
  for (const n of ups) {
    const o = n.kids.find((k) => '+-*/'.includes(k.s))!
    n.s = n.kids.length === 2 ? '−' : o.s
    n.kids = n.kids.filter((k) => k !== o)
    tree.remove(o.id)
    tree.setValue(n.id, n.s)
  }
  link(live)
  if (ups.length) {
    m.calm()
    m.mark(ups.map((u) => u.id), 'done')
    m.step('Each operator moves up', 'The operator takes the place of its variable, and its operands stay under it.')
  }
  const chain = (n: Live): Live => {
    while (n.kids.length === 1 && 'ETF'.includes(n.s)) {
      const k = n.kids[0]
      n.kids = []
      tree.s.children![n.id] = []
      tree.remove(n.id)
      n = k
    }
    n.kids = n.kids.map(chain)
    return n
  }
  const gone = all(live).filter((n) => n.kids.length === 1 && 'ETF'.includes(n.s))
  if (gone.length) {
    m.calm(false)
    m.mark(gone.map((g) => g.id), 'muted')
    m.step('Chains say nothing', `${many(gone.length, 'variable')} with one single child only pass${gone.length === 1 ? 'es' : ''} it on. Take them out.`)
  }
  live = chain(live)
  tree.setRoot(live.id)
  link(live)
  m.calm(false)
  m.mark(all(live).filter((n) => n.kids.length).map((n) => n.id), 'done')
  m.step('The syntax tree', `${many(all(live).length, 'node')} instead of ${before}: one for each operator and one for each operand.`)
  return m.done()
}

/* ------------------------------------------------------------ postfix */

/** Operators wait on a stack, operands go straight out. */
export function toPostfix(text: string, strength: Strength = USUAL): Lesson {
  const root = parse(text, strength)
  if (root.op === '=') throw new Error('Leave the = out: write an expression.')
  if (!leaves(root).every(Boolean) || /[[,]/.test(text)) throw new Error('Use names, operators and brackets only.')
  const t = tokens(text)
  if (t.length > 13) throw new Error('Use at most 13 tokens.')
  const m = motion({ id: 'to-postfix', eyebrow: 'Postfix', title: 'Infix to postfix with one stack' })
  const input = m.array('input', t, { title: 'Infix', index: false })
  input.s.dense = true
  const stack = m.stack('stack', [], { title: 'Operators that wait' })
  const out = m.array('out', [], { title: 'Postfix', index: false })
  out.s.dense = true
  // The place of every token of the answer is kept from the start, so nothing moves aside.
  const size = postfix(root).length
  out.s.order = Array.from({ length: size }, () => null)
  m.step('Two rules', 'An operand goes straight out. An operator waits until the next one is not stronger.')
  let written = 0
  shunt(text, strength).forEach((r, i) => {
    m.calm()
    if (i) input.mark(i - 1, 'muted')
    for (const p of r.popped) {
      stack.pop()
      out.set(written++, word(p))
      m.mark(out.at(written - 1), 'active')
    }
    if (r.did === 'end') {
      input.mark(t.map((_, k) => k), 'muted')
      m.step('The input is over', r.popped.length ? 'Everything that still waits comes out, the top one first.' : 'Nothing waits any more.', { result: r.out.map(word).join(' ') })
      return
    }
    m.mark(input.at(i), 'focus')
    const same = r.popped.length ? strength[r.popped[r.popped.length - 1]]?.[0] === strength[r.token]?.[0] : false
    if (r.did === 'out') {
      out.set(written++, r.token)
      m.mark(out.at(written - 1), 'active')
      m.step(`${r.token} goes out`, 'Operands keep their order. That is why they never wait.')
    } else if (r.did === 'open') {
      stack.push('(')
      m.step('( waits', 'It is a wall: operators below it stay until the bracket is closed.')
    } else if (r.did === 'close') {
      stack.pop()
      m.step(') empties the bracket', `${r.popped.length ? `${r.popped.map(word).join(' ')} come${r.popped.length === 1 ? 's' : ''} out.` : 'Nothing waited inside.'} Both brackets disappear.`)
    } else {
      const top = r.stack.at(-2)
      stack.push(word(r.token))
      m.step(
        `${word(r.token)} ${r.popped.length ? `sends out ${r.popped.map(word).join(' ')}` : 'waits'}`,
        r.popped.length
          ? same
            ? `The waiting ${word(r.popped.at(-1)!)} and the new ${word(r.token)} are equally strong, so the one in front is done first. Then the new ${word(r.token)} waits.`
            : `${r.popped.map(word).join(' and ')} ${r.popped.length > 1 ? 'are' : 'is'} stronger than ${word(r.token)}, so nothing can take the operands away. Then ${word(r.token)} waits.`
          : !top || top === '('
            ? `Nothing stronger is before it. ${word(r.token)} waits for its second operand.`
            : strength[top]?.[0] === strength[r.token]?.[0]
              ? `Another ${top} waits, but ${r.token} groups from the back. So the new one goes on top and is done first.`
              : `${word(r.token)} is stronger than ${word(top)}, so it will be done before it.`,
      )
    }
  })
  return m.done()
}

/** A postfix form is worked out with a stack: values, or the infix pieces when names are used. */
export function evaluate(text: string): Lesson {
  const t = text.trim().split(/\s+/).filter(Boolean)
  if (t.length > 13) throw new Error('Use at most 13 tokens.')
  const bad = t.find((x) => !(x in USUAL) && x !== 'minus' && x !== 'not' && !/^\w+$/.test(x))
  if (bad) throw new Error(`“${bad}” is not used here. Put a space between two tokens.`)
  const plain = t.map((x) => (x === 'minus' ? 'uminus' : x))
  const root = fromPostfix(plain)
  const numbers = leaves(root).every((x) => /^\d+$/.test(x))
  const m = motion({ id: 'evaluate', eyebrow: 'Postfix', title: numbers ? 'Work out a postfix form' : 'Read a postfix form' })
  const input = m.array('input', t, { title: 'Postfix', index: false })
  input.s.dense = true
  const stack = m.stack('stack', [], { title: 'Stack' })
  const at: Node[] = []
  const value = (n: Node): number => {
    if (isLeaf(n)) return Number(n.name)
    const [a, b] = n.kids.map(value)
    const v = n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : n.op === '/' ? a / b : n.op === '^' ? a ** b : n.op === 'uminus' ? -a : NaN
    if (!Number.isFinite(v)) throw new Error('Use + - * / ^ and minus with numbers, and do not divide by 0.')
    return Math.round(v * 100) / 100
  }
  const text2 = (n: Node) => (numbers ? String(value(n)) : infix(n))
  m.step('Read from the front', 'An operand goes on the stack. An operator takes its operands from the top and puts the result back.')
  plain.forEach((x, i) => {
    m.calm()
    if (i) input.mark(i - 1, 'muted')
    m.mark(input.at(i), 'focus')
    const n = x === 'uminus' || x === 'not' ? 1 : x in USUAL ? 2 : 0
    if (!n) {
      at.push({ op: '', name: x, kids: [] })
      m.mark(stack.push(x), 'active')
      m.step(`Push ${x}`, 'An operand waits for the operator that uses it.')
      return
    }
    const kids = at.splice(-n)
    const [a, b] = kids.map(text2)
    kids.forEach(() => stack.pop())
    const me: Node = { op: x, kids }
    at.push(me)
    m.mark(stack.push(text2(me)), 'active')
    m.step(n === 2 ? `${a} ${x} ${b}` : `${word(x)} ${a}`, n === 2 ? `The top, ${b}, is the second operand and the one below, ${a}, is the first.` : 'Only one operand is taken.')
  })
  m.calm()
  m.mark(stack.top!, 'done')
  m.step('One value is left', 'All operands are used, so the form was correct.', { result: text2(at[0]) })
  return m.done()
}

/** The tree walked once: each node is written before, between or after its children. */
export function walk(text: string, order: string): Lesson {
  const root = parse(text)
  if (leaves(root).length > 6) throw new Error('Use at most 6 operands.')
  const m = motion({ id: `walk-${order}`, eyebrow: 'Walks', title: order === 'postfix' ? 'Children first: postfix' : 'Node first: prefix' })
  const { at } = syntaxTree(m, 'tree', root)
  const out = m.array('out', [], { title: order === 'postfix' ? 'Postfix' : 'Prefix', index: false })
  out.s.dense = true
  const all = (n: Node): Node[] => (order === 'postfix' ? [...n.kids.flatMap(all), n] : [n, ...n.kids.flatMap(all)])
  const list = all(root)
  out.s.order = list.map(() => null)
  m.step('One walk around the tree', order === 'postfix' ? 'Write a node after everything under it.' : 'Write a node before everything under it.')
  list.forEach((n, i) => {
    m.calm()
    out.set(i, label(n))
    m.mark(at.get(n)!, 'active')
    m.step(`Write ${label(n)}`, isLeaf(n) ? 'A leaf has nothing under it, so it is written at once.' : order === 'postfix' ? 'Both sides under it are written, so now it is its turn.' : 'It comes before its operands.')
    m.mark(at.get(n)!, 'done')
  })
  m.step('Done', `The operands are in the same order as in ${infix(root)}. Only the operators have moved.`, { result: (order === 'postfix' ? postfix(root) : prefix(root)).map(word).join(' ') })
  return m.done()
}

/* ------------------------------------------------------------ three-address code */

/** The tree is walked and every operator writes one line. */
export function translate(text: string, reuse = false): Lesson {
  const root = parse(text)
  if (leaves(root).length > 8) throw new Error('Use at most 8 operands.')
  const { lines, temps } = tac(root, { reuse })
  const m = motion({ id: 'translate', eyebrow: 'Three-address code', title: infix(root) })
  const { at } = syntaxTree(m, 'tree', root)
  const code = small(m, 'code', ['code'])
  const text2 = flush(lines.map((l) => l.text))
  m.step('Children before parents', 'A line can be written only when the names of its operands are known. So start at the deepest operator.')
  const names = new Set<string>()
  for (const [i, l] of lines.entries()) {
    m.calm()
    const row = code.add([text2[i]])
    code.mark(row, 'active')
    const b = at.get(l.from)!
    m.mark(b, 'active')
    if (l.to && !isLeaf(l.from) && l.op !== '=') m.block(b).under = l.to
    const again = names.has(l.to)
    names.add(l.to)
    m.step(
      l.text,
      l.op === 'param'
        ? 'Each argument is worked out first and then handed over.'
        : l.op === 'call'
          ? `The function is called with ${many(Number(l.b), 'argument')}, and its result gets a name.`
          : l.op === '=' || l.op === '[]='
            ? 'The right side has a name now, so it can be stored.'
            : l.op === '=[]'
              ? 'Reading an element is an operation of its own, so it gets its own line and name.'
              : again
                ? `The old value of ${l.to} was just read for the last time, so its name can be used again.`
                : `${label(l.from)} has its operands. Its result gets the name ${l.to}, and the node now stands for ${l.to}.`,
    )
    if (l.op !== 'param') m.mark(b, 'done')
  }
  m.calm()
  m.step('Finished', reuse ? `Names were used again: ${many(temps, 'temporary').replace('temporarys', 'temporaries')} for ${many(operators(root), 'operator')}.` : `${many(operators(root), 'operator')}, ${temps === 1 ? '1 temporary' : `${temps} temporaries`}.${root.op === '=' ? ' The = adds one line but no temporary.' : ''}`, { result: many(lines.length, 'line') })
  return m.done()
}

/** Code for a machine with one register: LOAD, an operation, STORE for each operator. */
export function oneRegister(text: string, keep = false): Lesson {
  const root = parse(text)
  if (root.op !== '=' || !isLeaf(root.kids[0])) throw new Error('Write an assignment such as x = a + b.')
  if (leaves(root).length > 6) throw new Error('Use at most 5 operands.')
  const m = motion({ id: 'one-register', eyebrow: 'One register', title: infix(root) })
  const { at } = syntaxTree(m, 'tree', root)
  const code = small(m, 'code', ['code'])
  const OP: Record<string, string> = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV' }
  let n = 0
  let inside = ''
  m.step('One register only', 'A result must be stored before the register is loaded again, or it is lost.')
  const emit = (...lines: string[]) => lines.forEach((l) => code.mark(code.add([l.padEnd(8).replace(/ /g, '\u00a0')]), 'active'))
  const go = (x: Node): string => {
    if (isLeaf(x)) return x.name!
    if (x.op === '=') {
      const v = go(x.kids[1])
      m.calm()
      m.mark(at.get(x)!, 'active')
      if (!(keep && inside === v)) emit(`LOAD ${v}`)
      emit(`STORE ${x.kids[0].name}`)
      m.step(`Store in ${x.kids[0].name}`, keep && inside === v ? `${v} is still in the register, so no LOAD is needed.` : `The rule for = loads the place of the right side and stores it.`)
      return x.kids[0].name!
    }
    if (!OP[x.op]) throw new Error('Use + - * / only.')
    const [a, b] = x.kids.map(go)
    const t = `t${++n}`
    m.calm()
    if (!(keep && inside === a)) emit(`LOAD ${a}`)
    emit(`${OP[x.op]} ${b}`, `STORE ${t}`)
    const loaded = keep && inside === a
    inside = t
    m.mark(at.get(x)!, 'active')
    m.block(at.get(x)!).under = t
    m.step(`${t} = ${a} ${x.op} ${b}`, loaded ? `${a} is still in the register, so the LOAD is left out.` : `Load the first operand, work with the second, and store the result under a new name.`)
    return t
  }
  go(root)
  m.calm()
  m.step('Finished', keep ? 'A flag that says what is in the register saves the loads.' : '3 lines for each operator and 2 for the assignment.', { result: many(code.ids().length, 'line') })
  return m.done()
}

/* ------------------------------------------------------------ quadruples, triples, indirect triples */

export function tables(text: string, kind: string, swap?: [number, number]): Lesson {
  const root = parse(text)
  if (leaves(root).length > 7) throw new Error('Use at most 7 operands.')
  const { lines } = tac(root)
  if (lines.some((l) => l.op === 'param')) throw new Error('Leave calls out here.')
  const tri = triples(root)
  const m = motion({ id: `tables-${kind}`, eyebrow: 'Three tables', title: infix(root) })
  if (kind === 'quads') {
    const t = small(m, 'quads', ['op', 'arg1', 'arg2', 'result'])
    m.step('Four fields', 'The result has a name of its own. Every other line finds it by that name.')
    const rows = lines.map((l) => {
      m.calm()
      const row = l.op === '[]=' ? t.add(['[]=', l.a, l.b, (root.kids[0].kids[0] ?? root).name!]) : t.add([word(l.op), l.a, l.b, l.to])
      t.mark(row, 'active')
      m.step(l.text, `Operator, two arguments, result.${l.b ? '' : ' The second argument is not used.'}`)
      return row
    })
    m.calm()
    if (swap) {
      const [i, j] = swap
      ;[rows[i], rows[j]] = [rows[j], rows[i]]
      t.order(rows)
      t.mark(rows[i], 'done')
      t.mark(rows[j], 'done')
      m.step('Move a line', 'The two lines do not need each other, so they may change places. Names still fit: nothing else is changed.', { result: 'still correct' })
    } else m.step('Finished', 'One line for each operator, and one for the assignment.', { result: many(lines.length, 'quadruple') })
    return m.done()
  }
  const t = small(m, 'triples', ['', 'op', 'arg1', 'arg2'])
  const order = kind === 'indirect' ? small(m, 'order', ['do', 'triple'], [], 'Order') : null
  m.step('Three fields', 'There is no result field. A value is named by the number of the line that makes it.')
  const rows: string[] = [], refs: string[] = []
  tri.forEach(([o, a, b], i) => {
    m.calm()
    const row = t.add([`(${i})`, word(o), a, b])
    rows.push(row)
    t.mark(row, 'active')
    if (order) refs.push(order.add([i + 1, `(${i})`]))
    const uses = [a, b].filter((x) => /^\(\d+\)$/.test(x))
    m.step(`(${i}) ${word(o)} ${a} ${b}`.trim(), uses.length ? `${uses.join(' and ')} mean${uses.length > 1 ? '' : 's'} the value made in that line.` : o === '[]=' ? 'This line works out the place to store into. The next one stores.' : 'Both arguments are names from the program.')
  })
  m.calm()
  if (!swap) {
    m.step('Finished', tri.length > lines.length ? 'x[i] = … needs two triples: one for the place and one for the store.' : 'One triple for each line of code.', { result: many(tri.length, 'triple') })
    return m.done()
  }
  const [i, j] = swap
  if (order) {
    ;[refs[i], refs[j]] = [refs[j], refs[i]]
    order.order(refs)
    refs.forEach((r, k) => order.set(r, 0, k + 1))
    order.mark(refs[i], 'done')
    order.mark(refs[j], 'done')
    m.step('Move a line', 'Only the list of the order changes. The triples stay where they are, so every number still points at the right line.', { result: 'still correct' })
    return m.done()
  }
  ;[rows[i], rows[j]] = [rows[j], rows[i]]
  t.order(rows)
  rows.forEach((r, k) => t.set(r, 0, `(${k})`))
  t.mark(rows[i], 'focus')
  t.mark(rows[j], 'focus')
  m.step('Move a line', 'The two lines change places, and with their places their numbers change.')
  m.calm()
  const broken = rows.flatMap((r) => ['arg1', 'arg2'].map((c) => t.cell(r, c))).filter((c) => [`(${i})`, `(${j})`].includes(String(m.block(c).fields[0].value)))
  if (broken.length) m.mark(broken[0], 'error')
  m.step('The numbers point wrong', `${broken.map((c) => m.block(c).fields[0].value).join(' and ')} still stand in the later line, but another value is made there now.`, { result: 'wrong, until every such number is changed' })
  return m.done()
}
