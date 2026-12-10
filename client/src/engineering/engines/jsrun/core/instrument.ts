/*
  jsrun's instrumentation pass (ENGINES.md §5). It parses a file with acorn,
  adds recording calls, and prints it back with astring. The calls are
  functions the host's prelude defines inside QuickJS; they record into an
  array the host reads in batches.

  What is recorded, and how (each call's first argument indexes `table`, which
  keeps the original file, line and column, so the Code pane always lights
  the right line):

    __nxs(id)                 before each statement: a step on that line
    __nxv(id, value)          the value an assignment or declaration stores;
                              the expression's own value is captured and passed
                              on, never read back afterwards (RISKS.md R5:
                              reading `x` again would run getters, `with`
                              scopes and proxies a second time)
    __nxu(id, result)         x++ / --x: the expression's result (the host
                              works out the new value from it)
    __nxd(id, [a, b])         names bound by a destructuring declaration, or a
                              function's parameters, read once the declaration
                              has run or the call has begun (safe: they are new
                              bindings), never inside `with`
    __nxe(id) / __nxx(id, c)  function entry, and exit in a `finally`, so the
                              call stack is right even when an error unwinds it
    __nxr(id, value)          a function's return value
    __nxa(id, c, v) / __nxw(id, c, v)  an await or yield suspending and
                              resuming (c: the call, so the stack is right)
    __nxp(id, executor) / __nxq(id, promise)  a `new Promise(...)` in the
                              learner's code, so its settling is recorded

  The rules from P00's test262 runs (RISKS.md R5) are kept: no call ever goes
  inside a directive prologue; files are parsed with their own strictness
  (modules strict, scripts by their directives); and nothing is re-read.
  Names starting with __nx are reserved and refused in learner code.
*/
import { parseProgram, type EsNode } from '../../../adapters/acorn.ts'
import { printProgram } from '../../../adapters/astring.ts'

export type StepKind = 'stmt' | 'assign' | 'update' | 'declare' | 'enter' | 'return' | 'await' | 'yield' | 'promise'

export interface StepInfo {
  kind: StepKind
  file: string
  line: number
  col: number
  /** the assigned target as written ('x', 'a[j]'), the function's name, or the declared names */
  name?: string
  names?: string[]
  /** for updates: '++' or '--', and whether it is written before the name */
  op?: '++' | '--'
  prefix?: boolean
  /** for statements: the statement's type (ForStatement, ReturnStatement…) */
  node?: string
}

export interface Instrumented {
  code: string
  /** entries for ids base, base + 1, … */
  table: StepInfo[]
}

export interface InstrumentOptions {
  file: string
  module: boolean
  /** the first id to give out, so several files share one table */
  base?: number
}

export const RESERVED_PREFIX = '__nx'

export class InstrumentError extends Error {
  line: number
  col: number
  constructor(message: string, line: number, col: number) {
    super(message)
    this.name = 'SyntaxError'
    this.line = line
    this.col = col
  }
}

// ---- tiny ESTree builders (positions are not needed: every call names its source by id) ----
const P = { start: 0, end: 0 }
const ident = (name: string): EsNode => ({ ...P, type: 'Identifier', name })
const num = (n: number): EsNode => ({ ...P, type: 'Literal', value: n, raw: String(n) })
const call = (fn: string, args: EsNode[]): EsNode => ({ ...P, type: 'CallExpression', callee: ident(fn), arguments: args, optional: false })
const stmt = (expression: EsNode): EsNode => ({ ...P, type: 'ExpressionStatement', expression })
const block = (body: EsNode[]): EsNode => ({ ...P, type: 'BlockStatement', body })
const arr = (elements: EsNode[]): EsNode => ({ ...P, type: 'ArrayExpression', elements })

/** An anonymous function, arrow or class: assigning one to a name gives it that name, so it must stay the direct right-hand side. */
const isAnonymousDefinition = (n: EsNode | null | undefined): boolean =>
  !!n && (n.type === 'ArrowFunctionExpression' || ((n.type === 'FunctionExpression' || n.type === 'ClassExpression') && !n.id))

const LOOPS = new Set(['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement'])
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'])

/** Names a binding pattern introduces, in source order. */
function boundNames(pattern: EsNode | null | undefined, out: string[] = []): string[] {
  if (!pattern) return out
  switch (pattern.type) {
    case 'Identifier':
      out.push(pattern.name)
      break
    case 'ObjectPattern':
      for (const p of pattern.properties) boundNames(p.type === 'RestElement' ? p.argument : p.value, out)
      break
    case 'ArrayPattern':
      for (const e of pattern.elements) boundNames(e, out)
      break
    case 'RestElement':
      boundNames(pattern.argument, out)
      break
    case 'AssignmentPattern':
      boundNames(pattern.left, out)
      break
  }
  return out
}

