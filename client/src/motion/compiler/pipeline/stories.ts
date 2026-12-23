/* Nexora Motion, compiler, chapter 1: pairs, front and back end, a faulty line, the symbol table, linker and loader. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { parseTree } from '../draw.ts'
import { addLine, box, clear, light, listing, plural, sheet, tape } from '../lexer/stage.ts'
import { checkC, STAGES } from './c.ts'
import { fact, FACTS } from './facts.ts'
import { assemble, link, loaded, type ObjectFile } from './link.ts'
import { bindings, BYTES, hashOf, offsets, readLines } from './names.ts'

/** Each pair of a claimed matching, kept or pulled apart. */
export function match(left: string[], claim: string[], heads: [string, string]): Lesson {
  const m = motion({ id: 'pipeline-match', eyebrow: 'Compiler', title: 'Match the pairs' })
  const t = sheet(m, 'pairs', heads)
  t.s.textMode = 'wrap'
  t.s.wrapMax = 92
  const rows = left.map((l, i) => t.add([l, claim[i]]))
  m.step('The claim', 'Test one pair at a time. Ask what the phase itself really works with.')
  let wrong = 0
  left.forEach((l, i) => {
    m.calm()
    const f = fact(l, claim[i])
    const home = FACTS.find((x) => x[1] === claim[i])!
    t.mark(rows[i], f ? 'done' : 'error', 1)
    if (!f) wrong++
    m.step(f ? `${l}: ${claim[i]}` : `${l} does not go with ${claim[i]}`.slice(0, 60), f ? f[2] : `${claim[i]} belongs to: ${home[0]}. ${home[2]}`)
    if (!f) t.mark(rows[i], 'error', 1)
  })
  m.step(wrong ? `${plural(wrong, 'wrong pair')}: this option is out` : 'Every pair holds', wrong ? 'One wrong pair is enough. In the exam you stop at the first one.' : 'Each side is used once and each pair has its reason.', { result: wrong ? 'wrong' : 'right' })
  return m.done()
}

/** m languages and n machines, without and with a code in between. */
const LANGS = ['C', 'Go', 'Ada', 'ML']
const MACHINES = ['x86', 'ARM', 'PPC', 'Z80']
export function bridge(langs: number, machines: number): Lesson {
  const m = motion({ id: 'pipeline-bridge', eyebrow: 'Compiler', title: 'A code in between' })
  const tall = Math.max(langs, machines) - 1
  const place = (n: number, i: number) => (n === 1 ? tall / 2 : (i * tall) / (n - 1))
  const at: Record<string, [number, number]> = {}
  for (let i = 0; i < langs; i++) at[LANGS[i]] = [0, place(langs, i)]
  for (let i = 0; i < machines; i++) at[MACHINES[i]] = [2, place(machines, i)]
  const g = m.graph('g', at, [], { title: 'Languages and machines', directed: true })
  m.set({ 'parts to write': 0 })
  m.step('Every language on every machine', `${plural(langs, 'language')} and ${plural(machines, 'machine')}. Each arrow is a piece of compiler that somebody has to write.`)
  let n = 0
  for (let i = 0; i < langs; i++) {
    m.calm()
    for (let k = 0; k < machines; k++) g.edge(LANGS[i], MACHINES[k])
    n += machines
    m.mark(LANGS[i], 'active')
    m.set({ 'parts to write': n })
    m.step(`${LANGS[i]} without a middle: ${plural(machines, 'compiler')}`, 'It needs a whole compiler for each machine, and nothing is shared between them.')
  }
  m.calm()
  for (let i = 0; i < langs; i++) for (let k = 0; k < machines; k++) m.unlink(g.edgeId(LANGS[i], MACHINES[k]))
  g.node('IR', [1, tall / 2])
  m.mark('IR', 'active')
  for (let i = 0; i < langs; i++) g.edge(LANGS[i], 'IR')
  m.set({ 'parts to write': langs })
  m.step(`${plural(langs, 'front end')} to one code`, 'The front end knows the language and nothing about the machine. All of them write the same intermediate code.')
  for (let k = 0; k < machines; k++) g.edge('IR', MACHINES[k])
  m.set({ 'parts to write': langs + machines })
  const [with_, without] = [langs + machines, langs * machines]
  m.step(`${plural(machines, 'back end')} from it`, `The back end knows the machine and nothing about the language. ${langs} + ${machines} = ${with_} parts in place of ${langs} × ${machines} = ${without}.${with_ >= without ? ' For so few, the middle does not pay yet.' : ''}`, { result: `${without} or ${with_}` })
  m.step('One more machine?', `With the middle: one new back end. Without it: ${plural(langs, 'new compiler')}, one for each language.`)
  return m.done()
}

