/* Nexora Motion, system: virtual memory. The rules are in ../rules/, tried against a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { compareControls, compared, type Compared } from '../memory/belady.ts'
import { costControls, price, type Costs } from '../memory/cost.ts'
import { crowd, crowdControls, type Crowded } from '../memory/crowd.ts'
import { controls as touches, touch, type Told as Touched } from '../memory/fault.ts'
import { controls as writers, share, type Told as Shared } from '../memory/fork.ts'
import { loopControls, loops, type Looped } from '../memory/loops.ts'
import { controls, tell, type Told } from '../memory/replace.ts'
import { slide, slideControls, type Slid } from '../memory/window.ts'

export const views: Views = {
  /** A reference string on a few frames: any rule, or the reader's own victims. */
  replace: view<Told>({ controls, make: tell }),
  /** One more frame: the curve, and the two memories side by side. */
  frames: view<Compared>({ controls: compareControls, make: compared }),
  /** The reader touches pages; each fault goes its whole way. */
  fault: view<Touched>({ controls: touches, make: touch }),
  /** The mean time of a touch when one in so many is a fault. */
  cost: view<Costs>({ controls: costControls, make: price }),
  /** Parent and child after fork; a write copies one page. */
  fork: view<Shared>({ controls: writers, make: share }),
  /** The window of the working set slides over the string. */
  window: view<Slid>({ controls: slideControls, make: slide }),
  /** More and more programs share the same memory. */
  crowd: view<Crowded>({ controls: crowdControls, make: crowd }),
  /** A table in memory, walked by rows or by columns. */
  loops: view<Looped>({ controls: loopControls, make: loops }),
}
