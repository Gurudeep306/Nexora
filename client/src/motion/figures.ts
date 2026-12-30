/*
  Nexora Motion: the figures a lesson can embed with :::machine{spec="name"}.
  A file in content/gate-notes/<subject>/machines/ is an automaton unless it
  says "kind": "…"; each kind is a folder of its own beside automata/.

  To add a kind: one line in CHECKS and one in FigureSpec here, and one line in
  FigureByKind.tsx. Nothing else on the way from the file to the page (the notes
  build, the API, the reader, /viz-lab) has to change. Keep this file free of
  React: the build loads it in Node.
*/
import { machineSpecProblems, type MachineSpec } from './automata/spec.ts'
import { pushdownProblems, type PushdownSpec } from './pushdown/spec.ts'
import { revisionProblems, type RevisionSpec } from './revision/spec.ts'
import { turingSpecProblems, type TuringSpec } from './turing/spec.ts'
import { decideProblems, type DecideSpec } from './decide/spec.ts'
import { matchProblems, type MatchSpec } from './matching/spec.ts'
import { grammarSpecProblems, type GrammarSpec } from './grammars/spec.ts'
import { compilerProblems } from './compiler/spec.ts'
import type { CompilerSpec } from './compiler/view.ts'
import { networkProblems } from './network/spec.ts'
import type { NetworkSpec } from './network/view.ts'
import { databaseProblems } from './database/spec.ts'
import { computerProblems } from './computer/spec.ts'
import { systemProblems } from './system/spec.ts'
import { sqlFigureProblems } from './sql/spec.ts'
import type { SqlFigureSpec } from './sql/view.ts'
import { chipProblems, type ChipSpec } from './chip/spec.ts'
import { arrayProblems, type ArraySpec } from './chip/array.ts'
import { detectorProblems, mergeProblems, type DetectorSpec, type MergeSpec } from './chip/machine.ts'
import { edgeProblems, type EdgeSpec } from './chip/edge.ts'
import { tabularProblems, type TabularSpec } from './chip/tabular.ts'
import { numberProblems, type NumberSpec } from './chip/numbers.ts'
import { benchProblems, type BenchSpec } from './chip/bench.ts'
import { setsProblems, type SetsSpec } from './sets/spec.ts'
import { groupProblems, type GroupSpec } from './groups/spec.ts'
import { graphProblems, type GraphSpec } from './graphs/spec.ts'
import { logicProblems, worldProblems, type LogicSpec, type WorldSpec } from './logic/spec.ts'
import { CONSTRUCT_KINDS, constructProblems, type ConstructSpec } from './nfa/spec.ts'

/** kind → the check that refuses a bad file ([] when it is good). */
const CHECKS: Record<string, (v: unknown) => string[]> = {
  pushdown: pushdownProblems,
  turing: turingSpecProblems,
  decide: decideProblems,
  matching: matchProblems,
  revision: revisionProblems,
  grammar: grammarSpecProblems,
  // Compiler Design: one shell, a file of views per chapter (docs/ui/compiler-figures.md).
  compiler: compilerProblems,
  // Computer Networks: panels and big scenes (docs/ui/network-figures.md).
  network: networkProblems,
  // Databases: the same shell with panels of its own (docs/ui/database-figures.md).
  database: databaseProblems,
  // Computer Organisation: the same shell with panels of its own (docs/ui/computer-figures.md).
  computer: computerProblems,
  // Operating Systems: the same shell and desk, processes that move (docs/gate/os/LIVE.md).
  system: systemProblems,
  // SQL: queries and tables, answered by PostgreSQL when the notes are built (docs/ui/sql-figures.md).
  sql: sqlFigureProblems,
  // Digital Logic: circuits the reader works and goes into (docs/ui/chip-figures.md).
  chip: chipProblems,
  // ROM, PLA and PAL, to be programmed (same guide).
  planes: arrayProblems,
  // State machines: finding a pattern, equal states, and the time around a clock edge (same guide).
  detector: detectorProblems,
  twins: mergeProblems,
  edge: edgeProblems,
  tabular: tabularProblems,
  number: numberProblems,
  bench: benchProblems,
  // Discrete Mathematics: logic that is switched, and a small world for "for all" and "there exists" (docs/ui/logic-figures.md).
  logic: logicProblems,
  world: worldProblems,
  // Discrete Mathematics, chapter 3: circles, boxes, choices (docs/ui/sets-figures.md).
  discrete: setsProblems,
  // Operations, groups, rings (docs/ui/group-figures.md).
  group: groupProblems,
  // Graphs (docs/ui/graph-figures.md).
  graph: graphProblems,
  // NFAs, products and minimising: many kinds, one folder (docs/ui/constructions.md).
  ...Object.fromEntries(CONSTRUCT_KINDS.map((k) => [k, constructProblems])),
}

export type FigureSpec = (MachineSpec & { kind?: undefined }) | PushdownSpec | TuringSpec | DecideSpec | MatchSpec | RevisionSpec | GrammarSpec | CompilerSpec | NetworkSpec | SqlFigureSpec | ConstructSpec | ChipSpec | ArraySpec | DetectorSpec | MergeSpec | EdgeSpec | TabularSpec | NumberSpec | BenchSpec | LogicSpec | WorldSpec | SetsSpec | GroupSpec | GraphSpec

export function figureProblems(v: unknown): string[] {
  const kind = v && typeof v === 'object' ? (v as { kind?: unknown }).kind : undefined
  if (kind === undefined) return machineSpecProblems(v)
  const check = typeof kind === 'string' && Object.hasOwn(CHECKS, kind) ? CHECKS[kind] : undefined
  return check ? check(v) : [`kind must be one of ${Object.keys(CHECKS).join(' | ') || '(none yet)'}, or left out for an automaton`]
}
