/*
 * The expression lens (after Thonny's expression stepping, Annamaa 2015): a
 * step's line shown with its values filled in, then worked out.
 *
 *   x = 8 + 12              →  x = 20
 *   if (a[j] > a[j+1])      →  5 > 1  →  true
 *   total += a[i] * 2       →  total = 10 + 4 * 2  →  total = 18
 *
 * Values come from the program's own state: what the variables held just
 * before the line ran (for a C-style `for` header, its condition is read
 * with the values after its update, which is when it is tested). Working
 * out uses a small parser for the arithmetic and logic every language
 * shares, with each language's own division and remainder; anything else
 * (a call, a string method) is left as filled-in text with no made-up
 * result. Nothing is ever run with eval.
 */

export type LensValue = number | string | boolean | null
/** A map or dict: looked up by key (freq['a']). */
export interface LensDict {
  dict: true
  get: (key: LensValue) => LensValueOrList | undefined
}
export type LensValueOrList = LensValue | LensValue[] | LensValue[][] | LensDict | LensValueOrList[]

export interface LensInput {
  /** The source line. */
  line: string
  /** 'cpp', 'c', 'java', 'python', 'js', 'go', 'rust', 'csharp', 'kotlin', 'swift'. */
  lang: string
  /** Variables just before the line ran: scalars, lists of scalars, lists of lists. */
  before: (name: string) => LensValueOrList | undefined
  /** Variables just after it ran. */
  after: (name: string) => LensValueOrList | undefined
}

export interface Lens {
  kind: 'assign' | 'cond' | 'return'
  /** The stages, first the code, last the result (never two the same in a row). */
  parts: string[]
}

/** Python, whatever the id says (python, python3, pypy3). */
const PY = { has: (lang: string) => /^(python|py)/i.test(lang) }
const KEYWORDS = new Set([
  'if', 'else', 'elif', 'while', 'for', 'return', 'and', 'or', 'not', 'in', 'is', 'true', 'false', 'True', 'False', 'None', 'null', 'nil', 'nullptr',
  'int', 'long', 'short', 'char', 'double', 'float', 'bool', 'boolean', 'auto', 'const', 'unsigned', 'signed', 'var', 'let', 'val', 'string', 'String',
  'size_t', 'll', 'ull', 'ld', 'static', 'final', 'new', 'this', 'self', 'sizeof', 'struct', 'vector', 'std', 'mut', 'usize', 'i32', 'i64', 'u32', 'u64', 'f64',
])
const TYPE_WORDS = /^(?:(?:unsigned|signed|const|static|final|long|short|let|var|val|mut|auto)\s+)*(?:int|long|short|char|double|float|bool|boolean|auto|ll|ull|ld|size_t|int64_t|int32_t|uint64_t|uint32_t|String|string|var|let|val|const|usize|i32|i64|u32|u64|f64)\b\s*(?:mut\s+)?/

/* ------------------------------------------------------------ formatting */

export function fmtValue(v: LensValue, lang: string): string {
  if (v === null) return PY.has(lang) ? 'None' : 'null'
  if (typeof v === 'boolean') return PY.has(lang) ? (v ? 'True' : 'False') : v ? 'true' : 'false'
  if (typeof v === 'number') {
    if (Number.isInteger(v)) return String(v)
    return String(Number(v.toPrecision(6)))
  }
  return JSON.stringify(v)
}

/* ------------------------------------------------------------- cleaning */

function stripComment(line: string, lang: string): string {
  let out = ''
  let q: string | null = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) {
      out += ch
      if (ch === '\\') {
        out += line[++i] ?? ''
        continue
      }
      if (ch === q) q = null
      continue
    }
    if (ch === '"' || ch === "'") {
      q = ch
      out += ch
      continue
    }
    if (PY.has(lang) && ch === '#') break
    if (!PY.has(lang) && ch === '/' && line[i + 1] === '/') break
    out += ch
  }
  return out
}

