import type { PlLang } from '../langs'
import type { PackMake } from '../pack'
import type { Slip } from '../../../types'

/*
 * A stop's practice set (docs/languages/PLAN.md §10): four judged programs
 * under its last page. How to write one: README.md in this folder.
 *
 *   <topic>/index.ts                  PracticeSet: everything the languages share
 *   <topic>/in/<language>.ts          PracticePack: what the editor opens with
 *   <topic>/solutions/<language>.ts   PackSolutions, downloaded when asked for
 *   <topic>/slips/<language>.ts       PackSlips, read only by the checker
 *
 * No React and no "@/" imports: the checker and the tests load this file.
 */

export interface PracticeProblem {
  /** Not used by any program or question of the stop itself: progress is kept under it. */
  id: string
  /** `like` the lesson, a `mix` with an earlier idea, or the `hard` one. */
  kind: 'like' | 'mix' | 'hard'
  /** The earlier stop a `mix` brings back. */
  stop?: string
  title: string
  /** One line of text, with `code` and **bold** only. */
  task: string
  /** The first one is shown as the example. */
  tests: { input: string; output: string }[]
  /** Spaces at the ends of lines count. */
  exact?: boolean
  hints: [string, string, string]
  /** Shown once it is solved: the thought to keep, and one real place that uses it (its source is in docs/languages/status/). */
  after?: { idea: string; use: string }
  slips: Slip[]
}

export interface PracticeSet {
  topic: string
  /** Two like the lesson, one mix, one hard: in this order. */
  problems: [PracticeProblem, PracticeProblem, PracticeProblem, PracticeProblem]
}

export interface PracticePack {
  lang: PlLang
  /** Problem id → the program the editor opens with, and how this language's programmers write it. */
  tasks: Record<string, PackMake>
}

/** The order of the kinds in every set. */
export const KINDS = ['like', 'like', 'mix', 'hard'] as const

/** What a set is called where answers are stored (src/learn/keep.js): never the id of a lesson's page. */
export const PRACTICE_PAGE = 'practice-set'
/** Its place on the stop's last page. */
export const PRACTICE_ANCHOR = 'practice-set'
