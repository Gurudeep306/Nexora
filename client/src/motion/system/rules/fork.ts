/*
  A small part of C, enough for every "how many processes, how many lines" question: fork, wait, exec, exit, printf, if, while, for.
  The reader's own lines are read, turned into tiny steps, and run by a family of processes. No eval, no drawing.
*/
type Op = { line: number } & (
  | { k: 'num'; n: number } | { k: 'get' | 'set'; v: string } | { k: 'bin'; op: string } | { k: 'not' | 'neg' | 'bool' | 'pop' | 'dup' }
  | { k: 'jz' | 'jnz' | 'jmp'; to: number } | { k: 'pid' | 'ppid' }
  | { k: 'fork' } | { k: 'wait'; v?: string } | { k: 'print'; text: string; args: number } | { k: 'exec'; name: string } | { k: 'exit' }
)
export interface Code { lines: string[]; ops: Op[]; vars: string[] }
export interface Proc {
  id: number
  /** 0: it was there from the start. */
  parent: number
  pc: number
  stack: number[]
  vars: Record<string, number>
  /** zombie: it has ended, and nobody has asked for its result yet. gone: its entry is deleted. */
  st: 'run' | 'wait' | 'zombie' | 'gone'
  /** The other program it runs now. */
  prog?: string
  /** Its parent ended first; process 1 looks after it. */
  orphan?: boolean
  code: number
}
export interface World { procs: Proc[]; out: { who: number; text: string }[] }
export type Event =
  | { k: 'fork'; who: number; child: number } | { k: 'print'; who: number; text: string } | { k: 'exec'; who: number; name: string }
  | { k: 'wait'; who: number } | { k: 'reap'; who: number; child: number } | { k: 'none'; who: number }
  | { k: 'exit'; who: number; /** What became of it, and the children it leaves behind. */ how: 'zombie' | 'reaped' | 'gone'; left: number[]; by: number }

export const pidOf = (id: number) => 100 + id
const MOST_LINES = 14
const LEVELS = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']]
const QUIET = ['fflush', 'sleep', 'perror']