/** Split at a character that is not inside brackets or quotes. */
function splitTop(s: string, sep: string): string[] {
  const out: string[] = []
  let depth = 0
  let q: string | null = null
  let cur = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (q) {
      cur += ch
      if (ch === '\\') cur += s[++i] ?? ''
      else if (ch === q) q = null
      continue
    }
    if (ch === '"' || ch === "'") q = ch
    else if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch)) depth--
    if (ch === sep && depth === 0) {
      out.push(cur)
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur)
  return out
}

/** The text inside one pair of outer brackets, when they enclose all of it. */
function unwrap(s: string): string {
  let t = s.trim()
  while (t.startsWith('(') && t.endsWith(')')) {
    let depth = 0
    let whole = true
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '(') depth++
      else if (t[i] === ')') depth--
      if (depth === 0 && i < t.length - 1) {
        whole = false
        break
      }
    }
    if (!whole) break
    t = t.slice(1, -1).trim()
  }
  return t
}

/* ---------------------------------------------------------- substitution */

type Lookup = (name: string) => LensValueOrList | undefined

function isDict(v: LensValueOrList | undefined): v is LensDict {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as LensDict).dict === true
}

/** A target with its indexes worked out: freq[c] → freq['a'], g[r][c] → g[1][2]. */
function targetLabel(target: string, look: Lookup, lang: string): string {
  return target.replace(/\[([^\[\]]+)\]/g, (whole, inner: string) => {
    const v = evaluate(substitute(inner, look, lang), lang)
    return v === undefined ? whole : `[${typeof v === 'string' && v.length === 1 && !PY.has(lang) ? `'${v}'` : fmtValue(v, lang)}]`
  })
}

function isScalar(v: LensValueOrList | undefined): v is LensValue {
  return v === null || ['number', 'string', 'boolean'].includes(typeof v)
}

/**
 * Fill in the values of the names an expression reads: `a[j] > a[j+1]` →
 * `5 > 1`. Names it cannot read (calls, fields, unknown names) stay as text.
 */
export function substitute(expr: string, look: Lookup, lang: string): string {
  let out = ''
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]
    if (ch === '"' || ch === "'") {
      // a literal: copy it whole
      let j = i + 1
      while (j < expr.length && expr[j] !== ch) j += expr[j] === '\\' ? 2 : 1
      out += expr.slice(i, j + 1)
      i = j + 1
      continue
    }
    const m = /^[A-Za-z_]\w*/.exec(expr.slice(i))
    if (!m || (i > 0 && /[\w.]/.test(expr[i - 1]))) {
      // a number's digits, an operator, or a field after a dot
      if (m) {
        out += m[0]
        i += m[0].length
      } else {
        out += ch
        i++
      }
      continue
    }
    const name = m[0]
    let j = i + name.length
    const rest = expr.slice(j)
    if (/^\s*\(/.test(rest) || KEYWORDS.has(name) || /^\s*\./.test(rest) || /^\s*::/.test(rest)) {
      out += name
      i = j
      continue
    }
    let v: LensValueOrList | undefined = look(name)
    let consumed = name
    // a[i], g[r][c], freq[c]: read the element when the index works out.
    while (v !== undefined && v !== null && typeof v === 'object' && expr[j] === '[') {
      let depth = 0
      let k = j
      for (; k < expr.length; k++) {
        if (expr[k] === '[') depth++
        else if (expr[k] === ']' && --depth === 0) break
      }
      if (k >= expr.length) break
      const inner = expr.slice(j + 1, k)
      const idx = evaluate(substitute(inner, look, lang), lang)
      if (idx === undefined) break
      if (isDict(v)) {
        const got = v.get(idx)
        if (got === undefined) break
        v = got
        consumed = expr.slice(i, k + 1)
        j = k + 1
        continue
      }
      if (typeof idx !== 'number' || !Number.isInteger(idx)) break
      const arr = v as LensValueOrList[]
      const at = idx < 0 && PY.has(lang) ? arr.length + idx : idx
      if (at < 0 || at >= arr.length) break
      v = arr[at] as LensValueOrList
      consumed = expr.slice(i, k + 1)
      j = k + 1
    }
    if (isScalar(v)) {
      out += fmtValue(v, lang)
      i = i + consumed.length
    } else {
      out += name
      i += name.length
    }
  }
  return out
}

