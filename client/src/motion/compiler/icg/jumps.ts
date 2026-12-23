/* Nexora Motion, compiler, chapter 8: conditions, statements and jumps that are filled in later. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { box, flush, many, readValues, small } from './draw.ts'
import { backpatch, doLine, infix, parse, program, RELS, runCode, statements, tac, type Instr, type Node } from './lang.ts'

const comparisons = (n: Node): number => (RELS.includes(n.op) ? 1 : 0) + n.kids.reduce((s, k) => s + comparisons(k), 0)

/** A Boolean expression with values: every part as a number, or jumps that stop early. */
export function condition(text: string, values: string, mode: string): Lesson {
  const root = parse(text)
  const total = comparisons(root)
  if (!total) throw new Error('Use at least one comparison, such as a < b.')
  if (total > 4) throw new Error('Use at most 4 comparisons.')
  const env = readValues(values)
  const m = motion({ id: `condition-${mode}`, eyebrow: 'Boolean expressions', title: infix(root) })
  let made = 0
  if (mode === 'full') {
    const { lines } = tac(root)
    const t = small(m, 'code', ['code', 'value'], flush(lines.map((l) => l.text)).map((x) => [x, '']))
    const rows = t.ids()
    m.set({ compared: `0 of ${total}` })
    m.step('Truth is a number', 'A comparison gives 1 or 0 in a temporary. Then and, or, not are operators like + and *.')
    for (const [i, l] of lines.entries()) {
      m.calm()
      const v = doLine(l, env)
      t.set(rows[i], 1, v)
      t.mark(rows[i], 'active')
      if (RELS.includes(l.op)) m.set({ compared: `${++made} of ${total}` })
      m.step(`${l.to} is ${v}`, RELS.includes(l.op) ? `${infix(l.from)} is ${v ? 'true' : 'false'}, so ${l.to} is ${v}.` : ['and', 'or', 'not'].includes(l.op) ? `${l.op === 'not' ? 'The value is turned round.' : l.op === 'and' ? 'Both must be 1 to give 1.' : 'One 1 is enough to give 1.'}` : 'Arithmetic comes before any comparison.')
      t.mark(rows[i], 'done')
    }
    m.calm()
    m.step('Every line has run', `All ${many(total, 'comparison')} were made, even when an early one had already settled the answer.`, { result: env[lines.at(-1)!.to] ? 'true' : 'false' })
    return m.done()
  }
  const code = statements([{ kind: 'if', test: root, then: [{ kind: 'set', e: parse('r = 1') }], else: [{ kind: 'set', e: parse('r = 0') }] }])
  const t = codeTable(m, code)
  const rows = t.ids()
  const run = runCode(code, env)
  m.set({ compared: `0 of ${total}` })
  m.step('Truth is a place', 'No number is kept. Where the program stands says whether the test was true: r = 1 or r = 0.')
  run.forEach((s, k) => {
    m.calm()
    const d = code[s.at].do
    t.mark(rows[s.at], 'active')
    if (d.kind === 'if') m.set({ compared: `${++made} of ${total}` })
    if (d.kind === 'end') return
    m.step(code[s.at].text, d.kind === 'if' ? (s.jumped ? `True: jump to ${d.to}. ${run[k + 1].at > s.at + 1 ? 'The lines between are skipped.' : ''}`.trim() : 'Not true: go on with the next line.') : d.kind === 'goto' ? 'Jump over the other branch.' : d.line.to === 'r' ? `This place is reached only when the whole test is ${d.line.a === '1' ? 'true' : 'false'}.` : 'A value the comparison needs.')
    t.mark(rows[s.at], 'done')
  })
  m.calm()
  m.step('Stopped early', made < total ? `Only ${made} of ${many(total, 'comparison')} ran: the rest could not change the answer.` : `Here all ${many(total, 'comparison')} were needed.`, { result: run.at(-1)!.env.r ? 'true' : 'false' })
  return m.done()
}

function codeTable(m: ReturnType<typeof motion>, code: Instr[]) {
  const text = flush(code.map((c) => c.text))
  return small(m, 'code', ['', 'code'], code.map((c, i) => [c.labels[0] ?? '', text[i]]))
}

/* ------------------------------------------------------------ the shape of each statement */

