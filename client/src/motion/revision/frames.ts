/*
  Nexora Motion, revision: from a table or a language to the steps a reader
  watches, each with a title and a reason.
*/
import type { Lesson } from '../model.ts'
import { CASES, GATES, NONE, TABLES, exceptions, type CaseId, type Row, type TableName } from './rules.ts'

export interface TableFrame {
  title: string
  text: string
  result?: string
  /** Columns filled so far; the last one is this step's. */
  shown: number
}
export interface PathFrame {
  title: string
  text: string
  result?: string
  /** Gates answered so far. */
  passed: number
}

const list = (rows: Row[]) => rows.map((r) => r.name).join(', ')

export function tableFrames(name: TableName): TableFrame[] {
  const t = TABLES[name]
  return t.columns.map((c, i) => {
    const e = exceptions(t, c.id)
    const few = e.yes.length < e.no.length
    const rows = e.all === true ? `Every row is ${t.yes}.` : e.all === false ? `Every row is ${t.no}.` : few ? `Only these are ${t.yes}: ${list(e.yes)}.` : `Only these are ${t.no}: ${list(e.no)}.`
    return { title: `${c.name[0].toUpperCase()}${c.name.slice(1)}.`, text: `${rows} ${c.say}`, shown: i + 1 }
  })
}

export function pathFrames(id: CaseId): PathFrame[] {
  const c = CASES[id]
  const steps: PathFrame[] = [{ title: 'Start with the smallest class.', text: 'Ask the questions from the top. The first yes is the answer.', passed: 0 }]
  c.why.forEach((why, i) => {
    const yes = i === c.at
    const last = i === c.why.length - 1
    steps.push({ title: GATES[i].ask, text: why, passed: i + 1, ...(last ? { result: yes ? `The class is: ${GATES[i].cls.toLowerCase().replace('cfl', 'CFL')}.` : `The class is: ${NONE.toLowerCase().replace('re', 'RE')}.` } : {}) })
  })
  return steps
}

export const asLesson = (title: string, frames: { title: string; text: string; result?: string }[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})
