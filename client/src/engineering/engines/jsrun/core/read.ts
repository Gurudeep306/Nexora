/*
  How jsrun reads a program before it runs it (jsrun 1.3.0, lesson 15-03).
  The same parser the instrumentation pass uses (acorn, adapters/acorn.ts)
  gives two pictures of the source text:

  - its words: each token with what kind of word it is (a keyword the
    language owns, a name the programmer chose, a number, a piece of text or a
    symbol), in the order the reader meets them;
  - its tree: each top-level statement as a small tree, the way the parser
    groups the words (an operator over the two things it combines, a call
    over what it is given), with the line it starts on.

  Only the parts a first program uses get their own node shape (declarations,
  calls, operators, names, values, functions, return, if); anything else is
  one node holding its own text, so the tree is never wrong, only less
  detailed. Labels are the program's own text, never words to translate.

  Pure and deterministic: the same text always gives the same words and tree.
*/
import { parseProgram, tokenize, type EsNode } from '../../../adapters/acorn.ts'

/** What kind of word a token is. */
export type WordKind = 'keyword' | 'name' | 'number' | 'text' | 'symbol'

export interface Word {
  text: string
  kind: WordKind
  line: number
  col: number
}

export type ReadNodeKind = 'statement' | 'function' | 'call' | 'operator' | 'name' | 'value' | 'other'

export interface ReadNode {
  label: string
  kind: ReadNodeKind
  line: number
  /** the line it ends on */
  to: number
  /** a literal's own value (numbers, text, true, false, null): what the node gives without running anything */
  value?: number | string | boolean | null
  /** for operators: the operator itself; for names: the name; for calls: the name called */
  op?: string
  /** the node's own source text, shortened ("price + 2") */
  text?: string
  children: ReadNode[]
}

/** The words JavaScript keeps for itself, `let` included (acorn reads it as a name, since it can be one in old code). */
const KEYWORDS: ReadonlySet<string> = new Set([
  'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'export', 'extends', 'false',
  'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'null', 'of', 'return', 'static', 'super', 'switch', 'this',
  'throw', 'true', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield',
])

/** A program's words, in order. Throws SyntaxError (with `loc`) at a character the language has no word for. */
export function readWords(source: string, module = false): Word[] {
  return tokenize(source, { module }).map((t) => {
    const kind: WordKind = t.type === 'num' ? 'number' : t.type === 'string' || t.type === 'template' || t.type === '`' ? 'text' : t.keyword ? 'keyword' : t.type === 'name' ? (KEYWORDS.has(t.text) ? 'keyword' : 'name') : 'symbol'
    return { text: t.text, kind, line: t.line, col: t.col }
  })
}

const MAX_LABEL = 28

/** A node's own text, kept short enough to sit in a tree node. */
function textOf(source: string, n: EsNode): string {
  const s = source.slice(n.start, n.end).replace(/\s+/g, ' ')
  return s.length > MAX_LABEL ? `${s.slice(0, MAX_LABEL - 1)}…` : s
}

const lineOf = (n: EsNode) => n.loc?.start.line ?? 1

function node(source: string, n: EsNode | null | undefined): ReadNode | null {
  const r = shape(source, n)
  if (r && n && n.type !== 'ExpressionStatement') r.text = textOf(source, n)
  return r
}

function shape(source: string, n: EsNode | null | undefined): ReadNode | null {
  if (!n) return null
  const line = lineOf(n)
  const to = n.loc?.end.line ?? line
  const kids = (xs: (EsNode | null | undefined)[]) => xs.map((x) => node(source, x)).filter((x): x is ReadNode => x !== null)
  switch (n.type) {
    case 'VariableDeclaration':
      // `let a = 1, b = 2` is one statement with two names: a node each, under the keyword
      if (n.declarations.length === 1) {
        const d = n.declarations[0]
        return { label: `${n.kind} ${textOf(source, d.id)} =`, kind: 'statement', op: d.id.type === 'Identifier' ? d.id.name : undefined, line, to, children: kids([d.init]) }
      }
      return { label: n.kind, kind: 'statement', line, to, children: n.declarations.map((d: EsNode) => ({ label: `${textOf(source, d.id)} =`, kind: 'statement' as const, line: lineOf(d), to: d.loc?.end.line ?? lineOf(d), op: d.id.type === 'Identifier' ? d.id.name : undefined, children: kids([d.init]) })) }
    case 'ExpressionStatement':
      return node(source, n.expression)
    case 'AssignmentExpression':
      return { label: `${textOf(source, n.left)} ${n.operator}`, kind: 'statement', op: n.left.type === 'Identifier' ? n.left.name : undefined, line, to, children: kids([n.right]) }
    case 'CallExpression':
      return { label: `${textOf(source, n.callee)}( )`, kind: 'call', op: textOf(source, n.callee), line, to, children: kids(n.arguments) }
    case 'BinaryExpression':
    case 'LogicalExpression':
      return { label: n.operator, kind: 'operator', op: n.operator, line, to, children: kids([n.left, n.right]) }
    case 'UnaryExpression':
      return { label: n.operator, kind: 'operator', op: `unary${n.operator}`, line, to, children: kids([n.argument]) }
    case 'Identifier':
      return { label: n.name, kind: 'name', op: n.name, line, to, children: [] }
    case 'Literal':
      return { label: textOf(source, n), kind: 'value', value: n.regex || typeof n.value === 'bigint' ? undefined : n.value, line, to, children: [] }
    case 'FunctionDeclaration':
      return { label: `function ${n.id?.name ?? ''}(${n.params.map((p: EsNode) => textOf(source, p)).join(', ')})`, kind: 'function', line, to, children: kids(n.body.body) }
    case 'ReturnStatement':
      return { label: 'return', kind: 'statement', line, to, children: kids([n.argument]) }
    case 'IfStatement':
      return { label: 'if', kind: 'statement', line, to, children: kids([n.test, ...(n.consequent.type === 'BlockStatement' ? n.consequent.body : [n.consequent]), ...(n.alternate ? [n.alternate] : [])]) }
    case 'BlockStatement':
      return { label: '{ }', kind: 'other', line, to, children: kids(n.body) }
    default:
      return { label: textOf(source, n), kind: 'other', line, to, children: [] }
  }
}

/** A program's tree: one small tree per top-level statement. Throws SyntaxError (with `loc`) where the words break the grammar. */
export function readTree(source: string, module = false): ReadNode[] {
  const program = parseProgram(source, { module })
  return (program.body as EsNode[]).map((s) => node(source, s)).filter((x): x is ReadNode => x !== null)
}
