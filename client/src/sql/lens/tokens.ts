/*
  SQL cut into words, the way PostgreSQL reads them: comments and spaces are
  skipped, and every word keeps its place in the text. No meaning is given here.
*/
export type TokenKind = 'word' | 'quoted' | 'string' | 'number' | 'op' | '(' | ')' | '[' | ']' | ',' | ';' | '.'
export interface Token {
  k: TokenKind
  /** Words in lower case (keywords and plain names fold in SQL); everything else as written. */
  v: string
  from: number
  to: number
  /** How many brackets are open around it. A bracket itself stands outside. */
  depth: number
}

const WORD = /[A-Za-z_\u0080-\uffff][\w$\u0080-\uffff]*/y
const NUMBER = /(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/y
const OP = /::|[-+*/<>=~!@#%^&|`?:]+|\$\d+/y

/** Where a piece of text opened at `i` ends (one past), or the end of the text when it is never closed. */
function closing(sql: string, i: number, quote: string, escapes: boolean): number {
  for (let j = i + 1; j < sql.length; j++) {
    if (escapes && sql[j] === '\\') j++
    else if (sql[j] === quote) {
      if (sql[j + 1] === quote) j++
      else return j + 1
    }
  }
  return sql.length
}

export function tokens(sql: string): Token[] {
  const out: Token[] = []
  let i = 0
  let depth = 0
  const push = (k: TokenKind, to: number, v = sql.slice(i, to), d = depth) => {
    out.push({ k, v, from: i, to, depth: d })
    i = to
  }
  const match = (re: RegExp) => {
    re.lastIndex = i
    return re.exec(sql)?.[0]
  }
  while (i < sql.length) {
    const c = sql[i]
    if (/\s/.test(c)) i++
    else if (sql.startsWith('--', i)) {
      const end = sql.indexOf('\n', i)
      i = end < 0 ? sql.length : end
    } else if (sql.startsWith('/*', i)) {
      // Comments nest in PostgreSQL.
      let open = 1
      for (i += 2; i < sql.length && open; i++) {
        if (sql.startsWith('/*', i)) (open++, i++)
        else if (sql.startsWith('*/', i)) (open--, i++)
      }
    } else if (c === "'") push('string', closing(sql, i, "'", false))
    else if (/[eE]/.test(c) && sql[i + 1] === "'") push('string', closing(sql, i + 1, "'", true))
    else if (c === '"') push('quoted', closing(sql, i, '"', false))
    else if (c === '$' && /^\$(\w*)\$/.test(sql.slice(i, i + 40)) && !/^\$\d/.test(sql.slice(i))) {
      const tag = /^\$\w*\$/.exec(sql.slice(i))![0]
      const end = sql.indexOf(tag, i + tag.length)
      push('string', end < 0 ? sql.length : end + tag.length)
    } else if (c === '(' || c === '[') {
      push(c, i + 1)
      depth++
    } else if (c === ')' || c === ']') {
      depth = Math.max(0, depth - 1)
      push(c, i + 1)
    } else if (c === ',' || c === ';') push(c, i + 1)
    else {
      const n = match(NUMBER)
      if (n) push('number', i + n.length)
      else if (c === '.') push('.', i + 1)
      else {
        const w = match(WORD)
        if (w) push('word', i + w.length, w.toLowerCase())
        else {
          // An operator stops before a comment: `a --b`, `a/*b*/`.
          const op = (match(OP) ?? c).split(/--|\/\*/)[0] || c
          push('op', i + op.length)
        }
      }
    }
  }
  return out
}

/** The statements of a script, each without its semicolon, with its place in the script. */
export function statements(sql: string): { text: string; from: number; to: number }[] {
  const out: { text: string; from: number; to: number }[] = []
  let first: Token | undefined
  let last: Token | undefined
  // BEGIN ATOMIC … END bodies hold semicolons; $$ bodies are one string already.
  let atomic = 0
  const close = () => {
    if (first && last) out.push({ text: sql.slice(first.from, last.to), from: first.from, to: last.to })
    first = last = undefined
  }
  for (const t of tokens(sql)) {
    if (t.k === 'word' && t.v === 'atomic') atomic++
    else if (atomic && t.k === 'word' && t.v === 'end') atomic--
    if (t.k === ';' && !atomic) close()
    else {
      first ??= t
      last = t
    }
  }
  close()
  return out
}
