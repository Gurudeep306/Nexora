/* Two layers of wiring are printed on a corner of a wafer (docs/gate/coa/BEYOND.md, 17-02). Live 3D (../../live/works/Print.ts); without 3D the pictures
   of scripts/coa/parts/models_fab.py stand in. */
import { useEffect, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { SHIFTS, touch } from '../rules/fab.ts'
import { LiveWorks } from '../../live/works/LiveWorks.tsx'
import { Print } from '../../live/works/Print.ts'
import './fab.css'

const WHAT = ['Glass', 'Resist', 'Light', 'Develop', 'Etch', 'Clean', 'Copper', 'Polish']
const FIRST = [
  'A layer of glass grows on the silicon. It will keep the wires apart.',
  'A red lacquer is spun over it, thinner than a soap bubble. It is called resist, and light changes it.',
  'Light falls through a mask. Where the mask is open, the resist changes. All lines at once, on the whole field.',
  'A bath takes away the resist that was lit. The pattern of the mask is now a pattern of gaps.',
  'Ions shoot straight down and dig the glass out, but only where no resist protects it.',
  'The rest of the resist is washed off. The glass has kept the pattern.',
  'Copper fills the grooves, and covers everything else as well.',
  'The top is polished off until glass and copper lie in one plane. Four wires, and a flat ground for the next layer.',
]
const second = (by: number) => [
  'The same again. A new layer of glass covers the four wires.',
  'New resist on top. From above nothing shows where the wires are, so the machine looks for marks at the rim.',
  by === 0 ? 'Another mask, with square holes. Each hole must stand exactly over a wire that it cannot see.' : by === 1 ? 'The mask lies one half of a line spacing beside its place. Look at the wires below.' : 'The mask is a little beside its place, by about half the width of a wire.',
  'The bath opens the holes in the resist.',
  by === 1 ? 'The digging goes down beside the wires.' : 'The holes go down until they meet the copper below.',
  'Clean.',
  'Copper fills the holes.',
  by === 0 ? 'Each post stands on its wire, so current gets through. The next layer can use them.' : by === 1 ? 'No post touches its wire, so all posts stay dark. The chip looks perfect from above, and is dead.' : `Only ${Math.round(100 * touch(SHIFTS[1]))}% of each post stands on its wire. It works, but the narrow place is hot and may break in a year.`,
]
const src = (at: number, shift: number) => `/coa/fab/print-${at < 8 ? `1-${at + 1}` : `2-${at - 7}${at >= 10 ? `-${shift}` : ''}`}.webp`

function Pictures({ at, shift, alt }: { at: number; shift: number; alt: string }) {
  const now = src(at, shift)
  // The picture before stays below while the new one comes in.
  const [below, setBelow] = useState(now)
  useEffect(() => { const id = setTimeout(() => setBelow(now), 420); return () => clearTimeout(id) }, [now])
  return (
    <div className="fb-stage" data-zoom-skip>
      <img src={below} width={1200} height={900} alt="" />
      <img key={now} className="fb-in" src={now} width={1200} height={900} alt={alt} />
    </div>
  )
}

const NAMES = ['mask', 'resist', 'glass', 'copper', 'silicon'].map((key) => ({ key, text: key }))
export default function PrintLab() {
  const root = useRef<HTMLElement>(null)
  const [shift, setShift] = useState(0)
  const steps = useSteps(root, 15, 2600)
  const [works, setWorks] = useState<Print | null>(null)
  useEffect(() => { works?.show(steps.at, SHIFTS[shift]) }, [works, steps.at, shift])
  const [turn, k] = [Math.floor(steps.at / 8), steps.at % 8]
  const alt = `A corner of a wafer, cut open. Layer ${turn + 1}, step ${k + 1}: ${WHAT[k]}.`
  return (
    <section className="lx fb" ref={root} aria-label="Printing two layers of a chip">
      <div className="lx-asks">
        <Pick label="Second mask" value={shift} onPick={(v) => { setShift(v); if (steps.at < 10) steps.go(10); else steps.own() }} options={[[0, 'in its place'], [1, 'a little beside'], [2, 'far beside']]} />
      </div>
      <LiveWorks<Print>
        alt={alt} at={[0, 0.75, 0]} eye={[-6.6, 8.2, 13]} words={NAMES}
        make={(world, _, small) => new Print(world, small, steps.at, SHIFTS[shift])} onReady={setWorks} flat={<Pictures at={steps.at} shift={shift} alt={alt} />}
      />
      <div className="fb-row" role="group" aria-label="Steps of this layer">
        {WHAT.map((w, i) => <button key={w} type="button" aria-pressed={i === k} onClick={() => steps.go(turn * 8 + i)}>{w}</button>)}
      </div>
      <PlayBar steps={steps} last={15} unit="Step" first={1} />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}><b>Layer {turn + 1}, {WHAT[k].toLowerCase()}.</b> {turn ? second(SHIFTS[shift])[k] : FIRST[k]}</p>
    </section>
  )
}
