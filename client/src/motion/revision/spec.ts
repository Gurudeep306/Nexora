/*
  Nexora Motion, revision: what an author writes in machines/<name>.json, and the
  check that refuses a bad file (docs/ui/revision-figures.md).
*/
import { CASES, TABLES, type CaseId, type TableName } from './rules.ts'

interface Base {
  kind: 'revision'
  title: string
  hint?: string
}
export type RevisionSpec = (Base & { show: 'table'; table: TableName; rows?: string[] }) | (Base & { show: 'path'; cases: CaseId[] })

export function revisionProblems(v: unknown): string[] {
  const s = v as Record<string, unknown>
  const out: string[] = []
  const text = (k: string, most: number, need: boolean) => {
    if (s[k] === undefined ? need : typeof s[k] !== 'string' || !(s[k] as string).trim() || (s[k] as string).length > most) out.push(`${k} must be text of at most ${most} characters`)
  }
  text('title', 80, true)
  text('hint', 160, false)
  const keys = ['kind', 'title', 'hint', 'show']
  if (s.show === 'table') {
    keys.push('table', 'rows')
    if (s.table !== 'closure' && s.table !== 'decidable') out.push('table must be closure | decidable')
    else if (s.rows !== undefined) {
      const all = TABLES[s.table].rows.map((r) => r.id)
      const r = s.rows
      if (!Array.isArray(r) || !r.length || new Set(r).size !== r.length || !r.every((x) => all.includes(x))) out.push(`rows must list different ones of ${all.join(' | ')}`)
    }
  } else if (s.show === 'path') {
    keys.push('cases')
    const c = s.cases
    if (!Array.isArray(c) || c.length < 2 || new Set(c).size !== c.length || !c.every((x) => typeof x === 'string' && Object.hasOwn(CASES, x))) out.push(`cases must list at least two different of ${Object.keys(CASES).join(' | ')}`)
  } else out.push('show must be table | path')
  for (const k of Object.keys(s)) if (!keys.includes(k)) out.push(`unknown field "${k}"`)
  return out
}
