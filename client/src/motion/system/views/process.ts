/* Nexora Motion, system: processes, their states, threads and pipes. Every rule in ../rules/ is tried against a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { controls as callControls, tell as call, type Told as Called } from '../process/call.ts'
import { controls as jobControls, tell as jobs, type Told as Loaded } from '../process/degree.ts'
import { controls as forkControls, problems as forkProblems, tell as fork, type Told as Forked } from '../process/fork.ts'
import { controls as imageControls, tell as image, type Told as Lived } from '../process/image.ts'
import { controls as pipeControls, tell as pipe, type Told as Piped } from '../process/pipe.ts'
import { controls as stateControls, tell as states, type Told as Led } from '../process/states.ts'
import { controls as threadControls, tell as threads, type Told as Mapped } from '../process/threads.ts'

export const views: Views = {
  /** The reader's own C program with fork, wait, exec and exit: the family, and what is printed. */
  fork: view<Forked>({ controls: forkControls, problems: forkProblems, make: fork }),
  /** One process, led from state to state. */
  states: view<Led>({ controls: stateControls, make: states }),
  /** Into the kernel and back, event by event. */
  call: view<Called>({ controls: callControls, make: call }),
  /** Stack, heap and the rest: the reader calls, returns, takes and frees. */
  image: view<Lived>({ controls: imageControls, make: image }),
  /** Jobs that wait for devices, one or several in memory. */
  jobs: view<Loaded>({ controls: jobControls, make: jobs }),
  /** User threads on kernel threads on cores. */
  threads: view<Mapped>({ controls: threadControls, make: threads }),
  /** A pipe between a writer and a reader. */
  pipe: view<Piped>({ controls: pipeControls, make: pipe }),
}
