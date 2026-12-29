/* Nexora Motion, system: virtual machines. */
import { view, type Views } from '../../compiler/view.ts'
import { trapControls, trapped } from '../virtual/trap.ts'

export const views: Views = {
  /** One instruction of a guest, and who really carries it out. */
  trap: view<Record<string, never>>({ controls: trapControls, make: trapped }),
}
