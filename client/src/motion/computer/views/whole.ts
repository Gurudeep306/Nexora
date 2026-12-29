/* The whole story, 18-06 (docs/gate/coa/BEYOND.md): where the speed came from. The numbers are those of the film, ../beyond/rules/story.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { ACTS, CARD, CORE, light, words } from '../beyond/rules/story.ts'
import { computer } from '../picture.ts'

const eniac = 1 / ACTS.find((a) => a.id === 'valve')!.each!
const big = (n: number) => (n >= 1e12 ? `${+(n / 1e12).toPrecision(3)} million million` : n >= 1e9 ? `${+(n / 1e9).toPrecision(3)} billion` : n >= 1e6 ? `${+(n / 1e6).toPrecision(3)} million` : Math.round(+n.toPrecision(3)).toLocaleString('en-US'))

export const views: Views = {
  /** From ENIAC to today: how much came from a quicker beat, and how much from more hands. */
  factor: view({
    controls: () => [{ kind: 'choice', key: 'to', label: 'From ENIAC to', options: [['card', 'a graphics card'], ['core', 'one core'], ['four', 'four cores']] }],
    make: (_, input) => {
      const [clock, hands] = input.to === 'card' ? [CARD.clock, CARD.lanes] : [CORE.clock, CORE.units * CORE.lanes * (input.to === 'four' ? CORE.cores : 1)]
      const rows = [['ENIAC', '', `${eniac.toLocaleString('en-US')} sums a second`], ['A quicker beat', `× ${big(clock / eniac)}`, big(clock)], ['More sums in one beat', `× ${big(hands)}`, big(clock * hands)]]
      const c = computer('Where did the speed come from?')
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'factor', 'sums a second'], rows: rows.map((r, i) => ({ id: `r${i}`, cells: i < n ? r : [r[0], '', ''], tone: i === n - 1 ? 'now' as const : undefined })) }]
      c.step('Start in 1945', 'ENIAC does 5,000 sums a second, one after the other.', show(1))
      c.step('A quicker beat', 'Smaller switches close sooner and their wires are shorter. This gift lasted until about 2004.', show(2), { result: `× ${big(clock / eniac)}` })
      c.step('More at once', 'Rows of numbers, several cores, thousands of lanes. This is where the speed has come from since.', show(3), { result: `× ${big((clock * hands) / eniac)} in all` })
      return c.done()
    },
  }),

  /** How far a signal could get in one beat. */
  reach: view<{ clocks: [string, number][] }>({
    make: ({ clocks }) => {
      const c = computer('How far does light get in one beat?')
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['machine', 'one beat', 'light travels'], rows: clocks.map(([name, hz], i) => { const m = light(1 / hz); return { id: `c${i}`, cells: i < n ? [name, words(1 / hz), m >= 1000 ? `${+(m / 1000).toPrecision(2)} km` : m >= 1 ? `${+m.toPrecision(2)} m` : `${+(m * 100).toPrecision(2)} cm`] : [name, '', ''], tone: i === n - 1 ? 'now' as const : undefined } }) }]
      const says = ['In one beat light could run round the whole Earth. Distance is no question.', 'Now it could cross a sports ground. Still nobody has to think about it.', 'Less than the way across a main board. And in a real wire a signal is much slower than light.']
      clocks.forEach(([name], i) => c.step(name, says[i], show(i + 1)))
      return c.done()
    },
  }),
}
