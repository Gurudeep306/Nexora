/* Nexora Motion, system: deadlock. Rules in ../rules/, held to a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { controls, grants, type Told } from '../deadlock/ask.ts'
import { bank, controls as tables, type Vault } from '../deadlock/bank.ts'
import { controls as counts, enough, type Shared } from '../deadlock/enough.ts'

export const views: Views = {
  /** Who holds and who waits, move by move, under one of four rules. */
  ask: view<Told>({ controls, make: grants }),
  /** The least number of pieces with which nobody can get stuck. */
  enough: view<Shared>({ controls: counts, make: enough }),
  /** The banker's algorithm on the reader's own tables. */
  bank: view<Vault>({ controls: tables, make: bank }),
}
