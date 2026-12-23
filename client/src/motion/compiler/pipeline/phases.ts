/* Nexora Motion, compiler, chapter 1: the statement that goes through every phase, and what each phase is inside. */
import { motion, type Motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { parseTree } from '../draw.ts'
import { addLine, box, clear, light, listing, paint, plural, tape } from '../lexer/stage.ts'
import { throughPhases, type Node } from './assign.ts'

const PHASES = [
  ['Scanner', 'tokens'],
  ['Parser', 'tree'],
  ['Type checker', 'checked tree'],
  ['IR generator', 'IR'],
  ['Optimizer', 'better IR'],
  ['Code generator', 'machine code'],
]

/** Every phase by name, all through the figure: the one at work is lit, and what a finished one wrote stays beside it. */
function rail(m: Motion) {
  const a = listing(m, 'phase', 'Phase, and what it hands on', PHASES.map(([name]) => name!))
  /** Phase i is at work; `wrote` says that its result is on the stage. */
  return (i: number, wrote = true) => {
    PHASES.forEach(([name, out], k) => (m.block(a.at(k)!).fields[0]!.value = k < i || (k === i && wrote) ? `${name}: ${out}` : name!))
    light(a, i)
  }
}

function drawTree(m: Motion, id: string, title: string, target: string, root: Node, ids: Map<string, string>) {
  const t = parseTree(m, id, title)
  const put = (n: Node): string => {
    const me = t.node(n.leaf !== undefined ? (ids.get(n.leaf) ?? n.leaf) : n.op === 'real' ? 'R' : n.op!)
    if (n.op === 'real') m.mark(me, 'active')
    n.kids.forEach((k, i) => t.attach(me, put(k), i))
    return me
  }
  const top = t.node('=')
  t.setRoot(top)
  t.attach(top, t.node(ids.get(target)!), 0)
  t.attach(top, put(root), 1)
  return t
}

export function phases(line: string): Lesson {
  const p = throughPhases(line)
  const m = motion({ id: 'pipeline-phases', eyebrow: 'Compiler', title: 'One statement through every phase' })
  const go = rail(m)
  const ids = new Map(p.names.map((n, i) => [n, `id${i + 1}`]))
  go(0, false)
  const a = tape(m, 'text', line, 'What it gets: characters')
  m.step('The scanner gets characters', 'To a computer the program is only a row of characters. Nobody has said yet where a word begins.')
  go(0)
  p.tokens.forEach((t, i) => box(a, `t${i}`, t.at, t.at + t.text.length, 'done'))
  paint(a, 0, line.length, null)
  for (const t of p.tokens) if (ids.has(t.text)) m.block(a.at(t.at)!).under = ids.get(t.text)
  m.step('Scanner: characters become tokens', `${p.tokens.length} tokens. Each name goes into the symbol table once. From now on id1 means its first entry, id2 the second.`)
  clear(m, 'text')
  go(1)
  drawTree(m, 'tree', 'What it builds: a tree', p.target, p.tree, ids)
  m.step('Parser: tokens become a tree', 'The tree shows what belongs to what. An operator lower down is done earlier, so precedence is settled here.')
  clear(m, 'tree')
  go(2)
  const converts = JSON.stringify(p.checked) !== JSON.stringify(p.tree)
  drawTree(m, 'checked', 'The same tree, checked', p.target, p.checked, ids)
  m.step('Type checker: does it make sense?', converts ? 'The names hold real numbers. A whole number that meets one must be converted: the node R.' : 'Every operator gets two real numbers. Nothing has to be converted.')
  clear(m, 'checked')
  go(3)
  const short = (l: string) => l.replace(/[A-Za-z_]\w*/g, (w) => ids.get(w) ?? w)
  // One listing grows, so each new form of the program stands under the one it was made from.
  const code = listing(m, 'code', 'Three-address code', [])
  const write = (lines: string[], head?: string) => {
    if (head) addLine(m, code, head)
    const from = code.s.order!.length
    lines.forEach((l) => addLine(m, code, short(l)))
    code.s.ranges = [{ id: `r${from}`, r0: 0, r1: 0, c0: from, c1: code.s.order!.length - 1, tone: 'active' }]
  }
  write(p.code)
  m.step('IR generator: the tree becomes steps', 'One operator on each line, and a temporary such as t1 for each result. No real machine is meant yet.')
  go(4)
  write(p.better, 'Better:')
  m.step('Optimizer: the same result, less work', p.better.length < p.code.length ? `${plural(p.code.length, 'line')} become${p.code.length === 1 ? 's' : ''} ${p.better.length}. What is known already is worked out now, and copies that do nothing go.` : 'Nothing can be saved here: every line is needed.')
  go(5)
  write(p.machine, 'For the machine:')
  m.step('Code generator: registers appear', 'Only now the real machine matters: which instructions it has, and which value sits in which register.', { result: plural(p.machine.length, 'instruction') })
  return m.done()
}

/* ------------------------------------------------ what is inside each phase */

export const INSIDE: Record<string, { name: string; make: () => Lesson }> = {
  scanner: { name: 'Scanner', make: automaton },
  parser: { name: 'Parser', make: stackOfBrackets },
  types: { name: 'Type checker', make: treeWalk },
  registers: { name: 'Code generator', make: colouring },
  runtime: { name: 'Runtime', make: calls },
}
const start = (title: string) => motion({ id: 'pipeline-inside', eyebrow: 'Compiler', title })

function automaton(): Lesson {
  const m = start('Scanner: a finite automaton')
  const a = tape(m, 'text', 'x1;', 'Input')
  const g = m.graph('dfa', { start: [0, 0], name: [1, 0] }, [['start', 'name', 'letter'], ['name', 'name', 'letter, digit']], { title: 'DFA for a name', directed: true })
  g.accept('name')
  m.mark('start', 'active')
  m.step('Inside the scanner: a DFA', 'Its patterns are regular expressions, and each one becomes an automaton with a few states.')
  m.calm().mark('name', 'active')
  g.markEdge('start', 'name', 'active')
  a.mark(0, 'active')
  m.step('x is a letter', 'A name must begin with a letter, so the DFA moves to an accepting state.')
  g.markEdge('start', 'name', null)
  g.markEdge('name', 'name', 'active')
  a.mark(0, null).mark(1, 'active')
  m.step('1 is a digit', 'After the first letter, digits are allowed too. The state remembers only that a name has begun.')
  g.markEdge('name', 'name', null)
  a.mark(1, null).mark(2, 'focus')
  box(a, 't', 0, 2, 'done')
  m.step('; has no arrow, so the name ends', 'A few states are enough because tokens never nest. That is why a finite automaton does this job.')
  return m.done()
}

function stackOfBrackets(): Lesson {
  const m = start('Parser: a stack')
  const a = tape(m, 'text', '((a))', 'Input')
  const s = m.stack('stack', [], { title: 'Open brackets' })
  m.step('Inside the parser: a stack', 'Brackets inside brackets can go to any depth, and no fixed number of states can count that.')
  for (let i = 0; i < 2; i++) {
    m.calm()
    a.mark(i, 'active')
    m.mark(s.push('('), 'active')
    m.step(`Push bracket ${i + 1}`, 'It waits on the stack until its partner comes.')
    a.mark(i, null)
  }
  for (let i = 3; i < 5; i++) {
    m.calm()
    a.mark(i, 'active')
    s.pop()
    m.step('Its partner comes: pop', i === 3 ? 'The last bracket opened is the first one closed. That is the order a stack gives back.' : 'The stack is empty and the input is finished: well formed. A context-free grammar and a pushdown automaton do the same job.')
    a.mark(i, null)
  }
  return m.done()
}

function treeWalk(): Lesson {
  const m = start('Type checker: a walk over the tree')
  const t = parseTree(m, 'tree', 'b + 2')
  const [plus, b, two] = [t.node('+'), t.node('b'), t.node('2')]
  t.setRoot(plus)
  t.attach(plus, b, 0).attach(plus, two, 1)
  m.step('Inside the type checker: a tree walk', 'It visits the leaves first and carries what it learns up to the parent.')
  const say = (id: string, type: string, title: string, why: string) => {
    m.calm().mark(id, 'active')
    m.block(id).under = type
    m.step(title, why)
  }
  say(b, 'float', 'b is a float', 'The symbol table says so. The declaration of b wrote it there.')
  say(two, 'int', '2 is an int', 'A constant carries its type with it.')
  say(plus, 'float', 'So the sum is a float', 'An int that meets a float is converted. Types rise from the leaves to the root: a value called an attribute.')
  return m.done()
}

function colouring(): Lesson {
  const m = start('Code generator: a coloured graph')
  m.graph('live', { a: [0, 0], b: [1.4, 0], c: [0.7, 1] }, [['a', 'b'], ['b', 'c']], { title: 'Who is alive together?' })
  m.step('Inside register allocation: a graph', 'An edge joins two values that are needed at the same time. They cannot share a register.')
  const give = (id: string, r: string, why: string) => {
    m.calm().mark(id, 'active')
    m.block(id).under = r
    m.step(`${id} gets ${r}`, why)
  }
  give('a', 'R1', 'The first value can take any register.')
  give('b', 'R2', 'b is joined to a, so it needs another one.')
  give('c', 'R1', 'c is joined only to b, so it may take R1 again. Two colours are enough: two registers.')
  return m.done()
}

function calls(): Lesson {
  const m = start('Runtime: a stack of activation records')
  const s = m.stack('stack', ['main'], { title: 'Activation records' })
  m.mark(s.top!, 'active')
  m.step('While the program runs', 'The phases are over. What manages the running program is called the runtime environment.')
  for (const f of ['fact(2)', 'fact(1)']) {
    m.calm()
    m.mark(s.push(f), 'active')
    m.step(`${f} is called`, 'It gets a record of its own for its parameters, its local variables and the way back.')
  }
  for (const f of ['fact(1)', 'fact(2)']) {
    m.calm()
    s.pop()
    m.mark(s.top!, 'active')
    m.step(`${f} returns`, 'Its record goes. The last call is always the first one to finish, so a stack is all that recursion needs.')
  }
  return m.done()
}