/* ------------------------------------------------------------ evaluation */

type Tok = { t: 'num'; v: number } | { t: 'str'; v: string } | { t: 'bool'; v: boolean } | { t: 'null' } | { t: 'op'; v: string } | { t: 'name'; v: string }

const OPS = ['**', '//', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+', '-', '*', '/', '%', '<', '>', '!', '(', ')', ',', '&', '|', '^', '~']

function tokenize(s: string): Tok[] | null {
  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const ch = s[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    const num = /^(\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?(?:[uUlLfF]+)?/.exec(s.slice(i))
    if (num && /\d/.test(num[0])) {
      out.push({ t: 'num', v: Number(num[1] + (num[0].match(/[eE][+-]?\d+/)?.[0] ?? '')) })
      i += num[0].length
      continue
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1
      let v = ''
      while (j < s.length && s[j] !== ch) {
        if (s[j] === '\\') j++
        v += s[j]
        j++
      }
      if (j >= s.length) return null
      out.push({ t: 'str', v })
      i = j + 1
      continue
    }
    const w = /^[A-Za-z_]\w*/.exec(s.slice(i))
    if (w) {
      const x = w[0]
      if (x === 'true' || x === 'True') out.push({ t: 'bool', v: true })
      else if (x === 'false' || x === 'False') out.push({ t: 'bool', v: false })
      else if (x === 'None' || x === 'null' || x === 'nil' || x === 'nullptr') out.push({ t: 'null' })
      else if (x === 'and') out.push({ t: 'op', v: '&&' })
      else if (x === 'or') out.push({ t: 'op', v: '||' })
      else if (x === 'not') out.push({ t: 'op', v: '!' })
      else out.push({ t: 'name', v: x })
      i += x.length
      continue
    }
    const op = OPS.find((o) => s.startsWith(o, i))
    if (!op) return null
    out.push({ t: 'op', v: op })
    i += op.length
  }
  return out
}

const BIN: Record<string, number> = {
  '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '<=': 7, '>': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '//': 10, '%': 10, '**': 12,
}

/**
 * Work out a filled-in expression: numbers, true/false, text compared for
 * equality, + - * / % // ** comparisons and logic, bit operators, and
 * min / max / abs. Returns undefined for anything else.
 */
export function evaluate(src: string, lang: string): LensValue | undefined {
  const toks = tokenize(src)
  if (!toks || !toks.length) return undefined
  let p = 0
  const py = PY.has(lang)
  const intDiv = !py && !/^(js|javascript|ts|typescript)/i.test(lang)
  const fail = Symbol('fail')
  type V = LensValue | typeof fail
  const num = (x: V) => (typeof x === 'number' ? x : typeof x === 'boolean' ? (x ? 1 : 0) : null)

  const primary = (): V => {
    const t = toks[p++]
    if (!t) return fail
    if (t.t === 'num') return t.v
    if (t.t === 'str') return t.v
    if (t.t === 'bool') return t.v
    if (t.t === 'null') return null
    if (t.t === 'name') {
      const fn = t.v
      if (!['min', 'max', 'abs'].includes(fn) || toks[p]?.t !== 'op' || (toks[p] as { v: string }).v !== '(') return fail
      p++
      const args: number[] = []
      while (p < toks.length && !(toks[p].t === 'op' && (toks[p] as { v: string }).v === ')')) {
        const a = num(expr(0))
        if (a === null) return fail
        args.push(a)
        if (toks[p]?.t === 'op' && (toks[p] as { v: string }).v === ',') p++
      }
      p++
      if (!args.length) return fail
      return fn === 'abs' ? Math.abs(args[0]) : fn === 'min' ? Math.min(...args) : Math.max(...args)
    }
    if (t.v === '(') {
      const v = expr(0)
      if (toks[p]?.t !== 'op' || (toks[p] as { v: string }).v !== ')') return fail
      p++
      return v
    }
    if (t.v === '-' || t.v === '+') {
      const v = num(unary())
      return v === null ? fail : t.v === '-' ? -v : v
    }
    if (t.v === '!') {
      const v = unary()
      return v === fail ? fail : !truthy(v)
    }
    if (t.v === '~') {
      const v = num(unary())
      return v === null ? fail : ~v
    }
    return fail
  }
  const unary = (): V => primary()

  const apply = (op: string, a: V, b: V): V => {
    if (a === fail || b === fail) return fail
    if (op === '&&') return truthy(a) && truthy(b)
    if (op === '||') return truthy(a) || truthy(b)
    if (op === '==' || op === '!=') {
      const eq = a === b || (num(a) !== null && num(a) === num(b) && typeof a !== 'string' && typeof b !== 'string')
      return op === '==' ? eq : !eq
    }
    if (typeof a === 'string' && typeof b === 'string') {
      if (op === '+') return a + b
      if (['<', '<=', '>', '>='].includes(op)) return op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : a >= b
      return fail
    }
    const x = num(a)
    const y = num(b)
    if (x === null || y === null) return fail
    switch (op) {
      case '+':
        return x + y
      case '-':
        return x - y
      case '*':
        return x * y
      case '/':
        if (y === 0) return fail
        return intDiv && Number.isInteger(x) && Number.isInteger(y) && typeof a === 'number' && typeof b === 'number' ? Math.trunc(x / y) : x / y
      case '//':
        return y === 0 ? fail : Math.floor(x / y)
      case '%':
        if (y === 0) return fail
        return py ? ((x % y) + y) % y : x % y
      case '**':
        return x ** y
      case '<':
        return x < y
      case '<=':
        return x <= y
      case '>':
        return x > y
      case '>=':
        return x >= y
      case '<<':
        return x * 2 ** y
      case '>>':
        return Math.floor(x / 2 ** y)
      case '&':
        return x & y
      case '|':
        return x | y
      case '^':
        return x ^ y
    }
    return fail
  }

  const expr = (min: number): V => {
    let left = unary()
    for (;;) {
      const t = toks[p]
      if (!t || t.t !== 'op' || !(t.v in BIN)) break
      const prec = BIN[t.v]
      if (prec < min) break
      p++
      // ** is right-associative; the rest are left-associative.
      const right = expr(t.v === '**' ? prec : prec + 1)
      left = apply(t.v, left, right)
    }
    return left
  }

  const v = expr(0)
  if (v === fail || p !== toks.length) return undefined
  if (typeof v === 'number' && !Number.isFinite(v)) return undefined
  return v
}

function truthy(v: LensValue): boolean {
  if (typeof v === 'number') return v !== 0
  if (typeof v === 'string') return v.length > 0
  return !!v
}

/** A for loop's update applied to one variable (i++, i += 2, i = i * 2), or undefined when it does not touch it. */
function stepOf(update: string, name: string, was: number, look: Lookup, lang: string): number | undefined {
  for (const part of splitTop(update, ',')) {
    const u = part.trim()
    if (new RegExp(`^(?:\\+\\+\\s*${name}|${name}\\s*\\+\\+)$`).test(u)) return was + 1
    if (new RegExp(`^(?:--\\s*${name}|${name}\\s*--)$`).test(u)) return was - 1
    const m = new RegExp(`^${name}\\s*(\\+|-|\\*|/|<<|>>)?=\\s*(.+)$`).exec(u)
    if (m) {
      const rhs = substitute(m[2], (n) => (n === name ? was : look(n)), lang)
      const r = evaluate(m[1] ? `${was} ${m[1]} (${rhs})` : rhs, lang)
      return typeof r === 'number' ? r : undefined
    }
  }
  return undefined
}

/** The test of an if / while: its bracketed group, or (Python) the text before a top-level colon. */
function testOf(rest: string, lang: string): string {
  const t = rest.trim()
  if (t.startsWith('(')) {
    let depth = 0
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '(') depth++
      else if (t[i] === ')' && --depth === 0) return t.slice(0, i + 1)
    }
  }
  if (PY.has(lang)) return splitTop(t, ':')[0]
  return t
}

