/*
  Nexora Motion, compiler: three-address code, its basic blocks and its flow
  graph (chapters 11 to 13). Pure: no drawing here. The lessons' Python tools
  (_checks/cd/_lib11.py) work the same things out a second way, and
  tests/compiler-blocks.test.js compares the two.
*/

export interface Line {
  /** Its number: 1, 2, 3 … or the one the program gives it (1001: x = y); jumps name it. */
  n: number
  /** The words shown, without a label. */
  text: string
  label?: string
  /** A jump: the 0-based line it goes to. */
  to?: number
  /** Jumps only when its condition holds, so the next line can run too. */
  cond?: boolean
  /** The next line can run after this one. */
  falls: boolean
  /** `x = a op b`, `x = a`, `x = op a`: what is written, the operator ('' for a copy) and what is read. */
  dst?: string
  op?: string
  args: string[]
}

export interface Program {
  lines: Line[]
}

const NAME = /^[A-Za-z_][\w']*$/
const ATOM = String.raw`[A-Za-z_][\w']*|\d+(?:\.\d+)?`
const PLACE = String.raw`(?:${ATOM})(?:\s*\[\s*(?:${ATOM})\s*\])?|\*\s*[A-Za-z_][\w']*`
const REL = '<=|>=|==|!=|<|>'
const tidy = (s: string) => s.replace(/\s+/g, ' ').replace(/\s*\[\s*/g, '[').replace(/\s*\]/g, ']').replace(/\*\s+(?=[A-Za-z_]\w*$)/, '*').trim()

export const isNumber = (s: string) => /^-?\d+(\.\d+)?$/.test(s)

/** Read a program, one statement to a line. Throws a plain sentence that names the line it cannot read. */
export function readProgram(src: string[]): Program {
  const raw = src.map((s) => s.trim()).filter(Boolean)
  if (!raw.length) throw new Error('Write at least one line of code.')
  const targets: (string | undefined)[] = []
  const lines = raw.map((r, i): Line => {
    let n = i + 1
    const bad = () => new Error(`Line ${n} cannot be read: “${r}”. Write x = y + z, if x < y goto 5, goto 5 or return x.`)
    // "3: x = y" repeats the line's number; "L1: x = y" is a label.
    let label: string | undefined
    let s = r.replace(/;$/, '')
    const lead = s.match(/^\(?([A-Za-z_]\w*|\d+)\)?\s*:\s*/)
    if (lead) {
      s = s.slice(lead[0].length)
      if (NAME.test(lead[1])) label = lead[1]
      else n = Number(lead[1])
    }
    const line = (o: Partial<Line>): Line => ({ n, text: tidy(s), label, falls: true, args: [], ...o })
    const jump = s.match(/^(?:if\s*\(?\s*(.+?)\s*\)?\s*)?goto\s*\(?\s*([A-Za-z_]\w*|\d+)\s*\)?$/)
    if (jump) {
      targets[i] = jump[2]
      if (jump[1] === undefined) return line({ text: `goto ${jump[2]}`, falls: false })
      const c = jump[1].match(new RegExp(`^(${PLACE})\\s*(?:(${REL})\\s*(${PLACE}))?$`))
      if (!c) throw bad()
      return line({ text: tidy(`if ${c[1]}${c[2] ? ` ${c[2]} ${c[3]}` : ''} goto ${jump[2]}`), cond: true, args: [c[1], c[3]].filter(Boolean).map(tidy), op: c[2] ?? '' })
    }
    const ret = s.match(new RegExp(`^(return|print|param|halt|exit)(?:\\s+(${PLACE}))?$`))
    if (ret) return line({ op: ret[1], args: ret[2] ? [tidy(ret[2])] : [], falls: !['return', 'halt', 'exit'].includes(ret[1]) })
    const set = s.match(new RegExp(`^(${PLACE})\\s*=\\s*(.+)$`))
    if (!set || isNumber(set[1])) throw bad()
    const two = set[2].trim().match(new RegExp(`^(${PLACE})\\s*(\\*\\*|<<|>>|[-+*/%^&|])\\s*(${PLACE})$`))
    const one = set[2].trim().match(new RegExp(`^(-|!)?\\s*(${PLACE})$`))
    const dst = tidy(set[1])
    // −1 is a number, not an operation.
    if (one?.[1] === '-' && isNumber(one[2])) return line({ text: `${dst} = -${one[2]}`, dst, op: '', args: [`-${one[2]}`] })
    if (one) return line({ text: `${dst} = ${one[1] ?? ''}${tidy(one[2])}`, dst, op: one[1] ? (one[1] === '-' ? 'minus' : 'not') : '', args: [tidy(one[2])] })
    if (two) return line({ text: `${dst} = ${tidy(two[1])} ${two[2]} ${tidy(two[3])}`, dst, op: two[2], args: [tidy(two[1]), tidy(two[3])] })
    throw bad()
  })
  const twice = lines.find((l, i) => lines.findIndex((x) => x.n === l.n) !== i)
  if (twice) throw new Error(`Two lines are numbered ${twice.n}.`)
  targets.forEach((t, i) => {
    if (t === undefined) return
    const k = NAME.test(t) ? lines.findIndex((l) => l.label === t) : lines.findIndex((l) => l.n === Number(t))
    if (!lines[k]) throw new Error(`Line ${lines[i].n} jumps to ${t}, and there is no such line.`)
    lines[i].to = k
  })
  return { lines }
}

export type Reason = 'first' | 'target' | 'after'

/** Every leader (0-based line) with the rules that make it one. */
export function leaders({ lines }: Program): Map<number, Reason[]> {
  const out = new Map<number, Reason[]>()
  const add = (k: number, why: Reason) => {
    if (k < lines.length && !out.get(k)?.includes(why)) out.set(k, [...(out.get(k) ?? []), why])
  }
  add(0, 'first')
  lines.forEach((l) => l.to !== undefined && add(l.to, 'target'))
  lines.forEach((l, i) => (l.to !== undefined || !l.falls) && add(i + 1, 'after'))
  return new Map([...out].sort((a, b) => a[0] - b[0]))
}

export interface BasicBlock {
  name: string
  /** 0-based first and last line. */
  from: number
  to: number
}

export function basicBlocks(p: Program): BasicBlock[] {
  const at = [...leaders(p).keys()]
  return at.map((from, i) => ({ name: `B${i + 1}`, from, to: (at[i + 1] ?? p.lines.length) - 1 }))
}

export interface FlowEdgeOf {
  from: string
  to: string
  /** How control gets there; an arrow can be both. */
  how: ('jump' | 'next')[]
}

/** The arrows of the flow graph, without ENTRY and EXIT. A jump to the very next line is one arrow, not two. */
export function flowEdges(p: Program, blocks = basicBlocks(p)): FlowEdgeOf[] {
  const of = (line: number) => blocks.find((b) => line >= b.from && line <= b.to)!.name
  const out: FlowEdgeOf[] = []
  const add = (from: string, line: number, how: 'jump' | 'next') => {
    const to = of(line)
    const e = out.find((x) => x.from === from && x.to === to)
    if (e) e.how.push(how)
    else out.push({ from, to, how: [how] })
  }
  for (const b of blocks) {
    const last = p.lines[b.to]
    if (last.falls && b.to + 1 < p.lines.length) add(b.name, b.to + 1, 'next')
    if (last.to !== undefined) add(b.name, last.to, 'jump')
  }
  return out
}

/** Blocks that end the program: control can leave from their last line. */
export const leaves = (p: Program, blocks = basicBlocks(p)) => blocks.filter((b) => (p.lines[b.to].falls && b.to === p.lines.length - 1) || (!p.lines[b.to].falls && p.lines[b.to].to === undefined)).map((b) => b.name)

/* ------------------------------------------------ one block, line by line */

/** The array and index of `a[i]`, or null. */
export const access = (s: string): [string, string] | null => {
  const m = s.match(/^([A-Za-z_][\w']*)\[(.+)\]$/)
  return m ? [m[1], m[2]] : null
}

/** A block without jumps, with simple names on the left (or `a[i]`), for the pictures that work on one block. */
export function readBlock(src: string, most = 9): Line[] {
  const { lines } = readProgram(src.split('\n'))
  if (lines.length > most) throw new Error(`Use at most ${most} lines.`)
  for (const l of lines) {
    if (l.to !== undefined || l.dst === undefined) throw new Error(`Line ${l.n} is not an assignment. One basic block has no jump inside.`)
    if ([l.dst, ...l.args].some((x) => x.startsWith('*'))) throw new Error('Pointers are not drawn here. Use names, numbers and array elements.')
    if (l.text.length > 18) throw new Error(`Line ${l.n} is too long to draw. Use at most 18 characters.`)
    if ((access(l.dst) && l.op) || (l.op && l.args.some(access))) throw new Error(`Line ${l.n}: read or write an array element in a line of its own.`)
  }
  return lines
}

export const COMMUTES = new Set(['+', '*', '&', '|', '^'])
const text = (dst: string, op: string, args: string[]) => (op === 'minus' ? `${dst} = -${args[0]}` : op === 'not' ? `${dst} = !${args[0]}` : op ? `${dst} = ${args[0]} ${op} ${args[1]}` : `${dst} = ${args[0]}`)
export const lineOf = (n: number, dst: string, op: string, args: string[]): Line => ({ n, text: text(dst, op, args), falls: true, dst, op, args })

export const compute = (op: string, a: number, b = 0): number =>
  // Adding 0 turns −0 into 0.
  0 + (op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? (b ? Math.trunc(a / b) : 0) : op === '%' ? (b ? a % b : 0) : op === '**' ? a ** b : op === '<<' ? a * 2 ** b : op === '>>' ? Math.floor(a / 2 ** b) : op === 'minus' ? -a : op === 'not' ? Number(!a) : op === '&' ? a & b : op === '|' ? a | b : op === '^' ? a ^ b : a)

/** Run a block: the values of all names after it. Array elements are kept as `a[3]`. The tests use it to compare a block with its rewritten form. */
export function runBlock(lines: Line[], start: Record<string, number>): Record<string, number> {
  const env = { ...start }
  const place = (s: string) => {
    const e = access(s)
    return e ? `${e[0]}[${value(e[1])}]` : s
  }
  const value = (s: string): number => (isNumber(s) ? Number(s) : (env[place(s)] ?? 0))
  for (const l of lines) env[place(l.dst!)] = compute(l.op ?? '', value(l.args[0]), l.args[1] === undefined ? 0 : value(l.args[1]))
  return env
}
