/* Rows that PostgreSQL gave, as a table of the stage. The views of a topic start from here. */
import type { Rows } from '../../sql/lens/trace.ts'
import type { Tone } from '../network/picture.ts'
import type { RelTable, SqlPanel } from './panels.ts'

const TONES = ['now', 'seen', 'done', 'bad', 'gone']
export const isTone = (t: unknown): t is Tone => TONES.includes(String(t))

/** What stands for a row: its values in the key columns; a repeated one gets +1, +2 …. */
export function rowIds(r: Rows, key?: string[]): string[] {
  const at = (key ?? [r.cols[0]]).map((k) => r.cols.indexOf(k))
  if (at.includes(-1)) throw new Error(`there is no column "${key![at.indexOf(-1)]}" in ${r.cols.join(', ')}`)
  const seen = new Map<string, number>()
  return r.rows.map((row) => {
    const id = at.map((i) => row[i] ?? 'NULL').join('/')
    const n = seen.get(id) ?? 0
    seen.set(id, n + 1)
    return n ? `${id}+${n}` : id
  })
}

export function table(id: string, r: Rows, name?: string, key?: string[], soft: string[] = []): RelTable {
  const ids = rowIds(r, key)
  // Two columns of an answer may have one name.
  const seen = new Map<string, number>()
  const cols = r.cols.map((c) => {
    const n = seen.get(c) ?? 0
    seen.set(c, n + 1)
    return { id: n ? `${c}+${n}` : c, name: c, soft: soft.includes(c) || undefined }
  })
  return { id, name, cols, rows: r.rows.map((cells, i) => ({ id: ids[i], cells })) }
}

/** A statement with its places lit: each a piece of its text, or "piece#2" for the second one. */
export function statement(id: string, text: string, lit: string[] = [], tone: Tone = 'now'): SqlPanel {
  return {
    id,
    kind: 'sql',
    text,
    lit: lit.map((l) => {
      const [, piece, nth = '1'] = /^([^]*?)(?:#(\d+))?$/.exec(l)!
      let from = -1
      for (let k = 0; k < Number(nth); k++) from = text.indexOf(piece, from + 1)
      if (from < 0) throw new Error(`“${l}” is not in the statement ${text.slice(0, 40)}`)
      return { from, to: from + piece.length, tone }
    }),
  }
}
export const tidy = (sql: string) => sql.trim().replace(/;\s*$/, '')
