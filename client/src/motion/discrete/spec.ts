/*
  Nexora Motion, discrete: the check the notes build runs on every
  content/gate-notes/<subject>/machines/<name>.json with "kind": "discrete".
  The rules are in compiler/check.ts; here are the chapters' views and how a
  net or a Venn diagram is measured. The guide is docs/ui/discrete-figures.md.
*/
import { findView, viewProblems, type OwnStage } from '../compiler/check.ts'
import type { Task, Views, ViewSpec } from '../compiler/view.ts'
import { frameNets, netProblems, wordProblems } from './net/layout.ts'
import { isNet, tapped, type NetTap } from './net/picture.ts'
import { isVenn, vennProblems, WIDTH } from './venn/venn.ts'
import { views as logic } from './views/logic.ts'
import { views as predicates } from './views/predicates.ts'
import { views as sets } from './views/sets.ts'
import { views as relations } from './views/relations.ts'
import { views as functions } from './views/functions.ts'
import { views as posets } from './views/posets.ts'
import { views as groups } from './views/groups.ts'
import { views as counting } from './views/counting.ts'
import { views as inclusion } from './views/inclusion.ts'
import { views as recurrences } from './views/recurrences.ts'
import { views as graphs } from './views/graphs.ts'
import { views as connectivity } from './views/connectivity.ts'
import { views as planar } from './views/planar.ts'
import { views as colouring } from './views/colouring.ts'
import { views as revision } from './views/revision.ts'

/** One file per chapter; DiscreteFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { logic, predicates, sets, relations, functions, posets, groups, counting, inclusion, recurrences, graphs, connectivity, planar, colouring, revision }
export const viewOf = (name: string) => findView(MODULES, name)

export interface DiscreteSpec extends ViewSpec {
  kind: 'discrete'
}

export const ownStage: OwnStage = (l, w) => {
  if (isVenn(l)) return { need: WIDTH, bad: vennProblems(l.venns) }
  if (!isNet(l)) return null
  const bad = netProblems(l.nets)
  return bad.length ? { need: 0, bad } : { need: frameNets(l.nets, w).need, bad: wordProblems(l.nets, w) }
}

function boardProblems(t: Task): string[] {
  if (!t.tap) return []
  const { picture, pick, key, colours } = t.tap as NetTap
  const bad = netProblems([picture])
  if (bad.length) return bad
  const out: string[] = []
  const f = frameNets([picture], 238)
  if (f.need > 238) out.push(`the board is ${f.need} px wide; at most 238`)
  const ids = new Set((pick === 'nodes' ? picture.nodes : picture.edges).map((x) => x.id))
  for (const [id, c] of tapped(t.answer[key] ?? '')) if (!ids.has(id) || c > (colours ?? 1)) out.push(`the answer taps “${id}”, which the board does not offer`)
  if (t.check({ ...t.answer, [key]: '' }).ok) out.push('the task accepts an empty board')
  return out
}

export const discreteProblems = (v: unknown): string[] => viewProblems(v, MODULES, ownStage, boardProblems)
