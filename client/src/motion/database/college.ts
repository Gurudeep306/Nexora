/*
  The sample database of the course: one small college. The rows are those of the SQL course (its college.sql), so that a table looks
  the same wherever a student meets it; tests/database-figures.test.js compares them with content/gate-notes/_checks/dbms/college.py.
*/
import type { Column, Relation, Row, Tone, Value } from './picture.ts'

export interface Table { cols: Column[]; rows: Value[][] }
const key = (name: string): Column => ({ name, mark: 'key' })
const foreign = (name: string): Column => ({ name, mark: 'foreign' })
const plain = (name: string): Column => ({ name })

export const COLLEGE = {
  department: { cols: [key('dept_id'), plain('name'), plain('building')], rows: [['CS', 'Computer Science', 'Block A'], ['EE', 'Electrical', 'Block B'], ['ME', 'Mechanical', 'Block C'], ['CH', 'Chemistry', 'Block D']] },
  teacher: { cols: [key('teacher_id'), plain('name'), foreign('dept_id'), plain('salary'), foreign('head_id')], rows: [['T1', 'Meera', 'CS', 90000, null], ['T2', 'Arun', 'CS', 70000, 'T1'], ['T3', 'Leela', 'EE', 80000, null], ['T4', 'John', 'ME', 60000, null], ['T5', 'Kabir', 'CS', 70000, 'T1']] },
  student: { cols: [key('roll'), plain('name'), foreign('dept_id'), plain('year'), plain('cgpa')], rows: [[1, 'Asha', 'CS', 2, 9.1], [2, 'Ravi', 'CS', 2, 8.2], [3, 'Nisha', 'EE', 3, 8.2], [4, 'Omar', 'ME', 1, 6.9], [5, 'Divya', 'CS', 3, 9.4], [6, 'Kiran', 'EE', 2, 7.5], [7, 'Ravi', 'ME', 3, 7.1], [8, 'Zoya', null, 1, 8.8]] },
  course: { cols: [key('course_id'), plain('title'), foreign('dept_id'), plain('credits'), foreign('teacher_id')], rows: [['C1', 'Databases', 'CS', 4, 'T1'], ['C2', 'Networks', 'CS', 3, 'T2'], ['C3', 'Algorithms', 'CS', 4, 'T1'], ['C4', 'Circuits', 'EE', 3, 'T3'], ['C5', 'Machines', 'ME', 3, 'T4'], ['C6', 'Robotics', 'ME', 2, null]] },
  enrolled: { cols: [{ name: 'roll', mark: 'key' }, { name: 'course_id', mark: 'key' }, plain('marks')], rows: [[1, 'C1', 88], [1, 'C2', 75], [1, 'C3', 91], [2, 'C1', 64], [2, 'C3', null], [3, 'C1', 71], [3, 'C4', 82], [4, 'C5', 55], [5, 'C1', 95], [5, 'C2', 89], [5, 'C3', 90], [6, 'C4', 67]] },
  prereq: { cols: [{ name: 'course_id', mark: 'key' }, { name: 'needs_id', mark: 'key' }], rows: [['C1', 'C3'], ['C2', 'C3'], ['C5', 'C4'], ['C6', 'C5']] },
} satisfies Record<string, Table>
export type TableName = keyof typeof COLLEGE

export interface Pick {
  /** Its id on the stage; the table's name when left out. */
  id?: string
  name?: string
  /** Only these columns, in this order. */
  cols?: string[]
  /** Only the rows for which this holds, or these row ids. */
  rows?: ((row: Record<string, Value>) => boolean) | string[]
  tones?: Record<string, Tone>
  /** Tones of single cells, by row id and column name. */
  cells?: Record<string, Record<string, Tone>>
}
/** A table, or a part of it, for a `relations` panel. The id of a row is its key: "1", "CS", "1-C1". */
export function pick(name: string, { cols, rows }: Table, o: Pick = {}, id: (key: Value[]) => string = (k) => k.join('-')): Relation {
  const shown = o.cols?.map((c) => {
    const i = cols.findIndex((x) => x.name === c)
    if (i < 0) throw new Error(`${name} has no column ${c}`)
    return i
  }) ?? cols.map((_, i) => i)
  const keys = cols.flatMap((c, i) => (c.mark === 'key' || c.mark === 'both' ? [i] : []))
  const out: Row[] = rows.flatMap((r) => {
    const at = id(keys.map((k) => r[k]))
    const all = Object.fromEntries(cols.map((c, i) => [c.name, r[i]]))
    if (Array.isArray(o.rows) ? !o.rows.includes(at) : o.rows && !o.rows(all)) return []
    const marks = o.cells?.[at]
    return [{ id: at, cells: shown.map((i) => r[i]), tone: o.tones?.[at], tones: marks && shown.map((i) => marks[cols[i].name]) }]
  })
  return { id: o.id ?? name, name: o.name ?? name, cols: shown.map((i) => cols[i]), rows: out }
}
/** A table of the college. New figures use the train bookings (railway.ts). */
export const table = (name: TableName, o: Pick = {}): Relation => pick(name, COLLEGE[name], o)
