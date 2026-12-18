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

  Objects (1.2.0, the code design view): a class's instance methods and base
  constructors pass `this` to __nxe, a derived constructor reports `this`
  once `super()` returns it, and an instance field's initializer reports its
  value. Each object is numbered the first time it is seen as `this`, and
  from then on its field writes are recorded:

    __nxe(id, this)           as above, with the object the method runs on
    __nxo(id, call, obj)      `super(...)` returned this object (its value)
    __nxf(id, this, value)    an instance field's initializer gave this value
    __nxm(id, obj, set)       `obj.f = v`, `obj.f += v`, `obj.f++`: `set` is an
                              arrow made here, `(__nxo) => __nxo.f = v`, so the
                              object is evaluated once, then the write runs
                              exactly as written (strictness, setters, private
                              names, evaluation order); its result is recorded
                              as before, and as a field of the object when the
                              object is one being followed. Left out where the
                              right side holds an await or yield (an arrow
                              cannot), and for logical assignments (&&= …),
                              which may not write at all.

  The rules from P00's test262 runs (RISKS.md R5) are kept: no call ever goes
  inside a directive prologue; files are parsed with their own strictness
  (modules strict, scripts by their directives); and nothing is re-read.
  Names starting with __nx are reserved and refused in learner code.
*/
import { parseProgram, type EsNode } from '../../../adapters/acorn.ts'
import { printProgram } from '../../../adapters/astring.ts'

export type StepKind = 'stmt' | 'assign' | 'update' | 'declare' | 'enter' | 'return' | 'await' | 'yield' | 'promise' | 'field' | 'object'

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
  /** for a method's entry and a field's initializer: the class it is written in (1.2.0) */
  cls?: string
  static?: boolean
  /** for `obj.f = …` and `obj.f++`: the field written (1.2.0) */
  field?: string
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
  /** threads mode (the program imports nexora:threads): functions can pause between statements so threads interleave (1.2.0) */
  threads?: boolean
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
const str = (v: string): EsNode => ({ ...P, type: 'Literal', value: v, raw: JSON.stringify(v) })
const thisExpr = (): EsNode => ({ ...P, type: 'ThisExpression' })
const arrow = (param: string, body: EsNode): EsNode => ({ ...P, type: 'ArrowFunctionExpression', id: null, params: [ident(param)], body, expression: true, generator: false, async: false })

/** Whether evaluating `n` may await or yield (nested functions are their own matter): such an expression cannot move into an arrow. */
function suspends(n: unknown): boolean {
  if (!n || typeof n !== 'object') return false
  if (Array.isArray(n)) return n.some(suspends)
  const node = n as EsNode
  if (node.type === 'AwaitExpression' || node.type === 'YieldExpression') return true
  if (FUNCTIONS.has(node.type) || node.type === 'ClassBody') return false
  for (const k of Object.keys(node)) if (k !== 'loc' && suspends(node[k])) return true
  return false
}

/** `obj.f` written as a plain member (not `super.f`, `obj[k]` or `obj?.f`): its field name, else null. */
function plainMember(n: EsNode): string | null {
  if (n.type !== 'MemberExpression' || n.computed || n.optional || n.object.type === 'Super') return null
  return n.property.type === 'PrivateIdentifier' ? `#${n.property.name}` : n.property.name
}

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

