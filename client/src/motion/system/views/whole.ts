/* Nexora Motion, system: the whole computer with all chapters at work. The rule is tried against a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { controls as runControls, tell as run, type Told as Ran } from '../whole/run.ts'
import { controls as signsControls, problems as signsProblems, tell as signs, type Signs } from '../whole/signs.ts'
import { controls as timeControls, tell as time, type Told as Spent } from '../whole/time.ts'

export const views: Views = {
  /** The reader's program from the tap on its icon to its end. */
  run: view<Ran>({ controls: runControls, make: run }),
  /** The same run on one clock, and what one change is worth. */
  time: view<Spent>({ controls: timeControls, make: time }),
  /** Sentences of questions; the reader names the chapter of each. */
  signs: view<Signs>({ problems: signsProblems, controls: signsControls, make: signs }),
}
