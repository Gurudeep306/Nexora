/*
  Ten instructions on their way through one core, cycle by cycle, over the picture of the core (docs/gate/coa/BEYOND.md,
  14-01 and 14-02). What happens in which cycle is worked out by ../rules/schedule.ts; here it is only shown.
*/
import { useMemo, useRef, useState } from 'react'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { placeOf, PROGRAMS, slowFirst, type Place } from '../rules/programs.ts'
import { schedule, type Core } from '../rules/schedule.ts'
import './core.css'

const PART: Record<Place, string | null> = { ahead: null, icache: 'icache', decode: 'decode', window: 'window', load: 'load', alus: 'alus', vector: 'vector', ready: 'regs', left: null }
const NAMES = { icache: 'Fetch', decode: 'Decode', window: 'Waiting', load: 'Load', alus: 'Add', vector: 'Multiply', regs: 'Finished' }
const TONE: Partial<Record<Place, Token['tone']>> = { window: 'wait', load: 'now', alus: 'now', vector: 'now', ready: 'done' }
type ProgramId = keyof typeof PROGRAMS
type Width = 1 | 2 | 4

const list = (n: number[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n.at(-1)}`)

function Lab({ look }: { look: 'wide' | 'window' }) {
  const root = useRef<HTMLElement>(null)
  const [program, setProgram] = useState<ProgramId>(look === 'wide' ? 'free' : 'mixed')
  const [width, setWidth] = useState<Width>(look === 'wide' ? 1 : 2)
  const [order, setOrder] = useState<'in order' | 'out of order'>(look === 'wide' ? 'in order' : 'in order')
  const [window, setWindow] = useState(16)
  const [wait, setWait] = useState(look === 'wide' ? 4 : 16)
  const code = useMemo(() => slowFirst(PROGRAMS[program].code, wait), [program, wait])
  const core: Core = { width, order, window }
  const { slots, cycles } = useMemo(() => schedule(code, { width, order, window }), [code, width, order, window])
  const steps = useSteps(root, cycles, 900)
  const c = steps.at
  const places = slots.map((s, i) => placeOf(s, code[i].unit, c))
  const tokens = code.map((_, i): Token => ({ id: `i${i}`, name: String(i + 1), on: PART[places[i]], tone: TONE[places[i]], off: places[i] === 'left' ? [96, 40] : [3, 26] }))
  const lit = [...new Set(places.map((p) => PART[p]).filter((p): p is string => p !== null))]
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); steps.restart() }

  const works = slots.flatMap((s, i) => (s.issue <= c && c < s.done && c >= s.issue ? [i + 1] : []))
  const held = slots.flatMap((s, i) => (places[i] === 'window' ? [{ i, for: s.needs.filter((j) => slots[j].done > c).map((j) => j + 1) }] : []))
  const passed = slots.flatMap((s, i) => (s.issue === c && slots.slice(0, i).some((e) => !e.issue || e.issue > c) ? [i + 1] : []))
  const first = held.find((h) => h.for.length)
  const says = c === 0 ? PROGRAMS[program].says
    : c === cycles ? `All ten are done after ${cycles} cycles: ${(10 / cycles).toFixed(2)} instructions a cycle.`
      : [
          passed.length ? `${list(passed)} ${passed.length > 1 ? 'overtake' : 'overtakes'}: everything ${passed.length > 1 ? 'they need' : 'it needs'} is there.` : works.length ? `${list(works)} ${works.length > 1 ? 'are' : 'is'} being worked on.` : 'No unit has work in this cycle.',
          first ? `${first.i + 1} waits for the result of ${list(first.for)}.` : '',
        ].filter(Boolean).join(' ')
  const rivals = useMemo(() => {
    const run = (o: Core) => schedule(code, o).cycles
    return look === 'wide'
      ? [['One after the other', run({ width: 1, order: 'one by one' }), false], ...([1, 2, 4] as const).map((w) => [w === 1 ? 'Pipeline' : `${w} wide`, run({ width: w, order: 'in order' }), w === width] as const)] as const
      : [['In order', run({ width, order: 'in order' }), order === 'in order'], ...[4, 8, 16].map((w) => [`Window of ${w}`, run({ width, order: 'out of order', window: w }), order !== 'in order' && window === w] as const)] as const
  }, [code, look, width, order, window])
  const longest = Math.max(...rivals.map((r) => r[1]))

  return (
    <section className="lx cw2" ref={root} aria-label={`Ten instructions in a core that is ${core.width} wide, ${core.order}`}>
      <div className="lx-asks">
        <Pick label="Program" value={program} onPick={change(setProgram)} options={(Object.keys(PROGRAMS) as ProgramId[]).filter((k) => look === 'wide' || k !== 'chain').map((k) => [k, PROGRAMS[k].name] as const)} />
        {look === 'wide' && <Pick label="Instructions in one cycle" value={width} onPick={change(setWidth)} options={[[1, '1'], [2, '2'], [4, '4']]} />}
        {look === 'window' && <Pick label="May overtake" value={order === 'in order' ? 0 : window} onPick={change((v: number) => { setOrder(v ? 'out of order' : 'in order'); if (v) setWindow(v) })} options={[[0, 'no'], [4, 'among 4'], [8, 'among 8'], [16, 'among 16']]} />}
        {look === 'window' && <Pick label="The first load finds its number" value={wait} onPick={change(setWait)} options={[[4, 'in the cache'], [16, 'far away']]} />}
      </div>
      <div className="cw2-two">
        <OnChip scene="core" names={NAMES} lit={lit} tokens={tokens} alt="One core of a processor from above: caches, decoder, waiting window, registers and calculating units as coloured fields of silicon." />
        <ol className="cw2-code" aria-label="The program">
          {code.map((o, i) => <li key={i} data-place={places[i]} data-tone={TONE[places[i]]}><b>{i + 1}</b><code>{o.text}</code></li>)}
        </ol>
      </div>
      <PlayBar steps={steps} last={cycles} unit="Cycle" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>{says}</p>
      <div className="cw2-rivals">
        {rivals.map(([name, n, here]) => (
          <div key={name} data-here={here || undefined}><span>{name}</span><i><i style={{ width: `${(n / longest) * 100}%` }} /></i><b>{n}<small> cycles</small></b></div>
        ))}
      </div>
    </section>
  )
}
export const CoreWide = () => <Lab look="wide" />
export const CoreWindow = () => <Lab look="window" />
