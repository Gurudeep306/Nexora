/* Any SELECT, one clause after another, on real tables. The file gives `db` and `sql`; the build adds what PostgreSQL said. */
import type { Answered } from '../../../sql/fill.ts'
import { view, type Views } from '../../compiler/view.ts'
import { lens } from '../lens.ts'

interface Steps extends Answered {
  /** Rows of a table on the stage at most. */
  rows?: number
}

export const views: Views = {
  steps: view<Steps>({
    problems: (d) => (d.trace ? [] : ['data needs "db" and "sql"']),
    make: (d) => lens(d.trace!, { rows: d.rows }),
  }),
}
