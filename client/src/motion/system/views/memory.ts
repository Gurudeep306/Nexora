/* Nexora Motion, system: virtual memory. The rules are in ../rules/, tried against a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { compareControls, compared, type Compared } from '../memory/belady.ts'
import { controls, tell, type Told } from '../memory/replace.ts'

export const views: Views = {
  /** A reference string on a few frames: any rule, or the reader's own victims. */
  replace: view<Told>({ controls, make: tell }),
  /** One more frame: the curve, and the two memories side by side. */
  frames: view<Compared>({ controls: compareControls, make: compared }),
}
