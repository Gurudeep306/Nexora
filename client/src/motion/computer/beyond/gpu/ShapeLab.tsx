/* A grid of multipliers tells three shapes apart (docs/gate/coa/BEYOND.md, 15-05). The rule is `systolic` in ../rules/gpu.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { systolic } from '../rules/gpu.ts'
import './rivals.css'
import './shape.css'

export const SHAPES = { X: '101010101', '+': '010111010', O: '111101111' } as const
export type Shape = keyof typeof SHAPES
const IDS = Object.keys(SHAPES) as Shape[]
/** One column of weights for each shape: +1 where it has a point, −1 where it has none. */
export const WEIGHTS = Array.from({ length: 9 }, (_, i) => IDS.map((s) => (SHAPES[s][i] === '1' ? 1 : -1)))
const signed = (v: number) => (v < 0 ? `−${-v}` : String(v))

export default function ShapeLab() {
  const root = useRef<HTMLElement>(null)
  const [dots, setDots] = useState<number[]>(() => [...SHAPES['+']].map(Number))
  const { ticks, result } = useMemo(() => systolic([dots], WEIGHTS), [dots])
  const steps = useSteps(root, ticks.length, 700)
  const tick = steps.at ? ticks[steps.at - 1] : null
  const over = steps.at === ticks.length
  const [lit, warm, marks] = [[] as string[], [] as string[], {} as Record<string, string>]
  // In the picture the points come from above and the sums run to the right: the grid of the rule, turned.
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
    const id = `c${j}-${i}`
    const x = tick?.x[i][j] ?? null
    if (x !== null) { (x ? warm : lit).push(id); marks[id] = signed(tick!.sum[i][j]!) } else marks[id] = WEIGHTS[i][j] > 0 ? '+' : '−'
  }
  IDS.forEach((_, j) => { if (steps.at >= 9 + j) marks[`s${j}`] = signed(result[0][j]) })
  const best = Math.max(...result[0])
  const winners = IDS.filter((_, j) => result[0][j] === best)
  const known = IDS.find((s) => SHAPES[s] === dots.join(''))
  return (
    <section className="lx sh" ref={root} aria-label="A grid of 27 multipliers looks at a picture of nine points">
      <div className="lx-asks">
        <div className="sh-pad" role="group" aria-label="The picture, nine points">
          {dots.map((d, i) => <button key={i} type="button" aria-pressed={d === 1} aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`} onClick={() => { setDots(dots.map((v, k) => (k === i ? 1 - v : v))); steps.restart() }} />)}
        </div>
        <Pick label="Tap points, or take a shape" value={known ?? ''} onPick={(v) => { if (!v) return; setDots([...SHAPES[v as Shape]].map(Number)); steps.restart() }} options={IDS.map((s) => [s, s === 'X' ? 'cross' : s === '+' ? 'plus' : 'ring'] as const)} />
      </div>
      <OnChip scene="grid" names={{ in: 'The nine points come in here' }} lit={lit} warm={warm} marks={marks} alt="A piece of a chip from above: three rows of nine equal cells, each with a small multiplier." />
      <PlayBar steps={steps} last={ticks.length} unit="Tick" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!tick ? 'Each row knows one shape: + where it has a point, − where it has none. Points come from above, sums run to the right.'
          : over ? `${winners.length > 1 ? 'Undecided' : `It is a ${{ X: 'cross', '+': 'plus', O: 'ring' }[winners[0]]}`}: ${IDS.map((s, j) => `${{ X: 'cross', '+': 'plus', O: 'ring' }[s]} ${signed(result[0][j])}`).join(', ')}. 27 small sums in ${ticks.length} ticks; one multiplier alone needs 27.`
            : 'Yellow: the point is on, so its weight is added to the sum that arrives from the left. Blue: the point is off, the sum goes on as it is.'}
      </p>
    </section>
  )
}