/** Which phases know the language, and which know the machine. */
const ENDS: [phase: string, language: boolean, machine: boolean, why: string][] = [
  ['Scanner', true, false, 'Keywords and operators belong to the language.'],
  ['Parser', true, false, 'The grammar belongs to the language.'],
  ['Type checker', true, false, 'The rules for types and scopes belong to the language.'],
  ['IR generator', true, false, 'It reads the tree of this language and writes a code for no special machine.'],
  ['Optimizer', false, false, 'It reads and writes intermediate code only: it needs neither, so everybody can share it.'],
  ['Code generator', false, true, 'Instructions and registers belong to the machine.'],
]
export function ends(change: string): Lesson {
  const m = motion({ id: 'pipeline-ends', eyebrow: 'Compiler', title: 'Front end and back end' })
  const g = m.grid('ends', ENDS.map(() => ['', '']), { rowHeads: ENDS.map((e) => e[0]), colHeads: ['source', 'target'] })
  m.step('What must each phase know?', 'Two questions for each phase: does it depend on the source language? Does it depend on the target machine?')
  ENDS.forEach(([name, l, k, why], i) => {
    m.calm(false)
    g.set(i, 0, l ? 'yes' : 'no').set(i, 1, k ? 'yes' : 'no')
    g.mark(i, 0, l ? 'active' : null).mark(i, 1, k ? 'active' : null)
    m.step(name, why)
  })
  m.calm(false)
  const col = change === 'language' ? 0 : 1
  const hit = ENDS.flatMap((e, i) => (e[col + 1] ? [i] : []))
  hit.forEach((i) => g.mark(i, col, 'focus'))
  m.step(change === 'language' ? 'A new language: a new front end' : 'A new machine: a new back end', change === 'language' ? `${hit.length} phases are written again. The optimizer and the code generator stay as they are.` : 'Only the code generator is written again. The whole front end and the shared optimizer stay.')
  return m.done()
}