interface Shape {
  /** Boxes with their places, then arrows, then the lines with what each is for. */
  boxes: [id: string, text: string, at: [number, number]][]
  arrows: [string, string, string?][]
  lines: [label: string, text: string, box: string, why: string][]
  end: string
}
const SHAPES: Record<string, Shape> = {
  if: {
    boxes: [['B', 'test B', [0, 0]], ['S', 'S1', [1, 1]], ['N', 'next', [0, 2]]],
    arrows: [['B', 'S', 'true'], ['S', 'N'], ['B', 'N', 'false']],
    lines: [
      ['', 'if not B goto L1', 'B', 'Turn the test round and jump over the body. One jump is enough.'],
      ['', 'S1', 'S', 'The body follows the test directly, so no jump leads to it.'],
      ['L1', 'next', 'N', 'Both ways meet here.'],
    ],
    end: '1 jump, 1 label',
  },
  'if-else': {
    boxes: [['B', 'test B', [0.5, 0]], ['S', 'S1', [0, 1]], ['T', 'S2', [1, 1]], ['N', 'next', [0.5, 2]]],
    arrows: [['B', 'S', 'true'], ['B', 'T', 'false'], ['S', 'N'], ['T', 'N']],
    lines: [
      ['', 'if not B goto L1', 'B', 'When B is false, jump to the else part.'],
      ['', 'S1', 'S', 'The first branch.'],
      ['', 'goto L2', 'S', 'Without this jump the first branch would run into the second.'],
      ['L1', 'S2', 'T', 'The else part. After it the program simply goes on.'],
      ['L2', 'next', 'N', 'Both ways meet here.'],
    ],
    end: '2 jumps, 2 labels',
  },
  while: {
    boxes: [['B', 'test B', [0, 0]], ['S', 'S1', [1, 1]], ['N', 'next', [0, 2]]],
    arrows: [['B', 'S', 'true'], ['S', 'B'], ['B', 'N', 'false']],
    lines: [
      ['L1', 'if not B goto L2', 'B', 'The test comes first, so the body may run zero times. It needs a label, because the loop comes back to it.'],
      ['', 'S1', 'S', 'The body.'],
      ['', 'goto L1', 'S', 'Back to the test, not to the body.'],
      ['L2', 'next', 'N', 'The way out of the loop.'],
    ],
    end: '2 jumps, 2 labels',
  },
  'do-while': {
    boxes: [['S', 'S1', [0, 0]], ['B', 'test B', [0, 1]], ['N', 'next', [0, 2]]],
    arrows: [['S', 'B'], ['B', 'S', 'true'], ['B', 'N', 'false']],
    lines: [
      ['L1', 'S1', 'S', 'The body comes first, so it runs at least once.'],
      ['', 'if B goto L1', 'B', 'Go back while B is true. When it is false, the program falls out of the loop.'],
      ['', 'next', 'N', 'No label is needed: nothing jumps here.'],
    ],
    end: '1 jump, 1 label',
  },
  'repeat-until': {
    boxes: [['S', 'S1', [0, 0]], ['B', 'test B', [0, 1]], ['N', 'next', [0, 2]]],
    arrows: [['S', 'B'], ['B', 'S', 'false'], ['B', 'N', 'true']],
    lines: [
      ['L1', 'S1', 'S', 'The body comes first, so it runs at least once.'],
      ['', 'if not B goto L1', 'B', 'Until B: go back while B is false. This is the only change from do-while.'],
      ['', 'next', 'N', 'No label is needed: nothing jumps here.'],
    ],
    end: '1 jump, 1 label',
  },
  for: {
    boxes: [['I', 'init', [0, 0]], ['B', 'test B', [0, 1]], ['S', 'S1', [1, 1]], ['P', 'step', [1, 2]], ['N', 'next', [0, 2]]],
    arrows: [['I', 'B'], ['B', 'S', 'true'], ['S', 'P'], ['P', 'B'], ['B', 'N', 'false']],
    lines: [
      ['', 'init', 'I', 'It runs once, before the loop, so it stands above the label.'],
      ['L1', 'if not B goto L2', 'B', 'From here on it is a while loop.'],
      ['', 'S1', 'S', 'The body.'],
      ['', 'step', 'P', 'It is written before the body in the program, but it runs after it.'],
      ['', 'goto L1', 'P', 'Back to the test, not to init.'],
      ['L2', 'next', 'N', 'The way out of the loop.'],
    ],
    end: '2 jumps, 2 labels',
  },
}
export const SHAPE_NAMES = Object.keys(SHAPES)

export function shape(kind: string): Lesson {
  const s = SHAPES[kind]
  const m = motion({ id: `shape-${kind}`, eyebrow: 'Statements', title: kind })
  const g = m.graph('flow', {}, [], { directed: true })
  for (const [id, text, at] of s.boxes) box(m, g, id, text, at)
  for (const [a, b, w] of s.arrows) g.edge(a, b, w)
  const t = small(m, 'code', ['', 'code'])
  const written = flush(s.lines.map((l) => l[1]))
  m.step('What must happen', 'The boxes show the ways the program can take. In memory the code is one list, so some ways need a jump.')
  for (const [i, [l, text, b, why]] of s.lines.entries()) {
    m.calm()
    t.mark(t.add([l, written[i]]), 'active')
    m.mark(b, 'active')
    m.step(l ? `${l}: ${text}` : text, why)
  }
  m.calm()
  m.step('The whole template', 'An arrow to the next line costs nothing. Every other arrow costs one jump, and its target needs a label.', { result: s.end })
  return m.done()
}

/* ------------------------------------------------------------ the reader's own statement */

