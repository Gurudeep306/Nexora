/* The way of one letter from the key to the light (docs/gate/coa/BEYOND.md, 18-04). The rule is `keyWay` in ../rules/today.ts. */
import { useRef, useState, type KeyboardEvent } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { keyWay, total } from '../rules/today.ts'
import { Laptop } from './Laptop.tsx'
import { LETTERS } from './laptopGlass.ts'

const WORDS = 'the letter goes a long wa'

export default function KeyLab() {
  const root = useRef<HTMLElement>(null)
  const [letter, setLetter] = useState('Y')
  const [keyboard, setKeyboard] = useState(30)
  const [hertz, setHertz] = useState(60)
  const [program, setProgram] = useState(7)
  const legs = keyWay(keyboard, hertz, program)
  const steps = useSteps(root, legs.length, 1900)
  const leg = steps.at ? legs[steps.at - 1] : null
  const ms = total(legs)
  const sofar = total(legs.slice(0, steps.at))
  const press = (l: string) => { setLetter(l); steps.restart() }
  const onKeyDown = (e: KeyboardEvent) => {
    const l = e.key.toUpperCase()
    if (e.key.length === 1 && LETTERS.includes(l) && !e.ctrlKey && !e.metaKey && !e.altKey) press(l)
  }
  const there = steps.at === legs.length
  return (
    <section className="lx" ref={root} aria-label="From the key to the screen" onKeyDown={onKeyDown}>
      <div className="lx-asks">
        <Pick label="Keyboard" value={keyboard} onPick={(v) => { setKeyboard(v); steps.own() }} options={[[15, 'quick'], [30, 'usual'], [60, 'slow']]} />
        <Pick label="Screen" value={hertz} onPick={(v) => { setHertz(v); steps.own() }} options={[[60, '60 Hz'], [120, '120 Hz'], [240, '240 Hz']]} />
        <Pick label="Program" value={program} onPick={(v) => { setProgram(v); steps.own() }} options={[[7, 'light'], [60, 'busy']]} />
      </div>
      <div className="td-two">
        <Laptop alt="An open laptop. Its keys can be tapped." pressed={steps.at === 1 ? letter : null} onKey={press}>
          <div className="td-doc"><header>letter.txt</header>{WORDS}{there && <mark>{letter.toLowerCase()}</mark>}<i /></div>
        </Laptop>
        <OnChip scene="whole" lit={leg?.lit} names={{ io: 'Input', small: 'Small core', core: 'Large core', slc: 'Cache for all', gpu: 'GPU', media: 'Display' }} pins={{ io: [0.5, 1.6], small: [1.6, 0.85], core: [0.9, 0.9], slc: [0, 0.1], gpu: [1, 0] }}
          alt="The floor of the processor chip. The part that works on the letter shines." />
      </div>
      <div className="td-strip" role="group" aria-label="Time from the key to the light">
        {legs.map((l, i) => <button key={l.id} type="button" style={{ flex: `${l.ms} 1 0` }} data-done={i < steps.at - 1 || undefined} aria-pressed={i === steps.at - 1} aria-label={`${l.name}, ${l.ms.toFixed(0)} milliseconds`} onClick={() => steps.go(i + 1)}>{l.ms / ms > 0.13 ? l.name : ''}</button>)}
      </div>
      <PlayBar steps={steps} last={legs.length} unit="Part" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!leg ? <>Tap a key on the laptop. All in all it will take <b>{ms.toFixed(0)} ms</b>.</> : <><b>{leg.name}, {leg.ms < 10 ? Number(leg.ms.toFixed(1)) : leg.ms.toFixed(0)} ms.</b> {leg.says} <b>{sofar.toFixed(0)} of {ms.toFixed(0)} ms.</b></>}
      </p>
    </section>
  )
}