/** A line of C goes from phase to phase until one refuses it. */
const GOOD: Record<string, string> = {
  Scanner: 'Every piece is a token. The scanner never asks whether they fit together.',
  Parser: 'The grammar allows these tokens in this order. The parser never asks what the names mean.',
  'Type checker': 'Every name is known and the types fit.',
  Linker: 'Every function that is called is defined somewhere.',
}
export function fault(text: string): Lesson {
  const v = checkC(text)
  const m = motion({ id: 'pipeline-fault', eyebrow: 'Compiler', title: 'Which phase stops this line?' })
  const a = tape(m, 'text', text, 'The line')
  const t = sheet(m, 'phases', ['Phase', 'Verdict'])
  m.step('A line of C arrives', 'It goes from phase to phase. The first phase that cannot accept it reports the error.')
  for (const s of STAGES) {
    m.calm(false)
    const bad = v.stage === s
    if (s === 'Scanner') v.tokens.forEach((p, i) => box(a, `t${i}`, p.at, p.at + p.text.length, 'done'))
    const row = t.add([s, bad ? 'stops it' : 'goes on'])
    t.mark(row, bad ? 'error' : 'done', 1)
    if (bad) {
      if (v.at !== undefined) {
        const piece = v.tokens.findIndex((p) => p.at === v.at)
        if (piece >= 0) box(a, `t${piece}`, v.at, v.at + v.tokens[piece].text.length, 'error')
        else box(a, 'stuck', v.at, s === 'Scanner' && /["'/]/.test(text[v.at]) ? text.length : v.at + 1, 'error')
      }
      m.step(`${s}: stopped`, v.why[0].toUpperCase() + v.why.slice(1), { result: `${{ Scanner: 'lexical', Parser: 'syntax', 'Type checker': 'semantic', Linker: 'link' }[s]} error` })
      return m.done()
    }
    m.step(`${s}: it goes on`, GOOD[s])
  }
  m.step('No phase complains', 'The line is correct C. What it computes is another question, and no phase asks it.', { result: 'no error' })
  return m.done()
}

/* ------------------------------------------------------------ symbol table */

/** Who writes and who reads the table while a small program is compiled. */
export function table(program: string[]): Lesson {
  const m = motion({ id: 'pipeline-table', eyebrow: 'Symbol table', title: 'Who writes, who reads?' })
  const lines = readLines(program)
  if (lines.some((l) => l.k === 'open' || l.k === 'close')) throw new Error('No blocks here: this figure follows one table.')
  const code = listing(m, 'code', 'Program', program)
  const t = sheet(m, 'table', ['Name', 'Type', 'Offset'], 'Symbol table')
  const row = new Map<string, string>()
  const types: string[] = []
  let missing = ''
  m.step('Before the first line', 'The table is empty. Watch which phase touches it at each step.')
  lines.forEach((l, i) => {
    if (l.k !== 'decl' && l.k !== 'use') return
    light(code, i)
    const all = [...(l.k === 'decl' ? l.names : []), ...l.uses]
    for (const n of all) {
      if (row.has(n.text)) continue
      m.calm(false)
      row.set(n.text, t.add([n.text, '', '']))
      t.mark(row.get(n.text)!, 'active', 0)
      m.step(`Scanner: enters ${n.text}`, 'It meets the name for the first time and gives it a row. The token says which row, not which letters.')
    }
    if (l.k === 'decl')
      for (const n of l.names) {
        if (t.get(row.get(n.text)!, 'Type')) throw new Error(`${n.text} is declared twice.`)
        m.calm(false)
        types.push(l.type)
        t.set(row.get(n.text)!, 'Type', l.type).set(row.get(n.text)!, 'Offset', offsets(types).at(-1)!)
        t.mark(row.get(n.text)!, 'active', 1).mark(row.get(n.text)!, 'active', 2)
        m.step(`Declaration: ${n.text} is ${l.type}`, `Its type is written into the row, and a place in memory: ${plural(BYTES[l.type], 'byte')} from offset ${offsets(types).at(-1)}.`)
      }
    for (const u of new Map(l.uses.map((x) => [x.text, x])).keys()) {
      m.calm(false)
      const type = t.get(row.get(u)!, 'Type')
      if (!type) missing ||= u
      t.mark(row.get(u)!, type ? 'focus' : 'error', 1)
      m.step(type ? `Type checker: reads ${u}` : `Type checker: ${u} has no type`, type ? `${u} is ${type}, so it can check this use. It reads the table and changes nothing.` : `${u} is used, and no declaration has filled its row. This is the error “not declared before use”.`)
    }
  })
  m.calm(false)
  light(code, null)
  if (missing) {
    t.mark(row.get(missing)!, 'error')
    m.step('No code is generated', `The compiler stops with an error. ${missing} has a row, but it has no type and no place in memory.`, { result: 'semantic error' })
    return m.done()
  }
  for (const r of row.values()) t.mark(r, 'focus', 2)
  m.step('Code generator: reads the offsets', 'Machine code knows no names. Every name becomes its offset, so the table is needed until the very last phase.')
  return m.done()
}

/** Nested blocks: one table each, searched from the inside out. */
export function scopes(program: string[]): Lesson {
  const m = motion({ id: 'pipeline-scopes', eyebrow: 'Symbol table', title: 'Which declaration is meant?' })
  const lines = readLines(program)
  const found = bindings(program)
  let depth = 0
  const shown = lines.map((l, i) => {
    if (l.k === 'close') depth--
    const pad = '\u00a0\u00a0'.repeat(depth)
    if (l.k === 'open') depth++
    return `${i + 1}${'\u00a0'.repeat(i > 8 ? 1 : 2)}${pad}${program[i]}`
  })
  const code = listing(m, 'code', 'Program', shown)
  const s = m.stack('tables', ['outside'], { title: 'Open tables' })
  const names: string[][] = [[]]
  const show = () => (m.block(s.top!).fields[0].value = names.at(-1)!.join(', ') || (names.length === 1 ? 'outside' : 'empty'))
  show()
  let k = 0
  m.step('One table for each open block', 'A name is searched in the newest table first, then in the one that was opened before it.')
  lines.forEach((l, i) => {
    light(code, i)
    m.calm(false).unpoint('look')
    if (l.k === 'open') {
      names.push([])
      m.mark(s.push('empty'), 'active')
      m.step('A block opens: a new table', 'It lies on top, so its names will be found first.')
      return
    }
    if (l.k === 'close') {
      s.pop()
      names.pop()
      m.step('The block closes: its table goes', 'Its names are forgotten, and names they were hiding can be seen again.')
      return
    }
    if (!('uses' in l)) return
    const uses = l.uses.map((u) => u.text)
    for (const u of uses) {
      const b = found[k++]
      for (let d = 1; d <= b.tables; d++) {
        m.calm(false)
        const id = s.s.order![s.size - d]!
        const hit = b.to !== null && d === b.tables
        m.point('look', id)
        m.mark(id, hit ? 'active' : 'focus')
        if (hit) m.step(`${u} means line ${b.to}`, d === 1 ? 'Found in the newest table. The search stops here, whatever the older tables hold.' : 'The first table that has it wins.', { result: `${u}: line ${b.to}` })
        else m.step(`No ${u} here`, d < s.size ? 'Go on with the table below it.' : `No table is left. ${u} is not declared: a semantic error.`, d < s.size ? {} : { result: `${u}: not declared` })
      }
    }
    if (l.k === 'decl') {
      m.calm(false).unpoint('look')
      names.at(-1)!.push(...l.names.map((n) => n.text))
      show()
      m.mark(s.top!, 'active')
      m.step(`Declare ${l.names.map((n) => n.text).join(', ')}`, 'A declaration always goes into the newest table, even when an older one has the same name.')
    }
  })
  return m.done()
}

/** The same names in a list, a search tree and a hash table, and one search in each. */
export function store(names: string[], how: string, goal: string): Lesson {
  if (names.length > 7) throw new Error('Use at most 7 names.')
  const m = motion({ id: 'pipeline-store', eyebrow: 'Symbol table', title: 'What is the table made of?' })
  if (how === 'list') {
    const a = m.array('list', names, { title: 'A list', index: false })
    m.set({ looked: 0 })
    m.step(`Find ${goal} in a list`, 'Nothing is sorted, so every entry has to be looked at in turn.')
    for (let i = 0; i < names.length; i++) {
      m.calm(false)
      a.mark(i, 'active')
      m.set({ looked: i + 1 })
      const hit = names[i] === goal
      m.step(hit ? 'Found' : `${names[i]} is not ${goal}`, hit ? `${plural(i + 1, 'look')}. With n names it takes up to n.` : 'Go on with the next one.')
      if (hit) return m.done()
    }
    m.step('Not in the table', `All ${names.length} entries were looked at to find that out.`)
    return m.done()
  }
  if (how === 'tree') {
    const t = parseTree(m, 'tree', 'A search tree')
    const kids = new Map<string, [string | null, string | null]>()
    const ids = new Map<string, string>()
    let root = ''
    for (const n of names) {
      ids.set(n, t.node(n))
      kids.set(n, [null, null])
      if (!root) {
        root = n
        t.setRoot(ids.get(n)!)
        continue
      }
      for (let at = root; ; ) {
        const side = n < at ? 0 : 1
        const next = kids.get(at)![side]
        if (!next) {
          kids.get(at)![side] = n
          t.attach(ids.get(at)!, ids.get(n)!, side)
          break
        }
        at = next
      }
    }
    m.set({ looked: 0 })
    m.step(`Find ${goal} in a search tree`, 'Names before the root in the alphabet are on one side, names after it on the other.')
    let looked = 0
    for (let at: string | null = root; at; ) {
      m.calm(false)
      m.mark(ids.get(at)!, 'active')
      m.set({ looked: ++looked })
      if (at === goal) {
        m.step('Found', `${plural(looked, 'look')}. In a balanced tree of n names it takes about log n.`)
        return m.done()
      }
      m.step(`${goal} comes ${goal < at ? 'before' : 'after'} ${at}`, 'Half of the names can be forgotten at once.')
      at = kids.get(at)![goal < at ? 0 : 1]
    }
    m.step('Not in the table', 'The way ends, so the name is nowhere.')
    return m.done()
  }
  const h = m.hash('hash', 5, { title: 'A hash table' })
  for (const n of names) h.insert(n, hashOf(n, 5))
  m.set({ looked: 0 })
  m.step(`Find ${goal} in a hash table`, 'Add the letters of the name (a is 1, b is 2) and take the remainder by 5. That is its bucket.')
  const b = hashOf(goal, 5)
  m.mark(h.bucket(b), 'active')
  m.step(`${goal} belongs in bucket ${b}`, 'The place is worked out, not searched for.')
  const chain = h.chain(b)
  for (let i = 0; i < chain.length; i++) {
    m.calm(false)
    m.mark(chain[i], 'active')
    m.set({ looked: i + 1 })
    const hit = m.block(chain[i]).fields[0].value === goal
    m.step(hit ? 'Found' : 'Another name with this remainder', hit ? `${plural(i + 1, 'look')}, and no more for a thousand names if the buckets stay short. Real compilers do it this way.` : 'Two names may share a bucket. Follow the chain.')
    if (hit) return m.done()
  }
  m.step('Not in the table', 'The chain ends, so the name is nowhere.')
  return m.done()
}

/* ------------------------------------------------------ after the compiler */

const words = (c: { op: string; arg?: string; address?: number | string }) => [c.op, c.address ?? c.arg ?? ''].join(' ').trim()

/** Object files, the joined program, and the program in memory. */
export function linking(files: ObjectFile[], base: number): Lesson {
  const m = motion({ id: 'pipeline-linking', eyebrow: 'After the compiler', title: 'From files to a running program' })
  const names = files.map((_, i) => `f${i}`)
  files.forEach((f, i) => {
    const l = listing(m, names[i], f.name, f.code.map((c, k) => `${k}: ${words({ ...c, address: c.ref !== undefined ? '?' : c.own })}`))
    const holes = [...new Set(f.code.flatMap((c) => (c.ref !== undefined ? [c.ref] : [])))]
    const at = f.code.findIndex((c) => c.ref !== undefined)
    if (at >= 0) light(l, at)
    m.step(`Compile ${f.name}`, `The compiler sees this file only, and its addresses start at 0. ${holes.length ? `Where ${holes.join(' and ')} will be is not known, so a hole stays: ?` : 'It needs nothing from another file.'}`)
    light(l, null)
  })
  const j = link(files)
  const t = sheet(m, 'names', ['Name', 'Address'], 'Names the linker knows')
  files.forEach((f, i) => {
    m.calm(false)
    for (const [n, k] of Object.entries(f.defines)) t.mark(t.add([n, j.starts[i] + k]), 'active', 1)
    m.step(`Linker: ${f.name} starts at ${j.starts[i]}`, i ? `It is laid behind the files before it, so everything in it moves by ${j.starts[i]}.` : 'The first file keeps its addresses.')
  })
  m.calm(false)
  if (j.wrong) {
    const w = j.wrong
    m.step(w.why === 'missing' ? `Nobody defines ${w.name}` : `${w.name} is defined twice`, w.why === 'missing' ? 'The hole cannot be filled. This is a link error, though every file compiled without one.' : 'The linker cannot know which one is meant. Each file alone was correct.', { result: 'link error' })
    return m.done()
  }
  clear(m, ...names)
  const all = listing(m, 'program', 'One program', j.code.map((c, k) => `${k}: ${words(c)}`))
  const filled = files.flatMap((f) => f.code).map((c) => c.ref !== undefined)
  all.s.ranges = filled.flatMap((x, i) => (x ? [{ id: `h${i}`, r0: 0, r1: 0, c0: i, c1: i, tone: 'active' as const }] : []))
  m.step('Linker: the holes are filled', 'Each name is replaced by its address. This is called symbol resolution.')
  clear(m, 'program', 'names')
  const run = loaded(j, base)
  const mem = listing(m, 'memory', 'In memory', run.map((c, k) => `${base + k}: ${words(c)}`))
  mem.s.ranges = run.flatMap((c, i) => (c.address !== undefined ? [{ id: `a${i}`, r0: 0, r1: 0, c0: i, c1: i, tone: 'active' as const }] : []))
  m.step(`Loader: the program starts at ${base}`, base ? `Every address inside the program grows by ${base}. This is relocation. Constants such as #5 stay.` : 'It is loaded at 0, so no address has to change.')
  return m.done()
}

/** The assembler's two passes. */
export function assembler(program: string[], origin: number): Lesson {
  if (program.length > 7) throw new Error('Use at most 7 lines.')
  const a = assemble(program, origin)
  const m = motion({ id: 'pipeline-assembler', eyebrow: 'After the compiler', title: 'Two passes over the program' })
  const code = listing(m, 'code', 'Assembly', program)
  const t = sheet(m, 'labels', ['Label', 'Address'], 'Labels')
  m.set({ 'location counter': origin })
  m.step('The location counter', `It holds the address of the instruction being read. It starts at ${origin} and grows by 1 for each instruction here.`)
  a.lines.forEach((l, i) => {
    m.calm(false)
    light(code, i)
    m.set({ 'location counter': l.at })
    if (l.label) t.mark(t.add([l.label, l.at]), 'active', 1)
    const early = l.arg && a.early.includes(l.arg) && a.labels[l.arg] > l.at
    m.step(`Pass 1, address ${l.at}`, l.label ? `The label ${l.label} gets the value of the location counter: ${l.at}.` : early ? `${l.arg} is used here, but its line comes later. Its address is not known yet, so one pass is not enough.` : 'No label here. Count the instruction and go on.')
  })
  m.calm(false)
  clear(m, 'code')
  m.set({ 'location counter': undefined })
  const out = listing(m, 'out', 'Machine code', [])
  a.lines.forEach((l) => addLine(m, out, `${l.at}: ${words({ op: l.op, address: l.arg !== undefined && l.arg in a.labels ? a.labels[l.arg] : l.arg })}`))
  m.step('Pass 2: put the addresses in', 'Now every label has an address, also those that were used early.')
  return m.done()
}
