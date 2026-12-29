/* A hard disk to work with (10-01, 10-02): choose a place, watch the arm, the wait and the reading, and compare a file in a row with a scattered one. The rule is ../rules/reads.ts. */
import { useEffect, useRef, useState } from 'react'
import { useFiguresPaused } from '../../figurePrefs.ts'
import { useInView } from '../../inView.ts'
import { usePrefersReduced } from '../../MotionStage.tsx'
import { numberOf } from '../rules/disk.ts'
import { LAB, plan, row, spent, TURN, type Leg, type Spot } from '../rules/reads.ts'
import { Disk, type Phase } from '../live/works/Disk.ts'
import { LiveWorks, type Word } from '../live/works/LiveWorks.tsx'
import '../beyond/kit/kit.css'
import './disk.css'

const SCATTERED: Spot[] = [{ c: 6, h: 0, s: 5 }, { c: 1, h: 2, s: 1 }, { c: 4, h: 0, s: 6 }, { c: 0, h: 5, s: 3 }, { c: 7, h: 3, s: 0 }, { c: 2, h: 0, s: 4 }]
const ms = (v: number) => v.toFixed(1)
const SAYS: Record<Exclude<Phase, 'done'>, (l: Leg) => string> = {
  seek: (l) => `The arm swings from cylinder ${l.from} to cylinder ${l.c}. All ${LAB.surfaces} heads move together.`,
  wait: (l) => `The head is on the right track. Now it can only wait until sector ${l.s} has come round.`,
  read: (l) => `Sector ${l.s} passes under head ${l.h}, and its bits run to the electronics.`,
}
const NAMES = { seek: 'Seek', wait: 'Wait', read: 'Read' } as const

