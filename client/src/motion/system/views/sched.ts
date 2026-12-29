/* Nexora Motion, system: CPU scheduling. The work is done in ../sched/, the scheduler is the one the notes were checked with. */
import { view, type Views } from '../../compiler/view.ts'
import { compare, compareControls, guess, guessControls, sweep, sweepControls, type Compared, type Guessing, type Swept } from '../sched/compare.ts'
import { coreControls, share, timed, timedControls, type Shared, type Timed } from '../sched/many.ts'
import { age, ageControls, queueControls, sink, type Queued, type Stream } from '../sched/queues.ts'
import { controls, tell, type Told } from '../sched/run.ts'

export const views: Views = {
  /** Any processes on one processor, under any of nine policies. */
  run: view<Told>({ controls, make: tell }),
  /** The same processes under several policies, with the means. */
  compare: view<Compared>({ controls: compareControls, make: compare }),
  /** Round robin: the mean turnaround for every quantum; the reader pulls the point. */
  sweep: view<Swept>({ controls: sweepControls, make: sweep }),
  /** Exponential averaging. */
  guess: view<Guessing>({ controls: guessControls, make: guess }),
  /** Starvation, and aging. */
  age: view<Stream>({ controls: ageControls, make: age }),
  /** A multilevel feedback queue. */
  levels: view<Queued>({ controls: queueControls, make: sink }),
  /** List scheduling on 1 to 4 cores. */
  cores: view<Shared>({ controls: coreControls, make: share }),
  /** Periodic tasks: RM and EDF. */
  deadlines: view<Timed>({ controls: timedControls, make: timed }),
}
