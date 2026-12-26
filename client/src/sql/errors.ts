/*
  PostgreSQL's own message, with the place in the script, and for the mistakes
  beginners make most, one plain sentence that says what to do.
*/
import type { Db } from './lens/trace.ts'
import { tokens } from './lens/tokens.ts'

export interface SqlError {
  /** PostgreSQL's words. */
  message: string
  /** Its five-character code: 42703 is an unknown column. */
  code: string
  hint?: string
  detail?: string
  /** Where in the script: an index, and the line and column a person counts. */
  at?: number
  line?: number
  column?: number
  /** What to do, in our words. */
  help?: string
}

const KEYWORDS = 'select from where group having order by limit offset join inner left right full outer cross on using union intersect except distinct as and or not in between like is null exists insert into values update set delete create table view with recursive over partition case when then else end'.split(' ')

/** How many letters differ: an insertion, a deletion, a change or a swap of neighbours counts one. */
export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i || j ? (i ? (j ? 0 : i) : j) : 0))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}
const near = (word: string, list: string[]) => list.map((w) => ({ w, d: distance(word.toLowerCase(), w.toLowerCase()) })).filter((x) => x.d <= Math.max(1, Math.floor(word.length / 3))).sort((a, b) => a.d - b.d)[0]?.w

export async function explainError(e: unknown, sql: string, db: Db): Promise<SqlError> {
  const x = e as { message?: string; code?: string; hint?: string; detail?: string; position?: string }
  const out: SqlError = { message: x.message ?? String(e), code: x.code ?? '', hint: x.hint || undefined, detail: x.detail || undefined }
  if (x.position) {
    // PostgreSQL counts characters from 1; a character outside the basic plane is two of ours.
    out.at = [...sql].slice(0, Number(x.position) - 1).join('').length
    const before = sql.slice(0, out.at).split('\n')
    out.line = before.length
    out.column = before.at(-1)!.length + 1
  }
  out.help = await help(out, sql, db)
  return out
}

async function help(e: SqlError, sql: string, db: Db): Promise<string | undefined> {
  const m = e.message
  const ts = tokens(sql)
  const i = e.at === undefined ? -1 : ts.findIndex((t) => t.to > e.at!)
  const [here, before] = [ts[i], ts[i - 1]]
  /** Names from the catalogue; an aborted transaction gives none. */
  const names = (q: string) => db.rows(q).then((r) => r.rows.map((y) => y[0]!), () => [])
  switch (e.code) {
    case '42P01': {
      const t = /relation "(?:\w+\.)?([^"]+)"/.exec(m)?.[1]
      const best = t && near(t, await names("SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'v', 'm')"))
      if (/FROM-clause entry/.test(m)) return 'This table is not in FROM, or it has an alias there. Once a table has an alias, only the alias counts.'
      return best ? `There is no table “${t}”. Did you mean ${best}?` : 'There is no table with this name. The tables are listed beside the editor.'
    }
    case '42703': {
      const c = /column (?:"([^"]+)"|(\S+)) does not exist/.exec(m)
      const name = (c?.[1] ?? c?.[2] ?? '').split('.').at(-1)!
      if (here?.k === 'quoted') return 'Double quotes name a column. For a text value write single quotes: \'CS\'.'
      const clause = ts.slice(0, i).findLast((t) => t.k === 'word' && t.depth === here?.depth && ['where', 'having', 'on', 'group', 'order', 'select'].includes(t.v))?.v
      const alias = ts.some((t, k) => t.v === name.toLowerCase() && ts[k - 1]?.v === 'as')
      if (alias && (clause === 'where' || clause === 'having' || clause === 'on')) return `${clause.toUpperCase()} runs before SELECT, so the name “${name}” does not exist yet. Repeat the expression, or put the query in a WITH.`
      const best = near(name, await names("SELECT DISTINCT attname FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid WHERE c.relnamespace = 'public'::regnamespace AND a.attnum > 0"))
      return best && best !== name.toLowerCase() ? `There is no column “${name}”. Did you mean ${best}?` : best ? `The column ${name} exists, but not in a table of this FROM.` : `No table here has a column “${name}”. For a text value use single quotes: '${name}'.`
    }
    case '42601': {
      if (/at end of input/.test(m)) return 'The statement stops too early. Look for an open bracket or a clause with nothing after it.'
      const wrong = ts.slice(Math.max(0, i - 2), i + 1).find((t) => t.k === 'word' && !KEYWORDS.includes(t.v) && near(t.v, KEYWORDS.filter((w) => w.length > 3)))
      if (wrong) return `Is “${sql.slice(wrong.from, wrong.to)}” meant to be ${near(wrong.v, KEYWORDS.filter((w) => w.length > 3))!.toUpperCase()}?`
      if (before?.k === ',') return 'Take out the comma before this word.'
      if (here?.v === 'where' && ts.slice(0, i).some((t) => t.v === 'group' && t.depth === here.depth)) return 'WHERE comes before GROUP BY. To filter groups, use HAVING after it.'
      if (here?.v === '=' && before?.v === '=') return 'SQL compares with one equals sign.'
      return here ? `PostgreSQL did not expect “${sql.slice(here.from, here.to)}” here. The mistake is often just before it.` : undefined
    }
    case '42803':
      if (/must appear in the GROUP BY/.test(m)) return 'A group gives one row, but this column can have many values in a group. Add it to GROUP BY, or put it in an aggregate such as MAX.'
      if (/not allowed in WHERE/.test(m)) return 'WHERE looks at single rows, before there are groups. Use HAVING for a condition on a group.'
      if (/nested/.test(m)) return 'An aggregate of an aggregate needs two steps: group in a subquery first, then aggregate its rows.'
      return undefined
    case '42P20':
      return 'Window functions run after WHERE, GROUP BY and HAVING. Compute the window in a subquery or WITH, and filter outside.'
    case '42702':
      return 'Two tables of this FROM have a column with this name. Say which one: table.column.'
    case '42712':
      return 'The same table is in FROM twice. Give each its own alias.'
    case '21000':
      return 'This subquery stands where one value is needed, but it found several rows. Use IN, or an aggregate, or make it find one row.'
    case '42804':
    case '42883':
      return /operator does not exist/.test(m) ? 'The two sides have types that cannot be compared. Text goes in single quotes, numbers do not.' : undefined
    case '23505':
      return 'A row with this key is there already. A primary key or UNIQUE column holds each value once.'
    case '23503':
      return /^update or delete/i.test(m) ? 'Rows of another table point at this row. Delete those first, or declare the foreign key with ON DELETE.' : 'The foreign key points at a row that does not exist. Insert that row first.'
    case '23502':
      return 'This column is NOT NULL: it needs a value.'
    case '23514':
      return 'The value breaks a CHECK of this table.'
    case '25P02':
      return 'An earlier error stopped this transaction. Run ROLLBACK, then try again.'
    case '22012':
      return 'Something is divided by zero. NULLIF(x, 0) turns the zero into NULL.'
    case '42P10':
      return /SELECT DISTINCT/.test(m) ? 'After DISTINCT, ORDER BY can only use what is in the SELECT list.' : undefined
    default:
      return undefined
  }
}