export function instrument(source: string, { file, module, base = 0 }: InstrumentOptions): Instrumented {
  let ast: EsNode
  try {
    ast = parseProgram(source, { module })
  } catch (e) {
    const err = e as { message: string; loc?: { line: number; column: number } }
    throw new InstrumentError(err.message.replace(/\s*\(\d+:\d+\)$/, ''), err.loc?.line ?? 1, (err.loc?.column ?? 0) + 1)
  }
  const table: StepInfo[] = []
  const text = (n: EsNode) => source.slice(n.start, n.end)
  const add = (info: Omit<StepInfo, 'file' | 'line' | 'col'>, at: EsNode): number => {
    table.push({ ...info, file, line: at.loc?.start.line ?? 1, col: (at.loc?.start.column ?? 0) + 1 })
    return base + table.length - 1
  }

  /** A site numbered once the program has been visited: its number literal is filled in then. */
  const late: { lit: EsNode; info: Omit<StepInfo, 'file' | 'line' | 'col'>; at: EsNode }[] = []
  const later = (info: Omit<StepInfo, 'file' | 'line' | 'col'>, at: EsNode): EsNode => {
    const lit = num(-1)
    late.push({ lit, info, at })
    return lit
  }

  // Refuse the reserved names before changing anything.
  const scan = (n: unknown): void => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) return n.forEach(scan)
    const node = n as EsNode
    if ((node.type === 'Identifier' || node.type === 'PrivateIdentifier') && String(node.name).startsWith(RESERVED_PREFIX))
      throw new InstrumentError(`names starting with ${RESERVED_PREFIX} are reserved for the course's recorder`, node.loc?.start.line ?? 1, (node.loc?.start.column ?? 0) + 1)
    for (const k of Object.keys(node)) if (k !== 'loc') scan(node[k])
  }
  scan(ast)

  interface Ctx {
    inWith: boolean
    fnName?: string
  }

  const stepFor = (s: EsNode): EsNode => stmt(call('__nxs', [num(add({ kind: 'stmt', node: s.type }, s))]))

  /** A statement list: a step before each statement (never before directives or imports), captures after destructuring declarations. */
  const list = (body: EsNode[], ctx: Ctx, allowDirectives: boolean): EsNode[] => {
    const out: EsNode[] = []
    let prologue = allowDirectives
    for (const s of body) {
      if (prologue && s.type === 'ExpressionStatement' && typeof s.directive === 'string') {
        out.push(s)
        continue
      }
      prologue = false
      if (s.type === 'ImportDeclaration' || s.type === 'FunctionDeclaration' || s.type === 'EmptyStatement') {
        out.push(visit(s, ctx))
        continue
      }
      out.push(stepFor(s))
      out.push(visit(s, ctx))
      const decl = s.type === 'VariableDeclaration' ? s : s.type === 'ExportNamedDeclaration' && s.declaration?.type === 'VariableDeclaration' ? s.declaration : null
      if (decl && !(ctx.inWith && decl.kind === 'var')) {
        // destructured names, and names given an anonymous function (left unwrapped so it keeps its name)
        const names = decl.declarations.filter((d: EsNode) => d.id.type !== 'Identifier' || isAnonymousDefinition(d.init)).flatMap((d: EsNode) => boundNames(d.id))
        if (names.length) out.push(stmt(call('__nxd', [num(add({ kind: 'declare', names }, s)), arr(names.map(ident))])))
      }
    }
    return out
  }

  /**
   * A loop body that has no statement of its own (`for (;;) {}`, `while (x);`) still counts a step
   * each time round, so an endless empty loop meets the step limit. It is written as a block-scoped
   * declaration, whose completion value is empty: a loop's completion value stays what it was.
   */
  const loopTick = (loop: EsNode, body: EsNode | null): EsNode | null => {
    const empty = !body || body.type === 'EmptyStatement' || (body.type === 'BlockStatement' && body.body.length === 0)
    if (!empty) return body
    const tick: EsNode = { ...P, type: 'VariableDeclaration', kind: 'let', declarations: [{ ...P, type: 'VariableDeclarator', id: ident('__nxt'), init: call('__nxs', [num(add({ kind: 'stmt', node: loop.type }, loop))]) }] }
    return block([tick])
  }

  /** A single-statement body (if, loops, with): wrapped in a block with its step. */
  const single = (s: EsNode | null, ctx: Ctx, wrapFunctions: boolean): EsNode | null => {
    if (!s) return s
    if (s.type === 'BlockStatement') return visit(s, ctx)
    if (s.type === 'FunctionDeclaration' && !wrapFunctions) return visit(s, ctx)
    if (s.type === 'EmptyStatement') return s
    return block([stepFor(s), visit(s, ctx)])
  }

  const fnName = (n: EsNode, hint?: string) => n.id?.name ?? hint ?? '(anonymous)'

  /** A function: entry and exit around its body, the directives kept first. */
  const fn = (n: EsNode, _ctx: Ctx, hint?: string): EsNode => {
    const name = fnName(n, hint)
    const inner: Ctx = { inWith: false, fnName: name }
    const params = n.params.map((p: EsNode) => visit(p, inner))
    const enterId = add({ kind: 'enter', name }, n)
    let directives: EsNode[] = []
    let rest: EsNode[]
    if (n.body.type === 'BlockStatement') {
      const body = list(n.body.body, inner, true)
      let i = 0
      while (i < body.length && body[i].type === 'ExpressionStatement' && typeof body[i].directive === 'string') i++
      directives = body.slice(0, i)
      rest = body.slice(i)
    } else {
      const retId = add({ kind: 'return', name }, n.body)
      rest = [{ ...P, type: 'ReturnStatement', argument: call('__nxr', [num(retId), visit(n.body, inner)]) }]
    }
    const enter: EsNode = { ...P, type: 'VariableDeclaration', kind: 'const', declarations: [{ ...P, type: 'VariableDeclarator', id: ident('__nxc'), init: call('__nxe', [num(enterId)]) }] }
    // the parameters as bound, read once the call has begun (the Project map shows them as the call's arguments)
    const paramNames = n.params.flatMap((p: EsNode) => boundNames(p))
    // Its site is numbered after the whole program (late), so every other site keeps the number it had before parameters were recorded.
    const bind: EsNode[] = paramNames.length ? [stmt(call('__nxd', [later({ kind: 'declare', names: paramNames }, n.params[0]), arr(paramNames.map(ident))]))] : []
    const guarded: EsNode = { ...P, type: 'TryStatement', block: block([...bind, ...rest]), handler: null, finalizer: block([stmt(call('__nxx', [num(enterId), ident('__nxc')]))]) }
    return { ...n, params, expression: false, body: block([...directives, enter, guarded]) }
  }

  const visit = (n: EsNode, ctx: Ctx, hint?: string): EsNode => {
    if (!n || typeof n !== 'object') return n
    switch (n.type) {
      case 'Program':
        return { ...n, body: list(n.body, ctx, true) }
      case 'BlockStatement':
      case 'StaticBlock':
        return { ...n, body: list(n.body, ctx, false) }
      case 'SwitchCase':
        return { ...n, test: n.test && visit(n.test, ctx), consequent: list(n.consequent, ctx, false) }
      case 'IfStatement':
        return { ...n, test: visit(n.test, ctx), consequent: single(n.consequent, ctx, false), alternate: single(n.alternate, ctx, false) }
      case 'WithStatement':
        // Nothing inside `with` is recorded: there even looking up the recorder's own names would go
        // through the object (a getter or a Proxy would see it). `with` is legacy, sloppy-mode only.
        return { ...n, object: visit(n.object, ctx) }
      case 'LabeledStatement':
        // Never wrap the labelled statement itself: `continue label` must still name a loop.
        return { ...n, body: LOOPS.has(n.body.type) ? visit(n.body, ctx) : single(n.body, ctx, false) }
      case 'ForStatement':
        return { ...n, init: n.init && visit(n.init, ctx), test: n.test && visit(n.test, ctx), update: n.update && visit(n.update, ctx), body: loopTick(n, single(n.body, ctx, true)) }
      case 'ForInStatement':
      case 'ForOfStatement': {
        const body = loopTick(n, single(n.body, ctx, true))
        // A fresh binding per iteration (for (const x of xs)) is read safely at the top of the body.
        if (n.left.type === 'VariableDeclaration' && !(ctx.inWith && n.left.kind === 'var') && body?.type === 'BlockStatement') {
          const names = n.left.declarations.flatMap((d: EsNode) => boundNames(d.id))
          if (names.length) body.body.unshift(stmt(call('__nxd', [num(add({ kind: 'declare', names }, n.left)), arr(names.map(ident))])))
        }
        return { ...n, left: n.left.type === 'VariableDeclaration' ? n.left : visit(n.left, ctx), right: visit(n.right, ctx), body }
      }
      case 'WhileStatement':
        return { ...n, test: visit(n.test, ctx), body: loopTick(n, single(n.body, ctx, true)) }
      case 'DoWhileStatement':
        return { ...n, body: loopTick(n, single(n.body, ctx, true)), test: visit(n.test, ctx) }
      case 'VariableDeclaration':
        return {
          ...n,
          declarations: n.declarations.map((d: EsNode) => {
            const init = d.init && visit(d.init, ctx, d.id.type === 'Identifier' ? d.id.name : undefined)
            if (init && d.id.type === 'Identifier' && !isAnonymousDefinition(d.init)) return { ...d, init: call('__nxv', [num(add({ kind: 'assign', name: d.id.name }, d)), init]) }
            return { ...d, id: visit(d.id, ctx), init }
          }),
        }
      case 'AssignmentExpression': {
        const name = text(n.left)
        const right = visit(n.right, ctx, n.left.type === 'Identifier' ? n.left.name : undefined)
        const id = add({ kind: 'assign', name }, n)
        // Plain `x = e` / `o.p = e`: capture e's value on its way in (unless e is an anonymous
        // function, which must stay the direct right-hand side to receive its name).
        // `(fn) = function () {}`: a parenthesised name gives no name (the spec's IsIdentifierRef), so wrapping is right there.
        const named = n.left.type === 'Identifier' && !source.slice(n.start, n.left.start).includes('(') && isAnonymousDefinition(n.right)
        if (n.operator === '=' && n.left.type !== 'ObjectPattern' && n.left.type !== 'ArrayPattern' && !named) return { ...n, left: visit(n.left, ctx), right: call('__nxv', [num(id), right]) }
        // Compound, logical and destructuring assignments: the expression's own value is the stored value (or the assigned value).
        return call('__nxv', [num(id), { ...n, left: visit(n.left, ctx), right }])
      }
      case 'UpdateExpression':
        return call('__nxu', [num(add({ kind: 'update', name: text(n.argument), op: n.operator, prefix: n.prefix }, n)), { ...n, argument: visit(n.argument, ctx) }])
      case 'ReturnStatement':
        if (!n.argument) return n
        return { ...n, argument: call('__nxr', [num(add({ kind: 'return', name: ctx.fnName }, n)), visit(n.argument, ctx)]) }
      case 'AwaitExpression': {
        const id = add({ kind: 'await', name: ctx.fnName }, n)
        // the call id (__nxc) says which frame leaves the stack and comes back; 0 at a module's top level
        const c = ctx.fnName ? ident('__nxc') : num(0)
        return call('__nxw', [num(id), c, { ...n, argument: call('__nxa', [num(id), c, visit(n.argument, ctx)]) }])
      }
      case 'YieldExpression': {
        if (n.delegate) return { ...n, argument: visit(n.argument, ctx) }
        const id = add({ kind: 'yield', name: ctx.fnName }, n)
        return call('__nxw', [num(id), ident('__nxc'), { ...n, argument: call('__nxa', [num(id), ident('__nxc'), n.argument ? visit(n.argument, ctx) : ident('undefined')]) }])
      }
      case 'NewExpression':
        if (n.callee.type === 'Identifier' && n.callee.name === 'Promise' && n.arguments.length >= 1) {
          const id = add({ kind: 'promise' }, n)
          const args = n.arguments.map((a: EsNode) => visit(a, ctx))
          return call('__nxq', [num(id), { ...n, arguments: [call('__nxp', [num(id), args[0]]), ...args.slice(1)] }])
        }
        break
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        return fn(n, ctx, hint)
      case 'Property':
        if (n.value && FUNCTIONS.has(n.value.type)) return { ...n, key: n.computed ? visit(n.key, ctx) : n.key, value: fn(n.value, ctx, n.key.name ?? n.key.value) }
        break
      case 'MethodDefinition':
      case 'PropertyDefinition':
        if (n.value && FUNCTIONS.has(n.value.type)) return { ...n, key: n.computed ? visit(n.key, ctx) : n.key, value: fn(n.value, ctx, n.key.name ?? n.key.value) }
        break
    }
    // Everything else: visit children.
    const out: EsNode = { ...n }
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k === 'type') continue
      const v = n[k]
      if (Array.isArray(v)) out[k] = v.map((c) => (c && typeof c === 'object' && typeof c.type === 'string' ? visit(c, ctx) : c))
      else if (v && typeof v === 'object' && typeof v.type === 'string') out[k] = visit(v, ctx)
    }
    return out
  }

  const program = visit(ast, { inWith: false })
  for (const x of late) {
    const id = add(x.info, x.at)
    x.lit.value = id
    x.lit.raw = String(id)
  }
  return { code: printProgram(program), table }
}