/* ------------------------------------------------------------------ lens */

const ASSIGN = /^(.*?[^=!<>+\-*/%&|^])\s*(\+|-|\*|\/\/|\/|%|<<|>>|&|\||\^|\*\*)?=(?!=)\s*(.+)$/s

function push(parts: string[], s: string) {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t && parts[parts.length - 1] !== t) parts.push(t)
}

/** The lens for one step's line, or null when the line is not an assignment, a condition or a return. */
export function lensFor({ line, lang, before, after }: LensInput): Lens | null {
  let code = stripComment(line, lang).trim()
  code = code.replace(/^[}\s]+/, '').replace(/^else\s+(?=if\b)/, '')
  code = code.replace(/\s*[{;:]+\s*$/, '').trim()
  if (!code || code.length > 140) return null

  // Conditions: if / while / elif (with or without brackets).
  const cond = /^(?:if|while|elif)\b\s*(.*)$/s.exec(code)
  if (cond) {
    // The test only: the bracketed part (C-like), or up to the colon (Python);
    // a body on the same line (if (x) y++;) is not part of it.
    const e = unwrap(testOf(cond[1], lang))
    if (!e || e.includes(';')) return null
    const filled = substitute(e, before, lang)
    const r = evaluate(filled, lang)
    const parts: string[] = []
    push(parts, e)
    push(parts, filled)
    if (r !== undefined) push(parts, fmtValue(typeof r === 'boolean' ? r : truthy(r), lang))
    return parts.length > 1 ? { kind: 'cond', parts } : null
  }

  // A C-style for header: its test, with the values after its update.
  const forHead = /^for\s*\(/.test(code) ? testOf(code.slice(3), lang) : null
  if (forHead && forHead.startsWith('(')) {
    const bits = splitTop(forHead.slice(1, -1), ';')
    if (bits.length !== 3 || !bits[1].trim()) return null
    const e = bits[1].trim()
    // When the loop has just ended its variable is gone: apply the update to
    // the last value it had (j++ from 3 is 4), which is what failed the test.
    const look: Lookup = (name) => {
      const v = after(name)
      if (v !== undefined) return v
      const was = before(name)
      if (typeof was === 'number') return stepOf(bits[2], name, was, before, lang)
      // Never entered: the loop's own start (int j = 0) is the value it was tested with.
      const init = new RegExp(`(?:^|[\\s,])${name}\\s*=\\s*([^,]+)$`).exec(bits[0].replace(TYPE_WORDS, ' ').trim()) ?? new RegExp(`^\\s*${name}\\s*=\\s*(.+)$`).exec(bits[0].replace(TYPE_WORDS, ''))
      if (!init) return undefined
      const r = evaluate(substitute(init[1], before, lang), lang)
      return typeof r === 'number' ? r : undefined
    }
    const filled = substitute(e, look, lang)
    const r = evaluate(filled, lang)
    const parts: string[] = []
    push(parts, e)
    push(parts, filled)
    if (r !== undefined) push(parts, fmtValue(truthy(r), lang))
    return parts.length > 1 ? { kind: 'cond', parts } : null
  }

  const ret = /^return\s+(.+)$/s.exec(code)
  if (ret) {
    const e = ret[1].trim()
    const filled = substitute(e, before, lang)
    const r = evaluate(filled, lang)
    const parts: string[] = []
    push(parts, `return ${e}`)
    push(parts, `return ${filled}`)
    if (r !== undefined) push(parts, `return ${fmtValue(r, lang)}`)
    return parts.length > 1 ? { kind: 'return', parts } : null
  }

  // One assignment per line (a second statement or a declaration list is left to the note).
  if (splitTop(code, ';').length > 1) return null
  // x++ / ++x / x-- / --x
  const inc = /^(?:(\+\+|--)\s*([A-Za-z_][\w.]*(?:\[[^\]]+\])*)|([A-Za-z_][\w.]*(?:\[[^\]]+\])*)\s*(\+\+|--))$/.exec(code)
  if (inc) {
    const target = inc[2] ?? inc[3]
    const now = substitute(target, after, lang)
    if (now === target) return null
    const label = targetLabel(target, before, lang)
    const was = substitute(target, before, lang)
    const parts: string[] = []
    push(parts, code)
    if (was !== target) push(parts, `${label} = ${was} ${(inc[1] ?? inc[4]) === '++' ? '+' : '-'} 1`)
    else if (label !== target) push(parts, `${label}${inc[1] ?? inc[4]}`)
    push(parts, `${label} = ${now}`)
    return { kind: 'assign', parts }
  }
  const m = ASSIGN.exec(code)
  if (!m) return null
  let target = m[1].trim()
  const op = m[2]
  const rhs = m[3].trim()
  if (/^(for|while|if)\b/.test(target) || target.includes('(')) return null
  // Drop the declaration around the name: types, generics, array brackets (int[] xs, Map<K, V> m).
  target = target.replace(/<[^<>]*(?:<[^<>]*>[^<>]*)*>/g, ' ').replace(/(\w)\s*\[\s*\]/g, '$1 ').replace(TYPE_WORDS, '')
  target = target.replace(/^.*[\s*&]([A-Za-z_][\w.]*(?:\[.*\])?)$/s, '$1').trim()
  // Several targets (a, b = b, a): show the filled-in right side only.
  const many = splitTop(target, ',').length > 1
  if (!/^[A-Za-z_][\w.]*(\[.*\])*$/.test(target) && !many) return null
  // Making an object or a list literal is shown by the picture, not worked out.
  if (/^(new\b|\{|\[\s*\]|[A-Z]\w*\s*(<.*>)?\s*\()/.test(rhs) && !op) return null
  // A lone literal (x = 5, p = NULL, s = "hi") has nothing to work out.
  if (!op && /^(-?\d[\d.]*[a-zA-Z]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|NULL|null|nullptr|None|nil|true|false|True|False)$/.test(rhs)) return null
  const filledRhs = substitute(rhs, before, lang)
  let whole = filledRhs
  if (op) {
    const old = substitute(target, before, lang)
    if (old === target) return null
    whole = `${old} ${op} ${/^[\w."']+$/.test(filledRhs) ? filledRhs : `(${filledRhs})`}`
  }
  const r = many ? undefined : evaluate(whole, lang)
  const label = many ? target : targetLabel(target, before, lang)
  const parts: string[] = []
  push(parts, code.replace(TYPE_WORDS, ''))
  push(parts, `${label} = ${whole}`)
  if (r !== undefined) push(parts, `${label} = ${fmtValue(r, lang)}`)
  else if (!many) {
    // No working out (a call, a method): the value the program actually stored.
    const stored = substitute(target, after, lang)
    if (stored !== target && !/[A-Za-z_]\w*\s*\[/.test(stored)) push(parts, `${label} = ${stored}`)
  }
  // Only when it shows something the line itself does not (a value filled in or worked out).
  return parts.length > 1 && parts.slice(1).some((p) => p !== `${label} = ${rhs}`) ? { kind: 'assign', parts } : null
}