export default function DiskLab() {
  const root = useRef<HTMLElement>(null)
  const [works, setWorks] = useState<Disk | null>(null)
  const [spot, setSpot] = useState<Spot>({ c: 5, h: 0, s: 3 })
  const [legs, setLegs] = useState<Leg[]>([])
  const [now, setNow] = useState<{ leg: number; phase: Phase }>({ leg: 0, phase: 'done' })
  const [apart, setApart] = useState(false)
  /** How long the last file in a row and the last scattered one took. */
  const [files, setFiles] = useState<{ row?: number; far?: number }>({})
  const { seen } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const played = useRef(false)
  const flatAt = useRef({ c: 0, turned: 40 })

  const go = (list: Spot[], file?: 'row' | 'far') => {
    played.current = true
    setSpot(list[0])
    if (list.some((p) => p.h > 0)) setApart(true)
    let run: Leg[]
    if (works) run = works.go(list)
    else {
      run = plan(list, flatAt.current.c, flatAt.current.turned)
      flatAt.current = { c: list[list.length - 1].c, turned: (flatAt.current.turned + (spent(run) * 360) / TURN + 77) % 360 }
      setNow({ leg: run.length - 1, phase: 'done' })
    }
    setLegs(run)
    if (file) setFiles((f) => ({ ...f, [file]: spent(run) }))
  }
  useEffect(() => { if (works) works.tell = (leg, phase) => setNow({ leg, phase }) }, [works])
  useEffect(() => { works?.apart(apart) }, [works, apart])
  useEffect(() => {
    if (!seen || !works || played.current || quiet || reduced) return
    // One access plays by itself when the disk comes on screen.
    const id = setTimeout(() => { if (!played.current) go([{ c: 5, h: 0, s: 3 }]) }, 1400)
    return () => clearTimeout(id)
  }, [seen, works, quiet, reduced]) // eslint-disable-line react-hooks/exhaustive-deps

  const leg = legs[now.leg]
  const all = spent(legs)
  const done = now.phase === 'done'
  const part = (k: 'seek' | 'wait' | 'read') => legs.reduce((a, l) => a + l[k], 0)
  const n = numberOf([spot.c, spot.h, spot.s], LAB)
  const words: Word[] = leg ? [{ key: 'head', text: `head ${leg.h}` }, { key: 'sector', text: `sector ${leg.s}`, tone: now.phase === 'read' ? 'one' : undefined }] : [{ key: 'head', text: 'head 0' }]
  const says = !legs.length ? `Choose a place and read it${works ? ', or tap a sector on the uppermost plate. The motor never stops.' : '.'}`
    : !done && leg ? SAYS[now.phase as keyof typeof SAYS](leg)
      : legs.length === 1 ? `Seek ${ms(part('seek'))} + wait ${ms(part('wait'))} + read ${ms(part('read'))} = ${ms(all)} ms. Read the same sector again: the arm stays, but the plate has turned on.`
        : files.row && files.far ? `In a row: ${ms(files.row)} ms. Scattered: ${ms(files.far)} ms, ${(files.far / files.row).toFixed(1)} times as long for the same number of bytes.`
          : files.row ? 'After the first sector there is nothing to wait for. After sector 7 the next head goes on, without moving the arm. Now try the scattered file.'
            : 'Each sector pays for its own seek and its own wait. Now try the file in a row.'
  const slide = (k: keyof Spot, label: string, last: number) => (
    <label><span>{label} <b>{spot[k]}</b></span><input type="range" min={0} max={last} value={spot[k]} onChange={(e) => { played.current = true; const v = Number(e.target.value); setSpot({ ...spot, [k]: v }); if (k === 'h' && v > 0) setApart(true) }} /></label>
  )
  return (
    <section className="lx hd" ref={root} aria-label="A hard disk to work with">
      <div className="hd-asks">
        {slide('c', 'Cylinder', LAB.tracks - 1)}
        {slide('h', 'Head', LAB.surfaces - 1)}
        {slide('s', 'Sector', LAB.sectors - 1)}
        <button type="button" className="lx-btn" onClick={() => go([spot])}>Read it</button>
      </div>
      <LiveWorks<Disk>
        alt="An open hard disk: four plates on a motor, and an arm with eight heads." at={apart ? [0, 3.4, 0] : [0, 0.4, 0.9]} eye={apart ? [-11.5, 12.5, 20.5] : [-7, 18.5, 14.5]} words={words}
        make={(world, _, small) => new Disk(world, small)} onReady={setWorks} onTap={(p) => { const [c, s] = p.split(',').map(Number); go([{ c, h: 0, s }]) }}
        tools={<button type="button" aria-pressed={apart} onClick={() => setApart(!apart)}>{apart ? 'Push together' : 'Pull the plates apart'}</button>}
        flat={<div className="hd-flat"><img src="/coa/memory/stack-1.webp" width={1200} height={840} alt="Four plates of a hard disk above each other, with an arm between them." /></div>}
      />
      <div className="hd-strip" role="img" aria-label={legs.length ? `Seek ${ms(part('seek'))} ms, wait ${ms(part('wait'))} ms, read ${ms(part('read'))} ms` : 'No access yet'}>
        {legs.flatMap((l, i) => (['seek', 'wait', 'read'] as const).filter((k) => l[k] > 0).map((k, j) => {
          const order = ['seek', 'wait', 'read', 'done']
          const past = done || i < now.leg || (i === now.leg && order.indexOf(k) < order.indexOf(now.phase))
          return <i key={`${i}${k}${j}`} data-k={k} data-now={(!done && i === now.leg && k === now.phase) || undefined} data-past={past || undefined} style={{ flex: `${l[k]} 1 0` }} />
        }))}
      </div>
      <div className="hd-key">{(['seek', 'wait', 'read'] as const).map((k) => <span key={k} data-k={k}>{NAMES[k]}{legs.length > 0 && <b> {ms(part(k))} ms</b>}</span>)}</div>
      <p className="lx-says" aria-live="polite">{!done && leg && <b>{NAMES[now.phase as keyof typeof NAMES]}, {ms(leg[now.phase as keyof typeof NAMES])} ms. </b>}{says}</p>
      <div className="hd-foot">
        <button type="button" className="lx-btn" onClick={() => go(row({ c: 3, h: 0, s: 5 }, 6), 'row')}>6 sectors in a row</button>
        <button type="button" className="lx-btn" onClick={() => go(SCATTERED, 'far')}>6 scattered sectors</button>
        <div>The number of this sector: ({spot.c} × {LAB.surfaces} + {spot.h}) × {LAB.sectors} + {spot.s} = <b>{n}</b></div>
      </div>
      <div className="hd-note">{works ? 'Shown 360 times slower than it is. ' : ''}{LAB.rpm.toLocaleString('en-US')} turns a minute, {LAB.tracks} wide tracks instead of hundreds of thousands. The arm takes 1 ms, and 0.8 ms for each cylinder it crosses.</div>
    </section>
  )
}
