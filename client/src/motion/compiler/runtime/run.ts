/*
  Nexora Motion, compiler: runs a program of lang.ts and tells what happens. Every
  call gets an activation record with a control link (who called) and an access
  link (the record of the procedure written around it). Two choices are free: how a
  name is looked up, and how an argument is passed. The lessons' Python tools
  (_checks/cd/_lib09.py) run the same language; a test compares them.
*/
import { show, type Expr, type Fn, type Program, type Stmt } from './lang.ts'

export type Scoping = 'static' | 'dynamic'
/** `result` is copy in, copy back (value-result, copy-restore). */
export type Passing = 'value' | 'reference' | 'result' | 'name' | 'need'

export interface Closure {
  fn: Fn
  env: Env
}
/** Where a cell is: the value of new(…) and &x. */
export interface Address {
  to: Cell
}
export type Value = number | Closure | Address
export const isAddress = (v: Value | null): v is Address => typeof v === 'object' && v !== null && 'to' in v
export const isClosure = (v: Value | null): v is Closure => typeof v === 'object' && v !== null && 'fn' in v
export interface Cell {
  id: number
  name: string
  value: Value | null
  /** The record that owns it; null on the heap. */
  home: Frame | null
}
interface Thunk {
  expr: Expr
  env: Env
  caller: Frame
  busy: boolean
  memo?: Value
}
export interface Slot {
  name: string
  /** The cell this name stands for (none for an argument by name or need). */
  cell?: Cell
  cells?: Cell[]
  thunk?: Thunk
  /** Parameters: how it was passed, what was written in the call. */
  mode?: Passing
  /** A procedure's own name, not a variable. */
  proc?: boolean
  /** A static local: one cell for the whole run. */
  fixed?: boolean
  text?: string
  /** By result: the caller's cell that gets the value back. */
  origin?: Cell
}
type Names = Map<string, Slot>
interface Env {
  frame: Frame
  blocks: Names[]
}
export interface Frame {
  /** 0 for the globals, then 1, 2, … in the order of the calls. */
  n: number
  fn: string
  /** fact(3): the name with the values it was called with. */
  label: string
  /** Nesting depth of its text. */
  depth: number
  access: Frame | null
  control: Frame | null
  blocks: Names[]
  live: boolean
}

export type Event =
  | { t: 'start'; frame: Frame }
  | { t: 'call'; frame: Frame; line: number }
  | { t: 'let'; slot: Slot; frame: Frame; line: number }
  | { t: 'read'; slot: Slot; cell: Cell; frame: Frame; path: Frame[]; value: Value; line: number }
  | { t: 'new'; cell: Cell; line: number }
  | { t: 'work'; slot: Slot; value: Value; again: boolean; line: number }
  /** A new value for a parameter by need: only what was kept changes. */
  | { t: 'keep'; slot: Slot; value: Value; line: number }
  | { t: 'set'; slot: Slot | null; cell: Cell; old: Value | null; frame: Frame | null; path: Frame[]; line: number }
  | { t: 'print'; text: string; line: number }
  | { t: 'back'; slot: Slot; cell: Cell; old: Value | null; frame: Frame; line: number }
  | { t: 'return'; frame: Frame; value: Value | null; line: number }
  | { t: 'gone'; name: string; frame: Frame; line: number }

export interface Options {
  scoping?: Scoping
  passing?: Passing
  /** Records live on after their call when something still needs them (a heap). Without it they are gone. */
  keep?: boolean
}
export interface Result {
  out: string[]
  /** Every record in the order of the calls. */
  frames: Frame[]
  /** Set when the program needed a record that was gone. */
  gone?: string
}

export const LIMIT = 4000
class Return {
  readonly value: Value | null
  constructor(value: Value | null) {
    this.value = value
  }
}
class Gone extends Error {}

export const valueText = (v: Value | null) => (v === null ? '?' : typeof v === 'number' ? String(v) : isAddress(v) ? `→ ${v.to.name}` : v.fn.name)

/** Every name a record holds, outer blocks first. */
export const slotsOf = (f: Frame): Slot[] => f.blocks.flatMap((b) => [...b.values()])