interface Tok { t: string; line: number; s?: boolean }
function tokens(lines: string[]): Tok[] {
  return lines.flatMap((l, line) => {
    const t = l.match(/\s+|\/\/.*$|\/\*.*?\*\/|"(?:[^"\\]|\\.)*"|\d+|[A-Za-z_]\w*|&&|\|\||\+\+|--|[-+*/%]=|[=!<>]=|[-+*/%()!<>=;,{}&]/g) ?? []
    if (t.join('') !== l) throw new Error(`“${l.trim()}”: there is a sign in it that is not known here.`)
    return t.filter((x) => x.trim() && !/^\/[/*]/.test(x)).map((x) => (x[0] === '"' ? { t: x.slice(1, -1), line, s: true } : { t: x, line }))
  })
}

/** Reads the program. `#include` and `int main() { … }` may stand around it and are left out. */
export function readC(text: string): Code {
  let raw = text.replace(/\t/g, '  ').split('\n').map((l) => l.trimEnd()).filter((l) => l.trim() && !/^\s*#/.test(l))
  const main = raw.findIndex((l) => /\bmain\s*\([^)]*\)\s*\{?\s*$/.test(l))
  if (main >= 0) {
    const from = /\{\s*$/.test(raw[main]) ? main + 1 : raw[main + 1]?.trim() === '{' ? main + 2 : -1
    const to = raw.map((l) => l.trim()).lastIndexOf('}')
    if (from < 0 || to < from) throw new Error('main has no closing bracket “}”.')
    raw = [...raw.slice(0, main), ...raw.slice(from, to)]
  }
  if (!raw.length) throw new Error('Write a few lines of C, like fork(); and printf("hello");')
  if (raw.length > MOST_LINES) throw new Error(`That is ${raw.length} lines; the picture has room for ${MOST_LINES}. Leave out what does not matter for fork.`)
  const least = Math.min(...raw.map((l) => l.length - l.trimStart().length))
  const lines = raw.map((l) => l.slice(least))
  const t = tokens(lines)
  const ops: Op[] = []
  const vars = new Set<string>()
  let i = 0
  const line = () => (t[Math.min(i, t.length - 1)]?.line ?? 0)
  const bad = (what?: string) => new Error(what ?? `“${lines[line()].trim()}” cannot be read here. Known are fork, wait, exit, exec, printf, if, while, for and whole numbers.`)
  const is = (x: string) => i < t.length && !t[i].s && t[i].t === x
  const eat = (x: string) => {
    if (!is(x)) throw bad(i < t.length ? `“${lines[line()].trim()}”: a “${x}” is missing.` : `The program ends too early: a “${x}” is missing.`)
    i++
  }
  /** Jumps out of the loop that is being read: to its end, and to its next turn. */
  const loops: { ends: number[]; next: number[] }[] = []
  const body = () => { const l = { ends: [] as number[], next: [] as number[] }; loops.push(l); statement(); loops.pop(); return l }
  type Draft = Op extends infer O ? (O extends Op ? Omit<O, 'line'> : never) : never
  const put = (o: Draft, at = line()) => ops.push({ ...o, line: at } as Op) - 1
  const aim = (at: number) => { (ops[at] as { to: number }).to = ops.length }
  const known = (v: string) => {
    if (!vars.has(v)) throw bad(`${v} is used before it has a value. Write int ${v} = 0; first.`)
    return v
  }
  const skipCall = () => {
    eat('(')
    for (let deep = 1; deep; i++) {
      if (i >= t.length) throw bad()
      if (is('(')) deep++
      if (is(')')) deep--
    }
  }
  const call = (f: string, at: number) => {
    if (f === 'fork' || f === 'getpid' || f === 'getppid') {
      eat('('); eat(')')
      put({ k: f === 'fork' ? 'fork' : f === 'getpid' ? 'pid' : 'ppid' }, at)
    } else if (f === 'wait' || f === 'waitpid') {
      if (f === 'waitpid') throw bad('waitpid is not known here; use wait(NULL).')
      eat('(')
      let v: string | undefined
      if (is('&')) { i++; v = t[i++].t; known(v) } else if (is('NULL') || is('0')) i++
      eat(')')
      put({ k: 'wait', v }, at)
    } else if (f === 'WEXITSTATUS') { eat('('); level(0); eat(')') }
    else throw bad(`${f}() is not known here. Known are fork, wait, exit, exec, printf, getpid and getppid.`)
  }
  function atom(): void {
    const x = t[i]
    if (!x || x.s) throw bad()
    i++
    if (x.t === '(') { level(0); eat(')') }
    else if (x.t === '!') { atom(); put({ k: 'not' }, x.line) }
    else if (x.t === '-') { atom(); put({ k: 'neg' }, x.line) }
    else if (/^\d+$/.test(x.t)) put({ k: 'num', n: Number(x.t) }, x.line)
    else if (/^[A-Za-z_]/.test(x.t)) {
      if (is('(')) call(x.t, x.line)
      else put({ k: 'get', v: known(x.t) }, x.line)
    } else throw bad()
  }
  function level(l: number): void {
    if (l === LEVELS.length) return atom()
    level(l + 1)
    while (i < t.length && !t[i].s && LEVELS[l].includes(t[i].t)) {
      const { t: op, line: at } = t[i++]
      if (l < 2) {
        // The right side is looked at only when it still matters.
        put({ k: 'bool' }, at); put({ k: 'dup' }, at)
        const out = put({ k: op === '&&' ? 'jz' : 'jnz', to: 0 }, at)
        put({ k: 'pop' }, at)
        level(l + 1)
        put({ k: 'bool' }, at)
        aim(out)
      } else {
        level(l + 1)
        put({ k: 'bin', op }, at)
      }
    }
  }
  const expr = () => {
    // p = fork() may stand inside a condition.
    if (t[i + 1] && !t[i + 1].s && t[i + 1].t === '=' && /^[A-Za-z_]/.test(t[i].t)) {
      const { t: v, line: at } = t[i]
      i += 2; expr(); known(v)
      put({ k: 'dup' }, at); put({ k: 'set', v }, at)
    } else level(0)
  }
  /** x = 3, x++, x += 2, fork(): what may stand between the semicolons of a for. */
  const small = () => {
    const { t: v, line: at } = t[i]
    const next = t[i + 1]?.t
    if (v === '++' || v === '--') {
      put({ k: 'get', v: known(next) }, at); put({ k: 'num', n: 1 }, at); put({ k: 'bin', op: v[0] }, at); put({ k: 'set', v: next }, at)
      i += 2
    } else if (next === '++' || next === '--') {
      put({ k: 'get', v: known(v) }, at); put({ k: 'num', n: 1 }, at); put({ k: 'bin', op: next[0] }, at); put({ k: 'set', v }, at)
      i += 2
    } else if (next && /^[-+*/%]=$/.test(next)) {
      i += 2
      put({ k: 'get', v: known(v) }, at); expr(); put({ k: 'bin', op: next[0] }, at); put({ k: 'set', v }, at)
    } else { expr(); put({ k: 'pop' }, at) }
  }
  const declare = () => {
    do {
      i++
      const v = t[i]
      if (!v || !/^[A-Za-z_]/.test(v.t)) throw bad()
      vars.add(v.t)
      i++
      if (is('=')) { i++; expr() } else put({ k: 'num', n: 0 }, v.line)
      put({ k: 'set', v: v.t }, v.line)
    } while (is(','))
  }
  const type = () => i < t.length && ['int', 'pid_t', 'long'].includes(t[i].t)
  function statement(): void {
    const x = t[i]
    if (!x || x.s) throw bad(x ? undefined : 'The program ends too early.')
    const at = x.line
    if (x.t === ';') { i++; return }
    if (x.t === '{') {
      i++
      while (!is('}')) { if (i >= t.length) throw bad('A bracket “{” is never closed.'); statement() }
      i++
      return
    }
    if (type()) { declare(); eat(';'); return }
    if (x.t === 'if') {
      i++; eat('('); expr(); eat(')')
      const no = put({ k: 'jz', to: 0 }, at)
      statement()
      if (is('else')) {
        i++
        const over = put({ k: 'jmp', to: 0 }, at)
        aim(no); statement(); aim(over)
      } else aim(no)
      return
    }
    if (x.t === 'while') {
      const top = ops.length
      i++; eat('('); expr(); eat(')')
      const out = put({ k: 'jz', to: 0 }, at)
      const l = body()
      l.next.forEach(aim)
      put({ k: 'jmp', to: top }, at)
      ;[out, ...l.ends].forEach(aim)
      return
    }
    if (x.t === 'for') {
      i++; eat('(')
      if (!is(';')) { if (type()) declare(); else small() }
      eat(';')
      const top = ops.length
      if (is(';')) put({ k: 'num', n: 1 }, at); else expr()
      eat(';')
      const out = put({ k: 'jz', to: 0 }, at)
      // The step stands before the body in the text and after it in time.
      const from = i
      for (let deep = 0; !(deep === 0 && is(')')); i++) { if (i >= t.length) throw bad(); if (is('(')) deep++; if (is(')')) deep-- }
      const to = i
      i++
      const l = body()
      l.next.forEach(aim)
      const after = i
      i = from
      if (i < to) small()
      if (i !== to) throw bad(`“${lines[at].trim()}”: the last part of the for cannot be read.`)
      i = after
      put({ k: 'jmp', to: top }, at)
      ;[out, ...l.ends].forEach(aim)
      return
    }
    if (x.t === 'break' || x.t === 'continue') {
      const l = loops.at(-1)
      if (!l) throw bad(`“${x.t}” stands outside of a loop.`)
      i++; eat(';')
      ;(x.t === 'break' ? l.ends : l.next).push(put({ k: 'jmp', to: 0 }, at))
      return
    }
    if (x.t === 'printf') {
      i++; eat('(')
      if (!t[i]?.s) throw bad(`“${lines[at].trim()}”: printf needs a text in quotes.`)
      const text = t[i++].t.replace(/\\[nt]/g, ' ').replace(/\\(.)/g, '$1')
      const wants = (text.match(/%d/g) ?? []).length
      if (/%[^d%]/.test(text)) throw bad('Only %d is known here.')
      let args = 0
      while (is(',')) { i++; level(0); args++ }
      if (args !== wants) throw bad(`“${lines[at].trim()}”: ${wants} times %d, but ${args} ${args === 1 ? 'value' : 'values'}.`)
      eat(')'); eat(';')
      put({ k: 'print', text, args }, at)
      return
    }
    if (x.t === 'exit' || x.t === '_exit' || x.t === 'return') {
      i++
      const round = x.t !== 'return'
      if (round) eat('(')
      if (is(round ? ')' : ';')) put({ k: 'num', n: 0 }, at); else level(0)
      if (round) eat(')')
      eat(';')
      put({ k: 'exit' }, at)
      return
    }
    if (/^exec/.test(x.t)) {
      const name = t[i + 2]
      if (!name?.s) throw bad(`“${lines[at].trim()}”: write the program in quotes, like execlp("ls", "ls", NULL);`)
      i++; skipCall(); eat(';')
      put({ k: 'exec', name: name.t.split('/').at(-1)!.slice(0, 6) }, at)
      return
    }
    if (QUIET.includes(x.t)) { i++; skipCall(); eat(';'); return }
    small()
    eat(';')
  }
  while (i < t.length) statement()
  put({ k: 'num', n: 0 }, lines.length)
  put({ k: 'exit' }, lines.length)
  return { lines, ops, vars: [...vars] }
}

/* ------------------------------------------------------------- running */

const STOPS = ['fork', 'wait', 'print', 'exec', 'exit']
const calc = (op: string, a: number, b: number): number => {
  switch (op) {
    case '==': return Number(a === b)
    case '!=': return Number(a !== b)
    case '<': return Number(a < b)
    case '>': return Number(a > b)
    case '<=': return Number(a <= b)
    case '>=': return Number(a >= b)
    case '+': return a + b
    case '-': return a - b
    case '*': return a * b
    default: if (!b) throw new Error('This program divides by zero.'); return op === '/' ? Math.trunc(a / b) : a % b
  }
}
/** Everything that happens inside one process alone, up to the next thing the others could notice. */
function quiet(c: Code, p: Proc): void {
  for (let n = 0; ; n++) {
    const o = c.ops[p.pc]
    if (STOPS.includes(o.k)) return
    if (n > 5000) throw new Error('This program goes round for ever without a fork, a wait or a printf.')
    p.pc++
    const s = p.stack
    if (o.k === 'num') s.push(o.n)
    else if (o.k === 'get') s.push(p.vars[o.v] ?? 0)
    else if (o.k === 'set') p.vars[o.v] = s.pop()!
    else if (o.k === 'bin') { const b = s.pop()!; s.push(calc(o.op, s.pop()!, b)) }
    else if (o.k === 'not') s.push(Number(!s.pop()))
    else if (o.k === 'neg') s.push(-s.pop()!)
    else if (o.k === 'bool') s.push(Number(!!s.pop()))
    else if (o.k === 'pop') s.pop()
    else if (o.k === 'dup') s.push(s.at(-1)!)
    else if (o.k === 'jmp') p.pc = o.to
    else if (o.k === 'jz') { if (!s.pop()) p.pc = o.to }
    else if (o.k === 'jnz') { if (s.pop()) p.pc = o.to }
    else if (o.k === 'pid') s.push(pidOf(p.id))
    else if (o.k === 'ppid') s.push(p.orphan ? 1 : p.parent ? pidOf(p.parent) : 100)
  }
}
export function begin(c: Code): World {
  const p: Proc = { id: 1, parent: 0, pc: 0, stack: [], vars: {}, st: 'run', code: 0 }
  quiet(c, p)
  return { procs: [p], out: [] }
}
const copy = (w: World): World => ({ procs: w.procs.map((p) => ({ ...p, stack: [...p.stack], vars: { ...p.vars } })), out: [...w.out] })
export const alive = (p: Proc) => p.st === 'run' || p.st === 'wait'
export const kidsOf = (w: World, id: number) => w.procs.filter((p) => p.parent === id && !p.orphan)
/** The line whose call comes next. */
export const lineOf = (c: Code, p: Proc) => (p.prog ? c.lines.length : c.ops[p.pc].line)

/** One process goes on by one call. The world before is left as it was. */
export function move(c: Code, was: World, who: number, room = 16): { w: World; e: Event } {
  const w = copy(was)
  const p = w.procs[who - 1]
  if (p?.st !== 'run') return { w, e: { k: 'none', who } }
  const reap = (parent: Proc, child: Proc) => {
    const o = c.ops[parent.pc] as Extract<Op, { k: 'wait' }>
    child.st = 'gone'
    if (o.v) parent.vars[o.v] = child.code
    parent.stack.push(pidOf(child.id))
    parent.pc++
    parent.st = 'run'
    quiet(c, parent)
  }
  const o = c.ops[p.pc]
  if (o.k === 'exit' || p.prog) {
    p.code = p.prog ? 0 : p.stack.pop()!
    // First its own children lose their parent; those that have ended are cleared away by process 1.
    const left = kidsOf(w, who).filter((k) => k.st !== 'gone')
    for (const k of left) { if (k.st === 'zombie') k.st = 'gone'; else k.orphan = true }
    const parent = p.orphan ? undefined : w.procs[p.parent - 1]
    const e: Event = { k: 'exit', who, how: 'gone', left: left.filter(alive).map((k) => k.id), by: parent?.id ?? 0 }
    if (!parent) p.st = 'gone'
    else if (parent.st === 'wait') { e.how = 'reaped'; reap(parent, p) } else { e.how = 'zombie'; p.st = 'zombie' }
    return { w, e }
  }
  if (o.k === 'wait') {
    const kids = kidsOf(w, who)
    const dead = kids.find((k) => k.st === 'zombie')
    if (dead) { reap(p, dead); return { w, e: { k: 'reap', who, child: dead.id } } }
    if (kids.some(alive)) { p.st = 'wait'; return { w, e: { k: 'wait', who } } }
    p.stack.push(-1); p.pc++
    quiet(c, p)
    return { w, e: { k: 'reap', who, child: 0 } }
  }
  p.pc++
  if (o.k === 'fork') {
    if (w.procs.length >= room) throw new Error(`more than ${room}`)
    const kid: Proc = { ...p, id: w.procs.length + 1, parent: who, stack: [...p.stack, 0], vars: { ...p.vars }, orphan: undefined }
    w.procs.push(kid)
    p.stack.push(pidOf(kid.id))
    quiet(c, p); quiet(c, kid)
    return { w, e: { k: 'fork', who, child: kid.id } }
  }
  if (o.k === 'print') {
    const args = o.args ? p.stack.splice(-o.args) : []
    let k = 0
    const text = o.text.replace(/%[d%]/g, (m) => (m === '%d' ? String(args[k++]) : '%')).trim()
    w.out.push({ who, text })
    quiet(c, p)
    return { w, e: { k: 'print', who, text } }
  }
  p.prog = (o as { name: string }).name
  p.stack = []
  p.vars = {}
  return { w, e: { k: 'exec', who, name: p.prog } }
}
/** Everybody who can goes on by one call; those born meanwhile begin in the next round. */
export function round(c: Code, was: World, room?: number): { w: World; events: Event[] } {
  let w = was
  const events: Event[] = []
  for (const id of was.procs.filter((p) => p.st === 'run').map((p) => p.id)) {
    const r = move(c, w, id, room)
    w = r.w
    if (r.e.k !== 'none') events.push(r.e)
  }
  return { w, events }
}
export const over = (w: World) => !w.procs.some((p) => p.st === 'run')
/** How many processes there are in the end, without a picture. */
export function total(c: Code, most = 4096): number | null {
  try {
    let w = begin(c)
    for (let i = 0; i < 400 && !over(w); i++) w = round(c, w, most).w
    return over(w) ? w.procs.length : null
  } catch { return null }
}
