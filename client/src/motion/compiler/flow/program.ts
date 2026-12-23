/*
  Nexora Motion, compiler: lines of three-address code, for the chapters on data
  flow and registers. A line reads some names and writes at most one. Checked
  against content/gate-notes/_checks/cd/_lib12.py by tests/compiler-flow.test.js.
*/
export interface Line {
  text: string
  /** The name it writes, or null (a test, a print, a return). */
  def: string | null
  /** The names it reads, each once, in the order they appear. */
  uses: string[]
  /** What it computes when that is one operation: `a + b`. */
  expr: string | null
  /** The right side of an assignment. */
  rhs: string | null
}

const WORDS = new Set(['if', 'goto', 'return', 'print', 'read', 'while', 'then', 'else', 'nop'])
const NAME = /[A-Za-z_][A-Za-z0-9_]*/g
const names = (s: string) => [...new Set((s.match(NAME) ?? []).filter((w) => !WORDS.has(w)))]

export function readLine(raw: string): Line {
  const text = raw.trim().replace(/;$/, '').replace(/\s+/g, ' ')
  const set = /^([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)\s*(.+)$/.exec(text)
  if (set) {
    if (WORDS.has(set[1])) throw new Error(`${set[1]} is a word of the language, so it cannot be a variable.`)
    const op = /^([A-Za-z_]\w*|\d+)\s*([-+*/%])\s*([A-Za-z_]\w*|\d+)$/.exec(set[2])
    if (!op && !/^([A-Za-z_]\w*|-?\d+|read\(\))$/.test(set[2])) throw new Error(`Write one operation in each line, such as x = a + b. This one is not: ${text}`)
    return { text: op ? `${set[1]} = ${op[1]} ${op[2]} ${op[3]}` : text, def: set[1], uses: names(set[2]), expr: op && names(set[2]).length ? `${op[1]} ${op[2]} ${op[3]}` : null, rhs: op ? `${op[1]} ${op[2]} ${op[3]}` : set[2] }
  }
  const read = /^read ([A-Za-z_]\w*)$/.exec(text)
  if (read) return { text, def: read[1], uses: [], expr: null, rhs: 'read()' }
  if (!/^(if|return|print|goto|while)\b/.test(text)) throw new Error(`This line is not understood: ${text || '(empty)'}. Write x = a + b, if x > y, print x or return x.`)
  return { text, def: null, uses: names(text.replace(/goto .*$/, '')), expr: null, rhs: null }
}

export function readProgram(lines: string[], most = 10): Line[] {
  const out = lines.map((l) => l.trim()).filter(Boolean).map(readLine)
  if (!out.length) throw new Error('Write at least one line.')
  if (out.length > most) throw new Error(`Use at most ${most} lines.`)
  return out
}

/** For a straight program: the names live after each line, given those live at the end. */
export function liveAfter(p: Line[], end: string[] = []): Set<string>[] {
  const out: Set<string>[] = []
  let live = new Set(end)
  for (let i = p.length - 1; i >= 0; i--) {
    out[i] = live
    live = new Set(live)
    if (p[i].def) live.delete(p[i].def!)
    for (const u of p[i].uses) live.add(u)
  }
  return out
}
export const liveBefore = (p: Line[], end: string[] = []): Set<string> => {
  const [first] = liveAfter(p, end)
  const s = new Set(first)
  if (p[0].def) s.delete(p[0].def)
  for (const u of p[0].uses) s.add(u)
  return s
}
