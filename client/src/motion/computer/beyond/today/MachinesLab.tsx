/* Two of five machines side by side (docs/gate/coa/BEYOND.md, 18-05). The numbers are MACHINES in ../rules/today.ts. */
import { useState } from 'react'
import { Pick } from '../kit/Controls.tsx'
import { MACHINES, type Machine, type MachineId } from '../rules/today.ts'
import { draws3D } from '../../../three/Stage3D.tsx'
import { ThingStage } from '../../live/Thing.tsx'
import './today.css'

const IDS = Object.keys(MACHINES) as MachineId[]
/** Three figures with a unit that fits: 1536 GB is 1.54 TB. */
const fit = (n: number, units: [number, string][]) => { const [size, unit] = units.find(([s]) => n >= s) ?? units[units.length - 1]; return `${Number((n / size).toPrecision(3)).toLocaleString('en-US')} ${unit}` }
const BYTES: [number, string][] = [[1e6, 'PB'], [1e3, 'TB'], [1, 'GB']]
const ROWS: { name: string; of: (m: Machine) => number | null; say: (n: number) => string; from: number; to: number }[] = [
  { name: 'CPU cores', of: (m) => m.cores, say: (n) => n.toLocaleString('en-US'), from: 1, to: 2e7 },
  { name: 'Main memory', of: (m) => m.memory, say: (n) => fit(n, BYTES), from: 1, to: 2e7 },
  { name: 'Memory, a second', of: (m) => m.speed, say: (n) => fit(n, BYTES), from: 10, to: 3e8 },
  { name: 'Power', of: (m) => m.watt, say: (n) => fit(n, [[1e6, 'MW'], [1, 'W'], [1e-3, 'mW']]), from: 0.02, to: 1e8 },
  { name: 'Memory for each core', of: (m) => m.memory / m.cores, say: (n) => fit(n, BYTES), from: 0.1, to: 100 },
]

export default function MachinesLab() {
  const [a, setA] = useState<MachineId>('phone')
  const [b, setB] = useState<MachineId>('super')
  const [live] = useState(draws3D)
  const [apart, setApart] = useState(false)
  const two = [MACHINES[a], MACHINES[b]]
  const times = Math.max(two[0].cores, two[1].cores) / Math.min(two[0].cores, two[1].cores)
  const cell = (m: Machine, r: (typeof ROWS)[number]) => {
    const n = r.of(m)
    return <div><b>{n === null ? 'not published' : r.say(n)}</b><i style={{ width: n === null ? 0 : `${Math.max(2, (Math.log(n / r.from) / Math.log(r.to / r.from)) * 100)}%` }} /></div>
  }
  return (
    <section className="lx" aria-label="Two machines side by side">
      <div className="lx-asks">
        <Pick label="Left" value={a} onPick={setA} options={IDS.map((i) => [i, MACHINES[i].name] as const)} />
        <Pick label="Right" value={b} onPick={setB} options={IDS.map((i) => [i, MACHINES[i].name] as const)} />
      </div>
      <div className="tm-pics">{[a, b].map((id, i) => <figure key={i}><ThingStage key={id} id={id} apart={apart} /><figcaption><b>{MACHINES[id].name}</b>{MACHINES[id].like}</figcaption></figure>)}</div>
      <div className="tm-apart">{live && <button type="button" className="lx-btn" aria-pressed={apart} onClick={() => setApart(!apart)}>{apart ? 'Put both together' : 'Pull both apart'}</button>}<span>Not to one scale{live ? ': turn each of them, and look inside' : ''}.</span></div>
      <div className="tm-table">{ROWS.map((r) => <div key={r.name}>{cell(two[0], r)}<span>{r.name}</span>{cell(two[1], r)}</div>)}</div>
      <p className="lx-says" aria-live="polite">{a === b ? 'Choose two different machines.' : <>{times >= 1.5 ? <><b>{Number(times.toPrecision(2)).toLocaleString('en-US')} times as many cores.</b> </> : null}The bars grow by factors: a little longer already means many times more. Power: {two[0].when} on the left, {two[1].when} on the right.</>}</p>
    </section>
  )
}
