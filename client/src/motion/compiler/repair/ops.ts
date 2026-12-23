/*
  Chapter 3: expressions under any precedence table. Pure, no drawing.
  A table lists its levels strongest first, "+ - left"; the side is left or right.
*/
export interface Level {
  ops: string[]
  side: 'left' | 'right'
}
export interface Expr {
  /** An operand. */
  leaf?: string
  op?: string
  l?: Expr
  r?: Expr
  /** Position of the operand or operator among the tokens. */
  pos: number
}

export function readTable(lines: string[]): Level[] {
  const seen = new Set<string>()
  const out = lines
    .filter((l) => l.trim())
    .map((line) => {
      const w = line.trim().split(/[\s,]+/)
      const side = w.pop()!.toLowerCase()
      if ((side !== 'left' && side !== 'right') || !w.length) throw new Error(`Write each level as its operators and a side, like “+ - left”. This one is different: ${line.trim()}`)
      for (const op of w) {
        if (/^[\w().]+$/.test(op) || op.length > 2) throw new Error(`${op} cannot be an operator here. Use signs such as + - * / ^ # ↑.`)
        if (seen.has(op)) throw new Error(`${op} stands on two levels.`)
        seen.add(op)
      }
      return { ops: w, side } as Level
    })
  if (!out.length) throw new Error('Write at least one level.')
  return out
}

/** Numbers, names, operators and brackets. */
export function tokens(text: string, table: Level[]): string[] {
  const ops = table.flatMap((l) => l.ops).sort((a, b) => b.length - a.length)
  const out: string[] = []
  for (let s = text.replace(/−/g, '-').replace(/[×∗]/g, '*').trim(); s; s = s.trimStart()) {
    const t = ops.find((o) => s.startsWith(o)) ?? /^(\d+|[a-z]\w*|[()])/i.exec(s)?.[0]
    if (!t) throw new Error(`${[...s][0]} is not in the table. It has ${ops.join('  ')}.`)
    out.push(t)
    s = s.slice(t.length)
  }
  return out
}

/** The one tree the table gives. Throws a plain sentence for an expression that is not complete. */
export function tree(toks: string[], table: Level[]): Expr {
  let i = 0
  const levelOf = (t?: string) => table.findIndex((l) => t !== undefined && l.ops.includes(t))
  const atom = (): Expr => {
    const t = toks[i]
    if (t === undefined) throw new Error('The expression ends too early: an operand is missing.')
    if (t === '(') {
      i++
      const e = climb(table.length - 1)
      if (toks[i] !== ')') throw new Error('A bracket is not closed.')
      i++
      return e
    }
    if (t === ')' || levelOf(t) >= 0) throw new Error(`An operand is missing before ${t}.`)
    return { leaf: t, pos: i++ }
  }
  // Level 0 binds tightest; climb(k) reads operators of level k and stronger.
  const climb = (k: number): Expr => {
    if (k < 0) return atom()
    const parts = [climb(k - 1)]
    const ops: { op: string; pos: number }[] = []
    while (levelOf(toks[i]) === k) {
      ops.push({ op: toks[i], pos: i++ })
      parts.push(climb(k - 1))
    }
    if (table[k].side === 'left') return parts.slice(1).reduce((l, r, n) => ({ ...ops[n], l, r }), parts[0])
    return parts.slice(0, -1).reduceRight((r, l, n) => ({ ...ops[n], l, r }), parts[parts.length - 1])
  }
  const e = climb(table.length - 1)
  if (i < toks.length) throw new Error(toks[i] === ')' ? 'A bracket is closed that was never opened.' : `Two operands stand side by side at ${toks[i]}.`)
  return e
}

export const applies = (op: string) => '+-*/^'.includes(op)
export function apply(op: string, a: number, b: number): number {
  const v = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? a / b : a ** b
  if (op === '/' && !b) throw new Error('This divides by 0.')
  if (!Number.isInteger(v)) throw new Error(`${a} ${op} ${b} is not a whole number. Choose other numbers.`)
  if (Math.abs(v) > 99999) throw new Error('The value gets too large. Choose smaller numbers.')
  return v
}

/** Operators in the order they are done: strongest level first, inside a level from its side, a bracket's inside before the rest. */
export function order(e: Expr, table: Level[]): Expr[] {
  const out: Expr[] = []
  const left = new Set<Expr>()
  const walk = (x: Expr) => {
    if (x.op === undefined) return
    walk(x.l!)
    walk(x.r!)
    left.add(x)
  }
  walk(e)
  const level = (x: Expr) => table.findIndex((l) => l.ops.includes(x.op!))
  const ready = (x: Expr) => [x.l!, x.r!].every((k) => k.op === undefined || !left.has(k))
  while (left.size) {
    const can = [...left].filter(ready).sort((a, b) => level(a) - level(b) || (table[level(a)].side === 'left' ? a.pos - b.pos : b.pos - a.pos))
    out.push(can[0])
    left.delete(can[0])
  }
  return out
}

/** With every bracket written, or only the ones the table needs. */
export function text(e: Expr, table?: Level[]): string {
  const level = (x: Expr) => table!.findIndex((l) => l.ops.includes(x.op!))
  const side = (x: Expr, of: Expr, where: 'left' | 'right') => {
    const s = text(x, table)
    if (x.op === undefined) return s
    const need = !table || level(x) > level(of) || (level(x) === level(of) && table[level(of)].side !== where)
    return need ? `(${s})` : s
  }
  return e.op === undefined ? e.leaf! : `${side(e.l!, e, 'left')} ${e.op} ${side(e.r!, e, 'right')}`
}

/** The grammar with one variable per level, the weakest first. */
export function grammarFor(table: Level[], operand = 'id', brackets = false): string[] {
  const names = levelNames(table)
  const weak = [...table].reverse()
  return [
    ...weak.map((l, k) => {
      const [a, b] = [names[k], names[k + 1]]
      return `${a} → ${l.ops.map((o) => (l.side === 'left' ? `${a} ${o} ${b}` : `${b} ${o} ${a}`)).join(' | ')} | ${b}`
    }),
    `${names[weak.length]} → ${brackets ? `( ${names[0]} ) | ` : ''}${operand}`,
  ]
}
export const levelNames = (table: Level[]) => ['E', 'T', 'F', 'G', 'H', 'K'].slice(0, table.length + 1)
