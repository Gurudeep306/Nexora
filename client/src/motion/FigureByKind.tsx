/*
  Nexora Motion: draws an embedded figure (:::machine) by its kind. Each kind
  is its own chunk, so a lesson loads only the drawings it shows. How to add
  one: figures.ts.
*/
import { lazy, type ComponentType } from 'react'
import type { FigureSpec } from './figures.ts'

const Automaton = lazy(() => import('./automata/MachineFigure.tsx').then((m) => ({ default: m.MachineFigure })))
const KINDS: Record<string, ComponentType<{ spec: never }>> = {
  pushdown: lazy(() => import('./pushdown/PushdownFigure.tsx').then((m) => ({ default: m.PushdownFigure }))),
  turing: lazy(() => import('./turing/TuringFigure.tsx').then((m) => ({ default: m.TuringFigure }))),
  decide: lazy(() => import('./decide/DecideFigure.tsx').then((m) => ({ default: m.DecideFigure }))),
  matching: lazy(() => import('./matching/MatchingFigure.tsx').then((m) => ({ default: m.MatchingFigure }))),
  revision: lazy(() => import('./revision/RevisionFigure.tsx').then((m) => ({ default: m.RevisionFigure }))),
  compiler: lazy(() => import('./compiler/CompilerFigure.tsx').then((m) => ({ default: m.CompilerFigure }))),
  network: lazy(() => import('./network/NetworkFigure.tsx').then((m) => ({ default: m.NetworkFigure }))),
  database: lazy(() => import('./database/DatabaseFigure.tsx').then((m) => ({ default: m.DatabaseFigure }))),
  computer: lazy(() => import('./computer/ComputerFigure.tsx').then((m) => ({ default: m.ComputerFigure }))),
  system: lazy(() => import('./system/SystemFigure.tsx').then((m) => ({ default: m.SystemFigure }))),
  sql: lazy(() => import('./sql/SqlFigure.tsx').then((m) => ({ default: m.SqlFigure }))),
  chip: lazy(() => import('./chip/ChipFigure.tsx').then((m) => ({ default: m.ChipFigure }))),
  planes: lazy(() => import('./chip/ArrayFigure.tsx').then((m) => ({ default: m.ArrayFigure }))),
  detector: lazy(() => import('./chip/DetectorFigure.tsx').then((m) => ({ default: m.DetectorFigure }))),
  twins: lazy(() => import('./chip/MergeFigure.tsx').then((m) => ({ default: m.MergeFigure }))),
  edge: lazy(() => import('./chip/EdgeFigure.tsx').then((m) => ({ default: m.EdgeFigure }))),
  tabular: lazy(() => import('./chip/TabularFigure.tsx').then((m) => ({ default: m.TabularFigure }))),
  number: lazy(() => import('./chip/NumberFigure.tsx').then((m) => ({ default: m.NumberFigure }))),
  bench: lazy(() => import('./chip/BenchFigure.tsx').then((m) => ({ default: m.BenchFigure }))),
  logic: lazy(() => import('./logic/LogicFigure.tsx').then((m) => ({ default: m.LogicFigure }))),
  world: lazy(() => import('./logic/WorldFigure.tsx').then((m) => ({ default: m.WorldFigure }))),
  group: lazy(() => import('./groups/GroupFigure.tsx').then((m) => ({ default: m.GroupFigure }))),
  graph: lazy(() => import('./graphs/GraphFigure.tsx').then((m) => ({ default: m.GraphFigure }))),
  discrete: lazy(() => import('./sets/SetsFigure.tsx').then((m) => ({ default: m.SetsFigure }))),
  grammar: lazy(() => import('./grammars/GrammarFigure.tsx').then((m) => ({ default: m.GrammarFigure }))),
}

export function FigureByKind({ spec }: { spec: FigureSpec }) {
  // MachineFigure draws automata and the constructions on them (motion/nfa); the build has refused any other kind.
  const Kind = ((spec.kind && KINDS[spec.kind]) || Automaton) as ComponentType<{ spec: FigureSpec }>
  return <Kind spec={spec} />
}
