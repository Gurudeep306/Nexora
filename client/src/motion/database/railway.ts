/*
  The train booking database, the one example of the whole course. Its rows come out of real PostgreSQL: change
  client/src/sql/data/railway.sql, then run scripts/gate-notes/railway.mjs. The guide is docs/ui/database-figures.md.
*/
import { pick, type Pick, type Table } from './college.ts'
import type { Relation, Value } from './picture.ts'
import { RAILWAY as DATA } from './railway.data.ts'

export type RailTable = keyof typeof DATA
interface Col { name: string; type: string; key?: boolean; foreign?: boolean }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "2027-01-15" is shown as "15 Jan": it fits a phone. */
export const dayText = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`
const shown = (v: Value) => (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? dayText(v) : v)

export const RAILWAY = Object.fromEntries(
  Object.entries(DATA).map(([name, t]) => [
    name,
    {
      cols: (t.cols as Col[]).map((c) => ({ name: c.name, type: c.type, mark: c.key && c.foreign ? 'both' : c.key ? 'key' : c.foreign ? 'foreign' : undefined })),
      rows: (t.rows as Value[][]).map((r) => r.map(shown)),
    },
  ]),
) as Record<RailTable, Table>

/**
 * A table of the train bookings, or a part of it: `rail('booking', { cols: ['pnr', 'pid', 'status'], rows: (r) => r.train_no === 29101 })`.
 * The id of a row is its key: "4101", "NDLS", "29101-C1-12", and for a run "29101-15Jan".
 */
export const rail = (name: RailTable, o: Pick = {}): Relation => pick(name, RAILWAY[name], o, (k) => k.join('-').replace(/ /g, ''))