export function instrument(source: string, { file, module, base = 0, threads = false }: InstrumentOptions): Instrumented {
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
    /** the class whose body this is in, and whether it extends another */
    cls?: { name: string; derived: boolean }
    /** inside a derived class's constructor (or an arrow in it): `super()` gives `this` */
    derivedCtor?: boolean
    /** threads mode: inside a function that runs as a generator, so it may pause */
    gen?: boolean
    /** inside an optional chain (a?.b.c): its members are left as written */
    chain?: boolean
  }
  /** what a class member's function is: its class, static or not, a constructor or not */
  interface Member {
    cls: { name: string; derived: boolean }
    static: boolean
    ctor: boolean
    /** an accessor (get / set) */
    accessor?: boolean
  }

  // ---- threads mode (1.2.0) ----
  // A function that can pause (a "dual") keeps its signature and runs its body as a generator:
  //   function f(a) { return __nxdual(this, function* () { …body… }) }
  // Called from another pausable body through __nxinv, it hands back the generator, which the
  // caller runs with yield*, so the whole thread pauses at each statement (`yield __nxs(id)`).
  // Called from anywhere else (a constructor, a getter, a callback a built-in runs, the main
  // program), it runs to its end at once. Functions that are async or generators, accessors,
  // constructors, and functions using `arguments`, `super` or `new.target`, or with anything but
  // plain parameters, stay as they are (they run at once).
  const dualNodes = new WeakSet<EsNode>()
  const classDuals = new WeakMap<EsNode, { inst: string[]; stat: string[] }>()
  /** member expressions that are written, deleted, called or tagged: never turned into reads */
  const targets = new WeakSet<EsNode>()
  const markTargets = (p: EsNode | null | undefined): void => {
    if (!p) return
    if (p.type === 'MemberExpression') targets.add(p)
    else if (p.type === 'ArrayPattern') p.elements.forEach(markTargets)
    else if (p.type === 'ObjectPattern') p.properties.forEach((q: EsNode) => markTargets(q.type === 'RestElement' ? q.argument : q.value))
    else if (p.type === 'RestElement') markTargets(p.argument)
    else if (p.type === 'AssignmentPattern') markTargets(p.left)
    else if (p.type === 'ParenthesizedExpression') markTargets(p.expression)
  }
  /** whether a function's own body uses `arguments`, `super` or `new.target` (arrows inside share them) */
  const usesOwnScope = (n: unknown, top = true): boolean => {
    if (!n || typeof n !== 'object') return false
    if (Array.isArray(n)) return n.some((x) => usesOwnScope(x, false))
    const node = n as EsNode
    if (!top && (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ClassBody')) return false
    if ((node.type === 'Identifier' && node.name === 'arguments') || node.type === 'Super' || node.type === 'MetaProperty') return true
    for (const k of Object.keys(node)) if (k !== 'loc' && usesOwnScope(node[k], false)) return true
    return false
  }
  const canPause = (n: EsNode, member?: Member): boolean =>
    threads && !n.async && !n.generator && !(member && (member.ctor || member.accessor)) &&
    n.params.every((q: EsNode) => q.type === 'Identifier' || (q.type === 'RestElement' && q.argument.type === 'Identifier')) &&
    !usesOwnScope(n.body)
  const yieldStar = (argument: EsNode): EsNode => ({ ...P, type: 'YieldExpression', delegate: true, argument })
  const pause = (argument: EsNode | null = null): EsNode => ({ ...P, type: 'YieldExpression', delegate: false, argument })
  const voidZero = (): EsNode => ({ ...P, type: 'UnaryExpression', operator: 'void', prefix: true, argument: num(0) })
  const arrow2 = (a: string, b: string, body: EsNode): EsNode => ({ ...P, type: 'ArrowFunctionExpression', id: null, params: [ident(a), ident(b)], body, expression: true, generator: false, async: false })
  /** `(o, v) => o.f = v` and `(o) => o.f` for a member as written (private names included) */
  const setter = (m: EsNode): EsNode => arrow2('__nxo', '__nxw', { ...P, type: 'AssignmentExpression', operator: '=', left: { ...m, object: ident('__nxo') }, right: ident('__nxw') })
  const getter = (m: EsNode): EsNode => arrow('__nxo', { ...m, object: ident('__nxo') })

  // in a pausable body each step is also a point where the thread may pause
  const stepFor = (s: EsNode, ctx?: Ctx): EsNode => {
    const step = call('__nxs', [num(add({ kind: 'stmt', node: s.type }, s))])
    return stmt(ctx?.gen ? pause(step) : step)
  }

  /** A statement list: a step before each statement (never before directives or imports), captures after destructuring declarations. */
  const list = (body: EsNode[], ctx: Ctx, allowDirectives: boolean): EsNode[] => {
    const out = listBody(body, ctx, allowDirectives)
    // threads mode: function declarations are hoisted, so they are registered before anything runs
    const declared = body.map((s) => (s.type === 'ExportNamedDeclaration' || s.type === 'ExportDefaultDeclaration' ? s.declaration : s)).filter((s: EsNode | null) => s?.type === 'FunctionDeclaration' && s.id && dualNodes.has(s))
    if (!declared.length) return out
    let i = 0
    while (allowDirectives && i < out.length && out[i].type === 'ExpressionStatement' && typeof out[i].directive === 'string') i++
    out.splice(i, 0, ...declared.map((d: EsNode) => stmt(call('__nxreg', [ident(d.id.name)]))))
    return out
  }
  const listBody = (body: EsNode[], ctx: Ctx, allowDirectives: boolean): EsNode[] => {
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
      out.push(stepFor(s, ctx))
      out.push(visit(s, ctx))
      // threads mode: a class's pausable methods are registered as soon as it exists
      const klass = s.type === 'ClassDeclaration' ? s : (s.type === 'ExportNamedDeclaration' || s.type === 'ExportDefaultDeclaration') && s.declaration?.type === 'ClassDeclaration' ? s.declaration : null
      const cd = klass && classDuals.get(klass)
      if (cd && klass.id && (cd.inst.length || cd.stat.length)) out.push(stmt(call('__nxregc', [ident(klass.id.name), arr(cd.inst.map(str)), arr(cd.stat.map(str))])))
      const decl = s.type === 'VariableDeclaration' ? s : s.type === 'ExportNamedDeclaration' && s.declaration?.type === 'VariableDeclaration' ? s.declaration : null
      if (decl && !(ctx.inWith && decl.kind === 'var')) {
        // destructured names, and names given an anonymous function (left unwrapped so it keeps its name)
        const names = decl.declarations.filter((d: EsNode) => d.id.type !== 'Identifier' || isAnonymousDefinition(d.init)).flatMap((d: EsNode) => boundNames(d.id))
        if (names.length) out.push(stmt(call('__nxd', [num(add({ kind: 'declare', names }, s)), arr(names.map(ident))])))
        // threads mode: `const work = () => …` is registered by its name (wrapping it would lose the name)
        for (const d of decl.declarations) {
          if (d.id.type !== 'Identifier' || !isAnonymousDefinition(d.init)) continue
          if (dualNodes.has(d.init)) out.push(stmt(call('__nxreg', [ident(d.id.name)])))
          const cd = classDuals.get(d.init)
          if (cd && (cd.inst.length || cd.stat.length)) out.push(stmt(call('__nxregc', [ident(d.id.name), arr(cd.inst.map(str)), arr(cd.stat.map(str))])))
        }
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
  const fn = (n: EsNode, ctx: Ctx, hint?: string, member?: Member): EsNode => {
    const name = fnName(n, hint)
    // an arrow keeps its surroundings' `this` (and `super()` in a derived constructor)
    const isArrow = n.type === 'ArrowFunctionExpression'
    const dual = canPause(n, member)
    if (dual) dualNodes.add(n)
    const inner: Ctx = { inWith: false, fnName: name, cls: ctx.cls }
    const params = n.params.map((p: EsNode) => visit(p, inner))
    inner.derivedCtor = isArrow ? ctx.derivedCtor : !!member && member.ctor && member.cls.derived
    const enterId = add({ kind: 'enter', name, ...(member ? { cls: member.cls.name, ...(member.static ? { static: true } : {}) } : {}) }, n)
    // the object an instance method runs on (a derived constructor's `this` exists only after super())
    const passThis = !!member && !member.static && !(member.ctor && member.cls.derived)
    let directives: EsNode[] = []
    let rest: EsNode[]
    inner.gen = dual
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
    const enter: EsNode = { ...P, type: 'VariableDeclaration', kind: 'const', declarations: [{ ...P, type: 'VariableDeclarator', id: ident('__nxc'), init: call('__nxe', passThis ? [num(enterId), thisExpr()] : [num(enterId)]) }] }
    // the parameters as bound, read once the call has begun (the Project map shows them as the call's arguments)
    const paramNames = n.params.flatMap((p: EsNode) => boundNames(p))
    // Its site is numbered after the whole program (late), so every other site keeps the number it had before parameters were recorded.
    const bind: EsNode[] = paramNames.length ? [stmt(call('__nxd', [later({ kind: 'declare', names: paramNames }, n.params[0]), arr(paramNames.map(ident))]))] : []
    const guarded: EsNode = { ...P, type: 'TryStatement', block: block([...bind, ...rest]), handler: null, finalizer: block([stmt(call('__nxx', [num(enterId), ident('__nxc')]))]) }
    if (dual) {
      // the body as a generator, run with this function's `this`; directives stay outside (they decide the parameters' strictness too)
      const gen: EsNode = { ...P, type: 'FunctionExpression', id: null, params: [], generator: true, async: false, expression: false, body: block([enter, guarded]) }
      return { ...n, params, expression: false, body: block([...directives, { ...P, type: 'ReturnStatement', argument: call('__nxdual', [thisExpr(), gen]) }]) }
    }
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
        markTargets(n.left)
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
        markTargets(n.left)
        const right = visit(n.right, ctx, n.left.type === 'Identifier' ? n.left.name : undefined)
        const field = plainMember(n.left)
        if (field !== null && ctx.gen && !ctx.chain && !['&&=', '||=', '??='].includes(n.operator)) {
          // threads mode: work out the value, pause, then write it (a read-modify-write is where a race happens)
          const id = add({ kind: 'assign', name, field }, n)
          const obj = visit(n.left.object, ctx)
          const target = n.operator === '=' ? obj : call('__nxread', [obj, getter(n.left), str(field)])
          return call('__nxmt', [num(id), target, setter(n.left), str(field), str(n.operator), right, pause()])
        }
        if (field !== null && !['&&=', '||=', '??='].includes(n.operator) && !suspends(n.right)) {
          // obj.f = v: the object once, then the write exactly as written, inside an arrow
          const id = add({ kind: 'assign', name, field }, n)
          return call('__nxm', [num(id), visit(n.left.object, ctx), arrow('__nxo', { ...n, left: { ...n.left, object: ident('__nxo') }, right }), str(field)])
        }
        const id = add({ kind: 'assign', name }, n)
        // Plain `x = e` / `o.p = e`: capture e's value on its way in (unless e is an anonymous
        // function, which must stay the direct right-hand side to receive its name).
        // `(fn) = function () {}`: a parenthesised name gives no name (the spec's IsIdentifierRef), so wrapping is right there.
        const named = n.left.type === 'Identifier' && !source.slice(n.start, n.left.start).includes('(') && isAnonymousDefinition(n.right)
        if (n.operator === '=' && n.left.type !== 'ObjectPattern' && n.left.type !== 'ArrayPattern' && !named) return { ...n, left: visit(n.left, ctx), right: call('__nxv', [num(id), right]) }
        // Compound, logical and destructuring assignments: the expression's own value is the stored value (or the assigned value).
        return call('__nxv', [num(id), { ...n, left: visit(n.left, ctx), right }])
      }
      case 'UpdateExpression': {
        markTargets(n.argument)
        const field = plainMember(n.argument)
        if (field !== null && ctx.gen && !ctx.chain) {
          const id = add({ kind: 'update', name: text(n.argument), op: n.operator, prefix: n.prefix, field }, n)
          const target = call('__nxread', [visit(n.argument.object, ctx), getter(n.argument), str(field)])
          return call('__nxmt', [num(id), target, setter(n.argument), str(field), str(n.operator), { ...P, type: 'Literal', value: !!n.prefix, raw: String(!!n.prefix) }, pause()])
        }
        if (field !== null) {
          const id = add({ kind: 'update', name: text(n.argument), op: n.operator, prefix: n.prefix, field }, n)
          return call('__nxm', [num(id), visit(n.argument.object, ctx), arrow('__nxo', { ...n, argument: { ...n.argument, object: ident('__nxo') } }), str(field)])
        }
        return call('__nxu', [num(add({ kind: 'update', name: text(n.argument), op: n.operator, prefix: n.prefix }, n)), { ...n, argument: visit(n.argument, ctx) }])
      }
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
        return fn(n, ctx, hint)
      case 'FunctionExpression':
      case 'ArrowFunctionExpression': {
        const out = fn(n, ctx, hint)
        // threads mode: registered where it is made, unless it is being given a name (then by that name, after)
        return dualNodes.has(n) && (hint === undefined || n.id) ? call('__nxreg', [out]) : out
      }
      case 'ClassDeclaration':
      case 'ClassExpression': {
        const inClass: Ctx = { ...ctx, gen: false, chain: false, cls: { name: n.id?.name ?? hint ?? '(anonymous class)', derived: !!n.superClass } }
        const out = { ...n, superClass: n.superClass && visit(n.superClass, ctx), body: visit(n.body, inClass) }
        if (threads) {
          const named = (m: EsNode) => (m.computed ? null : m.key.type === 'PrivateIdentifier' ? null : String(m.key.name ?? m.key.value))
          const duals = n.body.body.filter((m: EsNode) => m.type === 'MethodDefinition' && m.kind === 'method' && dualNodes.has(m.value) && named(m))
          classDuals.set(n, { inst: duals.filter((m: EsNode) => !m.static).map(named), stat: duals.filter((m: EsNode) => m.static).map(named) })
        }
        return out
      }
      case 'AssignmentPattern':
        // a default (`{ f = () => {} }`) names an anonymous function after its binding: pass the name on, so it is not wrapped
        return { ...n, left: visit(n.left, ctx), right: visit(n.right, ctx, n.left.type === 'Identifier' ? n.left.name : undefined) }
      case 'ChainExpression':
        return { ...n, expression: visit(n.expression, { ...ctx, chain: true }) }
      case 'TaggedTemplateExpression':
        // a tagged member (o.tag`…`) is called on its object: left as written
        targets.add(n.tag)
        break
      case 'UnaryExpression':
        if (n.operator === 'delete') targets.add(n.argument)
        break
      case 'MemberExpression': {
        // threads mode: reading a field may race with another thread's write, so reads in a pausable body are seen
        const field = plainMember(n)
        if (!ctx.gen || ctx.chain || targets.has(n) || field === null) break
        return call('__nxget', [visit(n.object, ctx), getter(n), str(field)])
      }
      case 'CallExpression':
        if (n.callee.type === 'MemberExpression') targets.add(n.callee)
        if (ctx.gen && !ctx.chain && !n.optional) {
          // a call that may pause: the callee hands back its generator, run here with yield*
          const args = arr(n.arguments.map((a: EsNode) => visit(a, ctx)))
          if (n.callee.type === 'Identifier' && n.callee.name !== 'eval') return yieldStar(call('__nxg', [call('__nxinv', [visit(n.callee, ctx), voidZero(), args])]))
          const m = n.callee
          if (m.type === 'MemberExpression' && !m.optional && m.object.type !== 'Super' && m.property.type !== 'PrivateIdentifier') {
            const key = m.computed ? visit(m.property, ctx) : str(m.property.name)
            return yieldStar(call('__nxg', [call('__nxinvm', [call('__nxpair', [visit(m.object, ctx), key]), args])]))
          }
        }
        if (n.callee.type === 'Super' && ctx.derivedCtor) {
          // super(...) returns the new object: from here on it is followed
          // numbered late, like parameters, so every older site keeps its number
          return call('__nxo', [later({ kind: 'object', name: ctx.fnName }, n), ident('__nxc'), { ...n, arguments: n.arguments.map((a: EsNode) => visit(a, ctx)) }])
        }
        break
      case 'Property':
        if (n.value && FUNCTIONS.has(n.value.type)) return { ...n, key: n.computed ? visit(n.key, ctx) : n.key, value: fn(n.value, ctx, n.key.name ?? n.key.value) }
        break
      case 'MethodDefinition': {
        const member: Member | undefined = ctx.cls ? { cls: ctx.cls, static: !!n.static, ctor: n.kind === 'constructor', accessor: n.kind === 'get' || n.kind === 'set' } : undefined
        return { ...n, key: n.computed ? visit(n.key, ctx) : n.key, value: fn(n.value, ctx, n.key.name ?? n.key.value, member) }
      }
      case 'PropertyDefinition': {
        if (n.value && FUNCTIONS.has(n.value.type)) return { ...n, key: n.computed ? visit(n.key, ctx) : n.key, value: fn(n.value, ctx, n.key.name ?? n.key.value) }
        // an instance field's first value, on the object being made (not for computed names, or an anonymous class, which must keep its name)
        if (n.static || n.computed || !ctx.cls || isAnonymousDefinition(n.value)) break
        const fieldName = n.key.type === 'PrivateIdentifier' ? `#${n.key.name}` : String(n.key.name ?? n.key.value)
        const value = n.value ? visit(n.value, { ...ctx, derivedCtor: false }) : ({ ...P, type: 'UnaryExpression', operator: 'void', prefix: true, argument: num(0) } as EsNode)
        return { ...n, value: call('__nxf', [later({ kind: 'field', name: fieldName, cls: ctx.cls.name }, n), thisExpr(), value, str(fieldName)]) }
      }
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