export function statement(text: string, mode: string, values: string): Lesson {
  const code = statements(program(text))
  if (code.length > 14) throw new Error('This gives more than 14 lines. Write a shorter statement.')
  const m = motion({ id: `statement-${mode}`, eyebrow: 'Statements', title: mode === 'run' ? 'Run the code' : 'Write the code' })
  const jumps = code.filter((c) => c.do.kind === 'if' || c.do.kind === 'goto').length
  if (mode !== 'run') {
    const t = small(m, 'code', ['', 'code'])
    const lines = flush(code.map((c) => c.text))
    m.step('From the statement to a list', 'Tests are turned round so that the body can follow directly. Labels get their numbers from the first line on.')
    for (const [i, c] of code.entries()) {
      m.calm()
      t.mark(t.add([c.labels[0] ?? '', lines[i]]), 'active')
      m.step(c.labels.length ? `${c.labels[0]}: ${c.text}` : c.text, c.why)
    }
    m.calm()
    m.step('Finished', `${many(code.length - 1, 'line')} before “next”, and ${many(jumps, 'jump')} among them.`, { result: many(code.length - 1, 'line') })
    return m.done()
  }
  const t = codeTable(m, code)
  const rows = t.ids()
  const start = readValues(values)
  const run = runCode(code, start, 38)
  m.set(start)
  m.step('Start at the first line', 'The machine knows no loops. It goes on with the next line unless a jump is taken.')
  for (const s of run) {
    m.calm(false)
    m.set(s.env)
    t.mark(rows[s.at], 'active')
    const d = code[s.at].do
    if (d.kind === 'end') {
      m.step('The statement is over', `${many(run.length - 1, 'line')} ran.`, { result: Object.entries(s.env).filter(([k]) => !/^t\d/.test(k)).map(([k, v]) => `${k} = ${v}`).join(', ') })
      break
    }
    m.step(code[s.at].text, d.kind === 'set' ? (d.line.to ? `${d.line.to} is ${s.env[d.line.to]} now.` : 'The value is stored.') : s.jumped ? `${d.kind === 'if' ? 'True, so jump' : 'Jump'} to ${d.to}.` : 'Not true, so go on with the next line.')
  }
  return m.done()
}

/* ------------------------------------------------------------ backpatching */

export function patches(text: string, use: string): Lesson {
  const root = parse(text)
  if (comparisons(root) > 4) throw new Error('Use at most 4 comparisons.')
  const steps = backpatch(root)
  const m = motion({ id: `backpatch-${use}`, eyebrow: 'Backpatching', title: use === 'alone' ? infix(root) : `${use} (${infix(root)}) S` })
  const code = small(m, 'code', ['', 'code'])
  const lists = small(m, 'lists', ['true list', 'false list'], [], 'Blanks that wait')
  m.step('One pass, no looking ahead', 'A jump is written before its target is known. Its line number goes on a list, and the blank is filled later.')
  const rows: string[] = []
  let shown: string[] = []
  const long = Math.max(...steps.at(-1)!.code.map((c) => c.text.length)) + 9
  const write = (c: { text: string; target: number | null }) => `${c.text ? `${c.text} ` : ''}goto ${c.target ?? '_'}`.padEnd(long).replace(/ /g, '\u00a0')
  const put = (l: { t: number[]; f: number[] }[]) => {
    shown.forEach((r) => lists.remove(r))
    shown = l.map((x) => lists.add([x.t.join(', ') || 'none', x.f.join(', ') || 'none']))
  }
  for (const s of steps) {
    m.calm(false)
    s.code.forEach((c, i) => {
      if (!rows[i]) rows[i] = code.add([100 + i, write(c)])
      else code.set(rows[i], 1, write(c))
    })
    put(s.lists)
    for (const n of [...s.wrote, ...s.filled]) code.mark(rows[n - 100], 'active')
    lists.mark(shown.at(-1)!, 'done')
    m.step(s.title, s.text)
  }
  const last = steps.at(-1)!
  const { t, f } = last.lists[0]
  if (use === 'alone') {
    m.calm(false)
    m.step('Two lists are left', 'They wait for the statement around the expression, which knows where true and false should go.', { result: `true: ${t.join(', ') || 'none'}; false: ${f.join(', ') || 'none'}` })
    return m.done()
  }
  const now = last.code.map((c) => ({ ...c }))
  const fill = (at: number[], to: number) => {
    m.calm(false)
    for (const n of at) {
      now[n - 100].target = to
      code.set(rows[n - 100], 1, write(now[n - 100]))
      code.mark(rows[n - 100], 'active')
    }
  }
  const body = 100 + now.length
  fill(t, body)
  rows.push(code.add([body, 'S'.padEnd(long, '\u00a0')]))
  put([{ t: [], f }])
  m.step(`The body starts at ${body}`, `Now “true” has a place: fill ${t.join(', ')} with ${body}.`)
  let end = body + 1
  if (use === 'while') {
    m.calm(false)
    code.mark(code.add([end, 'goto 100'.padEnd(long, '\u00a0')]), 'active')
    m.step('Back to the test', 'The test started at 100. That number was known, so no blank is needed.')
    end++
  }
  fill(f, end)
  code.add([end, 'next'.padEnd(long, '\u00a0')])
  put([{ t: [], f: [] }])
  m.step(`What follows starts at ${end}`, `The false list waited until the whole statement was written: fill ${f.join(', ')} with ${end}.`, { result: 'no blank is left' })
  return m.done()
}
