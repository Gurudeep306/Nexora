/*
  Stories without code: the figure file holds the whole story (docs/ui/computer-figures.md).
  `tell` plays people and machines on the map of the network figures; `board` plays a circuit or a block diagram;
  `panels` plays any other panels, written out in full on every step.
*/
import { view, type Views } from '../../compiler/view.ts'
import { stories } from '../../network/views/story.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing } from '../picture.ts'

interface Told {
  wide: Drawing
  narrow?: Drawing
  steps: (Pick<BoardPanel, 'values' | 'tones' | 'bits' | 'tokens' | 'hide'> & {
    title: string
    why: string
    result?: string
    /** Other panels under or beside the board. The same id on every step that has it. */
    panels?: Panel[]
  })[]
  /** Values and bits stay until another step changes them, unless this is false. */
  keep?: false
}

interface Shown { steps: { title: string; why: string; result?: string; panels: Panel[] }[] }

export const views: Views = {
  panels: view<Shown>({
    make: (d) => {
      const c = computer(d.steps[0].title)
      for (const s of d.steps) c.step(s.title, s.why, s.panels, { result: s.result })
      return c.done()
    },
  }),
  ...stories(((title: string) => computer(title)) as typeof computer),
  board: view<Told>({
    make: (d) => {
      const c = computer(d.steps[0].title)
      let [values, bits]: [BoardPanel['values'], BoardPanel['bits']] = [{}, {}]
      for (const { title, why, result, panels, ...s } of d.steps) {
        values = d.keep === false ? s.values : { ...values, ...s.values }
        bits = d.keep === false ? s.bits : { ...bits, ...s.bits }
        c.step(title, why, [{ id: 'board', kind: 'board', wide: d.wide, narrow: d.narrow, tones: s.tones, tokens: s.tokens, hide: s.hide, values, bits }, ...(panels ?? [])], { result })
      }
      return c.done()
    },
  }),
}
