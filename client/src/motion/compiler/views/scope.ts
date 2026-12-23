/*
  Nexora Motion, compiler: the pictures of chapter 10 (Part H). `run` runs a program
  under a scope rule and a passing rule; the reader can change both and the program.
*/
import { view, type Control, type Views } from '../view.ts'
import { PASSING, play, SCOPING, type Play } from '../runtime/scene.ts'
import type { Passing, Scoping } from '../runtime/run.ts'

interface Run extends Omit<Play, 'program'> {
  program?: string[]
  tries?: { name: string; lines: string[] }[]
  /** Which rules the reader may change. */
  choose?: ('scoping' | 'passing')[]
  /** Leave out the editor. */
  fixed?: boolean
}

export const runView = (id: string) =>
  view<Run>({
    controls: (d) => {
      const out: Control[] = []
      const tries = d.tries ?? [{ name: 'This program', lines: d.program! }]
      if (!d.fixed) out.push({ kind: 'lines', key: 'program', label: 'Your own program', tries, max: 700 })
      if (d.choose?.includes('scoping')) out.push({ kind: 'choice', key: 'scoping', label: 'Scope rule', options: SCOPING, value: d.scoping })
      if (d.choose?.includes('passing')) out.push({ kind: 'choice', key: 'passing', label: 'Passing rule', options: PASSING, value: d.passing })
      return out
    },
    make: (d, i) => {
      const program = i.program?.split('\n') ?? d.program ?? d.tries![0].lines
      const scoping = (i.scoping ?? d.scoping) as Scoping | undefined
      const links: Play['links'] = d.links ?? (d.focus === 'names' ? [scoping === 'dynamic' ? 'control' : 'access'] : undefined)
      return play(id, { ...d, program, scoping, passing: (i.passing ?? d.passing) as Passing | undefined, links })
    },
  })

export const views: Views = {
  run: runView('scope-run'),
}
