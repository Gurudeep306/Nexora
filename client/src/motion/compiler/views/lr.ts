/*
  Nexora Motion, compiler: the pictures of chapter 6 (Part E). The work is in
  ../lr/: tables (ACTION and GOTO), items (one state, lookaheads, merging),
  power (which method takes a grammar, Yacc) and tasks (what the reader makes).
*/
import type { Views } from '../view.ts'
import { fewer, moves, table } from '../lr/tables.ts'
import { count, lookaheads, merge, state, trace } from '../lr/items.ts'
import { ladder, place, yacc } from '../lr/power.ts'
import { cell, looks, powers, states } from '../lr/tasks.ts'

export const views: Views = { table, fewer, moves, state, lookaheads, count, merge, trace, place, ladder, yacc, cell, looks, states, powers }
