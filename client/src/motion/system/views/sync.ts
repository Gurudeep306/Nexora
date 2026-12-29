/* Nexora Motion, system: threads and synchronisation. The rules are ../rules/threads.ts, tried against a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { arrowControls, enforce, type Drawn } from '../sync/arrows.ts'
import { dine, tableControls, type Table } from '../sync/diners.ts'
import { controls, problems, tell, type Told } from '../sync/run.ts'

export const views: Views = {
  /** Two or three threads, the reader's own order, and every other order tried. */
  run: view<Told>({ controls, problems, make: tell }),
  /** Philosophers round a table, under four rules. */
  diners: view<Table>({ controls: tableControls, make: dine }),
  /** A precedence graph and its semaphores. */
  arrows: view<Drawn>({ controls: arrowControls, make: enforce }),
}