export function run(p: Program, o: Options = {}, on: (e: Event, stack: Frame[]) => void = () => {}): Result {
  const scoping = o.scoping ?? 'static'
  const passing = o.passing ?? 'value'
  const out: string[] = []
  const all: Frame[] = []
  const stack: Frame[] = []
  const fixed = new Map<Stmt, Slot>()
  let steps = 0, cells = 0, heap = 0, line = 0
  const say = (e: Event) => on(e, stack)
  const cell = (name: string, value: Value | null, home: Frame | null): Cell => ({ id: ++cells, name, value, home })
  const top = () => stack[stack.length - 1]

  /** The slot a name stands for, and the records that were searched on the way. */
  function find(name: string, env: Env): { slot: Slot; frame: Frame; path: Frame[] } {
    const path: Frame[] = []
    const look = (f: Frame, blocks: Names[]) => {
      path.push(f)
      for (const b of [...blocks].reverse()) {
        const s = b.get(name)
        if (s && !s.thunk?.busy) return s
      }
      return undefined
    }
    if (scoping === 'static') {
      for (let e: Env | null = env; e; e = envOf(e.frame)) {
        const slot = look(e.frame, e.blocks)
        if (!slot) continue
        if (!e.frame.live && !o.keep) {
          say({ t: 'gone', name, frame: e.frame, line })
          throw new Gone(`${name} was in the record of ${e.frame.label}, and that record is gone.`)
        }
        return { slot, frame: e.frame, path }
      }
    } else {
      for (let f: Frame | null = env.frame; f; f = f.control) {
        const slot = look(f, f.blocks)
        if (slot) return { slot, frame: f, path }
      }
    }
    throw new Error(`Line ${line}: no ${name} is visible here.`)
  }
  const outer = new Map<Frame, Env | null>()
  const envOf = (f: Frame) => outer.get(f) ?? null

  const num = (v: Value): number => {
    if (typeof v !== 'number') throw new Error(`Line ${line}: ${isAddress(v) ? 'an address' : v.fn.name} is not a number.`)
    return v
  }
  const small = (v: number) => {
    if (Math.abs(v) >= 1e9) throw new Error(`Line ${line}: the number grows too large to draw.`)
    return v
  }
  /** The cell an expression names, or null when it is only a value (a + b). */
  function place(e: Expr, env: Env): { cell: Cell; slot: Slot; frame: Frame; path: Frame[] } | null {
    if (e.k === 'at') {
      const got = array(e.name, env)
      return { ...got, cell: item(got.slot, num(evaluate(e.index, env))) }
    }
    if (e.k !== 'name') return null
    const got = find(e.name, env)
    const { slot } = got
    if (slot.thunk) {
      if (slot.mode === 'need' && slot.thunk.memo !== undefined) return null
      const t = slot.thunk
      t.busy = true
      const inner = place(t.expr, scoping === 'static' ? t.env : env)
      t.busy = false
      return inner
    }
    return slot.cells ? null : { ...got, cell: slot.cell! }
  }
  /** The array a name stands for, also through a parameter by name. */
  function array(name: string, env: Env): { slot: Slot; frame: Frame; path: Frame[] } {
    const got = find(name, env)
    const t = got.slot.thunk
    if (t?.expr.k === 'name') {
      t.busy = true
      const inner = array(t.expr.name, scoping === 'static' ? t.env : env)
      t.busy = false
      return inner
    }
    if (!got.slot.cells) throw new Error(`Line ${line}: ${name} is not an array.`)
    return got
  }
  /** The cell an address leads to. A cell in a record that has gone cannot be reached. */
  function follow(e: Expr & { k: 'deref' }, env: Env): Cell {
    const v = evaluate(e.e, env)
    if (!isAddress(v)) throw new Error(`Line ${line}: ${show(e.e)} is not an address.`)
    if (v.to.home && !v.to.home.live) {
      say({ t: 'gone', name: v.to.name, frame: v.to.home, line })
      throw new Gone(`${v.to.name} was in the record of ${v.to.home.label}, and that record is gone.`)
    }
    return v.to
  }
  function item(s: Slot, i: number): Cell {
    const c = s.cells![i]
    if (!c) throw new Error(`Line ${line}: ${s.name}[${i}] is outside the array.`)
    return c
  }

  function evaluate(e: Expr, env: Env): Value {
    if (++steps > LIMIT) throw new Error('This program runs too long to draw.')
    if (e.k === 'num') return e.v
    if (e.k === 'neg') return -num(evaluate(e.e, env))
    if (e.k === 'not') return num(evaluate(e.e, env)) ? 0 : 1
    if (e.k === 'bin') {
      const a = num(evaluate(e.a, env))
      if (e.op === '&&' && !a) return 0
      if (e.op === '||' && a) return 1
      const b = num(evaluate(e.b, env))
      if ((e.op === '/' || e.op === '%') && !b) throw new Error(`Line ${line}: division by zero.`)
      switch (e.op) {
        case '+': return small(a + b)
        case '-': return small(a - b)
        case '*': return small(a * b)
        case '/': return Math.trunc(a / b)
        case '%': return a % b
        case '<': return +(a < b)
        case '>': return +(a > b)
        case '<=': return +(a <= b)
        case '>=': return +(a >= b)
        case '==': return +(a === b)
        case '!=': return +(a !== b)
        default: return +!!b
      }
    }
    if (e.k === 'call') {
      const v = call(e, env)
      if (v === null) throw new Error(`Line ${line}: ${e.name} returns nothing.`)
      return v
    }
    if (e.k === 'new') {
      const made = cell(`h${++heap}`, evaluate(e.e, env), null)
      say({ t: 'new', cell: made, line })
      return { to: made }
    }
    if (e.k === 'addr') {
      const got = place(e.e, env)
      if (!got) throw new Error(`Line ${line}: ${show(e.e)} has no address.`)
      return { to: got.cell }
    }
    if (e.k === 'deref') {
      const { value } = follow(e, env)
      if (value === null) throw new Error(`Line ${line}: ${show(e)} has no value yet.`)
      return value
    }
    const { slot, frame, path } = find(e.name, env)
    let value: Value | null
    if (slot.thunk && e.k === 'name') {
      const t = slot.thunk
      const again = t.memo !== undefined
      if (again) value = t.memo!
      else {
        // Under dynamic scope the argument's names are looked up where it is used, as if its text stood there.
        t.busy = true
        value = evaluate(t.expr, scoping === 'static' ? t.env : env)
        t.busy = false
        if (slot.mode === 'need') t.memo = value
      }
      say({ t: 'work', slot, value, again, line })
      return value
    }
    const c = e.k === 'at' ? place(e, env)?.cell : slot.cell
    if (!c) throw new Error(`Line ${line}: ${e.name} is an array; use one of its elements.`)
    value = c.value
    if (value === null) throw new Error(`Line ${line}: ${e.name} has no value yet.`)
    say({ t: 'read', slot, cell: c, frame, path, value, line })
    return value
  }

  function call(e: Expr & { k: 'call' }, env: Env): Value | null {
    const at = line
    const target = evaluate({ k: 'name', name: e.name }, env)
    if (!isClosure(target)) throw new Error(`Line ${line}: ${e.name} is not a procedure.`)
    const { fn } = target
    if (fn.params.length !== e.args.length) throw new Error(`Line ${line}: ${fn.name} takes ${fn.params.length} argument${fn.params.length === 1 ? '' : 's'}.`)
    if (stack.length > 60) throw new Error('The calls never stop: the stack overflows.')
    const caller = top()
    const names: Names = new Map()
    const f: Frame = { n: all.length, fn: fn.name, label: fn.name, depth: fn.depth, access: target.env.frame, control: caller, blocks: [names], live: true }
    outer.set(f, target.env)
    const shown: string[] = []
    fn.params.forEach((q, i) => {
      const a = e.args[i]
      const mode: Passing = q.ref ? 'reference' : passing
      const slot: Slot = { name: q.name, mode, text: show(a) }
      names.set(q.name, slot)
      if (mode === 'name' || mode === 'need') {
        slot.thunk = { expr: a, env, caller, busy: false }
        shown.push(slot.text!)
        return
      }
      const from = mode === 'value' ? null : place(a, env)
      if (mode === 'reference') {
        if (a.k === 'name' && !from) {
          const s = find(a.name, env).slot
          if (s.cells) slot.cells = s.cells
        }
        if (!slot.cells) slot.cell = from?.cell ?? cell('temp', evaluate(a, env), f)
      } else {
        slot.cell = cell(q.name, from ? from.cell.value : evaluate(a, env), f)
        if (mode === 'result') slot.origin = from?.cell
      }
      shown.push(slot.cells ? slot.text! : valueText(slot.cell!.value))
    })
    if (shown.length) f.label = `${fn.name}(${shown.join(', ')})`
    all.push(f)
    stack.push(f)
    say({ t: 'call', frame: f, line: at })
    let value: Value | null = null
    try {
      block(fn.body, { frame: f, blocks: f.blocks }, names)
    } catch (x) {
      if (!(x instanceof Return)) throw x
      value = x.value
    }
    for (const s of names.values())
      if (s.origin) {
        const old = s.origin.value
        s.origin.value = s.cell!.value
        say({ t: 'back', slot: s, cell: s.origin, old, frame: f, line })
      }
    f.live = false
    stack.pop()
    say({ t: 'return', frame: f, value, line })
    line = at
    return value
  }

  /** Runs statements in a block of their own; `own` is a block that already exists (the parameters). */
  function block(body: Stmt[], env: Env, own?: Names) {
    const names: Names = own ?? new Map()
    const f = env.frame
    const here: Env = own ? env : { frame: f, blocks: [...env.blocks, names] }
    if (!own) f.blocks = here.blocks
    // A procedure can be called before the line where it is written.
    for (const s of body) if (s.k === 'fn') names.set(s.fn.name, { name: s.fn.name, proc: true, cell: cell(s.fn.name, { fn: s.fn, env: here }, f) })
    try {
      for (const s of body) statement(s, here, names)
    } finally {
      if (!own) f.blocks = env.blocks
    }
  }

  function statement(s: Stmt, env: Env, names: Names) {
    if (++steps > LIMIT) throw new Error('This program runs too long to draw.')
    if (s.k === 'fn') return
    line = s.line
    const { frame } = env
    if (s.k === 'let') {
      const old = fixed.get(s)
      const slot: Slot = old ?? { name: s.name, ...(s.fixed ? { fixed: true } : {}) }
      if (!old) {
        // C starts globals and static locals at 0; other variables hold nothing yet.
        const start = s.fixed || !frame.n ? 0 : null
        if (s.size) {
          const n = num(evaluate(s.size, env))
          if (n < 1 || n > 12) throw new Error(`Line ${line}: use an array of 1 to 12 elements.`)
          const first = s.list?.map((x) => evaluate(x, env)) ?? []
          slot.cells = Array.from({ length: n }, (_, i) => cell(`${s.name}[${i}]`, first[i] ?? (s.list ? 0 : start), frame))
        } else slot.cell = cell(s.name, s.init ? evaluate(s.init, env) : start, frame)
        if (s.fixed) fixed.set(s, slot)
      }
      if (names.has(s.name)) throw new Error(`Line ${line}: ${s.name} is declared twice in one block.`)
      names.set(s.name, slot)
      say({ t: 'let', slot, frame, line })
    } else if (s.k === 'set') {
      const value = evaluate(s.e, env)
      line = s.line
      if (s.to.k === 'deref') {
        const to = follow(s.to, env)
        const old = to.value
        to.value = value
        say({ t: 'set', slot: null, cell: to, old, frame: to.home, path: [], line })
        return
      }
      const { slot, frame: home, path } = find(s.to.name, env)
      if (slot.mode === 'need') {
        slot.thunk!.memo = value
        say({ t: 'keep', slot, value, line })
        return
      }
      const to = place(s.to, env)
      if (!to) throw new Error(`Line ${line}: ${show(s.to)} stands for ${slot.text ?? 'an array'}, which is not a variable, so nothing can be stored in it.`)
      const old = to.cell.value
      to.cell.value = value
      say({ t: 'set', slot, cell: to.cell, old, frame: home, path, line })
    } else if (s.k === 'call') call(s.e, env)
    else if (s.k === 'print') {
      const text = s.args.map((a) => valueText(evaluate(a, env))).join(' ')
      line = s.line
      out.push(text)
      say({ t: 'print', text, line })
    } else if (s.k === 'if') block(num(evaluate(s.c, env)) ? s.then : s.other, env)
    else if (s.k === 'while') {
      while (num(evaluate(s.c, env))) {
        block(s.body, env)
        line = s.line
      }
    } else if (s.k === 'return') throw new Return(s.e ? evaluate(s.e, env) : null)
    else block(s.body, env)
  }

  const names: Names = new Map()
  const globals: Frame = { n: 0, fn: '', label: 'globals', depth: 0, access: null, control: null, blocks: [names], live: true }
  all.push(globals)
  stack.push(globals)
  outer.set(globals, null)
  const env: Env = { frame: globals, blocks: globals.blocks }
  try {
    block(p.body, env, names)
    say({ t: 'start', frame: globals })
    line = p.fns.find((f) => f.name === 'main' && !f.inside)!.line
    call({ k: 'call', name: 'main', args: [] }, env)
  } catch (x) {
    if (x instanceof Gone) return { out, frames: all, gone: x.message }
    throw x
  }
  return { out, frames: all }
}
